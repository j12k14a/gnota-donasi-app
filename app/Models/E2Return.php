<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class E2Return extends Model
{
    use Auditable;

    protected $fillable = [
        'allocation_id',
        'school_id',
        'status',
        'due_date',
        'received_date',
        'e2_file_path',
        'photo_path',
        'receipt_path',
        'notes',
        'verified_by',
        'verified_at',
    ];

    protected function casts(): array
    {
        return [
            'due_date' => 'date',
            'received_date' => 'date',
            'verified_at' => 'datetime',
        ];
    }

    public function allocation(): BelongsTo
    {
        return $this->belongsTo(Allocation::class);
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
