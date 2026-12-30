import { Link } from "@inertiajs/react";
import { Wallet } from "lucide-react";

export default function AuthMobileHero() {
    return (
        <div className="relative overflow-hidden bg-gradient-to-br from-[#A9501F] via-[#9B471A] to-[#873B14] px-6 pb-12 pt-7 text-white lg:hidden">
            {/* Lingkaran dekoratif halus di pojok kanan atas */}
            <div className="pointer-events-none absolute -right-14 -top-14 h-52 w-52 rounded-full border-[24px] border-white/10" />

            {/* Brand */}
            <Link
                href="/"
                className="relative z-10 inline-flex items-center gap-3"
            >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FBF7F2] text-[#A9501F] shadow-sm">
                    <Wallet className="h-5 w-5" />
                </div>
                <div>
                    <p className="font-[Fraunces] text-xl font-semibold leading-tight text-white">
                        MoneyTrack
                    </p>
                    <p className="text-xs text-white/85">Personal Finance</p>
                </div>
            </Link>

            {/* Ilustrasi Kartu & Grafik Keuangan */}
            <div className="relative z-10 mx-auto mt-5 flex max-w-[270px] justify-center">
                <svg
                    viewBox="0 0 280 155"
                    className="h-auto w-full drop-shadow-md"
                    aria-hidden="true"
                >
                    {/* Kartu Belakang (Hijau Hutan) */}
                    <g transform="rotate(-11 115 80)">
                        <rect
                            x="22"
                            y="24"
                            width="168"
                            height="104"
                            rx="14"
                            fill="#214D3E"
                        />
                        {/* Chip Emas */}
                        <rect
                            x="40"
                            y="44"
                            width="26"
                            height="18"
                            rx="4"
                            fill="#D9A84E"
                        />
                    </g>

                    {/* Kartu Depan (Warm Cream) */}
                    <g transform="rotate(8 175 82)">
                        <rect
                            x="84"
                            y="24"
                            width="172"
                            height="108"
                            rx="14"
                            fill="#FBF7F2"
                        />
                        {/* Garis header kartu */}
                        <rect
                            x="104"
                            y="42"
                            width="68"
                            height="8"
                            rx="4"
                            fill="#DDD4C7"
                        />
                        {/* Bar Chart */}
                        <rect
                            x="104"
                            y="92"
                            width="14"
                            height="22"
                            rx="4"
                            fill="#DFA88B"
                        />
                        <rect
                            x="124"
                            y="80"
                            width="14"
                            height="34"
                            rx="4"
                            fill="#C2632A"
                        />
                        <rect
                            x="144"
                            y="68"
                            width="14"
                            height="46"
                            rx="4"
                            fill="#A34F1E"
                        />
                        <rect
                            x="164"
                            y="56"
                            width="14"
                            height="58"
                            rx="4"
                            fill="#2F614E"
                        />
                        {/* Ring Emas */}
                        <circle
                            cx="216"
                            cy="92"
                            r="18"
                            fill="none"
                            stroke="#D9A84E"
                            strokeWidth="7"
                        />
                    </g>

                    {/* Koin Emas di Kiri Bawah */}
                    <circle cx="48" cy="126" r="19" fill="#D9A84E" />
                    <circle
                        cx="48"
                        cy="126"
                        r="12"
                        fill="none"
                        stroke="#9B6E1D"
                        strokeWidth="2.5"
                    />
                </svg>
            </div>
        </div>
    );
}
