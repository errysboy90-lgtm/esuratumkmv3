// ============================================
// CRUD — Generic List & Form Renderer (DRY)
// Dipakai semua modul: Surat, Kontrak, E-Faktur, BA, Arsip, CRM
// ============================================

(function() {
  'use strict';

  window.CRUD = {

    // ============================================
    // RENDER LIST PAGE
    // config: {
    //   title, subtitle, addLabel, addHref,
    //   filters: [{id, type, label, options}],
    //   columns: [{key, label, render, width}],
    //   action: 'action.name.list',
    //   rowActions: [{icon, label, cls, fn}],
    //   banner: {type, icon, text}
    // }
    // ============================================
    renderList: function(container, config) {
      var bannerHtml = '';
      if (config.banner) {
        var bannerCls = config.banner.type === 'purple' ? 'bg-purple-50 border-purple-500 text-purple-900' :
                        config.banner.type === 'amber' ? 'bg-amber-50 border-amber-500 text-amber-900' :
                        'bg-blue-50 border-blue-500 text-blue-900';
        bannerHtml = '<div class="' + bannerCls + ' border-l-4 rounded-lg p-4 mb-5 flex items-start space-x-3">' +
          '<span class="material-symbols-rounded text-2xl">' + (config.banner.icon || 'info') + '</span>' +
          '<p class="text-sm flex-1">' + config.banner.text + '</p></div>';
      }

      var filterHtml = '';
      if (config.filters && config.filters.length) {
        filterHtml = '<div class="bg-white rounded-xl p-5 shadow-sm border border-slate-200 mb-5">' +
          '<div class="grid grid-cols-1 md:grid-cols-' + Math.min(4, Math.max(2, config.filters.length)) + ' gap-4">';
        config.filters.forEach(function(f) {
          if (f.type === 'search') {
            filterHtml += '<div class="relative"><span class="material-symbols-rounded absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-lg">search</span>' +
              '<input type="text" id="' + f.id + '" placeholder="' + (f.label || 'Cari...') + '" class="filter-input pl-10"></div>';
          } else if (f.type === 'date') {
            filterHtml += '<input type="date" id="' + f.id + '" class="filter-input" title="' + (f.label || '') + '">';
          } else {
            filterHtml += '<select id="' + f.id + '" class="filter-input"><option value="">' + (f.label || 'Semua') + '</option>';
            (f.options || []).forEach(function(o) {
              var val = typeof o === 'string' ? o : o.value;
              var lbl = typeof o === 'string' ? o : o.label;
              filterHtml += '<option value="' + val + '">' + lbl + '</option>';
            });
            filterHtml += '</select>';
          }
        });
        filterHtml += '</div><div class="flex gap-3 mt-4">' +
          '<button onclick="CRUD._applyFilter()" class="px-4 py-2 bg-cyan-bright text-white rounded-lg font-medium hover:shadow-lg transition">Filter</button>' +
          '<button onclick="CRUD._resetFilter()" class="px-4 py-2 border-2 border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition">Reset</button>' +
          '</div></div>';
      }

      var theadHtml = '<tr class="bg-slate-50 border-b-2 border-slate-200">';
      config.columns.forEach(function(c) {
        theadHtml += '<th class="table-header"' + (c.width ? ' style="width:' + c.width + '"' : '') + '>' + c.label + '</th>';
      });
      if (config.rowActions) theadHtml += '<th class="table-header text-right">Aksi</th>';
      theadHtml += '</tr>';

      var addBtnHtml = config.addHref ?
        '<button onclick="window.location.href=\'' + config.addHref + '\'" class="flex items-center space-x-2 bg-cyan-bright hover:shadow-lg text-white px-6 py-2.5 rounded-lg font-semibold transition">' +
        '<span class="material-symbols-rounded">add</span><span>' + (config.addLabel || 'Tambah') + '</span></button>' :
        (config.onAdd ? '<button onclick="' + config.onAdd + '" class="flex items-center space-x-2 bg-cyan-bright hover:shadow-lg text-white px-6 py-2.5 rounded-lg font-semibold transition"><span class="material-symbols-rounded">add</span><span>' + (config.addLabel || 'Tambah') + '</span></button>' : '');

      container.innerHTML =
        bannerHtml +
        '<div class="flex items-center justify-between mb-6">' +
          '<div><h1 class="text-3xl font-heading font-bold text-slate-900">' + config.title + '</h1>' +
          '<p class="text-slate-600 mt-1">' + (config.subtitle || '') + '</p></div>' + addBtnHtml +
        '</div>' + filterHtml +
        '<div class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">' +
          '<div class="overflow-x-auto"><table class="w-full"><thead>' + theadHtml + '</thead>' +
          '<tbody id="crudTableBody">' + skeletonRows(config.columns.length + (config.rowActions ? 1 : 0), 5) + '</tbody></table></div>' +
          '<div class="border-t border-slate-200 px-6 py-4 flex items-center justify-between">' +
            '<div class="text-sm text-slate-600">Menampilkan <span id="crudInfo">0-0 dari 0</span></div>' +
            '<div class="flex items-center space-x-1" id="crudPagination"></div>' +
          '</div>' +
        '</div>';

      // Store config globally for handlers
      window.CRUD._current = config;
      window.CRUD._page = 1;

      this.loadList();
    },

    loadList: function() {
      var self = this;
      var config = this._current;
      if (!config) return;

      var filters = {};
      (config.filters || []).forEach(function(f) {
        var el = document.getElementById(f.id);
        if (el && el.value) filters[f.key || f.id] = el.value;
      });

      Q(config.action, { page: this._page, pageSize: 15, filters: filters }, { ttl: 15000 })
        .then(function(result) {
          self._data = result.data || [];
          self._total = result.total || 0;
          self.renderRows();
          self.renderPagination();
        })
        .catch(function(err) {
          var tb = document.getElementById('crudTableBody');
          if (tb) tb.innerHTML = '<tr><td colspan="' + (config.columns.length + 1) + '" class="py-12 text-center text-red-500">Gagal memuat data: ' + escapeHtml(err.message) + '</td></tr>';
        });
    },

    renderRows: function() {
      var config = this._current;
      var tb = document.getElementById('crudTableBody');
      if (!tb) return;

      if (!this._data || !this._data.length) {
        tb.innerHTML = '<tr><td colspan="' + (config.columns.length + 1) + '">' +
          emptyState('inbox', 'Belum ada data', config.emptyText || 'Data akan muncul di sini setelah ditambahkan') + '</td></tr>';
        return;
      }

      var html = '';
      this._data.forEach(function(row) {
        html += '<tr class="hover:bg-slate-50 transition">';
        config.columns.forEach(function(c) {
          var val = c.render ? c.render(row) : escapeHtml(row[c.key] || '-');
          html += '<td class="px-4 py-3 text-sm">' + val + '</td>';
        });
        if (config.rowActions) {
          html += '<td class="px-4 py-3"><div class="flex items-center justify-end gap-1">';
          config.rowActions.forEach(function(a) {
            if (a.show && !a.show(row)) return;
            html += '<button onclick="' + a.fn.replace('ROW_ID', row.id) + '" class="p-1.5 hover:bg-slate-100 rounded-lg transition ' + (a.cls || '') + '" title="' + a.label + '">' +
                    '<span class="material-symbols-rounded text-lg">' + a.icon + '</span></button>';
          });
          html += '</div></td>';
        }
        html += '</tr>';
      });
      tb.innerHTML = html;
    },

    renderPagination: function() {
      var info = document.getElementById('crudInfo');
      var pag = document.getElementById('crudPagination');
      if (!info || !pag) return;

      var start = (this._page - 1) * 15 + 1;
      var end = Math.min(this._page * 15, this._total);
      info.textContent = (this._total ? start + '-' + end : '0-0') + ' dari ' + this._total;

      var totalPages = Math.max(1, Math.ceil(this._total / 15));
      var html = '<button onclick="CRUD.goPage(' + (this._page - 1) + ')" ' + (this._page <= 1 ? 'disabled' : '') +
                 ' class="px-3 py-1.5 border border-slate-300 rounded-lg text-sm hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed">‹</button>';
      for (var i = 1; i <= totalPages && i <= 7; i++) {
        html += '<button onclick="CRUD.goPage(' + i + ')" class="px-3 py-1.5 rounded-lg text-sm ' +
                (i === this._page ? 'bg-cyan-bright text-white' : 'border border-slate-300 hover:bg-slate-50') + '">' + i + '</button>';
      }
      html += '<button onclick="CRUD.goPage(' + (this._page + 1) + ')" ' + (this._page >= totalPages ? 'disabled' : '') +
              ' class="px-3 py-1.5 border border-slate-300 rounded-lg text-sm hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed">›</button>';
      pag.innerHTML = html;
    },

    goPage: function(p) {
      var totalPages = Math.max(1, Math.ceil(this._total / 15));
      if (p < 1 || p > totalPages) return;
      this._page = p;
      this.loadList();
    },

    _applyFilter: function() { this._page = 1; this.loadList(); },

    _resetFilter: function() {
      var config = this._current;
      (config.filters || []).forEach(function(f) {
        var el = document.getElementById(f.id);
        if (el) el.value = '';
      });
      this._applyFilter();
    },

    // ============================================
    // RENDER FORM PAGE
    // config: {
    //   title, subtitle, banner, fields: [{name,label,type,required,options,cols,help,placeholder}],
    //   action: 'action.name.create' | 'update',
    //   id: existing id (edit mode),
    //   getAction: 'action.name.get',
    //   onSuccess, cancelHref, submitLabel
    // }
    // ============================================
    renderForm: function(container, config) {
      var bannerHtml = '';
      if (config.banner) {
        var bannerCls = config.banner.type === 'purple' ? 'bg-purple-50 border-purple-500 text-purple-900' :
                        config.banner.type === 'amber' ? 'bg-amber-50 border-amber-500 text-amber-900' :
                        config.banner.type === 'red' ? 'bg-red-50 border-red-500 text-red-900' :
                        'bg-blue-50 border-blue-500 text-blue-900';
        bannerHtml = '<div class="' + bannerCls + ' border-l-4 rounded-lg p-4 mb-5 flex items-start space-x-3">' +
          '<span class="material-symbols-rounded text-2xl">' + (config.banner.icon || 'info') + '</span>' +
          '<p class="text-sm flex-1">' + config.banner.text + '</p></div>';
      }

      var fieldsHtml = '<div class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">';
      config.fields.forEach(function(f) {
        var span = f.cols === 2 ? 'md:col-span-2' : '';
        fieldsHtml += '<div class="' + span + '">' +
          '<label class="block text-sm font-medium text-slate-900 mb-2">' + f.label +
          (f.required ? ' <span class="text-red-500">*</span>' : '') + '</label>';

        if (f.type === 'textarea') {
          fieldsHtml += '<textarea id="f_' + f.name + '" rows="' + (f.rows || 3) + '" placeholder="' + (f.placeholder || '') + '" ' +
            (f.maxlength ? 'maxlength="' + f.maxlength + '"' : '') +
            ' class="form-input resize-none"></textarea>';
          if (f.maxlength) fieldsHtml += '<p class="text-xs text-slate-400 mt-1 text-right"><span id="cnt_' + f.name + '">0</span>/' + f.maxlength + '</p>';
        } else if (f.type === 'select') {
          fieldsHtml += '<select id="f_' + f.name + '" class="form-input"><option value="">-- Pilih --</option>';
          (f.options || []).forEach(function(o) {
            var val = typeof o === 'string' ? o : o.value;
            var lbl = typeof o === 'string' ? o : o.label;
            fieldsHtml += '<option value="' + val + '">' + lbl + '</option>';
          });
          fieldsHtml += '</select>';
        } else if (f.type === 'currency') {
          fieldsHtml += '<div class="relative"><span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-medium text-sm">Rp</span>' +
            '<input type="text" id="f_' + f.name + '" inputmode="numeric" placeholder="0" class="form-input pl-10" oninput="CRUD._formatCurrency(this)"></div>';
        } else if (f.type === 'file') {
          fieldsHtml += '<div id="drop_' + f.name + '" class="drop-area" onclick="document.getElementById(\'inp_' + f.name + '\').click()">' +
            '<span class="material-symbols-rounded text-4xl text-slate-400">cloud_upload</span>' +
            '<p class="text-sm text-slate-600 mt-2">Seret file ke sini atau klik untuk memilih</p>' +
            '<p class="text-xs text-slate-400 mt-1">' + (f.acceptText || 'PDF') + '</p>' +
            '<input type="file" id="inp_' + f.name + '" class="hidden" accept="' + (f.accept || '.pdf') + '" onchange="CRUD._pickFile(this,\'' + f.name + '\')"></div>' +
            '<div id="file_' + f.name + '" class="hidden mt-2 flex items-center gap-3 bg-slate-100 rounded-lg p-3">' +
            '<span class="material-symbols-rounded text-red-500 text-2xl">picture_as_pdf</span>' +
            '<div class="flex-1 min-w-0"><p id="fname_' + f.name + '" class="text-sm font-medium truncate"></p>' +
            '<p id="fsize_' + f.name + '" class="text-xs text-slate-500"></p></div>' +
            '<button onclick="CRUD._clearFile(\'' + f.name + '\')" class="p-1 text-red-500 hover:bg-red-50 rounded-full"><span class="material-symbols-rounded text-lg">close</span></button></div>';
        } else {
          fieldsHtml += '<input type="' + (f.type || 'text') + '" id="f_' + f.name + '" placeholder="' + (f.placeholder || '') + '" ' +
            (f.readonly ? 'readonly' : '') +
            ' class="form-input' + (f.readonly ? ' bg-slate-100 cursor-not-allowed' : '') + '">';
        }

        if (f.help) fieldsHtml += '<p class="text-xs text-slate-500 mt-1">' + f.help + '</p>';
        fieldsHtml += '</div>';
      });
      fieldsHtml += '</div>';

      container.innerHTML =
        '<div class="mb-4 text-sm text-slate-600">' + (config.breadcrumb || '') + '</div>' +
        '<div class="bg-white rounded-xl shadow-sm border border-slate-200 max-w-4xl">' +
          '<div class="px-8 py-6 border-b border-slate-200">' +
            '<h2 class="text-2xl font-heading font-bold text-slate-900">' + config.title + '</h2>' +
            '<p class="text-sm text-slate-600 mt-1">' + (config.subtitle || '') + '</p></div>' +
          '<div class="p-8">' + bannerHtml + fieldsHtml + '</div>' +
          '<div class="px-8 py-5 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-4 rounded-b-xl">' +
            '<button onclick="window.location.href=\'' + (config.cancelHref || 'javascript:history.back()') + '\'" class="px-6 py-2.5 border-2 border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-white transition">Batal</button>' +
            '<button id="crudSubmit" onclick="CRUD.submit()" class="px-8 py-2.5 bg-cyan-bright text-white rounded-lg font-semibold hover:shadow-lg transition flex items-center space-x-2">' +
              '<span class="material-symbols-rounded text-lg">save</span><span>' + (config.submitLabel || 'Simpan') + '</span></button>' +
          '</div>' +
        '</div>';

      window.CRUD._formConfig = config;

      // Setup maxlength counters
      config.fields.forEach(function(f) {
        if (f.maxlength) {
          var el = document.getElementById('f_' + f.name);
          if (el) el.addEventListener('input', function() {
            var cnt = document.getElementById('cnt_' + f.name);
            if (cnt) cnt.textContent = this.value.length;
          });
        }
      });

      // Load existing data for edit mode
      if (config.id && config.getAction) {
        Q(config.getAction, { id: config.id }, { ttl: 0 }).then(function(data) {
          CRUD._fillForm(data);
        }).catch(function(err) {
          Toast.error('Gagal memuat data: ' + err.message);
        });
      }
    },

    _fillForm: function(data) {
      var config = this._formConfig;
      config.fields.forEach(function(f) {
        var el = document.getElementById('f_' + f.name);
        if (!el || data[f.name] == null) return;
        if (f.type === 'currency') {
          el.value = Number(data[f.name]).toLocaleString('id-ID');
        } else {
          el.value = data[f.name];
        }
        if (f.maxlength) {
          var cnt = document.getElementById('cnt_' + f.name);
          if (cnt) cnt.textContent = String(data[f.name]).length;
        }
      });
    },

    _formatCurrency: function(input) {
      var raw = input.value.replace(/\D/g, '');
      input.value = raw ? Number(raw).toLocaleString('id-ID') : '';
    },

    _files: {},

    _pickFile: function(input, name) {
      var file = input.files && input.files[0];
      if (!file) return;

      var cfg = this._formConfig;
      var field = cfg.fields.filter(function(f) { return f.name === name; })[0] || {};

      // Validate size
      var maxMb = field.maxMb || 10;
      if (file.size > maxMb * 1024 * 1024) {
        Toast.error('Ukuran file maksimal ' + maxMb + 'MB');
        input.value = '';
        return;
      }

      this._files[name] = file;
      document.getElementById('drop_' + name).classList.add('hidden');
      var box = document.getElementById('file_' + name);
      box.classList.remove('hidden');
      document.getElementById('fname_' + name).textContent = file.name;
      document.getElementById('fsize_' + name).textContent = fmt.ukuranFile(file.size);
    },

    _clearFile: function(name) {
      delete this._files[name];
      document.getElementById('drop_' + name).classList.remove('hidden');
      document.getElementById('file_' + name).classList.add('hidden');
      var inp = document.getElementById('inp_' + name);
      if (inp) inp.value = '';
    },

    submit: function() {
      var self = this;
      var config = this._formConfig;
      var payload = {};

      // Collect values
      config.fields.forEach(function(f) {
        var el = document.getElementById('f_' + f.name);
        if (!el) return;
        var val = el.value;
        if (f.type === 'currency') val = String(val).replace(/\./g, '').replace(/\D/g, '');
        payload[f.name] = val;
      });

      // Validate required
      for (var i = 0; i < config.fields.length; i++) {
        var f = config.fields[i];
        if (f.required && f.type !== 'file' && !payload[f.name]) {
          Toast.error(f.label + ' wajib diisi');
          var el = document.getElementById('f_' + f.name);
          if (el) el.focus();
          return;
        }
        if (f.required && f.type === 'file' && !this._files[f.name]) {
          Toast.error(f.label + ' wajib diunggah');
          return;
        }
      }

      if (config.id) payload.id = config.id;

      var btn = document.getElementById('crudSubmit');
      var origHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<span class="material-symbols-rounded animate-spin text-lg">progress_activity</span><span>Menyimpan...</span>';

      // Handle file upload first
      var fileField = config.fields.filter(function(f) { return f.type === 'file'; })[0];
      var filePromise = Promise.resolve(null);

      if (fileField && self._files[fileField.name]) {
        filePromise = readFileAsBase64(self._files[fileField.name]).then(function(base64) {
          return {
            name: fileField.name,
            data: base64,
            fileName: self._files[fileField.name].name,
            mimeType: self._files[fileField.name].type
          };
        });
      }

      filePromise.then(function(fileInfo) {
        var body = Object.assign({}, payload);

        // Rename file payload fields to match backend expectations
        if (fileInfo) {
          body.fileData = fileInfo.data;
          body.fileName = fileInfo.fileName;
          body.mimeType = fileInfo.mimeType;
        }

        return T(config.action, body, {
          sesudah: config.onSuccessSesudah || null
        });
      }).then(function(res) {
        Toast.success(res.message || 'Data berhasil disimpan');
        setTimeout(function() {
          if (config.onSuccess) config.onSuccess(res);
          else window.location.href = config.cancelHref || 'javascript:history.back()';
        }, 700);
      }).catch(function(err) {
        btn.disabled = false;
        btn.innerHTML = origHtml;
        Toast.error(err.message || 'Gagal menyimpan data');
      });
    }
  };

  function readFileAsBase64(file) {
    return new Promise(function(resolve, reject) {
      var reader = new FileReader();
      reader.onload = function() {
        var result = reader.result;
        var base64 = result.split(',')[1] || result;
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  console.log('✅ CRUD generic renderer loaded');

})();