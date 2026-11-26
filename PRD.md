# DOKUMEN PERSYARATAN PRODUK (PRD)

**Nama Produk:** UMKM Connect  
**Fase Dokumen:** Minimum Viable Product (MVP)

---

## 1. Nama & Visi Produk

- **Nama Aplikasi:** UMKM Connect
- **Visi Produk:** Menjadi asisten digital utama bagi UMKM berbasis layanan di Indonesia untuk mengubah pembeli transaksional menjadi pelanggan loyal melalui manajemen relasi yang cerdas, praktis, dan otomatis.
- **Pernyataan Masalah (Problem Statement):** Mayoritas UMKM kehilangan pelanggan karena tidak memiliki pencatatan riwayat transaksi yang baik, gagal memberikan apresiasi kepada pelanggan setia, dan kesulitan melakukan promosi yang tertarget.

---

## 2. Target Pengguna (User Personas)

- **Pemilik Bisnis (Owner):** Membutuhkan visibilitas terhadap pertumbuhan omzet, analitik pelanggan paling loyal, dan alat untuk mengirim kampanye promosi (WhatsApp broadcast).
- **Kasir / Admin (Frontliner):** Membutuhkan antarmuka yang sangat cepat dan intuitif untuk mencatat pesanan, mencari profil pelanggan (via Nomor WA), dan memotong/menambahkan poin tanpa memperpanjang antrean.
- **Target Industri (B2B):** UMKM yang bergerak di bidang layanan dan jasa (seperti Jasa Cuci Sepatu/Tas, Salon & Barbershop, Bengkel, dan Klinik Kecantikan).

---

## 3. Ruang Lingkup Fitur (Fokus MVP)

Untuk versi peluncuran awal (MVP), aplikasi akan difokuskan pada 4 pilar fitur utama:

### 1. Dashboard Ringkasan (Real-time)
Menampilkan metrik utama seperti Total Pelanggan Aktif, Transaksi Hari Ini, Omzet Harian, dan Tabel Live Feed transaksi terakhir.

### 2. Modul Manajemen Pelanggan (CRM Core)
- Pendaftaran pelanggan baru super cepat (Hanya butuh Nama dan No. WhatsApp).
- Pencarian profil instan.

### 3. Modul Transaksi & Loyalitas (Gamifikasi)
- Pencatatan pesanan (nama layanan & nominal harga).
- **Decision engine:** Opsi penggunaan poin loyalitas untuk memotong harga.
- Penambahan poin otomatis setelah transaksi selesai.

### 4. Modul Automasi WhatsApp
- Pengiriman nota digital secara otomatis ke WA pelanggan setelah bayar.
- Fitur Broadcast sederhana (Misal: Kirim pesan diskon ke pelanggan yang sudah 30 hari tidak berkunjung).

---

## 4. Arsitektur Teknologi (Tech Stack)

Tumpukan teknologi dipilih berdasarkan kecepatan pengembangan, skalabilitas, dan modernitas antarmuka:

- **Frontend (Antarmuka Kasir/Owner):**
  - **React.js + Vite:** Untuk membangun Single Page Application (SPA) yang super cepat tanpa jeda loading antar halaman.
  - **Tailwind CSS:** Untuk penataan gaya (styling) yang responsif, bersih (clean), dan mendukung mode desain modern berbasis kartu (card layout).
  - **Lucide React:** Pustaka ikon minimalis.
- **Backend (Logika Bisnis & API):**
  - **Laravel (PHP):** Framework backend yang tangguh, aman, dan memiliki ekosistem luar biasa untuk pembuatan RESTful API.
- **Database (Penyimpanan Data):**
  - **MySQL:** Sistem manajemen database relasional yang andal dan mudah dikelola untuk data transaksi dan pelanggan.
- **Integrasi Pihak Ketiga:**
  - API Pihak Ketiga (seperti Fonnte atau Wablas) untuk layanan pengiriman pesan WhatsApp.

---

## 5. Struktur Database Dasar (ERD - Entity Relationship Diagram)

Berikut adalah rancangan tabel inti (core tables) yang akan saling berelasi di dalam MySQL:

### Tabel `users` (Untuk login UMKM/Kasir)
- `id` (Primary Key)
- `nama_toko`
- `email` & `password`
- `role` (`owner` / `kasir`)

### Tabel `customers` (Data Pelanggan UMKM)
- `id` (Primary Key)
- `nama_pelanggan`
- `no_whatsapp`
- `total_poin`
- `created_at` (Tgl bergabung)

### Tabel `transactions` (Riwayat Belanja)
- `id` (Primary Key)
- `customer_id` (Foreign Key -> tabel `customers`)
- `user_id` (Foreign Key -> tabel `users`)
- `detail_layanan` (misal: `"Deep Clean Sepatu"`)
- `total_harga`
- `poin_digunakan`
- `poin_didapat`
- `created_at` (Waktu transaksi)

### Tabel `broadcasts` (Riwayat Promosi WA)
- `id` (Primary Key)
- `isi_pesan`
- `target_pelanggan` (misal: `"Pasif 30 Hari"`)
- `status` (`terkirim` / `gagal`)

