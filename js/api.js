// ============================================
// API CLIENT — SWR + Batch + Prefetch
// gas-scale-turbo2 compliant
// ============================================

(function() {
  'use strict';

  var CFG = window.CONFIG || {};

  // ============================================
  // API Core Client
  // ============================================

  window.API = {
    token: '',
    putus: false,
    lastMs: 0,
    versiServer: '',

    panggil: function(action, payload, options) {
      options = options || {};
      var self = this;
      var req = {
        action: action,
        token: this.token,
        payload: payload || {}
      };

      if (options.sesudah) req.payload._sesudah = options.sesudah;
      if (!options.diam) Muat.mulai();

      return this._kirim(req, options, 0).then(function(res) {
        if (!options.diam) Muat.selesai();

        if (res.tokenBaru) {
          self.token = res.tokenBaru;
          Sesi.simpanToken(res.tokenBaru);
        }

        if (res.ms != null) self.lastMs = res.ms;
        if (res.v) self.versiServer = res.v;
        if (res.nq > 0) kurasNotif();

        if (!res.success) {
          var er = res.error || {};
          if (er.code === 'AUTH_REQUIRED' && action !== 'auth.login') {
            Sesi.berakhir(er.message);
          }
          throw new ApiError(er.code, er.message, er.fields);
        }

        if (!BACA[action] && action !== 'batch') {
          Data.setelahTulis(options.sesudah, res.sesudah);
        }

        return options.lengkap ? res : res.data;
      }, function(err) {
        if (!options.diam) Muat.selesai();
        throw err instanceof ApiError ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi gagal.');
      });
    },

    _kirim: function(req, options, coba) {
      var self = this;
      var ctrl = window.AbortController ? new AbortController() : null;
      var batas = setTimeout(function() { if (ctrl) ctrl.abort(); }, options.batasMs || 45000);
      var bolehUlang = BACA[req.action] || req.action === 'batch';

      return fetch(CFG.GAS_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(req),
        redirect: 'follow',
        signal: ctrl ? ctrl.signal : undefined
      }).then(function(r) {
        clearTimeout(batas);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      }).then(function(t) {
        try { return JSON.parse(t); }
        catch (e) { throw new Error('Respons bukan JSON. Periksa URL /exec dan akses "Anyone".'); }
      }).then(function(res) {
        self.putus = false;
        if (!res.success && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) {
          return jeda(700 * (coba + 1)).then(function() {
            return self._kirim(req, options, coba + 1);
          });
        }
        return res;
      }, function(err) {
        clearTimeout(batas);
        if (bolehUlang && coba < 2) {
          return jeda(600 * (coba + 1)).then(function() {
            return self._kirim(req, options, coba + 1);
          });
        }
        self.putus = true;
        throw new ApiError('JARINGAN', err && err.name === 'AbortError' ?
          'Server tidak merespons (batas waktu). Coba lagi.' :
          'Tidak dapat terhubung ke server.');
      });
    },

    hangatkan: function(lingkup) {
      try {
        var k = 'warm_' + lingkup;
        var t = +sessionStorage.getItem(k) || 0;
        if (Date.now() - t < 240000) return;
        sessionStorage.setItem(k, Date.now());
        fetch(CFG.GAS_API_URL + '?w=' + lingkup, { mode: 'no-cors' }).catch(function() {});
      } catch(e) {}
    }
  };

  // ============================================
  // Data Layer: SWR + Dedupe + Epoch + Batch
  // ============================================

  var BACA = {}; // Daftar aksi baca (boleh diulang & digabung)

  function aksiBaca(daftar) {
    daftar.split(/\s+/).forEach(function(a) { if (a) BACA[a] = 1; });
  }

  // Register read actions
  aksiBaca('auth.boot dashboard.stats surat.masuk.list surat.keluar.list kontrak.keluar.list kontrak.masuk.list efaktur.list berita.acara.list arsip.penting.list crm.kontak.list laporan.stats master.perusahaan master.pejabat master.jenis.surat');

  function hashData(d) {
    var s = JSON.stringify(d), h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return h;
  }

  window.Data = {
    c: {},
    inflight: {},
    epoch: 0,
    dipakai: {},
    antre: null,
    SEGAR: 30000, // 30 seconds SWR

    kunci: function(a, p) {
      return a + '|' + JSON.stringify(p || {});
    },

    ambil: function(a, p, options) {
      options = options || {};
      var k = this.kunci(a, p);
      var e = this.c[k];
      var segar = options.ttl == null ? this.SEGAR : options.ttl;

      this.dipakai[k] = 1;

      if (e && !options.paksa && !e.tulis) {
        if (e.basi || Date.now() - e.t > segar) {
          this._jaringan(a, p, k, true);
        }
        return Promise.resolve(e.d);
      }

      return this._jaringan(a, p, k, false);
    },

    _jaringan: function(a, p, k, latar) {
      var self = this, ep = this.epoch;

      if (this.inflight[k]) return this.inflight[k];

      var pr = this._antre(a, p, latar).then(function(d) {
        delete self.inflight[k];
        if (ep !== self.epoch && latar) return d;

        var lama = self.c[k], h = hashData(d);
        self.c[k] = { d: d, t: Date.now(), h: h };
        self.simpanSesi();

        if (latar && lama && lama.h !== h && self.dipakai[k]) {
          Router.segarkanDiam();
        }
        return d;
      }, function(er) {
        delete self.inflight[k];
        if (latar) return null;
        throw er;
      });

      this.inflight[k] = pr;
      return pr;
    },

    _antre: function(a, p, diam) {
      var self = this;
      return new Promise(function(ok, gagal) {
        if (!self.antre) {
          self.antre = [];
          setTimeout(function() { self._kirimAntre(); }, 0);
        }
        self.antre.push({ a: a, p: p, ok: ok, gagal: gagal, diam: diam });
      });
    },

    _kirimAntre: function() {
      var q = this.antre;
      this.antre = null;

      while (q && q.length) {
        var paket = q.splice(0, 10);

        if (paket.length === 1) {
          var j = paket[0];
          API.panggil(j.a, j.p, { diam: j.diam }).then(j.ok, j.gagal);
          continue;
        }

        (function(paket) {
          API.panggil('batch', {
            calls: paket.map(function(j) {
              return { action: j.a, payload: j.p };
            })
          }, { diam: paket.every(function(j) { return j.diam; }) })
          .then(function(hasil) {
            paket.forEach(function(j, i) {
              var r = hasil[i] || {};
              if (r.tokenBaru) {
                API.token = r.tokenBaru;
                Sesi.simpanToken(r.tokenBaru);
              }
              if (r.success) j.ok(r.data);
              else {
                if (r.error && r.error.code === 'AUTH_REQUIRED') {
                  Sesi.berakhir(r.error.message);
                }
                j.gagal(new ApiError((r.error || {}).code, (r.error || {}).message));
              }
            });
          }, function(er) {
            paket.forEach(function(j) { j.gagal(er); });
          });
        })(paket);
      }
    },

    setelahTulis: function(minta, hasil) {
      this.epoch++;
      var c = this.c, self = this;

      Object.keys(c).forEach(function(k) {
        c[k].basi = true;
        c[k].tulis = true;
      });

      (hasil || []).forEach(function(r, i) {
        var q = minta && minta[i];
        if (r && r.success && q) {
          self.c[self.kunci(q[0], q[1])] = {
            d: r.data,
            t: Date.now(),
            h: hashData(r.data)
          };
        }
      });
    },

    hapusSemua: function() {
      this.c = {};
      this.inflight = {};
      this.epoch++;
      try {
        sessionStorage.removeItem('swr_' + Sesi.uid);
      } catch(e) {}
    },

    prefetch: function(daftar, segera) {
      var self = this;
      var f = function() {
        daftar.forEach(function(x) {
          var k = self.kunci(x[0], x[1]);
          if (!self.c[k] && !self.inflight[k]) {
            self._jaringan(x[0], x[1] || {}, k, true);
          }
        });
      };

      if (segera) f();
      else if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 2500 });
      else setTimeout(f, 900);
    },

    simpanSesi: debounce(function() {
      try {
        var o = {};
        Object.keys(Data.c).sort(function(a, b) {
          return Data.c[b].t - Data.c[a].t;
        }).slice(0, 30).forEach(function(k) {
          o[k] = Data.c[k];
        });
        sessionStorage.setItem('swr_' + Sesi.uid, JSON.stringify(o));
      } catch(e) {}
    }, 1200),

    pulihkanSesi: function() {
      try {
        var o = JSON.parse(sessionStorage.getItem('swr_' + Sesi.uid) || '{}');
        Object.keys(o).forEach(function(k) {
          o[k].basi = true;
          Data.c[k] = o[k];
        });
      } catch(e) {}
    }
  };

  // ============================================
  // Helper Functions
  // ============================================

  function ApiError(code, message, fields) {
    this.code = code || 'SERVER';
    this.message = message || 'Terjadi kesalahan.';
    this.fields = fields || null;
  }
  ApiError.prototype = Object.create(Error.prototype);

  window.ApiError = ApiError;

  // Shorthand functions
  window.Q = function(a, p, o) { return Data.ambil(a, p, o); };
  window.T = function(a, p, o) { return API.panggil(a, p, o); };

  var kurasNotif = debounce(function() {
    API.panggil('notif.kuras', {}, { diam: true }).catch(function() {});
  }, 600);

  // ============================================
  // Loading Indicator
  // ============================================

  window.Muat = {
    aktif: 0,
    mulai: function() {
      this.aktif++;
      if (this.aktif === 1) {
        var bar = document.getElementById('loadingBar');
        if (bar) bar.classList.remove('hidden');
      }
    },
    selesai: function() {
      this.aktif = Math.max(0, this.aktif - 1);
      if (this.aktif === 0) {
        setTimeout(function() {
          var bar = document.getElementById('loadingBar');
          if (bar && Muat.aktif === 0) bar.classList.add('hidden');
        }, 300);
      }
    }
  };

  console.log('✅ API Client loaded with SWR + Batch + Prefetch');

})();
