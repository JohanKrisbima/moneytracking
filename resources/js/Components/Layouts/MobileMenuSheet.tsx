import { Link, router, usePage } from "@inertiajs/react";
import {
    ArrowLeftRight,
    BarChart3,
    CircleDollarSign,
    CreditCard,
    LayoutDashboard,
    LogOut,
    Tags,
    Wallet,
    X,
} from "lucide-react";

type MobileMenuSheetProps = {
    isOpen: boolean;
    onClose: () => void;
};

const menuGroups = [
    {
        title: "Master Data",
        items: [
            { label: "Wallet", href: "/wallets", icon: Wallet },
            { label: "Kategori", href: "/categories", icon: Tags },
        ],
    },
    {
        title: "Keuangan & Analisis",
        items: [
            { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
            {
                label: "Uang Bulanan",
                href: "/monthly-incomes",
                icon: CircleDollarSign,
            },
            { label: "Transaksi", href: "/transactions", icon: CreditCard },
            { label: "Transfer", href: "/transfers", icon: ArrowLeftRight },
            { label: "Laporan", href: "/reports", icon: BarChart3 },
        ],
    },
];

export default function MobileMenuSheet({
    isOpen,
    onClose,
}: MobileMenuSheetProps) {
    const { url } = usePage();

    if (!isOpen) return null;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi"
            className="fixed inset-x-0 bottom-0 z-50 rounded-t-[28px] border-t border-black/10 bg-[#FBF7F2] px-5 pb-6 pt-3 shadow-[0_-12px_40px_rgba(43,39,36,0.18)] lg:hidden"
        >
            {/* Drag Handle */}
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-black/15" />

            {/* Header */}
            <div className="flex items-center justify-between border-b border-black/5 pb-3">
                <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#C2632A] text-white">
                        <Wallet size={16} />
                    </div>
                    <div>
                        <p className="font-[Fraunces] text-base font-semibold leading-tight text-[#2B2724]">
                            Semua Menu
                        </p>
                        <p className="text-[11px] text-[#6B6560]">
                            MoneyTrack · Personal Finance
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Tutup menu"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 text-[#6B6560] transition hover:bg-black/10 hover:text-[#2B2724]"
                >
                    <X size={17} />
                </button>
            </div>

            {/* Menu Grid */}
            <div className="mt-4 max-h-[60vh] space-y-4 overflow-y-auto pr-1">
                {menuGroups.map((group) => (
                    <div key={group.title}>
                        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6B6560]">
                            {group.title}
                        </p>

                        <div className="grid grid-cols-2 gap-2">
                            {group.items.map((item) => {
                                const Icon = item.icon;
                                const active =
                                    url === item.href ||
                                    (item.href !== "/dashboard" &&
                                        url.startsWith(item.href));

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={onClose}
                                        className={`flex items-center gap-2.5 rounded-2xl border px-3.5 py-3 text-xs font-semibold transition ${
                                            active
                                                ? "border-[#A9501F] bg-[#A9501F] text-white shadow-xs"
                                                : "border-black/5 bg-white text-[#2B2724] hover:border-[#C2632A]/40"
                                        }`}
                                    >
                                        <Icon
                                            size={17}
                                            className={
                                                active
                                                    ? "text-white"
                                                    : "text-[#C2632A]"
                                            }
                                        />
                                        <span className="truncate">
                                            {item.label}
                                        </span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            {/* Logout */}
            <div className="mt-4 border-t border-black/5 pt-3">
                <button
                    type="button"
                    onClick={() => {
                        onClose();
                        router.post("/logout");
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#B54A3F]/20 bg-[#B54A3F]/10 py-3 text-xs font-semibold text-[#B54A3F] transition hover:bg-[#B54A3F]/15"
                >
                    <LogOut size={16} />
                    <span>Keluar dari Akun</span>
                </button>
            </div>
        </div>
    );
}
