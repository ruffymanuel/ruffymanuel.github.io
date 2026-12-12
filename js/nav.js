/* Navigation: mobile menu (aria-expanded), Escape to close, scroll-spy. */
(function () {
  'use strict';

  var P = (window.Portfolio = window.Portfolio || {});

  P.nav = {
    init: function () {
      var toggle = document.querySelector('.nav-toggle');
      var menu = document.getElementById('primary-nav');
      var header = document.getElementById('top');
      if (!toggle || !menu) return;

      function setOpen(open) {
        toggle.setAttribute('aria-expanded', String(open));
        menu.classList.toggle('is-open', open);
      }

      toggle.addEventListener('click', function () {
        setOpen(toggle.getAttribute('aria-expanded') !== 'true');
      });

      // Close after choosing a link.
      menu.addEventListener('click', function (e) {
        if (e.target.closest('a')) setOpen(false);
      });

      document.addEventListener('click', function (e) {
        if (toggle.getAttribute('aria-expanded') !== 'true') return;
        if (!menu.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
      });

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
          setOpen(false);
          toggle.focus();
        }
      });

      // Reset when growing to desktop layout.
      var mq = window.matchMedia('(min-width: 900px)');
      var onChange = function () { if (mq.matches) setOpen(false); };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else if (mq.addListener) mq.addListener(onChange);

      var headerTicking = false;
      function syncHeader() {
        if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
        headerTicking = false;
      }
      window.addEventListener('scroll', function () {
        if (headerTicking) return;
        headerTicking = true;
        requestAnimationFrame(syncHeader);
      }, { passive: true });
      syncHeader();

      this.scrollSpy();
    },

    scrollSpy: function () {
      if (document.body.classList.contains('app-shell') && window.matchMedia('(min-width: 1024px)').matches) return;
      var links = Array.prototype.slice.call(document.querySelectorAll('[data-nav]'));
      var sections = links.map(function (link) {
        return {
          link: link,
          section: document.getElementById(link.getAttribute('href').slice(1))
        };
      }).filter(function (item) { return item.section; });
      var ticking = false;

      function update() {
        var line = (document.getElementById('top')?.offsetHeight || 72) + 24;
        var active = null;
        sections.forEach(function (item) {
          if (item.section.getBoundingClientRect().top <= line) active = item;
        });
        if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8) {
          active = sections.find(function (item) { return item.link.getAttribute('href') === '#contact'; }) || active;
        }
        links.forEach(function (link) { link.removeAttribute('aria-current'); });
        if (active) active.link.setAttribute('aria-current', 'true');
        ticking = false;
      }

      function requestUpdate() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(update);
      }

      window.addEventListener('scroll', requestUpdate, { passive: true });
      window.addEventListener('resize', requestUpdate);
      update();
    }
  };
})();
