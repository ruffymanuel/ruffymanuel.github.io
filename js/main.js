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

  function start() {
    applyConfig();
    document.querySelectorAll('[data-project-link]').forEach(function (link) {
      link.addEventListener('click', function () {
        sessionStorage.setItem('portfolio-showcase-focus', link.getAttribute('data-project-link'));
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
