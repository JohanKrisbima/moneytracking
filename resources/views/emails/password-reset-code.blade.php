<x-mail::message>
# Reset Kata Sandi

Kami menerima permintaan untuk mereset kata sandi akun **MoneyTrack** Anda.
Masukkan kode verifikasi berikut pada halaman reset kata sandi:

<x-mail::panel>
# {{ $code }}
</x-mail::panel>

Kode ini berlaku selama **{{ $expiresInMinutes }} menit** dan hanya dapat digunakan satu kali.

Jika Anda tidak merasa meminta reset kata sandi, silakan abaikan email ini.

Terima kasih,  
**Tim MoneyTrack**
</x-mail::message>
