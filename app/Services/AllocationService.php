<?php

namespace App\Services;

use App\Models\Allocation;
use App\Models\Donation;
use App\Models\Fpd;
use App\Models\Memo;
use App\Models\PackageRate;
use App\Models\School;
use App\Models\Student;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use LogicException;

class AllocationService
{
    public function __construct(
        private LedgerService $ledger,
        private DocumentService $documents
    ) {}

    /**
     * @param  array<int, int>  $studentIds
     */
    public function allocate(
        Donation $donation,
        School $school,
        array $studentIds,
        string $bucket = LedgerService::BUCKET_RESTRICTED_AID,
        int $stage = 1
    ): Allocation {
        // Rule 1: Only verified donations can be allocated
        if ($donation->status !== 'terverifikasi') {
            throw new LogicException('Donasi hanya bisa dialokasikan jika berstatus terverifikasi.');
        }

        // Rule 3: School must not be e2_blocked
        if ($school->e2_blocked) {
            throw new LogicException('Sekolah sedang diblokir karena Form E-2 sebelumnya tidak kembali.');
        }

        if ($bucket === LedgerService::BUCKET_ZAKAT && ! $school->muslim_only_eligible) {
            throw new LogicException('Dana Zakat hanya dapat dialokasikan ke sekolah yang memenuhi syarat Zakat.');
        }

        $studentIds = array_values(array_unique($studentIds));
        if (empty($studentIds)) {
            throw new LogicException('Pilih minimal satu siswa untuk dialokasikan.');
        }

        return DB::transaction(function () use ($donation, $school, $studentIds, $bucket, $stage) {
            $students = Student::whereIn('id', $studentIds)->lockForUpdate()->get();
            if ($students->count() !== count($studentIds)) {
                throw new LogicException('Sebagian data siswa tidak ditemukan.');
            }

            $academicYear = $donation->academic_year;

            foreach ($students as $student) {
                // Rule 2: Level must match school
                if ($student->school_id !== $school->id) {
                    throw new LogicException("Siswa {$student->name} bukan berasal dari sekolah {$school->name}.");
                }

                // Rule 3: Only bebas, non-PIP/PKH students
                if ($student->status !== 'bebas') {
                    throw new LogicException("Siswa {$student->name} tidak berstatus bebas.");
                }

                if ($student->is_pip_pkh) {
                    throw new LogicException("Siswa {$student->name} penerima PIP/PKH dan tidak boleh dialokasikan.");
                }

                // Rule 5: Zakat only for Muslim students
                if ($bucket === LedgerService::BUCKET_ZAKAT && strcasecmp((string) $student->religion, 'Islam') !== 0) {
                    throw new LogicException("Dana Zakat hanya untuk siswa beragama Islam ({$student->name}).");
                }

                // Rule 10: One active allocation per student per academic year
                $exists = DB::table('allocation_students')
                    ->where('student_id', $student->id)
                    ->where('academic_year', $academicYear)
                    ->exists();

                if ($exists) {
                    throw new LogicException("Siswa {$student->name} sudah memiliki alokasi aktif pada TA {$academicYear}.");
                }
            }

            $rate = PackageRate::where('academic_year', $academicYear)
                ->where('level', $school->level)
                ->firstOrFail();

            $count = $students->count();
            $netAidTotal = $count * $rate->net_aid;
            $opsFeeTotal = $bucket === LedgerService::BUCKET_ZAKAT ? 0 : ($count * $rate->ops_fee);
            $totalAmount = $netAidTotal + $opsFeeTotal;

            // Rule 4: Must not exceed ledger balance of the bucket
            $availableAid = $this->ledger->balanceForDonation(
                $donation,
                $bucket,
                $bucket === LedgerService::BUCKET_RESTRICTED_AID ? $school->level : null
            );
            if ($netAidTotal > $availableAid) {
                throw new LogicException("Saldo kantong {$bucket} ({$school->level}) tidak mencukupi. Tersedia: {$availableAid}, dibutuhkan: {$netAidTotal}.");
            }

            $allocation = Allocation::create([
                'donation_id' => $donation->id,
                'school_id' => $school->id,
                'academic_year' => $academicYear,
                'stage' => $stage,
                'bucket' => $bucket,
                'level' => $school->level,
                'child_count' => $count,
                'net_aid_total' => $netAidTotal,
                'ops_fee_total' => $opsFeeTotal,
                'total_amount' => $totalAmount,
                'status' => 'draf',
                'created_by' => Auth::id(),
            ]);

            foreach ($students as $student) {
                DB::table('allocation_students')->insert([
                    'allocation_id' => $allocation->id,
                    'student_id' => $student->id,
                    'academic_year' => $academicYear,
                    'status' => 'aktif',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
                $student->update(['status' => 'dialokasikan']);
            }

            $this->ledger->debit(
                donation: $donation,
                bucket: $bucket,
                amount: $netAidTotal,
                description: "Alokasi #{$allocation->id} ke {$school->name} ({$count} anak {$school->level})",
                level: $bucket === LedgerService::BUCKET_RESTRICTED_AID ? $school->level : null,
                referenceType: Allocation::class,
                referenceId: (string) $allocation->id
            );

            return $allocation->load(['donation.donor', 'school', 'students']);
        });
    }

    public function createMemo(Allocation $allocation): Memo
    {
        if ($allocation->memo) {
            return $allocation->memo;
        }

        $number = $this->documents->nextNumber('MEMO', now());

        return Memo::create([
            'allocation_id' => $allocation->id,
            'academic_year' => $allocation->academic_year,
            'stage' => $allocation->stage,
            'memo_number' => $number,
            'status' => 'menunggu_persetujuan',
            'created_by' => Auth::id(),
        ]);
    }

    /**
     * Memo wajib disetujui Ketua DAN Bendahara. Alokasi baru terkunci dan FPD
     * baru dibuat setelah kedua persetujuan masuk.
     */
    public function approveMemo(Memo $memo, ?\App\Models\User $approver = null): Memo
    {
        $approver ??= Auth::user();

        if (! $approver) {
            throw new \LogicException('Persetujuan memo membutuhkan pengguna yang login.');
        }

        if ($memo->status === 'disetujui') {
            return $memo;
        }

        $side = match (true) {
            $approver->hasRole('Ketua') => 'ketua',
            $approver->hasRole('Bendahara') => 'bendahara',
            default => throw new \LogicException('Hanya Ketua dan Bendahara yang dapat menyetujui memo.'),
        };

        return DB::transaction(function () use ($memo, $approver, $side) {
            $memo = Memo::lockForUpdate()->findOrFail($memo->id);

            if ($memo->status === 'disetujui') {
                return $memo;
            }

            if ($memo->{$side.'_approved_by'}) {
                return $memo->fresh(['allocation', 'fpd']);
            }

            $memo->update([
                $side.'_approved_by' => $approver->id,
                $side.'_approved_at' => now(),
            ]);

            if (! ($memo->ketua_approved_by && $memo->bendahara_approved_by)) {
                return $memo->fresh(['allocation', 'fpd']);
            }

            $memo->update([
                'status' => 'disetujui',
                'approved_by' => $approver->id,
                'approved_at' => now(),
            ]);

            // Rule 6: alokasi terkunci setelah Memo disetujui Ketua dan Bendahara
            $memo->allocation->update(['status' => 'terkunci']);

            Fpd::firstOrCreate(
                ['memo_id' => $memo->id],
                [
                    'fpd_number' => $this->documents->nextNumber('FPD', now()),
                    'amount' => $memo->allocation->total_amount,
                    'status' => 'draf',
                    'created_by' => $approver->id,
                ]
            );

            return $memo->fresh(['allocation', 'fpd']);
        });
    }

    public function attachSignedMemo(Memo $memo, \Illuminate\Http\UploadedFile $file): Memo
    {
        if ($memo->status !== 'disetujui') {
            throw new \LogicException('Memo belum disetujui Ketua dan Bendahara.');
        }

        $path = $file->storeAs('memos/signed', "memo-{$memo->id}.pdf", 'local');
        $memo->update(['signed_pdf_path' => $path]);

        return $memo->fresh();
    }

    /** Alur FPD: draf -> diajukan -> siap_cair (wajib memo bertanda tangan) -> dicairkan. */
    public function advanceFpd(Fpd $fpd): Fpd
    {
        return DB::transaction(function () use ($fpd) {
            $fpd = Fpd::with('memo.allocation')->lockForUpdate()->findOrFail($fpd->id);

            switch ($fpd->status) {
                case 'draf':
                    $fpd->update(['status' => 'diajukan']);
                    break;
                case 'diajukan':
                    if (! $fpd->memo->signed_pdf_path) {
                        throw new \LogicException('PDF memo bertanda tangan wajib diunggah sebelum FPD siap cair.');
                    }
                    $fpd->update(['status' => 'siap_cair']);
                    break;
                case 'siap_cair':
                    $fpd->update(['status' => 'dicairkan', 'disbursed_at' => now()]);
                    app(E2Service::class)->attachAllocation($fpd->memo->allocation);
                    break;
                default:
                    throw new \LogicException('FPD sudah dicairkan.');
            }

            return $fpd->fresh('memo');
        });
    }
}
