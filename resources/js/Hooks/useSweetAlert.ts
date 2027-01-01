import { useCallback } from "react";
import Swal, { type SweetAlertIcon } from "sweetalert2";

const TOAST_CUSTOM_CLASS = {
    popup: "mt-swal-toast",
    title: "mt-swal-toast-title",
    icon: "mt-swal-toast-icon",
    timerProgressBar: "mt-swal-toast-progress",
};

const MODAL_CUSTOM_CLASS = {
    popup: "mt-swal-modal",
    title: "mt-swal-modal-title",
    htmlContainer: "mt-swal-modal-text",
    icon: "mt-swal-modal-icon",
    actions: "mt-swal-modal-actions",
    confirmButton: "mt-swal-btn",
    cancelButton: "mt-swal-btn",
};

function showToast(icon: SweetAlertIcon, message: string) {
    Swal.fire({
        toast: true,
        position: "top-end",
        icon,
        title: message,
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        customClass: TOAST_CUSTOM_CLASS,
    });
}

export function useSweetAlert() {
    const success = useCallback((message: string) => {
        showToast("success", message);
    }, []);

    const error = useCallback((message: string) => {
        showToast("error", message);
    }, []);

    const warning = useCallback((message: string) => {
        showToast("warning", message);
    }, []);

    const info = useCallback((message: string) => {
        showToast("info", message);
    }, []);

    const confirm = useCallback(
        async ({
            title = "Apakah Anda yakin?",
            text = "Data yang dihapus tidak dapat dikembalikan!",
            confirmButtonText = "Ya, Hapus!",
            cancelButtonText = "Batal",
        }: {
            title?: string;
            text?: string;
            confirmButtonText?: string;
            cancelButtonText?: string;
        } = {}) => {
            const result = await Swal.fire({
                title,
                text,
                icon: "warning",
                showCancelButton: true,
                confirmButtonColor: "#B54A3F",
                cancelButtonColor: "#6B6560",
                confirmButtonText,
                cancelButtonText,
                reverseButtons: true,
                customClass: MODAL_CUSTOM_CLASS,
            });

            return result.isConfirmed;
        },
        [],
    );

    return {
        success,
        error,
        warning,
        info,
        confirm,
    };
}
