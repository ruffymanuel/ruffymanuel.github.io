/* Shared UI helpers: toast, focusable lookup. */
(function () {
  'use strict';

  var P = (window.Portfolio = window.Portfolio || {});

  var FOCUSABLE = [
    'a[href]', 'button:not([disabled])', 'input:not([disabled]):not([tabindex="-1"])',
    'select:not([disabled])', 'textarea:not([disabled])', '[tabindex]:not([tabindex="-1"])'
  ].join(',');

  P.ui = {
    focusable: function (root) {
      return Array.prototype.filter.call(root.querySelectorAll(FOCUSABLE), function (el) {
        return el.offsetParent !== null || el === document.activeElement;
      });
    },

    toast: function (message, type) {
      var region = document.getElementById('toast-region');
      if (!region) return;
      var el = document.createElement('div');
      el.className = 'toast' + (type === 'error' ? ' is-error' : '');
      el.textContent = message;
      region.appendChild(el);
      // Next frame so the transition runs.
      requestAnimationFrame(function () { el.classList.add('is-visible'); });
      setTimeout(function () {
        el.classList.remove('is-visible');
        setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 300);
      }, 3800);
    }
  };
})();
