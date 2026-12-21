import { router, usePage } from "@inertiajs/react";
import {
    CalendarDays,
    ChevronDown,
    Clock3,
    LogOut,
    Menu,
    UserPen,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import ProfileEditModal, { type AuthUser } from "./ProfileEditModal";

type NavbarProps = {
    onMenuClick?: () => void;
};

type SharedPageProps = {
    auth: {
        user: AuthUser | null;
    };
};

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "U";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Navbar({ onMenuClick }: NavbarProps) {
    const { auth } = usePage<SharedPageProps>().props;
    const user = auth?.user ?? null;
    const userName = user?.name ?? "Pengguna";
    const userInitials = getInitials(userName);

    const [currentTime, setCurrentTime] = useState(new Date());
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    // Tutup dropdown saat klik di luar area
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target as Node)
            ) {
                setIsDropdownOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const date = currentTime.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "2-digit",
        month: "short",
        year: "numeric",
    });

    const time = currentTime.toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
    });

    const handleOpenEditProfile = () => {
        setIsDropdownOpen(false);
        setIsProfileModalOpen(true);
    };

    const handleLogout = () => {
        setIsDropdownOpen(false);
        router.post("/logout");
    };

    return (
        <>
            <header className="sticky top-4 z-30 mb-6 rounded-[24px] border border-white/35 bg-[var(--glass-surface)] px-4 py-3 shadow-[var(--shadow-card)] backdrop-blur-[16px] backdrop-saturate-[140%] sm:px-5">
                <div className="flex min-h-12 items-center justify-between gap-4">
                    {/* Left */}
                    <div className="flex items-center gap-3">
                        {/* Mobile menu */}
                        <button
                            type="button"
                            onClick={onMenuClick}
                            className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--secondary)] transition hover:bg-black/5 lg:hidden"
                        >
                            <Menu size={20} />
                        </button>

                        {/* System (Mobile brand label) */}
                        <div className="flex items-center gap-2 sm:hidden">
                            <span className="h-2 w-2 rounded-full bg-[var(--income)]" />
                            <span className="font-heading text-base font-semibold text-[#2B2724]">
                                MoneyTrack
                            </span>
                        </div>

                        {/* System (Desktop pill) */}
                        <div className="hidden items-center gap-2 rounded-full border border-white/35 bg-white/40 px-4 py-2 text-sm sm:flex">
                            <span className="h-2 w-2 rounded-full bg-[var(--income)]" />
                            <span className="font-medium">MoneyTrack</span>
                        </div>

                        {/* Date */}
                        <div className="hidden items-center gap-2 rounded-full border border-white/35 bg-white/40 px-4 py-2 text-sm text-[var(--secondary)] md:flex">
                            <CalendarDays
                                size={17}
                                className="text-[var(--muted)]"
                            />
                            <span>{date}</span>
                        </div>

                        {/* Time */}
                        <div className="hidden items-center gap-2 rounded-full border border-white/35 bg-white/40 px-4 py-2 text-sm md:flex">
                            <Clock3 size={17} className="text-[var(--muted)]" />
                            <span className="font-medium tabular-nums">
                                {time}
                            </span>
                            <span className="text-xs font-semibold text-[var(--muted)]">
                                WIB
                            </span>
                        </div>
                    </div>

                    {/* User Dropdown */}
                    <div className="relative" ref={dropdownRef}>
                        <button
                            type="button"
                            onClick={() => setIsDropdownOpen((prev) => !prev)}
                            className="flex items-center gap-3 rounded-full px-2 py-1.5 transition hover:bg-black/5"
                        >
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--primary)] text-sm font-semibold text-[var(--on-primary)]">
                                {userInitials}
                            </div>

                            <div className="hidden text-left sm:block">
                                <p className="text-sm font-semibold leading-tight text-[#2B2724]">
                                    {userName}
                                </p>
                                <p className="text-[11px] font-medium tracking-wide text-[var(--muted)] uppercase">
                                    Personal
                                </p>
                            </div>

                            <ChevronDown
                                size={17}
                                className={`text-[var(--muted)] transition-transform ${
                                    isDropdownOpen ? "rotate-180" : ""
                                }`}
                            />
                        </button>

                        {isDropdownOpen && (
                            <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-black/10 bg-white/95 p-1.5 shadow-xl backdrop-blur-xl">
                                <div className="border-b border-black/5 px-3 py-2.5">
                                    <p className="truncate text-sm font-semibold text-[#2B2724]">
                                        {userName}
                                    </p>
                                    {user?.email && (
                                        <p className="truncate text-xs text-[#6B6560]">
                                            {user.email}
                                        </p>
                                    )}
                                </div>

                                <div className="mt-1 space-y-0.5">
                                    <button
                                        type="button"
                                        onClick={handleOpenEditProfile}
                                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#2B2724] transition hover:bg-black/5"
                                    >
                                        <UserPen
                                            size={16}
                                            className="text-[#C2632A]"
                                        />
                                        <span>Edit Profil</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#B54A3F] transition hover:bg-[#B54A3F]/10"
                                    >
                                        <LogOut size={16} />
                                        <span>Keluar</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            <ProfileEditModal
                isOpen={isProfileModalOpen}
                onClose={() => setIsProfileModalOpen(false)}
                user={user}
            />
        </>
    );
}
