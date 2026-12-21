export type MonthlyIncome = {
    id: number;
    month: number;
    year: number;
    amount: number;
    description: string | null;
    actual_expense: number;
    remaining: number;
    usage_percentage: number;
    created_at: string | null;
};

export type MonthlyIncomeForm = {
    month: string;
    year: string;
    amount: string;
    description: string;
};

export type MonthlyIncomeSummary = {
    total_budget: number;
    total_expense: number;
    total_remain: number;
    months_count: number;
};

export type MonthlyIncomeFilters = {
    year: number;
};

export const MONTH_OPTIONS = [
    { label: "Januari", value: "1" },
    { label: "Februari", value: "2" },
    { label: "Maret", value: "3" },
    { label: "April", value: "4" },
    { label: "Mei", value: "5" },
    { label: "Juni", value: "6" },
    { label: "Juli", value: "7" },
    { label: "Agustus", value: "8" },
    { label: "September", value: "9" },
    { label: "Oktober", value: "10" },
    { label: "November", value: "11" },
    { label: "Desember", value: "12" },
];

export function getMonthName(month: number): string {
    return (
        MONTH_OPTIONS.find((m) => Number(m.value) === month)?.label ??
        `Bulan ${month}`
    );
}
