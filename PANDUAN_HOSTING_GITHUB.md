# Panduan Hosting Website Pekon Way Sindi Hanuan ke GitHub Pages (Gratis)

Karena website ini dibuat dengan HTML, CSS, dan JavaScript murni tanpa server khusus (dan databasenya sudah terhubung ke Google Spreadsheet), Anda dapat meng-online-kannya **secara gratis 100%** menggunakan **GitHub Pages** sehingga bisa diakses warga dari HP maupun komputer mana saja.

---

## Persiapan Sebelum Upload
Pastikan folder `pekon way sindi hanuan` Anda memiliki file-file utama berikut:
- `index.html`, `layanan.html`, `profil.html`, `pembangunan.html`, `berita.html`, `dashboard.html`
- `styles.css`, `data.js`, `templates.js`, `app.js`
- Folder `google-sheets-db/` (`Code.gs` dan `PANDUAN_GOOGLE_SHEETS.md`)

### Hal Penting yang Wajib Dicek Dulu:
1. **Pastikan Link Google Spreadsheet sudah terpasang di `data.js`**:
   - Buka `data.js`, cek baris `var DEFAULT_GSHEET_URL = '...';`
   - Pastikan URL `/exec` Google Apps Script Anda sudah terisi di situ agar setiap warga yang membuka website dari HP mana pun otomatis terhubung ke Google Spreadsheet yang sama.
2. **Aktifkan PIN Dashboard Aparatur** (disarankan sebelum link dibagikan ke warga):
   - Buka `dashboard.html` → menu **Aparatur & Pengaturan** → isi **PIN Akses Dashboard** → klik **Simpan PIN**.
   - Jika memakai Google Spreadsheet, klik **Kirim Semua Data ke Sheet** agar pengaturan PIN dan seluruh data tersimpan di Spreadsheet.

---

## Langkah 1: Buat Akun & Repository di GitHub
1. Buka [github.com](https://github.com) lalu **Sign Up** (daftar akun baru) atau **Sign In** (masuk jika sudah punya akun).
2. Klik tanda **`+`** di pojok kanan atas → pilih **New repository**.
3. Isi formulir berikut:
   - **Repository name**: misalnya `pekon-way-sindi-hanuan` *(gunakan huruf kecil dan tanda hubung `-`, jangan pakai spasi)*.
   - **Public / Private**: pilih **Public** *(wajib Public agar GitHub Pages gratis bisa aktif)*.
   - Biarkan opsi lainnya kosong/default, lalu klik tombol hijau **Create repository**.

---

## Langkah 2: Upload File Website ke GitHub
Pilih salah satu cara berikut yang paling mudah untuk Anda:

### Cara A — Langsung Upload Lewat Browser (Paling Mudah, Tanpa Install Aplikasi)
1. Di halaman repository baru Anda, cari tulisan biru **`uploading an existing file`** lalu klik.
2. Buka folder `g:\maganghub\pekon way sindi hanuan` di Windows Explorer.
3. Pilih **semua file dan folder** (`index.html`, `layanan.html`, `profil.html`, `pembangunan.html`, `berita.html`, `dashboard.html`, `styles.css`, `data.js`, `templates.js`, `app.js`, dan folder `google-sheets-db`), lalu **tarik (drag & drop)** semuanya ke kotak upload di GitHub.
4. Tunggu proses upload semua file selesai (pastikan daftar file tampil lengkap di bawah kotak upload).
5. Pada bagian **Commit changes** di bawah, biarkan atau isi keterangan misalnya: `Upload website Pekon Way Sindi Hanuan`.
6. Klik tombol hijau **Commit changes**.

---

### Cara B — Menggunakan Git di Terminal / VS Code (Untuk Pengembang)
Jika di komputer sudah terpasang **Git**:
1. Buka terminal/PowerShell di dalam folder `g:\maganghub\pekon way sindi hanuan`.
2. Jalankan perintah berikut satu per satu (ganti `USERNAME` dengan nama akun GitHub Anda):
   ```powershell
   git init
   git add .
   git commit -m "Upload website Pekon Way Sindi Hanuan"
   git branch -M main
   git remote add origin https://github.com/USERNAME/pekon-way-sindi-hanuan.git
   git push -u origin main
   ```
3. Jika diminta login GitHub, ikuti jendela login browser yang muncul hingga proses *push* selesai.

---

## Langkah 3: Aktifkan GitHub Pages (Supaya Website Bisa Dibuka Online)
1. Di halaman repository GitHub Anda, klik tab **Settings** (ikon roda gigi di menu atas).
2. Pada menu sebelah kiri, cari dan klik **Pages** (di bagian *Code and automation*).
3. Di bagian **Build and deployment**:
   - **Source**: pilih **Deploy from a branch**
   - **Branch**: ubah dari *None* menjadi **`main`**, dan folder di sebelahnya tetap **`/ (root)`**.
4. Klik tombol **Save**.
5. Tunggu sekitar **1–3 menit**, lalu refresh halaman *Settings → Pages* tersebut.
6. Akan muncul kotak di bagian atas bertuliskan:
   > **Your site is live at `https://USERNAME.github.io/pekon-way-sindi-hanuan/`**

Selamat! Website Pekon Way Sindi Hanuan sudah online dan bisa langsung dibagikan ke warga maupun aparatur!
- Halaman Warga: `https://USERNAME.github.io/pekon-way-sindi-hanuan/`
- Halaman Dashboard Aparatur: `https://USERNAME.github.io/pekon-way-sindi-hanuan/dashboard.html`

---

## Cara Memperbarui Website Jika Ada Perubahan Nanti
- **Lewat Browser**: Buka repository di GitHub → klik **Add file → Upload files** → tarik file yang baru diubah (misal `app.js` atau `data.js`) → klik **Commit changes**. Tunggu ±1 menit, website otomatis terupdate.
- **Lewat Git**:
  ```powershell
  git add .
  git commit -m "Update tampilan/fitur website"
  git push
  ```

---

## Tanya Jawab Singkat (Kendala Umum)
- **Muncul error 404 saat pertama kali buka link?**
  Tunggu 1–3 menit setelah klik *Save* di menu *Pages*, lalu refresh halaman. Pastikan file `index.html` berada langsung di folder utama (*root*), bukan di dalam sub-folder lagi.
- **Data yang diinput di HP tidak muncul di komputer kantor?**
  Periksa apakah `DEFAULT_GSHEET_URL` di `data.js` sudah terisi link `/exec` Google Apps Script yang benar dan deployment Apps Script sudah diset ke **Who has access: Anyone (Siapa saja)**.
- **Logo atau Foto Aparatur tidak muncul setelah diupload?**
  Jika Anda baru memperbarui `Code.gs`, pastikan Anda sudah menyimpan `Code.gs` di Apps Script dan melakukan **Terapkan → Kelola deployment → Edit → Versi baru → Terapkan**, lalu klik **Kirim Semua Data ke Sheet** di `dashboard.html`.
