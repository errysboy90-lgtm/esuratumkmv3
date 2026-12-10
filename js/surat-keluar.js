// ============================================
// SURAT KELUAR — List & Logic
// ============================================

(function() {
  'use strict';

  window.SuratKeluar = {
    currentPage: 1,
    pageSize: 15,
    totalRecords: 0,
    data: [],

    init: function() {
      this.loadData();
    },

    loadData: function() {
      var self = this;
      var filters = this.getFilters();

      Q('surat.keluar.list', {
        page: this.currentPage,
        pageSize: this.pageSize,
        filters: filters
      }, { ttl: 30000 }).then(function(result) {
        self.data = result.data || [];
        self.totalRecords = result.total || 0;
        self.renderTable();
        self.renderPagination();
      }).catch(function(err) {
        console.error('Failed to load data:', err);
        self.renderError();
      });
    },

    getFilters: function() {
      return {
        status: document.getElementById('filterStatus')?.value || '',
        kodeJenis: document.getElementById('filterJenis')?.value || '',
        tanggalMulai: document.getElementById('filterTanggalMulai')?.value || '',
        tanggalAkhir: document.getElementById('filterTanggalAkhir')?.value || '',
        cari: document.getElementById('filterCari')?.value || ''
      };
    },

    renderTable: function() {
      var tbody = document.getElementById('tableBody');
      if (!tbody) return;

      if (this.data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="py-12 text-center"><div class="text-slate-400 text-lg mb-2">📄</div><p class="text-slate-600">Tidak ada data surat keluar</p></td></tr>';
        return;
      }

      var html = '';
      this.data.forEach(function(item) {
        html += '<tr class="hover:bg-slate-50 transition">';
        html += '<td class="px-4 py-3"><input type="checkbox" class="rounded" value="' + item.id + '"></td>';
        html += '<td class="px-4 py-3 font-mono text-sm">' + (item.nomorSurat || '<span class="text-slate-400">DRAF</span>') + '</td>';
        html += '<td class="px-4 py-3">' + renderJenisBadge(item.kodeJenis) + '</td>';
        html += '<td class="px-4 py-3 text-sm">' + (item.tanggalSurat ? window.fmt.tanggal(item.tanggalSurat) : '-') + '</td>';
        html += '<td class="px-4 py-3 font-medium">' + (item.kepada || '-') + '</td>';
        html += '<td class="px-4 py-3 text-sm">' + truncate(item.perihal, 50) + '</td>';
        html += '<td class="px-4 py-3">' + renderStatusPill(item.status) + '</td>';
        html += '<td class="px-4 py-3 text-center">';

        if (item.qrCode && item.status === 'TERBIT') {
          html += '<button onclick="SuratKeluar.showQR(\'' + item.id + '\')" class="inline-flex items-center justify-center w-8 h-8 hover:bg-cyan-bright/10 rounded-lg transition" title="QR Code"><span class="material-symbols-rounded text-cyan-bright text-lg">qr_code</span></button>';
        } else {
          html += '<span class="text-slate-300">-</span>';
        }

        html += '</td>';
        html += '<td class="px-4 py-3 text-center">';

        if (item.scanUrl) {
          html += '<a href="' + item.scanUrl + '" target="_blank" class="inline-flex items-center justify-center w-8 h-8 hover:bg-cyan-bright/10 rounded-lg transition"><span class="material-symbols-rounded text-cyan-bright text-lg">attachment</span></a>';
        } else {
          html += '<span class="text-slate-300">-</span>';
        }

        html += '</td>';
        html += '<td class="px-4 py-3">';
        html += '<div class="flex items-center gap-2">';

        if (item.status === 'DRAF') {
          html += '<button onclick="SuratKeluar.terbitkan(\'' + item.id + '\')" class="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs rounded-lg transition font-medium" title="Terbitkan">Terbitkan</button>';
          html += '<button onclick="SuratKeluar.edit(\'' + item.id + '\')" class="p-1.5 hover:bg-slate-100 rounded-lg transition" title="Edit"><span class="material-symbols-rounded text-lg text-slate-600">edit</span></button>';
          html += '<button onclick="SuratKeluar.delete(\'' + item.id + '\')" class="p-1.5 hover:bg-red-50 rounded-lg transition" title="Hapus"><span class="material-symbols-rounded text-lg text-red-500">delete</span></button>';
        } else if (item.status === 'TERBIT') {
          html += '<button onclick="SuratKeluar.downloadQR(\'' + item.id + '\')" class="p-1.5 hover:bg-cyan-bright/10 rounded-lg transition" title="Download QR"><span class="material-symbols-rounded text-lg text-cyan-bright">download</span></button>';
          html += '<button onclick="SuratKeluar.tarik(\'' + item.id + '\')" class="p-1.5 hover:bg-orange-50 rounded-lg transition" title="Tarik Surat"><span class="material-symbols-rounded text-lg text-orange-600">undo</span></button>';
        }

        html += '</div></td>';
        html += '</tr>';
      });

      tbody.innerHTML = html;
    },

    renderPagination: function() {
      var info = document.getElementById('paginationInfo');
      var buttons = document.getElementById('paginationButtons');

      if (!info || !buttons) return;

      var start = (this.currentPage - 1) * this.pageSize + 1;
      var end = Math.min(this.currentPage * this.pageSize, this.totalRecords);

      info.textContent = start + '-' + end + ' dari ' + this.totalRecords;

      var totalPages = Math.ceil(this.totalRecords / this.pageSize);
      var html = '';

      html += '<button onclick="SuratKeluar.goToPage(' + (this.currentPage - 1) + ')" ' +
              (this.currentPage === 1 ? 'disabled' : '') +
              ' class="px-3 py-1.5 border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed">Prev</button>';

      for (var i = 1; i <= Math.min(totalPages, 5); i++) {
        var active = i === this.currentPage ? 'bg-cyan-bright text-white' : 'border border-slate-300 hover:bg-slate-50';
        html += '<button onclick="SuratKeluar.goToPage(' + i + ')" class="px-3 py-1.5 rounded-lg ' + active + '">' + i + '</button>';
      }

      html += '<button onclick="SuratKeluar.goToPage(' + (this.currentPage + 1) + ')" ' +
              (this.currentPage === totalPages ? 'disabled' : '') +
              ' class="px-3 py-1.5 border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed">Next</button>';

      buttons.innerHTML = html;
    },

    renderError: function() {
      var tbody = document.getElementById('tableBody');
      if (tbody) {
        tbody.innerHTML = '<tr><td colspan="9" class="py-12 text-center text-red-500">❌ Gagal memuat data.</td></tr>';
      }
    },

    goToPage: function(page) {
      var totalPages = Math.ceil(this.totalRecords / this.pageSize);
      if (page < 1 || page > totalPages) return;

      this.currentPage = page;
      this.loadData();
    },

    edit: function(id) {
      window.location.href = 'surat-keluar-form.html?id=' + id;
    },

    delete: function(id) {
      if (!confirm('Yakin ingin menghapus surat keluar ini?')) return;

      T('surat.keluar.delete', { id: id }).then(function() {
        showToast('Surat keluar berhasil dihapus', 'success');
        SuratKeluar.loadData();
      }).catch(function(err) {
        showToast(err.message || 'Gagal menghapus', 'error');
      });
    },

    terbitkan: function(id) {
      if (!confirm('Terbitkan surat keluar ini?\n\nNomor surat akan digenerate otomatis dan tidak dapat diubah.')) return;

      T('surat.keluar.terbitkan', { id: id }).then(function(result) {
        showToast('Surat berhasil diterbitkan dengan nomor ' + result.data.nomorSurat, 'success');
        SuratKeluar.loadData();
      }).catch(function(err) {
        showToast(err.message || 'Gagal menerbitkan', 'error');
      });
    },

    tarik: function(id) {
      var alasan = prompt('Alasan penarikan surat (minimal 10 karakter):');
      if (!alasan || alasan.length < 10) {
        alert('Alasan penarikan wajib diisi minimal 10 karakter');
        return;
      }

      T('surat.keluar.tarik', { id: id, alasan: alasan }).then(function() {
        showToast('Surat berhasil ditarik', 'success');
        SuratKeluar.loadData();
      }).catch(function(err) {
        showToast(err.message || 'Gagal menarik surat', 'error');
      });
    },

    showQR: function(id) {
      var item = this.data.find(function(d) { return d.id === id; });
      if (!item || !item.qrCode) return;

      var modal = document.createElement('div');
      modal.className = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50';
      modal.innerHTML = '<div class="bg-white rounded-xl p-6 max-w-md">' +
                       '<h3 class="text-lg font-semibold mb-4">QR Code - ' + item.nomorSurat + '</h3>' +
                       '<img src="' + item.qrCode + '" class="w-full max-w-xs mx-auto mb-4">' +
                       '<button onclick="this.closest(\'.fixed\').remove()" class="w-full px-4 py-2 bg-slate-200 hover:bg-slate-300 rounded-lg">Tutup</button>' +
                       '</div>';

      document.body.appendChild(modal);
    },

    downloadQR: function(id) {
      var item = this.data.find(function(d) { return d.id === id; });
      if (!item || !item.qrCode) return;

      var link = document.createElement('a');
      link.href = item.qrCode;
      link.download = 'QR_' + item.nomorSurat.replace(/\//g, '_') + '.png';
      link.click();
    }
  };

  function renderJenisBadge(kode) {
    var classMap = {
      'SPN': 'jenis-spn',
      'INV': 'jenis-inv',
      'KWT': 'jenis-kwt',
      'PO': 'jenis-po',
      'SPK': 'jenis-spk',
      'KTR': 'jenis-ktr',
      'ADD': 'jenis-add'
    };

    var className = classMap[kode] || 'jenis-spn';
    return '<span class="jenis-badge ' + className + '">' + kode + '</span>';
  }

  function renderStatusPill(status) {
    var className = 'status-pill ';
    if (status === 'DRAF') className += 'status-draf';
    else if (status === 'TERBIT') className += 'status-terbit';
    else if (status === 'DITARIK') className += 'status-ditarik';

    return '<span class="' + className + '">' + status + '</span>';
  }

  function truncate(str, len) {
    if (!str) return '-';
    return str.length > len ? str.slice(0, len) + '...' : str;
  }

  function showToast(message, type) {
    var toast = document.createElement('div');
    toast.className = 'fixed top-20 right-6 z-50 px-6 py-4 rounded-lg shadow-lg flex items-center space-x-3';

    if (type === 'success') {
      toast.classList.add('bg-emerald-50', 'border-2', 'border-emerald-500');
      toast.innerHTML = '<span class="material-symbols-rounded text-emerald-600">check_circle</span><p class="text-emerald-900 font-medium">' + message + '</p>';
    } else {
      toast.classList.add('bg-red-50', 'border-2', 'border-red-500');
      toast.innerHTML = '<span class="material-symbols-rounded text-red-600">error</span><p class="text-red-900 font-medium">' + message + '</p>';
    }

    document.body.appendChild(toast);

    setTimeout(function() {
      toast.remove();
    }, type === 'success' ? 3000 : 5000);
  }

  window.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('surat-keluar.html')) {
      SuratKeluar.init();
    }
  });

  console.log('✅ Surat Keluar loaded');

})();
