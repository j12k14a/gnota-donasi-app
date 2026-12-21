<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;

class PackageRate extends Model
{
    use Auditable;

    protected $fillable = [
        'academic_year',
        'level',
        'net_aid',
        'ops_fee',
        'total_price',
        'is_locked',
    ];

    protected function casts(): array
    {
        return [
            'net_aid' => 'integer',
            'ops_fee' => 'integer',
            'total_price' => 'integer',
            'is_locked' => 'boolean',
        ];
    }
}
