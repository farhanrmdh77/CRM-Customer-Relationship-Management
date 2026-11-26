# UMKM Connect - Design System & UI Guidelines

Dokumen ini berisi panduan gaya visual (UI Styling), tata letak, dan komponen untuk aplikasi CRM **UMKM Connect**. Panduan ini dioptimalkan untuk penggunaan utilitas **Tailwind CSS**.

## 1. Layout Utama (3-Kolom)
Aplikasi menggunakan tata letak dasbor modern bergaya *soft-SaaS* dengan 3 kolom utama:
- **Left Sidebar (Bilah Navigasi Kiri):** Lebar tetap `w-64` (sekitar 250px).
- **Main Content (Konten Utama):** Lebar dinamis `flex-1` yang merespons ukuran layar.
- **Right Panel (Panel Kanan):** Lebar tetap `w-72` (sekitar 300px), dialokasikan untuk kalender, notifikasi, aktivitas terbaru, atau widget ringkasan.
- **Background Utama (Body):** Area di luar kontainer dasbor menggunakan abu-abu yang sangat terang `bg-slate-50`.
- **Kontainer Dasbor Utama:** Menggunakan putih bersih `bg-white` dengan sudut luar yang sangat melengkung `rounded-3xl` atau `rounded-[2rem]`.

## 2. Warna & Tipografi
- **Warna Background Konten:** `bg-white` dengan ruang kosong (*white-space*) yang sangat luas agar mata tidak cepat lelah.
- **Warna Aksen Utama:** Biru-Indigo cerah (`bg-indigo-500` atau `bg-indigo-600`) untuk tombol aksi utama, indikator aktif, dan banner. *(Catatan: Bisa disesuaikan menjadi Emerald/Hijau jika ingin lebih kental nuansa lokal/Tokopedia).*
- **Tipografi:** Menggunakan font Sans-serif yang bersih (seperti **Inter**, **Poppins**, atau default `font-sans` dari Tailwind).
- **Warna Teks (Hirarki):**
  - Judul & Angka Saldo: Gelap pekat `text-slate-800` atau `text-slate-900` dengan `font-bold`.
  - Teks Sekunder/Label Form: Abu-abu lembut `text-slate-400` atau `text-slate-500` dengan `text-sm`.

## 3. Styling Kartu & Elemen (Cards & Components)
- **Border Radius (Sudut Melengkung):** Semua elemen dalam antarmuka harus membulat. Gunakan `rounded-xl`, `rounded-2xl`, atau `rounded-3xl` untuk kartu dan tombol. Hindari sudut lancip (`rounded-none`).
- **Shadows (Bayangan Halus):** Jangan gunakan garis tepi (border) yang tajam atau tebal pada kartu utama. Gunakan bayangan yang sangat lembut dan tersebar (*Soft Diffused Drop-Shadows*). 
  - Contoh Tailwind: `shadow-[0_8px_30px_rgb(0,0,0,0.04)]` atau bawaan `shadow-sm` / `shadow-md` dengan warna sangat transparan.
- **Active State (Sidebar Menu):** 
  - Menu yang aktif **tidak** menggunakan blok warna penuh.
  - Gunakan background transparan `bg-indigo-50` dengan warna teks `text-indigo-600`.
  - Tambahkan indikator garis tipis membulat di sebelah kiri atau kanan.
- **Active State (Baris Tabel/Daftar):** Baris data yang sedang dipilih/disorot menggunakan background warna penuh `bg-indigo-600`, teks `text-white`, dan sudut membulat `rounded-lg`.

## 4. Komponen UI Khusus
- **Hero Banner (Welcome Card):** Kartu berukuran besar di bagian paling atas *Main Content*. Gunakan latar belakang warna aksen solid (`bg-indigo-500`) atau gradien halus dengan ilustrasi ringan. Berisi sapaan kepada admin/kasir dan ringkasan notifikasi penting.
- **Quick Stats (Kategori/Ringkasan Cepat):** Barisan kartu kecil berbentuk persegi dengan sudut membulat (*squircle*) yang diletakkan persis di bawah Hero Banner. Diisi dengan ikon metrik di tengah (misal: Total Pelanggan, Transaksi Hari Ini).
- **Compact Lists (Daftar Padat):** Digunakan secara khusus di *Right Panel* untuk daftar transaksi terakhir. Memiliki desain yang rapat dengan avatar/inisial bulat di sebelah kiri dan tombol aksi kecil (seperti `Lihat` atau ikon mata) di sebelah kanan.