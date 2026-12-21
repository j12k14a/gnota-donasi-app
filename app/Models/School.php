<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class School extends Model
{
    use Auditable;

    protected $fillable = [
        'npsn',
        'academic_year',
        'name',
        'level',
        'province_id',
        'regency_id',
        'district_id',
        'address',
        'principal_name',
        'phone',
        'form_a1_status',
        'muslim_only_eligible',
        'e2_blocked',
        'e2_block_reason',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'muslim_only_eligible' => 'boolean',
            'e2_blocked' => 'boolean',
        ];
    }

    public function province(): BelongsTo
    {
        return $this->belongsTo(Province::class);
    }

    public function regency(): BelongsTo
    {
        return $this->belongsTo(Regency::class);
    }

    public function district(): BelongsTo
    {
        return $this->belongsTo(District::class);
    }

    public function students(): HasMany
    {
        return $this->hasMany(Student::class);
    }
}
