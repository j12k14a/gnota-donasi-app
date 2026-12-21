<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Donor extends Model
{
    use Auditable;

    protected $fillable = [
        'code',
        'category',
        'name',
        'email',
        'whatsapp',
        'address',
        'notes',
        'created_by',
    ];

    public function donations(): HasMany
    {
        return $this->hasMany(Donation::class);
    }
}
