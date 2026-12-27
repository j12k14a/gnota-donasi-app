<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class E2Return extends Model
{
    use Auditable;

    protected $fillable = [
        'school_id',
        'academic_year',
        'stage',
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
            'stage' => 'integer',
            'due_date' => 'date',
            'received_date' => 'date',
            'verified_at' => 'datetime',
        ];
    }

    public function allocations(): HasMany
    {
        return $this->hasMany(Allocation::class);
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
