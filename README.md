# Sistem Kasir POS (Point of Sale)

Sistem kasir modern dengan fitur scan barcode, manajemen produk, dan laporan keuangan lengkap.

## ✨ Fitur Utama

### 🛒 Kasir (POS)
- **Scan Barcode** - Scan barcode produk secara otomatis atau input manual
- **Keranjang Belanja** - Tambah, hapus, dan edit item dengan mudah
- **Multi Pembayaran** - Tunai, Kartu, Transfer, E-Wallet
- **Cetak Kwitansi** - Kwitansi otomatis dengan detail lengkap
- **Diskon & PPN** - Perhitungan otomatis diskon dan pajak 11%

### 📦 Manajemen Produk
- **Tambah/Edit/Hapus Produk** - Kelola produk dengan mudah
- **Generate Barcode** - Generate barcode otomatis untuk produk baru
- **Cetak Barcode** - Cetak barcode produk untuk label
- **Manajemen Stok** - Tracking stok real-time
- **Kategori Produk** - Organisir produk berdasarkan kategori

### 📊 Laporan Keuangan
- **Laporan Harian/Mingguan/Bulanan/Tahunan** - Analisis berdasarkan periode
- **Grafik Pendapatan & Laba** - Visualisasi data dengan chart
- **Produk Terlaris** - Analisis produk paling laku
- **Metode Pembayaran** - Distribusi metode pembayaran
- **Export Laporan** - Download laporan dalam format JSON
- **Ringkasan Keuangan** - Total pendapatan, modal, laba bersih, margin

### 📋 Riwayat Transaksi
- **Daftar Transaksi** - Lihat semua riwayat transaksi
- **Filter & Pencarian** - Cari transaksi berdasarkan tanggal/nama
- **Detail Transaksi** - Lihat detail lengkap setiap transaksi
- **Cetak Ulang Kwitansi** - Cetak ulang kwitansi kapan saja

## 🚀 Deploy ke GitHub Pages

### Cara 1: Auto Deploy dengan GitHub Actions (Recommended)

1. **Buat Repository Baru di GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/USERNAME/REPO-NAME.git
   git push -u origin main
   ```

2. **Aktifkan GitHub Pages**
   - Buka repository di GitHub
   - Klik **Settings** → **Pages**
   - Pada **Source**, pilih **GitHub Actions**
   - Workflow akan otomatis deploy setiap kali ada push ke branch `main`

3. **Akses Website**
   - Website akan tersedia di: `https://USERNAME.github.io/REPO-NAME/`
   - Deployment pertama biasanya selesai dalam 2-3 menit

### Cara 2: Manual Deploy

1. **Build Project**
   ```bash
   npm install
   npm run build
   ```

2. **Deploy Folder `dist` ke GitHub Pages**
   
   Gunakan branch `gh-pages`:
   ```bash
   # Install gh-pages package
   npm install -D gh-pages
   
   # Deploy
   npx gh-pages -d dist
   ```

3. **Atau gunakan GitHub CLI**
   ```bash
   # Commit folder dist
   git add dist -f
   git subtree push --prefix dist origin gh-pages
   ```

## 🛠️ Development

### Install Dependencies
```bash
npm install
```

### Run Development Server
```bash
npm run dev
```
Buka http://localhost:3000

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## 📱 Teknologi

- **React 18** - UI Library
- **TypeScript** - Type Safety
- **Tailwind CSS 4** - Styling
- **Recharts** - Charts & Graphs
- **JsBarcode** - Barcode Generator
- **Lucide React** - Icons
- **LocalStorage** - Data Persistence

## 💾 Penyimpanan Data

Aplikasi ini menggunakan **LocalStorage** untuk menyimpan data:
- Data produk
- Riwayat transaksi
- Semua data tersimpan di browser

**Catatan:** Data akan hilang jika browser di-clear. Untuk production, pertimbangkan menggunakan backend/database.

## 📄 Struktur Folder

```
src/
├── components/
│   ├── Cashier.tsx          # Halaman kasir utama
│   ├── ProductManagement.tsx # Manajemen produk
│   ├── TransactionHistory.tsx # Riwayat transaksi
│   └── Reports.tsx          # Laporan keuangan
├── types/
│   └── index.ts             # TypeScript types
├── utils/
│   └── storage.ts           # LocalStorage utilities
├── App.tsx                  # Main app component
├── main.tsx                 # Entry point
└── index.css                # Global styles
```

## 🎯 Cara Penggunaan

### 1. Tambah Produk
- Buka menu **Produk**
- Klik **Tambah Produk**
- Isi form (nama, barcode, harga, stok, dll)
- Klik **Simpan**

### 2. Transaksi Kasir
- Scan barcode atau cari produk
- Produk akan masuk ke keranjang
- Atur jumlah dan diskon
- Klik **Bayar Sekarang**
- Pilih metode pembayaran
- Masukkan jumlah bayar
- Klik **Proses**
- Cetak kwitansi jika perlu

### 3. Lihat Laporan
- Buka menu **Laporan Keuangan**
- Pilih periode (Harian/Mingguan/Bulanan/Tahunan)
- Lihat grafik dan statistik
- Export laporan jika diperlukan

## 🔧 Konfigurasi

### Ganti Base Path untuk GitHub Pages

Jika repository name bukan nama default, edit `vite.config.js`:

```javascript
export default defineConfig({
  base: '/nama-repository/', // Ganti dengan nama repository Anda
  // ...
});
```

### Ganti Informasi Toko

Edit file `src/components/Cashier.tsx` dan `src/components/TransactionHistory.tsx`:

```javascript
// Cari bagian ini dan ganti dengan info toko Anda
<h4 className="font-bold text-lg">TOKO POS</h4>
<p className="text-gray-500 text-xs">Jl. Contoh No. 123, Jakarta</p>
<p className="text-gray-500 text-xs">Telp: 021-1234567</p>
```

## 📝 Lisensi

MIT License - Bebas digunakan untuk keperluan apapun

## 🤝 Kontribusi

Kontribusi selalu diterima! Silakan fork dan buat pull request.

## 📧 Kontak

Untuk pertanyaan dan saran, silakan buat issue di repository GitHub.

---

**Dibuat dengan ❤️ menggunakan React + TypeScript + Tailwind CSS**
