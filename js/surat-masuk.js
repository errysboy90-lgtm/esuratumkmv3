// ============================================
// SURAT MASUK — List & Form Logic
// ============================================

(function() {
  'use strict';

  window.SuratMasuk = {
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

      Q('surat.masuk.list', {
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
        tanggalMulai: document.getElementById('filterTanggalMulai')?.value || '',
        tanggalAkhir: document.getElementById('filterTanggalAkhir')?.value || '',
        cari: document.getElementById('filterCari')?.value || ''
      };
    },

    renderTable: function() {
      var tbody = document.getElementById('tableBody');
      if (!tbody) return;

      if (this.data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="py-12 text-center"><div class="text-slate-400 text-lg mb-2">📭</div><p class="text-slate-600">Tidak ada data surat masuk</p></td></tr>';
        return;
      }

      var html = '';
      this.data.forEach(function(item) {
        html += '<tr class="hover:bg-slate-50 transition">';
        html += '<td class="px-4 py-3"><input type="checkbox" class="rounded" value="' + item.id + '"></td>';
        html += '<td class="px-4 py-3 font-mono text-sm">' + (item.nomorAgenda || '-') + '</td>';
        html += '<td class="px-4 py-3 text-sm">' + window.fmt.tanggal(item.tanggalTerima) + '</td>';
        html += '<td class="px-4 py-3 font-medium">' + (item.asal || '-') + '</td>';
        html += '<td class="px-4 py-3 text-sm">' + (item.perihal ? (item.perihal.length > 50 ? item.perihal.slice(0, 50) + '...' : item.perihal) : '-') + '</td>';
        html += '<td class="px-4 py-3 text-sm">' + (item.disposisi || '-') + '</td>';
        html += '<td class="px-4 py-3">' + renderStatusPill(item.status) + '</td>';
        html += '<td class="px-4 py-3 text-center">';
        if (item.scanUrl) {
          html += '<a href="' + item.scanUrl + '" target="_blank" class="inline-flex items-center justify-center w-8 h-8 hover:bg-cyan-bright/10 rounded-lg transition"><span class="material-symbols-rounded text-cyan-bright text-lg">attachment</span></a>';
        } else {
          html += '<span class="text-slate-300">-</span>';
        }
        html += '</td>';
        html += '<td class="px-4 py-3"><div class="flex items-center gap-2">';
        html += '<button onclick="SuratMasuk.edit(\'' + item.id + '\')" class="p-1.5 hover:bg-slate-100 rounded-lg transition" title="Edit"><span class="material-symbols-rounded text-lg text-slate-600">edit</span></button>';
        html += '<button onclick="SuratMasuk.delete(\'' + item.id + '\')" class="p-1.5 hover:bg-red-50 rounded-lg transition" title="Hapus"><span class="material-symbols-rounded text-lg text-red-500">delete</span></button>';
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

      // Prev button
      html += '<button onclick="SuratMasuk.goToPage(' + (this.currentPage - 1) + ')" ' +
              (this.currentPage === 1 ? 'disabled' : '') +
              ' class="px-3 py-1.5 border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed">Prev</button>';

      // Page numbers
      for (var i = 1; i <= Math.min(totalPages, 5); i++) {
        var active = i === this.currentPage ? 'bg-cyan-bright text-white' : 'border border-slate-300 hover:bg-slate-50';
        html += '<button onclick="SuratMasuk.goToPage(' + i + ')" class="px-3 py-1.5 rounded-lg ' + active + '">' + i + '</button>';
      }

      // Next button
      html += '<button onclick="SuratMasuk.goToPage(' + (this.currentPage + 1) + ')" ' +
              (this.currentPage === totalPages ? 'disabled' : '') +
              ' class="px-3 py-1.5 border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed">Next</button>';

      buttons.innerHTML = html;
    },

    renderError: function() {
      var tbody = document.getElementById('tableBody');
      if (tbody) {
        tbody.innerHTML = '<tr><td colspan="9" class="py-12 text-center text-red-500">❌ Gagal memuat data. Silakan refresh halaman.</td></tr>';
      }
    },

    goToPage: function(page) {
      var totalPages = Math.ceil(this.totalRecords / this.pageSize);
      if (page < 1 || page > totalPages) return;

      this.currentPage = page;
      this.loadData();
    },

    edit: function(id) {
      window.location.href = 'surat-masuk-form.html?id=' + id;
    },

    delete: function(id) {
      if (!confirm('Yakin ingin menghapus surat masuk ini?')) return;

      T('surat.masuk.delete', { id: id }).then(function() {
        showToast('Surat masuk berhasil dihapus', 'success');
        SuratMasuk.loadData();
      }).catch(function(err) {
        showToast(err.message || 'Gagal menghapus surat masuk', 'error');
      });
    }
  };

  function renderStatusPill(status) {
    var className = 'status-pill ';
    if (status === 'DICATAT') className += 'status-dicatat';
    else if (status === 'DIDISPOSISI') className += 'status-didisposisi';
    else if (status === 'SELESAI') className += 'status-selesai';

    return '<span class="' + className + '">' + status + '</span>';
  }

  function showToast(message, type) {
    var toast = document.createElement('div');
    toast.className = 'toast toast-' + type;
    toast.innerHTML = '<div class="flex items-center space-x-3">' +
                     '<span class="material-symbols-rounded">' + (type === 'success' ? 'check_circle' : 'error') + '</span>' +
                     '<p>' + message + '</p>' +
                     '</div>';

    document.body.appendChild(toast);

    setTimeout(function() {
      toast.remove();
    }, 3000);
  }

  // Initialize on DOM ready
  window.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('surat-masuk.html')) {
      SuratMasuk.init();
    }
  });

  console.log('✅ Surat Masuk loaded');

})();
