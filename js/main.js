/* Entry point: apply config to the page and start each module. */
(function () {
  'use strict';

  var P = window.Portfolio;
  if (!P) return;

  function applyConfig() {
    var cfg = P.config;

    document.querySelectorAll('[data-site="name"]').forEach(function (n) { n.textContent = cfg.name; });
    document.querySelectorAll('[data-site="email"]').forEach(function (n) { n.textContent = cfg.email; });
    document.querySelectorAll('[data-site-href]').forEach(function (a) {
      var url = cfg[a.getAttribute('data-site-href')];
      if (url) a.setAttribute('href', url);
    });

    if (cfg.name && cfg.name !== 'Your Name') {
      document.title = cfg.name + ' — Full-Stack Developer & Internal Systems Builder';
    }

    var year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());
  }

  function initMotion() {
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.documentElement.classList.add('motion-ready');

    var observer = null;
    if (!reducedMotion && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        });
      }, { threshold: .12, rootMargin: '0px 0px -8%' });
    }

    function reveal(el) {
      if (!el || el.classList.contains('motion-reveal')) return;
      el.classList.add('motion-reveal');
      if (reducedMotion || !observer) el.classList.add('is-revealed');
      else observer.observe(el);
    }

    var targets = document.querySelectorAll(
      '.section-head, .card, .principle, .skill-card, .metric, .about-grid > *, ' +
      '.showcase-section-head, .showcase-list-item, .gallery, ' +
      '.project-showcase-section, .project-detail-card'
    );
    targets.forEach(function (el, index) {
      el.style.setProperty('--motion-delay', (index % 6) * 70 + 'ms');
      reveal(el);
    });

    var dynamic = document.getElementById('project-showcase-content');
    if (dynamic && 'MutationObserver' in window) {
      var mutationObserver = new MutationObserver(function () {
        dynamic.querySelectorAll(
          '.project-showcase-section, .project-detail-card'
        ).forEach(reveal);
      });
      mutationObserver.observe(dynamic, { childList: true });
    }

    document.addEventListener('portfolio:viewchange', function (event) {
      if (!event.detail || !event.detail.view) return;
      var view = document.querySelector('[data-view="' + event.detail.view + '"]');
      if (!view) return;
      window.requestAnimationFrame(function () {
        view.querySelectorAll('.motion-reveal').forEach(function (el) {
          el.classList.remove('is-revealed');
          void el.offsetWidth;
          el.classList.add('is-revealed');
        });
      });
    });
  }

  function initTyping() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var selector = [
      '.hero .lead',
      '.section-sub',
      '.card-summary',
      '.about-grid p',
      '.principle p',
      '.project-showcase-role',
      '.project-showcase-panel p',
      '.showcase-role',
      '.showcase-panel p'
    ].join(', ');
    var typing = new WeakSet();
    var completed = new WeakSet();
    var pageChanged = sessionStorage.getItem('portfolio-page-change') === '1';
    if (pageChanged) sessionStorage.removeItem('portfolio-page-change');

    function typeText(el, reset) {
      if (reset) completed.delete(el);
      if (typing.has(el) || completed.has(el) || el.classList.contains('is-typing')) return;
      var fullText = el.textContent.replace(/\s+/g, ' ').trim();
      if (!fullText) return;

      typing.add(el);
      var index = 0;
      el.textContent = '';
      el.classList.add('is-typing');
      el.setAttribute('aria-label', fullText);
      var timer = window.setInterval(function () {
        index++;
        el.textContent = fullText.slice(0, index);
        if (index >= fullText.length) {
          window.clearInterval(timer);
          el.classList.remove('is-typing');
          typing.delete(el);
          completed.add(el);
        }
      }, 14);
    }

    function typeVisibleDetails(reset) {
      window.requestAnimationFrame(function () {
        document.querySelectorAll(selector).forEach(function (el) {
          if (el.offsetParent !== null) typeText(el, reset);
        });
      });
    }

    document.addEventListener('portfolio:viewchange', function () {
      typeVisibleDetails(true);
    });
    if (pageChanged) typeVisibleDetails(true);

    if ('MutationObserver' in window) {
      var mutationObserver = new MutationObserver(function () {
        if (pageChanged) typeVisibleDetails(false);
      });
      mutationObserver.observe(document.body, { childList: true, subtree: true });
    }
  }

  function start() {
    applyConfig();
    initMotion();
    initTyping();
    document.querySelectorAll('[data-project-link]').forEach(function (link) {
      link.addEventListener('click', function (event) {
        var project = link.getAttribute('data-project-link');
        var card = link.closest('.card');
        var desktop = window.matchMedia('(min-width: 1024px)').matches;
        sessionStorage.setItem('portfolio-showcase-focus', project);

        if (!desktop) {
          event.preventDefault();
          window.location.href = 'showcase.html?project=' + encodeURIComponent(project);
          return;
        }

        event.preventDefault();
        if (card) {
          document.querySelectorAll('.card.is-selected').forEach(function (selected) {
            selected.classList.remove('is-selected');
          });
          void card.offsetWidth;
          card.classList.add('is-selected');
        }
        var delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 240;
        window.setTimeout(function () {
          window.location.hash = 'project/' + encodeURIComponent(project);
        }, delay);
      });
    });

    document.querySelectorAll(
      'a[href^="showcase.html?project="], a[href^="index.html#"], a[href="index.html"]'
    ).forEach(function (link) {
      link.addEventListener('click', function () {
        sessionStorage.setItem('portfolio-page-change', '1');
      });
    });

    function restoreShowcaseFocus() {
      var project = sessionStorage.getItem('portfolio-showcase-focus');
      if (!project) return;
      sessionStorage.removeItem('portfolio-showcase-focus');
      requestAnimationFrame(function () {
        var link = document.querySelector('[data-project-link="' + project + '"]');
        if (link) link.focus();
      });
    }

    restoreShowcaseFocus();
    window.addEventListener('pageshow', restoreShowcaseFocus);

    ['nav', 'filter', 'appShell', 'drawer', 'contact'].forEach(function (key) {
      if (P[key] && typeof P[key].init === 'function') P[key].init();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
