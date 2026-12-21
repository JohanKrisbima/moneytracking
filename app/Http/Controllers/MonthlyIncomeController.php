<?php

namespace App\Http\Controllers;

use App\Models\MonthlyIncome;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class MonthlyIncomeController extends Controller
{
    //
    public function index(Request $request)
    {
        $user = $request->user();

        // 1. Filter tahun (default: tahun berjalan)
        $selectedYear = (int) $request->input('year', Carbon::now()->year);

        // 2. Ambil semua data uang bulanan user pada tahun tersebut
        $monthlyIncomes = $user->monthlyIncomes()
            ->where('year', $selectedYear)
            ->orderBy('month', 'desc')
            ->get();
        
        // 3. Ambil semua pengeluaran aktual pada tahun tersebut dalam 1 query
        //    Lalu kelompokkan per bulan agar tidak terjadi N+1 query
        $expensesByMonth = $user->transactions()
            ->where('type', 'expense')
            ->whereYear('transaction_date', $selectedYear)
            ->get()
            ->groupBy(fn ($t) => Carbon::parse($t->transaction_date)->month)
            ->map(fn ($items) => (float) $items->sum('amount'));

        // 4. Gabungkan data target uang bulanan + realisasi pengeluaran aktual
        $records = $monthlyIncomes->map(function (MonthlyIncome $item) use ($expensesByMonth) {
            $budget = (float) $item->amount;
            $actualExpense = (float) ($expensesByMonth->get($item->month, 0));
            $remaining = $budget - $actualExpense;
            $usagePercentage = $budget > 0
                ? round(($actualExpense / $budget) * 100, 1)
                : 0;

            return [
                'id'               => $item->id,
                'month'            => $item->month,
                'year'             => $item->year,
                'amount'           => $budget,
                'description'      => $item->description,
                'actual_expense'   => $actualExpense,
                'remaining'        => $remaining,
                'usage_percentage' => $usagePercentage,
                'created_at'       => $item->created_at?->toISOString(),
            ];
        })->values();

        // 5. Ringkasan tahunan untuk kartu statistik di atas halaman
        $totalBudget = (float) $records->sum('amount');
        $totalExpense = (float) $records->sum('actual_expense');

        // 6. Daftar tahun untuk pilihan dropdown filter
        $availableYears = $user->monthlyIncomes()
            ->select('year')
            ->distinct()
            ->orderBy('year', 'desc')
            ->pluck('year')
            ->push(Carbon::now()->year)
            ->unique()
            ->sortDesc()
            ->values();

        return Inertia::render('MonthlyIncomes/Index', [
            'monthly_incomes' => $records,
            'summary' => [
                'total_budget'  => $totalBudget,
                'total_expense' => $totalExpense,
                'total_remain'  => $totalBudget - $totalExpense,
                'months_count'  => $records->count(),
            ],
            'filters' => [
                'year' => $selectedYear,
            ],
            'available_years' => $availableYears,
        ]);
    }

    public function store(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate(
            [
                'month' => ['required', 'integer', 'between:1,12'],
                'year'  => [
                    'required',
                    'integer',
                    'min:2000',
                    'max:2100',
                    // Unik per kombinasi (user_id, month, year)
                    Rule::unique('monthly_incomes', 'year')
                        ->where(fn ($query) => $query
                            ->where('user_id', $user->id)
                            ->where('month', $request->input('month'))),
                ],
                'amount'      => ['required', 'numeric', 'gt:0'],
                'description' => ['nullable', 'string', 'max:500'],
            ],
            [
                'month.required' => 'Bulan wajib dipilih.',
                'month.between'  => 'Bulan harus di antara 1 sampai 12.',
                'year.required'  => 'Tahun wajib diisi.',
                'year.unique'    => 'Uang bulanan untuk bulan dan tahun ini sudah ada.',
                'amount.required' => 'Nominal uang bulanan wajib diisi.',
                'amount.gt'      => 'Nominal harus lebih dari 0.',
            ]
        );

        $user->monthlyIncomes()->create($validated);

        return redirect()
            ->to('/monthly-incomes?year=' . $validated['year'])
            ->with('success', 'Uang bulanan berhasil ditambahkan.');
    }

    public function update(Request $request, MonthlyIncome $monthlyIncome)
    {
        $user = $request->user();

        // Pastikan data milik user yang sedang login
        abort_if($monthlyIncome->user_id !== $user->id, 403);

        $validated = $request->validate(
            [
                'month' => ['required', 'integer', 'between:1,12'],
                'year'  => [
                    'required',
                    'integer',
                    'min:2000',
                    'max:2100',
                    // Ignore record yang sedang diedit agar tidak bentrok dengan dirinya sendiri
                    Rule::unique('monthly_incomes', 'year')
                        ->where(fn ($query) => $query
                            ->where('user_id', $user->id)
                            ->where('month', $request->input('month')))
                        ->ignore($monthlyIncome->id),
                ],
                'amount'      => ['required', 'numeric', 'gt:0'],
                'description' => ['nullable', 'string', 'max:500'],
            ],
            [
                'month.required' => 'Bulan wajib dipilih.',
                'year.unique'    => 'Uang bulanan untuk bulan dan tahun ini sudah ada.',
                'amount.required' => 'Nominal uang bulanan wajib diisi.',
                'amount.gt'      => 'Nominal harus lebih dari 0.',
            ]
        );

        $monthlyIncome->update($validated);
        return redirect()
            ->to('/monthly-incomes?year=' . $validated['year'])
            ->with('success', 'Uang bulanan berhasil diperbarui.');
    }

    public function destroy(Request $request, MonthlyIncome $monthlyIncome)
    {
        abort_if($monthlyIncome->user_id !== $request->user()->id, 403);

        $year = $monthlyIncome->year;
        $monthlyIncome->delete();

        return redirect()
            ->to('/monthly-incomes?year=' . $year)
            ->with('success', 'Uang bulanan berhasil dihapus.');
    }
}
