// ============================================
// DASHBOARD — Logic & Data Population
// ============================================

(function() {
  'use strict';

  window.Dashboard = {
    chart: null,

    init: function() {
      this.loadKPIStats();
      this.loadRadarTenggat();
      this.loadActivityLog();
      this.initChart();

      // Refresh every 5 minutes
      setInterval(function() {
        Dashboard.refresh();
      }, 300000);
    },

    refresh: function() {
      this.loadKPIStats();
      this.loadRadarTenggat();
      this.loadActivityLog();
    },

    loadKPIStats: function() {
      Q('dashboard.stats', {}, { ttl: 60000 }).then(function(data) {
        // Update KPI cards
        document.getElementById('kpiSuratMasuk').textContent = data.suratMasuk || 0;
        document.getElementById('kpiSuratKeluar').textContent = data.suratKeluar || 0;
        document.getElementById('kpiKontrakKeluar').textContent = data.kontrakKeluar || 0;
        document.getElementById('kpiKontrakMasuk').textContent = data.kontrakMasuk || 0;
        document.getElementById('kpiRadarAlert').textContent = data.radarAlert || 0;
      }).catch(function(err) {
        console.error('Failed to load KPI stats:', err);
      });
    },

    loadRadarTenggat: function() {
      Q('dashboard.radar', {}, { ttl: 60000 }).then(function(data) {
        // Update radar cards
        var h7 = data.h7 || 0;
        var h30 = data.h30 || 0;
        var h60 = data.h60 || 0;
        var h90 = data.h90 || 0;

        var cards = document.querySelectorAll('#radarCards .radar-card');
        if (cards[0]) {
          cards[0].querySelector('.radar-count').textContent = h7 + ' dokumen';
        }
        if (cards[1]) {
          cards[1].querySelector('.radar-count').textContent = h30 + ' dokumen';
        }
        if (cards[2]) {
          cards[2].querySelector('.radar-count').textContent = h60 + ' dokumen';
        }
        if (cards[3]) {
          cards[3].querySelector('.radar-count').textContent = h90 + ' dokumen';
        }
      }).catch(function(err) {
        console.error('Failed to load radar:', err);
      });
    },

    loadActivityLog: function() {
      Q('dashboard.activityLog', { limit: 10 }, { ttl: 30000 }).then(function(data) {
        var tbody = document.getElementById('activityLog');
        if (!tbody) return;

        if (!data || data.length === 0) {
          tbody.innerHTML = '<tr><td colspan="5" class="py-8 text-center text-slate-500">Belum ada aktivitas</td></tr>';
          return;
        }

        var html = '';
        data.forEach(function(log) {
          html += '<tr>';
          html += '<td class="text-sm text-slate-600">' + window.fmt.tanggalWaktu(log.timestamp) + '</td>';
          html += '<td class="font-medium">' + log.username + '</td>';
          html += '<td>' + log.action + '</td>';
          html += '<td><span class="jenis-badge jenis-spn">' + log.modul + '</span></td>';
          html += '<td class="text-sm text-slate-600">' + (log.details || '-') + '</td>';
          html += '</tr>';
        });

        tbody.innerHTML = html;
      }).catch(function(err) {
        console.error('Failed to load activity log:', err);
        var tbody = document.getElementById('activityLog');
        if (tbody) {
          tbody.innerHTML = '<tr><td colspan="5" class="py-8 text-center text-red-500">Gagal memuat data</td></tr>';
        }
      });
    },

    initChart: function() {
      var ctx = document.getElementById('chartTren');
      if (!ctx) return;

      Q('dashboard.chartTren', { days: 7 }, { ttl: 60000 }).then(function(data) {
        var labels = data.labels || ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
        var suratMasuk = data.suratMasuk || [0, 0, 0, 0, 0, 0, 0];
        var suratKeluar = data.suratKeluar || [0, 0, 0, 0, 0, 0, 0];
        var kontrak = data.kontrak || [0, 0, 0, 0, 0, 0, 0];

        if (Dashboard.chart) {
          Dashboard.chart.destroy();
        }

        Dashboard.chart = new Chart(ctx, {
          type: 'line',
          data: {
            labels: labels,
            datasets: [
              {
                label: 'Surat Masuk',
                data: suratMasuk,
                borderColor: '#00D4FF',
                backgroundColor: 'rgba(0, 212, 255, 0.1)',
                tension: 0.4,
                fill: true
              },
              {
                label: 'Surat Keluar',
                data: suratKeluar,
                borderColor: '#AE05C6',
                backgroundColor: 'rgba(174, 5, 198, 0.1)',
                tension: 0.4,
                fill: true
              },
              {
                label: 'Kontrak',
                data: kontrak,
                borderColor: '#10B981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.4,
                fill: true
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
              legend: {
                position: 'top',
                align: 'end'
              }
            },
            scales: {
              y: {
                beginAtZero: true,
                ticks: {
                  stepSize: 10
                }
              }
            }
          }
        });
      }).catch(function(err) {
        console.error('Failed to load chart data:', err);
      });
    }
  };

  // ============================================
  // Initialize on DOM Ready
  // ============================================

  window.addEventListener('DOMContentLoaded', function() {
    // Check if on dashboard page
    if (window.location.pathname.includes('dashboard')) {
      Dashboard.init();
    }
  });

  console.log('✅ Dashboard loaded');

})();
