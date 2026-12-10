// ============================================
// PAGE: BERITA ACARA — Form Tambah/Edit
// ============================================

(function() {
  'use strict';

  var id = new URLSearchParams(window.location.search).get('id') || '';
  var isEdit = !!id;

  window.PageBeritaAcaraForm = {
    init: function() {
      Shell.render({
        pageId: 'berita-acara',
        breadcrumb: '<span>Dashboard</span><span class="mx-2">/</span><a href="berita-acara.html" class="hover:text-cyan-bright">Berita Acara</a><span class="mx-2">/</span><span class="font-medium text-slate-900">' + (isEdit ? 'Edit' : 'Tambah Baru') + '</span>',
        render: function(container) {
          CRUD.renderForm(container, {
            title: isEdit ? 'Edit Berita Acara' : 'Tambah Berita Acara',
            subtitle: 'Berita Acara Pemeriksaan atau Serah Terima',
            action: isEdit ? 'berita.acara.update' : 'berita.acara.create',
            getAction: 'berita.acara.get',
            id: id,
            submitLabel: isEdit ? 'Simpan Perubahan' : 'Simpan Berita Acara',
            cancelHref: 'berita-acara.html',
            onSuccess: function() { window.location.href = 'berita-acara.html'; },
            banner: {
              type: 'blue',
              icon: 'event',
              text: 'Nomor BA mengikuti <strong>tanggal kegiatan</strong> (mendukung input retroaktif untuk kegiatan yang sudah lalu).'
            },
            fields: [
              { name: 'kodeJenis', label: 'Jenis Berita Acara', type: 'select', required: true, options: [
                { value: 'BAP', label: 'BAP — Berita Acara Pemeriksaan' },
                { value: 'BAST', label: 'BAST — Berita Acara Serah Terima' }
              ] },
              { name: 'tanggalKegiatan', label: 'Tanggal Kegiatan', type: 'date', required: true, help: 'Bisa diisi tanggal lalu (retroaktif)' },
              { name: 'perihal', label: 'Perihal Kegiatan', type: 'text', required: true, cols: 2, placeholder: 'Perihal / judul kegiatan' },
              { name: 'nomorKontrak', label: 'Nomor Kontrak Terkait', type: 'text', placeholder: 'Opsional' },
              { name: 'lokasi', label: 'Lokasi Kegiatan', type: 'text', placeholder: 'Tempat kegiatan berlangsung' },
              { name: 'pihakHadir', label: 'Pihak yang Hadir', type: 'textarea', rows: 2, cols: 2, placeholder: 'Daftar nama peserta yang hadir' },
              { name: 'hasil', label: 'Hasil / Kesimpulan', type: 'textarea', rows: 4, cols: 2, placeholder: 'Hasil pemeriksaan atau keterangan serah terima' },
              { name: 'scanBA', label: 'Upload Scan BA (PDF max 10MB)', type: 'file', accept: '.pdf', maxMb: 10, acceptText: 'PDF (max 10MB)', cols: 2 }
            ]
          });
        }
      });
    }
  };

  window.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.indexOf('berita-acara-form.html') > -1) {
      setTimeout(function() { PageBeritaAcaraForm.init(); }, 50);
    }
  });

  console.log('✅ page-berita-acara-form loaded');

})();