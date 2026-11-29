# QC MASTER PRO — Quality Control Management System

> **Smart Laboratory. Accurate Results. Better Quality.**

**QC MASTER PRO** adalah sistem informasi manajemen laboratorium Quality Control (Enterprise LIMS) berbasis web dan PWA yang dirancang untuk laboratorium pangan, agroindustri, minyak & lemak, serta pengujian bahan baku & produk jadi.

---

## Fitur & Modul Utama

1. **Executive Dashboard** — KPI real-time terhubung ke database, filter periode (Hari Ini, Minggu Ini, Bulan Ini, Tahun Ini, Rentang Khusus), grafik tren pengujian, rasio PASS/FAIL, kategori sampel, dan performa analis.
2. **Sample Management** — Registrasi sampel dengan penomoran otomatis, status workflow lengkap, pencarian, filter, dan halaman detail riwayat pengujian.
3. **Laboratory Testing Management** — Input hasil analisis dengan perbandingan otomatis terhadap standar mutu aktif (auto PASS/FAIL).
4. **Laboratory Calculators**:
   - **FFA Calculator**: `FFA (%) = ((V - Vblank) × N × BE) / (10 × W)` dengan pilihan basis asam lemak (Palmitat, Oleat, Laurat, Custom).
   - **Acid Value (AV) Calculator**: `AV (mg KOH/g) = ((V - Vblank) × N × 56.1) / W`.
   - **Fat Content (Soxhlet) Calculator**: `Kadar Lemak (%) = ((Berat labu akhir - Berat labu kosong) / Berat sampel) × 100%`.
5. **Quality Standard Management** — Database standar mutu yang dapat dikustomisasi & diverifikasi sesuai spesifikasi perusahaan.
6. **Product Release Management** — Validasi kelengkapan hasil uji sebelum pengajuan release dan otorisasi berbasis role (QC Manager / Super Admin).
7. **Reagent Management** — Stok masuk/keluar, log pemakaian, peringatan stok minimum & kedaluwarsa.
8. **Equipment Management** — Inventaris alat lab, jadwal kalibrasi & maintenance beserta notifikasi.
9. **Analyst Management** — Data analis, keahlian pengujian, dan statistik jumlah uji.
10. **Document Control** — Pengendalian dokumen SOP, IK, Metode Pengujian, Formulir, Spesifikasi, Sertifikat Kalibrasi.
11. **Non-Conformance Management (NCR)** — Nomor NCR otomatis, RCA, Corrective & Preventive Action (CAPA), dan verifikasi efektivitas.
12. **Audit Trail** — Pencatatan aktivitas pengguna (mode lokal untuk tracking perangkat; gunakan Firestore + `firestore.rules` untuk kepatuhan immutable perusahaan).
13. **Reporting Center** — Ekspor laporan resmi ke **PDF** (dengan kop, nomor laporan, kesimpulan, dan kolom tanda tangan), **Excel (.xlsx)**, dan **CSV**.
14. **Notification Center** — Agregasi otomatis hasil FAIL, approval tertunda, stok reagen rendah/expired, kalibrasi jatuh tempo, dan NCR terbuka.
15. **Settings & RBAC** — Profil perusahaan, simulasi 6 role (`Super Admin`, `QC Manager`, `QC Supervisor`, `Laboratory Analyst`, `QC Inspector`, `Viewer`), Backup/Restore JSON, dan status Firebase.

---

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Build produksi:
```bash
npm run build
```

---

## Tutorial Upload ke GitHub (Dari Nol)

1. Ekstrak file `QC-MASTER-PRO.zip`.
2. Buka terminal / Command Prompt di dalam folder `QC-MASTER-PRO`.
3. Jalankan perintah berikut:

```bash
git init
git add .
git commit -m "Initial commit: QC MASTER PRO v1.0.0"
git branch -M main
git remote add origin https://github.com/my10yusuf10-collab/QCM.git
git push -u origin main
```

---

## Tutorial Mengaktifkan GitHub Pages

Proyek ini sudah dikonfigurasi dengan `base: '/QCM/'` pada `vite.config.ts` dan workflow modern `.github/workflows/deploy.yml`.

1. Buka repository **https://github.com/my10yusuf10-collab/QCM** di browser.
2. Masuk ke menu **Settings** → **Pages**.
3. Pada bagian **Build and deployment** → **Source**, pilih **GitHub Actions** (JANGAN pilih *Deploy from a branch*).
4. Masuk ke tab **Actions**, tunggu workflow **Deploy QC MASTER PRO to GitHub Pages** selesai (centang hijau).
5. Aplikasi dapat diakses di:
   **https://my10yusuf10-collab.github.io/QCM/**

---

## Tutorial Instalasi PWA di Android

> **Catatan Penting:** PWA (*Progressive Web App*) **bukan** file APK native. PWA di-install langsung melalui browser Android (Chrome/Edge) dan berjalan dalam mode layar penuh (*standalone*) dengan ikon di layar beranda.

1. Buka **https://my10yusuf10-collab.github.io/QCM/** menggunakan **Google Chrome** di Android.
2. Ketuk ikon menu **titik tiga (⋮)** di pojok kanan atas.
3. Pilih **Add to Home screen (Tambahkan ke layar utama)** atau **Install app**.
4. Konfirmasi dengan mengetuk **Install**.
5. Ikon **QC MASTER PRO** akan muncul di layar utama Android Anda.

---

## Tutorial Konfigurasi Firebase (Opsional — Cloud Sync)

Secara default, aplikasi langsung berjalan penuh menggunakan **IndexedDB lokal** tanpa perlu konfigurasi Firebase. Jika ingin mengaktifkan **Firebase Authentication** dan **Cloud Firestore**:

1. Buka [Firebase Console](https://console.firebase.google.com/) dan buat proyek baru.
2. Aktifkan **Authentication** (Email/Password) dan **Cloud Firestore**.
3. Daftarkan Web App baru untuk mendapatkan konfigurasi SDK (`apiKey`, `authDomain`, `projectId`, dll).
4. Salin file `.env.example` menjadi `.env` dan isi nilai variabelnya:
   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```
5. Untuk GitHub Pages, tambahkan variabel tersebut di **Settings → Secrets and variables → Actions** lalu teruskan di step `npm run build` pada `.github/workflows/deploy.yml`.
6. Deploy aturan keamanan role-based dari file `firestore.rules` ke Firestore Rules Anda.
