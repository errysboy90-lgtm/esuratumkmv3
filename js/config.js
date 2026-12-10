// ============================================
// e-SURAT UMKM v3.2 — Configuration
// ============================================

window.CONFIG = {
  // Backend API URL (ganti dengan URL deployment Anda)
  GAS_API_URL: 'https://script.google.com/macros/s/AKfycbw3A9sj1XzyspEqvlKlvEtlodrCexz7lOeANQLiAKTipQcBsLFtDNN_FKNibSKPkRuL/exec',

  // App Info
  APP_NAME: 'e-SURAT UMKM v3.2',
  APP_VERSION: '3.2.0',

  // Session
  AUTO_LOGOUT_MINUTES: 15,

  // File Upload Limits
  MAX_FILE_SIZE: {
    SURAT_MASUK: 5 * 1024 * 1024,  // 5 MB
    SURAT_KELUAR: 10 * 1024 * 1024, // 10 MB
    KONTRAK: 10 * 1024 * 1024,      // 10 MB
    EFAKTUR: 10 * 1024 * 1024,      // 10 MB
    BERITA_ACARA: 10 * 1024 * 1024, // 10 MB
    ARSIP_PENTING: 10 * 1024 * 1024 // 10 MB
  },

  // Allowed File Types
  ALLOWED_TYPES: {
    SURAT_MASUK: ['application/pdf', 'image/jpeg', 'image/png'],
    SURAT_KELUAR: ['application/pdf'],
    KONTRAK: ['application/pdf'],
    EFAKTUR: ['application/pdf'],
    BERITA_ACARA: ['application/pdf'],
    ARSIP_PENTING: ['application/pdf']
  },

  // Pagination
  DEFAULT_PAGE_SIZE: 15,

  // Cache TTL (milliseconds)
  CACHE_TTL: {
    DEFAULT: 30000,  // 30 seconds (SWR)
    MASTER: 3600000, // 1 hour
    DASHBOARD: 60000 // 1 minute
  },

  // Public API (Landing Page)
  PUBLIC_REFRESH_INTERVAL: 300000, // 5 minutes

  // Radar Tenggat Colors
  RADAR_COLORS: {
    H7: '#EF4444',   // Red - Darurat
    H30: '#F59E0B',  // Amber - Kritis
    H60: '#FACC15',  // Yellow - Awal
    H90: '#3B82F6'   // Blue - Awal
  },

  // Status Colors
  STATUS_COLORS: {
    DRAF: '#FEF9C3',
    TERBIT: '#DCFCE7',
    DITARIK: '#FEE2E2',
    DICATAT: '#DCFCE7',
    DIDISPOSISI: '#FEF9C3',
    SELESAI: '#DBEAFE',
    AKTIF: '#DCFCE7',
    AKAN_BERAKHIR: '#FFEDD5',
    BERAKHIR: '#FEE2E2',
    DIPERPANJANG: '#DBEAFE'
  }
};

// ============================================
// API Client Helpers
// ============================================

function debounce(fn, ms) {
  var t;
  return function() {
    var a = arguments, s = this;
    clearTimeout(t);
    t = setTimeout(function() { fn.apply(s, a); }, ms);
  };
}

function jeda(ms) {
  return new Promise(function(ok) { setTimeout(ok, ms); });
}

// ============================================
// Format Helpers
// ============================================

window.fmt = {
  tanggal: function(d) {
    if (!d) return '';
    if (typeof d === 'string') d = new Date(d);
    var bulan = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'];
    return d.getDate() + ' ' + bulan[d.getMonth()] + ' ' + d.getFullYear();
  },

  tanggalLengkap: function(d) {
    if (!d) return '';
    if (typeof d === 'string') d = new Date(d);
    var bulan = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
                 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    return d.getDate() + ' ' + bulan[d.getMonth()] + ' ' + d.getFullYear();
  },

  tanggalWaktu: function(d) {
    if (!d) return '';
    if (typeof d === 'string') d = new Date(d);
    return this.tanggal(d) + ' ' + String(d.getHours()).padStart(2, '0') + ':' +
           String(d.getMinutes()).padStart(2, '0');
  },

  rupiah: function(n) {
    if (n == null || n === '') return '';
    return 'Rp ' + Number(n).toLocaleString('id-ID');
  },

  angka: function(n) {
    if (n == null || n === '') return '';
    return Number(n).toLocaleString('id-ID');
  },

  ukuranFile: function(bytes) {
    if (bytes === 0) return '0 Bytes';
    var k = 1024;
    var sizes = ['Bytes', 'KB', 'MB', 'GB'];
    var i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  },

  statusBadge: function(status) {
    var colors = window.CONFIG.STATUS_COLORS;
    var bg = colors[status] || '#F1F5F9';
    var text = status === 'TERBIT' || status === 'AKTIF' || status === 'SELESAI' ? '#166534' :
               status === 'DITARIK' || status === 'BERAKHIR' ? '#991B1B' :
               status === 'DRAF' || status === 'DIDISPOSISI' || status === 'AKAN_BERAKHIR' ? '#854D0E' :
               '#1E3A8A';
    return '<span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium" style="background:' +
           bg + ';color:' + text + '">' + status + '</span>';
  }
};

// ============================================
// Validation Helpers
// ============================================

window.validate = {
  required: function(val, label) {
    if (!val || String(val).trim() === '') {
      return label + ' wajib diisi';
    }
    return null;
  },

  email: function(val) {
    if (!val) return null;
    var re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(val) ? null : 'Format email tidak valid';
  },

  minLength: function(val, min, label) {
    if (!val) return null;
    return String(val).length >= min ? null : label + ' minimal ' + min + ' karakter';
  },

  maxLength: function(val, max, label) {
    if (!val) return null;
    return String(val).length <= max ? null : label + ' maksimal ' + max + ' karakter';
  },

  fileSize: function(file, maxSize) {
    return file.size <= maxSize ? null : 'Ukuran file maksimal ' + window.fmt.ukuranFile(maxSize);
  },

  fileType: function(file, allowedTypes) {
    return allowedTypes.indexOf(file.type) > -1 ? null : 'Tipe file tidak didukung';
  }
};

console.log('✅ Config loaded: e-SURAT UMKM v' + window.CONFIG.APP_VERSION);
