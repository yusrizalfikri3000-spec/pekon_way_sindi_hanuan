/* ==========================================================================
   Aplikasi Utama Portal Publik & Dashboard Aparatur Pekon Way Sindi Hanuan
   ========================================================================== */

(function () {
  'use strict';

  var D = window.PekonData;
  var T = window.PekonTemplates;

  var state = D.loadState();
  var activeTab = 'overview';
  var activeAgendaSubtab = 'keluar';
  var activePbSubtab = 'proyek';
  var adminUnlocked = false;

  // State khusus Generator Surat Otomatis
  var letterDraft = {
    templateId: 'domisili',
    nomorSurat: '',
    tanggal: D.getTodayISO(),
    signerId: 'ap-1',
    paperSize: 'A4',
    fontFamily: "'Times New Roman', Times, serif",
    fontSize: '11.5pt',
    linkedRequestId: null,
    fields: {}
  };

  function byId(id) {
    return document.getElementById(id);
  }

  var gsheetSyncTimer = null;

  function updateGSheetStatusUI(mode, detailText) {
    var topBadge = byId('gsheet-topbar-status');
    var cardBadge = byId('gsheet-card-badge');
    var detailEl = byId('gsheet-status-detail');
    var hasUrl = Boolean(D.getGSheetUrl());

    if (!hasUrl && mode !== 'error') {
      mode = 'offline';
    }

    if (topBadge) {
      if (mode === 'syncing') {
        topBadge.className = 'badge badge-info';
        topBadge.textContent = '⏳ Menyimpan ke Google Sheets...';
      } else if (mode === 'connected') {
        topBadge.className = 'badge badge-success';
        topBadge.textContent = '☁️ Terhubung Google Sheets';
      } else if (mode === 'error') {
        topBadge.className = 'badge badge-warning';
        topBadge.textContent = '⚠️ Gangguan Sync Sheet (Tersimpan Lokal)';
      } else {
        topBadge.className = 'badge badge-neutral';
        topBadge.textContent = '💾 Penyimpanan Lokal';
      }
    }

    if (cardBadge) {
      if (mode === 'connected') {
        cardBadge.className = 'badge badge-success';
        cardBadge.textContent = 'Terhubung';
      } else if (mode === 'syncing') {
        cardBadge.className = 'badge badge-info';
        cardBadge.textContent = 'Menyinkronkan...';
      } else if (mode === 'error') {
        cardBadge.className = 'badge badge-danger';
        cardBadge.textContent = 'Gagal Koneksi';
      } else {
        cardBadge.className = 'badge badge-neutral';
        cardBadge.textContent = 'Belum Terhubung';
      }
    }

    if (detailEl && detailText !== undefined) {
      detailEl.textContent = detailText;
    }
  }

  function scheduleGSheetSync() {
    if (!D.getGSheetUrl()) return;
    if (gsheetSyncTimer) clearTimeout(gsheetSyncTimer);
    updateGSheetStatusUI('syncing');
    gsheetSyncTimer = setTimeout(function () {
      D.pushStateToGSheet(state)
        .then(function (res) {
          if (res && res.ok) {
            updateGSheetStatusUI('connected', 'Sinkronisasi otomatis terakhir: ' + new Date().toLocaleTimeString('id-ID'));
          } else {
            updateGSheetStatusUI('error', (res && res.error) || 'Gagal menyinkronkan ke Google Sheets.');
          }
        })
        .catch(function (err) {
          updateGSheetStatusUI('error', 'Gagal terhubung ke Google Sheets: ' + err.message);
        });
    }, 900);
  }

  function refreshBrandLogos() {
    if (byId('public-brand-logo')) byId('public-brand-logo').innerHTML = getLogoHTML();
    if (byId('admin-brand-logo')) byId('admin-brand-logo').innerHTML = getLogoHTML();
    if (byId('letter-a4-preview') && !byId('tab-surat-otomatis').classList.contains('hidden')) {
      renderLetterPreview();
    }
  }

  function applyRemoteDataToState(remote) {
    if (!remote || !remote.hasData) return false;
    var localLogo = state.pekon && state.pekon.logoBase64 ? state.pekon.logoBase64 : '';
    if (remote.pekon) {
      state.pekon = Object.assign({}, state.pekon, remote.pekon);
      if (!remote.pekon.logoBase64 && localLogo) {
        state.pekon.logoBase64 = localLogo;
      }
    }
    if (Array.isArray(remote.aparatur) && remote.aparatur.length) {
      var localAparaturMap = {};
      (state.aparatur || []).forEach(function (a) { localAparaturMap[a.id] = a; });
      state.aparatur = remote.aparatur.map(function (a) {
        if (!a.fotoBase64 && localAparaturMap[a.id] && localAparaturMap[a.id].fotoBase64) {
          a.fotoBase64 = localAparaturMap[a.id].fotoBase64;
        }
        return a;
      });
    }
    if (Array.isArray(remote.penduduk)) state.penduduk = remote.penduduk;
    if (Array.isArray(remote.suratKeluar)) state.suratKeluar = remote.suratKeluar;
    if (Array.isArray(remote.suratMasuk)) state.suratMasuk = remote.suratMasuk;
    if (Array.isArray(remote.permohonan)) state.permohonan = remote.permohonan;
    if (Array.isArray(remote.pembangunan)) state.pembangunan = remote.pembangunan;
    if (Array.isArray(remote.apbPekon)) state.apbPekon = remote.apbPekon;
    if (Array.isArray(remote.berita)) state.berita = remote.berita;
    if (Array.isArray(remote.aduan)) state.aduan = remote.aduan;
    D.saveState(state);
    updateBadges();
    refreshBrandLogos();
    return true;
  }

  function persist(skipRemoteSync) {
    D.saveState(state);
    updateBadges();
    if (!skipRemoteSync && D.getGSheetUrl() && document.body.getAttribute('data-page') === 'dashboard') {
      scheduleGSheetSync();
    }
  }

  function showToast(msg, isError) {
    var container = byId('toast-container');
    var el = document.createElement('div');
    el.className = 'toast' + (isError ? ' error' : '');
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3400);
  }

  function openModal(title, bodyHTML, footerHTML) {
    var root = byId('modal-root');
    root.innerHTML =
      '<div class="modal-backdrop" id="modal-backdrop">' +
        '<div class="modal" role="dialog" aria-modal="true">' +
          '<div class="modal-header">' +
            '<h3>' + D.escapeHTML(title) + '</h3>' +
            '<button class="btn btn-ghost btn-sm" id="modal-close-x" type="button">✕</button>' +
          '</div>' +
          '<div class="modal-body">' + bodyHTML + '</div>' +
          (footerHTML ? '<div class="modal-footer">' + footerHTML + '</div>' : '') +
        '</div>' +
      '</div>';

    byId('modal-close-x').onclick = closeModal;
    byId('modal-backdrop').onclick = function (e) {
      if (e.target === byId('modal-backdrop')) closeModal();
    };
  }

  function closeModal() {
    byId('modal-root').innerHTML = '';
  }

  function getLogoHTML() {
    if (state.pekon.logoBase64) {
      return '<img src="' + state.pekon.logoBase64 + '" alt="Logo Pekon" />';
    }
    return D.DEFAULT_LOGO_SVG;
  }

  function updateBadges() {
    var waitingReq = state.permohonan.filter(function (r) { return r.status !== 'Selesai'; }).length;
    var openAduan = state.aduan.filter(function (a) { return a.status !== 'Selesai'; }).length;
    if (byId('badge-permohonan')) byId('badge-permohonan').textContent = waitingReq;
    if (byId('badge-aduan')) byId('badge-aduan').textContent = openAduan;
  }

  function renderAparaturAvatarContent(ap) {
    var e = D.escapeHTML;
    if (ap && ap.fotoBase64) {
      return '<img src="' + ap.fotoBase64 + '" alt="' + e(ap.nama || 'Aparatur') + '" />';
    }
    var initials = ((ap && ap.nama) || 'AP').split(' ').slice(0, 2).map(function (s) { return s.charAt(0); }).join('').toUpperCase();
    return e(initials);
  }

  function openAparaturPhotoModal(aparaturId) {
    var ap = state.aparatur.find(function (x) { return x.id === aparaturId; });
    if (!ap) return;
    var e = D.escapeHTML;
    openModal(
      'Foto Profil Aparatur Pekon',
      '<div style="text-align:center; padding:6px 0;">' +
        '<div class="aparatur-photo-large">' + renderAparaturAvatarContent(ap) + '</div>' +
        '<h3 style="margin:0 0 4px; font-size:1.15rem;">' + e(ap.nama) + '</h3>' +
        '<div style="color:var(--primary); font-weight:700; font-size:0.94rem;">' + e(ap.jabatan) + '</div>' +
        (ap.pangkat ? '<div style="color:var(--text-muted); font-size:0.84rem; margin-top:2px;">' + e(ap.pangkat) + '</div>' : '') +
        (!ap.fotoBase64 ? '<div style="margin-top:10px; font-size:0.8rem; color:var(--text-muted);">Belum ada foto profil yang diunggah untuk aparatur ini.</div>' : '') +
      '</div>',
      '<button class="btn btn-primary" id="ap-photo-close">Tutup</button>'
    );
    byId('ap-photo-close').onclick = closeModal;
  }
  function getUrlParam(key) {
    try {
      var params = new URLSearchParams(window.location.search);
      return params.get(key);
    } catch (e) {
      return null;
    }
  }

  /* ========================================================================
     PORTAL PUBLIK (MULTI-HALAMAN)
     ======================================================================== */
  var activeBeritaKategori = 'Semua';

  function renderPublicPortal() {
    var e = D.escapeHTML;
    var p = state.pekon;

    if (byId('public-brand-logo')) byId('public-brand-logo').innerHTML = getLogoHTML();
    if (byId('admin-brand-logo')) byId('admin-brand-logo').innerHTML = getLogoHTML();
    if (byId('public-brand-title')) byId('public-brand-title').textContent = p.namaPekon;
    if (byId('public-brand-sub')) byId('public-brand-sub').textContent = p.kecamatan + ', ' + p.kabupaten;
    if (byId('strip-contact')) byId('strip-contact').textContent = 'Kode Pos ' + p.kodePos + ' • Jam Pelayanan: ' + p.jamPelayanan;

    // Highlight active nav link (Header & Mobile Bottom Nav)
    var currentPage = document.body.getAttribute('data-page') || 'home';
    document.querySelectorAll('#public-nav-links .nav-link, .mobile-bottom-item').forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('data-nav') === currentPage);
    });

    // Hero Stats (Beranda)
    if (byId('hero-stats-grid')) {
      var uniqueKK = {};
      state.penduduk.forEach(function (w) {
        if (w.noKk) uniqueKK[w.noKk] = true;
      });
      var avgProgress = state.pembangunan.length
        ? Math.round(state.pembangunan.reduce(function (acc, item) { return acc + (Number(item.progres) || 0); }, 0) / state.pembangunan.length)
        : 0;

      byId('hero-stats-grid').innerHTML =
        '<div class="hero-stat-item"><div class="hero-stat-value">' + state.penduduk.length + '</div><div class="hero-stat-label">Penduduk Terdata</div></div>' +
        '<div class="hero-stat-item"><div class="hero-stat-value">' + Object.keys(uniqueKK).length + '</div><div class="hero-stat-label">Kepala Keluarga (KK)</div></div>' +
        '<div class="hero-stat-item"><div class="hero-stat-value">' + p.pemangkuList.length + '</div><div class="hero-stat-label">Wilayah Pemangku</div></div>' +
        '<div class="hero-stat-item"><div class="hero-stat-value">' + avgProgress + '%</div><div class="hero-stat-label">Rata-rata Progres Fisik</div></div>';
    }

    // Cuplikan Layanan Surat Populer di Beranda
    if (byId('home-popular-surat')) {
      var homeSurat = [
        { id: 'domisili', icon: '🏠', title: 'Surat Keterangan Domisili', desc: 'Untuk syarat sekolah, melamar kerja, atau administrasi bank.' },
        { id: 'usaha', icon: '🏪', title: 'Surat Keterangan Usaha (SKU)', desc: 'Untuk pengajuan modal usaha mikro (KUR) atau izin usaha.' },
        { id: 'sktm', icon: '🤝', title: 'Surat Tidak Mampu (SKTM)', desc: 'Untuk pengajuan beasiswa, KIP, atau keringanan biaya RS.' },
        { id: 'pengantar_ktp_kk', icon: '🪪', title: 'Pengantar KTP / KK / Pindah', desc: 'Untuk perekaman KTP-el, pembaruan KK, atau surat pindah.' }
      ];
      byId('home-popular-surat').innerHTML = homeSurat.map(function (item) {
        return (
          '<a href="layanan.html?surat=' + e(item.id) + '" class="card card-hover" style="display:flex; flex-direction:column; gap:8px;">' +
            '<div class="service-icon" style="margin-bottom:2px;">' + item.icon + '</div>' +
            '<strong style="font-size:0.96rem;">' + e(item.title) + '</strong>' +
            '<p style="font-size:0.84rem; color:var(--text-secondary); margin:0; flex:1;">' + e(item.desc) + '</p>' +
            '<span style="font-size:0.82rem; font-weight:700; color:var(--primary);">Ajukan Surat Ini →</span>' +
          '</a>'
        );
      }).join('');
    }

    // Select dropdowns pada form pengajuan publik & Pemilih Kartu Visual (layanan.html)
    if (byId('req-jenis')) {
      var reqJenis = byId('req-jenis');
      reqJenis.innerHTML = T.LETTER_TEMPLATES.filter(function (tpl) {
        return tpl.usesResident;
      }).map(function (tpl) {
        return '<option value="' + e(tpl.id) + '">' + e(tpl.name) + '</option>';
      }).join('');

      var preselectSurat = getUrlParam('surat');
      if (preselectSurat && Array.prototype.some.call(reqJenis.options, function (o) { return o.value === preselectSurat; })) {
        reqJenis.value = preselectSurat;
      }

      var visualCards = [
        { id: 'domisili', icon: '🏠', title: 'Surat Domisili', sub: 'Keterangan tempat tinggal', syarat: 'Siapkan fotokopi <strong>KTP &amp; Kartu Keluarga (KK)</strong> saat mengambil surat di Balai Pekon.' },
        { id: 'usaha', icon: '🏪', title: 'Surat Usaha (SKU)', sub: 'Untuk buka usaha / bank KUR', syarat: 'Siapkan fotokopi <strong>KTP &amp; KK</strong> serta sebutkan jenis dan lokasi usaha Anda.' },
        { id: 'sktm', icon: '🤝', title: 'Tidak Mampu (SKTM)', sub: 'Untuk sekolah / berobat RS', syarat: 'Siapkan fotokopi <strong>KTP, KK</strong>, dan keterangan tujuan (sekolah / rumah sakit).' },
        { id: 'pengantar_ktp_kk', icon: '🪪', title: 'Urus KTP / KK', sub: 'Buat KTP, KK, atau pindah', syarat: 'Bawa <strong>KK asli / surat pengantar Pemangku</strong> jika membuat KTP/KK baru atau pindah.' },
        { id: 'pengantar_skck', icon: '🛡️', title: 'Pengantar SKCK', sub: 'Syarat melamar pekerjaan', syarat: 'Siapkan fotokopi <strong>KTP &amp; KK</strong> untuk dibawa ke Polsek/Polres setelah dari Balai Pekon.' },
        { id: 'kelahiran', icon: '👶', title: 'Surat Kelahiran', sub: 'Untuk buat Akta Kelahiran', syarat: 'Siapkan <strong>Surat Keterangan Lahir dari Bidan/Puskesmas</strong> serta KTP &amp; KK orang tua.' }
      ];

      var pickerEl = byId('visual-surat-picker');
      var syaratEl = byId('surat-syarat-text');
      var updateSyaratAndActive = function (selectedId) {
        var found = visualCards.find(function (c) { return c.id === selectedId; });
        if (syaratEl) {
          syaratEl.innerHTML = found
            ? found.syarat
            : 'Siapkan fotokopi <strong>KTP &amp; Kartu Keluarga (KK)</strong> saat mengambil surat di Balai Pekon.';
        }
        if (pickerEl) {
          pickerEl.querySelectorAll('.surat-pick-card').forEach(function (btn) {
            btn.classList.toggle('active', btn.getAttribute('data-pick-surat') === selectedId);
          });
        }
      };

      if (pickerEl) {
        pickerEl.innerHTML = visualCards.map(function (c) {
          return (
            '<button type="button" class="surat-pick-card" data-pick-surat="' + e(c.id) + '">' +
              '<span class="surat-pick-icon">' + c.icon + '</span>' +
              '<span class="surat-pick-title">' + e(c.title) + '</span>' +
              '<span class="surat-pick-sub">' + e(c.sub) + '</span>' +
            '</button>'
          );
        }).join('');

        pickerEl.querySelectorAll('.surat-pick-card').forEach(function (btn) {
          btn.onclick = function () {
            var id = btn.getAttribute('data-pick-surat');
            reqJenis.value = id;
            updateSyaratAndActive(id);
          };
        });
        updateSyaratAndActive(reqJenis.value);
      }

      reqJenis.onchange = function () {
        updateSyaratAndActive(reqJenis.value);
      };
    }

    if (byId('req-pemangku')) {
      byId('req-pemangku').innerHTML = p.pemangkuList.map(function (pm) {
        return '<option value="' + e(pm) + '">' + e(pm) + '</option>';
      }).join('');
    }

    // Visi Misi & Wilayah (profil.html)
    if (byId('public-visi')) {
      byId('public-visi').textContent = '"' + p.visi + '"';
    }
    if (byId('public-misi')) {
      byId('public-misi').innerHTML = p.misi.map(function (m) {
        return '<li style="margin-bottom:6px;">' + e(m) + '</li>';
      }).join('');
    }
    if (byId('public-wilayah-info')) {
      byId('public-wilayah-info').innerHTML =
        '<div class="wilayah-grid">' +
          '<strong>Kecamatan</strong><span>: ' + e(p.kecamatan) + '</span>' +
          '<strong>Kabupaten</strong><span>: ' + e(p.kabupaten) + '</span>' +
          '<strong>Provinsi</strong><span>: ' + e(p.provinsi) + '</span>' +
          '<strong>Kode Pos</strong><span>: ' + e(p.kodePos) + '</span>' +
          '<strong>Luas Wilayah</strong><span>: ' + e(p.luasWilayah) + ' (' + p.pemangkuList.length + ' Pemangku)</span>' +
          '<strong>Batas Utara</strong><span>: ' + e(p.batasUtara) + '</span>' +
          '<strong>Batas Selatan</strong><span>: ' + e(p.batasSelatan) + '</span>' +
          '<strong>Batas Timur</strong><span>: ' + e(p.batasTimur) + '</span>' +
          '<strong>Batas Barat</strong><span>: ' + e(p.batasBarat) + '</span>' +
        '</div>';
    }
    if (byId('public-pemangku-cards')) {
      byId('public-pemangku-cards').innerHTML = p.pemangkuList.map(function (pm, idx) {
        var rom = D.BULAN_ROMAWI[idx];
        var rx = new RegExp('Pemangku\\s+' + rom + '(?:\\s|\\(|$)', 'i');
        var kadus = state.aparatur.find(function (a) { return rx.test(a.jabatan || ''); });
        return (
          '<div class="card card-hover">' +
            '<div class="badge badge-primary" style="margin-bottom:8px;">Wilayah ' + (idx + 1) + '</div>' +
            '<div style="font-weight:800; font-size:0.96rem; margin-bottom:4px;">' + e(pm) + '</div>' +
            '<div style="font-size:0.82rem; color:var(--text-secondary);">Kepala Pemangku: <strong>' + e(kadus ? kadus.nama : '-') + '</strong></div>' +
          '</div>'
        );
      }).join('');
    }

    // Aparatur Grid (profil.html)
    if (byId('public-aparatur-grid')) {
      byId('public-aparatur-grid').innerHTML = state.aparatur.map(function (ap) {
        return (
          '<div class="card card-hover aparatur-card">' +
            '<button type="button" class="aparatur-avatar aparatur-avatar-btn" data-ap-photo="' + e(ap.id) + '" title="Klik untuk memperbesar foto">' + renderAparaturAvatarContent(ap) + '</button>' +
            '<div>' +
              '<div style="font-weight:700; font-size:0.95rem;">' + e(ap.nama) + '</div>' +
              '<div style="font-size:0.82rem; color:var(--primary); font-weight:600;">' + e(ap.jabatan) + '</div>' +
              (ap.pangkat ? '<div style="font-size:0.75rem; color:var(--text-muted);">' + e(ap.pangkat) + '</div>' : '') +
              '<div style="font-size:0.72rem; color:var(--text-muted); margin-top:3px;">Klik foto untuk perbesar</div>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      byId('public-aparatur-grid').querySelectorAll('[data-ap-photo]').forEach(function (btn) {
        btn.onclick = function () { openAparaturPhotoModal(btn.getAttribute('data-ap-photo')); };
      });
    }

    // APBPekon Summary & Detail (pembangunan.html)
    if (byId('public-apb-summary') || byId('public-apb-detail')) {
      var totalPendapatan = 0, realPendapatan = 0, totalBelanja = 0, realBelanja = 0;
      state.apbPekon.forEach(function (row) {
        if (row.kategori === 'Pendapatan') {
          totalPendapatan += Number(row.anggaran) || 0;
          realPendapatan += Number(row.realisasi) || 0;
        } else {
          totalBelanja += Number(row.anggaran) || 0;
          realBelanja += Number(row.realisasi) || 0;
        }
      });
      var pctPendapatan = totalPendapatan ? Math.round((realPendapatan / totalPendapatan) * 100) : 0;
      var pctBelanja = totalBelanja ? Math.round((realBelanja / totalBelanja) * 100) : 0;
      var silpa = realPendapatan - realBelanja;

      var formatRingkas = function (angka) {
        var n = Number(angka) || 0;
        if (n >= 1000000000) return '± Rp ' + (n / 1000000000).toFixed(2).replace('.', ',') + ' Miliar';
        if (n >= 1000000) return '± Rp ' + Math.round(n / 1000000) + ' Juta';
        return D.formatRupiah(n);
      };

      if (byId('public-apb-summary')) {
        byId('public-apb-summary').innerHTML =
          '<div class="card">' +
            '<div class="kpi-label">💰 Total Pemasukan Dana Pekon</div>' +
            '<div class="kpi-value" style="font-size:1.45rem; color:var(--primary);">' + formatRingkas(totalPendapatan) + '</div>' +
            '<div style="font-size:0.8rem; color:var(--text-muted); margin-bottom:4px;">Tepatnya: ' + D.formatRupiah(totalPendapatan) + '</div>' +
            '<div style="font-size:0.84rem; color:var(--text-secondary); margin-bottom:8px;">Sudah cair / diterima: <strong>' + pctPendapatan + '%</strong> (' + formatRingkas(realPendapatan) + ')</div>' +
            '<div class="progress-track"><div class="progress-fill" style="width:' + Math.min(pctPendapatan, 100) + '%"></div></div>' +
          '</div>' +
          '<div class="card">' +
            '<div class="kpi-label">🛠️ Dana Dipakai untuk Warga &amp; Pekon</div>' +
            '<div class="kpi-value" style="font-size:1.45rem; color:var(--accent-dark);">' + formatRingkas(totalBelanja) + '</div>' +
            '<div style="font-size:0.8rem; color:var(--text-muted); margin-bottom:4px;">Tepatnya: ' + D.formatRupiah(totalBelanja) + '</div>' +
            '<div style="font-size:0.84rem; color:var(--text-secondary); margin-bottom:8px;">Sudah dibelanjakan: <strong>' + pctBelanja + '%</strong> (' + formatRingkas(realBelanja) + ')</div>' +
            '<div class="progress-track"><div class="progress-fill" style="width:' + Math.min(pctBelanja, 100) + '%; background:var(--accent);"></div></div>' +
          '</div>' +
          '<div class="card">' +
            '<div class="kpi-label">🏦 Sisa Kas Pekon Saat Ini</div>' +
            '<div class="kpi-value" style="font-size:1.45rem;">' + formatRingkas(silpa) + '</div>' +
            '<div style="font-size:0.8rem; color:var(--text-muted); margin-bottom:6px;">Tepatnya: ' + D.formatRupiah(silpa) + '</div>' +
            '<div style="font-size:0.84rem; color:var(--text-secondary);">Dana tersimpan untuk kegiatan lanjutan tahun berjalan.</div>' +
          '</div>';
      }

      if (byId('public-apb-detail')) {
        byId('public-apb-detail').innerHTML =
          '<table><thead><tr><th>Jenis</th><th>Uraian Anggaran</th><th>Target Anggaran</th><th>Realisasi</th><th>Capaian</th></tr></thead><tbody>' +
          state.apbPekon.map(function (row) {
            var pct = row.anggaran ? Math.round((row.realisasi / row.anggaran) * 100) : 0;
            var badge = row.kategori === 'Pendapatan' ? 'badge-success' : 'badge-warning';
            return (
              '<tr>' +
                '<td><span class="badge ' + badge + '">' + e(row.kategori) + '</span></td>' +
                '<td><strong>' + e(row.uraian) + '</strong></td>' +
                '<td>' + D.formatRupiah(row.anggaran) + '</td>' +
                '<td>' + D.formatRupiah(row.realisasi) + '</td>' +
                '<td><strong>' + pct + '%</strong></td>' +
              '</tr>'
            );
          }).join('') +
          '</tbody></table>';
      }
    }

    // Pembangunan List (pembangunan.html)
    if (byId('public-pembangunan-list')) {
      byId('public-pembangunan-list').innerHTML = state.pembangunan.map(function (pb) {
        var badgeCls = pb.status === 'Selesai' ? 'badge-success' : (pb.status === 'Berjalan' ? 'badge-info' : 'badge-neutral');
        var statusText = pb.status === 'Selesai' ? '✅ Sudah Selesai' : (pb.status === 'Berjalan' ? '🚧 Sedang Dikerjakan' : '📋 Direncanakan');
        return (
          '<div style="border:1px solid var(--border); border-radius:10px; padding:16px; background:#fff;">' +
            '<div style="display:flex; justify-content:space-between; gap:8px; align-items:flex-start; margin-bottom:8px;">' +
              '<strong style="font-size:0.96rem;">' + e(pb.nama) + '</strong>' +
              '<span class="badge ' + badgeCls + '" style="white-space:nowrap;">' + statusText + '</span>' +
            '</div>' +
            '<div style="font-size:0.84rem; color:var(--text-secondary); margin-bottom:10px; line-height:1.5;">' +
              '📍 Lokasi: <strong>' + e(pb.lokasi) + '</strong><br/>' +
              '💼 Sumber Dana: ' + e(pb.sumberDana) + '<br/>' +
              '💵 Biaya: <strong>' + D.formatRupiah(pb.anggaran) + '</strong>' +
            '</div>' +
            '<div style="display:flex; justify-content:space-between; font-size:0.82rem; margin-bottom:5px;">' +
              '<span>Kemajuan Pekerjaan</span><strong>' + (pb.progres || 0) + '%</strong>' +
            '</div>' +
            '<div class="progress-track"><div class="progress-fill" style="width:' + Math.min(pb.progres || 0, 100) + '%"></div></div>' +
          '</div>'
        );
      }).join('');
    }

    // Berita terbaru di Beranda
    if (byId('home-latest-berita')) {
      byId('home-latest-berita').innerHTML = state.berita.slice(0, 3).map(function (b) {
        return (
          '<article class="card card-hover">' +
            '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">' +
              '<span class="badge badge-primary">' + e(b.kategori) + '</span>' +
              '<span style="font-size:0.78rem; color:var(--text-muted);">' + D.formatTanggalID(b.tanggal) + '</span>' +
            '</div>' +
            '<h3 style="font-size:1.02rem; margin-bottom:8px;">' + e(b.judul) + '</h3>' +
            '<p style="font-size:0.87rem; color:var(--text-secondary); margin:0;">' + e(b.isi) + '</p>' +
          '</article>'
        );
      }).join('');
    }

    // Berita lengkap + filter (berita.html)
    if (byId('public-berita-grid')) {
      renderBeritaPageList();
    }

    // Help banner & Footer
    if (byId('help-banner-info')) {
      byId('help-banner-info').textContent =
        'Kantor Balai Pekon buka ' + p.jamPelayanan + ' di ' + p.alamatKantor + '. Hubungi/WA: ' + p.telepon + '.';
    }
    if (byId('footer-pekon-name')) byId('footer-pekon-name').textContent = 'Pemerintah ' + p.namaPekon;
    if (byId('footer-alamat')) byId('footer-alamat').textContent = p.alamatKantor;
    if (byId('footer-kontak')) byId('footer-kontak').textContent = 'Telp/WA: ' + p.telepon + ' • Email: ' + p.email;
  }

  function renderBeritaPageList() {
    var e = D.escapeHTML;
    var grid = byId('public-berita-grid');
    if (!grid) return;

    var pillsWrap = byId('berita-filter-pills');
    if (pillsWrap) {
      var cats = ['Semua', 'Pemerintahan', 'Pelayanan', 'Kesehatan', 'Pembangunan', 'Sosial'];
      pillsWrap.innerHTML = cats.map(function (cat) {
        return '<button type="button" class="filter-pill' + (activeBeritaKategori === cat ? ' active' : '') + '" data-bcat="' + e(cat) + '">' + e(cat) + '</button>';
      }).join('');
      pillsWrap.querySelectorAll('[data-bcat]').forEach(function (btn) {
        btn.onclick = function () {
          activeBeritaKategori = btn.getAttribute('data-bcat');
          renderBeritaPageList();
        };
      });
    }

    var q = byId('berita-search-input') ? byId('berita-search-input').value.trim().toLowerCase() : '';
    var filtered = state.berita.filter(function (b) {
      var matchCat = activeBeritaKategori === 'Semua' || b.kategori === activeBeritaKategori;
      var matchQ = !q || (b.judul + ' ' + b.isi + ' ' + b.kategori).toLowerCase().indexOf(q) > -1;
      return matchCat && matchQ;
    });

    if (!filtered.length) {
      grid.innerHTML = '<div class="card" style="grid-column:1/-1; text-align:center; color:var(--text-muted);">Belum ada berita atau pengumuman yang sesuai pencarian.</div>';
      return;
    }

    grid.innerHTML = filtered.map(function (b) {
      return (
        '<article class="card card-hover">' +
          '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">' +
            '<span class="badge badge-primary">' + e(b.kategori) + '</span>' +
            '<span style="font-size:0.78rem; color:var(--text-muted);">' + D.formatTanggalID(b.tanggal) + '</span>' +
          '</div>' +
          '<h3 style="font-size:1.05rem; margin-bottom:8px;">' + e(b.judul) + '</h3>' +
          '<p style="font-size:0.88rem; color:var(--text-secondary); margin:0;">' + e(b.isi) + '</p>' +
        '</article>'
      );
    }).join('');
  }

  /* ========================================================================
     NAVIGASI PORTAL <-> DASHBOARD APARATUR
     ======================================================================== */
  function openAdminWorkspace(targetTab) {
    if (state.pekon.pin && !adminUnlocked) {
      openModal(
        'Masuk Ruang Kerja Aparatur',
        '<p style="font-size:0.88rem; color:var(--text-secondary);">Masukkan PIN akses aparatur Pekon Way Sindi Hanuan:</p>' +
        '<input type="password" id="pin-input-modal" class="form-control" placeholder="Masukkan PIN..." autofocus />',
        '<a href="index.html" class="btn btn-ghost">Kembali ke Beranda</a>' +
        '<button class="btn btn-primary" id="pin-submit">Masuk Dashboard</button>'
      );
      var verifyPin = function () {
        var val = byId('pin-input-modal').value;
        if (val === state.pekon.pin) {
          adminUnlocked = true;
          closeModal();
          enterAdmin(targetTab);
        } else {
          showToast('PIN tidak sesuai!', true);
        }
      };
      byId('pin-submit').onclick = verifyPin;
      byId('pin-input-modal').onkeydown = function (e) {
        if (e.key === 'Enter') verifyPin();
      };
      return;
    }
    enterAdmin(targetTab);
  }

  function enterAdmin(targetTab) {
    if (byId('public-portal')) byId('public-portal').classList.add('hidden');
    if (byId('admin-workspace')) byId('admin-workspace').classList.remove('hidden');
    if (byId('admin-brand-logo')) byId('admin-brand-logo').innerHTML = getLogoHTML();
    renderOperatorSelect();
    switchAdminTab(targetTab || activeTab || 'overview');
    window.scrollTo(0, 0);
  }

  function exitAdminToPublic() {
    window.location.href = 'index.html';
  }

  function renderOperatorSelect() {
    var sel = byId('active-operator-select');
    sel.innerHTML = state.aparatur.map(function (ap) {
      return '<option value="' + D.escapeHTML(ap.id) + '">Operator: ' + D.escapeHTML(ap.nama) + ' (' + D.escapeHTML(ap.jabatan) + ')</option>';
    }).join('');
    // Default ke Juru Tulis jika ada
    var juruTulis = state.aparatur.find(function (a) { return a.jabatan.toLowerCase().indexOf('juru tulis') > -1; });
    if (juruTulis) sel.value = juruTulis.id;
  }

  var TAB_TITLES = {
    'overview': ['Ringkasan Kerja Aparatur', 'Pantau pelayanan warga, pembuatan surat, dan progres pembangunan pekon'],
    'surat-otomatis': ['Generator Surat Otomatis', 'Buat surat keterangan & dinas resmi lengkap dengan Kop Surat dan penomoran otomatis'],
    'permohonan': ['Antrean Permohonan Surat Warga', 'Proses permohonan surat online atau loket langsung ke Generator Surat'],
    'agenda-surat': ['Buku Agenda Surat Keluar & Masuk', 'Arsip resmi persuratan dan catatan disposisi kantor pekon'],
    'penduduk': ['Buku Induk Data Penduduk', 'Database warga terintegrasi untuk isi otomatis surat keterangan'],
    'pembangunan': ['Pembangunan & APBPekon', 'Kelola program pembangunan fisik, pemberdayaan, dan realisasi anggaran'],
    'berita-admin': ['Berita, Pengumuman & Agenda', 'Terbitkan informasi resmi untuk tampil di Portal Publik Pekon'],
    'aduan-admin': ['Aspirasi & Pengaduan Masyarakat', 'Tindak lanjuti laporan dan usulan pembangunan dari warga'],
    'pengaturan': ['Aparatur & Pengaturan Sistem', 'Atur identitas Kop Surat, struktur aparatur, logo, PIN, dan backup data']
  };

  function switchAdminTab(tabName) {
    activeTab = tabName;
    var items = document.querySelectorAll('#admin-nav .sidebar-item');
    items.forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === tabName);
    });
    var sections = document.querySelectorAll('.admin-tab');
    sections.forEach(function (sec) {
      sec.classList.toggle('hidden', sec.id !== 'tab-' + tabName);
    });

    var info = TAB_TITLES[tabName] || ['Dashboard Aparatur', ''];
    byId('admin-page-title').textContent = info[0];
    byId('admin-page-sub').textContent = info[1];

    // Tutup drawer menu aparatur di HP/tablet setelah memilih tab
    if (byId('admin-sidebar')) {
      byId('admin-sidebar').classList.remove('open');
      if (byId('btn-admin-mobile-menu')) byId('btn-admin-mobile-menu').textContent = '☰ Menu';
    }

    if (tabName === 'overview') renderOverview();
    if (tabName === 'surat-otomatis') initLetterWorkspace();
    if (tabName === 'permohonan') renderPermohonanTable();
    if (tabName === 'agenda-surat') {
      renderSuratKeluarTable();
      renderSuratMasukTable();
    }
    if (tabName === 'penduduk') renderPendudukTable();
    if (tabName === 'pembangunan') {
      renderProyekTable();
      renderApbTable();
    }
    if (tabName === 'berita-admin') renderBeritaTable();
    if (tabName === 'aduan-admin') renderAduanTable();
    if (tabName === 'pengaturan') renderPengaturanTab();
  }

  /* ========================================================================
     TAB: OVERVIEW
     ======================================================================== */
  function renderOverview() {
    var e = D.escapeHTML;
    var waitingReq = state.permohonan.filter(function (r) { return r.status !== 'Selesai'; }).length;
    var avgProgress = state.pembangunan.length
      ? Math.round(state.pembangunan.reduce(function (a, b) { return a + (Number(b.progres) || 0); }, 0) / state.pembangunan.length)
      : 0;

    byId('admin-kpi-grid').innerHTML =
      '<div class="kpi-card"><div><div class="kpi-label">Total Penduduk</div><div class="kpi-value">' + state.penduduk.length + '</div><div style="font-size:0.76rem; color:var(--text-muted);">Terdaftar di Buku Induk</div></div><div class="kpi-icon" style="background:var(--primary-soft); color:var(--primary);">👥</div></div>' +
      '<div class="kpi-card"><div><div class="kpi-label">Surat Keluar Terbit</div><div class="kpi-value">' + state.suratKeluar.length + '</div><div style="font-size:0.76rem; color:var(--text-muted);">Tercatat di Buku Agenda</div></div><div class="kpi-icon" style="background:var(--info-soft); color:var(--info);">📄</div></div>' +
      '<div class="kpi-card"><div><div class="kpi-label">Permohonan Warga</div><div class="kpi-value">' + waitingReq + '</div><div style="font-size:0.76rem; color:var(--text-muted);">Menunggu diproses</div></div><div class="kpi-icon" style="background:var(--warning-soft); color:var(--warning);">📥</div></div>' +
      '<div class="kpi-card"><div><div class="kpi-label">Progres Pembangunan</div><div class="kpi-value">' + avgProgress + '%</div><div style="font-size:0.76rem; color:var(--text-muted);">' + state.pembangunan.length + ' Program Aktif</div></div><div class="kpi-icon" style="background:var(--success-soft); color:var(--success);">🏗️</div></div>';

    // Quick templates
    var popularIds = ['domisili', 'usaha', 'sktm', 'pengantar_ktp_kk', 'pengantar_skck', 'undangan_rapat'];
    byId('quick-template-list').innerHTML = popularIds.map(function (id) {
      var tpl = T.getTemplateById(id);
      return (
        '<button class="btn btn-outline" style="justify-content:flex-start; text-align:left; padding:10px 12px;" data-quick-tpl="' + e(tpl.id) + '">' +
          '<span>📝</span>' +
          '<div><div style="font-size:0.84rem; font-weight:700;">' + e(tpl.shortName) + '</div><div style="font-size:0.72rem; color:var(--text-muted);">Kode ' + e(tpl.code) + '</div></div>' +
        '</button>'
      );
    }).join('');

    document.querySelectorAll('[data-quick-tpl]').forEach(function (btn) {
      btn.onclick = function () {
        letterDraft.templateId = btn.getAttribute('data-quick-tpl');
        letterDraft.fields = {};
        letterDraft.linkedRequestId = null;
        letterDraft.nomorSurat = '';
        switchAdminTab('surat-otomatis');
      };
    });

    // Recent Requests
    var pendingReqs = state.permohonan.slice(0, 4);
    if (!pendingReqs.length) {
      byId('overview-recent-requests').innerHTML = '<p style="color:var(--text-muted); font-size:0.86rem;">Belum ada permohonan warga.</p>';
    } else {
      byId('overview-recent-requests').innerHTML = pendingReqs.map(function (r) {
        var badge = r.status === 'Selesai' ? 'badge-success' : (r.status === 'Diproses' ? 'badge-info' : 'badge-warning');
        return (
          '<div style="display:flex; justify-content:space-between; align-items:center; gap:10px; padding:10px 0; border-bottom:1px solid var(--border);">' +
            '<div>' +
              '<div style="font-weight:700; font-size:0.88rem;">' + e(r.nama) + ' <span class="badge ' + badge + '">' + e(r.status) + '</span></div>' +
              '<div style="font-size:0.78rem; color:var(--text-muted);">' + e(r.jenisSurat) + ' • ' + e(r.keperluan) + '</div>' +
            '</div>' +
            (r.status !== 'Selesai'
              ? '<button class="btn btn-primary btn-sm" data-process-req="' + e(r.id) + '">Proses</button>'
              : '<span style="font-size:0.78rem; color:var(--success); font-weight:600;">✓ Selesai</span>') +
          '</div>'
        );
      }).join('');
      document.querySelectorAll('[data-process-req]').forEach(function (btn) {
        btn.onclick = function () {
          processPermohonanToLetter(btn.getAttribute('data-process-req'));
        };
      });
    }

    // Recent Outgoing Letters
    var recentLetters = state.suratKeluar.slice().reverse().slice(0, 5);
    byId('overview-recent-letters').innerHTML =
      '<table><thead><tr><th>Nomor Surat</th><th>Tanggal</th><th>Jenis Surat</th><th>Pemohon / Tujuan</th><th>Penandatangan</th></tr></thead><tbody>' +
      recentLetters.map(function (sk) {
        return '<tr><td><strong>' + e(sk.nomor) + '</strong></td><td>' + D.formatTanggalID(sk.tanggal) + '</td><td>' + e(sk.jenisSurat) + '</td><td>' + e(sk.pemohon) + '</td><td>' + e(sk.penandatangan) + '</td></tr>';
      }).join('') +
      '</tbody></table>';
  }

  /* ========================================================================
     TAB: GENERATOR SURAT OTOMATIS
     ======================================================================== */
  var letterWorkspaceBound = false;

  function initLetterWorkspace() {
    var e = D.escapeHTML;
    var tplSel = byId('surat-template-select');
    tplSel.innerHTML = T.LETTER_TEMPLATES.map(function (tpl) {
      return '<option value="' + e(tpl.id) + '">' + e(tpl.name) + ' (Kode ' + e(tpl.code) + ')</option>';
    }).join('');
    tplSel.value = letterDraft.templateId;

    var signerSel = byId('surat-penandatangan');
    var signers = state.aparatur.filter(function (a) { return a.isPeratin || a.canSign; });
    if (!signers.length) signers = state.aparatur;
    signerSel.innerHTML = signers.map(function (ap) {
      return '<option value="' + e(ap.id) + '">' + e(ap.nama) + ' — ' + e(ap.jabatan) + '</option>';
    }).join('');
    if (!signers.some(function (a) { return a.id === letterDraft.signerId; })) {
      letterDraft.signerId = signers[0] ? signers[0].id : '';
    }
    signerSel.value = letterDraft.signerId;

    var tpl = T.getTemplateById(letterDraft.templateId);
    if (!letterDraft.nomorSurat) {
      letterDraft.nomorSurat = T.generateLetterNumber(tpl.code, state, letterDraft.tanggal);
    }
    byId('surat-nomor').value = letterDraft.nomorSurat;
    byId('surat-tanggal').value = letterDraft.tanggal;
    if (byId('surat-paper-size')) byId('surat-paper-size').value = letterDraft.paperSize;
    if (byId('surat-font-family')) byId('surat-font-family').value = letterDraft.fontFamily;
    if (byId('surat-font-size')) byId('surat-font-size').value = letterDraft.fontSize;

    renderDynamicLetterFields();
    renderLetterPreview();

    if (!letterWorkspaceBound) {
      letterWorkspaceBound = true;
      bindLetterWorkspaceEvents();
    }
  }

  function renderDynamicLetterFields() {
    var e = D.escapeHTML;
    var tpl = T.getTemplateById(letterDraft.templateId);
    var wrap = byId('surat-dynamic-fields');

    var html = '<div class="form-grid">';
    tpl.fields.forEach(function (fld) {
      var val = letterDraft.fields[fld.key] !== undefined ? letterDraft.fields[fld.key] : '';
      var cls = 'form-group' + (fld.full ? ' full' : '');
      html += '<div class="' + cls + '">';
      html += '<label class="form-label" for="lf-' + e(fld.key) + '">' + e(fld.label) + (fld.required ? ' *' : '') + '</label>';

      if (fld.type === 'select') {
        html += '<select class="form-control letter-field-input" id="lf-' + e(fld.key) + '" data-field="' + e(fld.key) + '">';
        fld.options.forEach(function (opt) {
          var selected = (val || fld.options[0]) === opt ? ' selected' : '';
          html += '<option value="' + e(opt) + '"' + selected + '>' + e(opt) + '</option>';
        });
        html += '</select>';
        if (letterDraft.fields[fld.key] === undefined && fld.options.length) {
          letterDraft.fields[fld.key] = fld.options[0];
        }
      } else if (fld.type === 'textarea') {
        html += '<textarea class="form-control letter-field-input" id="lf-' + e(fld.key) + '" data-field="' + e(fld.key) + '" placeholder="' + e(fld.placeholder || '') + '">' + e(val) + '</textarea>';
      } else {
        html += '<input class="form-control letter-field-input" id="lf-' + e(fld.key) + '" data-field="' + e(fld.key) + '" type="text" value="' + e(val) + '" placeholder="' + e(fld.placeholder || '') + '" />';
      }
      html += '</div>';
    });
    html += '</div>';
    wrap.innerHTML = html;

    wrap.querySelectorAll('.letter-field-input').forEach(function (el) {
      var evName = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evName, function () {
        letterDraft.fields[el.getAttribute('data-field')] = el.value;
        renderLetterPreview();
      });
    });
  }

  function renderLetterPreview() {
    var tpl = T.getTemplateById(letterDraft.templateId);
    var signer = state.aparatur.find(function (a) { return a.id === letterDraft.signerId; }) || state.aparatur[0];
    var html = T.renderLetterSheet(tpl, letterDraft.fields, {
      nomorSurat: letterDraft.nomorSurat,
      tanggal: letterDraft.tanggal,
      signer: signer
    }, state);

    var previewEl = byId('letter-a4-preview');
    previewEl.innerHTML = html;
    var isF4 = letterDraft.paperSize === 'F4';
    previewEl.classList.toggle('f4-sheet', isF4);
    previewEl.style.fontFamily = letterDraft.fontFamily || "'Times New Roman', Times, serif";
    previewEl.style.fontSize = letterDraft.fontSize || '11.5pt';

    if (byId('preview-paper-title')) {
      byId('preview-paper-title').textContent = isF4
        ? 'Pratinjau Kertas F4 / Folio (215 × 330 mm)'
        : 'Pratinjau Kertas A4 Resmi (210 × 297 mm)';
    }
    var actionsBar = document.querySelector('.letter-preview-actions');
    if (actionsBar) {
      actionsBar.style.maxWidth = isF4 ? '215mm' : '210mm';
    }
  }

  function fillLetterFromResident(res) {
    var ttl = (res.tempatLahir || '') + (res.tanggalLahir ? ', ' + D.formatTanggalID(res.tanggalLahir) : '');
    var fullAddress = (res.alamat || '') + (res.pemangku ? ', ' + res.pemangku : '') + ', ' + state.pekon.namaPekon;

    var mapping = {
      nama: res.nama,
      nik: res.nik,
      noKk: res.noKk,
      ttl: ttl,
      jk: res.jenisKelamin,
      agama: res.agama,
      statusKawin: res.statusKawin,
      pekerjaan: res.pekerjaan,
      alamat: fullAddress,
      alamatUsaha: fullAddress,
      namaAyah: res.jenisKelamin === 'Laki-laki' ? res.nama : (letterDraft.fields.namaAyah || ''),
      namaIbu: res.jenisKelamin === 'Perempuan' ? res.nama : (letterDraft.fields.namaIbu || '')
    };

    Object.keys(mapping).forEach(function (k) {
      if (mapping[k]) letterDraft.fields[k] = mapping[k];
    });

    renderDynamicLetterFields();
    renderLetterPreview();
    showToast('Data warga "' + res.nama + '" berhasil diisikan ke surat.');
  }

  function saveCurrentLetterToAgenda() {
    var tpl = T.getTemplateById(letterDraft.templateId);
    var signer = state.aparatur.find(function (a) { return a.id === letterDraft.signerId; }) || state.aparatur[0];
    var f = letterDraft.fields;

    var pemohonName = f.nama || f.namaBayi || f.namaPetugas || f.kepada || 'Umum';
    var perihal = f.keperluan || f.perihal || f.judulCustom || tpl.name;

    var record = {
      id: 'sk-' + Date.now(),
      nomor: letterDraft.nomorSurat,
      tanggal: letterDraft.tanggal,
      templateId: tpl.id,
      jenisSurat: tpl.name,
      pemohon: pemohonName,
      nik: f.nik || '-',
      perihal: perihal,
      penandatangan: signer ? signer.nama : '-',
      jabatanPenandatangan: signer ? signer.jabatan : '-',
      paperSize: letterDraft.paperSize,
      fontFamily: letterDraft.fontFamily,
      fontSize: letterDraft.fontSize,
      fields: Object.assign({}, f)
    };

    state.suratKeluar.push(record);

    if (letterDraft.linkedRequestId) {
      var req = state.permohonan.find(function (r) { return r.id === letterDraft.linkedRequestId; });
      if (req) req.status = 'Selesai';
      letterDraft.linkedRequestId = null;
    }

    persist();
    // Siapkan nomor berikutnya
    letterDraft.nomorSurat = T.generateLetterNumber(tpl.code, state, letterDraft.tanggal);
    byId('surat-nomor').value = letterDraft.nomorSurat;
    showToast('Surat "' + record.nomor + '" tersimpan ke Buku Agenda Surat Keluar.');
    return record;
  }

  function printSheetHTML(sheetHTML, opts) {
    var o = opts || {};
    var paperSize = o.paperSize || letterDraft.paperSize || 'A4';
    var fontFamily = o.fontFamily || letterDraft.fontFamily || "'Times New Roman', Times, serif";
    var fontSize = o.fontSize || letterDraft.fontSize || '11.5pt';
    var isF4 = paperSize === 'F4';

    var styleTag = byId('dynamic-print-page-style');
    if (!styleTag) {
      styleTag = document.createElement('style');
      styleTag.id = 'dynamic-print-page-style';
      document.head.appendChild(styleTag);
    }
    styleTag.textContent = '@media print { @page { size: ' + (isF4 ? '215mm 330mm' : 'A4 portrait') + '; margin: 0; } }';

    var printRoot = byId('print-root');
    printRoot.innerHTML =
      '<div class="a4-sheet' + (isF4 ? ' f4-sheet' : '') + '" style="font-family:' + D.escapeHTML(fontFamily) + '; font-size:' + D.escapeHTML(fontSize) + ';">' +
        sheetHTML +
      '</div>';
    window.print();
  }

  function bindLetterWorkspaceEvents() {
    byId('surat-template-select').addEventListener('change', function (e) {
      letterDraft.templateId = e.target.value;
      var tpl = T.getTemplateById(letterDraft.templateId);
      letterDraft.nomorSurat = T.generateLetterNumber(tpl.code, state, letterDraft.tanggal);
      byId('surat-nomor').value = letterDraft.nomorSurat;
      renderDynamicLetterFields();
      renderLetterPreview();
    });

    byId('surat-nomor').addEventListener('input', function (e) {
      letterDraft.nomorSurat = e.target.value;
      renderLetterPreview();
    });

    byId('surat-tanggal').addEventListener('change', function (e) {
      letterDraft.tanggal = e.target.value;
      renderLetterPreview();
    });

    byId('surat-penandatangan').addEventListener('change', function (e) {
      letterDraft.signerId = e.target.value;
      renderLetterPreview();
    });

    if (byId('surat-paper-size')) {
      byId('surat-paper-size').addEventListener('change', function (e) {
        letterDraft.paperSize = e.target.value;
        renderLetterPreview();
      });
    }

    if (byId('surat-font-family')) {
      byId('surat-font-family').addEventListener('change', function (e) {
        letterDraft.fontFamily = e.target.value;
        renderLetterPreview();
      });
    }

    if (byId('surat-font-size')) {
      byId('surat-font-size').addEventListener('change', function (e) {
        letterDraft.fontSize = e.target.value;
        renderLetterPreview();
      });
    }

    byId('btn-regen-nomor').addEventListener('click', function () {
      var tpl = T.getTemplateById(letterDraft.templateId);
      letterDraft.nomorSurat = T.generateLetterNumber(tpl.code, state, letterDraft.tanggal);
      byId('surat-nomor').value = letterDraft.nomorSurat;
      renderLetterPreview();
    });

    // Autocomplete warga
    var searchInput = byId('surat-cari-warga');
    var resultsBox = byId('surat-warga-results');

    searchInput.addEventListener('input', function () {
      var q = searchInput.value.trim().toLowerCase();
      if (!q) {
        resultsBox.classList.add('hidden');
        return;
      }
      var matches = state.penduduk.filter(function (w) {
        return w.nama.toLowerCase().indexOf(q) > -1 || (w.nik && w.nik.indexOf(q) > -1);
      }).slice(0, 8);

      if (!matches.length) {
        resultsBox.innerHTML = '<div class="autocomplete-item" style="color:var(--text-muted);">Warga tidak ditemukan di buku penduduk. Silakan ketik manual di bawah.</div>';
      } else {
        resultsBox.innerHTML = matches.map(function (w) {
          return '<div class="autocomplete-item" data-pick-res="' + D.escapeHTML(w.id) + '">' +
            '<strong>' + D.escapeHTML(w.nama) + '</strong> <span style="color:var(--text-muted);">(' + D.escapeHTML(w.nik) + ')</span><br/>' +
            '<span style="font-size:0.76rem; color:var(--text-secondary);">' + D.escapeHTML(w.pemangku) + ' • ' + D.escapeHTML(w.pekerjaan) + '</span>' +
          '</div>';
        }).join('');
      }
      resultsBox.classList.remove('hidden');

      resultsBox.querySelectorAll('[data-pick-res]').forEach(function (item) {
        item.onclick = function () {
          var res = state.penduduk.find(function (w) { return w.id === item.getAttribute('data-pick-res'); });
          if (res) fillLetterFromResident(res);
          searchInput.value = '';
          resultsBox.classList.add('hidden');
        };
      });
    });

    document.addEventListener('click', function (e) {
      if (!searchInput.contains(e.target) && !resultsBox.contains(e.target)) {
        resultsBox.classList.add('hidden');
      }
    });

    byId('btn-simpan-cetak-surat').addEventListener('click', function () {
      var currentHTML = byId('letter-a4-preview').innerHTML;
      saveCurrentLetterToAgenda();
      printSheetHTML(currentHTML);
    });

    byId('btn-simpan-agenda-only').addEventListener('click', function () {
      saveCurrentLetterToAgenda();
    });

    byId('btn-preview-print-only').addEventListener('click', function () {
      printSheetHTML(byId('letter-a4-preview').innerHTML);
    });

    byId('btn-export-word').addEventListener('click', function () {
      var tpl = T.getTemplateById(letterDraft.templateId);
      var pemohon = (letterDraft.fields.nama || letterDraft.fields.namaBayi || letterDraft.fields.namaPetugas || 'Pekon').replace(/[^a-z0-9]/gi, '_');
      var fname = tpl.shortName.replace(/[^a-z0-9]/gi, '_') + '_' + pemohon;
      T.exportToWordDoc(fname, byId('letter-a4-preview').innerHTML, {
        paperSize: letterDraft.paperSize,
        fontFamily: letterDraft.fontFamily,
        fontSize: letterDraft.fontSize
      });
      showToast('File Word (.doc) ukuran ' + letterDraft.paperSize + ' sedang diunduh.');
    });

    byId('btn-reset-surat').addEventListener('click', function () {
      letterDraft.fields = {};
      letterDraft.linkedRequestId = null;
      renderDynamicLetterFields();
      renderLetterPreview();
    });
  }

  /* ========================================================================
     TAB: PERMOHONAN ONLINE WARGA
     ======================================================================== */
  function processPermohonanToLetter(reqId) {
    var req = state.permohonan.find(function (r) { return r.id === reqId; });
    if (!req) return;
    req.status = 'Diproses';
    persist();

    letterDraft.templateId = req.templateId || 'domisili';
    letterDraft.linkedRequestId = req.id;
    letterDraft.fields = {};
    var tpl = T.getTemplateById(letterDraft.templateId);
    letterDraft.nomorSurat = T.generateLetterNumber(tpl.code, state, letterDraft.tanggal);

    var matchedRes = state.penduduk.find(function (w) { return w.nik === req.nik; });
    if (matchedRes) {
      fillLetterFromResident(matchedRes);
    } else {
      letterDraft.fields.nama = req.nama;
      letterDraft.fields.nik = req.nik;
      letterDraft.fields.alamat = req.pemangku + ', ' + state.pekon.namaPekon;
    }
    letterDraft.fields.keperluan = req.keperluan;

    switchAdminTab('surat-otomatis');
    showToast('Data permohonan ' + req.id + ' siap dibuatkan surat.');
  }

  function renderPermohonanTable() {
    var e = D.escapeHTML;
    var filterStatus = byId('filter-permohonan-status').value;
    var rows = state.permohonan.filter(function (r) {
      return filterStatus === 'all' || r.status === filterStatus;
    });

    if (!rows.length) {
      byId('table-permohonan-wrap').innerHTML = '<div style="padding:24px; text-align:center; color:var(--text-muted);">Belum ada permohonan pada filter ini.</div>';
      return;
    }

    byId('table-permohonan-wrap').innerHTML =
      '<table><thead><tr><th>Kode</th><th>Tanggal</th><th>Pemohon &amp; NIK</th><th>Jenis Surat</th><th>Keperluan</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
      rows.map(function (r) {
        var badge = r.status === 'Selesai' ? 'badge-success' : (r.status === 'Diproses' ? 'badge-info' : 'badge-warning');
        return (
          '<tr>' +
            '<td><strong>' + e(r.id) + '</strong></td>' +
            '<td>' + D.formatTanggalID(r.tanggal) + '</td>' +
            '<td><strong>' + e(r.nama) + '</strong><br/><span style="font-size:0.76rem; color:var(--text-muted);">NIK: ' + e(r.nik) + ' • WA: ' + e(r.hp) + '</span></td>' +
            '<td>' + e(r.jenisSurat) + '<br/><span style="font-size:0.76rem; color:var(--text-muted);">' + e(r.pemangku) + '</span></td>' +
            '<td>' + e(r.keperluan) + '</td>' +
            '<td><span class="badge ' + badge + '">' + e(r.status) + '</span></td>' +
            '<td style="white-space:nowrap;">' +
              '<button class="btn btn-primary btn-sm" data-req-proc="' + e(r.id) + '">Buat Surat</button> ' +
              (r.status !== 'Selesai' ? '<button class="btn btn-outline btn-sm" data-req-done="' + e(r.id) + '">✓</button> ' : '') +
              '<button class="btn btn-ghost btn-sm" data-req-del="' + e(r.id) + '">🗑️</button>' +
            '</td>' +
          '</tr>'
        );
      }).join('') +
      '</tbody></table>';

    document.querySelectorAll('[data-req-proc]').forEach(function (b) {
      b.onclick = function () { processPermohonanToLetter(b.getAttribute('data-req-proc')); };
    });
    document.querySelectorAll('[data-req-done]').forEach(function (b) {
      b.onclick = function () {
        var r = state.permohonan.find(function (x) { return x.id === b.getAttribute('data-req-done'); });
        if (r) { r.status = 'Selesai'; persist(); renderPermohonanTable(); showToast('Permohonan ditandai selesai.'); }
      };
    });
    document.querySelectorAll('[data-req-del]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-req-del');
        state.permohonan = state.permohonan.filter(function (x) { return x.id !== id; });
        persist();
        renderPermohonanTable();
      };
    });
  }

  /* ========================================================================
     TAB: BUKU AGENDA SURAT KELUAR & MASUK
     ======================================================================== */
  function renderSuratKeluarTable() {
    var e = D.escapeHTML;
    var q = (byId('search-surat-keluar').value || '').trim().toLowerCase();
    var list = state.suratKeluar.slice().reverse().filter(function (sk) {
      if (!q) return true;
      return (sk.nomor + ' ' + sk.pemohon + ' ' + sk.jenisSurat + ' ' + sk.perihal).toLowerCase().indexOf(q) > -1;
    });

    if (!list.length) {
      byId('table-surat-keluar-wrap').innerHTML = '<div style="padding:24px; text-align:center; color:var(--text-muted);">Belum ada arsip surat keluar.</div>';
      return;
    }

    byId('table-surat-keluar-wrap').innerHTML =
      '<table><thead><tr><th>Nomor Surat</th><th>Tanggal</th><th>Jenis Surat</th><th>Pemohon / Tujuan</th><th>Perihal</th><th>Aksi</th></tr></thead><tbody>' +
      list.map(function (sk) {
        return (
          '<tr>' +
            '<td><strong>' + e(sk.nomor) + '</strong></td>' +
            '<td>' + D.formatTanggalID(sk.tanggal) + '</td>' +
            '<td>' + e(sk.jenisSurat) + '</td>' +
            '<td>' + e(sk.pemohon) + '</td>' +
            '<td>' + e(sk.perihal) + '</td>' +
            '<td style="white-space:nowrap;">' +
              '<button class="btn btn-outline btn-sm" data-sk-print="' + e(sk.id) + '" title="Lihat &amp; Cetak Ulang">🖨️ Cetak</button> ' +
              '<button class="btn btn-outline btn-sm" data-sk-word="' + e(sk.id) + '" title="Unduh Word">📄 Word</button> ' +
              '<button class="btn btn-ghost btn-sm" data-sk-del="' + e(sk.id) + '" title="Hapus">🗑️</button>' +
            '</td>' +
          '</tr>'
        );
      }).join('') +
      '</tbody></table>';

    var buildArchivedSheet = function (sk) {
      var tpl = T.getTemplateById(sk.templateId);
      var signer = state.aparatur.find(function (a) { return a.nama === sk.penandatangan; }) || {
        nama: sk.penandatangan,
        jabatan: sk.jabatanPenandatangan || 'Peratin',
        isPeratin: (sk.jabatanPenandatangan || '').toLowerCase() === 'peratin'
      };
      return T.renderLetterSheet(tpl, sk.fields || {}, {
        nomorSurat: sk.nomor,
        tanggal: sk.tanggal,
        signer: signer
      }, state);
    };

    document.querySelectorAll('[data-sk-print]').forEach(function (b) {
      b.onclick = function () {
        var sk = state.suratKeluar.find(function (x) { return x.id === b.getAttribute('data-sk-print'); });
        if (sk) {
          printSheetHTML(buildArchivedSheet(sk), {
            paperSize: sk.paperSize || letterDraft.paperSize,
            fontFamily: sk.fontFamily || letterDraft.fontFamily,
            fontSize: sk.fontSize || letterDraft.fontSize
          });
        }
      };
    });

    document.querySelectorAll('[data-sk-word]').forEach(function (b) {
      b.onclick = function () {
        var sk = state.suratKeluar.find(function (x) { return x.id === b.getAttribute('data-sk-word'); });
        if (sk) {
          T.exportToWordDoc('Arsip_' + sk.pemohon.replace(/[^a-z0-9]/gi, '_'), buildArchivedSheet(sk), {
            paperSize: sk.paperSize || letterDraft.paperSize,
            fontFamily: sk.fontFamily || letterDraft.fontFamily,
            fontSize: sk.fontSize || letterDraft.fontSize
          });
        }
      };
    });

    document.querySelectorAll('[data-sk-del]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-sk-del');
        state.suratKeluar = state.suratKeluar.filter(function (x) { return x.id !== id; });
        persist();
        renderSuratKeluarTable();
        showToast('Arsip surat keluar dihapus.');
      };
    });
  }

  function renderSuratMasukTable() {
    var e = D.escapeHTML;
    var q = (byId('search-surat-masuk').value || '').trim().toLowerCase();
    var list = state.suratMasuk.slice().reverse().filter(function (sm) {
      if (!q) return true;
      return (sm.nomorAsal + ' ' + sm.pengirim + ' ' + sm.perihal + ' ' + sm.disposisi).toLowerCase().indexOf(q) > -1;
    });

    if (!list.length) {
      byId('table-surat-masuk-wrap').innerHTML = '<div style="padding:24px; text-align:center; color:var(--text-muted);">Belum ada catatan surat masuk.</div>';
      return;
    }

    byId('table-surat-masuk-wrap').innerHTML =
      '<table><thead><tr><th>No. Surat Asal</th><th>Tgl Terima</th><th>Pengirim</th><th>Perihal</th><th>Disposisi</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
      list.map(function (sm) {
        var badge = sm.status === 'Selesai' ? 'badge-success' : (sm.status === 'Ditindaklanjuti' ? 'badge-info' : 'badge-warning');
        return (
          '<tr>' +
            '<td><strong>' + e(sm.nomorAsal) + '</strong><br/><span style="font-size:0.75rem; color:var(--text-muted);">Tgl Surat: ' + D.formatTanggalID(sm.tanggalSurat) + '</span></td>' +
            '<td>' + D.formatTanggalID(sm.tanggalTerima) + '</td>' +
            '<td>' + e(sm.pengirim) + '</td>' +
            '<td>' + e(sm.perihal) + '</td>' +
            '<td>' + e(sm.disposisi) + '</td>' +
            '<td><span class="badge ' + badge + '">' + e(sm.status) + '</span></td>' +
            '<td style="white-space:nowrap;">' +
              '<button class="btn btn-outline btn-sm" data-sm-edit="' + e(sm.id) + '">Disposisi</button> ' +
              '<button class="btn btn-ghost btn-sm" data-sm-del="' + e(sm.id) + '">🗑️</button>' +
            '</td>' +
          '</tr>'
        );
      }).join('') +
      '</tbody></table>';

    document.querySelectorAll('[data-sm-edit]').forEach(function (b) {
      b.onclick = function () { openSuratMasukModal(b.getAttribute('data-sm-edit')); };
    });
    document.querySelectorAll('[data-sm-del]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-sm-del');
        state.suratMasuk = state.suratMasuk.filter(function (x) { return x.id !== id; });
        persist();
        renderSuratMasukTable();
      };
    });
  }

  function openSuratMasukModal(editId) {
    var e = D.escapeHTML;
    var item = editId ? state.suratMasuk.find(function (x) { return x.id === editId; }) : null;
    openModal(
      item ? 'Edit / Disposisi Surat Masuk' : 'Catat Surat Masuk Baru',
      '<div class="form-grid">' +
        '<div class="form-group"><label class="form-label">Nomor Surat Asal</label><input class="form-control" id="sm-nomor" value="' + e(item ? item.nomorAsal : '') + '" /></div>' +
        '<div class="form-group"><label class="form-label">Pengirim / Instansi</label><input class="form-control" id="sm-pengirim" value="' + e(item ? item.pengirim : '') + '" /></div>' +
        '<div class="form-group"><label class="form-label">Tanggal Surat</label><input type="date" class="form-control" id="sm-tgl-surat" value="' + e(item ? item.tanggalSurat : D.getTodayISO()) + '" /></div>' +
        '<div class="form-group"><label class="form-label">Tanggal Diterima</label><input type="date" class="form-control" id="sm-tgl-terima" value="' + e(item ? item.tanggalTerima : D.getTodayISO()) + '" /></div>' +
        '<div class="form-group full"><label class="form-label">Perihal Surat</label><input class="form-control" id="sm-perihal" value="' + e(item ? item.perihal : '') + '" /></div>' +
        '<div class="form-group"><label class="form-label">Disposisi Kepada</label><input class="form-control" id="sm-disposisi" value="' + e(item ? item.disposisi : 'Juru Tulis / Kasi terkait') + '" /></div>' +
        '<div class="form-group"><label class="form-label">Status</label><select class="form-control" id="sm-status">' +
          ['Diterima', 'Didisposisi', 'Ditindaklanjuti', 'Selesai'].map(function (st) {
            return '<option value="' + st + '"' + (item && item.status === st ? ' selected' : '') + '>' + st + '</option>';
          }).join('') +
        '</select></div>' +
      '</div>',
      '<button class="btn btn-ghost" id="sm-cancel">Batal</button><button class="btn btn-primary" id="sm-save">Simpan</button>'
    );

    byId('sm-cancel').onclick = closeModal;
    byId('sm-save').onclick = function () {
      var data = {
        id: item ? item.id : 'sm-' + Date.now(),
        nomorAsal: byId('sm-nomor').value.trim(),
        pengirim: byId('sm-pengirim').value.trim(),
        tanggalSurat: byId('sm-tgl-surat').value,
        tanggalTerima: byId('sm-tgl-terima').value,
        perihal: byId('sm-perihal').value.trim(),
        disposisi: byId('sm-disposisi').value.trim(),
        status: byId('sm-status').value
      };
      if (!data.nomorAsal || !data.pengirim) {
        showToast('Nomor surat dan pengirim wajib diisi.', true);
        return;
      }
      if (item) {
        Object.assign(item, data);
      } else {
        state.suratMasuk.push(data);
      }
      persist();
      closeModal();
      renderSuratMasukTable();
      showToast('Surat masuk berhasil disimpan.');
    };
  }

  /* ========================================================================
     TAB: DATA PENDUDUK
     ======================================================================== */
  function getFilteredPenduduk() {
    var filterSel = byId('filter-penduduk-pemangku');
    var ekoSel = byId('filter-penduduk-ekonomi');
    var q = byId('search-penduduk') ? (byId('search-penduduk').value || '').trim().toLowerCase() : '';
    var pmFilter = filterSel ? filterSel.value : 'all';
    var ekoFilter = ekoSel ? ekoSel.value : 'all';

    return state.penduduk.filter(function (w) {
      var matchPm = pmFilter === 'all' || w.pemangku === pmFilter;
      var statusEko = w.statusEkonomi || 'Mampu';
      var matchEko = ekoFilter === 'all' || statusEko === ekoFilter;
      var matchQ = !q || (w.nik + ' ' + w.noKk + ' ' + w.nama + ' ' + w.pekerjaan + ' ' + w.pemangku + ' ' + statusEko).toLowerCase().indexOf(q) > -1;
      return matchPm && matchEko && matchQ;
    });
  }

  function renderPendudukTable() {
    var e = D.escapeHTML;
    var filterSel = byId('filter-penduduk-pemangku');
    var ekoSel = byId('filter-penduduk-ekonomi');
    if (!filterSel.options.length) {
      filterSel.innerHTML = '<option value="all">Semua Pemangku</option>' +
        state.pekon.pemangkuList.map(function (pm) { return '<option value="' + e(pm) + '">' + e(pm) + '</option>'; }).join('');
    }

    var ekoFilter = ekoSel ? ekoSel.value : 'all';
    var pillsWrap = byId('penduduk-ekonomi-pills');
    if (pillsWrap) {
      var cntAll = state.penduduk.length;
      var cntMampu = state.penduduk.filter(function (w) { return (w.statusEkonomi || 'Mampu') === 'Mampu'; }).length;
      var cntKurang = state.penduduk.filter(function (w) { return w.statusEkonomi === 'Kurang Mampu'; }).length;
      var cntRentan = state.penduduk.filter(function (w) { return w.statusEkonomi === 'Rentan / Penerima Bantuan'; }).length;
      var pillItems = [
        { val: 'all', label: 'Semua Warga (' + cntAll + ')' },
        { val: 'Mampu', label: '🟢 Mampu (' + cntMampu + ')' },
        { val: 'Kurang Mampu', label: '🟡 Kurang Mampu (' + cntKurang + ')' },
        { val: 'Rentan / Penerima Bantuan', label: '🔴 Rentan / Penerima Bantuan (' + cntRentan + ')' }
      ];
      pillsWrap.innerHTML = pillItems.map(function (item) {
        return '<button type="button" class="filter-pill' + (ekoFilter === item.val ? ' active' : '') + '" data-eko-pill="' + e(item.val) + '">' + e(item.label) + '</button>';
      }).join('');
      pillsWrap.querySelectorAll('[data-eko-pill]').forEach(function (btn) {
        btn.onclick = function () {
          if (ekoSel) ekoSel.value = btn.getAttribute('data-eko-pill');
          renderPendudukTable();
        };
      });
    }

    var list = getFilteredPenduduk();

    if (!list.length) {
      byId('table-penduduk-wrap').innerHTML = '<div style="padding:24px; text-align:center; color:var(--text-muted);">Data penduduk tidak ditemukan untuk filter ini.</div>';
      return;
    }

    byId('table-penduduk-wrap').innerHTML =
      '<table><thead><tr><th>NIK / No. KK</th><th>Nama Lengkap</th><th>TTL &amp; JK</th><th>Pekerjaan</th><th>Pemangku</th><th>Aksi</th></tr></thead><tbody>' +
      list.map(function (w) {
        var stEko = w.statusEkonomi || 'Mampu';
        var ekoBadge = stEko === 'Mampu' ? 'badge-success' : (stEko === 'Kurang Mampu' ? 'badge-warning' : 'badge-danger');
        return (
          '<tr>' +
            '<td><strong>' + e(w.nik) + '</strong><br/><span style="font-size:0.75rem; color:var(--text-muted);">KK: ' + e(w.noKk || '-') + '</span></td>' +
            '<td><strong>' + e(w.nama) + '</strong><br/><span class="badge ' + ekoBadge + '" style="font-size:0.7rem;">' + e(stEko) + '</span></td>' +
            '<td>' + e(w.tempatLahir) + ', ' + D.formatTanggalID(w.tanggalLahir) + '<br/><span style="font-size:0.76rem; color:var(--text-muted);">' + e(w.jenisKelamin) + ' • ' + e(w.agama) + '</span></td>' +
            '<td>' + e(w.pekerjaan) + '</td>' +
            '<td>' + e(w.pemangku) + ' (RT ' + e(w.rt || '001') + ')</td>' +
            '<td style="white-space:nowrap;">' +
              '<button class="btn btn-primary btn-sm" data-res-surat="' + e(w.id) + '">Buat Surat</button> ' +
              '<button class="btn btn-outline btn-sm" data-res-edit="' + e(w.id) + '">Edit</button> ' +
              '<button class="btn btn-ghost btn-sm" data-res-del="' + e(w.id) + '">🗑️</button>' +
            '</td>' +
          '</tr>'
        );
      }).join('') +
      '</tbody></table>';

    document.querySelectorAll('[data-res-surat]').forEach(function (b) {
      b.onclick = function () {
        var res = state.penduduk.find(function (w) { return w.id === b.getAttribute('data-res-surat'); });
        if (res) {
          letterDraft.fields = {};
          letterDraft.linkedRequestId = null;
          fillLetterFromResident(res);
          switchAdminTab('surat-otomatis');
        }
      };
    });
    document.querySelectorAll('[data-res-edit]').forEach(function (b) {
      b.onclick = function () { openPendudukModal(b.getAttribute('data-res-edit')); };
    });
    document.querySelectorAll('[data-res-del]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-res-del');
        state.penduduk = state.penduduk.filter(function (w) { return w.id !== id; });
        persist();
        renderPendudukTable();
        showToast('Data penduduk dihapus.');
      };
    });
  }

  function openPendudukModal(editId) {
    var e = D.escapeHTML;
    var w = editId ? state.penduduk.find(function (x) { return x.id === editId; }) : null;
    var todayISO = D.getTodayISO();
    openModal(
      w ? 'Edit Data Penduduk' : 'Tambah Penduduk Baru',
      '<div id="p-form-error" class="hidden" style="background:var(--danger-soft); color:var(--danger); border:1px solid #fecaca; padding:10px 12px; border-radius:6px; font-size:0.84rem; margin-bottom:12px; font-weight:600;"></div>' +
      '<div class="form-grid">' +
        '<div class="form-group">' +
          '<label class="form-label" for="p-nik">NIK (Wajib 16 Digit Angka) *</label>' +
          '<input class="form-control" id="p-nik" inputmode="numeric" maxlength="16" placeholder="16 digit angka (mis. 181303...)" value="' + e(w ? w.nik : '') + '" />' +
          '<span id="p-nik-hint" style="font-size:0.74rem; color:var(--text-muted);"></span>' +
        '</div>' +
        '<div class="form-group">' +
          '<label class="form-label" for="p-kk">Nomor KK (Wajib 16 Digit Angka) *</label>' +
          '<input class="form-control" id="p-kk" inputmode="numeric" maxlength="16" placeholder="16 digit angka (mis. 181303...)" value="' + e(w ? w.noKk : '') + '" />' +
          '<span id="p-kk-hint" style="font-size:0.74rem; color:var(--text-muted);"></span>' +
        '</div>' +
        '<div class="form-group full"><label class="form-label" for="p-nama">Nama Lengkap Sesuai KTP *</label><input class="form-control" id="p-nama" placeholder="Nama lengkap tanpa singkatan" value="' + e(w ? w.nama : '') + '" /></div>' +
        '<div class="form-group"><label class="form-label" for="p-tmplahir">Tempat Lahir *</label><input class="form-control" id="p-tmplahir" placeholder="Contoh: Krui / Way Sindi" value="' + e(w ? w.tempatLahir : '') + '" /></div>' +
        '<div class="form-group"><label class="form-label" for="p-tgllahir">Tanggal Lahir *</label><input type="date" class="form-control" id="p-tgllahir" max="' + e(todayISO) + '" value="' + e(w ? w.tanggalLahir : '') + '" /></div>' +
        '<div class="form-group"><label class="form-label" for="p-jk">Jenis Kelamin *</label><select class="form-control" id="p-jk">' +
          ['Laki-laki', 'Perempuan'].map(function (v) { return '<option' + (w && w.jenisKelamin === v ? ' selected' : '') + '>' + v + '</option>'; }).join('') +
        '</select></div>' +
        '<div class="form-group"><label class="form-label" for="p-agama">Agama *</label><select class="form-control" id="p-agama">' +
          ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu'].map(function (v) { return '<option' + (w && w.agama === v ? ' selected' : '') + '>' + v + '</option>'; }).join('') +
        '</select></div>' +
        '<div class="form-group"><label class="form-label" for="p-kawin">Status Perkawinan *</label><select class="form-control" id="p-kawin">' +
          ['Belum Kawin', 'Kawin', 'Cerai Hidup', 'Cerai Mati'].map(function (v) { return '<option' + (w && w.statusKawin === v ? ' selected' : '') + '>' + v + '</option>'; }).join('') +
        '</select></div>' +
        '<div class="form-group"><label class="form-label" for="p-kerja">Pekerjaan *</label><input class="form-control" id="p-kerja" placeholder="Contoh: Petani / Nelayan / Wiraswasta" value="' + e(w ? w.pekerjaan : '') + '" /></div>' +
        '<div class="form-group"><label class="form-label" for="p-pemangku">Pemangku / Dusun *</label><select class="form-control" id="p-pemangku">' +
          state.pekon.pemangkuList.map(function (pm) { return '<option' + (w && w.pemangku === pm ? ' selected' : '') + '>' + e(pm) + '</option>'; }).join('') +
        '</select></div>' +
        '<div class="form-group"><label class="form-label" for="p-rt">RT (3 Digit, misal 001) *</label><input class="form-control" id="p-rt" inputmode="numeric" maxlength="3" placeholder="001" value="' + e(w ? w.rt : '001') + '" /></div>' +
        '<div class="form-group"><label class="form-label" for="p-eko">Status Ekonomi *</label><select class="form-control" id="p-eko">' +
          ['Mampu', 'Kurang Mampu', 'Rentan / Penerima Bantuan'].map(function (v) { return '<option' + (w && w.statusEkonomi === v ? ' selected' : '') + '>' + v + '</option>'; }).join('') +
        '</select></div>' +
        '<div class="form-group full"><label class="form-label" for="p-alamat">Alamat Lengkap *</label><input class="form-control" id="p-alamat" placeholder="Contoh: Dusun Padang Cermin RT 001" value="' + e(w ? w.alamat : '') + '" /></div>' +
      '</div>',
      '<button class="btn btn-ghost" id="p-cancel">Batal</button><button class="btn btn-primary" id="p-save">Simpan Data</button>'
    );

    var bindDigitCounter = function (inputEl, hintEl, exactLen) {
      var update = function () {
        var digits = inputEl.value.replace(/\D/g, '').slice(0, exactLen);
        if (inputEl.value !== digits) inputEl.value = digits;
        if (!hintEl) return;
        if (digits.length === exactLen) {
          hintEl.style.color = 'var(--success)';
          hintEl.textContent = digits.length + '/' + exactLen + ' digit ✓';
        } else {
          hintEl.style.color = digits.length > 0 ? 'var(--danger)' : 'var(--text-muted)';
          hintEl.textContent = digits.length + '/' + exactLen + ' digit (harus tepat ' + exactLen + ' angka)';
        }
      };
      inputEl.addEventListener('input', update);
      update();
    };

    bindDigitCounter(byId('p-nik'), byId('p-nik-hint'), 16);
    bindDigitCounter(byId('p-kk'), byId('p-kk-hint'), 16);
    byId('p-rt').addEventListener('input', function () {
      this.value = this.value.replace(/\D/g, '').slice(0, 3);
    });

    var showModalErr = function (msg, focusId) {
      var box = byId('p-form-error');
      box.textContent = msg;
      box.classList.remove('hidden');
      showToast(msg, true);
      if (focusId && byId(focusId)) byId(focusId).focus();
    };

    byId('p-cancel').onclick = closeModal;
    byId('p-save').onclick = function () {
      var rtRaw = byId('p-rt').value.replace(/\D/g, '').trim();
      var data = {
        id: w ? w.id : 'p-' + Date.now(),
        nik: byId('p-nik').value.replace(/\D/g, '').trim(),
        noKk: byId('p-kk').value.replace(/\D/g, '').trim(),
        nama: byId('p-nama').value.trim(),
        tempatLahir: byId('p-tmplahir').value.trim(),
        tanggalLahir: byId('p-tgllahir').value,
        jenisKelamin: byId('p-jk').value,
        agama: byId('p-agama').value,
        statusKawin: byId('p-kawin').value,
        pekerjaan: byId('p-kerja').value.trim(),
        pemangku: byId('p-pemangku').value,
        rt: rtRaw ? rtRaw.padStart(3, '0') : '',
        statusEkonomi: byId('p-eko').value,
        alamat: byId('p-alamat').value.trim()
      };

      if (!/^\d{16}$/.test(data.nik)) {
        showModalErr('NIK harus tepat 16 digit angka (saat ini ' + data.nik.length + ' digit).', 'p-nik');
        return;
      }
      var dupNik = state.penduduk.find(function (other) {
        return other.nik === data.nik && (!w || other.id !== w.id);
      });
      if (dupNik) {
        showModalErr('NIK ' + data.nik + ' sudah terdaftar atas nama ' + dupNik.nama + '.', 'p-nik');
        return;
      }
      if (!/^\d{16}$/.test(data.noKk)) {
        showModalErr('Nomor KK harus tepat 16 digit angka (saat ini ' + data.noKk.length + ' digit).', 'p-kk');
        return;
      }
      if (data.nama.length < 2) {
        showModalErr('Nama Lengkap wajib diisi minimal 2 huruf.', 'p-nama');
        return;
      }
      if (!data.tempatLahir) {
        showModalErr('Tempat Lahir wajib diisi.', 'p-tmplahir');
        return;
      }
      if (!data.tanggalLahir) {
        showModalErr('Tanggal Lahir wajib diisi.', 'p-tgllahir');
        return;
      }
      if (data.tanggalLahir > todayISO) {
        showModalErr('Tanggal Lahir tidak boleh melebihi tanggal hari ini.', 'p-tgllahir');
        return;
      }
      if (!data.pekerjaan) {
        showModalErr('Pekerjaan wajib diisi.', 'p-kerja');
        return;
      }
      if (!/^\d{3}$/.test(data.rt)) {
        showModalErr('Nomor RT wajib diisi angka (misal 001).', 'p-rt');
        return;
      }
      if (data.alamat.length < 4) {
        showModalErr('Alamat Lengkap wajib diisi.', 'p-alamat');
        return;
      }

      if (w) {
        Object.assign(w, data);
      } else {
        state.penduduk.push(data);
      }
      persist();
      closeModal();
      renderPendudukTable();
      showToast('Data penduduk berhasil disimpan.');
    };
  }

  /* ========================================================================
     TAB: PEMBANGUNAN & APBPEKON
     ======================================================================== */
  function renderProyekTable() {
    var e = D.escapeHTML;
    byId('table-proyek-wrap').innerHTML =
      '<table><thead><tr><th>Nama Program / Kegiatan</th><th>Lokasi</th><th>Sumber Dana</th><th>Anggaran</th><th>Progres</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
      state.pembangunan.map(function (pb) {
        var badge = pb.status === 'Selesai' ? 'badge-success' : (pb.status === 'Berjalan' ? 'badge-info' : 'badge-neutral');
        return (
          '<tr>' +
            '<td><strong>' + e(pb.nama) + '</strong></td>' +
            '<td>' + e(pb.lokasi) + '</td>' +
            '<td>' + e(pb.sumberDana) + '</td>' +
            '<td>' + D.formatRupiah(pb.anggaran) + '</td>' +
            '<td style="min-width:130px;"><div style="font-size:0.78rem; margin-bottom:3px;"><strong>' + pb.progres + '%</strong></div><div class="progress-track"><div class="progress-fill" style="width:' + pb.progres + '%"></div></div></td>' +
            '<td><span class="badge ' + badge + '">' + e(pb.status) + '</span></td>' +
            '<td style="white-space:nowrap;">' +
              '<button class="btn btn-outline btn-sm" data-pb-edit="' + e(pb.id) + '">Edit</button> ' +
              '<button class="btn btn-ghost btn-sm" data-pb-del="' + e(pb.id) + '">🗑️</button>' +
            '</td>' +
          '</tr>'
        );
      }).join('') +
      '</tbody></table>';

    document.querySelectorAll('[data-pb-edit]').forEach(function (b) {
      b.onclick = function () { openProyekModal(b.getAttribute('data-pb-edit')); };
    });
    document.querySelectorAll('[data-pb-del]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-pb-del');
        state.pembangunan = state.pembangunan.filter(function (x) { return x.id !== id; });
        persist();
        renderProyekTable();
      };
    });
  }

  function openProyekModal(editId) {
    var e = D.escapeHTML;
    var pb = editId ? state.pembangunan.find(function (x) { return x.id === editId; }) : null;
    openModal(
      pb ? 'Edit Program Pembangunan' : 'Tambah Program Pembangunan',
      '<div class="form-grid">' +
        '<div class="form-group full"><label class="form-label">Nama Kegiatan / Proyek *</label><input class="form-control" id="pb-nama" value="' + e(pb ? pb.nama : '') + '" /></div>' +
        '<div class="form-group"><label class="form-label">Lokasi / Pemangku</label><input class="form-control" id="pb-lokasi" value="' + e(pb ? pb.lokasi : '') + '" /></div>' +
        '<div class="form-group"><label class="form-label">Sumber Dana</label><input class="form-control" id="pb-sumber" value="' + e(pb ? pb.sumberDana : 'Dana Desa (DD)') + '" /></div>' +
        '<div class="form-group"><label class="form-label">Anggaran (Rp)</label><input type="number" class="form-control" id="pb-anggaran" value="' + (pb ? pb.anggaran : 0) + '" /></div>' +
        '<div class="form-group"><label class="form-label">Realisasi (Rp)</label><input type="number" class="form-control" id="pb-realisasi" value="' + (pb ? pb.realisasi : 0) + '" /></div>' +
        '<div class="form-group"><label class="form-label">Progres Fisik (%)</label><input type="number" min="0" max="100" class="form-control" id="pb-progres" value="' + (pb ? pb.progres : 0) + '" /></div>' +
        '<div class="form-group"><label class="form-label">Status</label><select class="form-control" id="pb-status">' +
          ['Perencanaan', 'Berjalan', 'Selesai'].map(function (st) { return '<option' + (pb && pb.status === st ? ' selected' : '') + '>' + st + '</option>'; }).join('') +
        '</select></div>' +
      '</div>',
      '<button class="btn btn-ghost" id="pb-cancel">Batal</button><button class="btn btn-primary" id="pb-save">Simpan</button>'
    );

    byId('pb-cancel').onclick = closeModal;
    byId('pb-save').onclick = function () {
      var data = {
        id: pb ? pb.id : 'pb-' + Date.now(),
        nama: byId('pb-nama').value.trim(),
        lokasi: byId('pb-lokasi').value.trim(),
        sumberDana: byId('pb-sumber').value.trim(),
        anggaran: Number(byId('pb-anggaran').value) || 0,
        realisasi: Number(byId('pb-realisasi').value) || 0,
        progres: Math.min(100, Math.max(0, Number(byId('pb-progres').value) || 0)),
        status: byId('pb-status').value,
        tahun: '2026'
      };
      if (!data.nama) { showToast('Nama kegiatan wajib diisi.', true); return; }
      if (pb) Object.assign(pb, data); else state.pembangunan.push(data);
      persist();
      closeModal();
      renderProyekTable();
      showToast('Data program pembangunan diperbarui.');
    };
  }

  function renderApbTable() {
    var e = D.escapeHTML;
    byId('table-apb-wrap').innerHTML =
      '<table><thead><tr><th>Kategori</th><th>Uraian Pos Anggaran</th><th>Anggaran</th><th>Realisasi</th><th>Capaian</th><th>Aksi</th></tr></thead><tbody>' +
      state.apbPekon.map(function (row) {
        var pct = row.anggaran ? Math.round((row.realisasi / row.anggaran) * 100) : 0;
        var badge = row.kategori === 'Pendapatan' ? 'badge-success' : 'badge-warning';
        return (
          '<tr>' +
            '<td><span class="badge ' + badge + '">' + e(row.kategori) + '</span></td>' +
            '<td><strong>' + e(row.uraian) + '</strong></td>' +
            '<td>' + D.formatRupiah(row.anggaran) + '</td>' +
            '<td>' + D.formatRupiah(row.realisasi) + '</td>' +
            '<td><strong>' + pct + '%</strong></td>' +
            '<td style="white-space:nowrap;">' +
              '<button class="btn btn-outline btn-sm" data-apb-edit="' + e(row.id) + '">Edit</button> ' +
              '<button class="btn btn-ghost btn-sm" data-apb-del="' + e(row.id) + '">🗑️</button>' +
            '</td>' +
          '</tr>'
        );
      }).join('') +
      '</tbody></table>';

    document.querySelectorAll('[data-apb-edit]').forEach(function (b) {
      b.onclick = function () { openApbModal(b.getAttribute('data-apb-edit')); };
    });
    document.querySelectorAll('[data-apb-del]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-apb-del');
        state.apbPekon = state.apbPekon.filter(function (x) { return x.id !== id; });
        persist();
        renderApbTable();
      };
    });
  }

  function openApbModal(editId) {
    var e = D.escapeHTML;
    var row = editId ? state.apbPekon.find(function (x) { return x.id === editId; }) : null;
    openModal(
      row ? 'Edit Pos APBPekon' : 'Tambah Pos APBPekon',
      '<div class="form-grid">' +
        '<div class="form-group"><label class="form-label">Kategori</label><select class="form-control" id="apb-kat">' +
          ['Pendapatan', 'Belanja'].map(function (k) { return '<option' + (row && row.kategori === k ? ' selected' : '') + '>' + k + '</option>'; }).join('') +
        '</select></div>' +
        '<div class="form-group"><label class="form-label">Anggaran (Rp)</label><input type="number" class="form-control" id="apb-ang" value="' + (row ? row.anggaran : 0) + '" /></div>' +
        '<div class="form-group full"><label class="form-label">Uraian Pos Anggaran *</label><input class="form-control" id="apb-uraian" value="' + e(row ? row.uraian : '') + '" /></div>' +
        '<div class="form-group full"><label class="form-label">Realisasi (Rp)</label><input type="number" class="form-control" id="apb-real" value="' + (row ? row.realisasi : 0) + '" /></div>' +
      '</div>',
      '<button class="btn btn-ghost" id="apb-cancel">Batal</button><button class="btn btn-primary" id="apb-save">Simpan</button>'
    );

    byId('apb-cancel').onclick = closeModal;
    byId('apb-save').onclick = function () {
      var data = {
        id: row ? row.id : 'apb-' + Date.now(),
        kategori: byId('apb-kat').value,
        uraian: byId('apb-uraian').value.trim(),
        anggaran: Number(byId('apb-ang').value) || 0,
        realisasi: Number(byId('apb-real').value) || 0
      };
      if (!data.uraian) { showToast('Uraian wajib diisi.', true); return; }
      if (row) Object.assign(row, data); else state.apbPekon.push(data);
      persist();
      closeModal();
      renderApbTable();
      showToast('Pos APBPekon berhasil disimpan.');
    };
  }

  /* ========================================================================
     TAB: BERITA & ADUAN
     ======================================================================== */
  function renderBeritaTable() {
    var e = D.escapeHTML;
    byId('table-berita-wrap').innerHTML =
      '<table><thead><tr><th>Tanggal</th><th>Kategori</th><th>Judul Pengumuman / Berita</th><th>Aksi</th></tr></thead><tbody>' +
      state.berita.map(function (b) {
        return (
          '<tr>' +
            '<td>' + D.formatTanggalID(b.tanggal) + '</td>' +
            '<td><span class="badge badge-primary">' + e(b.kategori) + '</span></td>' +
            '<td><strong>' + e(b.judul) + '</strong><br/><span style="font-size:0.78rem; color:var(--text-muted);">' + e(b.isi.slice(0, 100)) + '...</span></td>' +
            '<td style="white-space:nowrap;">' +
              '<button class="btn btn-outline btn-sm" data-br-edit="' + e(b.id) + '">Edit</button> ' +
              '<button class="btn btn-ghost btn-sm" data-br-del="' + e(b.id) + '">🗑️</button>' +
            '</td>' +
          '</tr>'
        );
      }).join('') +
      '</tbody></table>';

    document.querySelectorAll('[data-br-edit]').forEach(function (b) {
      b.onclick = function () { openBeritaModal(b.getAttribute('data-br-edit')); };
    });
    document.querySelectorAll('[data-br-del]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-br-del');
        state.berita = state.berita.filter(function (x) { return x.id !== id; });
        persist();
        renderBeritaTable();
      };
    });
  }

  function openBeritaModal(editId) {
    var e = D.escapeHTML;
    var b = editId ? state.berita.find(function (x) { return x.id === editId; }) : null;
    openModal(
      b ? 'Edit Pengumuman / Berita' : 'Terbitkan Pengumuman Baru',
      '<div class="form-grid">' +
        '<div class="form-group"><label class="form-label">Kategori</label><select class="form-control" id="br-kat">' +
          ['Pemerintahan', 'Pelayanan', 'Kesehatan', 'Pembangunan', 'Sosial'].map(function (k) { return '<option' + (b && b.kategori === k ? ' selected' : '') + '>' + k + '</option>'; }).join('') +
        '</select></div>' +
        '<div class="form-group"><label class="form-label">Tanggal</label><input type="date" class="form-control" id="br-tgl" value="' + e(b ? b.tanggal : D.getTodayISO()) + '" /></div>' +
        '<div class="form-group full"><label class="form-label">Judul *</label><input class="form-control" id="br-judul" value="' + e(b ? b.judul : '') + '" /></div>' +
        '<div class="form-group full"><label class="form-label">Isi Informasi *</label><textarea class="form-control" id="br-isi" style="min-height:110px;">' + e(b ? b.isi : '') + '</textarea></div>' +
      '</div>',
      '<button class="btn btn-ghost" id="br-cancel">Batal</button><button class="btn btn-primary" id="br-save">Simpan &amp; Publikasikan</button>'
    );

    byId('br-cancel').onclick = closeModal;
    byId('br-save').onclick = function () {
      var data = {
        id: b ? b.id : 'br-' + Date.now(),
        kategori: byId('br-kat').value,
        tanggal: byId('br-tgl').value,
        judul: byId('br-judul').value.trim(),
        isi: byId('br-isi').value.trim()
      };
      if (!data.judul || !data.isi) { showToast('Judul dan isi berita wajib diisi.', true); return; }
      if (b) Object.assign(b, data); else state.berita.unshift(data);
      persist();
      closeModal();
      renderBeritaTable();
      showToast('Berita berhasil dipublikasikan.');
    };
  }

  function renderAduanTable() {
    var e = D.escapeHTML;
    if (!state.aduan.length) {
      byId('table-aduan-wrap').innerHTML = '<div style="padding:24px; text-align:center; color:var(--text-muted);">Belum ada aspirasi atau aduan masuk.</div>';
      return;
    }

    byId('table-aduan-wrap').innerHTML =
      '<table><thead><tr><th>Tanggal</th><th>Pelapor</th><th>Kategori</th><th>Isi Aspirasi &amp; Tindak Lanjut</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
      state.aduan.map(function (ad) {
        var badge = ad.status === 'Selesai' ? 'badge-success' : (ad.status === 'Ditindaklanjuti' ? 'badge-info' : 'badge-warning');
        return (
          '<tr>' +
            '<td>' + D.formatTanggalID(ad.tanggal) + '</td>' +
            '<td><strong>' + e(ad.nama) + '</strong></td>' +
            '<td>' + e(ad.kategori) + '</td>' +
            '<td>' + e(ad.isi) + (ad.catatan ? '<div style="font-size:0.78rem; color:var(--primary); margin-top:4px;">Tindak lanjut: ' + e(ad.catatan) + '</div>' : '') + '</td>' +
            '<td><span class="badge ' + badge + '">' + e(ad.status) + '</span></td>' +
            '<td style="white-space:nowrap;">' +
              '<button class="btn btn-outline btn-sm" data-ad-edit="' + e(ad.id) + '">Tindak Lanjut</button> ' +
              '<button class="btn btn-ghost btn-sm" data-ad-del="' + e(ad.id) + '">🗑️</button>' +
            '</td>' +
          '</tr>'
        );
      }).join('') +
      '</tbody></table>';

    document.querySelectorAll('[data-ad-edit]').forEach(function (b) {
      b.onclick = function () {
        var ad = state.aduan.find(function (x) { return x.id === b.getAttribute('data-ad-edit'); });
        if (!ad) return;
        openModal(
          'Tindak Lanjut Aspirasi Warga',
          '<p style="font-size:0.86rem; background:var(--bg-muted); padding:10px; border-radius:6px;"><strong>' + e(ad.nama) + ':</strong> ' + e(ad.isi) + '</p>' +
          '<div class="form-group"><label class="form-label">Status</label><select class="form-control" id="ad-st">' +
            ['Masuk', 'Ditindaklanjuti', 'Selesai'].map(function (st) { return '<option' + (ad.status === st ? ' selected' : '') + '>' + st + '</option>'; }).join('') +
          '</select></div>' +
          '<div class="form-group"><label class="form-label">Catatan Tindak Lanjut Aparatur</label><textarea class="form-control" id="ad-cat">' + e(ad.catatan || '') + '</textarea></div>',
          '<button class="btn btn-ghost" id="ad-cancel">Batal</button><button class="btn btn-primary" id="ad-save">Simpan</button>'
        );
        byId('ad-cancel').onclick = closeModal;
        byId('ad-save').onclick = function () {
          ad.status = byId('ad-st').value;
          ad.catatan = byId('ad-cat').value.trim();
          persist();
          closeModal();
          renderAduanTable();
          showToast('Status aspirasi diperbarui.');
        };
      };
    });

    document.querySelectorAll('[data-ad-del]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-ad-del');
        state.aduan = state.aduan.filter(function (x) { return x.id !== id; });
        persist();
        renderAduanTable();
      };
    });
  }

  /* ========================================================================
     TAB: PENGATURAN & APARATUR
     ======================================================================== */
  function renderPengaturanTab() {
    var p = state.pekon;
    byId('set-kabupaten').value = p.kabupaten;
    byId('set-kecamatan').value = p.kecamatan;
    byId('set-pekon').value = p.namaPekon;
    byId('set-kode-pekon').value = p.kodeSurat;
    byId('set-alamat').value = p.alamatKantor;
    byId('set-telepon').value = p.telepon;
    byId('set-email').value = p.email;
    byId('set-visi').value = p.visi;
    byId('set-misi').value = (p.misi || []).join('\n');
    byId('set-pin').value = p.pin || '';
    if (byId('set-gsheet-url')) {
      var curUrl = D.getGSheetUrl();
      byId('set-gsheet-url').value = curUrl;
      updateGSheetStatusUI(curUrl ? 'connected' : 'offline', curUrl ? 'Siap sinkronisasi otomatis ke Google Sheets.' : 'Belum dihubungkan. Masih memakai penyimpanan lokal browser.');
    }

    var e = D.escapeHTML;
    byId('table-aparatur-wrap').innerHTML =
      '<table><thead><tr><th>Nama &amp; Kontak</th><th>Jabatan</th><th>Kewenangan TTD</th><th>Aksi</th></tr></thead><tbody>' +
      state.aparatur.map(function (ap) {
        var ttdBadge = ap.isPeratin
          ? '<span class="badge badge-success">TTD Utama (Peratin)</span>'
          : (ap.canSign ? '<span class="badge badge-info">TTD a.n. Peratin</span>' : '<span class="badge badge-neutral">Non-Penandatangan</span>');
        return (
          '<tr>' +
            '<td><div style="display:flex; align-items:center; gap:10px;">' +
              '<button type="button" class="aparatur-avatar aparatur-avatar-sm aparatur-avatar-btn" data-ap-photo="' + e(ap.id) + '" title="Klik untuk memperbesar foto">' + renderAparaturAvatarContent(ap) + '</button>' +
              '<div><strong>' + e(ap.nama) + '</strong>' + (ap.hp ? '<br/><span style="font-size:0.75rem; color:var(--text-muted);">HP: ' + e(ap.hp) + '</span>' : '') + '</div>' +
            '</div></td>' +
            '<td>' + e(ap.jabatan) + (ap.pangkat ? '<br/><span style="font-size:0.75rem; color:var(--text-muted);">' + e(ap.pangkat) + '</span>' : '') + '</td>' +
            '<td>' + ttdBadge + '</td>' +
            '<td style="white-space:nowrap;">' +
              '<button class="btn btn-outline btn-sm" data-ap-edit="' + e(ap.id) + '">Edit</button> ' +
              '<button class="btn btn-ghost btn-sm" data-ap-del="' + e(ap.id) + '">🗑️</button>' +
            '</td>' +
          '</tr>'
        );
      }).join('') +
      '</tbody></table>';

    byId('table-aparatur-wrap').querySelectorAll('[data-ap-photo]').forEach(function (btn) {
      btn.onclick = function () { openAparaturPhotoModal(btn.getAttribute('data-ap-photo')); };
    });
    document.querySelectorAll('[data-ap-edit]').forEach(function (b) {
      b.onclick = function () { openAparaturModal(b.getAttribute('data-ap-edit')); };
    });
    document.querySelectorAll('[data-ap-del]').forEach(function (b) {
      b.onclick = function () {
        if (state.aparatur.length <= 1) { showToast('Minimal harus ada 1 aparatur.', true); return; }
        var id = b.getAttribute('data-ap-del');
        state.aparatur = state.aparatur.filter(function (x) { return x.id !== id; });
        persist();
        renderPengaturanTab();
        renderOperatorSelect();
      };
    });
  }

  function openAparaturModal(editId) {
    var e = D.escapeHTML;
    var ap = editId ? state.aparatur.find(function (x) { return x.id === editId; }) : null;

    var jabatanPresets = [
      { value: 'Peratin', unsur: 'Kepala Pekon', ttd: 'peratin' },
      { value: 'Juru Tulis (Sekretaris Pekon)', unsur: 'Sekretaris Pekon', ttd: 'an' },
      { value: 'Kasi Pemerintahan', unsur: 'Kepala Seksi', ttd: 'none' },
      { value: 'Kasi Kesejahteraan & Pelayanan', unsur: 'Kepala Seksi', ttd: 'none' },
      { value: 'Kaur Tata Usaha & Umum', unsur: 'Kepala Urusan', ttd: 'none' },
      { value: 'Kaur Keuangan', unsur: 'Kepala Urusan', ttd: 'none' },
      { value: 'Kaur Perencanaan', unsur: 'Kepala Urusan', ttd: 'none' }
    ];
    state.pekon.pemangkuList.forEach(function (pm) {
      jabatanPresets.push({ value: pm, unsur: 'Kepala Pemangku', ttd: 'none' });
    });

    var currentJabatan = ap ? ap.jabatan : jabatanPresets[0].value;
    var isPreset = jabatanPresets.some(function (j) { return j.value === currentJabatan; });
    var selectedPreset = isPreset ? currentJabatan : '__custom__';
    var currentTtd = ap ? (ap.isPeratin ? 'peratin' : (ap.canSign ? 'an' : 'none')) : 'peratin';
    var tempFotoBase64 = (ap && ap.fotoBase64) ? ap.fotoBase64 : '';

    openModal(
      ap ? 'Edit Data Aparatur Pekon' : 'Tambah Aparatur Pekon',
      '<div id="ap-form-error" class="hidden" style="background:var(--danger-soft); color:var(--danger); border:1px solid #fecaca; padding:10px 12px; border-radius:6px; font-size:0.84rem; margin-bottom:12px; font-weight:600;"></div>' +
      '<div style="display:flex; align-items:center; gap:14px; padding:12px; background:var(--bg-muted); border:1px solid var(--border); border-radius:10px; margin-bottom:14px; flex-wrap:wrap;">' +
        '<div class="aparatur-avatar" id="ap-foto-preview" style="width:64px; height:64px; font-size:1.2rem;">' + renderAparaturAvatarContent(ap || { nama: 'AP', fotoBase64: '' }) + '</div>' +
        '<div style="flex:1; min-width:200px;">' +
          '<label class="form-label" for="ap-foto-input" style="display:block; margin-bottom:4px;">Foto Profil Aparatur (Tampil di Halaman Profil Warga)</label>' +
          '<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">' +
            '<input type="file" id="ap-foto-input" accept="image/*" class="form-control" style="padding:6px; font-size:0.8rem; max-width:250px;" />' +
            '<button type="button" class="btn btn-outline btn-sm" id="ap-foto-clear">Hapus Foto</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="form-grid">' +
        '<div class="form-group full">' +
          '<label class="form-label" for="ap-nama">Nama Lengkap &amp; Gelar *</label>' +
          '<input class="form-control" id="ap-nama" placeholder="Contoh: Rendi Saputra, S.Kom." value="' + e(ap ? ap.nama : '') + '" />' +
        '</div>' +
        '<div class="form-group">' +
          '<label class="form-label" for="ap-jabatan-select">Jabatan Resmi Pekon *</label>' +
          '<select class="form-control" id="ap-jabatan-select">' +
            jabatanPresets.map(function (j) {
              return '<option value="' + e(j.value) + '"' + (selectedPreset === j.value ? ' selected' : '') + '>' + e(j.value) + '</option>';
            }).join('') +
            '<option value="__custom__"' + (selectedPreset === '__custom__' ? ' selected' : '') + '>Lainnya (Ketik Jabatan Sendiri)</option>' +
          '</select>' +
        '</div>' +
        '<div class="form-group">' +
          '<label class="form-label" for="ap-pangkat">Unsur / Bagian Jabatan *</label>' +
          '<input class="form-control" id="ap-pangkat" placeholder="Contoh: Kepala Seksi / Kepala Pemangku" value="' + e(ap ? (ap.pangkat || '') : jabatanPresets[0].unsur) + '" />' +
        '</div>' +
        '<div class="form-group full' + (selectedPreset === '__custom__' ? '' : ' hidden') + '" id="ap-jabatan-custom-wrap">' +
          '<label class="form-label" for="ap-jabatan-custom">Nama Jabatan Kustom *</label>' +
          '<input class="form-control" id="ap-jabatan-custom" placeholder="Contoh: Staf Operator Sistem Pekon" value="' + e(!isPreset ? currentJabatan : '') + '" />' +
        '</div>' +
        '<div class="form-group">' +
          '<label class="form-label" for="ap-nip">NIP / NIAP / NRPDes (Opsional)</label>' +
          '<input class="form-control" id="ap-nip" placeholder="Isi - jika tidak ada" value="' + e(ap ? ap.nip : '-') + '" />' +
        '</div>' +
        '<div class="form-group">' +
          '<label class="form-label" for="ap-hp">No. HP / WhatsApp *</label>' +
          '<input class="form-control" id="ap-hp" inputmode="numeric" maxlength="15" placeholder="Contoh: 081234567890" value="' + e(ap ? ap.hp : '') + '" />' +
        '</div>' +
        '<div class="form-group full">' +
          '<label class="form-label" for="ap-ttd-role">Kewenangan Tanda Tangan Surat *</label>' +
          '<select class="form-control" id="ap-ttd-role">' +
            '<option value="peratin"' + (currentTtd === 'peratin' ? ' selected' : '') + '>Peratin — Penandatangan Utama Surat Resmi</option>' +
            '<option value="an"' + (currentTtd === 'an' ? ' selected' : '') + '>Perangkat Berwenang — Dapat TTD a.n. Peratin (Juru Tulis / Plt.)</option>' +
            '<option value="none"' + (currentTtd === 'none' ? ' selected' : '') + '>Tidak Menandatangani Surat (Kasi / Kaur / Kepala Pemangku / Staf)</option>' +
          '</select>' +
          '<span style="font-size:0.75rem; color:var(--text-muted);">Hanya pejabat berwenang TTD yang muncul pada pilihan Penandatangan di Generator Surat.</span>' +
        '</div>' +
      '</div>',
      '<button class="btn btn-ghost" id="ap-cancel">Batal</button><button class="btn btn-primary" id="ap-save">Simpan Aparatur</button>'
    );

    var jabSel = byId('ap-jabatan-select');
    var customWrap = byId('ap-jabatan-custom-wrap');
    var pangkatEl = byId('ap-pangkat');
    var ttdEl = byId('ap-ttd-role');
    var hpEl = byId('ap-hp');
    var fotoInputEl = byId('ap-foto-input');
    var fotoPreviewEl = byId('ap-foto-preview');
    var fotoClearEl = byId('ap-foto-clear');

    var updateFotoPreview = function () {
      fotoPreviewEl.innerHTML = renderAparaturAvatarContent({
        nama: byId('ap-nama').value.trim() || 'AP',
        fotoBase64: tempFotoBase64
      });
    };

    byId('ap-nama').addEventListener('input', function () {
      if (!tempFotoBase64) updateFotoPreview();
    });

    fotoInputEl.addEventListener('change', function (ev) {
      var file = ev.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          try {
            var size = 280;
            var canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            var ctx = canvas.getContext('2d');
            var minSide = Math.min(img.width, img.height);
            var sx = (img.width - minSide) / 2;
            var sy = (img.height - minSide) / 2;
            ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
            tempFotoBase64 = canvas.toDataURL('image/jpeg', 0.84);
          } catch (err) {
            tempFotoBase64 = reader.result;
          }
          updateFotoPreview();
          showToast('Foto profil siap disimpan.');
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

    fotoClearEl.addEventListener('click', function () {
      tempFotoBase64 = '';
      fotoInputEl.value = '';
      updateFotoPreview();
    });

    hpEl.addEventListener('input', function () {
      this.value = this.value.replace(/\D/g, '').slice(0, 15);
    });

    jabSel.addEventListener('change', function () {
      var val = jabSel.value;
      var isCustom = val === '__custom__';
      customWrap.classList.toggle('hidden', !isCustom);
      var preset = jabatanPresets.find(function (j) { return j.value === val; });
      if (preset) {
        pangkatEl.value = preset.unsur;
        ttdEl.value = preset.ttd;
      } else if (isCustom) {
        pangkatEl.value = 'Staf / Perangkat Pekon';
        ttdEl.value = 'none';
      }
    });

    var showApErr = function (msg, focusId) {
      var box = byId('ap-form-error');
      box.textContent = msg;
      box.classList.remove('hidden');
      showToast(msg, true);
      if (focusId && byId(focusId)) byId(focusId).focus();
    };

    byId('ap-cancel').onclick = closeModal;
    byId('ap-save').onclick = function () {
      var jabVal = jabSel.value === '__custom__'
        ? byId('ap-jabatan-custom').value.trim()
        : jabSel.value;
      var ttdVal = ttdEl.value;
      var hpDigits = hpEl.value.replace(/\D/g, '').trim();

      var data = {
        id: ap ? ap.id : 'ap-' + Date.now(),
        nama: byId('ap-nama').value.trim(),
        jabatan: jabVal,
        pangkat: pangkatEl.value.trim(),
        nip: byId('ap-nip').value.trim() || '-',
        hp: hpDigits,
        fotoBase64: tempFotoBase64,
        isPeratin: ttdVal === 'peratin',
        canSign: ttdVal === 'peratin' || ttdVal === 'an'
      };

      if (data.nama.length < 2) {
        showApErr('Nama Lengkap & Gelar wajib diisi minimal 2 huruf.', 'ap-nama');
        return;
      }
      if (!data.jabatan) {
        showApErr('Jabatan resmi wajib diisi.', jabSel.value === '__custom__' ? 'ap-jabatan-custom' : 'ap-jabatan-select');
        return;
      }
      if (!data.pangkat) {
        showApErr('Unsur / Bagian Jabatan wajib diisi.', 'ap-pangkat');
        return;
      }
      if (!/^\d{10,15}$/.test(data.hp)) {
        showApErr('No. HP / WhatsApp wajib diisi 10–15 digit angka.', 'ap-hp');
        return;
      }

      if (ap) Object.assign(ap, data); else state.aparatur.push(data);
      persist();
      closeModal();
      renderPengaturanTab();
      renderOperatorSelect();
      showToast('Data aparatur "' + data.nama + '" berhasil disimpan.');
    };
  }

  /* ========================================================================
     EVENT BINDING GLOBAL
     ======================================================================== */
  function bindPublicEvents() {
    // Font size toggle untuk warga/lansia
    if (byId('btn-toggle-font')) {
      byId('btn-toggle-font').onclick = function () {
        var large = document.body.classList.toggle('large-text');
        byId('btn-toggle-font').textContent = large ? '🔍 Huruf Normal' : '🔍 Perbesar Huruf';
      };
    }

    if (byId('hub-cek-surat')) {
      byId('hub-cek-surat').onclick = function () {
        setTimeout(function () {
          if (byId('cek-status-input')) byId('cek-status-input').focus();
        }, 250);
      };
    }

    if (byId('btn-mobile-menu') && byId('public-nav-links')) {
      byId('btn-mobile-menu').onclick = function () {
        byId('public-nav-links').classList.toggle('open');
      };
    }

    if (byId('berita-search-input')) {
      byId('berita-search-input').oninput = renderBeritaPageList;
    }

    // Public Request Form (layanan.html)
    if (byId('public-request-form')) {
      if (byId('req-nik')) {
        byId('req-nik').addEventListener('input', function () {
          this.value = this.value.replace(/\D/g, '').slice(0, 16);
        });
      }
      if (byId('req-hp')) {
        byId('req-hp').addEventListener('input', function () {
          this.value = this.value.replace(/\D/g, '').slice(0, 15);
        });
      }
      byId('public-request-form').onsubmit = function (ev) {
        ev.preventDefault();
        var nikVal = byId('req-nik').value.replace(/\D/g, '').trim();
        var hpVal = byId('req-hp').value.replace(/\D/g, '').trim();
        var namaVal = byId('req-nama').value.trim();
        var kepVal = byId('req-keperluan').value.trim();
        if (!/^\d{16}$/.test(nikVal)) {
          showToast('NIK KTP harus tepat 16 digit angka.', true);
          byId('req-nik').focus();
          return;
        }
        if (namaVal.length < 2) {
          showToast('Nama lengkap wajib diisi.', true);
          byId('req-nama').focus();
          return;
        }
        if (!/^\d{10,15}$/.test(hpVal)) {
          showToast('Nomor HP/WA harus 10–15 digit angka.', true);
          byId('req-hp').focus();
          return;
        }
        var tpl = T.getTemplateById(byId('req-jenis').value);
        var reqId = 'REQ-' + String(state.permohonan.length + 1).padStart(3, '0');
        var record = {
          id: reqId,
          tanggal: D.getTodayISO(),
          templateId: tpl.id,
          jenisSurat: tpl.name,
          nik: nikVal,
          nama: namaVal,
          hp: hpVal,
          pemangku: byId('req-pemangku').value,
          keperluan: kepVal,
          status: 'Menunggu'
        };
        state.permohonan.unshift(record);
        persist(true);
        ev.target.reset();
        var rc = byId('public-request-receipt');
        rc.classList.remove('hidden');
        rc.innerHTML = '<strong>Permohonan Terkirim!</strong> Kode Tiket Anda: <strong>' + D.escapeHTML(reqId) + '</strong>. Silakan simpan kode ini untuk cek status atau tunjukkan saat pengambilan surat di Balai Pekon.';
        showToast('Permohonan surat berhasil dikirim (' + reqId + ').');

        if (D.getGSheetUrl()) {
          D.appendRecordToGSheet('appendPermohonan', record).catch(function () {});
        }
      };
    }

    // Public Status Checker (layanan.html)
    if (byId('btn-cek-status')) {
      byId('btn-cek-status').onclick = function () {
        var q = byId('cek-status-input').value.trim().toLowerCase();
        var box = byId('cek-status-result');
        if (!q) {
          box.innerHTML = '<span style="color:var(--danger);">Masukkan NIK atau Kode Tiket terlebih dahulu.</span>';
          return;
        }
        var found = state.permohonan.filter(function (r) {
          return r.id.toLowerCase() === q || r.nik.toLowerCase() === q;
        });
        if (!found.length) {
          box.innerHTML = '<span style="color:var(--text-muted);">Data permohonan tidak ditemukan.</span>';
          return;
        }
        box.innerHTML = found.map(function (r) {
          var badge = r.status === 'Selesai' ? 'badge-success' : (r.status === 'Diproses' ? 'badge-info' : 'badge-warning');
          return '<div style="padding:8px 10px; border:1px solid var(--border); border-radius:6px; margin-bottom:6px;">' +
            '<strong>' + D.escapeHTML(r.id) + '</strong> — ' + D.escapeHTML(r.jenisSurat) + ' <span class="badge ' + badge + '">' + D.escapeHTML(r.status) + '</span><br/>' +
            '<span style="font-size:0.78rem; color:var(--text-muted);">Pemohon: ' + D.escapeHTML(r.nama) + ' (' + D.formatTanggalID(r.tanggal) + ')</span>' +
          '</div>';
        }).join('');
      };
    }

    // Public Complaint Form (layanan.html)
    if (byId('public-complaint-form')) {
      byId('public-complaint-form').onsubmit = function (ev) {
        ev.preventDefault();
        var aduanRec = {
          id: 'ad-' + Date.now(),
          tanggal: D.getTodayISO(),
          nama: byId('adu-nama').value.trim(),
          kategori: byId('adu-kategori').value,
          isi: byId('adu-isi').value.trim(),
          status: 'Masuk',
          catatan: ''
        };
        state.aduan.unshift(aduanRec);
        persist(true);
        ev.target.reset();
        showToast('Terima kasih! Aspirasi Anda telah masuk ke sistem aparatur pekon.');

        if (D.getGSheetUrl()) {
          D.appendRecordToGSheet('appendAduan', aduanRec).catch(function () {});
        }
      };
    }
  }

  function bindAdminEvents() {
    if (byId('btn-admin-mobile-menu') && byId('admin-sidebar')) {
      byId('btn-admin-mobile-menu').onclick = function () {
        var isOpen = byId('admin-sidebar').classList.toggle('open');
        byId('btn-admin-mobile-menu').textContent = isOpen ? '✕ Tutup' : '☰ Menu';
      };
    }

    byId('btn-back-public').onclick = exitAdminToPublic;
    byId('btn-quick-surat').onclick = function () { switchAdminTab('surat-otomatis'); };

    // Sidebar tabs & goto buttons
    document.querySelectorAll('#admin-nav .sidebar-item').forEach(function (btn) {
      btn.onclick = function () { switchAdminTab(btn.getAttribute('data-tab')); };
    });
    document.querySelectorAll('[data-goto]').forEach(function (btn) {
      btn.onclick = function () { switchAdminTab(btn.getAttribute('data-goto')); };
    });

    // Permohonan filter & walk-in
    byId('filter-permohonan-status').onchange = renderPermohonanTable;
    byId('btn-add-permohonan').onclick = function () {
      var e = D.escapeHTML;
      openModal(
        'Catat Permohonan Loket',
        '<div class="form-grid">' +
          '<div class="form-group"><label class="form-label">Jenis Surat</label><select class="form-control" id="lok-jenis">' +
            T.LETTER_TEMPLATES.map(function (t) { return '<option value="' + e(t.id) + '">' + e(t.name) + '</option>'; }).join('') +
          '</select></div>' +
          '<div class="form-group"><label class="form-label">NIK Pemohon (16 Digit) *</label><input class="form-control" id="lok-nik" inputmode="numeric" maxlength="16" placeholder="16 digit angka" /></div>' +
          '<div class="form-group"><label class="form-label">Nama Pemohon *</label><input class="form-control" id="lok-nama" /></div>' +
          '<div class="form-group"><label class="form-label">No. HP *</label><input class="form-control" id="lok-hp" inputmode="numeric" maxlength="15" placeholder="08xxxxxxxxxx" /></div>' +
          '<div class="form-group full"><label class="form-label">Keperluan *</label><input class="form-control" id="lok-kep" /></div>' +
        '</div>',
        '<button class="btn btn-ghost" id="lok-cancel">Batal</button><button class="btn btn-primary" id="lok-save">Simpan Antrean</button>'
      );
      byId('lok-nik').addEventListener('input', function () {
        this.value = this.value.replace(/\D/g, '').slice(0, 16);
      });
      byId('lok-hp').addEventListener('input', function () {
        this.value = this.value.replace(/\D/g, '').slice(0, 15);
      });
      byId('lok-cancel').onclick = closeModal;
      byId('lok-save').onclick = function () {
        var tpl = T.getTemplateById(byId('lok-jenis').value);
        var nik = byId('lok-nik').value.replace(/\D/g, '').trim();
        var nama = byId('lok-nama').value.trim();
        var hp = byId('lok-hp').value.replace(/\D/g, '').trim();
        var kep = byId('lok-kep').value.trim();
        if (!/^\d{16}$/.test(nik)) { showToast('NIK pemohon harus tepat 16 digit angka.', true); byId('lok-nik').focus(); return; }
        if (!nama) { showToast('Nama pemohon wajib diisi.', true); byId('lok-nama').focus(); return; }
        if (!kep) { showToast('Keperluan surat wajib diisi.', true); byId('lok-kep').focus(); return; }
        state.permohonan.unshift({
          id: 'REQ-' + String(state.permohonan.length + 1).padStart(3, '0'),
          tanggal: D.getTodayISO(),
          templateId: tpl.id,
          jenisSurat: tpl.name,
          nik: nik,
          nama: nama,
          hp: hp || '-',
          pemangku: state.pekon.pemangkuList[0],
          keperluan: kep,
          status: 'Menunggu'
        });
        persist();
        closeModal();
        renderPermohonanTable();
        showToast('Permohonan loket ditambahkan.');
      };
    };

    // Agenda subtabs
    document.querySelectorAll('[data-subtab]').forEach(function (btn) {
      btn.onclick = function () {
        activeAgendaSubtab = btn.getAttribute('data-subtab');
        document.querySelectorAll('[data-subtab]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        byId('subtab-keluar').classList.toggle('hidden', activeAgendaSubtab !== 'keluar');
        byId('subtab-masuk').classList.toggle('hidden', activeAgendaSubtab !== 'masuk');
      };
    });

    byId('search-surat-keluar').oninput = renderSuratKeluarTable;
    byId('search-surat-masuk').oninput = renderSuratMasukTable;
    byId('btn-add-surat-masuk').onclick = function () { openSuratMasukModal(null); };
    byId('btn-export-keluar-csv').onclick = function () {
      D.exportCSV(
        'agenda_surat_keluar_way_sindi_hanuan.csv',
        ['Nomor Surat', 'Tanggal', 'Jenis Surat', 'Pemohon', 'NIK', 'Perihal', 'Penandatangan'],
        state.suratKeluar.map(function (s) {
          return [s.nomor, s.tanggal, s.jenisSurat, s.pemohon, s.nik, s.perihal, s.penandatangan];
        })
      );
      showToast('Buku Agenda Surat Keluar diekspor ke CSV.');
    };

    // Penduduk events
    byId('search-penduduk').oninput = renderPendudukTable;
    byId('filter-penduduk-pemangku').onchange = renderPendudukTable;
    if (byId('filter-penduduk-ekonomi')) {
      byId('filter-penduduk-ekonomi').onchange = renderPendudukTable;
    }
    byId('btn-add-penduduk').onclick = function () { openPendudukModal(null); };
    byId('btn-export-penduduk-csv').onclick = function () {
      var filtered = getFilteredPenduduk();
      D.exportCSV(
        'data_penduduk_way_sindi_hanuan.csv',
        ['NIK', 'No_KK', 'Nama', 'Tempat_Lahir', 'Tanggal_Lahir', 'Jenis_Kelamin', 'Agama', 'Status_Kawin', 'Pekerjaan', 'Alamat', 'Pemangku', 'RT', 'Status_Ekonomi'],
        filtered.map(function (w) {
          return [w.nik, w.noKk, w.nama, w.tempatLahir, w.tanggalLahir, w.jenisKelamin, w.agama, w.statusKawin, w.pekerjaan, w.alamat, w.pemangku, w.rt, w.statusEkonomi];
        })
      );
      showToast(filtered.length + ' data penduduk diekspor ke CSV.');
    };

    byId('input-import-csv').onchange = function (ev) {
      var file = ev.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var rows = D.parseCSV(reader.result);
        var added = 0;
        rows.forEach(function (r) {
          var nik = r.nik || '';
          var nama = r.nama || r.nama_lengkap || '';
          if (!nik || !nama) return;
          state.penduduk.push({
            id: 'p-' + Date.now() + '-' + added,
            nik: nik,
            noKk: r.no_kk || r.nokk || '',
            nama: nama,
            tempatLahir: r.tempat_lahir || r.tempatlahir || '',
            tanggalLahir: r.tanggal_lahir || r.tanggallahir || '',
            jenisKelamin: r.jenis_kelamin || r.jk || 'Laki-laki',
            agama: r.agama || 'Islam',
            statusKawin: r.status_kawin || 'Belum Kawin',
            pekerjaan: r.pekerjaan || '-',
            alamat: r.alamat || '-',
            pemangku: r.pemangku || state.pekon.pemangkuList[0],
            rt: r.rt || '001',
            statusEkonomi: r.status_ekonomi || 'Mampu'
          });
          added++;
        });
        persist();
        renderPendudukTable();
        showToast(added + ' data penduduk berhasil diimpor dari CSV.');
        ev.target.value = '';
      };
      reader.readAsText(file);
    };

    // Pembangunan subtabs
    document.querySelectorAll('[data-pb]').forEach(function (btn) {
      btn.onclick = function () {
        activePbSubtab = btn.getAttribute('data-pb');
        document.querySelectorAll('[data-pb]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        byId('pb-proyek').classList.toggle('hidden', activePbSubtab !== 'proyek');
        byId('pb-apb').classList.toggle('hidden', activePbSubtab !== 'apb');
      };
    });
    byId('btn-add-proyek').onclick = function () { openProyekModal(null); };
    byId('btn-add-apb').onclick = function () { openApbModal(null); };
    byId('btn-add-berita').onclick = function () { openBeritaModal(null); };

    // Pengaturan Pekon
    byId('form-pengaturan-pekon').onsubmit = function (ev) {
      ev.preventDefault();
      state.pekon.kabupaten = byId('set-kabupaten').value.trim();
      state.pekon.kecamatan = byId('set-kecamatan').value.trim();
      state.pekon.namaPekon = byId('set-pekon').value.trim();
      state.pekon.kodeSurat = byId('set-kode-pekon').value.trim();
      state.pekon.alamatKantor = byId('set-alamat').value.trim();
      state.pekon.telepon = byId('set-telepon').value.trim();
      state.pekon.email = byId('set-email').value.trim();
      state.pekon.visi = byId('set-visi').value.trim();
      state.pekon.misi = byId('set-misi').value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      persist();
      renderPublicPortal();
      showToast('Pengaturan identitas & Kop Surat pekon disimpan.');
    };

    byId('input-upload-logo').onchange = function (ev) {
      var file = ev.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var rawDataUrl = reader.result;
        var img = new Image();
        img.onload = function () {
          try {
            var maxDim = 200;
            var w = img.width || maxDim;
            var h = img.height || maxDim;
            var scale = Math.min(1, maxDim / Math.max(w, h));
            var canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(w * scale));
            canvas.height = Math.max(1, Math.round(h * scale));
            var ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            var compressed = canvas.toDataURL('image/png');
            if (compressed.length > 42000) {
              compressed = canvas.toDataURL('image/jpeg', 0.85);
            }
            state.pekon.logoBase64 = compressed;
          } catch (err) {
            state.pekon.logoBase64 = rawDataUrl;
          }
          persist();
          refreshBrandLogos();
          renderPublicPortal();
          showToast('Logo kop surat & dashboard pekon berhasil diperbarui.');
        };
        img.onerror = function () {
          state.pekon.logoBase64 = rawDataUrl;
          persist();
          refreshBrandLogos();
          renderPublicPortal();
          showToast('Logo kop surat & dashboard pekon berhasil diperbarui.');
        };
        img.src = rawDataUrl;
      };
      reader.readAsDataURL(file);
    };

    byId('btn-reset-logo').onclick = function () {
      state.pekon.logoBase64 = '';
      persist();
      refreshBrandLogos();
      renderPublicPortal();
      showToast('Logo dikembalikan ke lambang default.');
    };

    byId('btn-add-aparatur').onclick = function () { openAparaturModal(null); };

    byId('btn-save-pin').onclick = function () {
      state.pekon.pin = byId('set-pin').value.trim();
      persist();
      showToast(state.pekon.pin ? 'PIN akses aparatur aktif.' : 'PIN dinonaktifkan (akses langsung).');
    };

    // Google Spreadsheet Integration Handlers
    if (byId('btn-gsheet-connect')) {
      byId('btn-gsheet-connect').onclick = function () {
        var url = byId('set-gsheet-url').value.trim();
        D.setGSheetUrl(url);
        if (!url) {
          updateGSheetStatusUI('offline', 'URL dikosongkan. Kembali ke penyimpanan lokal.');
          showToast('Koneksi Google Sheets dinonaktifkan.');
          return;
        }
        updateGSheetStatusUI('syncing', 'Menguji koneksi ke Google Apps Script...');
        D.pingGSheet(url)
          .then(function (res) {
            if (!res || !res.ok) throw new Error((res && res.error) || 'Gagal terhubung');
            updateGSheetStatusUI('connected', 'Terhubung ke Spreadsheet: "' + (res.spreadsheetName || 'Google Sheets') + '". Klik "Kirim Semua Data ke Sheet" jika sheet masih kosong.');
            showToast('Berhasil terhubung ke Spreadsheet: ' + (res.spreadsheetName || 'OK'));
          })
          .catch(function (err) {
            updateGSheetStatusUI('error', 'Gagal terhubung: ' + err.message + '. Pastikan Deployment akses diset ke "Siapa saja (Anyone)".');
            showToast('Koneksi Google Sheets gagal: ' + err.message, true);
          });
      };
    }

    if (byId('btn-gsheet-push')) {
      byId('btn-gsheet-push').onclick = function () {
        var url = byId('set-gsheet-url').value.trim();
        if (url) D.setGSheetUrl(url);
        if (!D.getGSheetUrl()) {
          showToast('Tempel URL Web App Google Apps Script terlebih dahulu.', true);
          return;
        }
        updateGSheetStatusUI('syncing', 'Mengirim seluruh data website ke Google Spreadsheet...');
        D.pushStateToGSheet(state)
          .then(function (res) {
            if (!res || !res.ok) throw new Error((res && res.error) || 'Gagal kirim data');
            updateGSheetStatusUI('connected', 'Seluruh data (10 tab) berhasil dikirim ke Google Sheets pada ' + new Date().toLocaleTimeString('id-ID'));
            showToast('Seluruh data berhasil tersimpan di Google Spreadsheet!');
          })
          .catch(function (err) {
            updateGSheetStatusUI('error', 'Gagal kirim: ' + err.message);
            showToast('Gagal mengirim ke Google Sheets: ' + err.message, true);
          });
      };
    }

    if (byId('btn-gsheet-pull')) {
      byId('btn-gsheet-pull').onclick = function () {
        var url = byId('set-gsheet-url').value.trim();
        if (url) D.setGSheetUrl(url);
        if (!D.getGSheetUrl()) {
          showToast('Tempel URL Web App Google Apps Script terlebih dahulu.', true);
          return;
        }
        updateGSheetStatusUI('syncing', 'Mengambil data terbaru dari Google Spreadsheet...');
        D.pullFromGSheet()
          .then(function (res) {
            if (applyRemoteDataToState(res.data)) {
              renderPengaturanTab();
              renderOperatorSelect();
              updateGSheetStatusUI('connected', 'Data terbaru berhasil ditarik dari "' + (res.spreadsheetName || 'Google Sheets') + '".');
              showToast('Data website diperbarui dari Google Spreadsheet!');
            } else {
              updateGSheetStatusUI('connected', 'Spreadsheet masih kosong. Klik "Kirim Semua Data ke Sheet" untuk mengisi data awal.');
              showToast('Spreadsheet masih kosong. Gunakan "Kirim Semua Data ke Sheet".');
            }
          })
          .catch(function (err) {
            updateGSheetStatusUI('error', 'Gagal mengambil data: ' + err.message);
            showToast('Gagal mengambil data: ' + err.message, true);
          });
      };
    }

    if (byId('btn-gsheet-guide')) {
      byId('btn-gsheet-guide').onclick = function () {
        openModal(
          'Panduan Menghubungkan Database Google Spreadsheet',
          '<ol style="padding-left:18px; line-height:1.65; font-size:0.88rem; margin:0;">' +
            '<li>Buka <strong>sheets.google.com</strong> dan buat Google Spreadsheet baru (mis. <em>Database Pekon Way Sindi Hanuan</em>).</li>' +
            '<li>Klik menu <strong>Ekstensi → Apps Script</strong>.</li>' +
            '<li>Hapus kode bawaan, lalu salin seluruh isi file <code>google-sheets-db/Code.gs</code> dan tempel ke editor Apps Script, lalu klik Simpan.</li>' +
            '<li>Klik <strong>Terapkan (Deploy) → Deployment Baru</strong>, pilih jenis <strong>Aplikasi Web</strong>.</li>' +
            '<li>Set <em>Jalankan sebagai</em> = <strong>Saya (Me)</strong> dan <em>Yang memiliki akses</em> = <strong>Siapa saja (Anyone)</strong>, lalu klik Terapkan &amp; Izinkan akses.</li>' +
            '<li>Salin URL berakhiran <code>/exec</code>, tempel di kolom URL Web App, lalu klik <strong>Simpan &amp; Uji Koneksi</strong> dan <strong>Kirim Semua Data ke Sheet</strong>.</li>' +
          '</ol>',
          '<button class="btn btn-primary" id="guide-ok">Mengerti</button>'
        );
        byId('guide-ok').onclick = closeModal;
      };
    }

    byId('btn-backup-json').onclick = function () {
      D.downloadFile('backup_sip_pekon_way_sindi_hanuan_' + D.getTodayISO() + '.json', JSON.stringify(state, null, 2), 'application/json');
      showToast('File backup JSON berhasil diunduh.');
    };

    byId('input-restore-json').onchange = function (ev) {
      var file = ev.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var imported = JSON.parse(reader.result);
          if (!imported.pekon || !imported.penduduk) throw new Error('Format tidak valid');
          state = imported;
          persist();
          renderPublicPortal();
          renderPengaturanTab();
          showToast('Data berhasil dipulihkan dari file backup.');
        } catch (err) {
          showToast('File backup tidak valid!', true);
        }
        ev.target.value = '';
      };
      reader.readAsText(file);
    };

    byId('btn-reset-demo').onclick = function () {
      openModal(
        'Konfirmasi Reset Data Awal',
        '<p>Apakah Anda yakin ingin mengembalikan seluruh data ke pengaturan awal? Data yang sudah ditambahkan akan terhapus.</p>',
        '<button class="btn btn-ghost" id="rst-cancel">Batal</button><button class="btn btn-danger" id="rst-ok">Ya, Reset Data</button>'
      );
      byId('rst-cancel').onclick = closeModal;
      byId('rst-ok').onclick = function () {
        state = D.resetState();
        closeModal();
        renderPublicPortal();
        switchAdminTab('overview');
        showToast('Seluruh data dikembalikan ke kondisi awal.');
      };
    };
  }

  /* ========================================================================
     INIT
     ======================================================================== */
  var pageMode = document.body.getAttribute('data-page') || 'home';
  updateBadges();

  if (pageMode === 'dashboard') {
    bindAdminEvents();
    var targetTab = getUrlParam('tab') || 'overview';
    openAdminWorkspace(targetTab);
    updateGSheetStatusUI(D.getGSheetUrl() ? 'syncing' : 'offline');

    if (D.getGSheetUrl()) {
      D.pullFromGSheet()
        .then(function (res) {
          if (res && res.data && applyRemoteDataToState(res.data)) {
            renderOperatorSelect();
            switchAdminTab(activeTab);
          }
          updateGSheetStatusUI('connected', 'Terhubung ke "' + ((res && res.spreadsheetName) || 'Google Sheets') + '".');
        })
        .catch(function (err) {
          updateGSheetStatusUI('error', 'Mode offline lokal: ' + err.message);
        });
    }
  } else {
    renderPublicPortal();
    bindPublicEvents();

    if (D.getGSheetUrl()) {
      D.pullFromGSheet()
        .then(function (res) {
          if (res && res.data && applyRemoteDataToState(res.data)) {
            renderPublicPortal();
          }
        })
        .catch(function () {});
    }
  }
})();
