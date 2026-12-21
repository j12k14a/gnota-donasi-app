<?php

namespace App\Http\Controllers;

use App\Services\PublicVerificationService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PublicVerifyController extends Controller
{
    public function index(Request $request, PublicVerificationService $service)
    {
        $docType = (string) $request->query('type', 'KUITANSI');
        $query = (string) $request->query('q', '');
        $searched = $request->has('q') && trim($query) !== '';
        $result = $searched ? $service->verify($docType, $query) : null;

        return Inertia::render('Public/VerifyDocument', [
            'docType' => $docType,
            'query' => $query,
            'searched' => $searched,
            'result' => $result,
        ]);
    }
}
