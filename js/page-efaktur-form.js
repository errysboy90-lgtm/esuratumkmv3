// ============================================
// PAGE: E-FAKTUR — Form Upload / Edit Metadata
// ============================================

(function() {
  'use strict';

  var id = new URLSearchParams(window.location.search).get('id') || '';
  var isEdit = !!id;

  window.PageEFakturForm = {
    init: function() {
      Shell.render({
        pageId: 'efaktur',
        breadcrumb: '<span>Dashboard</span><span class="mx-2">/</span><a href="efaktur.html" class="hover:text-cyan-bright">E-Faktur</a><span class="mx-2">/</span><span class="font-medium text-slate-900">' + (isEdit ? 'Edit Metadata' : 'Upload Baru') + '</span>',
        render: function(container) {
          var fields = [
            { name: 'nomorEFaktur', label: 'Nomor E-Faktur', type: 'text', required: true, placeholder: '010.000-24.12345678', help: 'Sesuai nomor dari sistem e-Faktur DJP' },
            { name: 'tujuanCustomer', label: 'Tujuan / Customer', type: 'text', required: true, placeholder: 'Nama customer penerima faktur' },
            { name: 'tanggalEFaktur', label: 'Tanggal E-Faktur', type: 'date', help: 'Default hari ini' },
            { name: 'nilaiFaktur', label: 'Nilai Faktur (Rp)', type: 'currency', help: 'Opsional untuk tracking' },
            { name: 'catatan', label: 'Catatan', type: 'textarea', rows: 2, cols: 2, placeholder: 'Opsional' }
          ];

          if (!isEdit) {
            fields.push({ name: 'scanEFaktur', label: 'Upload PDF E-Faktur (WAJIB)', type: 'file', required: true, accept: '.pdf', maxMb: 10, acceptText: 'PDF only (max 10MB)', cols: 2 });
          }

          CRUD.renderForm(container, {
            title: isEdit ? 'Edit Metadata E-Faktur' : 'Upload E-Faktur Pajak',
            subtitle: isEdit ? 'Edit informasi metadata arsip E-Faktur' : 'Arsip E-Faktur yang sudah diterbitkan via sistem DJP',
            action: isEdit ? 'efaktur.update' : 'efaktur.create',
            getAction: 'efaktur.get',
            id: id,
            submitLabel: isEdit ? 'Simpan Perubahan' : 'Simpan E-Faktur',
            cancelHref: 'efaktur.html',
            onSuccess: function() { window.location.href = 'efaktur.html'; },
            banner: {
              type: 'amber',
              icon: 'upload_file',
              text: 'Upload PDF E-Faktur dari DJP wajib. Nomor diinput manual sesuai dokumen. Tidak ada generate nomor otomatis atau QR Code e-SURAT.'
            },
            fields: fields
          });
        }
      });
    }
  };

  window.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.indexOf('efaktur-form.html') > -1) {
      setTimeout(function() { PageEFakturForm.init(); }, 50);
    }
  });

  console.log('✅ page-efaktur-form loaded');

})();