<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Allocation extends Model
{
    use Auditable;

    protected $fillable = [
        'donation_id',
        'school_id',
        'e2_return_id',
        'academic_year',
        'stage',
        'bucket',
        'level',
        'child_count',
        'net_aid_total',
        'ops_fee_total',
        'total_amount',
        'status',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'stage' => 'integer',
            'child_count' => 'integer',
            'net_aid_total' => 'integer',
            'ops_fee_total' => 'integer',
            'total_amount' => 'integer',
        ];
    }

    public function donation(): BelongsTo
    {
        return $this->belongsTo(Donation::class);
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function students(): BelongsToMany
    {
        return $this->belongsToMany(Student::class, 'allocation_students')
            ->withPivot(['academic_year', 'status'])
            ->withTimestamps();
    }

    public function memo(): HasOne
    {
        return $this->hasOne(Memo::class);
    }

    public function e2Return(): BelongsTo
    {
        return $this->belongsTo(E2Return::class);
    }

    public function liaaReport(): HasOne
    {
        return $this->hasOne(LiaaReport::class);
    }
}
