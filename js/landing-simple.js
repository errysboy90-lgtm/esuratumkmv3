// ============================================
// LANDING PAGE — QR Modal Only (No API)
// ============================================

(function() {
  'use strict';

  // ============================================
  // QR Verification Modal
  // ============================================

  window.openQRModal = function() {
    var modal = document.getElementById('qrModal');
    if (!modal || modal.innerHTML === '') {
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
    var html = '<div class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background: rgba(3, 26, 47, 0.85); backdrop-filter: blur(12px);">';
    html += '  <div class="glass-card rounded-xl max-w-md w-full p-8 relative border border-secondary-container/30">';
    html += '    <button onclick="closeQRModal()" class="absolute top-4 right-4 text-on-primary-container hover:text-on-primary transition">';
    html += '      <span class="material-symbols-outlined text-2xl">close</span>';
    html += '    </button>';
    html += '    <h2 class="font-headline-md text-headline-md text-on-primary mb-2">Simulasi Verifikasi QR Publik</h2>';
    html += '    <p class="font-body-md text-body-md text-on-primary-container mb-6">Masukkan kode verifikasi dokumen untuk memeriksa keaslian surat yang diterbitkan oleh sistem e-SURAT UMKM v3.2.</p>';
    html += '    <input id="qrInput" type="text" placeholder="Contoh: 042/SK-UMKM/III/2026" value="042/SK-UMKM/III/2026" class="w-full px-4 py-3 bg-primary/50 border border-secondary-container/30 rounded-lg text-on-primary focus:border-secondary-container focus:ring-2 focus:ring-secondary-container/20 outline-none mb-4">';
    html += '    <button onclick="verifyQRCode()" class="w-full bg-gradient-to-r from-secondary-container to-on-tertiary-container hover:opacity-90 text-on-primary py-3 rounded-lg font-label-lg text-label-lg font-semibold transition shadow-lg cyan-glow">Periksa Keaslian Dokumen</button>';
    html += '    <div id="qrResult" class="hidden mt-6 p-4 glass-card border border-secondary-container/40 rounded-lg">';
    html += '      <div class="flex items-center gap-3 mb-2">';
    html += '        <span class="material-symbols-outlined text-secondary-container text-3xl" style="font-variation-settings: \'FILL\' 1;">verified</span>';
    html += '        <div>';
    html += '          <p class="font-title-md text-title-md text-on-primary font-bold">Dokumen Asli & Terdaftar</p>';
    html += '          <p class="font-body-sm text-body-sm text-on-primary-container">Surat Keterangan Usaha • Diterbitkan 12 Mar 2026</p>';
    html += '        </div>';
    html += '      </div>';
    html += '    </div>';
    html += '  </div>';
    html += '</div>';

    document.getElementById('qrModal').innerHTML = html;
  }

  window.verifyQRCode = function() {
    var result = document.getElementById('qrResult');
    if (result) {
      result.classList.remove('hidden');
    }
  };

  // ============================================
  // Mobile Menu Toggle
  // ============================================

  window.toggleMobileMenu = function() {
    var menu = document.getElementById('mobileMenu');
    if (menu) {
      menu.classList.toggle('hidden');
    }
  };

  console.log('✅ Landing Page (Simple) loaded');

})();
