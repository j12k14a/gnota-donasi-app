<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\Donation;
use App\Models\DonationItem;
use App\Models\Donor;
use App\Models\PackageRate;
use App\Models\Setting;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;
use LogicException;

class DonationService
{
    public function __construct(
        private LedgerService $ledger,
        private DocumentService $documents
    ) {}

    /**
     * @param  array<string, mixed>  $data
     *   - donor_id, academic_year, received_date, notes, proof_path
     *   - packages: array of ['level' => 'SD'|'SMP'|'SMA', 'child_count' => int]
     *   - zakat_amount: int (optional)
     *   - donasi_umum_amount: int (optional)
     *   - sisa_ops_amount: int (optional)
     */
    public function createDonation(array $data): Donation
    {
        return DB::transaction(function () use ($data) {
            $academicYear = $data['academic_year'] ?? Setting::getValue('active_academic_year', '2026/2027');
            $donor = Donor::findOrFail($data['donor_id']);

            $itemsToCreate = [];
            $totalAmount = 0;

            foreach ($data['packages'] ?? [] as $pkg) {
                $count = (int) ($pkg['child_count'] ?? 0);
                if ($count <= 0) {
                    continue;
                }

                $level = strtoupper((string) $pkg['level']);
                $rate = PackageRate::where('academic_year', $academicYear)
                    ->where('level', $level)
                    ->firstOrFail();

                $aidAmount = $count * $rate->net_aid;
                $opsAmount = $count * $rate->ops_fee;

                $itemsToCreate[] = [
                    'bucket' => LedgerService::BUCKET_RESTRICTED_AID,
                    'level' => $level,
                    'child_count' => $count,
                    'unit_amount' => $rate->net_aid,
                    'amount' => $aidAmount,
                ];
                $itemsToCreate[] = [
                    'bucket' => LedgerService::BUCKET_OPS_FEE,
                    'level' => $level,
                    'child_count' => $count,
                    'unit_amount' => $rate->ops_fee,
                    'amount' => $opsAmount,
                ];

                $totalAmount += ($aidAmount + $opsAmount);
            }

            $zakat = (int) ($data['zakat_amount'] ?? 0);
            if ($zakat > 0) {
                $itemsToCreate[] = [
                    'bucket' => LedgerService::BUCKET_ZAKAT,
                    'level' => null,
                    'child_count' => 0,
                    'unit_amount' => 0,
                    'amount' => $zakat,
                ];
                $totalAmount += $zakat;
            }

            $umum = (int) ($data['donasi_umum_amount'] ?? 0);
            if ($umum > 0) {
                $itemsToCreate[] = [
                    'bucket' => LedgerService::BUCKET_DONASI_UMUM,
                    'level' => null,
                    'child_count' => 0,
                    'unit_amount' => 0,
                    'amount' => $umum,
                ];
                $totalAmount += $umum;
            }

            $sisaOps = (int) ($data['sisa_ops_amount'] ?? 0);
            if ($sisaOps > 0) {
                $itemsToCreate[] = [
                    'bucket' => LedgerService::BUCKET_SISA_OPS,
                    'level' => null,
                    'child_count' => 0,
                    'unit_amount' => 0,
                    'amount' => $sisaOps,
                ];
                $totalAmount += $sisaOps;
            }

            if ($totalAmount <= 0 || empty($itemsToCreate)) {
                throw new InvalidArgumentException('Nominal donasi harus lebih dari Rp0.');
            }

            $donation = Donation::create([
                'donor_id' => $donor->id,
                'academic_year' => $academicYear,
                'received_date' => $data['received_date'] ?? now()->toDateString(),
                'total_amount' => $totalAmount,
                'status' => 'menunggu_verifikasi',
                'verification_reference' => $data['verification_reference'] ?? null,
                'notes' => $data['notes'] ?? null,
                'proof_path' => $data['proof_path'] ?? null,
                'created_by' => Auth::id(),
            ]);

            foreach ($itemsToCreate as $item) {
                DonationItem::create(array_merge($item, ['donation_id' => $donation->id]));
            }

            if (Setting::getValue('issue_docs_on_submit', false)) {
                $this->documents->issueDonationDocuments($donation);
            }

            return $donation->load(['donor', 'items', 'documents']);
        });
    }

    public function verifyDonation(Donation $donation, ?string $reference = null): Donation
    {
        if ($donation->status === 'terverifikasi') {
            throw new LogicException('Donasi sudah terverifikasi.');
        }

        if ($donation->status === 'dibatalkan') {
            throw new LogicException('Donasi yang dibatalkan tidak dapat diverifikasi.');
        }

        return DB::transaction(function () use ($donation, $reference) {
            $donation->update([
                'status' => 'terverifikasi',
                'verification_reference' => $reference ?? $donation->verification_reference,
                'verified_by' => Auth::id(),
                'verified_at' => now(),
            ]);

            $donation->load('items');

            foreach ($donation->items as $item) {
                $label = $item->level ? "{$item->bucket} ({$item->level})" : $item->bucket;
                $this->ledger->credit(
                    donation: $donation,
                    bucket: $item->bucket,
                    amount: $item->amount,
                    description: "Verifikasi donasi #{$donation->id} - {$label}",
                    level: $item->level
                );
            }

            $this->documents->issueDonationDocuments($donation);

            return $donation->fresh(['donor', 'items', 'documents', 'ledgerEntries']);
        });
    }

    public function cancelDonation(Donation $donation, string $reason): Donation
    {
        if ($donation->status === 'dibatalkan') {
            throw new LogicException('Donasi sudah dibatalkan.');
        }

        return DB::transaction(function () use ($donation, $reason) {
            if ($donation->status === 'terverifikasi') {
                $donation->load('items');
                foreach ($donation->items as $item) {
                    $label = $item->level ? "{$item->bucket} ({$item->level})" : $item->bucket;
                    $this->ledger->debit(
                        donation: $donation,
                        bucket: $item->bucket,
                        amount: $item->amount,
                        description: "Pembalikan pembatalan donasi #{$donation->id} - {$label}: {$reason}",
                        level: $item->level
                    );
                }
            }

            $before = $donation->only(['status', 'cancel_reason']);
            $donation->update([
                'status' => 'dibatalkan',
                'cancel_reason' => $reason,
            ]);

            AuditLog::record('cancelled', $donation, $before, $donation->only(['status', 'cancel_reason']));

            return $donation->fresh(['donor', 'items', 'ledgerEntries']);
        });
    }
}
