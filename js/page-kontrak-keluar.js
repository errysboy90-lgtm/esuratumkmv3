// ============================================
// PAGE: KONTRAK KELUAR — List View
// ============================================

(function() {
  'use strict';

  var JENIS_MAP = { PO: 'jenis-po', SPK: 'jenis-spk', KTR: 'jenis-ktr', ADD: 'jenis-add' };

  function hitungMasaKontrak(mulai, akhir) {
    if (!mulai || !akhir) return { hari: null, warna: 'text-slate-400' };
    var a = new Date(mulai), b = new Date(akhir);
    if (isNaN(a) || isNaN(b)) return { hari: null, warna: 'text-slate-400' };
    var hari = Math.round((b - a) / 86400000);
    var warna = hari > 60 ? 'text-emerald-600' : hari >= 30 ? 'text-amber-600' : hari >= 7 ? 'text-orange-600' : 'text-red-600';
    return { hari: hari, warna: warna };
  }

  function statusPill(status) {
    var map = {
      AKTIF: 'status-aktif',
      AKAN_BERAKHIR: 'status-akan-berakhir',
      BERAKHIR: 'status-berakhir',
      DIPERPANJANG: 'status-diperpanjang'
    };
    return '<span class="status-pill ' + (map[status] || 'status-aktif') + '">' + (status || '-') + '</span>';
  }

  window.PageKontrakKeluar = {
    init: function() {
      Shell.render({
        pageId: 'kontrak-keluar',
        breadcrumb: '<span class="font-medium text-slate-900">Dashboard</span><span class="mx-2">/</span><span>Kontrak Keluar</span>',
        render: function(container) {
          CRUD.renderList(container, {
            title: 'Kontrak Keluar',
            subtitle: 'PO, SPK, Kontrak & Addendum yang diterbitkan perusahaan',
            addLabel: 'Tambah Kontrak',
            addHref: 'kontrak-keluar-form.html',
            action: 'kontrak.keluar.list',
            emptyText: 'Belum ada kontrak keluar.',
            filters: [
              { id: 'kodeJenis', key: 'kodeJenis', label: 'Semua Jenis', options: ['PO', 'SPK', 'KTR', 'ADD'] },
              { id: 'status', key: 'status', label: 'Semua Status', options: ['AKTIF', 'AKAN_BERAKHIR', 'BERAKHIR', 'DIPERPANJANG'] },
              { id: 'cari', key: 'cari', type: 'search', label: 'Cari nomor / mitra...' }
            ],
            columns: [
              { key: 'nomorKontrak', label: 'Nomor Kontrak', render: function(r) {
                  return '<span class="font-mono text-sm font-semibold">' + escapeHtml(r.nomorKontrak || '-') + '</span>';
                } },
              { key: 'kodeJenis', label: 'Jenis', render: function(r) {
                  return '<span class="jenis-badge ' + (JENIS_MAP[r.kodeJenis] || 'jenis-po') + '">' + escapeHtml(r.kodeJenis || '-') + '</span>';
                } },
              { key: 'mitra', label: 'Mitra/Vendor', render: function(r) {
                  return '<span class="font-medium">' + escapeHtml(r.mitra || '-') + '</span>';
                } },
              { key: 'nilaiKontrak', label: 'Nilai Kontrak', render: function(r) {
                  return '<div class="text-right font-semibold">' + (r.nilaiKontrak ? fmt.rupiah(r.nilaiKontrak) : '-') + '</div>';
                } },
              { key: 'tanggalMulai', label: 'Mulai', render: function(r) { return fmt.tanggal(r.tanggalMulai); } },
              { key: 'tanggalBerakhir', label: 'Berakhir', render: function(r) { return fmt.tanggal(r.tanggalBerakhir); } },
              { key: 'masaKontrak', label: 'Masa', render: function(r) {
                  var m = hitungMasaKontrak(r.tanggalMulai, r.tanggalBerakhir);
                  if (m.hari === null) return '<span class="text-slate-400">-</span>';
                  return '<span class="inline-block px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 ' + m.warna + '">' + m.hari + ' hari</span>';
                } },
              { key: 'status', label: 'Status', render: function(r) { return statusPill(r.status); } },
              { key: 'qrCode', label: 'QR', render: function(r) {
                  return r.qrCode ? '<span class="material-symbols-rounded text-cyan-bright text-lg">qr_code_2</span>' : '<span class="text-slate-300">-</span>';
                } },
              { key: 'scanUrl', label: 'Scan', render: function(r) {
                  return r.scanUrl ? '<a href="' + r.scanUrl + '" target="_blank" class="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-cyan-bright/10 transition"><span class="material-symbols-rounded text-cyan-bright text-lg">attachment</span></a>' : '<span class="text-slate-300">-</span>';
                } }
            ],
            rowActions: [
              { icon: 'edit', label: 'Edit', cls: 'text-slate-600', fn: "window.location.href='kontrak-keluar-form.html?id=ROW_ID'" },
              { icon: 'delete', label: 'Hapus', cls: 'text-red-500', fn: 'PageKontrakKeluar.hapus("ROW_ID")' }
            ]
          });
        }
      });
    },

    hapus: function(id) {
      if (!confirm('Hapus kontrak keluar ini?')) return;
      T('kontrak.keluar.delete', { id: id }).then(function() {
        Toast.success('Kontrak keluar berhasil dihapus');
        CRUD.loadList();
      }).catch(function(err) {
        Toast.error(err.message || 'Gagal menghapus kontrak');
      });
    }
  };

  window.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.indexOf('kontrak-keluar.html') > -1) {
      setTimeout(function() { PageKontrakKeluar.init(); }, 50);
    }
  });

  console.log('✅ page-kontrak-keluar loaded');

})();
