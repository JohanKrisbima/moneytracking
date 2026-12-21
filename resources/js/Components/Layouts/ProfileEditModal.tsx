import { useForm } from "@inertiajs/react";
import { useEffect, type FormEvent } from "react";

import Button from "@/Components/UI/Button";
import Input from "@/Components/UI/Input";
import Modal from "@/Components/UI/Modal";

export type AuthUser = {
    id: number;
    name: string;
    email: string;
};

type ProfileEditModalProps = {
    isOpen: boolean;
    onClose: () => void;
    user: AuthUser | null;
};

type ProfileForm = {
    name: string;
    email: string;
    current_password: string;
    password: string;
    password_confirmation: string;
};

export default function ProfileEditModal({
    isOpen,
    onClose,
    user,
}: ProfileEditModalProps) {
    const { data, setData, put, processing, errors, clearErrors } =
        useForm<ProfileForm>({
            name: user?.name ?? "",
            email: user?.email ?? "",
            current_password: "",
            password: "",
            password_confirmation: "",
        });

    useEffect(() => {
        if (!isOpen) return;

        clearErrors();
        setData({
            name: user?.name ?? "",
            email: user?.email ?? "",
            current_password: "",
            password: "",
            password_confirmation: "",
        });
    }, [isOpen, user]);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();

        put("/profile", {
            preserveScroll: true,
            onSuccess: () => {
                setData((prev) => ({
                    ...prev,
                    current_password: "",
                    password: "",
                    password_confirmation: "",
                }));
                onClose();
            },
        });
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Edit Profil"
            maxWidth="md"
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    label="Nama Lengkap"
                    name="name"
                    value={data.name}
                    onChange={(e) => setData("name", e.target.value)}
                    error={errors.name}
                    placeholder="Nama lengkap"
                />

                <Input
                    label="Email"
                    name="email"
                    type="email"
                    value={data.email}
                    onChange={(e) => setData("email", e.target.value)}
                    error={errors.email}
                    placeholder="email@contoh.com"
                />

                <div className="border-t border-black/10 pt-4">
                    <p className="mb-3 text-xs text-[#6B6560]">
                        Kosongkan bagian di bawah jika tidak ingin mengganti
                        password.
                    </p>

                    <div className="space-y-3">
                        <Input
                            label="Password Saat Ini"
                            name="current_password"
                            type="password"
                            value={data.current_password}
                            onChange={(e) =>
                                setData("current_password", e.target.value)
                            }
                            error={errors.current_password}
                            placeholder="••••••••"
                        />

                        <Input
                            label="Password Baru"
                            name="password"
                            type="password"
                            value={data.password}
                            onChange={(e) =>
                                setData("password", e.target.value)
                            }
                            error={errors.password}
                            placeholder="Minimal 8 karakter"
                        />

                        <Input
                            label="Konfirmasi Password Baru"
                            name="password_confirmation"
                            type="password"
                            value={data.password_confirmation}
                            onChange={(e) =>
                                setData("password_confirmation", e.target.value)
                            }
                            placeholder="Ulangi password baru"
                        />
                    </div>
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
                        {processing ? "Menyimpan..." : "Simpan Perubahan"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
