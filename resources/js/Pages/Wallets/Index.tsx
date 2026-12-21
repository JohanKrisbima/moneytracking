import { Head, router, usePage } from "@inertiajs/react";
import { Landmark, Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState, useEffect } from "react";
import WalletFormModal from "@/Components/Wallet/WalletFormModal";

import AppLayout from "@/Components/Layouts/AppLayout";
import Button from "@/Components/UI/Button";
import Card from "@/Components/UI/Card";
import DataTable from "@/Components/UI/DataTable/DataTable";
import DataTablePagination from "@/Components/UI/DataTable/DataTablePagination";

import {
    walletColumns,
    walletTypeConfig,
} from "@/Components/Wallet/WalletColumns";
import { formatRupiah } from "@/Utils/currency";

import DataTableFilterTabs from "@/Components/UI/DataTable/DataTableFilterTabs";

import { useSweetAlert } from "@/Hooks/useSweetAlert";

import type { Wallet } from "@/Types/wallet";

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
    wallets: PaginatedData<Wallet>;
    filters: {
        search?: string;
        sort?: string;
        direction?: "asc" | "desc";
        type?: string;
    };
    flash: {
        success?: string;
        error?: string;
    };
};

export default function Index() {
    const { success, error, confirm } = useSweetAlert();

    const { wallets, filters, flash } = usePage<PageProps>().props;

    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [editingWallet, setEditingWallet] = useState<Wallet | null>(null);

    useEffect(() => {
        if (flash.success) {
            success(flash.success);
        }
        if (flash.error) {
            error(flash.error);
        }
    }, [flash.success, flash.error, success, error]);

    const handleEdit = (wallet: Wallet) => {
        setEditingWallet(wallet);
        console.log("Edit wallet:", wallet);
    };

    const handleSearch = (value: string) => {
        router.get(
            "/wallets",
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
            "/wallets",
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
            "/wallets",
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

    const handleDelete = async (wallet: Wallet) => {
        const isConfirmed = await confirm({
            title: `Hapus "${wallet.name}"?`,
            text: "Data wallet ini akan dihapus secara permanen.",
        });

        if (isConfirmed) {
            router.delete(`/wallets/${wallet.id}`, {
                preserveScroll: true,
            });
        }
    };

    const columns = useMemo(
        () =>
            walletColumns({
                onEdit: handleEdit,
                onDelete: handleDelete,
            }),
        [],
    );

    const walletTypeOptions = [
        { label: "Semua", value: "" },
        { label: "Bank", value: "bank" },
        { label: "E-Wallet", value: "ewallet" },
        { label: "Cash", value: "cash" },
        { label: "Tabungan", value: "saving" },
    ];

    return (
        <AppLayout>
            <Head title="Wallets" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                            <h1 className="font-[Fraunces] text-3xl font-semibold text-[#2B2724] sm:text-4xl">
                                Wallets
                            </h1>
                            <span className="shrink-0 whitespace-nowrap rounded-full border border-[#C2632A]/20 bg-[#C2632A]/10 px-3 py-0.5 text-xs font-semibold text-[#C2632A]">
                                {wallets.total} Dompet
                            </span>
                        </div>

                        <p className="mt-1.5 text-sm text-[#6B6560]">
                            Kelola sumber uang dan alokasi dana yang kamu
                            miliki.
                        </p>
                    </div>

                    <Button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="w-full justify-center gap-1.5 whitespace-nowrap shadow-sm shadow-[#C2632A]/20 sm:w-auto"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Tambah Wallet</span>
                    </Button>
                </div>

                {/* Table */}
                <Card>
                    <DataTable
                        data={wallets.data}
                        columns={columns}
                        search={filters.search ?? ""}
                        onSearchChange={handleSearch}
                        searchPlaceholder="Cari wallet..."
                        sort={filters.sort}
                        direction={filters.direction}
                        onSortChange={handleSort}
                        filter={
                            <DataTableFilterTabs
                                options={walletTypeOptions}
                                selectedValue={filters.type ?? ""}
                                onChange={handleTypeFilter}
                            />
                        }
                        renderMobileRow={(wallet) => {
                            const config = walletTypeConfig[wallet.type] || {
                                label: wallet.type,
                                sublabel: "Dompet",
                                icon: Landmark,
                                iconBg: "bg-stone-500/10",
                                iconColor: "text-stone-600",
                                badgeBg: "bg-stone-500/10 border-stone-200",
                                badgeText: "text-stone-700",
                                badgeDot: "bg-stone-500",
                            };
                            const Icon = config.icon;

                            return (
                                <div className="space-y-3 rounded-2xl border border-black/5 bg-white/75 p-4 shadow-xs">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div
                                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-black/5 ${config.iconBg} ${config.iconColor}`}
                                            >
                                                <Icon className="h-5 w-5" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="truncate font-semibold text-[#2B2724]">
                                                    {wallet.name}
                                                </p>
                                                <p className="text-xs text-[#6B6560]">
                                                    {config.sublabel}
                                                </p>
                                            </div>
                                        </div>

                                        <span
                                            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${config.badgeBg} ${config.badgeText}`}
                                        >
                                            <span
                                                className={`h-1.5 w-1.5 rounded-full ${config.badgeDot}`}
                                            />
                                            {config.label}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between border-t border-black/5 pt-3">
                                        <div>
                                            <span className="block text-[11px] text-[#6B6560]">
                                                Saldo Saat Ini
                                            </span>
                                            <span className="font-[Inter] text-sm font-bold tabular-nums text-[#2B2724]">
                                                {formatRupiah(
                                                    wallet.balance ?? 0,
                                                )}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleEdit(wallet)
                                                }
                                                aria-label={`Edit ${wallet.name}`}
                                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 bg-white text-[#2B2724] transition hover:border-[#C2632A] hover:text-[#C2632A]"
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDelete(wallet)
                                                }
                                                aria-label={`Hapus ${wallet.name}`}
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
                        currentPage={wallets.current_page}
                        lastPage={wallets.last_page}
                        total={wallets.total}
                        from={wallets.from}
                        to={wallets.to}
                        search={filters.search ?? ""}
                        sort={filters.sort}
                        direction={filters.direction}
                        type={filters.type}
                    />
                </Card>
            </div>

            <WalletFormModal
                isOpen={isCreateModalOpen || editingWallet !== null}
                wallet={editingWallet}
                onClose={() => {
                    setIsCreateModalOpen(false);
                    setEditingWallet(null);
                }}
            />
        </AppLayout>
    );
}
