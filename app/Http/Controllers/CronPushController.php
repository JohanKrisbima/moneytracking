<?php

namespace App\Http\Controllers;

use App\Services\PushReminderService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CronPushController extends Controller
{
    public function handle(Request $request, PushReminderService $pushService): JsonResponse
    {
        $expectedSecret = (string) env('CRON_SECRET', '');
        $providedSecret = (string) (
            $request->header('X-Cron-Secret')
            ?? $request->bearerToken()
            ?? $request->query('secret', '')
        );

        if ($expectedSecret === '' || ! hash_equals($expectedSecret, $providedSecret)) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        $dailySent = $pushService->sendDailyReminders();

        $now = Carbon::now('Asia/Jakarta');
        $monthlySent = 0;
        if ($now->isSameDay($now->copy()->endOfMonth())) {
            $monthlySent = $pushService->sendMonthlySummaries();
        }

        return response()->json([
            'ok' => true,
            'daily_reminders_sent' => $dailySent,
            'monthly_summaries_sent' => $monthlySent,
        ]);
    }
}
