// ============================================
// SURAT MASUK FORM — Logic
// ============================================

(function() {
  'use strict';

  var editId = null;
  var uploadedFile = null;

  window.addEventListener('DOMContentLoaded', function() {
    if (!window.location.pathname.includes('surat-masuk-form')) return;

    // Check if edit mode
    var urlParams = new URLSearchParams(window.location.search);
    editId = urlParams.get('id');

    if (editId) {
      loadEditData();
    }

    // Form submit
    document.getElementById('formSuratMasuk').addEventListener('submit', handleSubmit);
  });

  function loadEditData() {
    document.getElementById('formTitle').textContent = 'Edit Surat Masuk';
    document.getElementById('breadcrumbTitle').textContent = 'Edit';
    document.getElementById('submitText').textContent = 'Update';

    showLoading(true);

    Q('surat.masuk.get', { id: editId }).then(function(result) {
      var data = result.data;

      document.getElementById('tanggalTerima').value = data.tanggalTerima || '';
      document.getElementById('asal').value = data.asal || '';
      document.getElementById('perihal').value = data.perihal || '';
      document.getElementById('disposisi').value = data.disposisi || '';
      document.getElementById('catatan').value = data.catatan || '';
      document.getElementById('status').value = data.status || '';

      // Update character count
      document.getElementById('charCount').textContent = (data.perihal || '').length + '/500';

      showLoading(false);
    }).catch(function(err) {
      showToast('Gagal memuat data: ' + (err.message || 'Unknown error'), 'error');
      showLoading(false);
      setTimeout(function() {
        window.location.href = 'surat-masuk.html';
      }, 2000);
    });
  }

  function handleSubmit(e) {
    e.preventDefault();

    var formData = {
      tanggalTerima: document.getElementById('tanggalTerima').value,
      asal: document.getElementById('asal').value,
      perihal: document.getElementById('perihal').value,
      disposisi: document.getElementById('disposisi').value,
      catatan: document.getElementById('catatan').value,
      status: document.getElementById('status').value
    };

    // Validation
    if (!formData.tanggalTerima || !formData.asal || !formData.perihal || !formData.disposisi || !formData.status) {
      showToast('Mohon lengkapi semua field yang wajib diisi', 'error');
      return;
    }

    showLoading(true);

    if (editId) {
      // Update
      formData.id = editId;
      T('surat.masuk.update', formData).then(function() {
        // Upload file if exists
        if (uploadedFile) {
          return uploadFile(editId);
        }
        return Promise.resolve();
      }).then(function() {
        showToast('Surat masuk berhasil diupdate', 'success');
        setTimeout(function() {
          window.location.href = 'surat-masuk.html';
        }, 1500);
      }).catch(function(err) {
        showToast('Gagal update: ' + (err.message || 'Unknown error'), 'error');
        showLoading(false);
      });
    } else {
      // Create
      T('surat.masuk.create', formData).then(function(result) {
        var newId = result.data.id;

        // Upload file if exists
        if (uploadedFile) {
          return uploadFile(newId);
        }
        return Promise.resolve();
      }).then(function() {
        showToast('Surat masuk berhasil disimpan', 'success');
        setTimeout(function() {
          window.location.href = 'surat-masuk.html';
        }, 1500);
      }).catch(function(err) {
        showToast('Gagal menyimpan: ' + (err.message || 'Unknown error'), 'error');
        showLoading(false);
      });
    }
  }

  function uploadFile(recordId) {
    return new Promise(function(resolve, reject) {
      var file = uploadedFile;
      var reader = new FileReader();

      reader.onload = function(e) {
        var base64Data = e.target.result.split(',')[1]; // Remove data:...;base64, prefix

        T('surat.masuk.uploadScan', {
          id: recordId,
          fileData: base64Data,
          fileName: file.name,
          mimeType: file.type
        }).then(function() {
          resolve();
        }).catch(function(err) {
          reject(err);
        });
      };

      reader.onerror = function() {
        reject(new Error('Failed to read file'));
      };

      reader.readAsDataURL(file);
    });
  }

  function showLoading(show) {
    var loadingBar = document.getElementById('loadingBar');
    if (show) {
      loadingBar.classList.remove('hidden');
    } else {
      loadingBar.classList.add('hidden');
    }
  }

  function showToast(message, type) {
    var toast = document.createElement('div');
    toast.className = 'fixed top-20 right-6 z-50 px-6 py-4 rounded-lg shadow-lg flex items-center space-x-3 animate-slide-in-right';

    if (type === 'success') {
      toast.classList.add('bg-emerald-50', 'border-2', 'border-emerald-500');
      toast.innerHTML = '<span class="material-symbols-rounded text-emerald-600">check_circle</span><p class="text-emerald-900 font-medium">' + message + '</p>';
    } else {
      toast.classList.add('bg-red-50', 'border-2', 'border-red-500');
      toast.innerHTML = '<span class="material-symbols-rounded text-red-600">error</span><p class="text-red-900 font-medium">' + message + '</p>';
    }

    document.body.appendChild(toast);

    setTimeout(function() {
      toast.remove();
    }, type === 'success' ? 3000 : 5000);
  }

  // Expose uploadedFile setter
  window.setUploadedFile = function(file) {
    uploadedFile = file;
  };

  console.log('✅ Surat Masuk Form loaded');

})();

// Update file input handler in HTML
if (typeof fileInput !== 'undefined') {
  fileInput.addEventListener('change', function(e) {
    if (this.files.length > 0) {
      var file = this.files[0];

      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        alert('Ukuran file maksimal 5MB');
        this.value = '';
        return;
      }

      // Validate file type
      var allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
      if (allowedTypes.indexOf(file.type) === -1) {
        alert('Tipe file harus PDF, JPG, atau PNG');
        this.value = '';
        return;
      }

      window.setUploadedFile(file);
      handleFileSelect(file);
    }
  });
}
