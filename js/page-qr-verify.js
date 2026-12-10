// ============================================
// PAGE: QR VERIFICATION (PUBLIC — no auth)
// ============================================

(function() {
  'use strict';

  var STATES = ['stateInput', 'stateLoading', 'stateSuccess', 'stateInvalid', 'stateDitarik'];

  function show(stateId) {
    STATES.forEach(function(s) {
      var el = document.getElementById(s);
      if (el) el.classList.add('hidden');
    });
    var target = document.getElementById(stateId);
    if (target) target.classList.remove('hidden');
  }

  function field(label, value) {
    return '<div>' +
      '<p class="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1">' + label + '</p>' +
      '<p class="text-[15px] font-medium text-slate-900 break-words">' + (value || '-') + '</p>' +
      '</div>';
  }

  function esc(s) {
    if (s == null) return '';
    return String(s).replace(/[&<>"']/g, function(c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  window.PageQRVerify = {
    verify: function() {
      var input = document.getElementById('verifyInput');
      var kode = (input && input.value ? input.value : '').trim();

      if (!kode) {
        var warn = document.getElementById('invalidMsg');
        show('stateInvalid');
        if (warn) warn.textContent = 'Masukkan kode verifikasi terlebih dahulu.';
        return;
      }

      this.verifyKode(kode);
    },

    verifyKode: function(kode) {
      show('stateLoading');

      var url = window.CONFIG.GAS_API_URL + '?action=verifyQRCode&v=' + encodeURIComponent(kode);

      fetch(url, { method: 'GET', redirect: 'follow' })
        .then(function(res) { return res.text(); })
        .then(function(text) {
          var json;
          try { json = JSON.parse(text); }
          catch (e) { throw new Error('Respons server tidak valid.'); }
          return json;
        })
        .then(function(json) {
          var d = (json && json.data) || json || {};

          if (d.valid === true && d.status === 'DITARIK') {
            var f = document.getElementById('ditarikFields');
            if (f) {
              f.innerHTML =
                field('Nomor Surat', esc(d.nomorSurat)) +
                field('Perihal', esc(d.perihal)) +
                field('Kepada', esc(d.kepada)) +
                field('Tanggal Surat', esc(d.tanggalSurat)) +
                field('Penandatangan', esc(d.penandatangan));
            }
            var alasan = document.getElementById('alasanPenarikan');
            if (alasan) alasan.textContent = d.alasanPenarikan || 'Tidak ada keterangan';
            show('stateDitarik');
            return;
          }

          if (d.valid === true) {
            var sf = document.getElementById('successFields');
            if (sf) {
              sf.innerHTML =
                field('Nomor Surat', esc(d.nomorSurat)) +
                field('Perihal', esc(d.perihal)) +
                field('Kepada', esc(d.kepada)) +
                field('Tanggal Surat', esc(d.tanggalSurat)) +
                field('Penandatangan', esc(d.penandatangan));
            }
            show('stateSuccess');
            return;
          }

          var msg = d.message || (json && json.message) || 'Kode verifikasi tidak ditemukan.';
          var inv = document.getElementById('invalidMsg');
          if (inv) inv.textContent = msg;
          show('stateInvalid');
        })
        .catch(function(err) {
          var inv = document.getElementById('invalidMsg');
          if (inv) inv.textContent = 'Gagal memverifikasi: ' + (err.message || 'koneksi bermasalah') + '. Periksa koneksi internet Anda.';
          show('stateInvalid');
        });
    },

    reset: function() {
      show('stateInput');
      var input = document.getElementById('verifyInput');
      if (input) {
        input.value = '';
        input.focus();
      }
    }
  };

  window.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.indexOf('qr-verify.html') === -1) return;

    // Sediakan state awal default bila HTML belum menyertakan semua state
    var host = document.getElementById('qrStates') || document.body;
    ['stateLoading', 'stateSuccess', 'stateInvalid', 'stateDitarik'].forEach(function(id) {
      if (!document.getElementById(id)) {
        var div = document.createElement('div');
        div.id = id;
        div.className = 'hidden';
        host.appendChild(div);
      }
    });

    show('stateInput');

    // Auto-verify dari parameter URL
    var params = new URLSearchParams(window.location.search);
    var kode = params.get('v') || params.get('code') || params.get('q') || '';

    if (kode) {
      var input = document.getElementById('verifyInput');
      if (input) input.value = kode;
      PageQRVerify.verifyKode(kode);
    }

    // Enter untuk submit
    var inp = document.getElementById('verifyInput');
    if (inp) {
      inp.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          PageQRVerify.verify();
        }
      });
    }
  });

  console.log('✅ page-qr-verify loaded');
})();
