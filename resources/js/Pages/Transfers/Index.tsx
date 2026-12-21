import { Head, router, usePage } from "@inertiajs/react";
import {
    ArrowRight,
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
import DataTablePagination from "@/Components/UI/DataTable/DataTablePagination";
import TransferFormModal from "@/Components/Transfer/TransferFormModal";
import { transferColumns } from "@/Components/Transfer/TransferColumns";

import { useSweetAlert } from "@/Hooks/useSweetAlert";
import type { Transfer } from "@/Types/transfer";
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
    transfers: PaginatedData<Transfer>;
    wallets: Wallet[];
    filters: {
        search?: string;
        sort?: string;
        direction?: "asc" | "desc";
        wallet_id?: string;
    };
    flash: {
        success?: string;
        error?: string;
    };
};

export default function Index() {
    const { success, error, confirm } = useSweetAlert();
    const { transfers, wallets, filters, flash } = usePage<PageProps>().props;

    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [editingTransfer, setEditingTransfer] = useState<Transfer | null>(
        null,
    );

    // Menampilkan popup SweetAlert jika ada pesan flash sukses/error dari backend
    useEffect(() => {
        if (flash.success) {
            success(flash.success);
        }
        if (flash.error) {
            error(flash.error);
        }
    }, [flash.success, flash.error, success, error]);

    const handleEdit = (transfer: Transfer) => {
        setEditingTransfer(transfer);
    };

    const handleSearch = (value: string) => {
        router.get(
            "/transfers",
            {
                search: value || undefined,
                sort: filters.sort || undefined,
                direction: filters.direction || undefined,
                wallet_id: filters.wallet_id || undefined,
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
            "/transfers",
            {
                search: filters.search || undefined,
                sort: sort || undefined,
                direction: direction || undefined,
                wallet_id: filters.wallet_id || undefined,
                page: 1,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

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
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                            <h1 className="font-[Fraunces] text-3xl font-semibold text-[#2B2724] sm:text-4xl">
                                Transfer
                            </h1>
                            <span className="shrink-0 whitespace-nowrap rounded-full border border-[#C2632A]/20 bg-[#C2632A]/10 px-3 py-0.5 text-xs font-semibold text-[#C2632A]">
                                {transfers.total} Riwayat
                            </span>
                        </div>

                        <p className="mt-1.5 text-sm text-[#6B6560]">
                            Pindahkan dana antar-dompet kamu dan pantau riwayat
                            mutasi perpindahan saldonya.
                        </p>
                    </div>

                    <Button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="w-full justify-center gap-1.5 whitespace-nowrap shadow-sm shadow-[#C2632A]/20 sm:w-auto"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Catat Transfer</span>
                    </Button>
                </div>

                {/* Table Card */}
                <Card>
                    <DataTable
                        data={transfers.data}
                        columns={columns}
                        search={filters.search ?? ""}
                        onSearchChange={handleSearch}
                        searchPlaceholder="Cari catatan atau nama dompet..."
                        sort={filters.sort}
                        direction={filters.direction}
                        onSortChange={handleSort}
                        renderMobileRow={(transfer) => (
                            <div className="space-y-3 rounded-2xl border border-black/5 bg-white/75 p-4 shadow-xs">
                                <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#2B2724]">
                                    <span className="inline-flex items-center gap-1 rounded-lg border border-black/10 bg-white px-2.5 py-1">
                                        <WalletIcon className="h-3.5 w-3.5 text-[#6B6560]" />
                                        {transfer.from_wallet?.name || "-"}
                                    </span>
                                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#C2632A]" />
                                    <span className="inline-flex items-center gap-1 rounded-lg border border-black/10 bg-white px-2.5 py-1">
                                        <WalletIcon className="h-3.5 w-3.5 text-[#6B6560]" />
                                        {transfer.to_wallet?.name || "-"}
                                    </span>
                                </div>

                                {transfer.description && (
                                    <p className="text-xs text-[#6B6560]">
                                        {transfer.description}
                                    </p>
                                )}

                                <div className="flex items-center justify-between gap-2 border-t border-black/5 pt-2.5">
                                    <div>
                                        <span className="inline-flex items-center gap-1 text-[11px] text-[#6B6560]">
                                            <Calendar className="h-3 w-3 text-[#C2632A]" />
                                            {formatDate(transfer.transfer_date)}
                                        </span>
                                        <p className="font-[Inter] text-sm font-bold tabular-nums text-[#3B6E71]">
                                            {formatRupiah(transfer.amount)}
                                        </p>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => handleEdit(transfer)}
                                            aria-label="Edit transfer"
                                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 bg-white text-[#2B2724] transition hover:border-[#C2632A] hover:text-[#C2632A]"
                                        >
                                            <Pencil className="h-3.5 w-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleDelete(transfer)
                                            }
                                            aria-label="Hapus transfer"
                                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-200/70 bg-red-50/70 text-red-600 transition hover:bg-red-100"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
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
