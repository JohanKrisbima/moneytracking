import { Head, router, usePage } from "@inertiajs/react";
import {
    ArrowLeftRight,
    ArrowRight,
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
import DataTablePagination from "@/Components/UI/DataTable/DataTablePagination";
import TransferFormModal from "@/Components/Transfer/TransferFormModal";
import { transferColumns } from "@/Components/Transfer/TransferColumns";

import { useSweetAlert } from "@/Hooks/useSweetAlert";
import type { Transfer } from "@/Types/transfer";
import type { Wallet } from "@/Types/wallet";
import { formatRupiah } from "@/Utils/currency";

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
    transfers: PaginatedData<Transfer>;
    wallets: Wallet[];
    filters: {
        search?: string;
        sort?: string;
        direction?: "asc" | "desc";
        wallet_id?: string;
        start_date?: string;
        end_date?: string;
    };
    flash: {
        success?: string;
        error?: string;
    };
};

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

export default function Index() {
    const { success, error, confirm } = useSweetAlert();
    const { transfers, wallets, filters, flash } = usePage<PageProps>().props;

    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [editingTransfer, setEditingTransfer] = useState<Transfer | null>(
        null,
    );
    const [mobileSearch, setMobileSearch] = useState(filters.search ?? "");
    const isFirstMobileSearch = useRef(true);

    // Menampilkan popup SweetAlert jika ada pesan flash sukses/error dari backend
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

    const visitWithFilters = (overrides: {
        search?: string;
        sort?: string;
        direction?: "asc" | "desc";
        start_date?: string;
        end_date?: string;
    }) => {
        const next = {
            search: filters.search,
            sort: filters.sort,
            direction: filters.direction,
            wallet_id: filters.wallet_id,
            start_date: filters.start_date,
            end_date: filters.end_date,
            ...overrides,
        };

        router.get(
            "/transfers",
            {
                search: next.search || undefined,
                sort: next.sort || undefined,
                direction: next.direction || undefined,
                wallet_id: next.wallet_id || undefined,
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

    const handleEdit = (transfer: Transfer) => {
        setEditingTransfer(transfer);
    };

    const handleSearch = (value: string) => {
        visitWithFilters({ search: value });
    };

    const handleSort = (sort?: string, direction?: "asc" | "desc") => {
        visitWithFilters({ sort, direction });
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

    const handleDelete = async (transfer: Transfer) => {
        const fromName = transfer.from_wallet?.name || "Dompet Asal";
        const toName = transfer.to_wallet?.name || "Dompet Tujuan";

        const isConfirmed = await confirm({
            title: "Hapus Riwayat Transfer?",
            text: `Data transfer sebesar ${formatRupiah(transfer.amount)} dari ${fromName} ke ${toName} akan dihapus. Saldo kedua dompet akan dikembalikan seperti semula.`,
        });

        if (isConfirmed) {
            router.delete(`/transfers/${transfer.id}`, {
                preserveScroll: true,
            });
        }
    };

    const columns = useMemo(
        () =>
            transferColumns({
                onEdit: handleEdit,
                onDelete: handleDelete,
            }),
        [],
    );

    return (
        <AppLayout>
            <Head title="Transfer Antar-Dompet" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                            <h1 className="font-[Fraunces] text-3xl font-semibold text-[#2B2724] sm:text-4xl">
                                Transfer
                            </h1>
                            <span className="hidden shrink-0 whitespace-nowrap rounded-full border border-[#C2632A]/20 bg-[#C2632A]/10 px-3 py-0.5 text-xs font-semibold text-[#C2632A] md:inline-block">
                                {transfers.total} Riwayat
                            </span>
                        </div>

                        <p className="mt-1 text-sm text-[#6B6560]">
                            Pindahkan dana antar-dompet kamu dan pantau riwayat
                            mutasi perpindahan saldonya.
                        </p>
                    </div>

                    <Button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="w-full justify-center gap-1.5 rounded-full bg-[#A9501F] py-3 whitespace-nowrap shadow-sm shadow-[#A9501F]/20 hover:bg-[#8E4118] sm:w-auto sm:rounded-xl sm:py-2.5"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Catat Transfer</span>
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
                            placeholder="Cari catatan atau nama dompet..."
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

                    {/* Meta Bar: Jumlah Riwayat + Reset Tanggal */}
                    <div className="flex items-center justify-between px-1 text-xs">
                        <span className="text-[#6B6560]">
                            {transfers.total} riwayat transfer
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

                    {/* Daftar Kartu Transfer Dikelompokkan per Tanggal */}
                    {transfers.data.length === 0 ? (
                        <div className="rounded-[20px] border border-black/5 bg-white px-5 py-10 text-center text-sm text-[#6B6560]">
                            Belum ada riwayat transfer yang sesuai filter.
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {transfers.data.map((transfer, idx) => {
                                const currentDayKey = (
                                    transfer.transfer_date || ""
                                ).substring(0, 10);
                                const prevDayKey =
                                    idx > 0
                                        ? (
                                              transfers.data[idx - 1]
                                                  .transfer_date || ""
                                          ).substring(0, 10)
                                        : null;
                                const showDateHeader =
                                    currentDayKey !== prevDayKey;

                                return (
                                    <div key={transfer.id} className="space-y-2">
                                        {showDateHeader && (
                                            <p className="px-1 text-xs font-semibold text-[#6B6560]">
                                                {formatFullDateHeading(
                                                    transfer.transfer_date,
                                                )}
                                            </p>
                                        )}

                                        <div className="space-y-3 rounded-[20px] border border-black/5 bg-white p-4 shadow-2xs">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex min-w-0 items-center gap-3">
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#3B6E71]/10 text-[#3B6E71]">
                                                        <ArrowLeftRight className="h-4 w-4" />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <div className="flex flex-wrap items-center gap-1 text-sm font-semibold text-[#2B2724]">
                                                            <span className="truncate">
                                                                {transfer
                                                                    .from_wallet
                                                                    ?.name ||
                                                                    "-"}
                                                            </span>
                                                            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#C2632A]" />
                                                            <span className="truncate">
                                                                {transfer
                                                                    .to_wallet
                                                                    ?.name ||
                                                                    "-"}
                                                            </span>
                                                        </div>
                                                        <p className="truncate text-xs text-[#6B6560]">
                                                            {transfer.description ||
                                                                "Mutasi antar-dompet"}
                                                        </p>
                                                    </div>
                                                </div>

                                                <span className="shrink-0 font-[Inter] text-sm font-bold tabular-nums text-[#3B6E71]">
                                                    {formatRupiah(
                                                        transfer.amount,
                                                    )}
                                                </span>
                                            </div>

                                            <div className="flex items-center justify-end gap-2 border-t border-black/5 pt-3">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleEdit(transfer)
                                                    }
                                                    className="rounded-xl bg-[#EFEAE1] px-4 py-1.5 text-xs font-semibold text-[#2B2724] transition hover:bg-[#E4DDD1]"
                                                >
                                                    Ubah
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDelete(transfer)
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
                        currentPage={transfers.current_page}
                        lastPage={transfers.last_page}
                        total={transfers.total}
                        from={transfers.from}
                        to={transfers.to}
                        search={filters.search ?? ""}
                        sort={filters.sort}
                        direction={filters.direction}
                        extraParams={{
                            wallet_id: filters.wallet_id || undefined,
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
                        data={transfers.data}
                        columns={columns}
                        search={filters.search ?? ""}
                        onSearchChange={handleSearch}
                        searchPlaceholder="Cari catatan atau nama dompet..."
                        sort={filters.sort}
                        direction={filters.direction}
                        onSortChange={handleSort}
                    />
                    <DataTablePagination
                        currentPage={transfers.current_page}
                        lastPage={transfers.last_page}
                        total={transfers.total}
                        from={transfers.from}
                        to={transfers.to}
                        search={filters.search ?? ""}
                        sort={filters.sort}
                        direction={filters.direction}
                        extraParams={{
                            wallet_id: filters.wallet_id || undefined,
                            start_date: filters.start_date || undefined,
                            end_date: filters.end_date || undefined,
                        }}
                    />
                </Card>
            </div>

            {/* Modal Tambah & Edit Transfer */}
            <TransferFormModal
                isOpen={isCreateModalOpen || editingTransfer !== null}
                transfer={editingTransfer}
                wallets={wallets}
                onClose={() => {
                    setIsCreateModalOpen(false);
                    setEditingTransfer(null);
                }}
            />
        </AppLayout>
    );
}
