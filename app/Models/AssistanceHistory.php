<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AssistanceHistory extends Model
{
    use Auditable;

    protected $fillable = [
        'academic_year',
        'stage',
        'province_id',
        'level',
        'school_count',
        'student_count',
        'total_amount',
        'is_locked',
        'locked_by',
        'locked_at',
    ];

    protected function casts(): array
    {
        return [
            'stage' => 'integer',
            'school_count' => 'integer',
            'student_count' => 'integer',
            'total_amount' => 'integer',
            'is_locked' => 'boolean',
            'locked_at' => 'datetime',
        ];
    }

    public function province(): BelongsTo
    {
        return $this->belongsTo(Province::class);
    }
}
