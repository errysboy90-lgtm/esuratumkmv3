// ============================================
// DARK MODE TOGGLE SYSTEM
// ============================================

(function() {
  'use strict';

  window.DarkMode = {
    enabled: false,

    // Initialize dark mode from localStorage
    init: function() {
      // Check if we're on landing page (always dark)
      var isLandingPage = window.location.pathname.endsWith('index.html') ||
                          window.location.pathname === '/' ||
                          window.location.pathname === '';

      if (isLandingPage) {
        // Landing page is always dark, don't show toggle
        return;
      }

      // Load saved preference
      var saved = localStorage.getItem('darkMode');

      // Default to system preference if not set
      if (saved === null) {
        this.enabled = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      } else {
        this.enabled = saved === 'true';
      }

      this.apply();
      this.createToggleButton();
    },

    // Apply dark mode to HTML element
    apply: function() {
      if (this.enabled) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    },

    // Toggle dark mode on/off
    toggle: function() {
      this.enabled = !this.enabled;
      localStorage.setItem('darkMode', this.enabled.toString());
      this.apply();
      this.updateToggleButton();
    },

    // Create toggle button in topbar
    createToggleButton: function() {
      // Try multiple selectors to find the topbar
      var topbar = document.getElementById('topbar') ||
                   document.querySelector('header') ||
                   document.querySelector('.sticky.top-0');

      if (!topbar) {
        console.warn('Topbar not found, dark mode toggle not created');
        return;
      }

      // Find the right section (where notifications/search buttons are)
      var rightSection = topbar.querySelector('.flex.items-center.space-x-4:last-child') ||
                         topbar.querySelector('.space-x-4') ||
                         topbar;

      // Create toggle button
      var button = document.createElement('button');
      button.id = 'darkModeToggle';
      button.className = 'p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors';
      button.setAttribute('aria-label', 'Toggle dark mode');
      button.setAttribute('title', this.enabled ? 'Switch to light mode' : 'Switch to dark mode');
      button.onclick = function() { DarkMode.toggle(); };

      // Icon
      var icon = document.createElement('span');
      icon.className = 'material-symbols-rounded text-slate-600 dark:text-slate-300';
      icon.textContent = this.enabled ? 'light_mode' : 'dark_mode';

      button.appendChild(icon);

      // Insert before last child (usually profile dropdown)
      var lastButton = rightSection.lastElementChild;
      if (lastButton && lastButton !== rightSection) {
        rightSection.insertBefore(button, lastButton);
      } else {
        rightSection.appendChild(button);
      }
    },

    // Update toggle button icon
    updateToggleButton: function() {
      var button = document.getElementById('darkModeToggle');
      if (!button) return;

      var icon = button.querySelector('.material-symbols-rounded');
      if (icon) {
        icon.textContent = this.enabled ? 'light_mode' : 'dark_mode';
      }

      button.setAttribute('title', this.enabled ? 'Switch to light mode' : 'Switch to dark mode');
    }
  };

  // Initialize on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      DarkMode.init();
    });
  } else {
    DarkMode.init();
  }

  console.log('✅ Dark Mode System loaded');

})();
