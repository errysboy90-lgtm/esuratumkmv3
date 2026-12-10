// ============================================
// PAGE: ARSIP PENTING — Form Tambah/Edit
// ============================================

(function() {
  'use strict';

  var id = new URLSearchParams(window.location.search).get('id') || '';
  var isEdit = !!id;

  window.PageArsipPentingForm = {
    init: function() {
      Shell.render({
        pageId: 'arsip-penting',
        breadcrumb: '<span>Dashboard</span><span class="mx-2">/</span><a href="arsip-penting.html" class="hover:text-cyan-bright">Arsip Penting</a><span class="mx-2">/</span><span class="font-medium text-slate-900">' + (isEdit ? 'Edit' : 'Tambah Baru') + '</span>',
        render: function(container) {
          CRUD.renderForm(container, {
            title: isEdit ? 'Edit Arsip Penting' : 'Tambah Arsip Penting',
            subtitle: 'Simpan dokumen penting beserta tanggal berakhir untuk Radar Tenggat',
            action: isEdit ? 'arsip.penting.update' : 'arsip.penting.create',
            getAction: 'arsip.penting.get',
            id: id,
            submitLabel: isEdit ? 'Simpan Perubahan' : 'Simpan Arsip',
            cancelHref: 'arsip-penting.html',
            onSuccess: function() { window.location.href = 'arsip-penting.html'; },
            banner: {
              type: 'blue',
              icon: 'radar',
              text: 'Dokumen akan muncul di Radar Tenggat H-90/60/30/7 sebelum tanggal berakhir masa berlaku.'
            },
            fields: [
              { name: 'judulDokumen', label: 'Judul Dokumen', type: 'text', required: true, cols: 2, placeholder: 'Nama dokumen, contoh: Izin Usaha Perdagangan' },
              { name: 'jenisDokumen', label: 'Jenis Dokumen', type: 'select', required: true, options: ['Izin Usaha', 'SIUP', 'NPWP', 'NIB', 'Sertifikat', 'SKT', 'Perjanjian Sewa', 'Lainnya'] },
              { name: 'klasifikasi', label: 'Klasifikasi', type: 'select', required: true, options: [
                { value: 'PUBLIK', label: 'PUBLIK' },
                { value: 'INTERNAL', label: 'INTERNAL' },
                { value: 'RAHASIA', label: 'RAHASIA (Super Admin only)' }
              ] },
              { name: 'nomorDokumen', label: 'Nomor Dokumen', type: 'text', placeholder: 'Nomor sertifikat / izin' },
              { name: 'tanggalTerbit', label: 'Tanggal Terbit', type: 'date' },
              { name: 'tanggalBerakhir', label: 'Tanggal Berakhir', type: 'date', required: true, help: 'Radar Tenggat dihitung dari tanggal ini' },
              { name: 'instansiPenerbit', label: 'Instansi Penerbit', type: 'text', placeholder: 'Nama lembaga/kementerian penerbit' },
              { name: 'scanDokumen', label: 'Upload Scan Dokumen (PDF max 10MB)', type: 'file', accept: '.pdf', maxMb: 10, acceptText: 'PDF (max 10MB)', cols: 2 }
            ]
          });
        }
      });
    }
  };

  window.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.indexOf('arsip-penting-form.html') > -1) {
      setTimeout(function() { PageArsipPentingForm.init(); }, 50);
    }
  });

  console.log('✅ page-arsip-penting-form loaded');
})();
