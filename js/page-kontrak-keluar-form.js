// ============================================
// PAGE: KONTRAK KELUAR — Form Tambah/Edit
// ============================================

(function() {
  'use strict';

  var id = new URLSearchParams(window.location.search).get('id') || '';
  var isEdit = !!id;

  window.PageKontrakKeluarForm = {
    init: function() {
      Q('master.pejabat', {}, { ttl: 3600000 }).then(function(pejabat) {
        var opts = (pejabat || []).map(function(p) {
          return {
            value: p.id,
            label: (p.namaPejabat || '') + (p.gelar ? ', ' + p.gelar : '') + ' — ' + (p.jabatan || '')
          };
        });
        renderForm(opts);
      }).catch(function() { renderForm([]); });
    }
  };

  function renderForm(pejabatOpts) {
    Shell.render({
      pageId: 'kontrak-keluar',
      breadcrumb: '<span>Dashboard</span><span class="mx-2">/</span><a href="kontrak-keluar.html" class="hover:text-cyan-bright">Kontrak Keluar</a><span class="mx-2">/</span><span class="font-medium text-slate-900">' + (isEdit ? 'Edit' : 'Tambah Baru') + '</span>',
      render: function(container) {
        CRUD.renderForm(container, {
          title: isEdit ? 'Edit Kontrak Keluar' : 'Tambah Kontrak Keluar',
          subtitle: 'PO, SPK, Kontrak & Addendum yang diterbitkan perusahaan',
          action: isEdit ? 'kontrak.keluar.update' : 'kontrak.keluar.create',
          getAction: 'kontrak.keluar.get',
          id: id,
          submitLabel: isEdit ? 'Simpan Perubahan' : 'Simpan Kontrak',
          cancelHref: 'kontrak-keluar.html',
          onSuccess: function() { window.location.href = 'kontrak-keluar.html'; },
          banner: {
            type: 'blue',
            icon: 'schedule',
            text: 'Kontrak dengan status <strong>AKAN BERAKHIR</strong> (H-30) akan muncul di Radar Tenggat dashboard dan dikirim email notifikasi H-90/60/30/7.'
          },
          fields: [
            { name: 'kodeJenis', label: 'Jenis Kontrak', type: 'select', required: true, options: [
              { value: 'PO', label: 'PO — Purchase Order / Surat Pesanan' },
              { value: 'SPK', label: 'SPK — Surat Perintah Kerja' },
              { value: 'KTR', label: 'KTR — Kontrak / Perjanjian' },
              { value: 'ADD', label: 'ADD — Addendum Kontrak' }
            ] },
            { name: 'mitra', label: 'Mitra / Vendor', type: 'text', required: true, placeholder: 'Nama vendor/supplier' },
            { name: 'nilaiKontrak', label: 'Nilai Kontrak (Rp)', type: 'currency', placeholder: '0' },
            { name: 'pejabatTTD', label: 'Pejabat Penandatangan', type: 'select', options: pejabatOpts },
            { name: 'tanggalMulai', label: 'Tanggal Mulai', type: 'date', required: true },
            { name: 'tanggalBerakhir', label: 'Tanggal Berakhir', type: 'date', required: true },
            { name: 'deskripsi', label: 'Deskripsi Pekerjaan', type: 'textarea', rows: 4, maxlength: 1000, cols: 2, placeholder: 'Uraian pekerjaan / lingkup kontrak' },
            { name: 'scanKontrak', label: 'Upload Scan Kontrak (PDF max 10MB)', type: 'file', accept: '.pdf', maxMb: 10, acceptText: 'PDF (max 10MB)', cols: 2 }
          ]
        });

        var info = document.createElement('div');
        info.className = 'mt-4 max-w-4xl p-4 bg-slate-100 rounded-lg text-sm text-slate-600 flex items-start space-x-2';
        info.innerHTML = '<span class="material-symbols-rounded text-lg text-slate-500">calculate</span>' +
          '<span>Masa kontrak akan dihitung otomatis dari tanggal mulai dan tanggal berakhir.</span>';
        var form = container.querySelector('.max-w-4xl');
        if (form) form.after(info);
      }
    });
  }

  window.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.indexOf('kontrak-keluar-form.html') > -1) {
      setTimeout(function() { PageKontrakKeluarForm.init(); }, 50);
    }
  });

  console.log('✅ page-kontrak-keluar-form loaded');

})();
