import { Head, router, usePage } from "@inertiajs/react";
import {
    ArrowDownLeft,
    ArrowUpRight,
    Calendar,
    Pencil,
    Plus,
    Trash2,
    Wallet as WalletIcon,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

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
import { formatDate } from "@/Utils/date";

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

    const handleSearch = (value: string) => {
        router.get(
            "/transactions",
            {
                search: value || undefined,
                sort: filters.sort || undefined,
                direction: filters.direction || undefined,
                type: filters.type || undefined,
                page: 1,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const handleSort = (sort?: string, direction?: "asc" | "desc") => {
        router.get(
            "/transactions",
            {
                search: filters.search || undefined,
                sort: sort || undefined,
                direction: direction || undefined,
                type: filters.type || undefined,
                page: 1,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const handleTypeFilter = (type: string) => {
        router.get(
            "/transactions",
            {
                search: filters.search || undefined,
                sort: filters.sort || undefined,
                direction: filters.direction || undefined,
                type: type || undefined,
                page: 1,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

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
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                            <h1 className="font-[Fraunces] text-3xl font-semibold text-[#2B2724] sm:text-4xl">
                                Transaksi
                            </h1>
                            <span className="shrink-0 whitespace-nowrap rounded-full border border-[#C2632A]/20 bg-[#C2632A]/10 px-3 py-0.5 text-xs font-semibold text-[#C2632A]">
                                {transactions.total} Transaksi
                            </span>
                        </div>

                        <p className="mt-1.5 text-sm text-[#6B6560]">
                            Pantau dan catat seluruh riwayat arus kas masuk dan
                            keluar kamu.
                        </p>
                    </div>

                    <Button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="w-full justify-center gap-1.5 whitespace-nowrap shadow-sm shadow-[#C2632A]/20 sm:w-auto"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Tambah Transaksi</span>
                    </Button>
                </div>

                {/* Table Card */}
                <Card>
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
                        renderMobileRow={(tx) => {
                            const isExpense = tx.type === "expense";

                            return (
                                <div className="space-y-3 rounded-2xl border border-black/5 bg-white/75 p-4 shadow-xs">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div
                                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                                                    isExpense
                                                        ? "border-rose-200/60 bg-rose-500/10 text-rose-600"
                                                        : "border-emerald-200/60 bg-emerald-500/10 text-emerald-600"
                                                }`}
                                            >
                                                {isExpense ? (
                                                    <ArrowUpRight className="h-4 w-4" />
                                                ) : (
                                                    <ArrowDownLeft className="h-4 w-4" />
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="truncate font-semibold text-[#2B2724]">
                                                    {tx.category?.name ||
                                                        "Tanpa Kategori"}
                                                </p>
                                                {tx.description && (
                                                    <p className="truncate text-xs text-[#6B6560]">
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

                                    <div className="flex items-center justify-between gap-2 border-t border-black/5 pt-2.5">
                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6B6560]">
                                            <span className="inline-flex items-center gap-1">
                                                <Calendar className="h-3.5 w-3.5 text-[#C2632A]" />
                                                {formatDate(
                                                    tx.transaction_date,
                                                )}
                                            </span>
                                            {tx.wallet?.name && (
                                                <span className="inline-flex items-center gap-1">
                                                    <WalletIcon className="h-3.5 w-3.5 text-[#6B6560]" />
                                                    {tx.wallet.name}
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex shrink-0 items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => handleEdit(tx)}
                                                aria-label="Edit transaksi"
                                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 bg-white text-[#2B2724] transition hover:border-[#C2632A] hover:text-[#C2632A]"
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(tx)}
                                                aria-label="Hapus transaksi"
                                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-200/70 bg-red-50/70 text-red-600 transition hover:bg-red-100"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        }}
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
