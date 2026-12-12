/* Contact: one-click email copy with toast feedback. */
(function () {
  'use strict';

  var P = (window.Portfolio = window.Portfolio || {});
  var GMAIL_URL = 'https://mail.google.com/mail/?view=cm&fs=1&to=ruffymanuel.work@gmail.com&su=Enterprise%20Web%20Software%20%2F%20Engineering%20Inquiry&body=Hi%20Ruffy%2C%0A%0AI%27d%20like%20to%20discuss%3A%0A-%20Workflow%20%2F%20System%3A%20%0A-%20Timeline%3A%20';

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy') ? resolve() : reject(new Error('copy failed'));
      } catch (err) {
        reject(err);
      } finally {
        document.body.removeChild(ta);
      }
    });
  }

  P.contact = {
    init: function () {
      this.initCopy();
      this.initCompose();
      this.initContactNav();
    },

    initCopy: function () {
      var btn = document.querySelector('[data-copy-email]');
      if (!btn) return;
      var label = btn.querySelector('.copy-label');

      btn.addEventListener('click', function () {
        copyText(P.config.email).then(function () {
          P.ui.toast('Email address copied to clipboard.');
          if (label) {
            label.textContent = 'Copied';
            label.classList.add('is-done');
            setTimeout(function () {
              label.textContent = 'Copy';
              label.classList.remove('is-done');
            }, 2000);
          }
        }).catch(function () {
          P.ui.toast('Could not copy. Email: ' + P.config.email, 'error');
        });
      });
    },

    initCompose: function () {
      var button = document.querySelector('[data-compose-email]');
      if (!button) return;

      button.addEventListener('click', function () {
        var lostFocus = false;
        var timer;

        function onBlur() {
          lostFocus = true;
          clearTimeout(timer);
        }

        window.addEventListener('blur', onBlur, { once: true });
        timer = setTimeout(function () {
          window.removeEventListener('blur', onBlur);
          if (lostFocus) return;
          var gmail = window.open(GMAIL_URL, '_blank', 'noopener,noreferrer');
          if (gmail) {
            P.ui.toast('No desktop mail app detected. Gmail Compose opened.');
          } else {
            P.ui.toast('Gmail Compose was blocked. Use the email address directly.', 'error');
          }
        }, 600);
      });
    },

    initContactNav: function () {
      var button = document.querySelector('[data-contact-action]');
      var contact = document.getElementById('contact');
      if (!button || !contact) return;

      button.addEventListener('click', function (event) {
        event.preventDefault();
        var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        contact.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
        history.replaceState(null, '', '#contact');
        document.querySelectorAll('[data-nav]').forEach(function (link) {
          if (link.getAttribute('href') === '#contact') link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      });
    }
  };
})();
