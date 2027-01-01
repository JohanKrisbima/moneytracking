<?php

namespace App\Services;

use App\Models\User;
use App\Notifications\MoneyTrackPushNotification;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;

class PushReminderService
{
    public function notifyAfterExpense(User $user, int $walletId, Carbon $transactionDate): void
    {
        if (! $user->pushSubscriptions()->exists()) {
            return;
        }

        try {
            $wallet = $user->wallets()->find($walletId);
            if ($wallet && $wallet->balance < 0) {
                $minusFormatted = number_format(abs($wallet->balance), 0, ',', '.');
                $user->notify(new MoneyTrackPushNotification(
                    title: 'Saldo Dompet Minus',
                    body: "Saldo dompet {$wallet->name} saat ini -Rp {$minusFormatted}.",
                    url: '/wallets',
                ));
            }

            $monthlyIncome = $user->monthlyIncomes()
                ->where('month', $transactionDate->month)
                ->where('year', $transactionDate->year)
                ->first();

            if ($monthlyIncome && (float) $monthlyIncome->amount > 0) {
                $totalExpense = (float) $user->transactions()
                    ->where('type', 'expense')
                    ->whereMonth('transaction_date', $transactionDate->month)
                    ->whereYear('transaction_date', $transactionDate->year)
                    ->sum('amount');

                $percent = ($totalExpense / (float) $monthlyIncome->amount) * 100;
                $roundedPercent = (int) round($percent);

                if ($percent >= 100) {
                    $user->notify(new MoneyTrackPushNotification(
                        title: 'Uang Bulanan Terlampaui',
                        body: "Pengeluaran bulan ini sudah mencapai {$roundedPercent}% dari patokan Uang Bulanan Anda.",
                        url: '/monthly-incomes',
                    ));
                } elseif ($percent >= 80) {
                    $user->notify(new MoneyTrackPushNotification(
                        title: 'Peringatan Uang Bulanan',
                        body: "Pengeluaran bulan ini sudah mencapai {$roundedPercent}% dari patokan Uang Bulanan Anda.",
                        url: '/monthly-incomes',
                    ));
                }
            }
        } catch (\Throwable $e) {
            Log::warning('WebPush notifyAfterExpense failed: ' . $e->getMessage());
        }
    }

    public function sendDailyReminders(): int
    {
        $today = Carbon::today('Asia/Jakarta')->toDateString();
        $sent = 0;

        $users = User::whereHas('pushSubscriptions')
            ->whereDoesntHave('transactions', function ($query) use ($today) {
                $query->whereDate('transaction_date', $today);
            })
            ->get();

        foreach ($users as $user) {
            try {
                $user->notify(new MoneyTrackPushNotification(
                    title: 'Pengingat Catat Keuangan',
                    body: 'Sudah catat pengeluaran hari ini? Yuk catat sebelum lupa!',
                    url: '/transactions',
                ));
                $sent++;
            } catch (\Throwable $e) {
                Log::warning("WebPush daily reminder failed for user {$user->id}: " . $e->getMessage());
            }
        }

        return $sent;
    }

    public function sendMonthlySummaries(): int
    {
        $now = Carbon::now('Asia/Jakarta');
        $sent = 0;

        $users = User::whereHas('pushSubscriptions')->get();

        foreach ($users as $user) {
            try {
                $income = (float) $user->transactions()
                    ->where('type', 'income')
                    ->whereMonth('transaction_date', $now->month)
                    ->whereYear('transaction_date', $now->year)
                    ->sum('amount');

                $expense = (float) $user->transactions()
                    ->where('type', 'expense')
                    ->whereMonth('transaction_date', $now->month)
                    ->whereYear('transaction_date', $now->year)
                    ->sum('amount');

                $incomeFmt = number_format($income, 0, ',', '.');
                $expenseFmt = number_format($expense, 0, ',', '.');

                $user->notify(new MoneyTrackPushNotification(
                    title: 'Ringkasan Keuangan Bulan Ini',
                    body: "Pemasukan Rp {$incomeFmt}, Pengeluaran Rp {$expenseFmt}. Cek detailnya di Laporan.",
                    url: '/reports',
                ));
                $sent++;
            } catch (\Throwable $e) {
                Log::warning("WebPush monthly summary failed for user {$user->id}: " . $e->getMessage());
            }
        }

        return $sent;
    }
}
