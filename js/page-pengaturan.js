// ============================================
// PAGE: PENGATURAN MASTER (Tab-based)
// ============================================

(function() {
  'use strict';

  var activeTab = 'profil';

  window.PagePengaturan = {
    init: function() {
      Shell.render({
        pageId: 'pengaturan',
        breadcrumb: '<span class="font-medium text-slate-900">Dashboard</span><span class="mx-2">/</span><span>Pengaturan</span>',
        render: function(container) {
          container.innerHTML =
            '<div class="mb-6">' +
              '<h1 class="text-3xl font-heading font-bold text-slate-900">Pengaturan</h1>' +
              '<p class="text-slate-600 mt-1">Kelola profil perusahaan, pejabat penandatangan, dan akun pengguna</p>' +
            '</div>' +
            '<div class="bg-white rounded-xl border border-slate-200 shadow-sm">' +
              '<div class="flex overflow-x-auto border-b border-slate-200 px-2" id="tabBar">' +
                '<button class="tab-btn active" data-tab="profil" onclick="PagePengaturan.switchTab(\'profil\')">Profil Perusahaan</button>' +
                '<button class="tab-btn" data-tab="pejabat" onclick="PagePengaturan.switchTab(\'pejabat\')">Pejabat Penandatangan</button>' +
                '<button class="tab-btn" data-tab="pengguna" onclick="PagePengaturan.switchTab(\'pengguna\')">Manajemen Pengguna</button>' +
              '</div>' +
              '<div id="tabContent" class="p-6"></div>' +
            '</div>';

          PagePengaturan.switchTab('profil');
        }
      });
    },

    switchTab: function(tab) {
      activeTab = tab;
      document.querySelectorAll('#tabBar .tab-btn').forEach(function(b) {
        b.classList.toggle('active', b.getAttribute('data-tab') === tab);
      });
      var content = document.getElementById('tabContent');
      if (!content) return;
      content.innerHTML = '<div class="animate-pulse space-y-3"><div class="h-10 bg-slate-100 rounded"></div><div class="h-10 bg-slate-100 rounded"></div><div class="h-10 bg-slate-100 rounded"></div></div>';

      if (tab === 'profil') renderProfil(content);
      else if (tab === 'pejabat') renderPejabat(content);
      else renderPengguna(content);
    }
  };

  // ---------- TAB 1: PROFIL PERUSAHAAN ----------
  function renderProfil(content) {
    Q('master.perusahaan', {}, { ttl: 0 }).then(function(d) {
      d = d || {};
      content.innerHTML =
        '<div class="max-w-2xl space-y-4">' +
          field('namaPerusahaan', 'Nama Perusahaan', d.namaPerusahaan, 'PT. Contoh UMKM Indonesia') +
          field('namaSingkat', 'Nama Singkat (untuk nomor surat)', d.namaSingkat, 'PT-CONTOH') +
          field('alamat', 'Alamat', d.alamat, 'Jl. Contoh No. 123', true) +
          field('telepon', 'Telepon', d.telepon, '021-12345678') +
          field('email', 'Email', d.email, 'info@perusahaan.com', false, 'email') +
          field('website', 'Website', d.website, 'https://perusahaan.com') +
          '<div class="pt-2">' +
            '<button onclick="PagePengaturan.simpanProfil()" class="px-8 py-2.5 bg-cyan-bright text-white rounded-lg font-semibold hover:shadow-lg transition flex items-center space-x-2">' +
              '<span class="material-symbols-rounded text-lg">save</span><span>Simpan Profil</span></button>' +
          '</div>' +
        '</div>';
    }).catch(function(err) {
      content.innerHTML = '<p class="text-sm text-red-500">Gagal memuat profil: ' + escapeHtml(err.message) + '</p>';
    });
  }

  function field(name, label, value, placeholder, isTextarea, type) {
    var input = isTextarea ?
      '<textarea id="p_' + name + '" rows="2" class="form-input resize-none" placeholder="' + escapeHtml(placeholder || '') + '">' + escapeHtml(value || '') + '</textarea>' :
      '<input type="' + (type || 'text') + '" id="p_' + name + '" value="' + escapeHtml(value || '') + '" placeholder="' + escapeHtml(placeholder || '') + '" class="form-input">';
    return '<div><label class="block text-sm font-medium text-slate-900 mb-2">' + label + '</label>' + input + '</div>';
  }

  window.PagePengaturan.simpanProfil = function() {
    var payload = {};
    ['namaPerusahaan', 'namaSingkat', 'alamat', 'telepon', 'email', 'website'].forEach(function(k) {
      var el = document.getElementById('p_' + k);
      if (el) payload[k] = el.value;
    });

    if (!payload.namaPerusahaan) { Toast.error('Nama perusahaan wajib diisi'); return; }

    T('master.perusahaan.update', payload).then(function() {
      Toast.success('Profil perusahaan berhasil disimpan');
    }).catch(function(err) {
      Toast.error(err.message || 'Gagal menyimpan profil');
    });
  };

  // ---------- TAB 2: PEJABAT PENANDATANGAN ----------
  function renderPejabat(content) {
    Q('master.pejabat', {}, { ttl: 0 }).then(function(list) {
      list = list || [];
      var rows = list.length ? list.map(function(p) {
        return '<tr class="hover:bg-slate-50">' +
          '<td class="px-4 py-3 text-sm font-medium">' + escapeHtml(p.namaPejabat || '-') + (p.gelar ? ', ' + escapeHtml(p.gelar) : '') + '</td>' +
          '<td class="px-4 py-3 text-sm">' + escapeHtml(p.jabatan || '-') + '</td>' +
          '<td class="px-4 py-3 text-sm font-mono text-slate-600">' + escapeHtml(p.nip || '-') + '</td>' +
          '<td class="px-4 py-3">' + (p.aktif === 'YA'
              ? '<span class="status-pill status-aktif">AKTIF</span>'
              : '<span class="status-pill status-berakhir">NONAKTIF</span>') + '</td>' +
          '<td class="px-4 py-3"><div class="flex gap-1 justify-end">' +
            '<button onclick="PagePengaturan.editPejabat(\'' + p.id + '\')" class="p-1.5 hover:bg-slate-100 rounded-lg" title="Edit"><span class="material-symbols-rounded text-lg text-slate-600">edit</span></button>' +
            '<button onclick="PagePengaturan.hapusPejabat(\'' + p.id + '\')" class="p-1.5 hover:bg-red-50 rounded-lg" title="Hapus"><span class="material-symbols-rounded text-lg text-red-500">delete</span></button>' +
          '</div></td></tr>';
      }).join('') :
        '<tr><td colspan="5" class="py-10 text-center text-slate-500 text-sm">Belum ada pejabat penandatangan</td></tr>';

      content.innerHTML =
        '<div class="flex items-center justify-between mb-4">' +
          '<p class="text-sm text-slate-600">Pejabat yang aktif akan muncul di dropdown form Surat Keluar & Kontrak.</p>' +
          '<button onclick="PagePengaturan.tambahPejabat()" class="flex items-center space-x-2 px-5 py-2 bg-cyan-bright text-white rounded-lg font-medium text-sm hover:shadow-lg transition">' +
            '<span class="material-symbols-rounded text-lg">add</span><span>Tambah Pejabat</span></button>' +
        '</div>' +
        '<div class="overflow-x-auto border border-slate-200 rounded-lg">' +
          '<table class="w-full"><thead><tr class="bg-slate-50 border-b border-slate-200">' +
            '<th class="table-header">Nama</th><th class="table-header">Jabatan</th>' +
            '<th class="table-header">NIP</th><th class="table-header">Status</th>' +
            '<th class="table-header text-right">Aksi</th>' +
          '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<div id="modalPejabat"></div>';
    }).catch(function(err) {
      content.innerHTML = '<p class="text-sm text-red-500">Gagal memuat pejabat: ' + escapeHtml(err.message) + '</p>';
    });
  }

  window.PagePengaturan.tambahPejabat = function() {
    showPejabatModal(null);
  };

  window.PagePengaturan.editPejabat = function(id) {
    Q('master.pejabat', {}, { ttl: 0 }).then(function(list) {
      var p = (list || []).filter(function(x) { return x.id === id; })[0];
      showPejabatModal(p || null);
    });
  };

  function showPejabatModal(p) {
    var isEdit = !!p;
    p = p || {};
    var host = document.getElementById('modalPejabat');
    if (!host) return;

    host.innerHTML =
      '<div class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background:rgba(0,0,0,0.6);backdrop-filter:blur(6px)">' +
        '<div class="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 relative">' +
          '<button onclick="document.getElementById(\'modalPejabat\').innerHTML=\'\'" class="absolute top-4 right-4 text-slate-400 hover:text-slate-600">' +
            '<span class="material-symbols-rounded">close</span></button>' +
          '<h3 class="text-xl font-heading font-bold text-slate-900 mb-4">' + (isEdit ? 'Edit Pejabat' : 'Tambah Pejabat') + '</h3>' +
          '<div class="space-y-3">' +
            modalField('pj_namaPejabat', 'Nama Pejabat', p.namaPejabat, 'Budi Santoso') +
            modalField('pj_gelar', 'Gelar', p.gelar, 'S.E., M.M.') +
            modalField('pj_jabatan', 'Jabatan', p.jabatan, 'Direktur Utama') +
            modalField('pj_nip', 'NIP', p.nip, '196501011990031001') +
            modalField('pj_email', 'Email', p.email, 'pejabat@perusahaan.com', 'email') +
          '</div>' +
          '<div class="flex justify-end gap-3 mt-6">' +
            '<button onclick="document.getElementById(\'modalPejabat\').innerHTML=\'\'" class="px-5 py-2 border-2 border-slate-300 rounded-lg font-medium text-slate-700">Batal</button>' +
            '<button onclick="PagePengaturan.simpanPejabat(' + (isEdit ? "'" + p.id + "'" : 'null') + ')" class="px-6 py-2 bg-cyan-bright text-white rounded-lg font-semibold">Simpan</button>' +
          '</div>' +
        '</div></div>';
  }

  function modalField(id, label, value, placeholder, type) {
    return '<div><label class="block text-xs font-medium text-slate-600 mb-1">' + label + '</label>' +
      '<input type="' + (type || 'text') + '" id="' + id + '" value="' + escapeHtml(value || '') + '" placeholder="' + escapeHtml(placeholder || '') + '" class="form-input"></div>';
  }

  window.PagePengaturan.simpanPejabat = function(id) {
    var payload = {
      namaPejabat: (document.getElementById('pj_namaPejabat') || {}).value || '',
      gelar: (document.getElementById('pj_gelar') || {}).value || '',
      jabatan: (document.getElementById('pj_jabatan') || {}).value || '',
      nip: (document.getElementById('pj_nip') || {}).value || '',
      email: (document.getElementById('pj_email') || {}).value || '',
      aktif: 'YA'
    };
    if (!payload.namaPejabat) { Toast.error('Nama pejabat wajib diisi'); return; }
    if (id) payload.id = id;

    T(id ? 'master.pejabat.update' : 'master.pejabat.create', payload).then(function() {
      Toast.success('Pejabat berhasil disimpan');
      document.getElementById('modalPejabat').innerHTML = '';
      PagePengaturan.switchTab('pejabat');
    }).catch(function(err) {
      Toast.error(err.message || 'Gagal menyimpan pejabat');
    });
  };

  window.PagePengaturan.hapusPejabat = function(id) {
    if (!confirm('Hapus pejabat ini?')) return;
    T('master.pejabat.delete', { id: id }).then(function() {
      Toast.success('Pejabat berhasil dihapus');
      PagePengaturan.switchTab('pejabat');
    }).catch(function(err) {
      Toast.error(err.message || 'Gagal menghapus pejabat');
    });
  };

  // ---------- TAB 3: MANAJEMEN PENGGUNA ----------
  function renderPengguna(content) {
    var role = (Sesi.user && Sesi.user.role) || '';
    if (role !== 'SUPER_ADMIN') {
      content.innerHTML = '<div class="py-12 text-center">' +
        '<span class="material-symbols-rounded text-slate-300" style="font-size:72px">lock</span>' +
        '<p class="text-slate-600 mt-3">Hanya <strong>Super Admin</strong> yang dapat mengakses manajemen pengguna.</p></div>';
      return;
    }

    Q('pengguna.list', {}, { ttl: 0 }).then(function(list) {
      list = list || [];
      var roleBadge = function(r) {
        if (r === 'SUPER_ADMIN') return '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold" style="background:#FEE2E2;color:#991B1B"><span class="material-symbols-rounded text-xs">workspace_premium</span>Super Admin</span>';
        if (r === 'ADMIN') return '<span class="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold" style="background:#DBEAFE;color:#1E3A8A">Admin</span>';
        return '<span class="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold" style="background:#DCFCE7;color:#166534">Staff</span>';
      };

      var rows = list.length ? list.map(function(u) {
        return '<tr class="hover:bg-slate-50">' +
          '<td class="px-4 py-3 text-sm font-mono font-medium">' + escapeHtml(u.username || '-') + '</td>' +
          '<td class="px-4 py-3 text-sm">' + escapeHtml(u.nama || '-') + '</td>' +
          '<td class="px-4 py-3">' + roleBadge(u.role) + '</td>' +
          '<td class="px-4 py-3 text-xs text-slate-500">' + (u.lastLogin ? fmt.tanggalWaktu(u.lastLogin) : 'Belum pernah') + '</td>' +
          '<td class="px-4 py-3 text-right">' +
            '<button onclick="PagePengaturan.hapusUser(\'' + u.id + '\',\'' + escapeHtml(u.username || '') + '\')" class="p-1.5 hover:bg-red-50 rounded-lg" title="Hapus"><span class="material-symbols-rounded text-lg text-red-500">delete</span></button>' +
          '</td></tr>';
      }).join('') :
        '<tr><td colspan="5" class="py-10 text-center text-slate-500 text-sm">Belum ada akun pengguna selain akses darurat</td></tr>';

      content.innerHTML =
        '<div class="flex items-center justify-between mb-4">' +
          '<p class="text-sm text-slate-600">Kelola akun yang dapat masuk ke panel admin.</p>' +
          '<button onclick="PagePengaturan.tambahUser()" class="flex items-center space-x-2 px-5 py-2 bg-cyan-bright text-white rounded-lg font-medium text-sm hover:shadow-lg transition">' +
            '<span class="material-symbols-rounded text-lg">person_add</span><span>Tambah User</span></button>' +
        '</div>' +
        '<div class="overflow-x-auto border border-slate-200 rounded-lg">' +
          '<table class="w-full"><thead><tr class="bg-slate-50 border-b border-slate-200">' +
            '<th class="table-header">Username</th><th class="table-header">Nama</th>' +
            '<th class="table-header">Role</th><th class="table-header">Login Terakhir</th>' +
            '<th class="table-header text-right">Aksi</th>' +
          '</tr></thead><tbody>' + rows + '</tbody></table></div>';
    }).catch(function(err) {
      content.innerHTML = '<p class="text-sm text-red-500">Gagal memuat pengguna: ' + escapeHtml(err.message) + ' (endpoint pengguna.list mungkin belum tersedia)</p>';
    });
  }

  window.PagePengaturan.tambahUser = function() {
    var username = prompt('Username baru (4-20 karakter alfanumerik/underscore):');
    if (!username) return;
    if (!/^[a-zA-Z0-9_]{4,20}$/.test(username)) {
      Toast.error('Username harus 4-20 karakter alfanumerik/underscore');
      return;
    }

    var nama = prompt('Nama lengkap pengguna:') || username;
    var role = (prompt('Role (SUPER_ADMIN / ADMIN / STAFF):', 'ADMIN') || 'ADMIN').toUpperCase();
    if (['SUPER_ADMIN', 'ADMIN', 'STAFF'].indexOf(role) === -1) {
      Toast.error('Role tidak valid. Gunakan SUPER_ADMIN, ADMIN, atau STAFF.');
      return;
    }
    var password = prompt('Password awal (minimal 8 karakter, kombinasi huruf & angka):');
    if (!password || password.length < 8) {
      Toast.error('Password minimal 8 karakter');
      return;
    }

    T('master.pengguna.create', {
      username: username, nama: nama, role: role, password: password
    }).then(function() {
      Toast.success('User berhasil dibuat');
      PagePengaturan.switchTab('pengguna');
    }).catch(function(err) {
      Toast.error(err.message || 'Gagal membuat user');
    });
  };

  window.PagePengaturan.hapusUser = function(id, username) {
    if (username === 'darurat') {
      Toast.error('Akun akses darurat tidak dapat dihapus');
      return;
    }
    if (!confirm('Hapus akun "' + username + '"?')) return;
    T('master.pengguna.delete', { id: id }).then(function() {
      Toast.success('User berhasil dihapus');
      PagePengaturan.switchTab('pengguna');
    }).catch(function(err) {
      Toast.error(err.message || 'Gagal menghapus user');
    });
  };

  window.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.indexOf('pengaturan.html') > -1) {
      setTimeout(function() { PagePengaturan.init(); }, 50);
    }
  });

  console.log('✅ page-pengaturan loaded');
})();
