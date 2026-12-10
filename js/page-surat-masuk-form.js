// ============================================
// PAGE: SURAT MASUK — Form Tambah/Edit
// ============================================

(function() {
  'use strict';

  var id = new URLSearchParams(window.location.search).get('id') || '';
  var isEdit = !!id;

  window.PageSuratMasukForm = {
    init: function() {
      Shell.render({
        pageId: 'surat-masuk',
        breadcrumb: '<span>Dashboard</span><span class="mx-2">/</span><a href="surat-masuk.html" class="hover:text-cyan-bright">Surat Masuk</a><span class="mx-2">/</span><span class="font-medium text-slate-900">' + (isEdit ? 'Edit' : 'Tambah Baru') + '</span>',
        render: function(container) {
          CRUD.renderForm(container, buildConfig());
          if (isEdit) {
            Q('surat.masuk.get', { id: id }, { ttl: 0 }).then(function(data) {
              if (data && data.scanUrl) {
                var box = document.createElement('div');
                box.className = 'mt-4 max-w-4xl';
                box.innerHTML = '<a href="' + data.scanUrl + '" target="_blank" class="inline-flex items-center space-x-2 px-5 py-3 bg-cyan-bright/10 text-cyan-bright rounded-lg font-medium hover:bg-cyan-bright/20 transition">' +
                  '<span class="material-symbols-rounded">description</span><span>Lihat Scan Berkas</span></a>';
                var form = container.querySelector('.max-w-4xl');
                if (form) form.after(box);
              }
            }).catch(function() {});
          }
        }
      });
    }
  };

  function buildConfig() {
    return {
      title: isEdit ? 'Edit Surat Masuk' : 'Tambah Surat Masuk',
      subtitle: 'Isi data surat masuk dan disposisi',
      action: isEdit ? 'surat.masuk.update' : 'surat.masuk.create',
      getAction: 'surat.masuk.get',
      id: id,
      submitLabel: isEdit ? 'Simpan Perubahan' : 'Simpan Surat Masuk',
      cancelHref: 'surat-masuk.html',
      onSuccess: function() { window.location.href = 'surat-masuk.html'; },
      banner: {
        type: 'blue',
        icon: 'info',
        text: 'Scan berkas dapat diunggah setelah data disimpan.'
      },
      fields: [
        { name: 'tanggalTerima', label: 'Tanggal Terima', type: 'date', required: true, help: 'Default hari ini, dapat diubah' },
        { name: 'asal', label: 'Asal Surat', type: 'text', required: true, placeholder: 'Nama instansi/perusahaan pengirim' },
        { name: 'perihal', label: 'Perihal', type: 'textarea', required: true, maxlength: 500, rows: 4, cols: 2, placeholder: 'Perihal surat (maks. 500 karakter)' },
        { name: 'disposisi', label: 'Disposisi', type: 'select', required: true, options: ['Direktur', 'Manager', 'Staff', 'Arsip'] },
        { name: 'status', label: 'Status', type: 'select', required: true, options: [
          { value: 'DICATAT', label: 'DICATAT' },
          { value: 'DIDISPOSISI', label: 'DIDISPOSISI' },
          { value: 'SELESAI', label: 'SELESAI' }
        ] },
        { name: 'catatan', label: 'Catatan Disposisi', type: 'textarea', rows: 2, cols: 2, placeholder: 'Opsional' }
      ]
    };
  }

  window.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.indexOf('surat-masuk-form.html') > -1) {
      setTimeout(function() { PageSuratMasukForm.init(); }, 50);
    }
  });

  console.log('✅ page-surat-masuk-form loaded');

})();
