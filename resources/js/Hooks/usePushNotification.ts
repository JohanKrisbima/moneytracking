import { usePage } from "@inertiajs/react";
import { useCallback, useEffect, useState } from "react";
import { useSweetAlert } from "./useSweetAlert";

type WebPushPageProps = {
    webpush?: {
        vapidPublicKey?: string | null;
    };
};

function urlBase64ToUint8Array(base64String: string): Uint8Array {
    const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding)
        .replace(/-/g, "+")
        .replace(/_/g, "/");
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; i += 1) {
        outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
}

function getXsrfToken(): string {
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : "";
}

async function sendSubscriptionRequest(
    method: "POST" | "DELETE",
    body: Record<string, unknown>,
) {
    const response = await fetch("/push/subscribe", {
        method,
        credentials: "same-origin",
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "X-XSRF-TOKEN": getXsrfToken(),
        },
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
    }
}

export function usePushNotification() {
    const { webpush } = usePage<WebPushPageProps>().props;
    const vapidPublicKey = webpush?.vapidPublicKey ?? null;
    const { success, info, warning, error } = useSweetAlert();

    const [canShowToggle, setCanShowToggle] = useState(false);
    const [isSubscribed, setIsSubscribed] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (typeof window === "undefined") return;

        const isSupported =
            "serviceWorker" in navigator &&
            "PushManager" in window &&
            "Notification" in window;

        const isStandalone =
            window.matchMedia("(display-mode: standalone)").matches ||
            Boolean(
                (window.navigator as Navigator & { standalone?: boolean })
                    .standalone,
            );
        const isMobileViewport =
            window.matchMedia("(max-width: 767px)").matches;

        const eligible =
            isSupported &&
            Boolean(vapidPublicKey) &&
            (isStandalone || isMobileViewport);

        setCanShowToggle(eligible);

        if (!eligible) return;

        navigator.serviceWorker.ready
            .then((registration) => registration.pushManager.getSubscription())
            .then((subscription) => {
                setIsSubscribed(Boolean(subscription));
            })
            .catch(() => {
                setIsSubscribed(false);
            });
    }, [vapidPublicKey]);

    const toggleSubscription = useCallback(async () => {
        if (!vapidPublicKey || isLoading) return;

        setIsLoading(true);
        try {
            const registration = await navigator.serviceWorker.ready;
            const existing = await registration.pushManager.getSubscription();

            if (existing) {
                const endpoint = existing.endpoint;
                await existing.unsubscribe();
                await sendSubscriptionRequest("DELETE", { endpoint });
                setIsSubscribed(false);
                info("Notifikasi push dimatikan.");
                return;
            }

            const permission = await Notification.requestPermission();
            if (permission !== "granted") {
                warning(
                    "Izin notifikasi ditolak. Aktifkan di pengaturan browser.",
                );
                return;
            }

            const subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlBase64ToUint8Array(
                    vapidPublicKey,
                ) as BufferSource,
            });

            const json = subscription.toJSON();
            await sendSubscriptionRequest("POST", {
                endpoint: json.endpoint,
                keys: json.keys,
                contentEncoding:
                    (PushManager.supportedContentEncodings ?? ["aesgcm"])[0] ??
                    "aesgcm",
            });

            setIsSubscribed(true);
            success("Notifikasi pengingat diaktifkan!");
        } catch {
            error("Gagal mengatur notifikasi. Coba lagi.");
        } finally {
            setIsLoading(false);
        }
    }, [vapidPublicKey, isLoading, success, info, warning, error]);

    return {
        canShowToggle,
        isSubscribed,
        isLoading,
        toggleSubscription,
    };
}
