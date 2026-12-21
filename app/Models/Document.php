<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use LogicException;

class Document extends Model
{
    use Auditable;

    protected $fillable = [
        'doc_type',
        'document_number',
        'verify_code',
        'version',
        'documentable_type',
        'documentable_id',
        'academic_year',
        'recipient_name',
        'amount',
        'issued_date',
        'pdf_path',
        'metadata',
        'issued_by',
    ];

    protected function casts(): array
    {
        return [
            'version' => 'integer',
            'amount' => 'integer',
            'issued_date' => 'date',
            'metadata' => 'array',
        ];
    }

    protected static function booted(): void
    {
        static::deleting(function () {
            throw new LogicException('Dokumen resmi tidak boleh dihapus.');
        });
    }

    public function documentable(): MorphTo
    {
        return $this->morphTo();
    }
}
