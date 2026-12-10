// ============================================
// PAGE: KONTRAK MASUK — Form Tambah/Edit
// ============================================

(function() {
  'use strict';

  var id = new URLSearchParams(window.location.search).get('id') || '';
  var isEdit = !!id;

  window.PageKontrakMasukForm = {
    init: function() {
      Shell.render({
        pageId: 'kontrak-masuk',
        breadcrumb: '<span>Dashboard</span><span class="mx-2">/</span><a href="kontrak-masuk.html" class="hover:text-cyan-bright">Kontrak Masuk</a><span class="mx-2">/</span><span class="font-medium text-slate-900">' + (isEdit ? 'Edit' : 'Tambah Baru') + '</span>',
        render: function(container) {
          CRUD.renderForm(container, {
            title: isEdit ? 'Edit Kontrak Masuk' : 'Tambah Kontrak Masuk',
            subtitle: 'Input kontrak yang diterima dari PLN/PEMDA/DESA',
            action: isEdit ? 'kontrak.masuk.update' : 'kontrak.masuk.create',
            getAction: 'kontrak.masuk.get',
            id: id,
            submitLabel: isEdit ? 'Simpan Perubahan' : 'Simpan Kontrak',
            cancelHref: 'kontrak-masuk.html',
            onSuccess: function() { window.location.href = 'kontrak-masuk.html'; },
            banner: {
              type: 'amber',
              icon: 'warning',
              text: 'Nomor Kontrak diinput manual sesuai dokumen asli. Upload PDF <strong>WAJIB</strong>. Tidak ada QR Code e-SURAT (ini dokumen dari pihak lain).'
            },
            fields: [
              { name: 'idInternal', label: 'ID Internal (auto-generate)', type: 'text', readonly: true, placeholder: 'KM-YYYY-NNNN (otomatis)', help: 'Dibuat otomatis saat simpan' },
              { name: 'nomorKontrak', label: 'Nomor Kontrak', type: 'text', required: true, placeholder: 'Contoh: 001/PLN/XII/2026', help: 'Sesuai dokumen asli dari pemberi kerja' },
              { name: 'pihakPemberiKerja', label: 'Pihak Pemberi Kerja', type: 'select', required: true, options: ['PLN', 'PEMDA', 'DESA', 'Kementerian', 'BUMN', 'Swasta'] },
              { name: 'picKontak', label: 'PIC Kontak dari Pemberi Kerja', type: 'text', placeholder: 'Nama + No. Telepon' },
              { name: 'nilaiKontrak', label: 'Nilai Kontrak (Rp)', type: 'currency', placeholder: '0' },
              { name: 'tanggalMulai', label: 'Tanggal Mulai', type: 'date', required: true },
              { name: 'tanggalBerakhir', label: 'Tanggal Berakhir', type: 'date', required: true },
              { name: 'jenisPekerjaan', label: 'Jenis Pekerjaan', type: 'textarea', required: true, rows: 3, cols: 2, placeholder: 'Contoh: Pengadaan ATK untuk Kantor Desa Sukamaju' },
              { name: 'catatan', label: 'Catatan', type: 'textarea', rows: 2, cols: 2, placeholder: 'Opsional' },
              { name: 'scanKontrak', label: 'Upload PDF Kontrak (WAJIB)', type: 'file', required: !isEdit, accept: '.pdf', maxMb: 10, acceptText: 'PDF (max 10MB)', cols: 2 }
            ]
          });

          var info = document.createElement('div');
          info.className = 'mt-4 max-w-4xl p-4 bg-blue-50 border-l-4 border-blue-500 rounded-lg text-sm text-blue-900 flex items-start space-x-2';
          info.innerHTML = '<span class="material-symbols-rounded text-lg">notifications</span>' +
            '<span>Kontrak Masuk terintegrasi dengan Radar Tenggat. Notifikasi email dikirim H-90/60/30/7 sebelum kontrak berakhir.</span>';
          var form = container.querySelector('.max-w-4xl');
          if (form) form.after(info);
        }
      });
    }
  };

  window.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.indexOf('kontrak-masuk-form.html') > -1) {
      setTimeout(function() { PageKontrakMasukForm.init(); }, 50);
    }
  });

  console.log('✅ page-kontrak-masuk-form loaded');

})();