import { Head, router, usePage } from "@inertiajs/react";
import { Landmark, Plus, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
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
    const [mobileSearch, setMobileSearch] = useState(filters.search ?? "");
    const isFirstMobileSearch = useRef(true);

    useEffect(() => {
        if (flash.success) {
            success(flash.success);
        }
        if (flash.error) {
            error(flash.error);
        }
    }, [flash.success, flash.error, success, error]);

    useEffect(() => {
        setMobileSearch(filters.search ?? "");
    }, [filters.search]);

    useEffect(() => {
        if (isFirstMobileSearch.current) {
            isFirstMobileSearch.current = false;
            return;
        }
        if (mobileSearch === (filters.search ?? "")) return;

        const timer = setTimeout(() => {
            handleSearch(mobileSearch);
        }, 400);

        return () => clearTimeout(timer);
    }, [mobileSearch]);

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
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                            <h1 className="font-[Fraunces] text-3xl font-semibold text-[#2B2724] sm:text-4xl">
                                Wallets
                            </h1>
                            <span className="hidden shrink-0 whitespace-nowrap rounded-full border border-[#C2632A]/20 bg-[#C2632A]/10 px-3 py-0.5 text-xs font-semibold text-[#C2632A] md:inline-block">
                                {wallets.total} Dompet
                            </span>
                        </div>

                        <p className="mt-1 text-sm text-[#6B6560]">
                            Kelola sumber uang dan alokasi dana yang kamu
                            miliki.
                        </p>
                    </div>

                    <Button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="w-full justify-center gap-1.5 rounded-full bg-[#A9501F] py-3 whitespace-nowrap shadow-sm shadow-[#A9501F]/20 hover:bg-[#8E4118] sm:w-auto sm:rounded-xl sm:py-2.5"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Tambah Wallet</span>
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
                            placeholder="Cari wallet..."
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

                    {/* Meta Count */}
                    <div className="px-1 text-xs text-[#6B6560]">
                        {wallets.total} dompet
                    </div>

                    {/* Segmented Pill Tabs */}
                    <div className="flex items-center gap-0.5 rounded-full bg-[#EAE3D8] p-1">
                        {walletTypeOptions.map((option) => {
                            const isActive =
                                (filters.type ?? "") === option.value;
                            return (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() =>
                                        handleTypeFilter(option.value)
                                    }
                                    className={`flex-1 whitespace-nowrap rounded-full py-2 text-[11px] font-semibold transition ${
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

                    {/* Daftar Kartu Wallet */}
                    {wallets.data.length === 0 ? (
                        <div className="rounded-[20px] border border-black/5 bg-white px-5 py-10 text-center text-sm text-[#6B6560]">
                            Belum ada wallet yang sesuai filter.
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {wallets.data.map((wallet) => {
                                const config = walletTypeConfig[
                                    wallet.type
                                ] || {
                                    label: wallet.type,
                                    sublabel: "Dompet",
                                    icon: Landmark,
                                    iconBg: "bg-stone-500/10",
                                    iconColor: "text-stone-600",
                                };
                                const Icon = config.icon;

                                return (
                                    <div
                                        key={wallet.id}
                                        className="space-y-3 rounded-[20px] border border-black/5 bg-white p-4 shadow-2xs"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex min-w-0 items-center gap-3">
                                                <div
                                                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${config.iconBg} ${config.iconColor}`}
                                                >
                                                    <Icon className="h-5 w-5" />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold text-[#2B2724]">
                                                        {wallet.name}
                                                    </p>
                                                    <p className="truncate text-xs text-[#6B6560]">
                                                        {config.sublabel} ·{" "}
                                                        {config.label}
                                                    </p>
                                                </div>
                                            </div>

                                            <span className="shrink-0 font-[Inter] text-sm font-bold tabular-nums text-[#2B2724]">
                                                {formatRupiah(
                                                    wallet.balance ?? 0,
                                                )}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-end gap-2 border-t border-black/5 pt-3">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleEdit(wallet)
                                                }
                                                className="rounded-xl bg-[#EFEAE1] px-4 py-1.5 text-xs font-semibold text-[#2B2724] transition hover:bg-[#E4DDD1]"
                                            >
                                                Ubah
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDelete(wallet)
                                                }
                                                className="rounded-xl bg-[#FCECEB] px-4 py-1.5 text-xs font-semibold text-[#B54A3F] transition hover:bg-[#F8DADA]"
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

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
                </div>

                {/* DESKTOP TABLE CARD */}
                <Card className="hidden md:block">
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
