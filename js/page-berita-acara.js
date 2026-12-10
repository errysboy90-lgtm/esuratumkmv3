// ============================================
// PAGE: BERITA ACARA — List View
// ============================================

(function() {
  'use strict';

  var JENIS_MAP = { BAP: 'jenis-spk', BAST: 'jenis-ktr' };

  window.PageBeritaAcara = {
    init: function() {
      Shell.render({
        pageId: 'berita-acara',
        breadcrumb: '<span class="font-medium text-slate-900">Dashboard</span><span class="mx-2">/</span><span>Berita Acara</span>',
        render: function(container) {
          CRUD.renderList(container, {
            title: 'Berita Acara',
            subtitle: 'Berita Acara Pemeriksaan (BAP) & Berita Acara Serah Terima (BAST)',
            addLabel: 'Tambah Berita Acara',
            addHref: 'berita-acara-form.html',
            action: 'berita.acara.list',
            emptyText: 'Belum ada berita acara.',
            filters: [
              { id: 'kodeJenis', key: 'kodeJenis', label: 'Semua Jenis', options: ['BAP', 'BAST'] },
              { id: 'cari', key: 'cari', type: 'search', label: 'Cari nomor / perihal...' }
            ],
            columns: [
              { key: 'nomorBA', label: 'Nomor BA', render: function(r) {
                  return '<span class="font-mono text-sm font-semibold">' + escapeHtml(r.nomorBA || '-') + '</span>';
                } },
              { key: 'kodeJenis', label: 'Jenis', render: function(r) {
                  return '<span class="jenis-badge ' + (JENIS_MAP[r.kodeJenis] || 'jenis-spk') + '">' + escapeHtml(r.kodeJenis || '-') + '</span>';
                } },
              { key: 'tanggalKegiatan', label: 'Tanggal Kegiatan', render: function(r) { return fmt.tanggal(r.tanggalKegiatan); } },
              { key: 'perihal', label: 'Perihal', render: function(r) {
                  var p = r.perihal || '-';
                  return escapeHtml(p.length > 50 ? p.slice(0, 50) + '...' : p);
                } },
              { key: 'nomorKontrak', label: 'Kontrak Terkait', render: function(r) {
                  return '<span class="text-sm text-slate-600">' + escapeHtml(r.nomorKontrak || '-') + '</span>';
                } },
              { key: 'qrCode', label: 'QR', render: function(r) {
                  return r.qrCode ? '<span class="material-symbols-rounded text-cyan-bright text-lg">qr_code_2</span>' : '<span class="text-slate-300">-</span>';
                } },
              { key: 'scanUrl', label: 'Scan', render: function(r) {
                  return r.scanUrl ? '<a href="' + r.scanUrl + '" target="_blank" class="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-cyan-bright/10 transition"><span class="material-symbols-rounded text-cyan-bright text-lg">attachment</span></a>' : '<span class="text-slate-300">-</span>';
                } }
            ],
            rowActions: [
              { icon: 'edit', label: 'Edit', cls: 'text-slate-600', fn: "window.location.href='berita-acara-form.html?id=ROW_ID'" },
              { icon: 'delete', label: 'Hapus', cls: 'text-red-500', fn: 'PageBeritaAcara.hapus("ROW_ID")' }
            ]
          });
        }
      });
    },

    hapus: function(id) {
      if (!confirm('Hapus berita acara ini?')) return;
      T('berita.acara.delete', { id: id }).then(function() {
        Toast.success('Berita acara berhasil dihapus');
        CRUD.loadList();
      }).catch(function(err) {
        Toast.error(err.message || 'Gagal menghapus berita acara');
      });
    }
  };

  window.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.indexOf('berita-acara.html') > -1) {
      setTimeout(function() { PageBeritaAcara.init(); }, 50);
    }
  });

  console.log('✅ page-berita-acara loaded');

})();