import { Link, router, usePage } from "@inertiajs/react";
import {
    BarChart3,
    ChevronDown,
    CircleDollarSign,
    CreditCard,
    LayoutDashboard,
    LogOut,
    Tags,
    Wallet,
    ArrowLeftRight,
    X,
} from "lucide-react";

type MenuItem = {
    label: string;
    href: string;
    icon: React.ElementType;
};

type MenuSection = {
    title: string;
    items: MenuItem[];
};

type SidebarProps = {
    mobile?: boolean;
    onClose?: () => void;
};

const menuSections: MenuSection[] = [
    {
        title: "MAIN",
        items: [
            {
                label: "Dashboard",
                href: "/dashboard",
                icon: LayoutDashboard,
            },
        ],
    },
    {
        title: "MASTER DATA",
        items: [
            {
                label: "Wallet",
                href: "/wallets",
                icon: Wallet,
            },
            {
                label: "Kategori",
                href: "/categories",
                icon: Tags,
            },
        ],
    },
    {
        title: "KEUANGAN",
        items: [
            {
                label: "Uang Bulanan",
                href: "/monthly-incomes",
                icon: CircleDollarSign,
            },
            {
                label: "Transaksi",
                href: "/transactions",
                icon: CreditCard,
            },
            {
                label: "Transfer",
                href: "/transfers",
                icon: ArrowLeftRight,
            },
        ],
    },
    {
        title: "ANALISIS",
        items: [
            {
                label: "Laporan & Analitik",
                href: "/reports",
                icon: BarChart3,
            },
        ],
    },
];

export default function Sidebar({ mobile = false, onClose }: SidebarProps) {
    const { url } = usePage();

    return (
        <aside
            className={[
                "fixed inset-y-4 left-4 z-50 flex w-[280px] flex-col rounded-[24px]",
                mobile
                    ? "border border-black/10 bg-white/95 lg:hidden"
                    : "hidden border border-white/35 bg-[var(--glass-surface)] lg:flex",
                "shadow-[var(--shadow-card)] backdrop-blur-[16px] backdrop-saturate-[140%]",
            ].join(" ")}
        >
            {/* Brand */}
            <div className="flex h-[80px] shrink-0 items-center justify-between border-b border-black/5 px-5">
                <Link
                    href="/dashboard"
                    onClick={onClose}
                    className="flex items-center gap-3"
                >
                    <div className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-[var(--primary)] text-[var(--on-primary)] shadow-sm">
                        <Wallet size={20} strokeWidth={2} />
                    </div>

                    <div>
                        <p className="font-heading text-lg font-semibold leading-tight">
                            MoneyTrack
                        </p>

                        <p className="text-[11px] text-[var(--muted)]">
                            Personal Finance
                        </p>
                    </div>
                </Link>

                {mobile && onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup menu"
                        className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--muted)] transition hover:bg-black/5 hover:text-[var(--secondary)]"
                    >
                        <X size={18} />
                    </button>
                )}
            </div>

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto px-3.5 py-3.5">
                <div className="space-y-4">
                    {menuSections.map((section) => (
                        <div key={section.title}>
                            <p className="mb-1.5 px-3.5 text-[10px] font-semibold tracking-[0.16em] text-[var(--muted)]">
                                {section.title}
                            </p>

                            <nav className="space-y-0.5">
                                {section.items.map((item) => {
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
                                            className={[
                                                "group flex items-center gap-3 rounded-full px-3.5 py-2 text-sm font-medium transition",
                                                active
                                                    ? "bg-[var(--primary)] text-[var(--on-primary)] shadow-sm"
                                                    : "text-[var(--secondary)] hover:bg-black/5",
                                            ].join(" ")}
                                        >
                                            <Icon size={17} strokeWidth={1.9} />

                                            <span className="flex-1">
                                                {item.label}
                                            </span>

                                            {active &&
                                                item.label !== "Dashboard" && (
                                                    <ChevronDown
                                                        size={14}
                                                        className="rotate-[-90deg]"
                                                    />
                                                )}
                                        </Link>
                                    );
                                })}
                            </nav>
                        </div>
                    ))}
                </div>
            </div>

            {/* Bottom */}
            <div className="shrink-0 border-t border-black/10 p-3">
                <button
                    type="button"
                    onClick={() => router.post("/logout")}
                    className="flex w-full items-center gap-3 rounded-full px-3.5 py-2.5 text-sm font-medium text-[var(--secondary)] transition hover:bg-[var(--expense-soft)] hover:text-[var(--expense)]"
                >
                    <LogOut size={17} />

                    <span>Keluar</span>
                </button>
            </div>
        </aside>
    );
}
