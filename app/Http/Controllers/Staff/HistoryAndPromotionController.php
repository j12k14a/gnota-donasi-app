<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\AssistanceHistory;
use App\Models\ClassPromotion;
use App\Models\Setting;
use App\Services\ClassPromotionService;
use App\Services\HistoryService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class HistoryAndPromotionController extends Controller
{
    public function historyIndex()
    {
        return Inertia::render('Staff/History/Index', [
            'histories' => AssistanceHistory::with('province:id,name')->orderByDesc('academic_year')->orderBy('stage')->get(),
            'activeYear' => Setting::getValue('active_academic_year', '2026/2027'),
        ]);
    }

    public function generateHistory(Request $request, HistoryService $service)
    {
        $validated = $request->validate([
            'academic_year' => 'required|string|max:20',
            'stage' => 'required|integer|min:1|max:12',
        ]);

        $count = $service->generate($validated['academic_year'], (int) $validated['stage']);

        return redirect()->route('staff.history.index')->with('success', "History dibuat/diperbarui ({$count} baris agregat).");
    }

    public function lockHistory(Request $request, HistoryService $service)
    {
        $validated = $request->validate([
            'academic_year' => 'required|string|max:20',
            'stage' => 'required|integer|min:1|max:12',
        ]);

        $service->lock($validated['academic_year'], (int) $validated['stage']);

        return redirect()->route('staff.history.index')->with('success', "History TA {$validated['academic_year']} Tahap {$validated['stage']} dikunci dan tampil di portal publik.");
    }

    public function promotionsIndex(ClassPromotionService $service)
    {
        $activeYear = Setting::getValue('active_academic_year', '2026/2027');

        return Inertia::render('Staff/Promotions/Index', [
            'preview' => $service->preview($activeYear),
            'promotions' => ClassPromotion::latest('id')->get(),
        ]);
    }

    public function executePromotion(Request $request, ClassPromotionService $service)
    {
        $validated = $request->validate([
            'academic_year' => 'required|string|max:20',
        ]);

        $promo = $service->execute($validated['academic_year']);

        return redirect()->route('staff.promotions.index')
            ->with('success', "Naik kelas selesai: {$promo->promoted_count} naik, {$promo->graduated_count} lulus.");
    }

    public function rollbackPromotion(ClassPromotion $promotion, ClassPromotionService $service)
    {
        $service->rollback($promotion);

        return redirect()->route('staff.promotions.index')->with('success', 'Naik kelas dibatalkan dan data siswa dikembalikan.');
    }
}
