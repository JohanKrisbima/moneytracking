import { Head, Link, useForm } from "@inertiajs/react";
import {
    ArrowRight,
    Check,
    Eye,
    EyeOff,
    Lock,
    Mail,
    ShieldCheck,
    Wallet,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import AuthMobileHero from "@/Components/Auth/AuthMobileHero";

const highlights = [
    "Pantau saldo multi-dompet",
    "Analisis tren & laporan Excel",
    "Kontrol uang bulanan presisi",
];

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);

    const form = useForm({
        email: "",
        password: "",
        remember: false,
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        form.post("/login", {
            onFinish: () => form.reset("password"),
        });
    };

    return (
        <>
            <Head title="Masuk - MoneyTrack" />

            <div className="grid min-h-screen grid-cols-1 bg-[#FBF7F2] text-[#2B2724] lg:grid-cols-12 lg:bg-white">
                {/* KOLOM KIRI: Mobile Terracotta Hero + Curved Sheet / Desktop Split */}
                <section className="flex min-h-screen flex-col justify-between bg-[#FBF7F2] lg:col-span-5 lg:bg-white lg:px-12 lg:py-7">
                    {/* Hero Terracotta khusus Mobile */}
                    <AuthMobileHero />

                    {/* Brand Top khusus Desktop */}
                    <Link
                        href="/"
                        className="hidden items-center gap-3 lg:inline-flex"
                    >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2B2724] text-white shadow-xs">
                            <Wallet className="h-5 w-5" />
                        </div>
                        <div>
                            <p className="font-[Fraunces] text-base font-semibold leading-tight text-[#2B2724]">
                                MoneyTrack
                            </p>
                            <p className="text-[11px] text-[#6B6560]">
                                Personal Finance
                            </p>
                        </div>
                    </Link>

                    {/* Form Sheet (Melengkung di atas hero pada Mobile, Rata Tengah di Desktop) */}
                    <div className="relative z-10 -mt-6 flex flex-1 flex-col justify-between rounded-t-[32px] bg-[#FBF7F2] px-6 pb-6 pt-8 shadow-[0_-8px_30px_rgba(43,39,36,0.08)] sm:px-10 lg:mt-0 lg:justify-center lg:rounded-none lg:bg-transparent lg:p-0 lg:shadow-none">
                        <div className="mx-auto w-full max-w-[380px]">
                            <p className="hidden text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4B7B5D] lg:block">
                                Keuangan Pribadi / Masuk
                            </p>

                            <h1 className="font-[Fraunces] text-3xl font-semibold leading-[1.12] tracking-tight text-[#2B2724] sm:text-[2.15rem] lg:mt-2">
                                Selamat datang kembali
                            </h1>

                            <p className="mt-2.5 text-sm leading-relaxed text-[#6B6560]">
                                Pantau dompet, transaksi harian, dan anggaran
                                bulanan.
                            </p>

                            <form onSubmit={submit} className="mt-7 space-y-5">
                                {/* Email */}
                                <div>
                                    <label
                                        htmlFor="email"
                                        className="mb-1.5 block text-xs font-semibold text-[#2B2724]"
                                    >
                                        Email Akun
                                    </label>
                                    <div className="relative">
                                        <Mail className="pointer-events-none absolute left-4 top-1/2 hidden h-4 w-4 -translate-y-1/2 text-[#6B6560]/70 lg:block" />
                                        <input
                                            id="email"
                                            type="email"
                                            value={form.data.email}
                                            onChange={(event) =>
                                                form.setData(
                                                    "email",
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="nama@email.com"
                                            autoComplete="email"
                                            className={`w-full rounded-xl border bg-white/80 py-3 pl-4 pr-4 text-sm text-[#2B2724] outline-none transition placeholder:text-[#6B6560]/60 focus:border-[#C2632A] focus:bg-white focus:ring-2 focus:ring-[#C2632A]/15 lg:rounded-full lg:bg-white lg:pl-11 ${
                                                form.errors.email
                                                    ? "border-[#B54A3F] focus:border-[#B54A3F] focus:ring-[#B54A3F]/15"
                                                    : "border-black/15"
                                            }`}
                                        />
                                    </div>
                                    {form.errors.email && (
                                        <p className="mt-1.5 pl-1 text-xs text-[#B54A3F]">
                                            {form.errors.email}
                                        </p>
                                    )}
                                </div>

                                {/* Password */}
                                <div>
                                    <label
                                        htmlFor="password"
                                        className="mb-1.5 block text-xs font-semibold text-[#2B2724]"
                                    >
                                        Kata Sandi
                                    </label>
                                    <div className="relative">
                                        <Lock className="pointer-events-none absolute left-4 top-1/2 hidden h-4 w-4 -translate-y-1/2 text-[#6B6560]/70 lg:block" />
                                        <input
                                            id="password"
                                            type={
                                                showPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            value={form.data.password}
                                            onChange={(event) =>
                                                form.setData(
                                                    "password",
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="Masukkan kata sandi"
                                            autoComplete="current-password"
                                            className={`w-full rounded-xl border bg-white/80 py-3 pl-4 pr-11 text-sm text-[#2B2724] outline-none transition placeholder:text-[#6B6560]/60 focus:border-[#C2632A] focus:bg-white focus:ring-2 focus:ring-[#C2632A]/15 lg:rounded-full lg:bg-white lg:pl-11 ${
                                                form.errors.password
                                                    ? "border-[#B54A3F] focus:border-[#B54A3F] focus:ring-[#B54A3F]/15"
                                                    : "border-black/15"
                                            }`}
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowPassword((prev) => !prev)
                                            }
                                            aria-label={
                                                showPassword
                                                    ? "Sembunyikan kata sandi"
                                                    : "Lihat kata sandi"
                                            }
                                            tabIndex={-1}
                                            className="absolute inset-y-0 right-0 flex items-center pr-4 text-[#6B6560] transition hover:text-[#2B2724]"
                                        >
                                            {showPassword ? (
                                                <EyeOff className="h-4 w-4" />
                                            ) : (
                                                <Eye className="h-4 w-4" />
                                            )}
                                        </button>
                                    </div>
                                    {form.errors.password && (
                                        <p className="mt-1.5 pl-1 text-xs text-[#B54A3F]">
                                            {form.errors.password}
                                        </p>
                                    )}
                                </div>

                                {/* Remember me & Lupa Kata Sandi */}
                                <div className="flex items-center justify-between gap-2">
                                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#6B6560]">
                                        <input
                                            type="checkbox"
                                            checked={form.data.remember}
                                            onChange={(event) =>
                                                form.setData(
                                                    "remember",
                                                    event.target.checked,
                                                )
                                            }
                                            className="h-4 w-4 rounded border-black/20 accent-[#C2632A]"
                                        />
                                        <span>Ingat saya</span>
                                    </label>

                                    <Link
                                        href="/forgot-password"
                                        className="text-xs font-semibold text-[#A9501F] hover:underline"
                                    >
                                        Lupa kata sandi?
                                    </Link>
                                </div>

                                {/* Submit */}
                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#A9501F] px-6 py-3.5 text-sm font-semibold text-white shadow-sm shadow-[#A9501F]/20 transition hover:bg-[#8E4118] disabled:cursor-not-allowed disabled:opacity-60 lg:rounded-full lg:bg-[#C2632A] lg:py-3 lg:hover:bg-[#A34F1E]"
                                >
                                    <span>
                                        {form.processing
                                            ? "Memproses..."
                                            : "Masuk"}
                                    </span>
                                    {!form.processing && (
                                        <ArrowRight className="h-4 w-4" />
                                    )}
                                </button>

                                {/* Link ke Register */}
                                <p className="pt-1 text-center text-xs text-[#6B6560]">
                                    Belum punya akun?{" "}
                                    <Link
                                        href="/register"
                                        className="font-semibold text-[#A9501F] hover:underline"
                                    >
                                        Daftar sekarang
                                    </Link>
                                </p>
                            </form>
                        </div>

                        {/* Footer Mobile */}
                        <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-black/5 pt-4 text-[11px] text-[#6B6560] lg:hidden">
                            <span>Sesi terautentikasi</span>
                            <span>© {new Date().getFullYear()} MoneyTrack</span>
                        </div>
                    </div>

                    {/* Footer Desktop */}
                    <div className="hidden flex-wrap items-center justify-between gap-2 border-t border-black/5 pt-4 text-[11px] text-[#6B6560] lg:flex">
                        <span className="inline-flex items-center gap-1.5">
                            <Lock className="h-3.5 w-3.5" />
                            <span>Sesi terautentikasi</span>
                        </span>
                        <span>© {new Date().getFullYear()} MoneyTrack</span>
                    </div>
                </section>

                {/* KOLOM KANAN: Panel Editorial Brand (Desktop) */}
                <section className="relative hidden flex-col justify-between overflow-hidden border-l border-black/5 bg-[#F5F1EA] bg-[linear-gradient(to_right,rgba(43,39,36,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(43,39,36,0.04)_1px,transparent_1px)] bg-[size:48px_48px] px-12 py-7 lg:col-span-7 lg:flex xl:px-16">
                    <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#4B7B5D]/10 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#C2632A]/8 blur-3xl" />

                    <div className="relative z-10 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.14em]">
                        <span className="text-[#6B6560]">
                            MoneyTrack / Identity Control
                        </span>
                        <span className="inline-flex items-center gap-2 text-[#4B7B5D]">
                            <span className="h-2 w-2 rounded-full bg-[#4B7B5D]" />
                            <span>System Operational</span>
                        </span>
                    </div>

                    <div className="relative z-10 max-w-xl">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C2632A]">
                            Pencatatan & Analisis Keuangan
                        </p>

                        <h2 className="mt-4 font-[Fraunces] text-4xl font-semibold leading-[1.12] tracking-tight text-[#2B2724] xl:text-5xl">
                            Kendali penuh arus kas & anggaran.
                        </h2>

                        <p className="mt-5 max-w-lg text-sm leading-relaxed text-[#6B6560] xl:text-[15px]">
                            Sistem pencatatan keuangan pribadi yang membantu
                            memantau saldo dompet, arus kas masuk dan keluar,
                            serta realisasi uang bulanan secara rapi dan tenang.
                        </p>

                        <div className="mt-10 grid grid-cols-3 gap-6 border-t border-black/10 pt-6">
                            {highlights.map((item) => (
                                <div key={item} className="space-y-2">
                                    <Check className="h-4 w-4 text-[#C2632A]" />
                                    <p className="text-xs font-semibold leading-snug text-[#2B2724]">
                                        {item}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="relative z-10 flex items-center gap-2 border-t border-black/5 pt-4 text-[11px] text-[#6B6560]">
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#4B7B5D]" />
                        <span>
                            Jaga kerahasiaan kata sandi akun Anda dan pastikan
                            rincian transaksi terverifikasi sebelum disimpan.
                        </span>
                    </div>
                </section>
            </div>
        </>
    );
}
