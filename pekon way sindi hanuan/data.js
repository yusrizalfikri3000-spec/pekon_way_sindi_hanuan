/* ==========================================================================
   Data Seed, Penyimpanan Lokal & Utilitas
   Pemerintah Pekon Way Sindi Hanuan - Kec. Karya Penggawa, Kab. Pesisir Barat
   ========================================================================== */

(function (global) {
  'use strict';

  var STORAGE_KEY = 'sip_pekon_way_sindi_hanuan_v1';
  var GSHEET_CONFIG_KEY = 'sip_pekon_gsheet_config_v1';
  // Tempel URL Web App Google Apps Script (.../exec) di sini jika ingin semua perangkat otomatis terhubung:
  var DEFAULT_GSHEET_URL = 'https://script.google.com/macros/s/AKfycbz228caOv47GXUYfMXEPz3WdIMgwSNhuOwAxPwGxoMLv0700qhlFnKiajNJ3fgTR_ut/exec';

  // Lambang SVG default (Perisai Daerah dengan motif Siger Lampung & Padi Kapas)
  var DEFAULT_LOGO_SVG =
    '<svg viewBox="0 0 100 112" xmlns="http://www.w3.org/2000/svg" aria-label="Lambang Pekon">' +
      '<path d="M50 4 L92 18 V54 C92 80 73 99 50 108 C27 99 8 80 8 54 V18 Z" fill="#0f5132" stroke="#c88a1e" stroke-width="4"/>' +
      '<path d="M50 12 L84 23 V53 C84 74 68 90 50 98 C32 90 16 74 16 53 V23 Z" fill="none" stroke="#fde68a" stroke-width="1.5"/>' +
      '<path d="M24 44 L34 26 L42 36 L50 20 L58 36 L66 26 L76 44 L72 48 H28 Z" fill="#f59e0b" stroke="#fef3c7" stroke-width="1.5"/>' +
      '<path d="M26 60 Q38 54 50 60 Q62 66 74 60" fill="none" stroke="#bae6fd" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path d="M26 70 Q38 64 50 70 Q62 76 74 70" fill="none" stroke="#7dd3fc" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="50" cy="84" r="6" fill="#fde68a"/>' +
    '</svg>';

  function getDefaultSeed() {
    return {
      pekon: {
        kabupaten: 'Kabupaten Pesisir Barat',
        kecamatan: 'Kecamatan Karya Penggawa',
        namaPekon: 'Pekon Way Sindi Hanuan',
        provinsi: 'Lampung',
        kodePos: '34878',
        kodeSurat: 'WSH-KP',
        alamatKantor: 'Jl. Lintas Barat Pekon Way Sindi Hanuan, Kec. Karya Penggawa, Kab. Pesisir Barat, Lampung 34878',
        telepon: '(0728) 510-234 / 0812-7900-2026',
        email: 'pemerintah@waysindihanuan.pesisirbaratkab.go.id',
        jamPelayanan: 'Senin–Jumat, 08.00–15.30 WIB',
        luasWilayah: '640 Ha',
        jumlahPemangku: 5,
        pemangkuList: [
          'Pemangku I (Dusun Padang Cermin)',
          'Pemangku II (Dusun Tardana)',
          'Pemangku III (Dusun Ambulioh)',
          'Pemangku IV (Dusun Bumi Agung)',
          'Pemangku V (Dusun Sesanggai)'
        ],
        batasUtara: 'Pekon Way Sindi Utara',
        batasSelatan: 'Pekon Laay / Karya Penggawa',
        batasTimur: 'Kawasan Perbukitan Bukit Barisan',
        batasBarat: 'Samudera Hindia',
        visi: 'Terwujudnya Pekon Way Sindi Hanuan yang Mandiri, Sejahtera, Berbudaya, dan Melayani Secara Transparan.',
        misi: [
          'Meningkatkan kualitas pelayanan administrasi pekon yang cepat, tepat, dan akuntabel.',
          'Mempercepat pembangunan infrastruktur dasar lingkungan pemangku secara merata.',
          'Memberdayakan ekonomi kerakyatan berbasis pertanian, perkebunan, kelautan, dan UMKM.',
          'Memperkuat tata kelola pemerintahan pekon yang partisipatif bersama LHP dan masyarakat.'
        ],
        logoBase64: '',
        pin: ''
      },

      aparatur: [
        { id: 'ap-1', nama: 'H. Ahmad Bustami, S.E.', jabatan: 'Peratin', nip: '-', pangkat: 'Kepala Pekon', hp: '081279001101', canSign: true, isPeratin: true },
        { id: 'ap-2', nama: 'Rendi Saputra, S.Kom.', jabatan: 'Juru Tulis (Sekretaris Pekon)', nip: '199204122019031004', pangkat: 'Sekretaris Pekon', hp: '081369002202', canSign: true, isPeratin: false },
        { id: 'ap-3', nama: 'Dedi Kurniawan', jabatan: 'Kasi Pemerintahan', nip: '-', pangkat: 'Kasi Pemerintahan', hp: '085268003303', canSign: false, isPeratin: false },
        { id: 'ap-4', nama: 'Siti Aminah, S.Pd.', jabatan: 'Kasi Kesejahteraan & Pelayanan', nip: '-', pangkat: 'Kasi Pelayanan', hp: '082177004404', canSign: false, isPeratin: false },
        { id: 'ap-5', nama: 'Hendra Wijaya', jabatan: 'Kaur Tata Usaha & Umum', nip: '-', pangkat: 'Kaur Umum', hp: '085378005505', canSign: false, isPeratin: false },
        { id: 'ap-6', nama: 'Lestari Wulandari, A.Md.', jabatan: 'Kaur Keuangan', nip: '-', pangkat: 'Kaur Keuangan', hp: '081271006606', canSign: false, isPeratin: false },
        { id: 'ap-7', nama: 'Fajar Ramadhan', jabatan: 'Kaur Perencanaan', nip: '-', pangkat: 'Kaur Perencanaan', hp: '082281007707', canSign: false, isPeratin: false },
        { id: 'ap-8', nama: 'M. Yusuf', jabatan: 'Pemangku I (Dusun Padang Cermin)', nip: '-', pangkat: 'Kepala Pemangku', hp: '081379008808', canSign: false, isPeratin: false },
        { id: 'ap-9', nama: 'Suparman', jabatan: 'Pemangku II (Dusun Tardana)', nip: '-', pangkat: 'Kepala Pemangku', hp: '085279009909', canSign: false, isPeratin: false },
        { id: 'ap-10', nama: 'Hermansyah', jabatan: 'Pemangku III (Dusun Ambulioh)', nip: '-', pangkat: 'Kepala Pemangku', hp: '081379001010', canSign: false, isPeratin: false },
        { id: 'ap-11', nama: 'Samsul Bahri', jabatan: 'Pemangku IV (Dusun Bumi Agung)', nip: '-', pangkat: 'Kepala Pemangku', hp: '085279001111', canSign: false, isPeratin: false },
        { id: 'ap-12', nama: 'Ridwan Effendi', jabatan: 'Pemangku V (Dusun Sesanggai)', nip: '-', pangkat: 'Kepala Pemangku', hp: '082179001212', canSign: false, isPeratin: false }
      ],

      penduduk: [
        {
          id: 'p-1', nik: '1813031505880001', noKk: '1813030101150001',
          nama: 'Zulkifli Rahman', tempatLahir: 'Krui', tanggalLahir: '1988-05-15',
          jenisKelamin: 'Laki-laki', agama: 'Islam', statusKawin: 'Kawin',
          pekerjaan: 'Petani / Pekebun', pendidikan: 'SLTA/Sederajat',
          alamat: 'Dusun Padang Cermin RT 001', pemangku: 'Pemangku I (Dusun Padang Cermin)', rt: '001',
          statusEkonomi: 'Mampu', golDarah: 'O'
        },
        {
          id: 'p-2', nik: '1813035208920002', noKk: '1813030101150001',
          nama: 'Nurhayati', tempatLahir: 'Way Sindi', tanggalLahir: '1992-08-12',
          jenisKelamin: 'Perempuan', agama: 'Islam', statusKawin: 'Kawin',
          pekerjaan: 'Mengurus Rumah Tangga', pendidikan: 'SLTA/Sederajat',
          alamat: 'Dusun Padang Cermin RT 001', pemangku: 'Pemangku I (Dusun Padang Cermin)', rt: '001',
          statusEkonomi: 'Mampu', golDarah: 'A'
        },
        {
          id: 'p-3', nik: '1813032103030003', noKk: '1813030204160004',
          nama: 'Bayu Pratama', tempatLahir: 'Liwa', tanggalLahir: '2003-03-21',
          jenisKelamin: 'Laki-laki', agama: 'Islam', statusKawin: 'Belum Kawin',
          pekerjaan: 'Mahasiswa / Pelajar', pendidikan: 'SLTA/Sederajat',
          alamat: 'Dusun Tardana RT 002', pemangku: 'Pemangku II (Dusun Tardana)', rt: '002',
          statusEkonomi: 'Kurang Mampu', golDarah: 'B'
        },
        {
          id: 'p-4', nik: '1813034411800004', noKk: '1813030508120007',
          nama: 'Suryani', tempatLahir: 'Karya Penggawa', tanggalLahir: '1980-11-04',
          jenisKelamin: 'Perempuan', agama: 'Islam', statusKawin: 'Cerai Mati',
          pekerjaan: 'Pedagang Kelontong', pendidikan: 'SLTP/Sederajat',
          alamat: 'Dusun Ambulioh RT 001', pemangku: 'Pemangku III (Dusun Ambulioh)', rt: '001',
          statusEkonomi: 'Rentan / Penerima Bantuan', golDarah: 'O'
        },
        {
          id: 'p-5', nik: '1813031007750005', noKk: '1813031103090012',
          nama: 'Hendrianto', tempatLahir: 'Bandar Lampung', tanggalLahir: '1975-07-10',
          jenisKelamin: 'Laki-laki', agama: 'Islam', statusKawin: 'Kawin',
          pekerjaan: 'Nelayan', pendidikan: 'SD/Sederajat',
          alamat: 'Dusun Ambulioh RT 002', pemangku: 'Pemangku III (Dusun Ambulioh)', rt: '002',
          statusEkonomi: 'Kurang Mampu', golDarah: 'AB'
        },
        {
          id: 'p-6', nik: '1813036501990006', noKk: '1813030912180003',
          nama: 'Dina Marlina', tempatLahir: 'Pesisir Barat', tanggalLahir: '1999-01-25',
          jenisKelamin: 'Perempuan', agama: 'Islam', statusKawin: 'Belum Kawin',
          pekerjaan: 'Wiraswasta / UMKM Kuliner', pendidikan: 'S1/Diploma IV',
          alamat: 'Dusun Bumi Agung RT 001', pemangku: 'Pemangku IV (Dusun Bumi Agung)', rt: '001',
          statusEkonomi: 'Mampu', golDarah: 'A'
        },
        {
          id: 'p-7', nik: '1813030809850007', noKk: '1813031407140009',
          nama: 'Agus Setiawan', tempatLahir: 'Krui', tanggalLahir: '1985-09-08',
          jenisKelamin: 'Laki-laki', agama: 'Islam', statusKawin: 'Kawin',
          pekerjaan: 'Buruh Harian Lepas', pendidikan: 'SLTP/Sederajat',
          alamat: 'Dusun Sesanggai RT 001', pemangku: 'Pemangku V (Dusun Sesanggai)', rt: '001',
          statusEkonomi: 'Kurang Mampu', golDarah: 'O'
        },
        {
          id: 'p-8', nik: '1813035904960008', noKk: '1813032206210002',
          nama: 'Riska Amelia', tempatLahir: 'Way Sindi Hanuan', tanggalLahir: '1996-04-19',
          jenisKelamin: 'Perempuan', agama: 'Islam', statusKawin: 'Kawin',
          pekerjaan: 'Guru Honorer', pendidikan: 'S1/Diploma IV',
          alamat: 'Dusun Padang Cermin RT 002', pemangku: 'Pemangku I (Dusun Padang Cermin)', rt: '002',
          statusEkonomi: 'Mampu', golDarah: 'B'
        }
      ],

      suratKeluar: [
        {
          id: 'sk-1',
          nomor: '470 / 001 / WSH-KP / XII / 2026',
          tanggal: '2026-12-03',
          templateId: 'domisili',
          jenisSurat: 'Surat Keterangan Domisili',
          pemohon: 'Zulkifli Rahman',
          nik: '1813031505880001',
          perihal: 'Pengurusan Administrasi Perbankan',
          penandatangan: 'H. Ahmad Bustami, S.E.',
          jabatanPenandatangan: 'Peratin',
          fields: {
            nama: 'Zulkifli Rahman',
            nik: '1813031505880001',
            ttl: 'Krui, 15 Mei 1988',
            jk: 'Laki-laki',
            agama: 'Islam',
            statusKawin: 'Kawin',
            pekerjaan: 'Petani / Pekebun',
            alamat: 'Dusun Padang Cermin RT 001, Pekon Way Sindi Hanuan',
            lamaTinggal: 'Sejak Tahun 2015',
            keperluan: 'Pengurusan Administrasi Perbankan'
          }
        },
        {
          id: 'sk-2',
          nomor: '503 / 002 / WSH-KP / XII / 2026',
          tanggal: '2026-12-05',
          templateId: 'usaha',
          jenisSurat: 'Surat Keterangan Usaha (SKU)',
          pemohon: 'Dina Marlina',
          nik: '1813036501990006',
          perihal: 'Pengajuan Modal Usaha Mikro (KUR)',
          penandatangan: 'H. Ahmad Bustami, S.E.',
          jabatanPenandatangan: 'Peratin',
          fields: {
            nama: 'Dina Marlina',
            nik: '1813036501990006',
            ttl: 'Pesisir Barat, 25 Januari 1999',
            jk: 'Perempuan',
            agama: 'Islam',
            pekerjaan: 'Wiraswasta / UMKM Kuliner',
            alamat: 'Dusun Bumi Agung RT 001, Pekon Way Sindi Hanuan',
            namaUsaha: 'Warung & Olahan Hasil Kebun Bumi Agung',
            bidangUsaha: 'Kuliner & Perdagangan Kecil',
            alamatUsaha: 'Dusun Bumi Agung RT 001, Pekon Way Sindi Hanuan',
            mulaiUsaha: '2022',
            keperluan: 'Pengajuan Modal Usaha Mikro (KUR) Bank BRI'
          }
        },
        {
          id: 'sk-3',
          nomor: '401 / 003 / WSH-KP / XII / 2026',
          tanggal: '2026-12-06',
          templateId: 'sktm',
          jenisSurat: 'Surat Keterangan Tidak Mampu (SKTM)',
          pemohon: 'Bayu Pratama',
          nik: '1813032103030003',
          perihal: 'Persyaratan Beasiswa KIP-Kuliah',
          penandatangan: 'Rendi Saputra, S.Kom.',
          jabatanPenandatangan: 'a.n. Peratin / Juru Tulis',
          fields: {
            nama: 'Bayu Pratama',
            nik: '1813032103030003',
            ttl: 'Liwa, 21 Maret 2003',
            jk: 'Laki-laki',
            agama: 'Islam',
            pekerjaan: 'Mahasiswa / Pelajar',
            alamat: 'Dusun Tardana RT 002, Pekon Way Sindi Hanuan',
            namaOrtu: 'Suparman / Suryani',
            penghasilan: 'Rp 1.200.000 / bulan',
            keperluan: 'Persyaratan Pengajuan Beasiswa KIP-Kuliah'
          }
        }
      ],

      suratMasuk: [
        {
          id: 'sm-1',
          nomorAsal: '140/218/IV.05/KP/2026',
          tanggalSurat: '2026-12-02',
          tanggalTerima: '2026-12-03',
          pengirim: 'Camat Karya Penggawa',
          perihal: 'Undangan Rapat Koordinasi Evaluasi Realisasi Dana Desa Tahap II',
          disposisi: 'Juru Tulis & Kaur Keuangan',
          status: 'Ditindaklanjuti'
        },
        {
          id: 'sm-2',
          nomorAsal: '440/105/PKM-KP/XII/2026',
          tanggalSurat: '2026-12-04',
          tanggalTerima: '2026-12-05',
          pengirim: 'UPTD Puskesmas Karya Penggawa',
          perihal: 'Jadwal Pelayanan Posyandu Balita & Lansia Bulan Desember 2026',
          disposisi: 'Kasi Kesejahteraan & Pelayanan',
          status: 'Diterima'
        }
      ],

      permohonan: [
        {
          id: 'REQ-001',
          tanggal: '2026-12-07',
          templateId: 'sktm',
          jenisSurat: 'Surat Keterangan Tidak Mampu (SKTM)',
          nik: '1813031007750005',
          nama: 'Hendrianto',
          hp: '085277881122',
          pemangku: 'Pemangku III (Dusun Ambulioh)',
          keperluan: 'Pengurusan Keringanan Biaya Pengobatan RSUD M. Thohir',
          status: 'Menunggu'
        },
        {
          id: 'REQ-002',
          tanggal: '2026-12-07',
          templateId: 'domisili',
          jenisSurat: 'Surat Keterangan Domisili',
          nik: '1813035904960008',
          nama: 'Riska Amelia',
          hp: '081366554433',
          pemangku: 'Pemangku I (Dusun Padang Cermin)',
          keperluan: 'Pemberkasan Sertifikasi Pendidik',
          status: 'Menunggu'
        }
      ],

      pembangunan: [
        {
          id: 'pb-1',
          nama: 'Rabat Beton Jalan Usaha Tani Dusun Tardana',
          lokasi: 'Pemangku II (Dusun Tardana)',
          sumberDana: 'Dana Desa (DD)',
          anggaran: 145000000,
          realisasi: 145000000,
          progres: 100,
          status: 'Selesai',
          tahun: '2026'
        },
        {
          id: 'pb-2',
          nama: 'Pembangunan Drainase & Gorong-gorong Lingkungan',
          lokasi: 'Pemangku I (Padang Cermin) & Pemangku III (Ambulioh)',
          sumberDana: 'Dana Desa (DD)',
          anggaran: 98500000,
          realisasi: 74000000,
          progres: 75,
          status: 'Berjalan',
          tahun: '2026'
        },
        {
          id: 'pb-3',
          nama: 'Pengadaan Bibit Perkebunan & Ketahanan Pangan Pekon',
          lokasi: 'Seluruh Pemangku I–V (Padang Cermin s.d. Sesanggai)',
          sumberDana: 'Dana Desa Ketahanan Pangan',
          anggaran: 112000000,
          realisasi: 95200000,
          progres: 85,
          status: 'Berjalan',
          tahun: '2026'
        },
        {
          id: 'pb-4',
          nama: 'Rehabilitasi Balai Posyandu & Perlengkapan Kesehatan',
          lokasi: 'Pemangku IV (Dusun Bumi Agung) & Pemangku V (Dusun Sesanggai)',
          sumberDana: 'Alokasi Dana Pekon (ADP)',
          anggaran: 54000000,
          realisasi: 21600000,
          progres: 40,
          status: 'Berjalan',
          tahun: '2026'
        }
      ],

      apbPekon: [
        { id: 'apb-1', kategori: 'Pendapatan', uraian: 'Dana Desa (DD) Tahun Anggaran 2026', anggaran: 785000000, realisasi: 690000000 },
        { id: 'apb-2', kategori: 'Pendapatan', uraian: 'Alokasi Dana Pekon (ADP)', anggaran: 342000000, realisasi: 310000000 },
        { id: 'apb-3', kategori: 'Pendapatan', uraian: 'Bagi Hasil Pajak & Retribusi Daerah', anggaran: 28500000, realisasi: 25000000 },
        { id: 'apb-4', kategori: 'Pendapatan', uraian: 'Pendapatan Asli Pekon (BUMDes / Aset)', anggaran: 18000000, realisasi: 14500000 },
        { id: 'apb-5', kategori: 'Belanja', uraian: 'Bidang Penyelenggaraan Pemerintahan Pekon', anggaran: 356000000, realisasi: 318000000 },
        { id: 'apb-6', kategori: 'Belanja', uraian: 'Bidang Pelaksanaan Pembangunan Pekon', anggaran: 465000000, realisasi: 378000000 },
        { id: 'apb-7', kategori: 'Belanja', uraian: 'Bidang Pembinaan Kemasyarakatan', anggaran: 98000000, realisasi: 82000000 },
        { id: 'apb-8', kategori: 'Belanja', uraian: 'Bidang Pemberdayaan Masyarakat', anggaran: 146500000, realisasi: 118000000 },
        { id: 'apb-9', kategori: 'Belanja', uraian: 'Bidang Penanggulangan Bencana & BLT', anggaran: 108000000, realisasi: 99000000 }
      ],

      berita: [
        {
          id: 'br-1',
          judul: 'Jadwal Posyandu Balita, Ibu Hamil, dan Lansia Bulan Desember 2026',
          kategori: 'Kesehatan',
          tanggal: '2026-12-10',
          isi: 'Pemerintah Pekon Way Sindi Hanuan bersama Kader Posyandu dan Bidan Desa akan melaksanakan pelayanan Posyandu terpadu di Balai Pekon mulai pukul 08.30 WIB. Warga dimohon membawa buku KIA/KMS.'
        },
        {
          id: 'br-2',
          judul: 'Musyawarah Pekon (Muspekon) Penetapan RKP Pekon Tahun 2027',
          kategori: 'Pemerintahan',
          tanggal: '2026-12-14',
          isi: 'Mengundang seluruh anggota LHP, Kepala Pemangku I–V (Padang Cermin, Tardana, Ambulioh, Bumi Agung, dan Sesanggai), Tokoh Adat, Tokoh Pemuda, dan perwakilan kelompok tani untuk hadir dalam Muspekon penyusunan prioritas pembangunan tahun anggaran mendatang.'
        },
        {
          id: 'br-3',
          judul: 'Pelayanan Surat Keterangan Kini Dapat Diajukan Secara Online',
          kategori: 'Pelayanan',
          tanggal: '2026-12-08',
          isi: 'Untuk mempercepat pelayanan aparatur kepada masyarakat, warga Pekon Way Sindi Hanuan kini dapat mengajukan permohonan Surat Domisili, SKU, SKTM, dan surat pengantar lainnya melalui portal website resmi pekon.'
        }
      ],

      aduan: [
        {
          id: 'ad-1',
          tanggal: '2026-12-05',
          nama: 'Ahmad Fauzi',
          kategori: 'Infrastruktur & Jalan',
          isi: 'Lampu penerangan jalan umum (PJU) di tikungan Pemangku II (Dusun Tardana) dekat mushola padam sejak 3 hari lalu, mohon perbaikan.',
          status: 'Ditindaklanjuti',
          catatan: 'Sudah dijadwalkan pemeriksaan oleh Kaur Umum dan Pemangku II (Dusun Tardana) pada 9 Desember.'
        }
      ]
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        var seed = getDefaultSeed();
        saveState(seed);
        return seed;
      }
      var parsed = JSON.parse(raw);
      var def = getDefaultSeed();
      // Pastikan key baru tetap tersedia bila upgrade struktur
      Object.keys(def).forEach(function (k) {
        if (parsed[k] === undefined) {
          parsed[k] = def[k];
        }
      });

      // Migrasi otomatis nama pemangku jika masih menggunakan daftar lama
      if (parsed.pekon && Array.isArray(parsed.pekon.pemangkuList) &&
          parsed.pekon.pemangkuList.indexOf('Pemangku I (Way Sindi Induk)') > -1) {
        var oldToNewPemangku = {
          'Pemangku I (Way Sindi Induk)': 'Pemangku I (Dusun Padang Cermin)',
          'Pemangku II (Hanuan Jaya)': 'Pemangku II (Dusun Tardana)',
          'Pemangku III (Pantai Harapan)': 'Pemangku III (Dusun Ambulioh)',
          'Pemangku IV (Suka Maju)': 'Pemangku IV (Dusun Bumi Agung)'
        };
        parsed.pekon.pemangkuList = def.pekon.pemangkuList.slice();
        parsed.pekon.jumlahPemangku = 5;

        if (Array.isArray(parsed.penduduk)) {
          parsed.penduduk.forEach(function (w) {
            if (oldToNewPemangku[w.pemangku]) w.pemangku = oldToNewPemangku[w.pemangku];
          });
        }
        if (Array.isArray(parsed.permohonan)) {
          parsed.permohonan.forEach(function (r) {
            if (oldToNewPemangku[r.pemangku]) r.pemangku = oldToNewPemangku[r.pemangku];
          });
        }
        if (Array.isArray(parsed.pembangunan)) {
          parsed.pembangunan.forEach(function (pb) {
            if (oldToNewPemangku[pb.lokasi]) pb.lokasi = oldToNewPemangku[pb.lokasi];
          });
        }
        saveState(parsed);
      }

      return parsed;
    } catch (e) {
      return getDefaultSeed();
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Gagal menyimpan data ke localStorage:', e);
    }
  }

  function resetState() {
    var seed = getDefaultSeed();
    saveState(seed);
    return seed;
  }

  function escapeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatRupiah(num) {
    var n = Number(num) || 0;
    return 'Rp ' + n.toLocaleString('id-ID');
  }

  var BULAN_ID = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  var BULAN_ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

  function formatTanggalID(dateStr) {
    if (!dateStr) return '-';
    var parts = String(dateStr).split('-');
    if (parts.length !== 3) return dateStr;
    var y = parseInt(parts[0], 10);
    var m = parseInt(parts[1], 10) - 1;
    var d = parseInt(parts[2], 10);
    if (isNaN(y) || isNaN(m) || isNaN(d) || !BULAN_ID[m]) return dateStr;
    return d + ' ' + BULAN_ID[m] + ' ' + y;
  }

  function getTodayISO() {
    var now = new Date();
    var y = now.getFullYear();
    var m = String(now.getMonth() + 1).padStart(2, '0');
    var d = String(now.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
  }

  function downloadFile(filename, content, mimeType) {
    var blob = new Blob([content], { type: mimeType });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function exportCSV(filename, headers, rows) {
    var escapeCell = function (val) {
      var s = val === null || val === undefined ? '' : String(val);
      if (/[",\n;]/.test(s)) {
        return '"' + s.replace(/"/g, '""') + '"';
      }
      return s;
    };
    var lines = [headers.map(escapeCell).join(',')];
    rows.forEach(function (row) {
      lines.push(row.map(escapeCell).join(','));
    });
    downloadFile(filename, '\uFEFF' + lines.join('\r\n'), 'text/csv;charset=utf-8;');
  }

  function parseCSVLine(line, delimiter) {
    var res = [];
    var cur = '';
    var inQuotes = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delimiter && !inQuotes) {
        res.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    res.push(cur.trim());
    return res;
  }

  function parseCSV(text) {
    var clean = String(text || '').replace(/^\uFEFF/, '').trim();
    if (!clean) return [];
    var lines = clean.split(/\r?\n/).filter(function (l) { return l.trim() !== ''; });
    if (lines.length < 2) return [];
    var delimiter = lines[0].indexOf(';') > -1 && lines[0].indexOf(',') === -1 ? ';' : ',';
    var headers = parseCSVLine(lines[0], delimiter).map(function (h) { return h.toLowerCase(); });
    var data = [];
    for (var i = 1; i < lines.length; i++) {
      var cols = parseCSVLine(lines[i], delimiter);
      var obj = {};
      headers.forEach(function (h, idx) {
        obj[h] = cols[idx] || '';
      });
      data.push(obj);
    }
    return data;
  }

  /* ========================================================================
     KONEKSI DATABASE GOOGLE SPREADSHEET (APPS SCRIPT WEB APP)
     ======================================================================== */
  function getGSheetUrl() {
    try {
      var saved = localStorage.getItem(GSHEET_CONFIG_KEY);
      if (saved) return saved.trim();
    } catch (e) {}
    return DEFAULT_GSHEET_URL;
  }

  function setGSheetUrl(url) {
    try {
      var clean = String(url || '').trim();
      if (!clean) {
        localStorage.removeItem(GSHEET_CONFIG_KEY);
      } else {
        localStorage.setItem(GSHEET_CONFIG_KEY, clean);
      }
      return clean;
    } catch (e) {
      return '';
    }
  }

  function pingGSheet(customUrl) {
    var url = String(customUrl || getGSheetUrl() || '').trim();
    if (!url) return Promise.reject(new Error('URL Google Apps Script belum diisi.'));
    var sep = url.indexOf('?') > -1 ? '&' : '?';
    return fetch(url + sep + 'action=ping&_t=' + Date.now())
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      });
  }

  function pullFromGSheet() {
    var url = getGSheetUrl();
    if (!url) return Promise.resolve({ skipped: true });
    var sep = url.indexOf('?') > -1 ? '&' : '?';
    return fetch(url + sep + 'action=getAll&_t=' + Date.now())
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (json) {
        if (!json || !json.ok || !json.data) {
          throw new Error((json && json.error) || 'Respons spreadsheet tidak valid');
        }
        return json;
      });
  }

  function postGSheet(payload) {
    var url = getGSheetUrl();
    if (!url) return Promise.resolve({ skipped: true });
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    });
  }

  function pushStateToGSheet(state) {
    return postGSheet({ action: 'syncAll', state: state });
  }

  function appendRecordToGSheet(action, record) {
    return postGSheet({ action: action, record: record });
  }

  global.PekonData = {
    DEFAULT_LOGO_SVG: DEFAULT_LOGO_SVG,
    BULAN_ID: BULAN_ID,
    BULAN_ROMAWI: BULAN_ROMAWI,
    loadState: loadState,
    saveState: saveState,
    resetState: resetState,
    escapeHTML: escapeHTML,
    formatRupiah: formatRupiah,
    formatTanggalID: formatTanggalID,
    getTodayISO: getTodayISO,
    downloadFile: downloadFile,
    exportCSV: exportCSV,
    parseCSV: parseCSV,
    getGSheetUrl: getGSheetUrl,
    setGSheetUrl: setGSheetUrl,
    pingGSheet: pingGSheet,
    pullFromGSheet: pullFromGSheet,
    pushStateToGSheet: pushStateToGSheet,
    appendRecordToGSheet: appendRecordToGSheet
  };
})(window);
