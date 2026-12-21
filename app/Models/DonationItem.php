<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DonationItem extends Model
{
    protected $fillable = [
        'donation_id',
        'bucket',
        'level',
        'child_count',
        'unit_amount',
        'amount',
    ];

    protected function casts(): array
    {
        return [
            'child_count' => 'integer',
            'unit_amount' => 'integer',
            'amount' => 'integer',
        ];
    }

    public function donation(): BelongsTo
    {
        return $this->belongsTo(Donation::class);
    }
}
