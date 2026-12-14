# Panduan Database Google Spreadsheet — Pekon Way Sindi Hanuan

Website ini sudah mendukung penyimpanan database **langsung ke Google Spreadsheet** (gratis, tanpa perlu sewa server atau database SQL).

Seluruh data berikut akan otomatis dibuatkan tab (sheet) rapi di Google Spreadsheet Anda:
- `Pengaturan` (Identitas Pekon, Kop Surat, Visi Misi, Pemangku)
- `Aparatur` (Peratin, Juru Tulis, Kasi, Kaur, Kepala Pemangku I–V)
- `Penduduk` (Buku Induk Warga)
- `SuratKeluar` (Arsip surat yang dicetak dari Generator Surat)
- `SuratMasuk` (Catatan surat masuk & disposisi)
- `Permohonan` (Permohonan surat online dari warga)
- `Pembangunan` (Progres proyek pembangunan pekon)
- `APBPekon` (Pos pendapatan & belanja anggaran)
- `Berita` (Pengumuman & agenda pekon)
- `Aduan` (Aspirasi dan keluhan warga)

---

## Langkah Pemasangan (Hanya 3 Menit)

### 1. Buat Google Spreadsheet Baru
1. Buka [Google Sheets](https://sheets.google.com) dan login menggunakan akun Google kantor pekon atau pribadi.
2. Buat spreadsheet kosong baru, lalu beri nama misalnya: **`Database Pekon Way Sindi Hanuan`**.

### 2. Pasang Script Database (`Code.gs`)
1. Di dalam Google Spreadsheet tersebut, klik menu **Ekstensi (Extensions)** → **Apps Script**.
2. Hapus seluruh isi editor yang ada (`function myFunction() ...`).
3. Buka file `Code.gs` di folder `google-sheets-db/Code.gs`, salin semua isinya, lalu tempel ke editor Apps Script.
4. Klik ikon **Simpan (Save)** atau tekan `Ctrl + S`.

### 3. Terapkan Sebagai Aplikasi Web (Web App)
1. Klik tombol biru **Terapkan (Deploy)** di kanan atas → pilih **Deployment baru (New deployment)**.
2. Pada bagian **Pilih jenis (Select type)**, klik ikon roda gigi → pilih **Aplikasi web (Web app)**.
3. Isi pengaturan berikut:
   - **Deskripsi**: `API Database Pekon Way Sindi Hanuan`
   - **Jalankan sebagai (Execute as)**: **Saya (Me)**
   - **Yang memiliki akses (Who has access)**: **Siapa saja (Anyone)** *(wajib agar warga dan dashboard pekon dapat membaca/mengirim data)*
4. Klik **Terapkan (Deploy)** → klik **Izinkan akses (Authorize access)** → pilih akun Google Anda → jika muncul peringatan *"Google hasn't verified this app"*, klik **Advanced / Lanjutan** → **Go to ... (unsafe)** → **Allow / Izinkan**.
5. **Salin URL Aplikasi Web** yang berakhiran `/exec` (contoh: `https://script.google.com/macros/s/AKfycb.../exec`).

### 4. Hubungkan ke Website
Anda punya dua cara menghubungkannya:
- **Cara Praktis (Langsung dari Browser):**
  1. Buka `dashboard.html` → menu **Aparatur & Pengaturan** → panel **Database Google Spreadsheet**.
  2. Tempel URL `/exec` tadi → klik **Simpan & Uji Koneksi**.
  3. Klik **Kirim Data Awal ke Spreadsheet** agar ke-10 tab langsung terisi rapi!
- **Cara Permanen (Untuk Semua Perangkat & HP Warga):**
  - Buka file `data.js`, cari baris `DEFAULT_GSHEET_URL: ''`, lalu isi dengan URL `/exec` Anda:
    ```js
    var DEFAULT_GSHEET_URL = 'https://script.google.com/macros/s/URL_ANDA_DISINI/exec';
    ```
  - Dengan begitu, siapa pun yang membuka website dari HP atau komputer lain akan langsung terhubung ke Google Spreadsheet yang sama!
