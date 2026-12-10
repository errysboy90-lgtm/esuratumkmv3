// ============================================
// PAGE: ARSIP PENTING — List View + Radar Tenggat
// ============================================

(function() {
  'use strict';

  var RADAR_BADGE = {
    'H-7': '<span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-800 ml-2">H-7</span>',
    'H-30': '<span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 ml-2">H-30</span>',
    'H-60': '<span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-yellow-100 text-yellow-800 ml-2">H-60</span>',
    'H-90': '<span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 ml-2">H-90</span>',
    'KEDALUWARSA': '<span class="text-red-500 text-xs font-bold ml-2">KEDALUWARSA</span>'
  };

  function radarBadge(status) {
    return RADAR_BADGE[status] || '';
  }

  window.PageArsipPenting = {
    init: function() {
      Shell.render({
        pageId: 'arsip-penting',
        breadcrumb: '<span class="font-medium text-slate-900">Dashboard</span><span class="mx-2">/</span><span>Arsip Penting</span>',
        render: function(container) {
          CRUD.renderList(container, {
            title: 'Arsip Surat Penting',
            subtitle: 'Izin usaha, polis asuransi, sertifikat & dokumen penting dengan Radar Tenggat',
            addLabel: 'Tambah Arsip',
            addHref: 'arsip-penting-form.html',
            action: 'arsip.penting.list',
            emptyText: 'Belum ada arsip penting.',
            banner: {
              type: 'amber',
              icon: 'radar',
              text: 'Radar Tenggat otomatis memberi peringatan H-90/60/30/7 sebelum dokumen berakhir masa berlakunya.'
            },
            filters: [
              { id: 'jenisDokumen', key: 'jenisDokumen', label: 'Semua Jenis', options: ['Izin Usaha', 'SIUP', 'NPWP', 'NIB', 'Sertifikat', 'SKT', 'Perjanjian Sewa', 'Lainnya'] },
              { id: 'klasifikasi', key: 'klasifikasi', label: 'Semua Klasifikasi', options: ['PUBLIK', 'INTERNAL', 'RAHASIA'] },
              { id: 'cari', key: 'cari', type: 'search', label: 'Cari judul / nomor...' }
            ],
            columns: [
              { key: 'judulDokumen', label: 'Judul Dokumen', render: function(r) {
                  return '<span class="font-semibold">' + escapeHtml(r.judulDokumen || '-') + '</span>';
                } },
              { key: 'jenisDokumen', label: 'Jenis', render: function(r) {
                  return '<span class="text-sm text-slate-600">' + escapeHtml(r.jenisDokumen || '-') + '</span>';
                } },
              { key: 'nomorDokumen', label: 'Nomor', render: function(r) {
                  return '<span class="font-mono text-xs text-slate-600">' + escapeHtml(r.nomorDokumen || '-') + '</span>';
                } },
              { key: 'tanggalBerakhir', label: 'Tanggal Berakhir', render: function(r) {
                  return (r.tanggalBerakhir ? fmt.tanggal(r.tanggalBerakhir) : '-') + radarBadge(r.radarStatus);
                } },
              { key: 'klasifikasi', label: 'Klasifikasi', render: function(r) {
                  if (r.klasifikasi === 'RAHASIA') {
                    return '<span class="inline-flex items-center space-x-1 text-red-700 font-semibold text-xs"><span class="material-symbols-rounded text-sm">lock</span><span>RAHASIA</span></span>';
                  }
                  return escapeHtml(r.klasifikasi || '-');
                } },
              { key: 'scanUrl', label: 'Scan', render: function(r) {
                  return r.scanUrl ? '<a href="' + r.scanUrl + '" target="_blank" class="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-cyan-bright/10 transition"><span class="material-symbols-rounded text-cyan-bright text-lg">attachment</span></a>' : '<span class="text-slate-300">-</span>';
                } }
            ],
            rowActions: [
              { icon: 'edit', label: 'Edit', cls: 'text-slate-600', fn: "window.location.href='arsip-penting-form.html?id=ROW_ID'" },
              { icon: 'delete', label: 'Hapus', cls: 'text-red-500', fn: 'PageArsipPenting.hapus("ROW_ID")' }
            ]
          });
        }
      });
    },

    hapus: function(id) {
      if (!confirm('Hapus arsip penting ini?')) return;
      T('arsip.penting.delete', { id: id }).then(function() {
        Toast.success('Arsip penting berhasil dihapus');
        CRUD.loadList();
      }).catch(function(err) {
        Toast.error(err.message || 'Gagal menghapus arsip');
      });
    }
  };

  window.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.indexOf('arsip-penting.html') > -1) {
      setTimeout(function() { PageArsipPenting.init(); }, 50);
    }
  });

  console.log('✅ page-arsip-penting loaded');

})();