/* ==========================================================================
   Mesin Template Surat Resmi Pemerintahan Pekon
   Tata Naskah Dinas Pemerintah Pekon Way Sindi Hanuan
   ========================================================================== */

(function (global) {
  'use strict';

  var D = global.PekonData;

  var LETTER_TEMPLATES = [
    {
      id: 'domisili',
      name: 'Surat Keterangan Domisili',
      shortName: 'SK Domisili',
      code: '470',
      judul: 'SURAT KETERANGAN DOMISILI',
      usesResident: true,
      fields: [
        { key: 'nama', label: 'Nama Lengkap', type: 'text', required: true },
        { key: 'nik', label: 'NIK', type: 'text', required: true },
        { key: 'ttl', label: 'Tempat, Tanggal Lahir', type: 'text', placeholder: 'Krui, 15 Mei 1988' },
        { key: 'jk', label: 'Jenis Kelamin', type: 'select', options: ['Laki-laki', 'Perempuan'] },
        { key: 'agama', label: 'Agama', type: 'select', options: ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu'] },
        { key: 'statusKawin', label: 'Status Perkawinan', type: 'select', options: ['Belum Kawin', 'Kawin', 'Cerai Hidup', 'Cerai Mati'] },
        { key: 'pekerjaan', label: 'Pekerjaan', type: 'text' },
        { key: 'alamat', label: 'Alamat Lengkap', type: 'textarea', full: true },
        { key: 'lamaTinggal', label: 'Berdomisili Sejak', type: 'text', placeholder: 'Sejak Tahun 2018 / Sejak Lahir' },
        { key: 'keperluan', label: 'Keperluan Surat', type: 'text', placeholder: 'Pengurusan Administrasi Bank / Melamar Pekerjaan', full: true }
      ],
      renderBody: function (f, pekon) {
        var e = D.escapeHTML;
        return (
          '<p class="surat-indent">Yang bertanda tangan di bawah ini, Peratin ' + e(pekon.namaPekon.replace(/^Pekon\s+/i, '')) +
          ', ' + e(pekon.kecamatan) + ', ' + e(pekon.kabupaten) + ', dengan ini menerangkan dengan sebenarnya bahwa:</p>' +
          renderDataTable([
            ['Nama Lengkap', f.nama],
            ['NIK', f.nik],
            ['Tempat, Tanggal Lahir', f.ttl],
            ['Jenis Kelamin', f.jk],
            ['Agama', f.agama],
            ['Status Perkawinan', f.statusKawin],
            ['Pekerjaan', f.pekerjaan],
            ['Alamat Domisili', f.alamat]
          ]) +
          '<p class="surat-indent">Berdasarkan data kependudukan dan pengamatan kami di lapangan, nama tersebut di atas benar merupakan penduduk yang berdomisili tetap pada alamat tersebut di wilayah ' +
          e(pekon.namaPekon) + ' (' + e(f.lamaTinggal || 'tercatat aktif') + ') serta berkelakuan baik dalam kehidupan bermasyarakat.</p>' +
          '<p class="surat-indent">Surat Keterangan Domisili ini diberikan kepada yang bersangkutan untuk keperluan: <strong>' +
          e(f.keperluan || 'Administrasi sebagaimana mestinya') + '</strong>.</p>' +
          '<p class="surat-indent">Demikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.</p>'
        );
      }
    },

    {
      id: 'usaha',
      name: 'Surat Keterangan Usaha (SKU)',
      shortName: 'SKU / Izin Mikro',
      code: '503',
      judul: 'SURAT KETERANGAN USAHA',
      usesResident: true,
      fields: [
        { key: 'nama', label: 'Nama Pemilik Usaha', type: 'text', required: true },
        { key: 'nik', label: 'NIK', type: 'text', required: true },
        { key: 'ttl', label: 'Tempat, Tanggal Lahir', type: 'text' },
        { key: 'jk', label: 'Jenis Kelamin', type: 'select', options: ['Laki-laki', 'Perempuan'] },
        { key: 'agama', label: 'Agama', type: 'select', options: ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu'] },
        { key: 'pekerjaan', label: 'Pekerjaan', type: 'text' },
        { key: 'alamat', label: 'Alamat Pemilik', type: 'textarea', full: true },
        { key: 'namaUsaha', label: 'Nama / Jenis Usaha', type: 'text', placeholder: 'Warung Sembako / Kebun Kopi & Lada', required: true },
        { key: 'bidangUsaha', label: 'Bidang Usaha', type: 'text', placeholder: 'Perdagangan / Pertanian / Jasa' },
        { key: 'mulaiUsaha', label: 'Berdiri Sejak Tahun', type: 'text', placeholder: '2021' },
        { key: 'alamatUsaha', label: 'Lokasi / Alamat Usaha', type: 'textarea', full: true },
        { key: 'keperluan', label: 'Keperluan Surat', type: 'text', placeholder: 'Pengajuan Kredit Usaha Rakyat (KUR)', full: true }
      ],
      renderBody: function (f, pekon) {
        var e = D.escapeHTML;
        return (
          '<p class="surat-indent">Yang bertanda tangan di bawah ini, Peratin ' + e(pekon.namaPekon.replace(/^Pekon\s+/i, '')) +
          ', ' + e(pekon.kecamatan) + ', ' + e(pekon.kabupaten) + ', menerangkan bahwa:</p>' +
          renderDataTable([
            ['Nama Lengkap', f.nama],
            ['NIK', f.nik],
            ['Tempat, Tanggal Lahir', f.ttl],
            ['Jenis Kelamin', f.jk],
            ['Agama', f.agama],
            ['Pekerjaan', f.pekerjaan],
            ['Alamat Tempat Tinggal', f.alamat]
          ]) +
          '<p class="surat-indent">Menurut keterangan dan pengecekan aparatur pekon, yang bersangkutan benar memiliki dan menjalankan kegiatan usaha di wilayah ' +
          e(pekon.namaPekon) + ' dengan rincian sebagai berikut:</p>' +
          renderDataTable([
            ['Nama / Jenis Usaha', f.namaUsaha],
            ['Bidang Usaha', f.bidangUsaha],
            ['Berdiri Sejak', f.mulaiUsaha],
            ['Lokasi Usaha', f.alamatUsaha || f.alamat]
          ]) +
          '<p class="surat-indent">Surat Keterangan Usaha ini diterbitkan untuk keperluan: <strong>' +
          e(f.keperluan || 'Kelengkapan administrasi usaha') + '</strong>. Demikian agar pihak yang berkepentingan maklum adanya.</p>'
        );
      }
    },

    {
      id: 'sktm',
      name: 'Surat Keterangan Tidak Mampu (SKTM)',
      shortName: 'SKTM',
      code: '401',
      judul: 'SURAT KETERANGAN TIDAK MAMPU',
      usesResident: true,
      fields: [
        { key: 'nama', label: 'Nama Lengkap', type: 'text', required: true },
        { key: 'nik', label: 'NIK', type: 'text', required: true },
        { key: 'ttl', label: 'Tempat, Tanggal Lahir', type: 'text' },
        { key: 'jk', label: 'Jenis Kelamin', type: 'select', options: ['Laki-laki', 'Perempuan'] },
        { key: 'agama', label: 'Agama', type: 'select', options: ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu'] },
        { key: 'pekerjaan', label: 'Pekerjaan', type: 'text' },
        { key: 'alamat', label: 'Alamat Lengkap', type: 'textarea', full: true },
        { key: 'namaOrtu', label: 'Nama Kepala Keluarga / Orang Tua', type: 'text', placeholder: 'Opsional untuk pelajar/mahasiswa' },
        { key: 'penghasilan', label: 'Perkiraan Penghasilan / Bulan', type: 'text', placeholder: 'Rp 1.000.000 / bulan' },
        { key: 'keperluan', label: 'Keperluan SKTM', type: 'text', placeholder: 'Pengajuan Beasiswa / Keringanan Biaya RS / KIP', full: true }
      ],
      renderBody: function (f, pekon) {
        var e = D.escapeHTML;
        return (
          '<p class="surat-indent">Yang bertanda tangan di bawah ini, Peratin ' + e(pekon.namaPekon.replace(/^Pekon\s+/i, '')) +
          ', ' + e(pekon.kecamatan) + ', ' + e(pekon.kabupaten) + ', dengan ini menerangkan bahwa:</p>' +
          renderDataTable([
            ['Nama Lengkap', f.nama],
            ['NIK', f.nik],
            ['Tempat, Tanggal Lahir', f.ttl],
            ['Jenis Kelamin', f.jk],
            ['Agama', f.agama],
            ['Pekerjaan', f.pekerjaan],
            ['Nama Orang Tua / KK', f.namaOrtu || '-'],
            ['Penghasilan Rata-rata', f.penghasilan || 'Tidak tetap'],
            ['Alamat', f.alamat]
          ]) +
          '<p class="surat-indent">Berdasarkan data sosial ekonomi yang tercatat pada Pemerintah ' + e(pekon.namaPekon) +
          ', nama tersebut di atas benar tergolong keluarga kurang mampu / berpenghasilan rendah.</p>' +
          '<p class="surat-indent">Surat keterangan ini diberikan guna keperluan: <strong>' +
          e(f.keperluan || 'Permohonan bantuan / keringanan biaya') + '</strong>.</p>' +
          '<p class="surat-indent">Demikian Surat Keterangan Tidak Mampu ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.</p>'
        );
      }
    },

    {
      id: 'pengantar_ktp_kk',
      name: 'Surat Pengantar Kependudukan (KTP / KK / Pindah)',
      shortName: 'Pengantar KTP/KK',
      code: '471',
      judul: 'SURAT PENGANTAR ADMINISTRASI KEPENDUDUKAN',
      usesResident: true,
      fields: [
        { key: 'nama', label: 'Nama Lengkap', type: 'text', required: true },
        { key: 'nik', label: 'NIK', type: 'text', required: true },
        { key: 'noKk', label: 'Nomor KK', type: 'text' },
        { key: 'ttl', label: 'Tempat, Tanggal Lahir', type: 'text' },
        { key: 'jk', label: 'Jenis Kelamin', type: 'select', options: ['Laki-laki', 'Perempuan'] },
        { key: 'agama', label: 'Agama', type: 'select', options: ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu'] },
        { key: 'statusKawin', label: 'Status Perkawinan', type: 'select', options: ['Belum Kawin', 'Kawin', 'Cerai Hidup', 'Cerai Mati'] },
        { key: 'pekerjaan', label: 'Pekerjaan', type: 'text' },
        { key: 'alamat', label: 'Alamat Lengkap', type: 'textarea', full: true },
        { key: 'jenisPermohonan', label: 'Jenis Pengurusan', type: 'select', options: ['Perekaman / Pencetakan KTP-el', 'Pembuatan / Pembaruan Kartu Keluarga (KK)', 'Surat Keterangan Pindah Datang / Keluar (SKPWNI)', 'Perubahan Elemen Data Kependudukan'] },
        { key: 'keperluan', label: 'Tujuan / Instansi Penerima', type: 'text', placeholder: 'Dinas Kependudukan dan Catatan Sipil Kab. Pesisir Barat', full: true }
      ],
      renderBody: function (f, pekon) {
        var e = D.escapeHTML;
        return (
          '<p class="surat-indent">Yang bertanda tangan di bawah ini, Peratin ' + e(pekon.namaPekon.replace(/^Pekon\s+/i, '')) +
          ', ' + e(pekon.kecamatan) + ', ' + e(pekon.kabupaten) + ', memberikan pengantar kepada:</p>' +
          renderDataTable([
            ['Nama Lengkap', f.nama],
            ['NIK', f.nik],
            ['Nomor KK', f.noKk || '-'],
            ['Tempat, Tanggal Lahir', f.ttl],
            ['Jenis Kelamin', f.jk],
            ['Agama', f.agama],
            ['Status Perkawinan', f.statusKawin],
            ['Pekerjaan', f.pekerjaan],
            ['Alamat', f.alamat]
          ]) +
          '<p class="surat-indent">Yang bersangkutan benar warga ' + e(pekon.namaPekon) +
          ' dan bermaksud mengurus administrasi kependudukan berupa: <strong>' +
          e(f.jenisPermohonan || 'Pembuatan / Pembaruan Dokumen Kependudukan') + '</strong> di ' +
          e(f.keperluan || 'Kecamatan Karya Penggawa / Disdukcapil Kabupaten Pesisir Barat') + '.</p>' +
          '<p class="surat-indent">Demikian surat pengantar ini dibuat untuk mendapat pelayanan dan penyelesaian sebagaimana mestinya.</p>'
        );
      }
    },

    {
      id: 'pengantar_skck',
      name: 'Surat Pengantar Catatan Kepolisian (SKCK)',
      shortName: 'Pengantar SKCK',
      code: '300',
      judul: 'SURAT PENGANTAR PEMBUATAN SKCK',
      usesResident: true,
      fields: [
        { key: 'nama', label: 'Nama Lengkap', type: 'text', required: true },
        { key: 'nik', label: 'NIK', type: 'text', required: true },
        { key: 'ttl', label: 'Tempat, Tanggal Lahir', type: 'text' },
        { key: 'jk', label: 'Jenis Kelamin', type: 'select', options: ['Laki-laki', 'Perempuan'] },
        { key: 'agama', label: 'Agama', type: 'select', options: ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu'] },
        { key: 'statusKawin', label: 'Status Perkawinan', type: 'select', options: ['Belum Kawin', 'Kawin', 'Cerai Hidup', 'Cerai Mati'] },
        { key: 'pekerjaan', label: 'Pekerjaan', type: 'text' },
        { key: 'alamat', label: 'Alamat Lengkap', type: 'textarea', full: true },
        { key: 'keperluan', label: 'Keperluan SKCK', type: 'text', placeholder: 'Melamar Pekerjaan / Pendaftaran CPNS / PPPK', full: true }
      ],
      renderBody: function (f, pekon) {
        var e = D.escapeHTML;
        return (
          '<p class="surat-indent">Yang bertanda tangan di bawah ini, Peratin ' + e(pekon.namaPekon.replace(/^Pekon\s+/i, '')) +
          ', ' + e(pekon.kecamatan) + ', ' + e(pekon.kabupaten) + ', menerangkan dengan sebenarnya bahwa:</p>' +
          renderDataTable([
            ['Nama Lengkap', f.nama],
            ['NIK', f.nik],
            ['Tempat, Tanggal Lahir', f.ttl],
            ['Jenis Kelamin', f.jk],
            ['Agama', f.agama],
            ['Status Perkawinan', f.statusKawin],
            ['Pekerjaan', f.pekerjaan],
            ['Alamat', f.alamat]
          ]) +
          '<p class="surat-indent">Berdasarkan catatan yang ada pada kami serta sepengetahuan Kepala Pemangku setempat, nama tersebut di atas selama tinggal di ' +
          e(pekon.namaPekon) + ' berkelakuan baik, tidak pernah tersangkut tindak pidana maupun penyalahgunaan narkotika.</p>' +
          '<p class="surat-indent">Surat pengantar ini diberikan sebagai syarat pengurusan Surat Keterangan Catatan Kepolisian (SKCK) di Polsek / Polres Pesisir Barat untuk keperluan: <strong>' +
          e(f.keperluan || 'Melamar Pekerjaan') + '</strong>.</p>'
        );
      }
    },

    {
      id: 'kelahiran',
      name: 'Surat Keterangan Kelahiran',
      shortName: 'Ket. Kelahiran',
      code: '474.1',
      judul: 'SURAT KETERANGAN KELAHIRAN',
      usesResident: true,
      fields: [
        { key: 'namaBayi', label: 'Nama Lengkap Anak / Bayi', type: 'text', required: true },
        { key: 'jkBayi', label: 'Jenis Kelamin Anak', type: 'select', options: ['Laki-laki', 'Perempuan'] },
        { key: 'hariLahir', label: 'Hari & Tanggal Lahir', type: 'text', placeholder: 'Senin, 1 Desember 2026' },
        { key: 'pukulLahir', label: 'Pukul / Jam Lahir', type: 'text', placeholder: '09.15 WIB' },
        { key: 'tempatLahirBayi', label: 'Tempat Kelahiran', type: 'text', placeholder: 'Puskesmas Karya Penggawa / Rumah Bersalin' },
        { key: 'anakKe', label: 'Anak Ke-', type: 'text', placeholder: '1 (Pertama)' },
        { key: 'namaAyah', label: 'Nama Ayah Kandung', type: 'text', required: true },
        { key: 'namaIbu', label: 'Nama Ibu Kandung', type: 'text', required: true },
        { key: 'nik', label: 'NIK Pelapor / Orang Tua', type: 'text' },
        { key: 'alamat', label: 'Alamat Orang Tua', type: 'textarea', full: true },
        { key: 'keperluan', label: 'Keperluan', type: 'text', placeholder: 'Pengurusan Akta Kelahiran & Pembaruan KK', full: true }
      ],
      renderBody: function (f, pekon) {
        var e = D.escapeHTML;
        return (
          '<p class="surat-indent">Yang bertanda tangan di bawah ini, Peratin ' + e(pekon.namaPekon.replace(/^Pekon\s+/i, '')) +
          ', ' + e(pekon.kecamatan) + ', ' + e(pekon.kabupaten) + ', menerangkan dengan sebenarnya bahwa telah lahir seorang anak:</p>' +
          renderDataTable([
            ['Nama Anak', f.namaBayi],
            ['Jenis Kelamin', f.jkBayi],
            ['Hari / Tanggal Lahir', f.hariLahir],
            ['Pukul', f.pukulLahir || '-'],
            ['Tempat Kelahiran', f.tempatLahirBayi],
            ['Anak Ke-', f.anakKe || '-']
          ]) +
          '<p class="surat-indent">Adalah benar anak kandung dari pasangan suami istri:</p>' +
          renderDataTable([
            ['Nama Ayah', f.namaAyah],
            ['Nama Ibu', f.namaIbu],
            ['NIK Pelapor', f.nik || '-'],
            ['Alamat', f.alamat]
          ]) +
          '<p class="surat-indent">Surat keterangan ini dibuat atas dasar laporan orang tua / keluarga untuk keperluan: <strong>' +
          e(f.keperluan || 'Pembuatan Akta Kelahiran di Disdukcapil') + '</strong>.</p>'
        );
      }
    },

    {
      id: 'kematian',
      name: 'Surat Keterangan Kematian',
      shortName: 'Ket. Kematian',
      code: '474.3',
      judul: 'SURAT KETERANGAN KEMATIAN',
      usesResident: true,
      fields: [
        { key: 'nama', label: 'Nama Almarhum / Almarhumah', type: 'text', required: true },
        { key: 'nik', label: 'NIK Almarhum / Almarhumah', type: 'text' },
        { key: 'ttl', label: 'Tempat, Tanggal Lahir', type: 'text' },
        { key: 'jk', label: 'Jenis Kelamin', type: 'select', options: ['Laki-laki', 'Perempuan'] },
        { key: 'agama', label: 'Agama', type: 'select', options: ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu'] },
        { key: 'alamat', label: 'Alamat Terakhir', type: 'textarea', full: true },
        { key: 'hariMeninggal', label: 'Hari & Tanggal Meninggal', type: 'text', placeholder: 'Sabtu, 5 Desember 2026' },
        { key: 'tempatMeninggal', label: 'Tempat Meninggal', type: 'text', placeholder: 'Kediaman / RSUD M. Thohir' },
        { key: 'sebabMeninggal', label: 'Penyebab Meninggal', type: 'text', placeholder: 'Sakit / Usia Lanjut' },
        { key: 'pelapor', label: 'Nama Pelapor & Hubungan', type: 'text', placeholder: 'Ahmad (Anak Kandung)', full: true }
      ],
      renderBody: function (f, pekon) {
        var e = D.escapeHTML;
        return (
          '<p class="surat-indent">Yang bertanda tangan di bawah ini, Peratin ' + e(pekon.namaPekon.replace(/^Pekon\s+/i, '')) +
          ', ' + e(pekon.kecamatan) + ', ' + e(pekon.kabupaten) + ', menerangkan dengan sebenarnya bahwa warga kami:</p>' +
          renderDataTable([
            ['Nama Lengkap', f.nama],
            ['NIK', f.nik || '-'],
            ['Tempat, Tanggal Lahir', f.ttl],
            ['Jenis Kelamin', f.jk],
            ['Agama', f.agama],
            ['Alamat Terakhir', f.alamat]
          ]) +
          '<p class="surat-indent">Telah meninggal dunia pada:</p>' +
          renderDataTable([
            ['Hari / Tanggal', f.hariMeninggal],
            ['Tempat Meninggal', f.tempatMeninggal],
            ['Penyebab', f.sebabMeninggal || 'Sakit'],
            ['Pelapor', f.pelapor || '-']
          ]) +
          '<p class="surat-indent">Demikian Surat Keterangan Kematian ini dibuat dengan sebenarnya untuk dipergunakan dalam pengurusan Akta Kematian, administrasi ahli waris, atau keperluan lainnya sebagaimana mestinya.</p>'
        );
      }
    },

    {
      id: 'belum_nikah',
      name: 'Surat Keterangan Belum Menikah',
      shortName: 'Ket. Belum Nikah',
      code: '474.2',
      judul: 'SURAT KETERANGAN BELUM PERNAH MENIKAH',
      usesResident: true,
      fields: [
        { key: 'nama', label: 'Nama Lengkap', type: 'text', required: true },
        { key: 'nik', label: 'NIK', type: 'text', required: true },
        { key: 'ttl', label: 'Tempat, Tanggal Lahir', type: 'text' },
        { key: 'jk', label: 'Jenis Kelamin', type: 'select', options: ['Laki-laki', 'Perempuan'] },
        { key: 'agama', label: 'Agama', type: 'select', options: ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu'] },
        { key: 'pekerjaan', label: 'Pekerjaan', type: 'text' },
        { key: 'alamat', label: 'Alamat Lengkap', type: 'textarea', full: true },
        { key: 'keperluan', label: 'Keperluan Surat', type: 'text', placeholder: 'Persyaratan Nikah KUA / Melamar Pekerjaan', full: true }
      ],
      renderBody: function (f, pekon) {
        var e = D.escapeHTML;
        return (
          '<p class="surat-indent">Yang bertanda tangan di bawah ini, Peratin ' + e(pekon.namaPekon.replace(/^Pekon\s+/i, '')) +
          ', ' + e(pekon.kecamatan) + ', ' + e(pekon.kabupaten) + ', menerangkan dengan sebenarnya bahwa:</p>' +
          renderDataTable([
            ['Nama Lengkap', f.nama],
            ['NIK', f.nik],
            ['Tempat, Tanggal Lahir', f.ttl],
            ['Jenis Kelamin', f.jk],
            ['Agama', f.agama],
            ['Pekerjaan', f.pekerjaan],
            ['Alamat', f.alamat]
          ]) +
          '<p class="surat-indent">Berdasarkan data kependudukan dan pengamatan kami di lingkungan setempat, yang bersangkutan hingga saat surat ini diterbitkan benar berstatus <strong>BELUM PERNAH MENIKAH</strong>.</p>' +
          '<p class="surat-indent">Surat keterangan ini dibuat untuk keperluan: <strong>' +
          e(f.keperluan || 'Administrasi Pernikahan / KUA') + '</strong>. Apabila di kemudian hari ternyata pernyataan ini tidak benar, yang bersangkutan bersedia bertanggung jawab sesuai hukum yang berlaku.</p>'
        );
      }
    },

    {
      id: 'undangan_rapat',
      name: 'Surat Undangan Rapat / Musyawarah Pekon',
      shortName: 'Undangan Muspekon',
      code: '005',
      judul: 'UNDANGAN RAPAT / MUSYAWARAH PEKON',
      isOfficialMemo: true,
      usesResident: false,
      fields: [
        { key: 'lampiran', label: 'Lampiran', type: 'text', placeholder: '-' },
        { key: 'perihal', label: 'Perihal Undangan', type: 'text', placeholder: 'Undangan Musyawarah Pekon (Muspekon)', required: true, full: true },
        { key: 'kepada', label: 'Kepada Yth.', type: 'textarea', placeholder: 'Ketua & Anggota LHP, Kepala Pemangku I–V, Tokoh Masyarakat', full: true },
        { key: 'hariTanggalAcara', label: 'Hari & Tanggal Acara', type: 'text', placeholder: 'Senin, 14 Desember 2026', required: true },
        { key: 'waktuAcara', label: 'Waktu / Pukul', type: 'text', placeholder: '09.00 WIB s.d. Selesai' },
        { key: 'tempatAcara', label: 'Tempat Pelaksanaan', type: 'text', placeholder: 'Balai Pekon Way Sindi Hanuan', full: true },
        { key: 'agendaAcara', label: 'Agenda Pembahasan', type: 'textarea', placeholder: '1. Pembahasan RKP Pekon Tahun 2027\n2. Penetapan Prioritas Ketahanan Pangan', full: true }
      ],
      renderBody: function (f, pekon) {
        var e = D.escapeHTML;
        return (
          '<table style="width:100%; border-collapse:collapse; margin-bottom:16px; font-size:11.5pt;">' +
            '<tr>' +
              '<td style="width:55%; vertical-align:top;">' +
                '<table style="border-collapse:collapse; font-size:11.5pt;">' +
                  '<tr><td style="width:85px;">Nomor</td><td style="width:14px;">:</td><td>' + e(f.__nomorSurat || '-') + '</td></tr>' +
                  '<tr><td>Lampiran</td><td>:</td><td>' + e(f.lampiran || '-') + '</td></tr>' +
                  '<tr><td>Perihal</td><td>:</td><td><strong>' + e(f.perihal || 'Undangan Rapat') + '</strong></td></tr>' +
                '</table>' +
              '</td>' +
              '<td style="width:45%; vertical-align:top;">' +
                'Kepada Yth.<br/><strong>' + e(f.kepada || 'Bapak/Ibu/Saudara/i Undangan').replace(/\n/g, '<br/>') + '</strong><br/>di -<br/>&nbsp;&nbsp;&nbsp;&nbsp;Tempat' +
              '</td>' +
            '</tr>' +
          '</table>' +
          '<p>Dengan hormat,</p>' +
          '<p class="surat-indent">Sehubungan dengan penyelenggaraan pemerintahan dan perencanaan pembangunan di ' +
          e(pekon.namaPekon) + ', dengan ini kami mengundang Bapak/Ibu/Saudara/i untuk dapat menghadiri rapat/musyawarah yang akan dilaksanakan pada:</p>' +
          renderDataTable([
            ['Hari / Tanggal', f.hariTanggalAcara],
            ['Waktu', f.waktuAcara || '09.00 WIB s.d. Selesai'],
            ['Tempat', f.tempatAcara || 'Balai ' + pekon.namaPekon],
            ['Agenda', (f.agendaAcara || '').replace(/\n/g, '<br/>')]
          ]) +
          '<p class="surat-indent">Mengingat pentingnya agenda tersebut bagi kemajuan ' + e(pekon.namaPekon) +
          ', kehadiran Bapak/Ibu/Saudara/i tepat pada waktunya sangat kami harapkan. Atas perhatian dan kerja samanya diucapkan terima kasih.</p>'
        );
      }
    },

    {
      id: 'surat_tugas',
      name: 'Surat Perintah Tugas (SPT) Aparatur Pekon',
      shortName: 'Surat Tugas Aparatur',
      code: '094',
      judul: 'SURAT PERINTAH TUGAS',
      usesResident: false,
      fields: [
        { key: 'dasar', label: 'Dasar Penugasan', type: 'textarea', placeholder: 'Surat Undangan Camat Karya Penggawa Nomor ... tanggal ...', full: true },
        { key: 'namaPetugas', label: 'Nama Aparatur yang Ditugaskan', type: 'text', placeholder: 'Rendi Saputra, S.Kom.', required: true },
        { key: 'jabatanPetugas', label: 'Jabatan', type: 'text', placeholder: 'Juru Tulis (Sekretaris Pekon)' },
        { key: 'keperluan', label: 'Maksud / Tugas yang Dilaksanakan', type: 'textarea', placeholder: 'Menghadiri Rapat Koordinasi Evaluasi Dana Desa di Kantor Kecamatan Karya Penggawa', full: true },
        { key: 'hariTanggalAcara', label: 'Tanggal Pelaksanaan', type: 'text', placeholder: 'Selasa, 15 Desember 2026' },
        { key: 'tempatAcara', label: 'Lokasi Tujuan', type: 'text', placeholder: 'Aula Kantor Camat Karya Penggawa' }
      ],
      renderBody: function (f, pekon) {
        var e = D.escapeHTML;
        return (
          '<p class="surat-indent">Yang bertanda tangan di bawah ini, Peratin ' + e(pekon.namaPekon.replace(/^Pekon\s+/i, '')) +
          ', ' + e(pekon.kecamatan) + ', ' + e(pekon.kabupaten) + ':</p>' +
          '<p style="margin-bottom:6px;"><strong>Dasar :</strong> ' + e(f.dasar || 'Kepentingan dinas Pemerintah ' + pekon.namaPekon) + '</p>' +
          '<p style="text-align:center; font-weight:700; margin:12px 0;">MENUGASKAN KEPADA:</p>' +
          renderDataTable([
            ['Nama', f.namaPetugas],
            ['Jabatan', f.jabatanPetugas],
            ['Unit Kerja', 'Pemerintah ' + pekon.namaPekon]
          ]) +
          '<p style="margin-bottom:6px;"><strong>Untuk :</strong></p>' +
          renderDataTable([
            ['Melaksanakan Tugas', f.keperluan],
            ['Hari / Tanggal', f.hariTanggalAcara],
            ['Tempat Tujuan', f.tempatAcara]
          ]) +
          '<p class="surat-indent">Demikian Surat Perintah Tugas ini diberikan untuk dilaksanakan dengan penuh tanggung jawab serta melaporkan hasilnya setelah selesai menjalankan tugas.</p>'
        );
      }
    },

    {
      id: 'umum',
      name: 'Surat Keterangan Umum (Bebas Isi)',
      shortName: 'Surat Custom',
      code: '470',
      judul: 'SURAT KETERANGAN',
      usesResident: true,
      fields: [
        { key: 'judulCustom', label: 'Judul Surat', type: 'text', placeholder: 'SURAT KETERANGAN AHLI WARIS / BEDA NAMA / DLL', full: true },
        { key: 'nama', label: 'Nama Lengkap', type: 'text', required: true },
        { key: 'nik', label: 'NIK', type: 'text' },
        { key: 'ttl', label: 'Tempat, Tanggal Lahir', type: 'text' },
        { key: 'jk', label: 'Jenis Kelamin', type: 'select', options: ['Laki-laki', 'Perempuan'] },
        { key: 'pekerjaan', label: 'Pekerjaan', type: 'text' },
        { key: 'alamat', label: 'Alamat Lengkap', type: 'textarea', full: true },
        { key: 'isiBebas', label: 'Isi Keterangan Lengkap', type: 'textarea', placeholder: 'Tuliskan isi keterangan sesuai kebutuhan...', full: true, required: true },
        { key: 'keperluan', label: 'Keperluan Surat', type: 'text', placeholder: 'Administrasi sebagaimana mestinya', full: true }
      ],
      renderBody: function (f, pekon) {
        var e = D.escapeHTML;
        return (
          '<p class="surat-indent">Yang bertanda tangan di bawah ini, Peratin ' + e(pekon.namaPekon.replace(/^Pekon\s+/i, '')) +
          ', ' + e(pekon.kecamatan) + ', ' + e(pekon.kabupaten) + ', menerangkan dengan sebenarnya bahwa:</p>' +
          renderDataTable([
            ['Nama Lengkap', f.nama],
            ['NIK', f.nik || '-'],
            ['Tempat, Tanggal Lahir', f.ttl || '-'],
            ['Jenis Kelamin', f.jk || '-'],
            ['Pekerjaan', f.pekerjaan || '-'],
            ['Alamat', f.alamat || '-']
          ]) +
          '<p class="surat-indent">' + e(f.isiBebas || '').replace(/\n/g, '</p><p class="surat-indent">') + '</p>' +
          '<p class="surat-indent">Surat keterangan ini diberikan untuk keperluan: <strong>' +
          e(f.keperluan || 'Dipergunakan sebagaimana mestinya') + '</strong>.</p>'
        );
      }
    }
  ];

  function renderDataTable(rows) {
    var e = D.escapeHTML;
    var html = '<table class="surat-table-data">';
    rows.forEach(function (pair) {
      html +=
        '<tr>' +
          '<td>' + e(pair[0]) + '</td>' +
          '<td>:</td>' +
          '<td>' + (pair[0] === 'Agenda' ? (pair[1] || '-') : e(pair[1] || '-')) + '</td>' +
        '</tr>';
    });
    html += '</table>';
    return html;
  }

  function getTemplateById(id) {
    for (var i = 0; i < LETTER_TEMPLATES.length; i++) {
      if (LETTER_TEMPLATES[i].id === id) return LETTER_TEMPLATES[i];
    }
    return LETTER_TEMPLATES[0];
  }

  function generateLetterNumber(kodeKlasifikasi, state, dateStr) {
    var d = dateStr ? new Date(dateStr + 'T00:00:00') : new Date();
    if (isNaN(d.getTime())) d = new Date();
    var monthIdx = d.getMonth();
    var year = d.getFullYear();
    var romawi = D.BULAN_ROMAWI[monthIdx] || 'XII';
    var count = (state.suratKeluar ? state.suratKeluar.length : 0) + 1;
    var urut = String(count).padStart(3, '0');
    var kodePekon = (state.pekon && state.pekon.kodeSurat) ? state.pekon.kodeSurat : 'WSH-KP';
    return (kodeKlasifikasi || '470') + ' / ' + urut + ' / ' + kodePekon + ' / ' + romawi + ' / ' + year;
  }

  function renderKopSurat(pekon) {
    var e = D.escapeHTML;
    var logoHtml = pekon.logoBase64
      ? '<img src="' + pekon.logoBase64 + '" alt="Logo Pekon" style="max-width:68px;max-height:76px;width:auto;height:auto;object-fit:contain;" />'
      : D.DEFAULT_LOGO_SVG;

    return (
      '<div class="kop-surat">' +
        '<div class="kop-logo">' + logoHtml + '</div>' +
        '<div class="kop-text">' +
          '<div class="kop-line-1">PEMERINTAH ' + e(pekon.kabupaten) + '</div>' +
          '<div class="kop-line-2">' + e(pekon.kecamatan) + '</div>' +
          '<div class="kop-line-3">' + e(pekon.namaPekon) + '</div>' +
          '<div class="kop-address">' + e(pekon.alamatKantor) + ' | Email: ' + e(pekon.email) + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderSignature(pekon, signer, dateStr) {
    var e = D.escapeHTML;
    var namaPekonSingkat = pekon.namaPekon.replace(/^Pekon\s+/i, '');
    var tglID = D.formatTanggalID(dateStr || D.getTodayISO());
    var jabatanBaris = signer && !signer.isPeratin
      ? 'a.n. Peratin ' + namaPekonSingkat + '<br/>' + e(signer.jabatan)
      : 'Peratin ' + namaPekonSingkat;
    var namaSigner = signer ? signer.nama : 'H. Ahmad Bustami, S.E.';
    var nipLine = signer && signer.nip && signer.nip !== '-'
      ? '<div style="font-size:10pt;">NIP. ' + e(signer.nip) + '</div>'
      : '';

    return (
      '<div class="surat-ttd-wrap">' +
        '<div class="surat-ttd-box">' +
          '<div>' + e(namaPekonSingkat) + ', ' + e(tglID) + '</div>' +
          '<div style="font-weight:700;">' + jabatanBaris + '</div>' +
          '<div class="surat-ttd-space"></div>' +
          '<div class="surat-ttd-name">' + e(namaSigner) + '</div>' +
          nipLine +
        '</div>' +
      '</div>'
    );
  }

  function renderLetterSheet(template, formData, meta, state) {
    var e = D.escapeHTML;
    var pekon = state.pekon;
    var dataWithMeta = Object.assign({}, formData, { __nomorSurat: meta.nomorSurat });

    var judulText = template.id === 'umum' && formData.judulCustom
      ? formData.judulCustom.toUpperCase()
      : template.judul;

    var headerJudul = template.isOfficialMemo
      ? ''
      : '<div class="surat-judul-wrap">' +
          '<div class="surat-judul">' + e(judulText) + '</div>' +
          '<div class="surat-nomor">Nomor : ' + e(meta.nomorSurat || '-') + '</div>' +
        '</div>';

    return (
      renderKopSurat(pekon) +
      headerJudul +
      '<div class="surat-body">' +
        template.renderBody(dataWithMeta, pekon) +
      '</div>' +
      renderSignature(pekon, meta.signer, meta.tanggal)
    );
  }

  function exportToWordDoc(filename, sheetHTML, options) {
    var opts = options || {};
    var isF4 = opts.paperSize === 'F4';
    var pageSizeCss = isF4 ? '21.5cm 33.0cm' : '21.0cm 29.7cm';
    var fontFamily = opts.fontFamily || '"Times New Roman", Times, serif';
    var fontSize = opts.fontSize || '11.5pt';

    var html =
      '<html xmlns:o="urn:schemas-microsoft-com:office:office" ' +
      'xmlns:w="urn:schemas-microsoft-com:office:word" ' +
      'xmlns="http://www.w3.org/TR/REC-html40">' +
      '<head><meta charset="utf-8"><title>' + D.escapeHTML(filename) + '</title>' +
      '<style>' +
        '@page Section1 { size: ' + pageSizeCss + '; margin: 1.8cm 2.0cm 1.8cm 2.2cm; mso-header-margin: 1.2cm; mso-footer-margin: 1.2cm; }' +
        'div.Section1 { page: Section1; }' +
        'body, p, td, div { font-family: ' + fontFamily + '; font-size: ' + fontSize + '; line-height: 1.48; color: #000; }' +
        '.kop-surat { display: table; width: 100%; border-bottom: 3px double #000; padding-bottom: 8px; margin-bottom: 14px; }' +
        '.kop-logo { display: table-cell; width: 70px; vertical-align: middle; }' +
        '.kop-text { display: table-cell; text-align: center; vertical-align: middle; }' +
        '.kop-line-1 { font-size: 13pt; font-weight: bold; text-transform: uppercase; }' +
        '.kop-line-2 { font-size: 12pt; font-weight: bold; text-transform: uppercase; }' +
        '.kop-line-3 { font-size: 15pt; font-weight: bold; text-transform: uppercase; }' +
        '.kop-address { font-size: 9pt; font-style: italic; }' +
        '.surat-judul-wrap { text-align: center; margin: 14px 0 18px; }' +
        '.surat-judul { font-size: 13pt; font-weight: bold; text-decoration: underline; }' +
        '.surat-indent { text-indent: 32px; text-align: justify; }' +
        '.surat-table-data { width: 100%; margin: 8px 0 14px 18px; border-collapse: collapse; }' +
        '.surat-table-data td { padding: 2px 4px; vertical-align: top; }' +
        '.surat-ttd-wrap { margin-top: 28px; text-align: right; }' +
        '.surat-ttd-box { display: inline-block; width: 260px; text-align: center; }' +
        '.surat-ttd-space { height: 76px; }' +
        '.surat-ttd-name { font-weight: bold; text-decoration: underline; }' +
      '</style></head><body><div class="Section1">' +
      sheetHTML +
      '</div></body></html>';

    D.downloadFile(filename + '.doc', '\ufeff' + html, 'application/msword');
  }

  global.PekonTemplates = {
    LETTER_TEMPLATES: LETTER_TEMPLATES,
    getTemplateById: getTemplateById,
    generateLetterNumber: generateLetterNumber,
    renderLetterSheet: renderLetterSheet,
    exportToWordDoc: exportToWordDoc
  };
})(window);
