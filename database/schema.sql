-- =========================================================
-- DATABASE SCHEMA: UMKM Connect (MySQL)
-- Sesuai PRD & Flowchart Sistem CRM
-- =========================================================

CREATE DATABASE IF NOT EXISTS umkm_connect CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE umkm_connect;

-- 1. Tabel users (Untuk login UMKM / Owner / Kasir)
CREATE TABLE users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nama_toko VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('owner', 'kasir') NOT NULL DEFAULT 'kasir',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Tabel customers (Data Pelanggan UMKM)
CREATE TABLE customers (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nama_pelanggan VARCHAR(150) NOT NULL,
    no_whatsapp VARCHAR(25) NOT NULL UNIQUE,
    tgl_lahir DATE NULL,
    total_poin INT UNSIGNED NOT NULL DEFAULT 0,
    last_visit DATE NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_no_whatsapp (no_whatsapp),
    INDEX idx_nama_pelanggan (nama_pelanggan)
);

-- 3. Tabel transactions (Riwayat Belanja & Loyalitas)
CREATE TABLE transactions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    customer_id BIGINT UNSIGNED NOT NULL,
    user_id BIGINT UNSIGNED NOT NULL,
    detail_layanan VARCHAR(255) NOT NULL,
    total_harga DECIMAL(12, 2) NOT NULL,
    poin_digunakan INT UNSIGNED NOT NULL DEFAULT 0,
    poin_didapat INT UNSIGNED NOT NULL DEFAULT 0,
    wa_sent BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_transactions_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    CONSTRAINT fk_transactions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT
);

-- 4. Tabel broadcasts (Riwayat & Jadwal Promosi WA)
CREATE TABLE broadcasts (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    isi_pesan TEXT NOT NULL,
    target_pelanggan VARCHAR(100) NOT NULL,
    jadwal_kirim DATETIME NULL,
    status ENUM('terjadwal', 'terkirim', 'gagal') NOT NULL DEFAULT 'terkirim',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================
-- SAMPLE SEED DATA
-- =========================================================

INSERT INTO users (nama_toko, email, password, role) VALUES
('CleanShoes Studio', 'owner@cleanshoes.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'owner'),
('CleanShoes Studio', 'kasir1@cleanshoes.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'kasir');

INSERT INTO customers (nama_pelanggan, no_whatsapp, tgl_lahir, total_poin, last_visit) VALUES
('Budi Santoso', '081234567890', '1995-05-14', 120, '2026-11-08'),
('Siti Aminah', '081298765432', '1998-11-20', 45, '2026-11-09'),
('Andi Wijaya', '085611223344', '1992-03-08', 210, '2026-09-25'),
('Rina Permata', '087855667788', '2001-07-29', 85, '2026-09-30');

