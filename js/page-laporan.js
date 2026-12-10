// ============================================
// PAGE: LAPORAN & EKSPOR
// ============================================

(function() {
  'use strict';

  var MODUL = [
    { key: 'suratMasuk',    action: 'laporan.suratMasuk',    label: 'Laporan Surat Masuk',    icon: 'inbox' },
    { key: 'suratKeluar',   action: 'laporan.suratKeluar',   label: 'Laporan Surat Keluar',   icon: 'send' },
    { key: 'kontrakKeluar', action: 'laporan.kontrakKeluar', label: 'Laporan Kontrak Keluar', icon: 'description' },
    { key: 'kontrakMasuk',  action: 'laporan.kontrakMasuk',  label: 'Laporan Kontrak Masuk',  icon: 'input' },
    { key: 'efaktur',       action: 'laporan.efaktur',       label: 'Laporan E-Faktur',       icon: 'receipt' },
    { key: 'arsipPenting',  action: 'laporan.arsipPenting',  label: 'Laporan Arsip Penting',  icon: 'folder_special' }
  ];

  window.PageLaporan = {
    init: function() {
      Shell.render({
        pageId: 'laporan',
        breadcrumb: '<span class="font-medium text-slate-900">Dashboard</span><span class="mx-2">/</span><span>Laporan</span>',
        render: function(container) {
          container.innerHTML =
            '<div class="mb-6">' +
              '<h1 class="text-3xl font-heading font-bold text-slate-900">Laporan & Ekspor</h1>' +
              '<p class="text-slate-600 mt-1">Ringkasan data dan ekspor ke CSV</p>' +
            '</div>' +
            '<div id="ringkasan" class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mb-8">' +
              '<div class="animate-pulse bg-white rounded-xl h-28 border border-slate-200"></div>' +
              '<div class="animate-pulse bg-white rounded-xl h-28 border border-slate-200"></div>' +
              '<div class="animate-pulse bg-white rounded-xl h-28 border border-slate-200"></div>' +
              '<div class="animate-pulse bg-white rounded-xl h-28 border border-slate-200"></div>' +
              '<div class="animate-pulse bg-white rounded-xl h-28 border border-slate-200"></div>' +
              '<div class="animate-pulse bg-white rounded-xl h-28 border border-slate-200"></div>' +
              '<div class="animate-pulse bg-white rounded-xl h-28 border border-slate-200"></div>' +
            '</div>' +
            '<h2 class="text-xl font-semibold text-slate-900 mb-4">Ekspor Data</h2>' +
            '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" id="exportGrid"></div>';

          renderExportCards(container);
          loadRingkasan(container);
        }
      });
    }
  };

  function loadRingkasan(container) {
    Q('laporan.stats', {}, { ttl: 60000 }).then(function(d) {
      var items = [
        { label: 'Surat Masuk',    val: d.suratMasuk || 0,    color: '#00D4FF' },
        { label: 'Surat Keluar',   val: d.suratKeluar || 0,   color: '#AE05C6' },
        { label: 'Kontrak Keluar', val: d.kontrakKeluar || 0, color: '#10B981' },
        { label: 'Kontrak Masuk',  val: d.kontrakMasuk || 0,  color: '#F59E0B' },
        { label: 'E-Faktur',       val: d.efaktur || 0,       color: '#EF4444' },
        { label: 'Arsip Penting',  val: d.arsipPenting || 0,  color: '#3B82F6' },
        { label: 'Berita Acara',   val: d.beritaAcara || 0,   color: '#8B5CF6' }
      ];
      var el = container.querySelector('#ringkasan');
      if (!el) return;
      el.innerHTML = items.map(function(i) {
        return '<div class="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">' +
          '<div class="w-2 h-2 rounded-full mb-2" style="background:' + i.color + '"></div>' +
          '<p class="text-2xl font-bold text-slate-900">' + i.val + '</p>' +
          '<p class="text-xs text-slate-600 mt-1">' + i.label + '</p></div>';
      }).join('');
    }).catch(function(err) {
      var el = container.querySelector('#ringkasan');
      if (el) el.innerHTML = '<div class="col-span-full text-red-500 text-sm">Gagal memuat ringkasan: ' + escapeHtml(err.message) + '</div>';
    });
  }

  function renderExportCards(container) {
    var grid = container.querySelector('#exportGrid');
    if (!grid) return;

    grid.innerHTML = MODUL.map(function(m, idx) {
      return '<div class="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">' +
        '<div class="flex items-center space-x-2 mb-4">' +
          '<span class="material-symbols-rounded text-cyan-bright">' + m.icon + '</span>' +
          '<h3 class="font-semibold text-slate-900 text-sm">' + m.label + '</h3>' +
        '</div>' +
        '<div class="space-y-3">' +
          '<div><label class="block text-xs text-slate-500 mb-1">Dari Tanggal</label>' +
            '<input type="date" id="mulai_' + idx + '" class="filter-input"></div>' +
          '<div><label class="block text-xs text-slate-500 mb-1">Sampai Tanggal</label>' +
            '<input type="date" id="akhir_' + idx + '" class="filter-input"></div>' +
          '<button onclick="PageLaporan.generate(' + idx + ')" ' +
            'class="w-full py-2 bg-cyan-bright text-white rounded-lg font-medium text-sm hover:shadow-lg transition flex items-center justify-center space-x-2">' +
            '<span class="material-symbols-rounded text-lg">download</span><span>Generate & Download</span></button>' +
        '</div></div>';
    }).join('');
  }

  window.PageLaporan.generate = function(idx) {
    var m = MODUL[idx];
    if (!m) return;

    var mulai = (document.getElementById('mulai_' + idx) || {}).value || '';
    var akhir = (document.getElementById('akhir_' + idx) || {}).value || '';

    Toast.info('Menyiapkan laporan...');

    T(m.action, { filters: { tanggalMulai: mulai, tanggalAkhir: akhir } }).then(function(res) {
      var data = res && res.data ? res.data : (Array.isArray(res) ? res : []);
      if (!data || !data.length) {
        Toast.warning('Tidak ada data pada rentang tanggal tersebut');
        return;
      }
      csvDownload(data, 'laporan-' + m.key + '-' + new Date().toISOString().slice(0, 10) + '.csv');
      Toast.success('Laporan berhasil diunduh');
    }).catch(function(err) {
      Toast.error(err.message || 'Gagal membuat laporan');
    });
  };

  // Konversi array of objects → CSV → download
  function csvDownload(data, filename) {
    if (!data || !data.length) return;

    var cols = Object.keys(data[0]).filter(function(k) {
      return k !== '__kosong' && typeof data[0][k] !== 'object';
    });

    function esc(v) {
      if (v === null || v === undefined) return '""';
      var s = String(v).replace(/"/g, '""');
      return '"' + s + '"';
    }

    var lines = [cols.map(esc).join(',')];
    data.forEach(function(row) {
      lines.push(cols.map(function(c) { return esc(row[c]); }).join(','));
    });

    var csv = '﻿' + lines.join('\r\n'); // BOM agar Excel membaca UTF-8
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function() {
      URL.revokeObjectURL(url);
      a.remove();
    }, 500);
  }

  window.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.indexOf('laporan.html') > -1) {
      setTimeout(function() { PageLaporan.init(); }, 50);
    }
  });

  console.log('✅ page-laporan loaded');
})();
