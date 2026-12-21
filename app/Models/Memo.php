<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Memo extends Model
{
    use Auditable;

    protected $fillable = [
        'allocation_id',
        'academic_year',
        'stage',
        'memo_number',
        'status',
        'approved_by',
        'approved_at',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'stage' => 'integer',
            'approved_at' => 'datetime',
        ];
    }

    public function allocation(): BelongsTo
    {
        return $this->belongsTo(Allocation::class);
    }

    public function fpd(): HasOne
    {
        return $this->hasOne(Fpd::class);
    }
}
