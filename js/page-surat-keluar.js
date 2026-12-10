// ============================================
// PAGE: SURAT KELUAR — List View
// ============================================

(function() {
  'use strict';

  var JENIS = [
    { value: 'SPN', label: 'SPN - Surat Penawaran' },
    { value: 'SPP', label: 'SPP - Permintaan Penawaran' },
    { value: 'PO', label: 'PO - Purchase Order' },
    { value: 'SPK', label: 'SPK - Surat Perintah Kerja' },
    { value: 'KTR', label: 'KTR - Kontrak' },
    { value: 'ADD', label: 'ADD - Addendum' },
    { value: 'BAP', label: 'BAP - Berita Acara Pemeriksaan' },
    { value: 'BAST', label: 'BAST - Berita Acara Serah Terima' },
    { value: 'SJ', label: 'SJ - Surat Jalan' },
    { value: 'INV', label: 'INV - Invoice' },
    { value: 'KWT', label: 'KWT - Kwitansi' },
    { value: 'SKS', label: 'SKS - Surat Kuasa' },
    { value: 'SPY', label: 'SPY - Surat Pernyataan' },
    { value: 'SPW', label: 'SPW - Perpanjangan Waktu' },
    { value: 'STG', label: 'STG - Surat Teguran' },
    { value: 'SU', label: 'SU - Surat Undangan' },
    { value: 'ST', label: 'ST - Surat Tugas' },
    { value: 'SK', label: 'SK - Surat Keluar Umum' },
    { value: 'SBANK', label: 'SBANK - Surat Bank' }
  ];

  function jenisBadge(kode) {
    var cls = 'jenis-badge jenis-' + (kode || '').toLowerCase();
    var map = { po: 'jenis-po', spk: 'jenis-spk', ktr: 'jenis-ktr', add: 'jenis-add', inv: 'jenis-inv', kwt: 'jenis-kwt', spn: 'jenis-spn' };
    cls = 'jenis-badge ' + (map[(kode || '').toLowerCase()] || 'jenis-spn');
    return '<span class="' + cls + '">' + (kode || '-') + '</span>';
  }

  function statusPill(status) {
    var map = { DRAF: 'status-draf', TERBIT: 'status-terbit', DITARIK: 'status-ditarik' };
    return '<span class="status-pill ' + (map[status] || 'status-draf') + '">' + status + '</span>';
  }

  window.PageSuratKeluar = {
    init: function() {
      var self = this;
      Shell.render({
        pageId: 'surat-keluar',
        breadcrumb: '<span class="font-medium text-slate-900">Dashboard</span><span class="mx-2">/</span><span>Surat Keluar</span>',
        render: function(container) {
          CRUD.renderList(container, {
            title: 'Surat Keluar',
            subtitle: 'Kelola penerbitan surat keluar dengan nomor otomatis & QR Code',
            addLabel: 'Tambah Surat Keluar',
            addHref: 'surat-keluar-form.html',
            action: 'surat.keluar.list',
            emptyText: 'Belum ada surat keluar. Klik "Tambah Surat Keluar" untuk memulai.',
            filters: [
              { id: 'kodeJenis', key: 'kodeJenis', label: 'Semua Jenis Surat', options: JENIS },
              { id: 'status', key: 'status', label: 'Semua Status', options: ['DRAF', 'TERBIT', 'DITARIK'] },
              { id: 'tanggalMulai', key: 'tanggalMulai', type: 'date' },
              { id: 'cari', key: 'cari', type: 'search', label: 'Cari nomor / kepada / perihal...' }
            ],
            columns: [
              { key: 'nomorSurat', label: 'Nomor Surat', render: function(r) {
                  return r.nomorSurat ? '<span class="font-mono text-sm font-semibold">' + escapeHtml(r.nomorSurat) + '</span>' : '<span class="text-slate-400 italic text-xs">Belum terbit</span>';
                } },
              { key: 'kodeJenis', label: 'Jenis', render: function(r) { return jenisBadge(r.kodeJenis); } },
              { key: 'tanggalSurat', label: 'Tanggal', render: function(r) { return r.tanggalSurat ? fmt.tanggal(r.tanggalSurat) : '-'; } },
              { key: 'kepada', label: 'Kepada', render: function(r) { return '<span class="font-medium">' + escapeHtml(r.kepada || '-') + '</span>'; } },
              { key: 'perihal', label: 'Perihal', render: function(r) {
                  var p = r.perihal || '-';
                  return escapeHtml(p.length > 45 ? p.slice(0, 45) + '...' : p);
                } },
              { key: 'status', label: 'Status', render: function(r) { return statusPill(r.status); } },
              { key: 'qrCode', label: 'QR', render: function(r) {
                  return r.qrCode ? '<button onclick="PageSuratKeluar.showQR(\'' + r.id + '\')" class="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-cyan-bright/10 transition"><span class="material-symbols-rounded text-cyan-bright text-lg">qr_code_2</span></button>' : '<span class="text-slate-300">-</span>';
                } },
              { key: 'scanUrl', label: 'Scan', render: function(r) {
                  return r.scanUrl ? '<a href="' + r.scanUrl + '" target="_blank" class="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-cyan-bright/10 transition"><span class="material-symbols-rounded text-cyan-bright text-lg">attachment</span></a>' : '<span class="text-slate-300">-</span>';
                } }
            ],
            rowActions: [
              { icon: 'rocket_launch', label: 'Terbitkan', cls: 'text-emerald-600',
                show: function(r) { return r.status === 'DRAF'; },
                fn: "PageSuratKeluar.terbitkan('ROW_ID')" },
              { icon: 'edit', label: 'Edit', cls: 'text-slate-600',
                show: function(r) { return r.status === 'DRAF'; },
                fn: "window.location.href='surat-keluar-form.html?id=ROW_ID'" },
              { icon: 'block', label: 'Tarik Surat', cls: 'text-amber-600',
                show: function(r) { return r.status === 'TERBIT'; },
                fn: "PageSuratKeluar.tarik('ROW_ID')" },
              { icon: 'delete', label: 'Hapus', cls: 'text-red-500',
                show: function(r) { return r.status === 'DRAF'; },
                fn: "PageSuratKeluar.hapus('ROW_ID')" }
            ]
          });
        }
      });
    },

    terbitkan: function(id) {
      if (!confirm('Terbitkan surat ini? Nomor surat dan QR Code akan dibuat otomatis dan tidak dapat diubah.')) return;

      var btn = event && event.target ? event.target.closest('button') : null;
      if (btn) btn.disabled = true;

      T('surat.keluar.terbitkan', { id: id }).then(function(res) {
        Toast.success(res.message || 'Surat berhasil diterbitkan');
        CRUD.loadList();
      }).catch(function(err) {
        if (btn) btn.disabled = false;
        Toast.error(err.message || 'Gagal menerbitkan surat');
      });
    },

    tarik: function(id) {
      var alasan = prompt('Masukkan alasan penarikan (minimal 10 karakter):');
      if (!alasan) return;
      if (alasan.length < 10) { Toast.error('Alasan minimal 10 karakter'); return; }

      T('surat.keluar.tarik', { id: id, alasan: alasan }).then(function(res) {
        Toast.success(res.message || 'Surat berhasil ditarik');
        CRUD.loadList();
      }).catch(function(err) {
        Toast.error(err.message || 'Gagal menarik surat');
      });
    },

    hapus: function(id) {
      if (!confirm('Hapus surat draf ini?')) return;
      T('surat.keluar.delete', { id: id }).then(function() {
        Toast.success('Surat berhasil dihapus');
        CRUD.loadList();
      }).catch(function(err) {
        Toast.error(err.message || 'Gagal menghapus surat');
      });
    },

    showQR: function(id) {
      var row = (CRUD._data || []).filter(function(r) { return r.id === id; })[0];
      if (!row) return;

      var modal = document.createElement('div');
      modal.id = 'qrModal';
      modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4';
      modal.style.background = 'rgba(0,0,0,0.75)';
      modal.style.backdropFilter = 'blur(8px)';
      modal.innerHTML =
        '<div class="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-8 relative text-center">' +
          '<button onclick="document.getElementById(\'qrModal\').remove()" class="absolute top-4 right-4 text-slate-400 hover:text-slate-600">' +
            '<span class="material-symbols-rounded">close</span></button>' +
          '<h3 class="font-heading font-bold text-lg text-slate-900 mb-1">QR Code Verifikasi</h3>' +
          '<p class="font-mono text-sm text-slate-600 mb-5">' + escapeHtml(row.nomorSurat) + '</p>' +
          '<img src="' + row.qrCode + '" alt="QR Code" class="w-56 h-56 mx-auto rounded-lg border border-slate-200">' +
          '<p class="text-xs text-slate-500 mt-4 break-all">Kode: ' + escapeHtml(row.verificationCode) + '</p>' +
          '<a href="' + row.qrCode + '" download="QR-' + escapeHtml(row.nomorSurat.replace(/\//g, '-')) + '.png" ' +
            'class="mt-5 inline-flex items-center space-x-2 px-6 py-2.5 bg-cyan-bright text-white rounded-lg font-semibold hover:shadow-lg transition">' +
            '<span class="material-symbols-rounded text-lg">download</span><span>Download QR</span></a>' +
        '</div>';

      document.body.appendChild(modal);
    }
  };

  window.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.indexOf('surat-keluar.html') > -1) {
      setTimeout(function() { PageSuratKeluar.init(); }, 50);
    }
  });

})();
