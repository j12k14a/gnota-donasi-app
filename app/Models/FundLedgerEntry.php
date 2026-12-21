<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use LogicException;

class FundLedgerEntry extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'donation_id',
        'academic_year',
        'bucket',
        'level',
        'direction',
        'amount',
        'description',
        'reference_type',
        'reference_id',
        'created_by',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'integer',
            'created_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::updating(function () {
            throw new LogicException('fund_ledger_entries bersifat append-only dan tidak boleh diubah.');
        });

        static::deleting(function () {
            throw new LogicException('fund_ledger_entries bersifat append-only dan tidak boleh dihapus.');
        });
    }

    public function donation(): BelongsTo
    {
        return $this->belongsTo(Donation::class);
    }
}
