import { Head, router, usePage } from "@inertiajs/react";
import { Plus, Search, Tag, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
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
    const [mobileSearch, setMobileSearch] = useState(filters.search ?? "");
    const isFirstMobileSearch = useRef(true);

    // Menampilkan notifikasi popup SweetAlert jika ada flash message dari backend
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
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                            <h1 className="font-[Fraunces] text-3xl font-semibold text-[#2B2724] sm:text-4xl">
                                Kategori
                            </h1>
                            <span className="hidden shrink-0 whitespace-nowrap rounded-full border border-[#C2632A]/20 bg-[#C2632A]/10 px-3 py-0.5 text-xs font-semibold text-[#C2632A] md:inline-block">
                                {categories.total} Kategori
                            </span>
                        </div>
                        <p className="mt-1 text-sm text-[#6B6560]">
                            Kelola pos pengeluaran dan sumber pemasukan keuangan
                            kamu.
                        </p>
                    </div>
                    <Button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="w-full justify-center gap-1.5 rounded-full bg-[#A9501F] py-3 whitespace-nowrap shadow-sm shadow-[#A9501F]/20 hover:bg-[#8E4118] sm:w-auto sm:rounded-xl sm:py-2.5"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Tambah Kategori</span>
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
                            placeholder="Cari kategori..."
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
                        {categories.total} kategori
                    </div>

                    {/* Segmented Pill Tabs */}
                    <div className="grid grid-cols-3 rounded-full bg-[#EAE3D8] p-1">
                        {categoryTypeOptions.map((option) => {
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

                    {/* Daftar Kartu Kategori */}
                    {categories.data.length === 0 ? (
                        <div className="rounded-[20px] border border-black/5 bg-white px-5 py-10 text-center text-sm text-[#6B6560]">
                            Belum ada kategori yang sesuai filter.
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {categories.data.map((category) => {
                                const config = categoryTypeConfig[
                                    category.type
                                ] || {
                                    label: category.type,
                                    sublabel: "Kategori",
                                    icon: Tag,
                                    iconBg: "bg-stone-500/10",
                                    iconColor: "text-stone-600",
                                    badgeBg: "bg-stone-500/10 border-stone-200",
                                    badgeText: "text-stone-700",
                                    badgeDot: "bg-stone-500",
                                };
                                const Icon = config.icon;

                                return (
                                    <div
                                        key={category.id}
                                        className="space-y-3 rounded-[20px] border border-black/5 bg-white p-4 shadow-2xs"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex min-w-0 items-center gap-3">
                                                <div
                                                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${config.iconBg}`}
                                                >
                                                    <Icon
                                                        className={`h-4 w-4 ${config.iconColor}`}
                                                    />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold text-[#2B2724]">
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

                                        <div className="flex items-center justify-end gap-2 border-t border-black/5 pt-3">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleEdit(category)
                                                }
                                                className="rounded-xl bg-[#EFEAE1] px-4 py-1.5 text-xs font-semibold text-[#2B2724] transition hover:bg-[#E4DDD1]"
                                            >
                                                Ubah
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDelete(category)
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
                </div>

                {/* DESKTOP TABLE CARD */}
                <Card className="hidden md:block">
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
