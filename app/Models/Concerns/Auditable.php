<?php

namespace App\Models\Concerns;

use App\Models\AuditLog;
use Illuminate\Support\Facades\Auth;

trait Auditable
{
    protected static function bootAuditable(): void
    {
        static::created(function ($model) {
            AuditLog::record('created', $model, null, $model->getAttributes());
        });

        static::updated(function ($model) {
            $before = array_intersect_key($model->getOriginal(), $model->getChanges());
            $after = $model->getChanges();
            if (! empty($after)) {
                AuditLog::record('updated', $model, $before, $after);
            }
        });

        static::deleted(function ($model) {
            AuditLog::record('deleted', $model, $model->getOriginal(), null);
        });
    }
}
