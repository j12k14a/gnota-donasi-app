<?php

return [
    // Diisi '*' hanya di server yang selalu berada di belakang proxy (mis. Vercel).
    'proxies' => env('TRUSTED_PROXIES'),
];
