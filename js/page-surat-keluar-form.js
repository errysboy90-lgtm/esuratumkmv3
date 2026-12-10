// ============================================
// PAGE: SURAT KELUAR — Form Tambah/Edit
// ============================================

(function() {
  'use strict';

  var id = new URLSearchParams(window.location.search).get('id') || '';
  var isEdit = !!id;

  window.PageSuratKeluarForm = {
    init: function() {
      var self = this;

      // Load master data (jenis surat & pejabat) — 1 batch
      Promise.all([
        Q('master.jenis.surat', {}, { ttl: 3600000 }),
        Q('master.pejabat', {}, { ttl: 3600000 })
      ]).then(function(res) {
        var jenis = (res[0] || []).map(function(j) {
          return { value: j.kodeJenis, label: j.kodeJenis + ' — ' + j.namaJenis };
        });
        var pejabat = (res[1] || []).map(function(p) {
          return { value: p.id, label: (p.namaPejabat || '') + (p.gelar ? ', ' + p.gelar : '') + ' — ' + (p.jabatan || '') };
        });

        self.renderForm(jenis, pejabat);
      }).catch(function(err) {
        Toast.error('Gagal memuat data master: ' + err.message);
        self.renderForm([], []);
      });
    },

    renderForm: function(jenisOptions, pejabatOptions) {
      Shell.render({
        pageId: 'surat-keluar',
        breadcrumb: '<span>Dashboard</span><span class="mx-2">/</span><a href="surat-keluar.html" class="hover:text-cyan-bright">Surat Keluar</a><span class="mx-2">/</span><span class="font-medium text-slate-900">' + (isEdit ? 'Edit' : 'Tambah Baru') + '</span>',
        render: function(container) {
          if (isEdit) {
            // Load existing and show read-only info for published letters
            Q('surat.keluar.get', { id: id }, { ttl: 0 }).then(function(data) {
              if (data.status !== 'DRAF') {
                showPublishedView(container, data);
              } else {
                CRUD.renderForm(container, buildFormConfig(jenisOptions, pejabatOptions));
              }
            }).catch(function(err) {
              Toast.error('Gagal memuat data: ' + err.message);
            });
          } else {
            CRUD.renderForm(container, buildFormConfig(jenisOptions, pejabatOptions));
          }
        }
      });
    }
  };

  function buildFormConfig(jenisOptions, pejabatOptions) {
    return {
      title: isEdit ? 'Edit Surat Keluar' : 'Tambah Surat Keluar',
      subtitle: 'Dokumen akan tersimpan sebagai DRAF. Nomor surat & QR Code dibuat saat tombol Terbitkan ditekan.',
      breadcrumb: '',
      banner: {
        type: 'blue',
        icon: 'info',
        text: '<strong>Status: DRAF</strong> — Nomor surat akan diterbitkan otomatis saat Anda klik tombol <strong>"Simpan"</strong> lalu <strong>"Terbitkan"</strong> dari list. Pastikan data sudah benar sebelum menerbitkan.'
      },
      action: isEdit ? 'surat.keluar.update' : 'surat.keluar.create',
      getAction: 'surat.keluar.get',
      id: id,
      submitLabel: isEdit ? 'Simpan Perubahan' : 'Simpan Draf',
      cancelHref: 'surat-keluar.html',
      onSuccess: function() { window.location.href = 'surat-keluar.html'; },
      fields: [
        { name: 'kodeJenis', label: 'Jenis Surat', type: 'select', required: true, options: jenisOptions },
        { name: 'pejabatTTD', label: 'Pejabat Penandatangan', type: 'select', required: true, options: pejabatOptions },
        { name: 'kepada', label: 'Kepada', type: 'text', required: true, placeholder: 'Nama instansi / perusahaan penerima', cols: 2 },
        { name: 'perihal', label: 'Perihal', type: 'textarea', required: true, maxlength: 500, rows: 4, placeholder: 'Perihal surat (maks. 500 karakter)', cols: 2 }
      ]
    };
  }

  function showPublishedView(container, data) {
    var statusPill = '<span class="status-pill status-terbit text-base px-4 py-1.5">TERBIT</span>';

    container.innerHTML =
      '<div class="mb-4 text-sm text-slate-600">Dashboard / <a href="surat-keluar.html" class="hover:text-cyan-bright">Surat Keluar</a> / Detail</div>' +
      '<div class="bg-white rounded-xl shadow-sm border border-slate-200 max-w-4xl">' +
        '<div class="px-8 py-6 border-b border-slate-200 flex items-center justify-between">' +
          '<div><h2 class="text-2xl font-heading font-bold text-slate-900">Detail Surat Keluar</h2>' +
          '<p class="text-sm text-slate-600 mt-1">Dokumen sudah terbit — data utama tidak dapat diubah</p></div>' + statusPill +
        '</div>' +
        '<div class="p-8 space-y-5">' +
          '<div><label class="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Nomor Surat</label>' +
            '<p class="font-mono text-lg font-semibold text-slate-900 bg-slate-50 rounded-lg px-4 py-3">' + escapeHtml(data.nomorSurat) + '</p></div>' +
          '<div class="grid grid-cols-2 gap-6">' +
            '<div><label class="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Tanggal Surat</label>' +
              '<p class="text-slate-900 font-medium">' + fmt.tanggalLengkap(data.tanggalSurat) + '</p></div>' +
            '<div><label class="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Jenis</label>' +
              '<p class="text-slate-900 font-medium">' + escapeHtml(data.kodeJenis) + '</p></div>' +
            '<div><label class="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Kepada</label>' +
              '<p class="text-slate-900 font-medium">' + escapeHtml(data.kepada) + '</p></div>' +
            '<div><label class="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Pejabat TTD</label>' +
              '<p class="text-slate-900 font-medium">' + escapeHtml(data.pejabatTTD) + '</p></div>' +
          '</div>' +
          '<div><label class="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Perihal</label>' +
            '<p class="text-slate-900">' + escapeHtml(data.perihal) + '</p></div>' +
          (data.qrCode ?
            '<div><label class="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">QR Code Verifikasi</label>' +
            '<img src="' + data.qrCode + '" class="w-40 h-40 rounded-lg border border-slate-200"></div>' : '') +
        '</div>' +
        '<div class="px-8 py-5 border-t border-slate-200 bg-slate-50 flex items-center justify-between rounded-b-xl">' +
          '<a href="surat-keluar.html" class="px-6 py-2.5 border-2 border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-white transition">Kembali</a>' +
          '<div class="flex gap-3">' +
            (data.status === 'TERBIT' ?
              '<button onclick="PageSuratKeluarForm.tarik(\'' + data.id + '\')" class="px-6 py-2.5 border-2 border-red-500 text-red-600 rounded-lg font-medium hover:bg-red-50 transition">Tarik Surat</button>' : '') +
            '<button onclick="PageSuratKeluarForm.uploadScan(\'' + data.id + '\')" class="px-6 py-2.5 bg-cyan-bright text-white rounded-lg font-semibold hover:shadow-lg transition">Upload Scan</button>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  window.PageSuratKeluarForm = window.PageSuratKeluarForm || {};
  window.PageSuratKeluarForm.tarik = function(id) {
    var alasan = prompt('Alasan penarikan (minimal 10 karakter):');
    if (!alasan || alasan.length < 10) { Toast.error('Alasan minimal 10 karakter'); return; }
    T('surat.keluar.tarik', { id: id, alasan: alasan }).then(function(res) {
      Toast.success(res.message || 'Surat ditarik');
      setTimeout(function() { window.location.href = 'surat-keluar.html'; }, 800);
    }).catch(function(err) { Toast.error(err.message); });
  };

  window.PageSuratKeluarForm.uploadScan = function(id) {
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/pdf';
    input.onchange = function() {
      var file = input.files[0];
      if (!file) return;
      if (file.size > 10 * 1024 * 1024) { Toast.error('Ukuran file maksimal 10MB'); return; }

      Toast.info('Mengunggah...');
      var reader = new FileReader();
      reader.onload = function() {
        var base64 = reader.result.split(',')[1];
        T('surat.keluar.uploadScan', {
          id: id, fileData: base64, fileName: file.name, mimeType: file.type
        }).then(function(res) {
          Toast.success('Scan berhasil diunggah');
          setTimeout(function() { window.location.reload(); }, 800);
        }).catch(function(err) { Toast.error(err.message); });
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  window.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.indexOf('surat-keluar-form.html') > -1) {
      setTimeout(function() { PageSuratKeluarForm.init(); }, 50);
    }
  });

})();
