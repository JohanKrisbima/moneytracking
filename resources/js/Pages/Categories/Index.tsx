import { Head, router, usePage } from "@inertiajs/react";
import { Pencil, Plus, Tag, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import AppLayout from "@/Components/Layouts/AppLayout";
import Button from "@/Components/UI/Button";
import Card from "@/Components/UI/Card";
import DataTable from "@/Components/UI/DataTable/DataTable";
import DataTableFilterTabs from "@/Components/UI/DataTable/DataTableFilterTabs";
import DataTablePagination from "@/Components/UI/DataTable/DataTablePagination";
import CategoryFormModal from "@/Components/Category/CategoryFormModal";
import {
    categoryColumns,
    categoryTypeConfig,
} from "@/Components/Category/CategoryColumns";
import { useSweetAlert } from "@/Hooks/useSweetAlert";
import type { Category } from "@/Types/category";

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
    categories: PaginatedData<Category>;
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
    const { categories, filters, flash } = usePage<PageProps>().props;
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(
        null,
    );

    // Menampilkan notifikasi popup SweetAlert jika ada flash message dari backend
    useEffect(() => {
        if (flash.success) {
            success(flash.success);
        }
        if (flash.error) {
            error(flash.error);
        }
    }, [flash.success, flash.error, success, error]);
    const handleEdit = (category: Category) => {
        setEditingCategory(category);
    };
    const handleSearch = (value: string) => {
        router.get(
            "/categories",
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
            "/categories",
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
            "/categories",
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
    const handleDelete = async (category: Category) => {
        const isConfirmed = await confirm({
            title: `Hapus "${category.name}"?`,
            text: "Data kategori ini akan dihapus secara permanen.",
        });
        if (isConfirmed) {
            router.delete(`/categories/${category.id}`, {
                preserveScroll: true,
            });
        }
    };
    const columns = useMemo(
        () =>
            categoryColumns({
                onEdit: handleEdit,
                onDelete: handleDelete,
            }),
        [],
    );
    const categoryTypeOptions = [
        { label: "Semua", value: "" },
        { label: "Pengeluaran", value: "expense" },
        { label: "Pemasukan", value: "income" },
    ];
    return (
        <AppLayout>
            <Head title="Kategori" />
            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                            <h1 className="font-[Fraunces] text-3xl font-semibold text-[#2B2724] sm:text-4xl">
                                Kategori
                            </h1>
                            <span className="shrink-0 whitespace-nowrap rounded-full border border-[#C2632A]/20 bg-[#C2632A]/10 px-3 py-0.5 text-xs font-semibold text-[#C2632A]">
                                {categories.total} Kategori
                            </span>
                        </div>
                        <p className="mt-1.5 text-sm text-[#6B6560]">
                            Kelola pos pengeluaran dan sumber pemasukan keuangan
                            kamu.
                        </p>
                    </div>
                    <Button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="w-full justify-center gap-1.5 whitespace-nowrap shadow-sm shadow-[#C2632A]/20 sm:w-auto"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Tambah Kategori</span>
                    </Button>
                </div>
                {/* Table Card */}
                <Card>
                    <DataTable
                        data={categories.data}
                        columns={columns}
                        search={filters.search ?? ""}
                        onSearchChange={handleSearch}
                        searchPlaceholder="Cari kategori..."
                        sort={filters.sort}
                        direction={filters.direction}
                        onSortChange={handleSort}
                        filter={
                            <DataTableFilterTabs
                                options={categoryTypeOptions}
                                selectedValue={filters.type ?? ""}
                                onChange={handleTypeFilter}
                            />
                        }
                        renderMobileRow={(category) => {
                            const config = categoryTypeConfig[
                                category.type
                            ] || {
                                label: category.type,
                                sublabel: "Kategori",
                                icon: Tag,
                                iconBg: "bg-stone-500/10 border-stone-200",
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
                                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${config.iconBg}`}
                                            >
                                                <Icon
                                                    className={`h-4 w-4 ${config.iconColor}`}
                                                />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="truncate font-semibold text-[#2B2724]">
                                                    {category.name}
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

                                    <div className="flex items-center justify-end gap-1.5 border-t border-black/5 pt-2.5">
                                        <button
                                            type="button"
                                            onClick={() => handleEdit(category)}
                                            aria-label={`Edit ${category.name}`}
                                            className="flex h-8 items-center gap-1.5 rounded-lg border border-black/10 bg-white px-3 text-xs font-medium text-[#2B2724] transition hover:border-[#C2632A] hover:text-[#C2632A]"
                                        >
                                            <Pencil className="h-3.5 w-3.5" />
                                            <span>Edit</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleDelete(category)
                                            }
                                            aria-label={`Hapus ${category.name}`}
                                            className="flex h-8 items-center gap-1.5 rounded-lg border border-red-200/70 bg-red-50/70 px-3 text-xs font-medium text-red-600 transition hover:bg-red-100"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                            <span>Hapus</span>
                                        </button>
                                    </div>
                                </div>
                            );
                        }}
                    />
                    <DataTablePagination
                        currentPage={categories.current_page}
                        lastPage={categories.last_page}
                        total={categories.total}
                        from={categories.from}
                        to={categories.to}
                        search={filters.search ?? ""}
                        sort={filters.sort}
                        direction={filters.direction}
                        type={filters.type}
                    />
                </Card>
            </div>
            {/* Modal Tambah & Edit */}
            <CategoryFormModal
                isOpen={isCreateModalOpen || editingCategory !== null}
                category={editingCategory}
                onClose={() => {
                    setIsCreateModalOpen(false);
                    setEditingCategory(null);
                }}
            />
        </AppLayout>
    );
}
