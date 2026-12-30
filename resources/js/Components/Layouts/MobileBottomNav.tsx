import { Link, usePage } from "@inertiajs/react";
import {
    BarChart3,
    CircleDollarSign,
    CreditCard,
    Home,
    LayoutGrid,
} from "lucide-react";

type MobileBottomNavProps = {
    onOpenMenu: () => void;
    isMenuOpen?: boolean;
};

const navItems = [
    {
        label: "Home",
        href: "/dashboard",
        icon: Home,
    },
    {
        label: "Transaksi",
        href: "/transactions",
        icon: CreditCard,
    },
    {
        label: "Bulanan",
        href: "/monthly-incomes",
        icon: CircleDollarSign,
    },
    {
        label: "Laporan",
        href: "/reports",
        icon: BarChart3,
    },
];

export default function MobileBottomNav({
    onOpenMenu,
    isMenuOpen = false,
}: MobileBottomNavProps) {
    const { url } = usePage();

    return (
        <nav
            aria-label="Navigasi mobile"
            className="fixed inset-x-4 bottom-4 z-40 rounded-full border border-white/60 bg-white/90 p-1.5 shadow-[0_8px_30px_rgba(43,39,36,0.12)] backdrop-blur-[16px] backdrop-saturate-[140%] lg:hidden"
        >
            <div className="grid grid-cols-5 items-center gap-1">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const active =
                        !isMenuOpen &&
                        (url === item.href ||
                            (item.href !== "/dashboard" &&
                                url.startsWith(item.href)));

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex flex-col items-center justify-center gap-0.5 rounded-[20px] py-2 text-[10px] font-semibold transition ${
                                active
                                    ? "bg-[#A9501F] text-white shadow-xs"
                                    : "text-[#6B6560] hover:bg-black/5 hover:text-[#2B2724]"
                            }`}
                        >
                            <Icon
                                size={18}
                                strokeWidth={active ? 2.1 : 1.8}
                            />
                            <span className="truncate">{item.label}</span>
                        </Link>
                    );
                })}

                <button
                    type="button"
                    onClick={onOpenMenu}
                    className={`flex flex-col items-center justify-center gap-0.5 rounded-[20px] py-2 text-[10px] font-semibold transition ${
                        isMenuOpen
                            ? "bg-[#A9501F] text-white shadow-xs"
                            : "text-[#6B6560] hover:bg-black/5 hover:text-[#2B2724]"
                    }`}
                >
                    <LayoutGrid size={18} strokeWidth={1.8} />
                    <span>Menu</span>
                </button>
            </div>
        </nav>
    );
}
