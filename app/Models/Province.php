<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Province extends Model
{
    protected $fillable = ['code', 'name', 'is_3t'];

    protected function casts(): array
    {
        return ['is_3t' => 'boolean'];
    }

    public function regencies(): HasMany
    {
        return $this->hasMany(Regency::class);
    }
}
