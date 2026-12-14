/**
 * ============================================================================
 * DATABASE GOOGLE SPREADSHEET - PEMERINTAH PEKON WAY SINDI HANUAN (SIP-PEKON)
 * ============================================================================
 * Cara pasang:
 * 1. Buat Google Spreadsheet baru di https://sheets.google.com
 * 2. Klik menu: Ekstensi (Extensions) -> Apps Script
 * 3. Hapus kode bawaan, lalu tempel seluruh kode ini dan Simpan (Ctrl+S)
 * 4. Klik Terapkan (Deploy) -> Deployment Baru (New deployment)
 *    - Jenis: Aplikasi Web (Web app)
 *    - Jalankan sebagai (Execute as): Saya (Me)
 *    - Yang memiliki akses (Who has access): Siapa saja (Anyone)
 * 5. Salin URL Web App (.../exec) dan tempel di Website:
 *    Dashboard Aparatur -> Aparatur & Pengaturan -> Database Google Spreadsheet
 * ============================================================================
 */

// Opsional: isi ID Spreadsheet jika script dibuat terpisah (bukan dari Ekstensi -> Apps Script)
var SPREADSHEET_ID = '';

var SHEET_SCHEMAS = {
  Pengaturan: ['key', 'value'],
  Aparatur: ['id', 'nama', 'jabatan', 'nip', 'pangkat', 'hp', 'canSign', 'isPeratin', 'fotoBase64'],
  Penduduk: [
    'id', 'nik', 'noKk', 'nama', 'tempatLahir', 'tanggalLahir', 'jenisKelamin',
    'agama', 'statusKawin', 'pekerjaan', 'pendidikan', 'alamat', 'pemangku',
    'rt', 'statusEkonomi', 'golDarah'
  ],
  SuratKeluar: [
    'id', 'nomor', 'tanggal', 'templateId', 'jenisSurat', 'pemohon', 'nik',
    'perihal', 'penandatangan', 'jabatanPenandatangan', 'fieldsJson'
  ],
  SuratMasuk: ['id', 'nomorAsal', 'tanggalSurat', 'tanggalTerima', 'pengirim', 'perihal', 'disposisi', 'status'],
  Permohonan: ['id', 'tanggal', 'templateId', 'jenisSurat', 'nik', 'nama', 'hp', 'pemangku', 'keperluan', 'status'],
  Pembangunan: ['id', 'nama', 'lokasi', 'sumberDana', 'anggaran', 'realisasi', 'progres', 'status', 'tahun'],
  APBPekon: ['id', 'kategori', 'uraian', 'anggaran', 'realisasi'],
  Berita: ['id', 'judul', 'kategori', 'tanggal', 'isi'],
  Aduan: ['id', 'tanggal', 'nama', 'kategori', 'isi', 'status', 'catatan']
};

function getSpreadsheet() {
  var ss = SPREADSHEET_ID
    ? SpreadsheetApp.openById(SPREADSHEET_ID)
    : SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error('Spreadsheet tidak ditemukan. Pastikan Anda membuka menu Ekstensi -> Apps Script dari dalam Google Spreadsheet, atau isi variabel SPREADSHEET_ID.');
  }
  return ss;
}

function setupAllSheets() {
  var ss = getSpreadsheet();
  Object.keys(SHEET_SCHEMAS).forEach(function (name) {
    getOrCreateSheet(ss, name, SHEET_SCHEMAS[name]);
  });
  // Hapus Sheet1 bawaan jika kosong dan bukan bagian dari skema
  var sheet1 = ss.getSheetByName('Sheet1');
  if (sheet1 && sheet1.getLastRow() <= 1 && ss.getSheets().length > 1) {
    try { ss.deleteSheet(sheet1); } catch (err) {}
  }
  return ss;
}

function getOrCreateSheet(ss, name, headers) {
  if (!ss || !name) {
    setupAllSheets();
    return null;
  }
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if ((sheet.getLastRow() === 0 || sheet.getLastColumn() < headers.length) && headers && headers.length) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length)
      .setFontWeight('bold')
      .setBackground('#0f5132')
      .setFontColor('#ffffff');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function readSheetObjects(ss, name, headers) {
  var sheet = getOrCreateSheet(ss, name, headers);
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  var values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
  var result = [];

  for (var r = 0; r < values.length; r++) {
    var row = values[r];
    var isEmpty = row.every(function (cell) { return cell === '' || cell === null; });
    if (isEmpty) continue;

    var obj = {};
    for (var c = 0; c < headers.length; c++) {
      var key = headers[c];
      var val = row[c];
      if (val instanceof Date) {
        val = Utilities.formatDate(val, Session.getScriptTimeZone(), 'yyyy-MM-dd');
      }
      obj[key] = val;
    }

    // Konversi tipe data khusus
    if (name === 'Aparatur') {
      obj.canSign = String(obj.canSign) === 'true' || obj.canSign === true;
      obj.isPeratin = String(obj.isPeratin) === 'true' || obj.isPeratin === true;
    }
    if (name === 'SuratKeluar') {
      try {
        obj.fields = obj.fieldsJson ? JSON.parse(obj.fieldsJson) : {};
      } catch (e) {
        obj.fields = {};
      }
      delete obj.fieldsJson;
    }
    if (name === 'Pembangunan') {
      obj.anggaran = Number(obj.anggaran) || 0;
      obj.realisasi = Number(obj.realisasi) || 0;
      obj.progres = Number(obj.progres) || 0;
    }
    if (name === 'APBPekon') {
      obj.anggaran = Number(obj.anggaran) || 0;
      obj.realisasi = Number(obj.realisasi) || 0;
    }
    if (name === 'Penduduk') {
      obj.nik = String(obj.nik || '');
      obj.noKk = String(obj.noKk || '');
      obj.rt = String(obj.rt || '001');
    }
    if (name === 'Permohonan') {
      obj.nik = String(obj.nik || '');
      obj.hp = String(obj.hp || '');
    }

    result.push(obj);
  }
  return result;
}

function writeSheetObjects(ss, name, headers, rows) {
  var sheet = getOrCreateSheet(ss, name, headers);
  if (sheet.getLastRow() > 1) {
    sheet.getRange(2, 1, sheet.getLastRow() - 1, headers.length).clearContent();
  }
  if (!rows || !rows.length) return;

  var matrix = rows.map(function (item) {
    return headers.map(function (h) {
      if (name === 'SuratKeluar' && h === 'fieldsJson') {
        return JSON.stringify(item.fields || {});
      }
      var val = item[h];
      if (val === undefined || val === null) return '';
      if (h === 'fotoBase64' && String(val).length > 48000) return '';
      if (h === 'nik' || h === 'noKk' || h === 'hp' || h === 'rt' || h === 'nomor' || h === 'nomorAsal') {
        return "'" + String(val); // Pastikan angka panjang seperti NIK tidak berubah jadi notasi ilmiah
      }
      return val;
    });
  });

  sheet.getRange(2, 1, matrix.length, headers.length).setValues(matrix);
}

function readPekonSettings(ss) {
  var rows = readSheetObjects(ss, 'Pengaturan', SHEET_SCHEMAS.Pengaturan);
  if (!rows.length) return null;
  var pekon = {};
  var logoChunks = [];
  rows.forEach(function (r) {
    if (!r.key) return;
    if (r.key.indexOf('logoBase64_') === 0) {
      var idx = parseInt(r.key.replace('logoBase64_', ''), 10);
      if (!isNaN(idx)) logoChunks[idx] = String(r.value || '');
      return;
    }
    if (r.key === 'misi' || r.key === 'pemangkuList') {
      try { pekon[r.key] = JSON.parse(r.value); } catch (e) { pekon[r.key] = []; }
    } else if (r.key === 'jumlahPemangku') {
      pekon[r.key] = Number(r.value) || 5;
    } else {
      pekon[r.key] = String(r.value || '');
    }
  });
  if (!pekon.logoBase64 && logoChunks.length) {
    pekon.logoBase64 = logoChunks.join('');
  }
  return pekon;
}

function writePekonSettings(ss, pekon) {
  if (!pekon) return;
  var rows = [];
  Object.keys(pekon).forEach(function (k) {
    var v = pekon[k];
    if (Array.isArray(v)) v = JSON.stringify(v);
    var strVal = v === undefined || v === null ? '' : String(v);
    if (k === 'logoBase64' && strVal.length > 40000) {
      var chunkSize = 40000;
      var part = 0;
      for (var i = 0; i < strVal.length; i += chunkSize) {
        rows.push({ key: 'logoBase64_' + part, value: strVal.slice(i, i + chunkSize) });
        part++;
      }
      rows.push({ key: 'logoBase64', value: '' });
      return;
    }
    rows.push({ key: k, value: strVal });
  });
  writeSheetObjects(ss, 'Pengaturan', SHEET_SCHEMAS.Pengaturan, rows);
}

function getAllStateFromSheets() {
  var ss = setupAllSheets();
  var pekon = readPekonSettings(ss);
  var data = {
    hasData: Boolean(pekon && pekon.namaPekon),
    pekon: pekon,
    aparatur: readSheetObjects(ss, 'Aparatur', SHEET_SCHEMAS.Aparatur),
    penduduk: readSheetObjects(ss, 'Penduduk', SHEET_SCHEMAS.Penduduk),
    suratKeluar: readSheetObjects(ss, 'SuratKeluar', SHEET_SCHEMAS.SuratKeluar),
    suratMasuk: readSheetObjects(ss, 'SuratMasuk', SHEET_SCHEMAS.SuratMasuk),
    permohonan: readSheetObjects(ss, 'Permohonan', SHEET_SCHEMAS.Permohonan),
    pembangunan: readSheetObjects(ss, 'Pembangunan', SHEET_SCHEMAS.Pembangunan),
    apbPekon: readSheetObjects(ss, 'APBPekon', SHEET_SCHEMAS.APBPekon),
    berita: readSheetObjects(ss, 'Berita', SHEET_SCHEMAS.Berita),
    aduan: readSheetObjects(ss, 'Aduan', SHEET_SCHEMAS.Aduan)
  };
  return data;
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    var action = (e && e.parameter && e.parameter.action) ? e.parameter.action : 'getAll';
    var ss = setupAllSheets();

    if (action === 'ping') {
      return jsonResponse({
        ok: true,
        spreadsheetName: ss.getName(),
        spreadsheetUrl: ss.getUrl(),
        timestamp: new Date().toISOString()
      });
    }

    if (action === 'getAll') {
      var data = getAllStateFromSheets();
      return jsonResponse({
        ok: true,
        spreadsheetName: ss.getName(),
        data: data
      });
    }

    return jsonResponse({ ok: false, error: 'Action tidak dikenal: ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var payload = JSON.parse(raw);
    var action = payload.action || 'syncAll';
    var ss = setupAllSheets();

    if (action === 'syncAll' && payload.state) {
      var st = payload.state;
      if (st.pekon) writePekonSettings(ss, st.pekon);
      if (st.aparatur) writeSheetObjects(ss, 'Aparatur', SHEET_SCHEMAS.Aparatur, st.aparatur);
      if (st.penduduk) writeSheetObjects(ss, 'Penduduk', SHEET_SCHEMAS.Penduduk, st.penduduk);
      if (st.suratKeluar) writeSheetObjects(ss, 'SuratKeluar', SHEET_SCHEMAS.SuratKeluar, st.suratKeluar);
      if (st.suratMasuk) writeSheetObjects(ss, 'SuratMasuk', SHEET_SCHEMAS.SuratMasuk, st.suratMasuk);
      if (st.permohonan) writeSheetObjects(ss, 'Permohonan', SHEET_SCHEMAS.Permohonan, st.permohonan);
      if (st.pembangunan) writeSheetObjects(ss, 'Pembangunan', SHEET_SCHEMAS.Pembangunan, st.pembangunan);
      if (st.apbPekon) writeSheetObjects(ss, 'APBPekon', SHEET_SCHEMAS.APBPekon, st.apbPekon);
      if (st.berita) writeSheetObjects(ss, 'Berita', SHEET_SCHEMAS.Berita, st.berita);
      if (st.aduan) writeSheetObjects(ss, 'Aduan', SHEET_SCHEMAS.Aduan, st.aduan);

      return jsonResponse({ ok: true, message: 'Seluruh data berhasil disinkronkan ke Google Spreadsheet.' });
    }

    if (action === 'appendPermohonan' && payload.record) {
      var listP = readSheetObjects(ss, 'Permohonan', SHEET_SCHEMAS.Permohonan);
      listP.unshift(payload.record);
      writeSheetObjects(ss, 'Permohonan', SHEET_SCHEMAS.Permohonan, listP);
      return jsonResponse({ ok: true, message: 'Permohonan tersimpan di Google Spreadsheet.' });
    }

    if (action === 'appendAduan' && payload.record) {
      var listA = readSheetObjects(ss, 'Aduan', SHEET_SCHEMAS.Aduan);
      listA.unshift(payload.record);
      writeSheetObjects(ss, 'Aduan', SHEET_SCHEMAS.Aduan, listA);
      return jsonResponse({ ok: true, message: 'Aspirasi tersimpan di Google Spreadsheet.' });
    }

    return jsonResponse({ ok: false, error: 'Action POST tidak valid.' });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  } finally {
    lock.releaseLock();
  }
}
