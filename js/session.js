// ============================================
// SESSION MANAGEMENT
// ============================================

(function() {
  'use strict';

  window.Sesi = {
    uid: '',
    user: null,

    simpanToken: function(token) {
      try {
        sessionStorage.setItem('token', token);
        API.token = token;
      } catch(e) {
        console.error('sessionStorage error:', e);
      }
    },

    pulihkanToken: function() {
      try {
        var token = sessionStorage.getItem('token');
        if (token) {
          API.token = token;
          return token;
        }
      } catch(e) {}
      return null;
    },

    simpan: function(token, user) {
      this.simpanToken(token);
      this.user = user;
      this.uid = user.email || user.username;
      try {
        sessionStorage.setItem('user', JSON.stringify(user));
      } catch(e) {}
    },

    pulihkan: function() {
      try {
        var token = this.pulihkanToken();
        var user = JSON.parse(sessionStorage.getItem('user') || 'null');
        if (token && user) {
          this.user = user;
          this.uid = user.email || user.username;
          return true;
        }
      } catch(e) {}
      return false;
    },

    hapus: function() {
      try {
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('user');
        sessionStorage.removeItem('boot_' + this.uid);
        sessionStorage.removeItem('swr_' + this.uid);
      } catch(e) {}
      API.token = '';
      this.user = null;
      this.uid = '';
      Data.hapusSemua();
    },

    berakhir: function(message) {
      message = message || 'Sesi Anda telah berakhir. Silakan login kembali.';
      this.hapus();

      var currentPath = window.location.pathname;
      var publicPages = ['login.html', 'index.html', ''];
      var isPublicPage = publicPages.some(function(page) {
        return currentPath.endsWith(page) || currentPath === '/';
      });

      // Jangan redirect jika sudah di halaman public
      if (!isPublicPage) {
        alert(message);
        window.location.href = 'login.html';
      }
    },

    cekAktif: function() {
      return !!this.user && !!API.token;
    },

    // Auto-logout timer
    _timeoutId: null,
    _warningId: null,
    _lastActivity: Date.now(),

    resetTimer: function() {
      this._lastActivity = Date.now();
      this.startTimer();
    },

    startTimer: function() {
      var self = this;
      var TIMEOUT = (window.CONFIG.AUTO_LOGOUT_MINUTES || 15) * 60 * 1000;
      var WARNING = TIMEOUT - 60000; // 1 menit sebelum timeout

      clearTimeout(this._timeoutId);
      clearTimeout(this._warningId);

      this._warningId = setTimeout(function() {
        if (!self.cekAktif()) return;

        var confirm = window.confirm(
          'Sesi Anda akan berakhir dalam 1 menit karena tidak ada aktivitas.\n\n' +
          'Klik OK untuk melanjutkan sesi, atau Cancel untuk logout sekarang.'
        );

        if (confirm) {
          self.resetTimer();
        } else {
          self.berakhir('Anda telah logout.');
        }
      }, WARNING);

      this._timeoutId = setTimeout(function() {
        if (!self.cekAktif()) return;
        self.berakhir('Sesi Anda telah berakhir karena tidak ada aktivitas.');
      }, TIMEOUT);
    },

    // Boot data management
    terapkanBoot: function(boot) {
      try {
        this._bootData = boot;
        sessionStorage.setItem('boot_' + this.uid, JSON.stringify(boot));
      } catch(e) {}
    },

    bootTersimpan: function() {
      try {
        var boot = sessionStorage.getItem('boot_' + this.uid);
        return boot ? JSON.parse(boot) : null;
      } catch(e) {
        return null;
      }
    },

    muatBoot: function() {
      return Q('auth.boot', {}).then(function(boot) {
        Sesi.terapkanBoot(boot);
        return boot;
      });
    }
  };

  // Setup activity listeners untuk auto-logout
  if (typeof document !== 'undefined') {
    ['mousedown', 'keydown', 'scroll', 'touchstart'].forEach(function(event) {
      document.addEventListener(event, function() {
        Sesi.resetTimer();
      }, { passive: true });
    });
  }

  console.log('✅ Session Management loaded');

})();
