import { Head, Link, usePage } from "@inertiajs/react";
import {
    ArrowDownLeft,
    ArrowRight,
    ArrowUpRight,
    Banknote,
    CreditCard,
    CircleDollarSign,
    Landmark,
    PiggyBank,
    Scale,
    Smartphone,
    TrendingDown,
    TrendingUp,
    Wallet as WalletIcon,
} from "lucide-react";
import { useEffect } from "react";
import AppLayout from "@/Components/Layouts/AppLayout";
import Card from "@/Components/UI/Card";
import { useSweetAlert } from "@/Hooks/useSweetAlert";
import type { Transaction } from "@/Types/transaction";
import type { Wallet } from "@/Types/wallet";
import type { MonthlyIncome } from "@/Types/monthlyIncome";
import { formatRupiah } from "@/Utils/currency";
import { formatDate } from "@/Utils/date";
type DashboardSummary = {
    total_balance: number;
    this_month_income: number;
    this_month_expense: number;
    this_month_net: number;
};
type PageProps = {
    summary: DashboardSummary;
    monthly_budget: MonthlyIncome | null;
    wallets: Wallet[];
    recent_transactions: Transaction[];
    flash: {
        success?: string;
        error?: string;
    };
};
const walletIcons: Record<string, typeof Landmark> = {
    bank: Landmark,
    ewallet: Smartphone,
    cash: Banknote,
    saving: PiggyBank,
};
export default function Dashboard() {
    const { success, error } = useSweetAlert();
    const { summary, monthly_budget, wallets, recent_transactions, flash } =
        usePage<PageProps>().props;
    // Tampilkan notifikasi jika ada flash message
    useEffect(() => {
        if (flash.success) success(flash.success);
        if (flash.error) error(flash.error);
    }, [flash.success, flash.error, success, error]);
    const isSurplus = summary.this_month_net >= 0;
    const budgetStatus = monthly_budget
        ? monthly_budget.usage_percentage >= 100
            ? {
                  label: "Melebihi Batas",
                  barColor: "#B54A3F",
                  badgeClass: "bg-[#B54A3F]/10 text-[#B54A3F]",
              }
            : monthly_budget.usage_percentage >= 75
              ? {
                    label: "Hampir Habis",
                    barColor: "#C2632A",
                    badgeClass: "bg-[#C2632A]/10 text-[#C2632A]",
                }
              : {
                    label: "Aman",
                    barColor: "#4B7B5D",
                    badgeClass: "bg-[#4B7B5D]/10 text-[#4B7B5D]",
                }
        : null;
    // Ambil nama bulan dan tahun saat ini (contoh: "Oktober 2026")
    const currentMonthLabel = new Intl.DateTimeFormat("id-ID", {
        month: "long",
        year: "numeric",
    }).format(new Date());
    return (
        <AppLayout>
            <Head title="Dashboard - MoneyTrack" />
            <div className="space-y-8">
                {/* 1. Header Section */}
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="font-[Fraunces] text-4xl font-semibold text-[#2B2724]">
                            Dashboard
                        </h1>
                        <p className="mt-1 text-sm text-[#6B6560]">
                            Ringkasan kesehatan finansial dan arus kas kamu pada
                            periode ini.
                        </p>
                    </div>
                    <div className="inline-flex self-start items-center gap-2 rounded-full border border-black/10 bg-white/70 px-4 py-1.5 text-xs font-semibold text-[#2B2724] shadow-xs sm:self-auto">
                        <span className="h-2 w-2 rounded-full bg-[#C2632A]" />
                        <span>Periode: {currentMonthLabel}</span>
                    </div>
                </div>
                {/* 2. Kartu Metrik Utama */}
                {/* 2a. Mobile: 1 Kartu Ringkas (Deep Forest Green, serasi dengan Uang Bulanan) */}
                <div className="rounded-[24px] bg-[#244D3D] p-5 text-white shadow-sm lg:hidden">
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-medium text-white/80">
                            Total saldo seluruh dompet
                        </p>
                        <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                isSurplus
                                    ? "bg-white/15 text-white"
                                    : "bg-[#B54A3F]/90 text-white"
                            }`}
                        >
                            {isSurplus ? "Surplus" : "Defisit"}
                        </span>
                    </div>

                    <div className="mt-1 font-[Inter] text-3xl font-bold tabular-nums tracking-tight text-white">
                        {formatRupiah(summary.total_balance)}
                    </div>

                    <p className="mt-1 text-xs text-white/85">
                        Arus kas bersih bulan ini:{" "}
                        <span className="font-[Inter] font-semibold tabular-nums text-white">
                            {isSurplus ? "+" : ""}
                            {formatRupiah(summary.this_month_net)}
                        </span>
                    </p>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                        <div className="rounded-2xl bg-[#FBF7F2] px-3.5 py-3">
                            <span className="block text-[11px] font-medium text-[#6B6560]">
                                Pemasukan
                            </span>
                            <span className="mt-0.5 block truncate font-[Inter] text-sm font-bold tabular-nums text-[#4B7B5D]">
                                +{formatRupiah(summary.this_month_income)}
                            </span>
                        </div>
                        <div className="rounded-2xl bg-[#FBF7F2] px-3.5 py-3">
                            <span className="block text-[11px] font-medium text-[#6B6560]">
                                Pengeluaran
                            </span>
                            <span className="mt-0.5 block truncate font-[Inter] text-sm font-bold tabular-nums text-[#B54A3F]">
                                -{formatRupiah(summary.this_month_expense)}
                            </span>
                        </div>
                    </div>
                </div>

                {/* 2b. Desktop: 4 Kartu Metrik */}
                <div className="hidden gap-4 lg:grid lg:grid-cols-4">
                    {/* A. Total Saldo Seluruh Dompet */}
                    <Card className="flex flex-col justify-between p-3.5 sm:p-5">
                        <div className="flex items-start justify-between gap-2">
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6B6560] sm:text-xs">
                                Total Saldo
                            </span>
                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#C2632A]/10 text-[#C2632A] sm:h-9 sm:w-9 sm:rounded-xl">
                                <WalletIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                            </div>
                        </div>
                        <div className="mt-2.5 sm:mt-3">
                            <div className="truncate font-[Inter] text-base font-bold tabular-nums text-[#2B2724] sm:text-2xl">
                                {formatRupiah(summary.total_balance)}
                            </div>
                            <span className="text-[11px] text-[#6B6560] sm:text-xs">
                                Akumulasi dompet
                            </span>
                        </div>
                    </Card>
                    {/* B. Pemasukan Bulan Ini */}
                    <Card className="flex flex-col justify-between p-3.5 sm:p-5">
                        <div className="flex items-start justify-between gap-2">
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6B6560] sm:text-xs">
                                Pemasukan
                            </span>
                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#4B7B5D]/10 text-[#4B7B5D] sm:h-9 sm:w-9 sm:rounded-xl">
                                <TrendingUp className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                            </div>
                        </div>
                        <div className="mt-2.5 sm:mt-3">
                            <div className="truncate font-[Inter] text-base font-bold tabular-nums text-[#4B7B5D] sm:text-2xl">
                                +{formatRupiah(summary.this_month_income)}
                            </div>
                            <span className="text-[11px] text-[#6B6560] sm:text-xs">
                                Kas masuk bulan ini
                            </span>
                        </div>
                    </Card>
                    {/* C. Pengeluaran Bulan Ini */}
                    <Card className="flex flex-col justify-between p-3.5 sm:p-5">
                        <div className="flex items-start justify-between gap-2">
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6B6560] sm:text-xs">
                                Pengeluaran
                            </span>
                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#B54A3F]/10 text-[#B54A3F] sm:h-9 sm:w-9 sm:rounded-xl">
                                <TrendingDown className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                            </div>
                        </div>
                        <div className="mt-2.5 sm:mt-3">
                            <div className="truncate font-[Inter] text-base font-bold tabular-nums text-[#B54A3F] sm:text-2xl">
                                -{formatRupiah(summary.this_month_expense)}
                            </div>
                            <span className="text-[11px] text-[#6B6560] sm:text-xs">
                                Kas keluar bulan ini
                            </span>
                        </div>
                    </Card>
                    {/* D. Arus Kas Bersih (Net Flow) */}
                    <Card className="flex flex-col justify-between p-3.5 sm:p-5">
                        <div className="flex items-start justify-between gap-2">
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6B6560] sm:text-xs">
                                Arus Kas Bersih
                            </span>
                            <div
                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg sm:h-9 sm:w-9 sm:rounded-xl ${
                                    isSurplus
                                        ? "bg-[#4B7B5D]/10 text-[#4B7B5D]"
                                        : "bg-[#B54A3F]/10 text-[#B54A3F]"
                                }`}
                            >
                                <Scale className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                            </div>
                        </div>
                        <div className="mt-2.5 sm:mt-3">
                            <div
                                className={`truncate font-[Inter] text-base font-bold tabular-nums sm:text-2xl ${
                                    isSurplus
                                        ? "text-[#4B7B5D]"
                                        : "text-[#B54A3F]"
                                }`}
                            >
                                {isSurplus ? "+" : ""}
                                {formatRupiah(summary.this_month_net)}
                            </div>
                            <span
                                className={`inline-flex items-center gap-1 text-[11px] font-medium sm:text-xs ${
                                    isSurplus
                                        ? "text-[#4B7B5D]"
                                        : "text-[#B54A3F]"
                                }`}
                            >
                                {isSurplus
                                    ? "● Surplus (Hemat)"
                                    : "● Defisit (Pengeluaran > Pemasukan)"}
                            </span>
                        </div>
                    </Card>
                </div>

                {/* 2b. Pantauan Uang Bulanan Bulan Ini */}
                {monthly_budget && budgetStatus ? (
                    <Card className="space-y-4 p-5">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C2632A]/10 text-[#C2632A]">
                                    <CircleDollarSign className="h-5 w-5" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h2 className="font-[Fraunces] text-lg font-semibold text-[#2B2724]">
                                            Uang Bulanan ({currentMonthLabel})
                                        </h2>
                                        <span
                                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${budgetStatus.badgeClass}`}
                                        >
                                            {budgetStatus.label}
                                        </span>
                                    </div>
                                    <p className="text-xs text-[#6B6560]">
                                        {monthly_budget.description ||
                                            "Patokan pengeluaran bulan berjalan"}
                                    </p>
                                </div>
                            </div>

                            <Link
                                href="/monthly-incomes"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C2632A] hover:underline"
                            >
                                <span>Kelola Uang Bulanan</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 gap-3 rounded-xl bg-black/[0.025] p-3.5 sm:grid-cols-3">
                            <div>
                                <span className="block text-xs text-[#6B6560]">
                                    Patokan Bulan Ini
                                </span>
                                <span className="mt-0.5 block font-[Inter] text-base font-bold tabular-nums text-[#2B2724]">
                                    {formatRupiah(monthly_budget.amount)}
                                </span>
                            </div>
                            <div>
                                <span className="block text-xs text-[#6B6560]">
                                    Sudah Terpakai
                                </span>
                                <span className="mt-0.5 block font-[Inter] text-base font-bold tabular-nums text-[#B54A3F]">
                                    {formatRupiah(
                                        monthly_budget.actual_expense,
                                    )}
                                </span>
                            </div>
                            <div>
                                <span className="block text-xs text-[#6B6560]">
                                    {monthly_budget.remaining < 0
                                        ? "Melebihi Batas"
                                        : "Sisa Uang Bulanan"}
                                </span>
                                <span
                                    className={`mt-0.5 block font-[Inter] text-base font-bold tabular-nums ${
                                        monthly_budget.remaining < 0
                                            ? "text-[#B54A3F]"
                                            : "text-[#4B7B5D]"
                                    }`}
                                >
                                    {monthly_budget.remaining < 0 ? "-" : ""}
                                    {formatRupiah(
                                        Math.abs(monthly_budget.remaining),
                                    )}
                                </span>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs">
                                <span className="text-[#6B6560]">
                                    Realisasi pemakaian bulan ini
                                </span>
                                <span className="font-[Inter] font-bold tabular-nums text-[#2B2724]">
                                    {monthly_budget.usage_percentage}%
                                </span>
                            </div>
                            <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/5">
                                <div
                                    className="h-full rounded-full transition-all duration-500"
                                    style={{
                                        width: `${Math.min(monthly_budget.usage_percentage, 100)}%`,
                                        backgroundColor: budgetStatus.barColor,
                                    }}
                                />
                            </div>
                        </div>
                    </Card>
                ) : (
                    <Card className="flex flex-col items-start justify-between gap-3 p-5 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C2632A]/10 text-[#C2632A]">
                                <CircleDollarSign className="h-5 w-5" />
                            </div>
                            <div>
                                <h2 className="font-[Fraunces] text-lg font-semibold text-[#2B2724]">
                                    Belum ada patokan Uang Bulanan (
                                    {currentMonthLabel})
                                </h2>
                                <p className="text-xs text-[#6B6560]">
                                    Tetapkan target uang bulanan agar Dashboard
                                    bisa memantau sisa jatahmu secara otomatis.
                                </p>
                            </div>
                        </div>

                        <Link
                            href="/monthly-incomes"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#C2632A] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#A34F1E]"
                        >
                            <span>Atur Uang Bulanan</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </Card>
                )}

                {/* 3. Grid 2 Kolom: Dompet & Transaksi Terbaru */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Kolom Kiri: Dompet Kamu (5 Kolom) */}
                    <div className="space-y-4 lg:col-span-5">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <h2 className="font-[Fraunces] text-xl font-semibold text-[#2B2724]">
                                    Dompet Saya
                                </h2>
                                <span className="rounded-full bg-black/5 px-2 py-0.5 text-xs font-medium text-[#6B6560]">
                                    {wallets.length}
                                </span>
                            </div>
                            <Link
                                href="/wallets"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#C2632A] transition hover:underline"
                            >
                                <span>Kelola</span>
                                <ArrowRight className="h-3 w-3" />
                            </Link>
                        </div>
                        <Card className="divide-y divide-black/5 p-2">
                            {wallets.length === 0 ? (
                                <div className="py-8 text-center text-xs text-[#6B6560]">
                                    Belum ada dompet dibuat.
                                </div>
                            ) : (
                                wallets.map((wallet) => {
                                    const IconComponent =
                                        walletIcons[wallet.type] || Landmark;
                                    return (
                                        <div
                                            key={wallet.id}
                                            className="flex items-center justify-between p-3 transition hover:bg-black/[0.02]"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2B2724]/5 text-[#2B2724]">
                                                    <IconComponent className="h-5 w-5 text-[#6B6560]" />
                                                </div>
                                                <div>
                                                    <div className="text-sm font-semibold text-[#2B2724]">
                                                        {wallet.name}
                                                    </div>
                                                    <div className="text-xs uppercase text-[#6B6560]">
                                                        {wallet.type}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="font-[Inter] text-sm font-bold tabular-nums text-[#2B2724]">
                                                    {formatRupiah(
                                                        wallet.balance ?? 0,
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </Card>
                    </div>
                    {/* Kolom Kanan: Transaksi Terkini (7 Kolom) */}
                    <div className="space-y-4 lg:col-span-7">
                        <div className="flex items-center justify-between">
                            <h2 className="font-[Fraunces] text-xl font-semibold text-[#2B2724]">
                                Transaksi Terkini
                            </h2>
                            <Link
                                href="/transactions"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#C2632A] transition hover:underline"
                            >
                                <span>Lihat Semua</span>
                                <ArrowRight className="h-3 w-3" />
                            </Link>
                        </div>
                        <Card className="divide-y divide-black/5 p-2">
                            {recent_transactions.length === 0 ? (
                                <div className="py-12 text-center text-xs text-[#6B6560]">
                                    Belum ada transaksi yang dicatat.
                                </div>
                            ) : (
                                recent_transactions.map((tx) => {
                                    const isIncome = tx.type === "income";
                                    return (
                                        <div
                                            key={tx.id}
                                            className="flex items-center justify-between p-3.5 transition hover:bg-black/[0.02]"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div
                                                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                                                        isIncome
                                                            ? "bg-[#4B7B5D]/10 text-[#4B7B5D]"
                                                            : "bg-[#B54A3F]/10 text-[#B54A3F]"
                                                    }`}
                                                >
                                                    {isIncome ? (
                                                        <ArrowDownLeft className="h-4 w-4" />
                                                    ) : (
                                                        <ArrowUpRight className="h-4 w-4" />
                                                    )}
                                                </div>
                                                <div>
                                                    <div className="text-sm font-semibold text-[#2B2724]">
                                                        {tx.category?.name ||
                                                            tx.description ||
                                                            "Transaksi"}
                                                    </div>
                                                    <div className="flex items-center gap-2 text-xs text-[#6B6560]">
                                                        <span>
                                                            {tx.wallet?.name}
                                                        </span>
                                                        <span>•</span>
                                                        <span>
                                                            {formatDate(
                                                                tx.transaction_date,
                                                            )}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div
                                                    className={`font-[Inter] text-sm font-bold tabular-nums ${
                                                        isIncome
                                                            ? "text-[#4B7B5D]"
                                                            : "text-[#B54A3F]"
                                                    }`}
                                                >
                                                    {isIncome ? "+" : "-"}
                                                    {formatRupiah(tx.amount)}
                                                </div>
                                                {tx.description && (
                                                    <div className="max-w-[140px] truncate text-xs text-[#6B6560]">
                                                        {tx.description}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
