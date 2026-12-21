<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;

class ClassPromotion extends Model
{
    use Auditable;

    protected $fillable = [
        'academic_year',
        'promoted_count',
        'graduated_count',
        'status',
        'snapshot',
        'executed_by',
        'executed_at',
    ];

    protected function casts(): array
    {
        return [
            'promoted_count' => 'integer',
            'graduated_count' => 'integer',
            'snapshot' => 'array',
            'executed_at' => 'datetime',
        ];
    }
}
