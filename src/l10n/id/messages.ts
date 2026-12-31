import type { MessageCatalogue } from "../en/messages"

const idMessages: MessageCatalogue = {
  appName: "Kinetix Seller",
  appSubtitle: "Ruang Kerja Operasional Penjual",
  shellBadgeReady: "Fondasi Siap",
  shellStatusRestoring: "Memeriksa sesi penjual yang aktif...",
  shellStatusSignedOut: "Belum masuk — siap untuk autentikasi penjual.",
  shellStatusSignedIn: "Masuk sebagai {role} ({principalId}).",
  shellStatusMfaPending: "Verifikasi dua faktor diperlukan sebelum membuka ruang kerja.",
  shellStatusUnreadable: "Pemeriksaan sesi gagal. Coba lagi saat koneksi kembali normal.",
  shellRetryButton: "Coba Periksa Sesi",
  shellModeWebBff: "Web Edge BFF",
  shellModeNativeBearer: "Mobile Bearer",
  shellEnvironmentLabel: "Lingkungan",
  shellRuntimeModeLabel: "Transpor Autentikasi",
  shellVersionLabel: "Versi Build",
  shellSessionLabel: "Status Sesi",
  themeSwitchToLight: "Terang",
  themeSwitchToDark: "Gelap",
  localeSwitchLabel: "Bahasa",
  configErrorTitle: "Kesalahan Konfigurasi",
  configErrorDescription: "Aplikasi tidak dapat dijalankan sebelum konfigurasi runtime yang wajib valid.",
  failureNetwork: "Tidak dapat terhubung ke server Kinetix. Periksa koneksi Anda dan coba lagi.",
  failureTimeout: "Permintaan melampaui batas waktu sebelum selesai. Silakan coba lagi.",
  failureUnauthorized: "Sesi Anda tidak lagi valid. Masuk kembali untuk melanjutkan.",
  failureForbidden: "Akun ini tidak memiliki izin untuk tindakan penjual tersebut.",
  failureValidation: "Periksa kolom yang ditandai lalu coba lagi.",
  failureRateLimited: "Terlalu banyak permintaan. Tunggu {seconds} detik sebelum mencoba lagi.",
  failureBotChallenge: "Selesaikan verifikasi keamanan untuk melanjutkan.",
  failureUpgradeRequired: "Perbarui Kinetix Seller ke versi {version} atau lebih baru untuk melanjutkan.",
  failureServiceUnavailable: "Layanan Kinetix sedang tidak tersedia sementara. Silakan coba sesaat lagi.",
  failureConflict: "Tindakan ini bertentangan dengan status terbaru. Muat ulang lalu coba lagi.",
  failureNotFound: "Data yang diminta tidak ditemukan.",
  failureConfig: "Konfigurasi aplikasi tidak valid ({reason}).",
  failureUnexpected: "Terjadi kesalahan yang tidak terduga. Silakan coba lagi."
}

export { idMessages }
