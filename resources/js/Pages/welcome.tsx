import { Head, Link, usePage } from "@inertiajs/react";
import {
    ArrowRight,
    ChevronDown,
    ChevronRight,
    CreditCard,
    FileSpreadsheet,
    UserPlus,
    Wallet,
} from "lucide-react";

type SharedProps = {
    auth?: {
        user: {
            id: number;
            name: string;
            email: string;
        } | null;
    };
};

const features = [
    {
        no: "01",
        title: "Multi-Dompet",
        desc: "Catat rekening bank, e-wallet, uang tunai, dan tabungan terpisah. Saldo tiap dompet selalu terhitung otomatis.",
    },
    {
        no: "02",
        title: "Transaksi Harian",
        desc: "Input pemasukan dan pengeluaran cepat, lengkap dengan pencarian, filter tipe, sorting, dan riwayat berhalaman.",
    },
    {
        no: "03",
        title: "Transfer Antar-Dompet",
        desc: "Pindahkan dana antar rekening tanpa dianggap pengeluaran. Saldo asal dan tujuan langsung menyesuaikan.",
    },
    {
        no: "04",
        title: "Patokan Uang Bulanan",
        desc: "Tetapkan batas uang bulanan dan lihat sisa jatah serta persentase pemakaian aktual secara otomatis.",
    },
    {
        no: "05",
        title: "Kategori Sendiri",
        desc: "Susun kategori pemasukan dan pengeluaran sesuai kebiasaan belanja Anda, bukan template kaku.",
    },
    {
        no: "06",
        title: "Laporan & Export Excel",
        desc: "Grafik pemasukan dan pengeluaran dipisah skalanya agar tren terbaca jelas, plus unduh file .xlsx rapi.",
    },
];

const steps = [
    {
        no: "1",
        icon: UserPlus,
        title: "Daftar & Masuk",
        subtitle: "Email + OTP 6 Digit",
        desc: "Buat akun dengan email Anda. Jika lupa kata sandi, kode verifikasi dikirim ke email.",
    },
    {
        no: "2",
        icon: Wallet,
        title: "Isi Master Data",
        subtitle: "Wallet & Kategori",
        desc: "Tambahkan daftar dompet (BCA, DANA, Cash) dan kategori pemasukan/pengeluaran.",
    },
    {
        no: "3",
        icon: CreditCard,
        title: "Catat Keuangan",
        subtitle: "Uang Bulanan & Transaksi",
        desc: "Tetapkan jatah bulan ini, lalu catat belanja harian dan transfer antar-dompet.",
    },
    {
        no: "4",
        icon: FileSpreadsheet,
        title: "Evaluasi & Export",
        subtitle: "Grafik & Excel (.xlsx)",
        desc: "Pantau tren pemasukan dan pengeluaran di Laporan, lalu unduh rekap Excel.",
    },
];

export default function Welcome() {
    const { auth } = usePage<SharedProps>().props;
    const isAuthenticated = Boolean(auth?.user);

    return (
        <>
            <Head title="MoneyTrack — Catatan Keuangan Pribadi" />

            <div className="min-h-screen bg-[#F5F1EA] text-[#2B2724]">
                {/* 1. NAVBAR */}
                <header className="sticky top-0 z-40 border-b border-black/10 bg-[#F5F1EA]/95 backdrop-blur-sm">
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-8">
                        <Link
                            href="/"
                            className="font-[Fraunces] text-xl font-semibold tracking-tight text-[#2B2724]"
                        >
                            MoneyTrack
                        </Link>

                        <nav className="hidden items-center gap-8 text-sm text-[#6B6560] md:flex">
                            <a
                                href="#alur"
                                className="transition hover:text-[#2B2724]"
                            >
                                Cara Pakai
                            </a>
                            <a
                                href="#fitur"
                                className="transition hover:text-[#2B2724]"
                            >
                                Fitur
                            </a>
                        </nav>

                        <div className="flex items-center gap-3">
                            {isAuthenticated ? (
                                <Link
                                    href="/dashboard"
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#C2632A] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#A34F1E] sm:text-sm"
                                >
                                    <span>Dashboard</span>
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href="/login"
                                        className="px-2 py-2 text-xs font-semibold text-[#2B2724] transition hover:text-[#C2632A] sm:text-sm"
                                    >
                                        Masuk
                                    </Link>
                                    <Link
                                        href="/register"
                                        className="rounded-lg bg-[#2B2724] px-4 py-2 text-xs font-semibold text-[#F5F1EA] transition hover:bg-[#C2632A] sm:text-sm"
                                    >
                                        Daftar
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                {/* 2. HERO (Editorial Split — Full Viewport) */}
                <section className="flex items-center border-b border-black/10 px-4 py-12 sm:px-8 lg:min-h-[calc(100svh-69px)] lg:py-16">
                    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
                        {/* Kiri: Copy */}
                        <div className="lg:col-span-7">
                            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C2632A]">
                                Buku Keuangan Pribadi
                            </p>

                            <h1 className="mt-4 font-[Fraunces] text-4xl font-semibold leading-[1.1] tracking-tight text-[#2B2724] sm:text-5xl lg:text-[3.5rem]">
                                Catat uang masuk dan keluar tanpa ribet.
                            </h1>

                            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#6B6560]">
                                MoneyTrack membantu Anda memantau saldo di tiap
                                dompet, membatasi pengeluaran bulanan, dan
                                melihat ke mana perginya uang setiap bulan.
                                Ringan dibuka di laptop maupun HP.
                            </p>

                            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
                                {isAuthenticated ? (
                                    <Link
                                        href="/dashboard"
                                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C2632A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#A34F1E]"
                                    >
                                        <span>Buka Dashboard</span>
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                ) : (
                                    <>
                                        <Link
                                            href="/register"
                                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C2632A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#A34F1E]"
                                        >
                                            <span>Buat Akun Baru</span>
                                            <ArrowRight className="h-4 w-4" />
                                        </Link>
                                        <Link
                                            href="/login"
                                            className="inline-flex items-center justify-center rounded-lg border border-black/15 bg-transparent px-6 py-3 text-sm font-semibold text-[#2B2724] transition hover:bg-black/5"
                                        >
                                            Masuk ke Akun
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Kanan: Lembar Ringkasan Sederhana (Ledger Paper) */}
                        <div className="lg:col-span-5">
                            <div className="rounded-xl border border-black/10 bg-white p-6">
                                <div className="flex items-baseline justify-between border-b border-black/10 pb-3">
                                    <span className="text-xs font-semibold uppercase tracking-wider text-[#6B6560]">
                                        Contoh · Desember 2026
                                    </span>
                                    <span className="text-xs font-semibold text-[#4B7B5D]">
                                        Terkendali
                                    </span>
                                </div>

                                <div className="border-b border-black/5 py-4">
                                    <p className="text-xs text-[#6B6560]">
                                        Total Saldo Seluruh Dompet
                                    </p>
                                    <p className="mt-1 font-[Inter] text-3xl font-bold tabular-nums text-[#2B2724]">
                                        Rp 6.820.000
                                    </p>
                                </div>

                                <div className="space-y-3 border-b border-black/5 py-4 text-sm">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[#6B6560]">
                                            Patokan Uang Bulanan
                                        </span>
                                        <span className="font-[Inter] font-semibold tabular-nums text-[#2B2724]">
                                            Rp 800.000
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-[#6B6560]">
                                            Pengeluaran Aktual
                                        </span>
                                        <span className="font-[Inter] font-semibold tabular-nums text-[#B54A3F]">
                                            -Rp 180.000
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="font-medium text-[#2B2724]">
                                            Sisa Jatah Bulan Ini
                                        </span>
                                        <span className="font-[Inter] font-bold tabular-nums text-[#4B7B5D]">
                                            Rp 620.000
                                        </span>
                                    </div>
                                    <div className="pt-1">
                                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#F5F1EA]">
                                            <div className="h-full w-[22.5%] rounded-full bg-[#4B7B5D]" />
                                        </div>
                                        <p className="mt-1.5 text-right text-[11px] text-[#6B6560]">
                                            22.5% terpakai
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-2.5 pt-4 text-xs">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[#2B2724]">
                                            Gaji Bulanan · BCA
                                        </span>
                                        <span className="font-[Inter] font-semibold tabular-nums text-[#4B7B5D]">
                                            +Rp 7.000.000
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-[#2B2724]">
                                            Makan & Transportasi · Cash
                                        </span>
                                        <span className="font-[Inter] font-semibold tabular-nums text-[#B54A3F]">
                                            -Rp 180.000
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 3. ALUR CARA PENGGUNAAN */}
                <section
                    id="alur"
                    className="scroll-mt-20 border-b border-black/10 px-4 py-14 sm:px-8 sm:py-20"
                >
                    <div className="mx-auto max-w-6xl">
                        <div className="max-w-lg">
                            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4B7B5D]">
                                Cara Pakai
                            </p>
                            <h2 className="mt-2 font-[Fraunces] text-3xl font-semibold text-[#2B2724] sm:text-4xl">
                                Empat langkah dari daftar sampai laporan.
                            </h2>
                        </div>

                        <div className="mt-10 rounded-2xl border border-black/10 bg-white px-6 py-8 sm:px-10 sm:py-10">
                            <div className="flex flex-col items-stretch gap-4 lg:flex-row lg:items-start lg:justify-between lg:gap-2">
                                {steps.map((item, idx) => {
                                    const Icon = item.icon;
                                    const isLast = idx === steps.length - 1;

                                    return (
                                        <div
                                            key={item.no}
                                            className="flex flex-1 flex-col items-center lg:flex-row lg:items-start"
                                        >
                                            <div className="flex flex-1 flex-col items-center px-2 text-center">
                                                {/* Icon Box dengan badge nomor */}
                                                <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-[#C2632A]/25 bg-[#FBF7F2] text-[#2B2724]">
                                                    <Icon className="h-7 w-7 stroke-[1.75]" />
                                                    <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#C2632A] font-[Inter] text-[11px] font-bold text-white">
                                                        {item.no}
                                                    </span>
                                                </div>

                                                <h3 className="mt-4 font-[Fraunces] text-base font-semibold text-[#2B2724]">
                                                    {item.title}
                                                </h3>

                                                <p className="mt-0.5 text-xs font-semibold text-[#4B7B5D]">
                                                    {item.subtitle}
                                                </p>

                                                <p className="mt-2 max-w-[210px] text-xs leading-relaxed text-[#6B6560]">
                                                    {item.desc}
                                                </p>
                                            </div>

                                            {/* Panah penghubung antar langkah */}
                                            {!isLast && (
                                                <div className="my-2 flex items-center justify-center text-[#C2632A]/50 lg:my-0 lg:mt-6 lg:shrink-0">
                                                    <ChevronDown className="h-5 w-5 lg:hidden" />
                                                    <ChevronRight className="hidden h-5 w-5 lg:block" />
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </section>

                {/* 4. DAFTAR FITUR (Editorial Ledger Rows) */}
                <section
                    id="fitur"
                    className="scroll-mt-20 border-b border-black/10 bg-white/50 px-4 py-14 sm:px-8 sm:py-20"
                >
                    <div className="mx-auto max-w-6xl">
                        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                            <div className="lg:col-span-4">
                                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C2632A]">
                                    Yang Tersedia
                                </p>
                                <h2 className="mt-2 font-[Fraunces] text-3xl font-semibold text-[#2B2724]">
                                    Fokus pada hal yang memang dipakai harian.
                                </h2>
                                <p className="mt-3 text-sm leading-relaxed text-[#6B6560]">
                                    Tidak ada menu berlebihan. Setiap bagian
                                    dirancang agar Anda cepat mencatat dan cepat
                                    membaca kondisi keuangan.
                                </p>
                            </div>

                            <div className="divide-y divide-black/10 border-t border-black/10 lg:col-span-8">
                                {features.map((feature) => (
                                    <div
                                        key={feature.no}
                                        className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-4"
                                    >
                                        <span className="font-[Inter] text-xs font-semibold tabular-nums text-[#6B6560] sm:col-span-1">
                                            {feature.no}
                                        </span>
                                        <h3 className="font-[Fraunces] text-lg font-semibold text-[#2B2724] sm:col-span-4">
                                            {feature.title}
                                        </h3>
                                        <p className="text-sm leading-relaxed text-[#6B6560] sm:col-span-7">
                                            {feature.desc}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* 5. CTA PENUTUP */}
                <section className="px-4 py-14 sm:px-8 sm:py-20">
                    <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 border-b border-black/10 pb-14 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="font-[Fraunces] text-2xl font-semibold text-[#2B2724] sm:text-3xl">
                                Mulai catat keuangan Anda hari ini.
                            </h2>
                            <p className="mt-2 text-sm text-[#6B6560]">
                                Gratis, data terpisah per akun, dan bisa
                                di-export ke Excel kapan saja.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            {isAuthenticated ? (
                                <Link
                                    href="/dashboard"
                                    className="inline-flex items-center gap-2 rounded-lg bg-[#C2632A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#A34F1E]"
                                >
                                    <span>Buka Dashboard</span>
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href="/register"
                                        className="inline-flex items-center gap-2 rounded-lg bg-[#C2632A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#A34F1E]"
                                    >
                                        <span>Daftar Sekarang</span>
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                    <Link
                                        href="/login"
                                        className="rounded-lg border border-black/15 px-6 py-3 text-sm font-semibold text-[#2B2724] transition hover:bg-black/5"
                                    >
                                        Masuk
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </section>

                {/* 6. FOOTER */}
                <footer className="px-4 pb-10 sm:px-8">
                    <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 text-xs text-[#6B6560] sm:flex-row sm:items-center">
                        <span className="font-[Fraunces] text-sm font-semibold text-[#2B2724]">
                            MoneyTrack
                        </span>
                        <span>
                            © {new Date().getFullYear()} MoneyTrack. Catatan
                            keuangan pribadi.
                        </span>
                    </div>
                </footer>
            </div>
        </>
    );
}
