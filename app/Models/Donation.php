<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class Donation extends Model
{
    use Auditable;

    protected $fillable = [
        'donor_id',
        'academic_year',
        'received_date',
        'total_amount',
        'status',
        'verification_reference',
        'notes',
        'proof_path',
        'cancel_reason',
        'verified_by',
        'verified_at',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'received_date' => 'date',
            'total_amount' => 'integer',
            'verified_at' => 'datetime',
        ];
    }

    public function donor(): BelongsTo
    {
        return $this->belongsTo(Donor::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(DonationItem::class);
    }

    public function ledgerEntries(): HasMany
    {
        return $this->hasMany(FundLedgerEntry::class);
    }

    public function documents(): MorphMany
    {
        return $this->morphMany(Document::class, 'documentable');
    }
}
