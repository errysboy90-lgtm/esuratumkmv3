// ============================================
// PAGE: E-FAKTUR — List View
// ============================================

(function() {
  'use strict';

  window.PageEFaktur = {
    init: function() {
      Shell.render({
        pageId: 'efaktur',
        breadcrumb: '<span class="font-medium text-slate-900">Dashboard</span><span class="mx-2">/</span><span>E-Faktur</span>',
        render: function(container) {
          CRUD.renderList(container, {
            title: 'E-Faktur',
            subtitle: 'Arsip E-Faktur Pajak yang diterbitkan ke customer (nomor dari DJP)',
            addLabel: 'Upload E-Faktur',
            addHref: 'efaktur-form.html',
            action: 'efaktur.list',
            emptyText: 'Belum ada arsip E-Faktur.',
            banner: {
              type: 'purple',
              icon: 'info',
              text: 'E-Faktur adalah faktur pajak resmi dari DJP. Nomor diinput manual. Tidak ada QR Code e-SURAT (sudah ada QR dari DJP).'
            },
            filters: [
              { id: 'cari', key: 'cari', type: 'search', label: 'Cari nomor e-faktur / customer...' },
              { id: 'tanggalMulai', key: 'tanggalMulai', type: 'date' },
              { id: 'tanggalAkhir', key: 'tanggalAkhir', type: 'date' }
            ],
            columns: [
              { key: 'nomorEFaktur', label: 'Nomor E-Faktur', render: function(r) {
                  return '<span class="font-mono text-sm font-semibold text-slate-900">' + escapeHtml(r.nomorEFaktur || '-') + '</span>';
                } },
              { key: 'tujuanCustomer', label: 'Tujuan/Customer', render: function(r) {
                  return '<span class="font-medium">' + escapeHtml(r.tujuanCustomer || '-') + '</span>';
                } },
              { key: 'tanggalEFaktur', label: 'Tanggal', render: function(r) { return fmt.tanggal(r.tanggalEFaktur); } },
              { key: 'nilaiFaktur', label: 'Nilai Faktur', render: function(r) {
                  return '<div class="text-right font-semibold">' + (r.nilaiFaktur ? fmt.rupiah(r.nilaiFaktur) : '-') + '</div>';
                } },
              { key: 'scanUrl', label: 'File PDF', render: function(r) {
                  return r.scanUrl ?
                    '<a href="' + r.scanUrl + '" target="_blank" class="inline-flex items-center space-x-1 text-red-500 hover:underline text-sm"><span class="material-symbols-rounded text-lg">picture_as_pdf</span><span>PDF</span></a>' :
                    '<span class="text-slate-300">-</span>';
                } }
            ],
            rowActions: [
              { icon: 'edit', label: 'Edit Metadata', cls: 'text-slate-600', fn: "window.location.href='efaktur-form.html?id=ROW_ID'" },
              { icon: 'delete', label: 'Hapus', cls: 'text-red-500', fn: 'PageEFaktur.hapus("ROW_ID")' }
            ]
          });
        }
      });
    },

    hapus: function(id) {
      if (!confirm('Hapus arsip E-Faktur ini?')) return;
      T('efaktur.delete', { id: id }).then(function() {
        Toast.success('E-Faktur berhasil dihapus');
        CRUD.loadList();
      }).catch(function(err) {
        Toast.error(err.message || 'Gagal menghapus E-Faktur');
      });
    }
  };

  window.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.indexOf('efaktur.html') > -1) {
      setTimeout(function() { PageEFaktur.init(); }, 50);
    }
  });

  console.log('✅ page-efaktur loaded');

})();