// ============================================
// ROUTER — SPA Navigation & Auth Guard
// ============================================

(function() {
  'use strict';

  window.Router = {
    currentPage: '',
    segarkanDiam: function() {
      // Called by Data layer when background refresh detects changes
      if (this.currentPage === 'dashboard') {
        if (window.Dashboard && window.Dashboard.refresh) {
          window.Dashboard.refresh();
        }
      }
    }
  };

  // ============================================
  // Auth Guard
  // ============================================

  function checkAuth() {
    var publicPages = ['login.html', 'index.html', ''];
    var currentPath = window.location.pathname;
    var isPublic = publicPages.some(function(page) {
      return currentPath.endsWith(page) || currentPath === '/';
    });

    if (!isPublic && !Sesi.cekAktif()) {
      // Not logged in, redirect to login
      window.location.href = 'login.html';
      return false;
    }

    if (isPublic && Sesi.cekAktif() && currentPath.endsWith('login.html')) {
      // Already logged in, redirect to dashboard
      window.location.href = 'dashboard.html';
      return false;
    }

    return true;
  }

  // ============================================
  // Page Init
  // ============================================

  window.addEventListener('DOMContentLoaded', function() {
    // PENTING: Pulihkan session dari sessionStorage SEBELUM checkAuth
    Sesi.pulihkan();

    if (!checkAuth()) return;

    // Determine current page
    var path = window.location.pathname;
    if (path.includes('dashboard')) Router.currentPage = 'dashboard';
    else if (path.includes('surat-masuk')) Router.currentPage = 'surat-masuk';
    else if (path.includes('surat-keluar')) Router.currentPage = 'surat-keluar';
    else if (path.includes('kontrak')) Router.currentPage = 'kontrak';
    else if (path.includes('efaktur')) Router.currentPage = 'efaktur';
    else if (path.includes('berita-acara')) Router.currentPage = 'berita-acara';
    else if (path.includes('arsip-penting')) Router.currentPage = 'arsip-penting';
    else if (path.includes('crm')) Router.currentPage = 'crm';
    else if (path.includes('laporan')) Router.currentPage = 'laporan';
    else if (path.includes('pengaturan')) Router.currentPage = 'pengaturan';

    // Populate user info in sidebar
    if (Sesi.user) {
      var userName = document.getElementById('userName');
      var userRole = document.getElementById('userRole');

      if (userName) userName.textContent = Sesi.user.nama || Sesi.user.username;
      if (userRole) {
        userRole.textContent = Sesi.user.role === 'SUPER_ADMIN' ? 'Super Admin' :
                                Sesi.user.role === 'ADMIN' ? 'Admin' : 'Staff';
      }
    }

    // Start session timer
    Sesi.startTimer();
  });

  console.log('✅ Router loaded');

})();
