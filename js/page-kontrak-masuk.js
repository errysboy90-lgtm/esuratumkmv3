// ============================================
// PAGE: KONTRAK MASUK — List View
// ============================================

(function() {
  'use strict';

  function statusPill(status) {
    var map = {
      AKTIF: 'status-aktif',
      AKAN_BERAKHIR: 'status-akan-berakhir',
      BERAKHIR: 'status-berakhir',
      DIPERPANJANG: 'status-diperpanjang'
    };
    return '<span class="status-pill ' + (map[status] || 'status-aktif') + '">' + (status || '-') + '</span>';
  }

  function sisaHari(tanggal) {
    if (!tanggal) return null;
    var d = new Date(tanggal);
    if (isNaN(d)) return null;
    return Math.ceil((d - new Date()) / 86400000);
  }

  window.PageKontrakMasuk = {
    init: function() {
      Shell.render({
        pageId: 'kontrak-masuk',
        breadcrumb: '<span class="font-medium text-slate-900">Dashboard</span><span class="mx-2">/</span><span>Kontrak Masuk</span>',
        render: function(container) {
          CRUD.renderList(container, {
            title: 'Kontrak Masuk',
            subtitle: 'Kontrak dari PLN/PEMDA/DESA dimana perusahaan sebagai vendor',
            addLabel: 'Input Kontrak Masuk',
            addHref: 'kontrak-masuk-form.html',
            action: 'kontrak.masuk.list',
            emptyText: 'Belum ada kontrak masuk.',
            banner: {
              type: 'purple',
              icon: 'info',
              text: 'Kontrak Masuk adalah kontrak yang diterima dari pihak lain (PLN/PEMDA/DESA). Nomor diinput manual sesuai dokumen asli. Tidak pakai QR Code e-SURAT.'
            },
            filters: [
              { id: 'pihakPemberiKerja', key: 'pihakPemberiKerja', label: 'Semua Pemberi Kerja', options: ['PLN', 'PEMDA', 'DESA', 'Kementerian', 'BUMN', 'Swasta'] },
              { id: 'status', key: 'status', label: 'Semua Status', options: ['AKTIF', 'AKAN_BERAKHIR', 'BERAKHIR'] },
              { id: 'cari', key: 'cari', type: 'search', label: 'Cari ID / nomor / pihak...' }
            ],
            columns: [
              { key: 'idInternal', label: 'ID Internal', render: function(r) {
                  return '<span class="inline-block px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-xs font-mono font-semibold">' + escapeHtml(r.idInternal || '-') + '</span>';
                } },
              { key: 'nomorKontrak', label: 'Nomor Kontrak', render: function(r) {
                  return '<span class="font-mono text-sm">' + escapeHtml(r.nomorKontrak || '-') + '</span>';
                } },
              { key: 'pihakPemberiKerja', label: 'Pemberi Kerja', render: function(r) {
                  return '<span class="font-medium">' + escapeHtml(r.pihakPemberiKerja || '-') + '</span>';
                } },
              { key: 'jenisPekerjaan', label: 'Jenis Pekerjaan', render: function(r) {
                  var p = r.jenisPekerjaan || '-';
                  return escapeHtml(p.length > 40 ? p.slice(0, 40) + '...' : p);
                } },
              { key: 'nilaiKontrak', label: 'Nilai', render: function(r) {
                  return r.nilaiKontrak ? fmt.rupiah(r.nilaiKontrak) : '-';
                } },
              { key: 'tanggalBerakhir', label: 'Berakhir', render: function(r) {
                  var sisa = sisaHari(r.tanggalBerakhir);
                  var cls = (sisa !== null && sisa <= 30) ? 'text-red-600 font-semibold' : '';
                  return '<span class="' + cls + '">' + (r.tanggalBerakhir ? fmt.tanggal(r.tanggalBerakhir) : '-') + '</span>';
                } },
              { key: 'status', label: 'Status', render: function(r) { return statusPill(r.status); } },
              { key: 'scanUrl', label: 'Scan', render: function(r) {
                  return r.scanUrl ? '<a href="' + r.scanUrl + '" target="_blank" class="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-cyan-bright/10 transition"><span class="material-symbols-rounded text-cyan-bright text-lg">attachment</span></a>' : '<span class="text-slate-300">-</span>';
                } }
            ],
            rowActions: [
              { icon: 'edit', label: 'Edit', cls: 'text-slate-600', fn: "window.location.href='kontrak-masuk-form.html?id=ROW_ID'" },
              { icon: 'delete', label: 'Hapus', cls: 'text-red-500', fn: 'PageKontrakMasuk.hapus("ROW_ID")' }
            ]
          });
        }
      });
    },

    hapus: function(id) {
      if (!confirm('Hapus kontrak masuk ini?')) return;
      T('kontrak.masuk.delete', { id: id }).then(function() {
        Toast.success('Kontrak masuk berhasil dihapus');
        CRUD.loadList();
      }).catch(function(err) {
        Toast.error(err.message || 'Gagal menghapus kontrak');
      });
    }
  };

  window.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.indexOf('kontrak-masuk.html') > -1) {
      setTimeout(function() { PageKontrakMasuk.init(); }, 50);
    }
  });

  console.log('✅ page-kontrak-masuk loaded');

})();
