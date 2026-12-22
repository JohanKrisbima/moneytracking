<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Mail\PasswordResetCodeMail;
use App\Models\PasswordResetCode;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ForgotPasswordController extends Controller
{
    private const EXPIRES_IN_MINUTES = 5;
    private const RESEND_COOLDOWN_SECONDS = 60;
    private const MAX_ATTEMPTS = 5;

    public function create(): Response
    {
        return Inertia::render('Auth/ForgotPassword');
    }

    public function sendCode(Request $request): RedirectResponse
    {
        $validated = $request->validate(
            [
                'email' => ['required', 'email'],
            ],
            [
                'email.required' => 'Email wajib diisi.',
                'email.email'    => 'Format email tidak valid.',
            ]
        );

        $email = strtolower(trim($validated['email']));

        // Cek cooldown resend 60 detik
        $existing = PasswordResetCode::where('email', $email)->latest()->first();

        if ($existing && $existing->created_at) {
            $elapsedSeconds = (int) $existing->created_at->diffInSeconds(now());

            if ($elapsedSeconds < self::RESEND_COOLDOWN_SECONDS) {
                $waitSeconds = self::RESEND_COOLDOWN_SECONDS - $elapsedSeconds;

                throw ValidationException::withMessages([
                    'email' => "Tunggu {$waitSeconds} detik sebelum meminta kode baru.",
                ]);
            }
        }

        // Cari user (tetap kembalikan pesan generik jika tidak ditemukan)
        $user = User::where('email', $email)->first();

        if ($user) {
            // Hapus kode lama agar hanya ada 1 kode aktif per email
            PasswordResetCode::where('email', $email)->delete();

            // Buat OTP 6 digit acak & simpan versi HASH-nya
            $code = (string) random_int(100000, 999999);

            PasswordResetCode::create([
                'email'      => $email,
                'code'       => Hash::make($code),
                'expires_at' => now()->addMinutes(self::EXPIRES_IN_MINUTES),
                'attempts'   => 0,
            ]);

            Mail::to($user->email)->send(
                new PasswordResetCodeMail($code, self::EXPIRES_IN_MINUTES)
            );
        }

        return back()->with(
            'success',
            'Jika email terdaftar, kode verifikasi 6 digit telah dikirim.'
        );
    }

    public function reset(Request $request): RedirectResponse
    {
        $validated = $request->validate(
            [
                'email'    => ['required', 'email'],
                'code'     => ['required', 'digits:6'],
                'password' => ['required', 'string', 'min:8', 'confirmed'],
            ],
            [
                'email.required'     => 'Email wajib diisi.',
                'email.email'        => 'Format email tidak valid.',
                'code.required'      => 'Kode verifikasi wajib diisi.',
                'code.digits'        => 'Kode verifikasi harus 6 digit angka.',
                'password.required'  => 'Kata sandi baru wajib diisi.',
                'password.min'       => 'Kata sandi minimal 8 karakter.',
                'password.confirmed' => 'Konfirmasi kata sandi tidak cocok.',
            ]
        );

        $email = strtolower(trim($validated['email']));
        $record = PasswordResetCode::where('email', $email)->latest()->first();

        if (! $record) {
            throw ValidationException::withMessages([
                'code' => 'Kode verifikasi tidak ditemukan. Silakan minta kode baru.',
            ]);
        }

        if ($record->isExpired()) {
            $record->delete();

            throw ValidationException::withMessages([
                'code' => 'Kode verifikasi sudah kedaluwarsa. Silakan minta kode baru.',
            ]);
        }

        if ($record->attempts >= self::MAX_ATTEMPTS) {
            $record->delete();

            throw ValidationException::withMessages([
                'code' => 'Terlalu banyak percobaan salah. Silakan minta kode baru.',
            ]);
        }

        if (! Hash::check($validated['code'], $record->code)) {
            $record->increment('attempts');
            $remaining = max(0, self::MAX_ATTEMPTS - $record->attempts);

            throw ValidationException::withMessages([
                'code' => "Kode verifikasi salah. Sisa percobaan: {$remaining}.",
            ]);
        }

        $user = User::where('email', $email)->first();

        if (! $user) {
            $record->delete();

            throw ValidationException::withMessages([
                'email' => 'Akun tidak ditemukan.',
            ]);
        }

        // Update password baru & hapus kode OTP (sekali pakai)
        $user->update([
            'password' => Hash::make($validated['password']),
        ]);

        PasswordResetCode::where('email', $email)->delete();

        return redirect()
            ->route('login')
            ->with('success', 'Kata sandi berhasil direset. Silakan masuk dengan kata sandi baru.');
    }
}