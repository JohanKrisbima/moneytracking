import { Head, Link, router, useForm, usePage } from "@inertiajs/react";
import {
    ArrowLeft,
    ArrowRight,
    Check,
    Eye,
    EyeOff,
    KeyRound,
    Loader2,
    Lock,
    Mail,
    RefreshCw,
    ShieldCheck,
    Wallet,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import AuthMobileHero from "@/Components/Auth/AuthMobileHero";

type PageProps = {
    flash?: {
        success?: string;
        error?: string;
    };
};

const highlights = [
    "Kode OTP di-hash sebelum disimpan",
    "Kedaluwarsa otomatis dalam 5 menit",
    "Batas percobaan & cooldown kirim ulang",
];

export default function ForgotPassword() {
    const { flash } = usePage<PageProps>().props;

    const [step, setStep] = useState<"email" | "reset">("email");
    const [cooldown, setCooldown] = useState(0);
    const [isResending, setIsResending] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Form Tahap 1: Kirim Kode ke Email
    const emailForm = useForm({
        email: "",
    });

    // Form Tahap 2: Verifikasi OTP & Reset Kata Sandi
    const resetForm = useForm({
        email: "",
        code: "",
        password: "",
        password_confirmation: "",
    });

    // Timer hitung mundur cooldown resend 60 detik
    useEffect(() => {
        if (cooldown <= 0) return;

        const timer = setTimeout(() => {
            setCooldown((prev) => prev - 1);
        }, 1000);

        return () => clearTimeout(timer);
    }, [cooldown]);

    const handleSendCode = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        emailForm.post("/forgot-password/send-code", {
            preserveScroll: true,
            onSuccess: () => {
                resetForm.setData("email", emailForm.data.email);
                setStep("reset");
                setCooldown(60);
            },
        });
    };

    const handleResendCode = () => {
        if (cooldown > 0 || isResending) return;

        setIsResending(true);

        router.post(
            "/forgot-password/send-code",
            { email: resetForm.data.email },
            {
                preserveScroll: true,
                onSuccess: () => setCooldown(60),
                onError: (errors) => {
                    if (errors.email) {
                        resetForm.setError("code", errors.email);
                    }
                },
                onFinish: () => setIsResending(false),
            },
        );
    };

    const handleResetPassword = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        resetForm.post("/forgot-password/reset", {
            preserveScroll: true,
            onFinish: () =>
                resetForm.reset("password", "password_confirmation"),
        });
    };

    return (
        <>
            <Head title="Lupa Kata Sandi - MoneyTrack" />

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

                    {/* Area Form */}
                    <div className="relative z-10 -mt-6 flex flex-1 flex-col justify-between rounded-t-[32px] bg-[#FBF7F2] px-6 pb-6 pt-8 shadow-[0_-8px_30px_rgba(43,39,36,0.08)] sm:px-10 lg:mt-0 lg:justify-center lg:rounded-none lg:bg-transparent lg:p-0 lg:shadow-none">
                        <div className="mx-auto w-full max-w-[380px]">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4B7B5D]">
                            {step === "email"
                                ? "Pemulihan Akun / Langkah 1 dari 2"
                                : "Pemulihan Akun / Langkah 2 dari 2"}
                        </p>

                        <h1 className="mt-2 font-[Fraunces] text-3xl font-semibold tracking-tight text-[#2B2724] sm:text-[2.1rem]">
                            {step === "email"
                                ? "Lupa kata sandi?"
                                : "Verifikasi kode OTP."}
                        </h1>

                        <p className="mt-2.5 text-sm leading-relaxed text-[#6B6560]">
                            {step === "email"
                                ? "Masukkan email akun Anda. Kami akan mengirimkan kode verifikasi 6 digit yang berlaku selama 5 menit."
                                : `Masukkan kode 6 digit yang dikirim ke ${resetForm.data.email} beserta kata sandi baru Anda.`}
                        </p>

                        {/* Flash Message Sukses */}
                        {flash?.success && step === "reset" && (
                            <div className="mt-4 rounded-xl border border-[#4B7B5D]/20 bg-[#4B7B5D]/10 px-4 py-2.5 text-xs font-medium text-[#4B7B5D]">
                                {flash.success}
                            </div>
                        )}

                        {step === "email" ? (
                            <form
                                onSubmit={handleSendCode}
                                className="mt-7 space-y-5"
                            >
                                <div>
                                    <label
                                        htmlFor="email"
                                        className="mb-2 block text-xs font-semibold text-[#2B2724]"
                                    >
                                        Email Akun
                                    </label>
                                    <div className="relative">
                                        <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6560]/70" />
                                        <input
                                            id="email"
                                            type="email"
                                            value={emailForm.data.email}
                                            onChange={(e) =>
                                                emailForm.setData(
                                                    "email",
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="nama@email.com"
                                            autoComplete="email"
                                            className={`w-full rounded-full border bg-white py-3 pl-11 pr-4 text-sm text-[#2B2724] outline-none transition placeholder:text-[#6B6560]/60 focus:border-[#C2632A] focus:ring-2 focus:ring-[#C2632A]/15 ${
                                                emailForm.errors.email
                                                    ? "border-[#B54A3F] focus:border-[#B54A3F] focus:ring-[#B54A3F]/15"
                                                    : "border-black/15"
                                            }`}
                                        />
                                    </div>
                                    {emailForm.errors.email && (
                                        <p className="mt-1.5 pl-2 text-xs text-[#B54A3F]">
                                            {emailForm.errors.email}
                                        </p>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={emailForm.processing}
                                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C2632A] px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-[#C2632A]/20 transition hover:bg-[#A34F1E] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {emailForm.processing && (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    )}
                                    <span>
                                        {emailForm.processing
                                            ? "Mengirim kode..."
                                            : "Kirim kode verifikasi"}
                                    </span>
                                    {!emailForm.processing && (
                                        <ArrowRight className="h-4 w-4" />
                                    )}
                                </button>
                            </form>
                        ) : (
                            <form
                                onSubmit={handleResetPassword}
                                className="mt-6 space-y-4"
                            >
                                {/* Kode OTP */}
                                <div>
                                    <div className="mb-1.5 flex items-center justify-between">
                                        <label
                                            htmlFor="code"
                                            className="block text-xs font-semibold text-[#2B2724]"
                                        >
                                            Kode OTP (6 Digit)
                                        </label>
                                        <button
                                            type="button"
                                            onClick={handleResendCode}
                                            disabled={cooldown > 0 || isResending}
                                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C2632A] transition hover:underline disabled:cursor-not-allowed disabled:text-[#6B6560]"
                                        >
                                            {isResending ? (
                                                <Loader2 className="h-3 w-3 animate-spin" />
                                            ) : (
                                                <RefreshCw className="h-3 w-3" />
                                            )}
                                            <span>
                                                {isResending
                                                    ? "Mengirim ulang..."
                                                    : cooldown > 0
                                                      ? `Kirim ulang (${cooldown}d)`
                                                      : "Kirim ulang kode"}
                                            </span>
                                        </button>
                                    </div>
                                    <div className="relative">
                                        <KeyRound className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6560]/70" />
                                        <input
                                            id="code"
                                            type="text"
                                            inputMode="numeric"
                                            maxLength={6}
                                            value={resetForm.data.code}
                                            onChange={(e) =>
                                                resetForm.setData(
                                                    "code",
                                                    e.target.value.replace(
                                                        /\D/g,
                                                        "",
                                                    ),
                                                )
                                            }
                                            placeholder="123456"
                                            className={`w-full rounded-full border bg-white py-3 pl-11 pr-4 text-sm font-semibold tracking-[0.35em] text-[#2B2724] outline-none transition placeholder:font-normal placeholder:tracking-normal placeholder:text-[#6B6560]/60 focus:border-[#C2632A] focus:ring-2 focus:ring-[#C2632A]/15 ${
                                                resetForm.errors.code
                                                    ? "border-[#B54A3F] focus:border-[#B54A3F] focus:ring-[#B54A3F]/15"
                                                    : "border-black/15"
                                            }`}
                                        />
                                    </div>
                                    {resetForm.errors.code && (
                                        <p className="mt-1.5 pl-2 text-xs text-[#B54A3F]">
                                            {resetForm.errors.code}
                                        </p>
                                    )}
                                </div>

                                {/* Kata Sandi Baru */}
                                <div>
                                    <label
                                        htmlFor="password"
                                        className="mb-1.5 block text-xs font-semibold text-[#2B2724]"
                                    >
                                        Kata Sandi Baru
                                    </label>
                                    <div className="relative">
                                        <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6560]/70" />
                                        <input
                                            id="password"
                                            type={
                                                showPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            value={resetForm.data.password}
                                            onChange={(e) =>
                                                resetForm.setData(
                                                    "password",
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Minimal 8 karakter"
                                            autoComplete="new-password"
                                            className={`w-full rounded-full border bg-white py-3 pl-11 pr-11 text-sm text-[#2B2724] outline-none transition placeholder:text-[#6B6560]/60 focus:border-[#C2632A] focus:ring-2 focus:ring-[#C2632A]/15 ${
                                                resetForm.errors.password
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
                                    {resetForm.errors.password && (
                                        <p className="mt-1.5 pl-2 text-xs text-[#B54A3F]">
                                            {resetForm.errors.password}
                                        </p>
                                    )}
                                </div>

                                {/* Konfirmasi Kata Sandi Baru */}
                                <div>
                                    <label
                                        htmlFor="password_confirmation"
                                        className="mb-1.5 block text-xs font-semibold text-[#2B2724]"
                                    >
                                        Konfirmasi Kata Sandi Baru
                                    </label>
                                    <div className="relative">
                                        <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6560]/70" />
                                        <input
                                            id="password_confirmation"
                                            type={
                                                showConfirmPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            value={
                                                resetForm.data
                                                    .password_confirmation
                                            }
                                            onChange={(e) =>
                                                resetForm.setData(
                                                    "password_confirmation",
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Ulangi kata sandi baru"
                                            autoComplete="new-password"
                                            className="w-full rounded-full border border-black/15 bg-white py-3 pl-11 pr-11 text-sm text-[#2B2724] outline-none transition placeholder:text-[#6B6560]/60 focus:border-[#C2632A] focus:ring-2 focus:ring-[#C2632A]/15"
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowConfirmPassword(
                                                    (prev) => !prev,
                                                )
                                            }
                                            aria-label={
                                                showConfirmPassword
                                                    ? "Sembunyikan konfirmasi kata sandi"
                                                    : "Lihat konfirmasi kata sandi"
                                            }
                                            tabIndex={-1}
                                            className="absolute inset-y-0 right-0 flex items-center pr-4 text-[#6B6560] transition hover:text-[#2B2724]"
                                        >
                                            {showConfirmPassword ? (
                                                <EyeOff className="h-4 w-4" />
                                            ) : (
                                                <Eye className="h-4 w-4" />
                                            )}
                                        </button>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={resetForm.processing}
                                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[#C2632A] px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-[#C2632A]/20 transition hover:bg-[#A34F1E] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <span>
                                        {resetForm.processing
                                            ? "Memproses..."
                                            : "Simpan kata sandi baru"}
                                    </span>
                                    {!resetForm.processing && (
                                        <ArrowRight className="h-4 w-4" />
                                    )}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        resetForm.clearErrors();
                                        setStep("email");
                                    }}
                                    className="flex w-full items-center justify-center gap-1.5 pt-1 text-xs font-medium text-[#6B6560] transition hover:text-[#2B2724]"
                                >
                                    <ArrowLeft className="h-3.5 w-3.5" />
                                    <span>Ganti email</span>
                                </button>
                            </form>
                        )}

                        <p className="mt-6 text-center text-xs text-[#6B6560]">
                            Ingat kata sandi Anda?{" "}
                            <Link
                                href="/login"
                                className="font-semibold text-[#C2632A] hover:underline"
                            >
                                Kembali masuk
                            </Link>
                        </p>
                        </div>

                        {/* Footer Mobile */}
                        <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-black/5 pt-4 text-[11px] text-[#6B6560] lg:hidden">
                            <span>Pemulihan aman</span>
                            <span>© {new Date().getFullYear()} MoneyTrack</span>
                        </div>
                    </div>

                    {/* Footer Desktop */}
                    <div className="hidden flex-wrap items-center justify-between gap-2 border-t border-black/5 pt-4 text-[11px] text-[#6B6560] lg:flex">
                        <span className="inline-flex items-center gap-1.5">
                            <Lock className="h-3.5 w-3.5" />
                            <span>Pemulihan aman</span>
                        </span>
                        <span>© {new Date().getFullYear()} MoneyTrack</span>
                    </div>
                </section>

                {/* KOLOM KANAN: Panel Editorial Brand (tanpa inline style) */}
                <section className="relative hidden flex-col justify-between overflow-hidden border-l border-black/5 bg-[#F5F1EA] bg-[linear-gradient(to_right,rgba(43,39,36,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(43,39,36,0.04)_1px,transparent_1px)] bg-[size:48px_48px] px-12 py-7 lg:col-span-7 lg:flex xl:px-16">
                    <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#4B7B5D]/10 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#C2632A]/8 blur-3xl" />

                    <div className="relative z-10 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.14em]">
                        <span className="text-[#6B6560]">
                            MoneyTrack / Account Recovery
                        </span>
                        <span className="inline-flex items-center gap-2 text-[#4B7B5D]">
                            <span className="h-2 w-2 rounded-full bg-[#4B7B5D]" />
                            <span>OTP Protection</span>
                        </span>
                    </div>

                    <div className="relative z-10 max-w-xl">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C2632A]">
                            Keamanan & Akses Akun
                        </p>

                        <h2 className="mt-4 font-[Fraunces] text-4xl font-semibold leading-[1.12] tracking-tight text-[#2B2724] xl:text-5xl">
                            Pulihkan akses akun Anda dengan aman.
                        </h2>

                        <p className="mt-5 max-w-lg text-sm leading-relaxed text-[#6B6560] xl:text-[15px]">
                            Setiap permintaan reset dilindungi kode verifikasi
                            sekali pakai yang dikirim langsung ke email
                            terdaftar Anda.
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
                            Jangan pernah membagikan kode OTP kepada siapa pun,
                            termasuk pihak yang mengaku dari MoneyTrack.
                        </span>
                    </div>
                </section>
            </div>
        </>
    );
}
