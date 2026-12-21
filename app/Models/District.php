<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class District extends Model
{
    protected $fillable = ['regency_id', 'code', 'name', 'is_3t'];

    protected function casts(): array
    {
        return ['is_3t' => 'boolean'];
    }

    public function regency(): BelongsTo
    {
        return $this->belongsTo(Regency::class);
    }
}
