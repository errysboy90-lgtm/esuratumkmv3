// ============================================
// LANDING PAGE — Live Statistics & QR Modal
// ============================================

(function() {
  'use strict';

  var lastFetch = 0;
  var REFRESH_INTERVAL = 300000; // 5 minutes

  // ============================================
  // Fetch Public Dashboard Stats
  // ============================================

  function fetchPublicStats() {
    var now = Date.now();
    if (now - lastFetch < REFRESH_INTERVAL) return;

    lastFetch = now;

    fetch(window.CONFIG.GAS_API_URL + '?action=getPublicDashboard')
      .then(function(res) { return res.json(); })
      .then(function(result) {
        if (result.success && result.data) {
          renderKPICards(result.data);
        }
      })
      .catch(function(err) {
        console.error('Failed to fetch public stats:', err);
        renderKPICardsError();
      });
  }

  // ============================================
  // Render KPI Cards
  // ============================================

  function renderKPICards(data) {
    var container = document.getElementById('kpiCards');
    if (!container) return;

    var latest = data.latestLetter || {};
    var stats = data.stats || {};

    var html = '';

    // Card 1: Nomor Surat Terakhir
    html += '<div class="glass-card group hover:scale-105 transition-all duration-300">';
    html += '  <div class="flex items-start justify-between mb-3">';
    html += '    <span class="material-symbols-rounded text-cyan-bright text-5xl">description</span>';
    html += '  </div>';
    html += '  <p class="text-xs uppercase tracking-wider text-slate-400 mb-2">Nomor Surat Terakhir</p>';
    html += '  <p class="font-mono text-xl font-bold text-white mb-1">' + (latest.nomorSurat || '-') + '</p>';
    html += '  <p class="text-xs text-slate-400">Terbit: ' + (latest.tanggalSurat ? window.fmt.tanggal(latest.tanggalSurat) : '-') + '</p>';
    html += '</div>';

    // Card 2: Surat Masuk
    html += '<div class="glass-card group hover:scale-105 transition-all duration-300" style="border-top: 2px solid #AE05C6">';
    html += '  <div class="flex items-start justify-between mb-3">';
    html += '    <span class="material-symbols-rounded text-purple-vivid text-5xl">inbox</span>';
    html += '  </div>';
    html += '  <p class="text-xs uppercase tracking-wider text-slate-400 mb-2">Surat Masuk</p>';
    html += '  <p class="text-5xl font-bold text-white mb-1">' + (stats.suratMasuk || 0) + '</p>';
    html += '  <p class="text-xs text-slate-400">Tercatat Bulan Ini</p>';
    html += '</div>';

    // Card 3: Surat Keluar
    html += '<div class="glass-card group hover:scale-105 transition-all duration-300" style="border-top: 2px solid #F59E0B">';
    html += '  <div class="flex items-start justify-between mb-3">';
    html += '    <span class="material-symbols-rounded text-amber-warm text-5xl">send</span>';
    html += '  </div>';
    html += '  <p class="text-xs uppercase tracking-wider text-slate-400 mb-2">Surat Keluar</p>';
    html += '  <p class="text-5xl font-bold text-white mb-1">' + (stats.suratKeluar || 0) + '</p>';
    html += '  <p class="text-xs text-slate-400">Terbit & Terverifikasi</p>';
    html += '</div>';

    // Card 4: Kontrak Aktif
    html += '<div class="glass-card group hover:scale-105 transition-all duration-300" style="border-top: 2px solid #10B981">';
    html += '  <div class="flex items-start justify-between mb-3">';
    html += '    <span class="material-symbols-rounded text-emerald-fresh text-5xl">business_center</span>';
    html += '  </div>';
    html += '  <p class="text-xs uppercase tracking-wider text-slate-400 mb-2">Kontrak Aktif</p>';
    html += '  <p class="text-5xl font-bold text-white mb-1">' + (stats.kontrakAktif || 0) + '</p>';
    html += '  <p class="text-xs text-slate-400">PO / SPK / KTR</p>';
    html += '</div>';

    container.innerHTML = html;
  }

  function renderKPICardsError() {
    var container = document.getElementById('kpiCards');
    if (!container) return;

    container.innerHTML = '<div class="col-span-full text-center py-8"><p class="text-slate-500">Gagal memuat statistik. Coba refresh halaman.</p></div>';
  }

  // ============================================
  // QR Verification Modal
  // ============================================

  window.openQRModal = function() {
    var modal = document.getElementById('qrModal');
    if (!modal) {
      createQRModal();
      modal = document.getElementById('qrModal');
    }
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  };

  window.closeQRModal = function() {
    var modal = document.getElementById('qrModal');
    if (modal) {
      modal.classList.add('hidden');
      document.body.style.overflow = '';
    }
  };

  function createQRModal() {
    var html = '<div id="qrModal" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4" style="background: rgba(0,0,0,0.75); backdrop-filter: blur(8px);">';
    html += '  <div class="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 relative">';
    html += '    <button onclick="closeQRModal()" class="absolute top-4 right-4 text-slate-400 hover:text-slate-600">';
    html += '      <span class="material-symbols-rounded text-3xl">close</span>';
    html += '    </button>';
    html += '    <h2 class="text-2xl font-heading font-bold text-navy mb-2">Simulasi Verifikasi QR Publik</h2>';
    html += '    <p class="text-slate-600 mb-6">Masukkan kode verifikasi dokumen untuk memeriksa keaslian surat yang diterbitkan oleh sistem e-SURAT UMKM v3.2.</p>';
    html += '    <input id="qrInput" type="text" placeholder="Contoh: 042/SK-UMKM/III/2026" value="042/SK-UMKM/III/2026" class="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:border-cyan-bright focus:ring-2 focus:ring-cyan-bright/20 outline-none mb-4">';
    html += '    <button onclick="verifyQRCode()" class="w-full bg-gradient-to-r from-cyan-bright to-cyan-500 hover:shadow-lg text-white py-3 rounded-lg font-semibold transition">Periksa Keaslian Dokumen</button>';
    html += '    <div id="qrResult" class="hidden mt-6 p-4 bg-emerald-50 border-2 border-emerald-200 rounded-lg">';
    html += '      <div class="flex items-center space-x-3 mb-3">';
    html += '        <span class="material-symbols-rounded text-emerald-600 text-4xl">verified</span>';
    html += '        <div>';
    html += '          <p class="font-bold text-emerald-900">Dokumen Asli & Terdaftar</p>';
    html += '          <p class="text-sm text-emerald-700">Surat Keterangan Usaha • Diterbitkan 12 Mar 2025</p>';
    html += '        </div>';
    html += '      </div>';
    html += '    </div>';
    html += '  </div>';
    html += '</div>';

    var temp = document.createElement('div');
    temp.innerHTML = html;
    document.body.appendChild(temp.firstChild);
  }

  window.verifyQRCode = function() {
    var input = document.getElementById('qrInput');
    var result = document.getElementById('qrResult');
    if (!input || !result) return;

    // Demo mode: always show success
    result.classList.remove('hidden');

    // In production, would call API:
    // fetch(CONFIG.GAS_API_URL + '?action=verifyQRCode&v=' + encodeURIComponent(input.value))...
  };

  // ============================================
  // Initialize
  // ============================================

  window.addEventListener('DOMContentLoaded', function() {
    fetchPublicStats();

    // Auto-refresh every 5 minutes
    setInterval(fetchPublicStats, REFRESH_INTERVAL);

    // Warm up backend
    if (window.API && window.API.hangatkan) {
      window.API.hangatkan('public');
    }
  });

  console.log('✅ Landing Page loaded');

})();
