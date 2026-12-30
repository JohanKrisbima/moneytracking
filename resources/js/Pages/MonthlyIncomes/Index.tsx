import { Head, router, usePage } from "@inertiajs/react";
import {
    Calendar,
    CircleDollarSign,
    Pencil,
    Plus,
    Scale,
    Trash2,
    TrendingDown,
    Wallet as WalletIcon,
} from "lucide-react";
import { useEffect, useState } from "react";

import AppLayout from "@/Components/Layouts/AppLayout";
import MonthlyIncomeFormModal from "@/Components/MonthlyIncome/MonthlyIncomeFormModal";
import Button from "@/Components/UI/Button";
import Card from "@/Components/UI/Card";
import { useSweetAlert } from "@/Hooks/useSweetAlert";
import {
    getMonthName,
    type MonthlyIncome,
    type MonthlyIncomeFilters,
    type MonthlyIncomeSummary,
} from "@/Types/monthlyIncome";
import { formatRupiah } from "@/Utils/currency";

type PageProps = {
    monthly_incomes: MonthlyIncome[];
    summary: MonthlyIncomeSummary;
    filters: MonthlyIncomeFilters;
    available_years: number[];
    flash: {
        success?: string;
        error?: string;
    };
};

// Helper menentukan warna & label status berdasarkan persentase pemakaian
function getUsageStatus(percentage: number) {
    if (percentage >= 100) {
        return {
            label: "Melebihi Batas",
            barColor: "#B54A3F",
            badgeClass: "bg-[#B54A3F]/10 text-[#B54A3F]",
        };
    }
    if (percentage >= 75) {
        return {
            label: "Hampir Habis",
            barColor: "#C2632A",
            badgeClass: "bg-[#C2632A]/10 text-[#C2632A]",
        };
    }
    return {
        label: "Aman",
        barColor: "#4B7B5D",
        badgeClass: "bg-[#4B7B5D]/10 text-[#4B7B5D]",
    };
}

export default function Index() {
    const { success, error, confirm } = useSweetAlert();
    const { monthly_incomes, summary, filters, available_years, flash } =
        usePage<PageProps>().props;

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<MonthlyIncome | null>(null);

    // Tampilkan toast SweetAlert setiap ada flash message dari Laravel
    useEffect(() => {
        if (flash.success) success(flash.success);
        if (flash.error) error(flash.error);
    }, [flash.success, flash.error, success, error]);

    const handleYearChange = (year: string) => {
        router.get(
            "/monthly-incomes",
            { year },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const handleOpenCreate = () => {
        setEditingItem(null);
        setIsModalOpen(true);
    };

    const handleOpenEdit = (item: MonthlyIncome) => {
        setEditingItem(item);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingItem(null);
    };

    const handleDelete = async (item: MonthlyIncome) => {
        const isConfirmed = await confirm({
            title: "Hapus Uang Bulanan?",
            text: `Data ${getMonthName(item.month)} ${item.year} (${formatRupiah(item.amount)}) akan dihapus permanen.`,
            confirmButtonText: "Ya, Hapus!",
        });

        if (!isConfirmed) return;

        router.delete(`/monthly-incomes/${item.id}`, {
            preserveScroll: true,
        });
    };

    const isRemainPositive = summary.total_remain >= 0;
    const totalUsagePercent =
        summary.total_budget > 0
            ? Math.round((summary.total_expense / summary.total_budget) * 1000) /
              10
            : 0;

    return (
        <AppLayout>
            <Head title="Uang Bulanan - MoneyTrack" />

            <div className="space-y-8 pb-10">
                {/* 1. Header & Tombol Aksi */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="font-[Fraunces] text-3xl font-semibold text-[#2B2724]">
                            Uang Bulanan
                        </h1>
                        <p className="mt-1 text-sm text-[#6B6560]">
                            Tetapkan patokan uang bulanan dan bandingkan dengan
                            realisasi pengeluaran transaksimu.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        {/* Filter Tahun */}
                        <div className="flex items-center gap-2 rounded-xl border border-black/10 bg-white/80 px-3 py-2 shadow-xs">
                            <Calendar className="h-4 w-4 text-[#C2632A]" />
                            <select
                                value={filters.year}
                                onChange={(e) =>
                                    handleYearChange(e.target.value)
                                }
                                className="bg-transparent text-xs font-semibold text-[#2B2724] focus:outline-hidden"
                            >
                                {available_years.map((year) => (
                                    <option key={year} value={year}>
                                        Tahun {year}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <Button onClick={handleOpenCreate}>
                            <Plus className="h-4 w-4" />
                            <span>Tambah Uang Bulanan</span>
                        </Button>
                    </div>
                </div>

                {/* 2. Kartu Ringkasan Tahunan */}
                {/* 2a. Mobile: 1 Kartu Ringkas (Deep Forest Green / Brick jika minus) */}
                <div
                    className={`rounded-[24px] p-5 text-white shadow-sm lg:hidden ${
                        isRemainPositive ? "bg-[#244D3D]" : "bg-[#9B3B31]"
                    }`}
                >
                    <p className="text-xs font-medium text-white/80">
                        Sisa patokan {filters.year}
                    </p>

                    <div className="mt-1 font-[Inter] text-3xl font-bold tabular-nums tracking-tight text-white">
                        {isRemainPositive ? "" : "-"}
                        {formatRupiah(Math.abs(summary.total_remain))}
                    </div>

                    <p className="mt-1 text-xs text-white/90">
                        {isRemainPositive
                            ? "Masih dalam batas aman"
                            : "Melebihi total uang bulanan"}
                    </p>

                    <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-white/20">
                        <div
                            className="h-full rounded-full bg-[#E8986B] transition-all duration-500"
                            style={{
                                width: `${Math.min(totalUsagePercent, 100)}%`,
                            }}
                        />
                    </div>

                    <p className="mt-2 text-xs text-white/85">
                        {totalUsagePercent}% terpakai dari{" "}
                        {summary.months_count} bulan tercatat
                    </p>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                        <div className="rounded-2xl bg-[#FBF7F2] px-3.5 py-3">
                            <span className="block text-[11px] font-medium text-[#6B6560]">
                                Uang bulanan
                            </span>
                            <span className="mt-0.5 block font-[Inter] text-sm font-bold tabular-nums text-[#2B2724]">
                                {formatRupiah(summary.total_budget)}
                            </span>
                        </div>
                        <div className="rounded-2xl bg-[#FBF7F2] px-3.5 py-3">
                            <span className="block text-[11px] font-medium text-[#6B6560]">
                                Pengeluaran
                            </span>
                            <span className="mt-0.5 block font-[Inter] text-sm font-bold tabular-nums text-[#B54A3F]">
                                -{formatRupiah(summary.total_expense)}
                            </span>
                        </div>
                    </div>
                </div>

                {/* 2b. Desktop: Grid 3 Kartu */}
                <div className="hidden gap-4 lg:grid lg:grid-cols-3">
                    <Card className="flex flex-col justify-between p-5">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#6B6560]">
                                Total Uang Bulanan ({filters.year})
                            </span>
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C2632A]/10 text-[#C2632A]">
                                <CircleDollarSign className="h-4 w-4" />
                            </div>
                        </div>
                        <div className="mt-3">
                            <div className="font-[Inter] text-2xl font-bold tabular-nums text-[#2B2724]">
                                {formatRupiah(summary.total_budget)}
                            </div>
                            <span className="text-xs text-[#6B6560]">
                                Dari {summary.months_count} bulan tercatat
                            </span>
                        </div>
                    </Card>

                    <Card className="flex flex-col justify-between p-5">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#6B6560]">
                                Total Pengeluaran Aktual
                            </span>
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#B54A3F]/10 text-[#B54A3F]">
                                <TrendingDown className="h-4 w-4" />
                            </div>
                        </div>
                        <div className="mt-3">
                            <div className="font-[Inter] text-2xl font-bold tabular-nums text-[#B54A3F]">
                                -{formatRupiah(summary.total_expense)}
                            </div>
                            <span className="text-xs text-[#6B6560]">
                                Akumulasi transaksi keluar bulan tercatat
                            </span>
                        </div>
                    </Card>

                    <Card className="flex flex-col justify-between p-5">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#6B6560]">
                                Total Sisa Patokan
                            </span>
                            <div
                                className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                                    isRemainPositive
                                        ? "bg-[#4B7B5D]/10 text-[#4B7B5D]"
                                        : "bg-[#B54A3F]/10 text-[#B54A3F]"
                                }`}
                            >
                                <Scale className="h-4 w-4" />
                            </div>
                        </div>
                        <div className="mt-3">
                            <div
                                className={`font-[Inter] text-2xl font-bold tabular-nums ${
                                    isRemainPositive
                                        ? "text-[#4B7B5D]"
                                        : "text-[#B54A3F]"
                                }`}
                            >
                                {isRemainPositive ? "" : "-"}
                                {formatRupiah(Math.abs(summary.total_remain))}
                            </div>
                            <span className="text-xs text-[#6B6560]">
                                {isRemainPositive
                                    ? "Masih dalam batas aman"
                                    : "Melebihi total uang bulanan"}
                            </span>
                        </div>
                    </Card>
                </div>

                {/* 3. Daftar Kartu Per Bulan */}
                {monthly_incomes.length === 0 ? (
                    <Card className="flex flex-col items-center justify-center gap-3 p-12 text-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C2632A]/10 text-[#C2632A]">
                            <WalletIcon className="h-6 w-6" />
                        </div>
                        <div>
                            <h3 className="font-[Fraunces] text-lg font-semibold text-[#2B2724]">
                                Belum ada data di tahun {filters.year}
                            </h3>
                            <p className="mt-1 text-sm text-[#6B6560]">
                                Mulai catat uang bulananmu untuk memantau sisa
                                jatah pengeluaran tiap bulan.
                            </p>
                        </div>
                        <Button onClick={handleOpenCreate} className="mt-2">
                            <Plus className="h-4 w-4" />
                            <span>Tambah Sekarang</span>
                        </Button>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {monthly_incomes.map((item) => {
                            const status = getUsageStatus(
                                item.usage_percentage,
                            );
                            const isOver = item.remaining < 0;

                            return (
                                <Card key={item.id} className="space-y-4 p-5">
                                    {/* Baris Header Bulan & Aksi */}
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-[Fraunces] text-xl font-semibold text-[#2B2724]">
                                                    {getMonthName(item.month)}{" "}
                                                    {item.year}
                                                </h3>
                                                <span
                                                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${status.badgeClass}`}
                                                >
                                                    {status.label}
                                                </span>
                                            </div>
                                            {item.description && (
                                                <p className="mt-1 text-xs text-[#6B6560]">
                                                    {item.description}
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleOpenEdit(item)
                                                }
                                                title="Edit"
                                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 bg-white/70 text-[#2B2724] transition hover:border-[#C2632A] hover:text-[#C2632A]"
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDelete(item)
                                                }
                                                title="Hapus"
                                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-200/70 bg-red-50/70 text-red-600 transition hover:bg-red-100"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Rincian Angka: Patokan vs Aktual vs Sisa */}
                                    <div className="grid grid-cols-3 gap-3 rounded-xl bg-black/[0.025] p-3 text-xs">
                                        <div>
                                            <span className="block text-[#6B6560]">
                                                Patokan
                                            </span>
                                            <span className="mt-0.5 block font-[Inter] text-sm font-bold tabular-nums text-[#2B2724]">
                                                {formatRupiah(item.amount)}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="block text-[#6B6560]">
                                                Terpakai
                                            </span>
                                            <span className="mt-0.5 block font-[Inter] text-sm font-bold tabular-nums text-[#B54A3F]">
                                                {formatRupiah(
                                                    item.actual_expense,
                                                )}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="block text-[#6B6560]">
                                                {isOver ? "Minus" : "Sisa"}
                                            </span>
                                            <span
                                                className={`mt-0.5 block font-[Inter] text-sm font-bold tabular-nums ${
                                                    isOver
                                                        ? "text-[#B54A3F]"
                                                        : "text-[#4B7B5D]"
                                                }`}
                                            >
                                                {isOver ? "-" : ""}
                                                {formatRupiah(
                                                    Math.abs(item.remaining),
                                                )}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Progress Bar Dinamis */}
                                    <div className="space-y-1.5">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-[#6B6560]">
                                                Realisasi pemakaian
                                            </span>
                                            <span className="font-[Inter] font-bold tabular-nums text-[#2B2724]">
                                                {item.usage_percentage}%
                                            </span>
                                        </div>
                                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/5">
                                            <div
                                                className="h-full rounded-full transition-all duration-500"
                                                style={{
                                                    width: `${Math.min(item.usage_percentage, 100)}%`,
                                                    backgroundColor:
                                                        status.barColor,
                                                }}
                                            />
                                        </div>
                                    </div>
                                </Card>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Modal Tambah / Edit */}
            <MonthlyIncomeFormModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                monthlyIncome={editingItem}
                defaultYear={filters.year}
            />
        </AppLayout>
    );
}
