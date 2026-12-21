import { useForm } from "@inertiajs/react";
import { useEffect, type FormEvent } from "react";

import Button from "@/Components/UI/Button";
import Input from "@/Components/UI/Input";
import Modal from "@/Components/UI/Modal";
import Select from "@/Components/UI/Select";
import {
    MONTH_OPTIONS,
    type MonthlyIncome,
    type MonthlyIncomeForm,
} from "@/Types/monthlyIncome";

type MonthlyIncomeFormModalProps = {
    isOpen: boolean;
    onClose: () => void;
    monthlyIncome?: MonthlyIncome | null;
    defaultYear: number;
};

export default function MonthlyIncomeFormModal({
    isOpen,
    onClose,
    monthlyIncome,
    defaultYear,
}: MonthlyIncomeFormModalProps) {
    const isEditMode = Boolean(monthlyIncome);
    const currentMonth = String(new Date().getMonth() + 1);

    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm<MonthlyIncomeForm>({
            month: currentMonth,
            year: String(defaultYear),
            amount: "",
            description: "",
        });

    // Isi data form saat mode edit, atau reset ke default saat tambah baru
    useEffect(() => {
        if (!isOpen) return;

        clearErrors();

        if (monthlyIncome) {
            setData({
                month: String(monthlyIncome.month),
                year: String(monthlyIncome.year),
                amount: String(monthlyIncome.amount),
                description: monthlyIncome.description ?? "",
            });
        } else {
            setData({
                month: currentMonth,
                year: String(defaultYear),
                amount: "",
                description: "",
            });
        }
    }, [isOpen, monthlyIncome, defaultYear]);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onClose();
            },
        };

        if (isEditMode && monthlyIncome) {
            put(`/monthly-incomes/${monthlyIncome.id}`, options);
        } else {
            post("/monthly-incomes", options);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEditMode ? "Edit Uang Bulanan" : "Tambah Uang Bulanan"}
            maxWidth="md"
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Select
                        label="Bulan"
                        name="month"
                        value={data.month}
                        onChange={(e) => setData("month", e.target.value)}
                        options={MONTH_OPTIONS}
                        error={errors.month}
                    />

                    <Input
                        label="Tahun"
                        name="year"
                        type="number"
                        min={2000}
                        max={2100}
                        value={data.year}
                        onChange={(e) => setData("year", e.target.value)}
                        error={errors.year}
                    />
                </div>

                <Input
                    label="Nominal Uang Bulanan"
                    name="amount"
                    type="number"
                    min={1}
                    step="any"
                    placeholder="Contoh: 5000000"
                    value={data.amount}
                    onChange={(e) => setData("amount", e.target.value)}
                    error={errors.amount}
                />

                <div className="space-y-1.5">
                    <label
                        htmlFor="description"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#6B6560]"
                    >
                        Catatan (Opsional)
                    </label>
                    <textarea
                        id="description"
                        name="description"
                        rows={3}
                        placeholder="Contoh: Gaji bulanan Desember"
                        value={data.description}
                        onChange={(e) => setData("description", e.target.value)}
                        className="w-full rounded-xl border border-black/10 bg-white/60 px-4 py-2.5 text-sm text-[#2B2724] outline-none transition placeholder:text-[#6B6560]/60 focus:border-[#C2632A] focus:bg-white focus:ring-2 focus:ring-[#C2632A]/20"
                    />
                    {errors.description && (
                        <p className="text-xs text-red-500">
                            {errors.description}
                        </p>
                    )}
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={onClose}
                        disabled={processing}
                    >
                        Batal
                    </Button>
                    <Button type="submit" disabled={processing}>
                        {processing
                            ? "Menyimpan..."
                            : isEditMode
                              ? "Simpan Perubahan"
                              : "Simpan"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
