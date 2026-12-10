// ============================================
// SHELL — Sidebar + Topbar Injection (DRY)
// ============================================

(function() {
  'use strict';

  var MENU = [
    { id: 'dashboard', href: 'dashboard.html', icon: 'dashboard', label: 'Dashboard', roles: ['SUPER_ADMIN','ADMIN','STAFF'] },
    { id: 'surat-masuk', href: 'surat-masuk.html', icon: 'inbox', label: 'Surat Masuk', roles: ['SUPER_ADMIN','ADMIN','STAFF'] },
    { id: 'surat-keluar', href: 'surat-keluar.html', icon: 'send', label: 'Surat Keluar', roles: ['SUPER_ADMIN','ADMIN','STAFF'] },
    { id: 'kontrak-keluar', href: 'kontrak-keluar.html', icon: 'description', label: 'Kontrak Keluar', roles: ['SUPER_ADMIN','ADMIN'] },
    { id: 'kontrak-masuk', href: 'kontrak-masuk.html', icon: 'input', label: 'Kontrak Masuk', roles: ['SUPER_ADMIN','ADMIN'] },
    { id: 'efaktur', href: 'efaktur.html', icon: 'receipt', label: 'E-Faktur', roles: ['SUPER_ADMIN','ADMIN'] },
    { id: 'berita-acara', href: 'berita-acara.html', icon: 'assignment', label: 'Berita Acara', roles: ['SUPER_ADMIN','ADMIN'] },
    { id: 'arsip-penting', href: 'arsip-penting.html', icon: 'folder_special', label: 'Arsip Penting', roles: ['SUPER_ADMIN','ADMIN'] },
    { id: 'crm', href: 'crm.html', icon: 'contacts', label: 'CRM Kontak', roles: ['SUPER_ADMIN','ADMIN'] },
    { id: 'laporan', href: 'laporan.html', icon: 'assessment', label: 'Laporan', roles: ['SUPER_ADMIN','ADMIN','STAFF'] },
    { id: 'pengaturan', href: 'pengaturan.html', icon: 'settings', label: 'Pengaturan', roles: ['SUPER_ADMIN'] }
  ];

  window.Shell = {
    render: function(opts) {
      opts = opts || {};
      var pageId = opts.pageId || '';
      var breadcrumb = opts.breadcrumb || '';
      var role = (Sesi.user && Sesi.user.role) || 'ADMIN';
      var nama = (Sesi.user && (Sesi.user.nama || Sesi.user.username)) || 'User';
      var badges = (Sesi._bootData && Sesi._bootData.badge) || {};

      // Build sidebar
      var navHtml = '';
      MENU.forEach(function(m) {
        if (m.roles.indexOf(role) === -1) return;
        var aktif = m.id === pageId ? ' active' : '';
        var badge = badges[m.id] ? '<span class="badge badge-red">' + badges[m.id] + '</span>' : '';
        navHtml += '<a href="' + m.href + '" class="nav-item' + aktif + '">' +
                   '<span class="material-symbols-rounded">' + m.icon + '</span>' +
                   '<span>' + m.label + '</span>' + badge + '</a>';
      });

      var roleLabel = role === 'SUPER_ADMIN' ? 'Super Admin' : role === 'ADMIN' ? 'Admin' : 'Staff';

      var sidebarHtml =
        '<aside id="sidebar" class="fixed left-0 top-0 h-full w-64 bg-navy shadow-2xl z-40 transform -translate-x-full lg:translate-x-0 transition-transform duration-300">' +
          '<div class="p-6 border-b border-white/10">' +
            '<div class="flex items-center space-x-3">' +
              '<span class="material-symbols-rounded text-cyan-bright text-3xl">description</span>' +
              '<div><h1 class="text-white font-heading font-bold text-xl">e-SURAT</h1>' +
              '<span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-cyan-bright/20 text-cyan-bright">v3.2</span></div>' +
            '</div>' +
          '</div>' +
          '<nav class="px-4 py-6 space-y-1 overflow-y-auto" style="max-height:calc(100vh - 200px)">' + navHtml + '</nav>' +
          '<div class="absolute bottom-0 left-0 right-0 p-4 border-t border-white/10 bg-navy">' +
            '<div class="flex items-center space-x-3">' +
              '<div class="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-bright to-purple-vivid flex items-center justify-center text-white font-bold">' +
                nama.charAt(0).toUpperCase() + '</div>' +
              '<div class="flex-1 min-w-0">' +
                '<p class="text-white text-sm font-medium truncate">' + nama + '</p>' +
                '<span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-purple-vivid/30 text-purple-vivid">' + roleLabel + '</span>' +
              '</div>' +
              '<button onclick="Shell.logout()" class="text-red-400 hover:bg-red-400/10 p-2 rounded-lg transition" title="Logout">' +
                '<span class="material-symbols-rounded text-xl">logout</span></button>' +
            '</div>' +
          '</div>' +
        '</aside>';

      var headerHtml =
        '<header class="sticky top-0 z-30 bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6 lg:px-8">' +
          '<div class="flex items-center space-x-4">' +
            '<button onclick="Shell.toggleSidebar()" class="lg:hidden text-slate-600 hover:text-slate-900">' +
              '<span class="material-symbols-rounded text-2xl">menu</span></button>' +
            '<div class="text-sm text-slate-600">' + breadcrumb + '</div>' +
          '</div>' +
          '<div class="flex items-center space-x-3">' +
            '<button class="relative p-2 hover:bg-slate-100 rounded-lg transition">' +
              '<span class="material-symbols-rounded text-slate-600">notifications</span>' +
              '<span class="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span></button>' +
            '<button onclick="Shell.openSearch()" class="p-2 hover:bg-slate-100 rounded-lg transition">' +
              '<span class="material-symbols-rounded text-slate-600">search</span></button>' +
            '<button onclick="Shell.openProfile()" class="flex items-center space-x-2 p-2 hover:bg-slate-100 rounded-lg transition">' +
              '<div class="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-bright to-purple-vivid"></div>' +
              '<span class="material-symbols-rounded text-slate-600 text-lg">expand_more</span></button>' +
          '</div>' +
        '</header>';

      var shellEl = document.getElementById('app-shell');
      if (shellEl) {
        shellEl.innerHTML = sidebarHtml + '<div class="lg:ml-64 min-h-screen">' + headerHtml +
                            '<main class="p-6 lg:p-8" id="page-content"></main></div>';
      }

      // Render page content
      if (opts.render) opts.render(document.getElementById('page-content'));
    },

    toggleSidebar: function() {
      var s = document.getElementById('sidebar');
      if (s) s.classList.toggle('-translate-x-full');
    },

    logout: function() {
      if (!confirm('Yakin ingin logout?')) return;
      T('auth.logout', {}).catch(function() {}).then(function() {
        Sesi.hapus();
        window.location.href = 'login.html';
      });
    },

    openSearch: function() { Toast.info('Fitur pencarian global segera hadir'); },
    openProfile: function() {
      Toast.info('Profil: ' + ((Sesi.user && Sesi.user.username) || '-') + ' (' + ((Sesi.user && Sesi.user.role) || '-') + ')');
    }
  };

  // ============================================
  // TOAST NOTIFICATIONS
  // ============================================

  window.Toast = {
    show: function(message, type) {
      type = type || 'info';
      var icons = { success: 'check_circle', error: 'error', info: 'info', warning: 'warning' };
      var el = document.createElement('div');
      el.className = 'toast toast-' + type;
      el.style.animation = 'slideIn 0.3s ease';
      el.innerHTML = '<div class="flex items-start space-x-3">' +
                     '<span class="material-symbols-rounded text-xl">' + (icons[type] || 'info') + '</span>' +
                     '<p class="flex-1 font-medium text-sm">' + message + '</p></div>';
      document.body.appendChild(el);
      setTimeout(function() {
        el.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(function() { el.remove(); }, 300);
      }, type === 'error' ? 5000 : 3000);
    },
    success: function(m) { this.show(m, 'success'); },
    error: function(m) { this.show(m, 'error'); },
    info: function(m) { this.show(m, 'info'); },
    warning: function(m) { this.show(m, 'warning'); }
  };

  // ============================================
  // MODAL HELPERS
  // ============================================

  window.Modal = {
    open: function(id) {
      var el = document.getElementById(id);
      if (el) { el.classList.remove('hidden'); document.body.style.overflow = 'hidden'; }
    },
    close: function(id) {
      var el = document.getElementById(id);
      if (el) { el.classList.add('hidden'); document.body.style.overflow = ''; }
    },
    confirm: function(message, onYes) {
      if (confirm(message)) onYes();
    }
  };

  // ============================================
  // UTILITY: Arrow function replacement for old browsers
  // ============================================

  window.el = function(id) { return document.getElementById(id); };

  window.escapeHtml = function(s) {
    if (s == null) return '';
    return String(s).replace(/[&<>"']/g, function(c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  window.skeletonRows = function(cols, rows) {
    var html = '';
    for (var r = 0; r < (rows || 5); r++) {
      html += '<tr>';
      for (var c = 0; c < cols; c++) {
        html += '<td class="px-4 py-3"><div class="skeleton h-4 rounded" style="width:' + (40 + Math.random() * 50) + '%"></div></td>';
      }
      html += '</tr>';
    }
    return html;
  };

  window.emptyState = function(icon, title, desc, ctaLabel, ctaFn) {
    return '<div class="py-16 text-center">' +
      '<span class="material-symbols-rounded text-slate-300" style="font-size:96px">' + icon + '</span>' +
      '<p class="text-lg font-semibold text-slate-700 mt-4">' + title + '</p>' +
      '<p class="text-slate-500 mt-1">' + desc + '</p>' +
      (ctaLabel ? '<button onclick="' + (ctaFn || '') + '" class="mt-6 px-6 py-2.5 bg-cyan-bright text-white rounded-lg font-semibold hover:shadow-lg transition">' + ctaLabel + '</button>' : '') +
      '</div>';
  };

  console.log('✅ Shell + Toast + Modal loaded');

})();
