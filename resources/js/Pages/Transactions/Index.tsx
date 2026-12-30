import { Head, router, usePage } from "@inertiajs/react";
import {
    ArrowDownLeft,
    ArrowUpRight,
    Plus,
    RotateCcw,
    Search,
    X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import AppLayout from "@/Components/Layouts/AppLayout";
import Button from "@/Components/UI/Button";
import Card from "@/Components/UI/Card";
import DataTable from "@/Components/UI/DataTable/DataTable";
import DataTableFilterTabs from "@/Components/UI/DataTable/DataTableFilterTabs";
import DataTablePagination from "@/Components/UI/DataTable/DataTablePagination";
import TransactionFormModal from "@/Components/Transaction/TransactionFormModal";
import { transactionColumns } from "@/Components/Transaction/TransactionColumns";

import { useSweetAlert } from "@/Hooks/useSweetAlert";
import type { Category } from "@/Types/category";
import type { Transaction } from "@/Types/transaction";
import type { Wallet } from "@/Types/wallet";
import { formatRupiah } from "@/Utils/currency";

function formatFullDateHeading(dateStr: string): string {
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return dateStr;

    return new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(date);
}

type PaginatedData<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from?: number;
    to?: number;
};

type PageProps = {
    transactions: PaginatedData<Transaction>;
    wallets: Wallet[];
    categories: Category[];
    filters: {
        search?: string;
        sort?: string;
        direction?: "asc" | "desc";
        type?: string;
        wallet_id?: string;
        category_id?: string;
        start_date?: string;
        end_date?: string;
    };
    flash: {
        success?: string;
        error?: string;
    };
};

export default function Index() {
    const { success, error, confirm } = useSweetAlert();
    const { transactions, wallets, categories, filters, flash } =
        usePage<PageProps>().props;

    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [editingTransaction, setEditingTransaction] =
        useState<Transaction | null>(null);
    const [mobileSearch, setMobileSearch] = useState(filters.search ?? "");
    const isFirstMobileSearch = useRef(true);

    // Sinkronkan input search mobile saat filters.search berubah dari luar
    useEffect(() => {
        setMobileSearch(filters.search ?? "");
    }, [filters.search]);

    // Debounce pencarian di mobile agar sama responsifnya dengan DataTable
    useEffect(() => {
        if (isFirstMobileSearch.current) {
            isFirstMobileSearch.current = false;
            return;
        }
        if (mobileSearch === (filters.search ?? "")) return;

        const timer = setTimeout(() => {
            visitWithFilters({ search: mobileSearch });
        }, 400);

        return () => clearTimeout(timer);
    }, [mobileSearch]);

    // Menampilkan popup SweetAlert jika ada flash message sukses/error dari backend
    useEffect(() => {
        if (flash.success) {
            success(flash.success);
        }
        if (flash.error) {
            error(flash.error);
        }
    }, [flash.success, flash.error, success, error]);

    const handleEdit = (transaction: Transaction) => {
        setEditingTransaction(transaction);
    };

    const visitWithFilters = (overrides: {
        search?: string;
        sort?: string;
        direction?: "asc" | "desc";
        type?: string;
        start_date?: string;
        end_date?: string;
    }) => {
        const next = {
            search: filters.search,
            sort: filters.sort,
            direction: filters.direction,
            type: filters.type,
            start_date: filters.start_date,
            end_date: filters.end_date,
            ...overrides,
        };

        router.get(
            "/transactions",
            {
                search: next.search || undefined,
                sort: next.sort || undefined,
                direction: next.direction || undefined,
                type: next.type || undefined,
                start_date: next.start_date || undefined,
                end_date: next.end_date || undefined,
                page: 1,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const handleSearch = (value: string) => {
        visitWithFilters({ search: value });
    };

    const handleSort = (sort?: string, direction?: "asc" | "desc") => {
        visitWithFilters({ sort, direction });
    };

    const handleTypeFilter = (type: string) => {
        visitWithFilters({ type });
    };

    const handleDateChange = (
        key: "start_date" | "end_date",
        value: string,
    ) => {
        visitWithFilters({ [key]: value });
    };

    const handleResetDate = () => {
        visitWithFilters({ start_date: "", end_date: "" });
    };

    const hasDateFilter = Boolean(filters.start_date || filters.end_date);

    const handleDelete = async (transaction: Transaction) => {
        const isConfirmed = await confirm({
            title: "Hapus Transaksi?",
            text: `Data transaksi sebesar ${formatRupiah(transaction.amount)} ini akan dihapus secara permanen.`,
        });

        if (isConfirmed) {
            router.delete(`/transactions/${transaction.id}`, {
                preserveScroll: true,
            });
        }
    };

    const columns = useMemo(
        () =>
            transactionColumns({
                onEdit: handleEdit,
                onDelete: handleDelete,
            }),
        [],
    );

    const transactionTypeOptions = [
        { label: "Semua", value: "" },
        { label: "Pengeluaran", value: "expense" },
        { label: "Pemasukan", value: "income" },
    ];

    return (
        <AppLayout>
            <Head title="Transaksi" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                            <h1 className="font-[Fraunces] text-3xl font-semibold text-[#2B2724] sm:text-4xl">
                                Transaksi
                            </h1>
                            <span className="hidden shrink-0 whitespace-nowrap rounded-full border border-[#C2632A]/20 bg-[#C2632A]/10 px-3 py-0.5 text-xs font-semibold text-[#C2632A] md:inline-block">
                                {transactions.total} Transaksi
                            </span>
                        </div>

                        <p className="mt-1 text-sm text-[#6B6560]">
                            Pantau dan catat seluruh riwayat arus kas masuk dan
                            keluar kamu.
                        </p>
                    </div>

                    <Button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="w-full justify-center gap-1.5 rounded-full bg-[#A9501F] py-3 whitespace-nowrap shadow-sm shadow-[#A9501F]/20 hover:bg-[#8E4118] sm:w-auto sm:rounded-xl sm:py-2.5"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Tambah Transaksi</span>
                    </Button>
                </div>

                {/* MOBILE LAYOUT (Bersih langsung di atas kanvas krem) */}
                <div className="space-y-4 md:hidden">
                    {/* Search Input */}
                    <div className="relative">
                        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6560]/70" />
                        <input
                            type="text"
                            value={mobileSearch}
                            onChange={(e) => setMobileSearch(e.target.value)}
                            placeholder="Cari catatan, kategori, dompet..."
                            className="w-full rounded-2xl border border-black/10 bg-white py-3 pl-11 pr-10 text-sm text-[#2B2724] shadow-2xs outline-none transition placeholder:text-[#6B6560]/70 focus:border-[#C2632A] focus:ring-2 focus:ring-[#C2632A]/15"
                        />
                        {mobileSearch && (
                            <button
                                type="button"
                                onClick={() => setMobileSearch("")}
                                aria-label="Hapus pencarian"
                                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#6B6560]"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </div>

                    {/* Date Range (2 Kotak Label Atas) */}
                    <div className="grid grid-cols-2 gap-3">
                        <label className="block rounded-2xl border border-black/10 bg-white px-3.5 py-2.5 shadow-2xs">
                            <span className="block text-[11px] font-medium text-[#6B6560]">
                                Dari
                            </span>
                            <input
                                type="date"
                                value={filters.start_date ?? ""}
                                max={filters.end_date || undefined}
                                onChange={(e) =>
                                    handleDateChange(
                                        "start_date",
                                        e.target.value,
                                    )
                                }
                                className="mt-0.5 w-full min-w-0 bg-transparent text-xs font-semibold text-[#2B2724] focus:outline-hidden"
                            />
                        </label>

                        <label className="block rounded-2xl border border-black/10 bg-white px-3.5 py-2.5 shadow-2xs">
                            <span className="block text-[11px] font-medium text-[#6B6560]">
                                Sampai
                            </span>
                            <input
                                type="date"
                                value={filters.end_date ?? ""}
                                min={filters.start_date || undefined}
                                onChange={(e) =>
                                    handleDateChange("end_date", e.target.value)
                                }
                                className="mt-0.5 w-full min-w-0 bg-transparent text-xs font-semibold text-[#2B2724] focus:outline-hidden"
                            />
                        </label>
                    </div>

                    {/* Meta Bar: Jumlah Transaksi + Reset Tanggal */}
                    <div className="flex items-center justify-between px-1 text-xs">
                        <span className="text-[#6B6560]">
                            {transactions.total} transaksi
                        </span>
                        {hasDateFilter && (
                            <button
                                type="button"
                                onClick={handleResetDate}
                                className="font-semibold text-[#A9501F] transition hover:underline"
                            >
                                Reset tanggal
                            </button>
                        )}
                    </div>

                    {/* Segmented Pill Tabs */}
                    <div className="grid grid-cols-3 rounded-full bg-[#EAE3D8] p-1">
                        {transactionTypeOptions.map((option) => {
                            const isActive =
                                (filters.type ?? "") === option.value;
                            return (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() =>
                                        handleTypeFilter(option.value)
                                    }
                                    className={`rounded-full py-2 text-xs font-semibold transition ${
                                        isActive
                                            ? "bg-white text-[#A9501F] shadow-xs"
                                            : "text-[#6B6560] hover:text-[#2B2724]"
                                    }`}
                                >
                                    {option.label}
                                </button>
                            );
                        })}
                    </div>

                    {/* Daftar Kartu Transaksi Dikelompokkan per Tanggal */}
                    {transactions.data.length === 0 ? (
                        <div className="rounded-[20px] border border-black/5 bg-white px-5 py-10 text-center text-sm text-[#6B6560]">
                            Belum ada transaksi yang sesuai filter.
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {transactions.data.map((tx, idx) => {
                                const isExpense = tx.type === "expense";
                                const currentDayKey = (
                                    tx.transaction_date || ""
                                ).substring(0, 10);
                                const prevDayKey =
                                    idx > 0
                                        ? (
                                              transactions.data[idx - 1]
                                                  .transaction_date || ""
                                          ).substring(0, 10)
                                        : null;
                                const showDateHeader =
                                    currentDayKey !== prevDayKey;

                                return (
                                    <div key={tx.id} className="space-y-2">
                                        {showDateHeader && (
                                            <p className="px-1 text-xs font-semibold text-[#6B6560]">
                                                {formatFullDateHeading(
                                                    tx.transaction_date,
                                                )}
                                            </p>
                                        )}

                                        <div className="space-y-3 rounded-[20px] border border-black/5 bg-white p-4 shadow-2xs">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex min-w-0 items-center gap-3">
                                                    <div
                                                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                                                            isExpense
                                                                ? "bg-[#FCECEB] text-[#B54A3F]"
                                                                : "bg-[#E7F3EC] text-[#4B7B5D]"
                                                        }`}
                                                    >
                                                        {isExpense ? (
                                                            <ArrowUpRight className="h-4 w-4" />
                                                        ) : (
                                                            <ArrowDownLeft className="h-4 w-4" />
                                                        )}
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-semibold text-[#2B2724]">
                                                            {tx.category?.name ||
                                                                "Tanpa Kategori"}
                                                        </p>
                                                        <p className="truncate text-xs text-[#6B6560]">
                                                            {tx.wallet?.name ||
                                                                "Dompet"}{" "}
                                                            ·{" "}
                                                            {isExpense
                                                                ? "Pengeluaran"
                                                                : "Pemasukan"}
                                                        </p>
                                                        {tx.description && (
                                                            <p className="mt-0.5 truncate text-[11px] text-[#6B6560]/80">
                                                                {tx.description}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>

                                                <span
                                                    className={`shrink-0 font-[Inter] text-sm font-bold tabular-nums ${
                                                        isExpense
                                                            ? "text-[#B54A3F]"
                                                            : "text-[#4B7B5D]"
                                                    }`}
                                                >
                                                    {isExpense ? "-" : "+"}
                                                    {formatRupiah(tx.amount)}
                                                </span>
                                            </div>

                                            <div className="flex items-center justify-end gap-2 border-t border-black/5 pt-3">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleEdit(tx)
                                                    }
                                                    className="rounded-xl bg-[#EFEAE1] px-4 py-1.5 text-xs font-semibold text-[#2B2724] transition hover:bg-[#E4DDD1]"
                                                >
                                                    Ubah
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDelete(tx)
                                                    }
                                                    className="rounded-xl bg-[#FCECEB] px-4 py-1.5 text-xs font-semibold text-[#B54A3F] transition hover:bg-[#F8DADA]"
                                                >
                                                    Hapus
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    <DataTablePagination
                        currentPage={transactions.current_page}
                        lastPage={transactions.last_page}
                        total={transactions.total}
                        from={transactions.from}
                        to={transactions.to}
                        search={filters.search ?? ""}
                        sort={filters.sort}
                        direction={filters.direction}
                        type={filters.type}
                        extraParams={{
                            start_date: filters.start_date || undefined,
                            end_date: filters.end_date || undefined,
                        }}
                    />
                </div>

                {/* DESKTOP TABLE CARD */}
                <Card className="hidden space-y-4 md:block">
                    {/* Filter Rentang Tanggal Desktop */}
                    <div className="flex flex-wrap items-center gap-3">
                        <label className="flex items-center gap-2 rounded-xl border border-black/10 bg-white/75 px-3 py-2 text-xs shadow-2xs">
                            <span className="shrink-0 font-semibold text-[#6B6560]">
                                Dari
                            </span>
                            <input
                                type="date"
                                value={filters.start_date ?? ""}
                                max={filters.end_date || undefined}
                                onChange={(e) =>
                                    handleDateChange(
                                        "start_date",
                                        e.target.value,
                                    )
                                }
                                className="bg-transparent font-medium text-[#2B2724] focus:outline-hidden"
                            />
                        </label>

                        <label className="flex items-center gap-2 rounded-xl border border-black/10 bg-white/75 px-3 py-2 text-xs shadow-2xs">
                            <span className="shrink-0 font-semibold text-[#6B6560]">
                                Sampai
                            </span>
                            <input
                                type="date"
                                value={filters.end_date ?? ""}
                                min={filters.start_date || undefined}
                                onChange={(e) =>
                                    handleDateChange("end_date", e.target.value)
                                }
                                className="bg-transparent font-medium text-[#2B2724] focus:outline-hidden"
                            />
                        </label>

                        {hasDateFilter && (
                            <button
                                type="button"
                                onClick={handleResetDate}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-black/10 bg-white/75 px-3 py-2 text-xs font-semibold text-[#C2632A] transition hover:bg-white"
                            >
                                <RotateCcw className="h-3.5 w-3.5" />
                                <span>Reset Tanggal</span>
                            </button>
                        )}
                    </div>

                    <DataTable
                        data={transactions.data}
                        columns={columns}
                        search={filters.search ?? ""}
                        onSearchChange={handleSearch}
                        searchPlaceholder="Cari catatan, kategori, dompet..."
                        sort={filters.sort}
                        direction={filters.direction}
                        onSortChange={handleSort}
                        filter={
                            <DataTableFilterTabs
                                options={transactionTypeOptions}
                                selectedValue={filters.type ?? ""}
                                onChange={handleTypeFilter}
                            />
                        }
                    />
                    <DataTablePagination
                        currentPage={transactions.current_page}
                        lastPage={transactions.last_page}
                        total={transactions.total}
                        from={transactions.from}
                        to={transactions.to}
                        search={filters.search ?? ""}
                        sort={filters.sort}
                        direction={filters.direction}
                        type={filters.type}
                        extraParams={{
                            start_date: filters.start_date || undefined,
                            end_date: filters.end_date || undefined,
                        }}
                    />
                </Card>
            </div>

            {/* Modal Tambah & Edit Transaksi */}
            <TransactionFormModal
                isOpen={isCreateModalOpen || editingTransaction !== null}
                transaction={editingTransaction}
                wallets={wallets}
                categories={categories}
                onClose={() => {
                    setIsCreateModalOpen(false);
                    setEditingTransaction(null);
                }}
            />
        </AppLayout>
    );
}
