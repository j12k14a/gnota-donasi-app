<?php

namespace App\Services;

use App\Models\Donation;
use App\Models\FundLedgerEntry;
use Illuminate\Support\Facades\Auth;

class LedgerService
{
    public const BUCKET_RESTRICTED_AID = 'restricted_aid';
    public const BUCKET_OPS_FEE = 'ops_fee';
    public const BUCKET_ZAKAT = 'zakat';
    public const BUCKET_DONASI_UMUM = 'donasi_umum';
    public const BUCKET_SISA_OPS = 'sisa_ops';

    public function credit(
        Donation $donation,
        string $bucket,
        int $amount,
        string $description,
        ?string $level = null,
        ?string $referenceType = null,
        ?string $referenceId = null
    ): FundLedgerEntry {
        return FundLedgerEntry::create([
            'donation_id' => $donation->id,
            'academic_year' => $donation->academic_year,
            'bucket' => $bucket,
            'level' => $level,
            'direction' => 'credit',
            'amount' => $amount,
            'description' => $description,
            'reference_type' => $referenceType ?? Donation::class,
            'reference_id' => $referenceId ?? (string) $donation->id,
            'created_by' => Auth::id(),
            'created_at' => now(),
        ]);
    }

    public function debit(
        Donation $donation,
        string $bucket,
        int $amount,
        string $description,
        ?string $level = null,
        ?string $referenceType = null,
        ?string $referenceId = null
    ): FundLedgerEntry {
        return FundLedgerEntry::create([
            'donation_id' => $donation->id,
            'academic_year' => $donation->academic_year,
            'bucket' => $bucket,
            'level' => $level,
            'direction' => 'debit',
            'amount' => $amount,
            'description' => $description,
            'reference_type' => $referenceType ?? Donation::class,
            'reference_id' => $referenceId ?? (string) $donation->id,
            'created_by' => Auth::id(),
            'created_at' => now(),
        ]);
    }

    public function balanceForDonation(Donation $donation, ?string $bucket = null, ?string $level = null): int
    {
        $query = FundLedgerEntry::where('donation_id', $donation->id);

        if ($bucket !== null) {
            $query->where('bucket', $bucket);
        }

        if ($level !== null) {
            $query->where('level', $level);
        }

        $credits = (int) (clone $query)->where('direction', 'credit')->sum('amount');
        $debits = (int) (clone $query)->where('direction', 'debit')->sum('amount');

        return $credits - $debits;
    }

    public function bucketSummaryForDonation(Donation $donation): array
    {
        $buckets = [
            self::BUCKET_RESTRICTED_AID,
            self::BUCKET_OPS_FEE,
            self::BUCKET_ZAKAT,
            self::BUCKET_DONASI_UMUM,
            self::BUCKET_SISA_OPS,
        ];

        $summary = [];
        foreach ($buckets as $bucket) {
            $summary[$bucket] = $this->balanceForDonation($donation, $bucket);
        }

        return $summary;
    }
}
