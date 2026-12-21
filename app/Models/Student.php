<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Student extends Model
{
    use Auditable;

    protected $fillable = [
        'school_id',
        'academic_year',
        'nisn',
        'name',
        'grade',
        'gender',
        'birth_date',
        'religion',
        'father_name',
        'father_job',
        'mother_name',
        'mother_job',
        'is_pip_pkh',
        'status',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'grade' => 'integer',
            'birth_date' => 'date',
            'is_pip_pkh' => 'boolean',
        ];
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
