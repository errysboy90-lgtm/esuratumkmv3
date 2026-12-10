// ============================================
// PAGE: CRM KONTAK — List View
// ============================================

(function() {
  'use strict';

  var KATEGORI_BADGE = {
    'Vendor':    'background:#DBEAFE;color:#1E3A8A',
    'Supplier':  'background:#F3E8FF;color:#6B21A8',
    'Mitra':     'background:#DCFCE7;color:#166534',
    'Pelanggan': 'background:#FEF9C3;color:#854D0E',
    'Instansi':  'background:#DBEAFE;color:#1E40AF'
  };

  function kategoriBadge(k) {
    var style = KATEGORI_BADGE[k] || 'background:#F1F5F9;color:#475569';
    return '<span class="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium" style="' + style + '">' + escapeHtml(k || '-') + '</span>';
  }

  window.PageCRM = {
    init: function() {
      Shell.render({
        pageId: 'crm',
        breadcrumb: '<span class="font-medium text-slate-900">Dashboard</span><span class="mx-2">/</span><span>CRM Kontak</span>',
        render: function(container) {
          CRUD.renderList(container, {
            title: 'CRM Kontak',
            subtitle: 'Database vendor, supplier, mitra, dan kontak bisnis',
            addLabel: 'Tambah Kontak',
            addHref: 'crm-form.html',
            action: 'crm.kontak.list',
            emptyText: 'Belum ada kontak. Klik "Tambah Kontak" untuk memulai.',
            filters: [
              { id: 'kategori', key: 'kategori', label: 'Semua Kategori', options: ['Vendor', 'Supplier', 'Mitra', 'Pelanggan', 'Instansi'] },
              { id: 'cari', key: 'cari', type: 'search', label: 'Cari nama / telepon / email...' }
            ],
            columns: [
              { key: 'namaKontak', label: 'Nama Kontak', render: function(r) {
                  return '<a href="crm-detail.html?id=' + r.id + '" class="font-semibold hover:text-cyan-bright transition">' + escapeHtml(r.namaKontak || '-') + '</a>';
                } },
              { key: 'kategori', label: 'Kategori', render: function(r) { return kategoriBadge(r.kategori); } },
              { key: 'telepon', label: 'Telepon', render: function(r) {
                  return '<span class="text-sm">' + escapeHtml(r.telepon || '-') + '</span>';
                } },
              { key: 'email', label: 'Email', render: function(r) {
                  return '<span class="text-sm text-slate-600">' + escapeHtml(r.email || '-') + '</span>';
                } },
              { key: 'pic', label: 'PIC', render: function(r) {
                  return '<span class="text-sm">' + escapeHtml(r.pic || '-') + '</span>';
                } },
              { key: 'createdAt', label: 'Dicatat', render: function(r) { return fmt.tanggal(r.createdAt); } }
            ],
            rowActions: [
              { icon: 'open_in_new', label: 'Detail', cls: 'text-cyan-bright', fn: "window.location.href='crm-detail.html?id=ROW_ID'" },
              { icon: 'edit', label: 'Edit', cls: 'text-slate-600', fn: "window.location.href='crm-form.html?id=ROW_ID'" },
              { icon: 'delete', label: 'Hapus', cls: 'text-red-500', fn: 'PageCRM.hapus("ROW_ID")' }
            ]
          });
        }
      });
    },

    hapus: function(id) {
      if (!confirm('Hapus kontak ini? Riwayat interaksi juga akan hilang.')) return;
      T('crm.kontak.delete', { id: id }).then(function() {
        Toast.success('Kontak berhasil dihapus');
        CRUD.loadList();
      }).catch(function(err) {
        Toast.error(err.message || 'Gagal menghapus kontak');
      });
    }
  };

  window.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.indexOf('crm.html') > -1) {
      setTimeout(function() { PageCRM.init(); }, 50);
    }
  });

  console.log('✅ page-crm loaded');
})();
