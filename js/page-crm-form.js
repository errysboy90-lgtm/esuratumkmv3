// ============================================
// PAGE: CRM KONTAK — Form Tambah/Edit
// ============================================

(function() {
  'use strict';

  var id = new URLSearchParams(window.location.search).get('id') || '';
  var isEdit = !!id;

  window.PageCRMForm = {
    init: function() {
      Shell.render({
        pageId: 'crm',
        breadcrumb: '<span>Dashboard</span><span class="mx-2">/</span><a href="crm.html" class="hover:text-cyan-bright">CRM Kontak</a><span class="mx-2">/</span><span class="font-medium text-slate-900">' + (isEdit ? 'Edit' : 'Tambah Baru') + '</span>',
        render: function(container) {
          CRUD.renderForm(container, {
            title: isEdit ? 'Edit Kontak' : 'Tambah Kontak',
            subtitle: 'Vendor, supplier, mitra, pelanggan, atau instansi',
            action: isEdit ? 'crm.kontak.update' : 'crm.kontak.create',
            getAction: 'crm.kontak.get',
            id: id,
            submitLabel: isEdit ? 'Simpan Perubahan' : 'Simpan Kontak',
            cancelHref: 'crm.html',
            onSuccess: function() { window.location.href = 'crm.html'; },
            fields: [
              { name: 'namaKontak', label: 'Nama Kontak', type: 'text', required: true, cols: 2, placeholder: 'Nama perusahaan / perorangan' },
              { name: 'kategori', label: 'Kategori', type: 'select', required: true, options: ['Vendor', 'Supplier', 'Mitra', 'Pelanggan', 'Instansi'] },
              { name: 'pic', label: 'PIC (Person in Charge)', type: 'text', placeholder: 'Nama kontak person' },
              { name: 'telepon', label: 'Nomor Telepon', type: 'tel', placeholder: '08xx / 021-xxxx' },
              { name: 'email', label: 'Email', type: 'email', placeholder: 'nama@perusahaan.com' },
              { name: 'alamat', label: 'Alamat', type: 'textarea', rows: 2, cols: 2, placeholder: 'Alamat lengkap' },
              { name: 'catatan', label: 'Catatan', type: 'textarea', rows: 3, cols: 2, placeholder: 'Informasi tambahan (opsional)' }
            ]
          });
        }
      });
    }
  };

  window.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.indexOf('crm-form.html') > -1) {
      setTimeout(function() { PageCRMForm.init(); }, 50);
    }
  });

  console.log('✅ page-crm-form loaded');
})();
