<?php

namespace App\Services;

use App\Models\Allocation;
use App\Models\Document;
use App\Models\LiaaReport;
use App\Models\Setting;
use App\Support\FormatHelper;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use LogicException;

class LiaaService
{
    public function __construct(private DocumentService $documents) {}

    public function generate(Allocation $allocation): LiaaReport
    {
        if ($existing = LiaaReport::where('allocation_id', $allocation->id)->first()) {
            return $existing->load('document');
        }

        // Satu Form E-2 berlaku untuk semua alokasi di sekolah dan tahap yang sama
        $e2 = $allocation->e2Return()->first();

        // Rule 8: Hard-block LIAA until Form E-2 is verified as 'kembali'
        if (! $e2 || $e2->status !== 'kembali') {
            throw new LogicException('LIAA terkunci sampai Form E-2 sekolah terkait kembali dan sah.');
        }

        return DB::transaction(function () use ($allocation) {
            $allocation->loadMissing(['donation.donor', 'school', 'students']);

            $number = $this->documents->nextNumber('LIAA', now());
            $verifyCode = $this->documents->generateVerifyCode();

            $doc = Document::create([
                'doc_type' => 'LIAA',
                'document_number' => $number,
                'verify_code' => $verifyCode,
                'version' => 1,
                'documentable_type' => Allocation::class,
                'documentable_id' => (string) $allocation->id,
                'academic_year' => $allocation->academic_year,
                'recipient_name' => $allocation->donation->donor->name,
                'amount' => $allocation->total_amount,
                'issued_date' => now()->toDateString(),
                'metadata' => [
                    'terbilang' => FormatHelper::terbilangRupiah($allocation->total_amount),
                    'school' => $allocation->school->name,
                ],
                'issued_by' => Auth::id(),
            ]);

            if (class_exists(Pdf::class)) {
                $pdf = Pdf::loadView('pdf.liaa', [
                    'document' => $doc,
                    'allocation' => $allocation,
                    'donor' => $allocation->donation->donor,
                    'school' => $allocation->school,
                    'students' => $allocation->students,
                    'terbilang' => FormatHelper::terbilangRupiah($allocation->total_amount),
                    'foundation_name' => Setting::getValue('foundation_name', 'Yayasan Lembaga Gerakan Nasional Orang Tua Asuh'),
                ])->setPaper('a4', 'portrait');

                $path = "documents/LIAA/{$doc->id}-v1.pdf";
                Storage::disk('local')->put($path, $pdf->output());
                $doc->update(['pdf_path' => $path]);
            }

            return LiaaReport::create([
                'allocation_id' => $allocation->id,
                'document_id' => $doc->id,
                'status' => 'terbit',
                'created_by' => Auth::id(),
            ])->load('document');
        });
    }
}
