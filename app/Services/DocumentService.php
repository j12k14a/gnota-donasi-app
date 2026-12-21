<?php

namespace App\Services;

use App\Models\Document;
use App\Models\DocumentSequence;
use App\Models\Donation;
use App\Models\Setting;
use App\Support\FormatHelper;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class DocumentService
{
    public function nextNumber(string $docType, ?Carbon $date = null): string
    {
        $date = $date ?? now();
        $year = $date->year;
        $month = $date->month;
        $roman = FormatHelper::romanMonth($month);

        $sequenceKey = in_array($docType, ['UTK', 'LIAA'], true) ? 'PP_YLGN_OTA' : $docType;

        $seqNumber = DB::transaction(function () use ($sequenceKey, $year, $month) {
            $seq = DocumentSequence::where('doc_type', $sequenceKey)
                ->where('year', $year)
                ->where('month', $month)
                ->lockForUpdate()
                ->first();

            if (! $seq) {
                $seq = DocumentSequence::create([
                    'doc_type' => $sequenceKey,
                    'year' => $year,
                    'month' => $month,
                    'last_number' => 1,
                ]);

                return 1;
            }

            $seq->increment('last_number');

            return $seq->last_number;
        });

        $formatted = str_pad((string) $seqNumber, 3, '0', STR_PAD_LEFT);

        return match ($docType) {
            'UTK', 'LIAA' => "{$formatted}/PP/YLGN-OTA/{$roman}/{$year}",
            'KUITANSI' => "{$formatted}/BDH/PP/{$roman}/{$year}",
            'MEMO' => "{$formatted}/Ket/{$roman}/{$year}",
            default => "{$formatted}/{$docType}/{$roman}/{$year}",
        };
    }

    public function generateVerifyCode(): string
    {
        return strtoupper(Str::random(12));
    }

    public function issueDonationDocuments(Donation $donation): array
    {
        $donation->loadMissing(['donor', 'items']);
        $issuedDate = now();

        $kuitansi = $this->createDocument(
            docType: 'KUITANSI',
            donation: $donation,
            issuedDate: $issuedDate,
            view: 'pdf.kuitansi',
            extraData: [
                'terbilang' => FormatHelper::terbilangRupiah($donation->total_amount),
                'foundation_name' => Setting::getValue('foundation_name', 'Yayasan Lembaga Gerakan Nasional Orang Tua Asuh'),
            ]
        );

        $utk = $this->createDocument(
            docType: 'UTK',
            donation: $donation,
            issuedDate: $issuedDate,
            view: 'pdf.utk',
            extraData: [
                'kuitansi_number' => $kuitansi->document_number,
                'terbilang' => FormatHelper::terbilangRupiah($donation->total_amount),
                'foundation_name' => Setting::getValue('foundation_name', 'Yayasan Lembaga Gerakan Nasional Orang Tua Asuh'),
            ]
        );

        return [
            'kuitansi' => $kuitansi,
            'utk' => $utk,
        ];
    }

    private function createDocument(
        string $docType,
        Donation $donation,
        Carbon $issuedDate,
        string $view,
        array $extraData = []
    ): Document {
        $existingVersion = (int) Document::where('doc_type', $docType)
            ->where('documentable_type', Donation::class)
            ->where('documentable_id', (string) $donation->id)
            ->max('version');

        $number = $this->nextNumber($docType, $issuedDate);
        $verifyCode = $this->generateVerifyCode();

        $document = Document::create([
            'doc_type' => $docType,
            'document_number' => $number,
            'verify_code' => $verifyCode,
            'version' => $existingVersion + 1,
            'documentable_type' => Donation::class,
            'documentable_id' => (string) $donation->id,
            'academic_year' => $donation->academic_year,
            'recipient_name' => $donation->donor->name,
            'amount' => $donation->total_amount,
            'issued_date' => $issuedDate->toDateString(),
            'metadata' => $extraData,
            'issued_by' => Auth::id(),
        ]);

        if (class_exists(Pdf::class)) {
            $pdf = Pdf::loadView($view, array_merge([
                'document' => $document,
                'donation' => $donation,
                'donor' => $donation->donor,
                'items' => $donation->items,
            ], $extraData))->setPaper('a4', 'portrait');

            $path = "documents/{$docType}/{$document->id}-v{$document->version}.pdf";
            Storage::disk('local')->put($path, $pdf->output());
            $document->update(['pdf_path' => $path]);
        }

        return $document;
    }
}
