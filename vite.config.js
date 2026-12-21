import { defineConfig } from "vite";
import laravel from "laravel-vite-plugin";
import inertia from "@inertiajs/vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
    plugins: [
        laravel({
            input: ["resources/js/app.tsx"],
            refresh: true,
        }),
        inertia(),
        react(),
        tailwindcss(),
    ],

    server: {
        host: "0.0.0.0", // Agar Vite bisa diakses dari luar container Docker
        port: 5173,
        strictPort: true,
        hmr: {
            host: "localhost", // Agar browser laptop membaca alamat localhost, bukan 0.0.0.0
        },
        watch: {
            usePolling: true, // Wajib di Windows agar perubahan kode React langsung terdeteksi
        },
    },
});
