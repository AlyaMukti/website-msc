# MSC BOOKING — Sistem Monitoring Peminjaman Sarana Olahraga MSC

**MSC BOOKING** adalah sistem monitoring peminjaman alat dan tempat olahraga berbasis web modern yang dirancang untuk **MIPA Sport Corner (MSC)**. Sistem ini menghubungkan pengguna umum (mahasiswa, dosen, dan staf) dengan pihak pengelola/admin MSC melalui alur peminjaman yang terintegrasi, transparan, dan bebas bentrok jadwal.

---

## 🚀 Fitur Utama

### 1. Kalender Jadwal Interaktif (FullCalendar)
- Menampilkan seluruh agenda penggunaan fasilitas lapangan MSC (Bulan, Minggu, Hari).
- Filter tempat olahraga (Lapangan Futsal, Basket, Voli, Badminton Indoor, Hall Serbaguna) dan filter status.
- **Perlindungan Privasi Peminjam (Data Masking)**: Nama dan NIM/NIP peminjam disamarkan secara otomatis di tampilan kalender publik (misal `Ahmad F.***` dan `210856****`) untuk menjaga kerahasiaan data pribadi sesuai kebijakan privasi.

### 2. Pengecekan Ketersediaan Realtime
- Deteksi dini bentrok jadwal tempat dan stok peralatan olahraga sebelum pemohon mengirimkan formulir.
- Memberikan diagnosa langsung ketersediaan slot waktu dan sisa stok alat yang dapat dipinjam.

### 3. Formulir Pengajuan Peminjaman
- Pengisian data penanggung jawab, organisasi/unit, detail kegiatan, jadwal (tanggal & jam mulai-selesai).
- Pilihan fasilitas tempat olahraga (kartu visual dengan kapasitas dan status) dan multi-select alat olahraga beserta jumlah stok realtime.
- Unggah berkas surat peminjaman (PDF, JPG, PNG maksimal 5 MB).
- Validasi ganda bentrok jadwal dan ketersediaan stok di sisi backend sebelum data transaksi disimpan.
- Pembuatan **Kode Transaksi Unik** otomatis (format `MSC-YYYYMMDD-XXXX`).

### 4. Pelacakan Status & Pembatalan Pengajuan
- Pelacakan progres transaksi dengan kode unik:
  1. Pengajuan Dikirim
  2. Status Penyerahan Surat (Belum Diserahkan, Sudah Diunggah, Terverifikasi, Ditolak)
  3. Verifikasi Admin (Menunggu Verifikasi, Disetujui, Ditolak)
  4. Pelaksanaan / Selesai
- **Fitur Pembatalan**: Peminjam dapat membatalkan pengajuan mereka sendiri selama status masih `menunggu_verifikasi` dengan verifikasi NIM atau email untuk keamanan.

### 5. Analisis Pola Peminjaman (Chart.js & Data Mining)
- **Analisis Deskriptif**:
  - Peringkat alat dan tempat yang paling sering dipinjam (total kuantitas dan frekuensi).
  - Distribusi status transaksi (disetujui, menunggu, selesai, ditolak, dibatalkan).
  - Waktu peminjaman tersibuk (hari dalam seminggu dan sesi waktu: Pagi, Siang, Sore, Malam).
  - Rata-rata durasi peminjaman dan sebaran jam.
- **Analisis Asosiatif (Algoritma Apriori / Market Basket Analysis)**:
  - Mengidentifikasi kombinasi tempat dan alat olahraga yang sering dipinjam bersamaan.
  - Metrik: *Support* (dukungan), *Confidence* (kepastian), dan *Lift* (kekuatan asosiasi).
  - Slider interaktif untuk menyesuaikan ambang batas minimum support dan confidence.
  - Rekomendasi operasional cerdas untuk pengelola MSC (misal: paket bundling alat futsal dengan rompi tim).

### 6. Dashboard Admin & Pengelolaan Sarana
- Autentikasi Admin aman berbasis **JWT (JSON Web Token)**.
- **Verifikasi Pengajuan**: Meninjau rincian pemohon lengkap (NIM, nomor WA aktif, email), surat peminjaman, tombol persetujuan atau penolakan dengan catatan alasan.
- **Pemantauan Surat**: Mengubah status verifikasi berkas surat (validasi fisik / digital).
- **CRUD Tempat Olahraga**: Kelola nama lapangan, kategori indoor/outdoor, kapasitas, lokasi, dan status maintenance.
- **CRUD Alat Olahraga**: Kelola stok total, satuan, kondisi kelayakan (baik, perlu perbaikan, rusak), dan ketersediaan.

---

## 🛠️ Arsitektur Teknologi

- **Backend**: [CodeIgniter 4](https://codeigniter.com/) (RESTful API, Filters, Database Migration & Seed, Validation Engine)
- **Database**: MySQL (`msc_booking_db`)
- **Frontend**: React 19 + TypeScript (TSX)
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Visualisasi Kalender**: FullCalendar
- **Visualisasi Grafik**: Chart.js & react-chartjs-2
- **Ikonografi**: Lucide React

---

## 📁 Struktur Direktori

```
msc_website/
├── backend/                  # CodeIgniter 4 Application
│   ├── app/
│   │   ├── Config/           # Routes.php, Filters.php, Cors.php
│   │   ├── Controllers/      # AuthController, PublicBookingController, AdminBookingController, etc.
│   │   ├── Filters/          # AuthFilter (JWT Verification)
│   │   ├── Helpers/          # privacy_helper.php (NIM, Phone, Name masking)
│   │   ├── Libraries/        # PatternAnalysisEngine.php (Descriptive & Apriori)
│   │   └── Models/           # UserModel, VenueModel, EquipmentModel, BookingModel
│   ├── database_schema.sql   # Skema MySQL, Foreign Keys, & Data Seed Awal
│   └── .env                  # Konfigurasi Database & JWT Secret
└── frontend/                 # React TypeScript Vite Application
    ├── src/
    │   ├── components/       # Navbar, CalendarView, AvailabilityChecker, BookingForm, TrackBooking, AnalyticsView
    │   │   └── admin/        # AdminDashboard, AdminBookings, AdminVenues, AdminEquipments, AdminLoginModal
    │   ├── services/         # api.ts (Axios Client & JWT Interceptors)
    │   ├── types/            # TypeScript Interfaces
    │   ├── App.tsx           # Main Application Container
    │   └── index.css         # Tailwind directives & FullCalendar styling
    └── vite.config.ts        # Vite configuration & API Proxy
```

---

## 🔐 Kredensial Akun Administrator

| Role | Username / Email | Password | Hak Akses |
|---|---|---|---|
| **Administrator** | `admin` atau `admin@msc.ac.id` | `admin123` | Akses penuh CRUD sarana, verifikasi booking, update surat |
| **Petugas Lapangan** | `petugas` atau `petugas@msc.ac.id` | `admin123` | Verifikasi status peminjaman dan pemantauan surat |

*(Tersedia tombol satu-klik "Gunakan Akun Demo" pada modal login admin untuk kemudahan pengujian).*

---

## ⚡ Cara Menjalankan Aplikasi

### 1. Database MySQL
Pastikan MySQL di Laragon aktif, lalu impor skema jika diperlukan:
```bash
mysql -u root -proot msc_booking_db < backend/database_schema.sql
```

### 2. Menjalankan Backend (CodeIgniter 4)
```bash
cd backend
php spark serve --port 8080
```
Backend API akan berjalan di: `http://localhost:8080/api`

### 3. Menjalankan Frontend (React + Vite)
```bash
cd frontend
npm run dev
```
Frontend web akan terbuka di: `http://127.0.0.1:5173`
