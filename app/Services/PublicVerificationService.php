<?php

namespace App\Services;

use App\Models\Document;
use App\Support\FormatHelper;

class PublicVerificationService
{
    public function verify(string $docType, string $query): ?array
    {
        $docType = strtoupper(trim($docType));
        $query = trim($query);

        if ($query === '') {
            return null;
        }

        $doc = Document::where('doc_type', $docType)
            ->where(function ($q) use ($query) {
                $q->where('document_number', $query)
                    ->orWhere('verify_code', strtoupper($query));
            })
            ->latest('version')
            ->first();

        if (! $doc) {
            return null;
        }

        return [
            'doc_type' => $doc->doc_type,
            'document_number' => $doc->document_number,
            'verify_code' => $doc->verify_code,
            'version' => $doc->version,
            'issued_date' => $doc->issued_date?->format('Y-m-d'),
            'masked_name' => FormatHelper::maskName($doc->recipient_name ?? 'OTA'),
            'amount' => $doc->amount,
            'academic_year' => $doc->academic_year,
        ];
    }
}
