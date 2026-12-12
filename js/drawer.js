/* Case study drawer: accessible slide-over dialog. */
(function () {
  'use strict';

  var P = (window.Portfolio = window.Portfolio || {});
  var CLOSE_MS = 300;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function section(title) {
    var s = el('section', 'cs-section');
    s.appendChild(el('h3', null, title));
    return s;
  }

  function list(items) {
    var ul = el('ul', 'cs-list');
    items.forEach(function (item) {
      var li = el('li');
      if (typeof item === 'string') {
        li.textContent = item;
      } else {
        li.appendChild(el('strong', null, item.t + '. '));
        li.appendChild(document.createTextNode(item.d));
      }
      ul.appendChild(li);
    });
    return ul;
  }

  P.drawer = {
    lastTrigger: null,
    closeTimer: null,

    init: function () {
      var self = this;
      this.drawer = document.getElementById('drawer');
      this.overlay = document.getElementById('drawer-overlay');
      this.body = document.getElementById('drawer-body');
      this.title = document.getElementById('drawer-title');
      this.category = document.getElementById('drawer-category');
      this.closeBtn = document.getElementById('drawer-close');
      if (!this.drawer) return;

      document.addEventListener('click', function (e) {
        var trigger = e.target.closest('[data-open-study]');
        if (trigger) self.open(trigger.getAttribute('data-open-study'), trigger);
      });

      this.closeBtn.addEventListener('click', function () { self.close(); });
      this.overlay.addEventListener('click', function () { self.close(); });

      document.addEventListener('keydown', function (e) {
        if (!self.isOpen()) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          self.close();
        } else if (e.key === 'Tab') {
          self.trapFocus(e);
        }
      });
    },

    isOpen: function () {
      return this.drawer && this.drawer.classList.contains('is-open');
    },

    render: function (study) {
      var body = this.body;
      body.textContent = '';

      if (study.note) body.appendChild(el('p', 'cs-note', study.note));

      var problem = section('Problem');
      problem.appendChild(el('p', null, study.problem));
      body.appendChild(problem);

      var arch = section('System Architecture');
      arch.appendChild(list(study.architecture));
      body.appendChild(arch);

      var high = section('Key Engineering Decisions');
      high.appendChild(list(study.highlights));
      body.appendChild(high);

      var impact = section('Operational Impact');
      impact.appendChild(list(study.impact));
      body.appendChild(impact);

      body.scrollTop = 0;
    },

    open: function (id, trigger) {
      var study = P.studies && P.studies[id];
      if (!study) return;

      clearTimeout(this.closeTimer);
      this.lastTrigger = trigger || document.activeElement;
      document.querySelectorAll('[data-open-study]').forEach(function (node) {
        node.setAttribute('aria-expanded', 'false');
      });
      if (this.lastTrigger) this.lastTrigger.setAttribute('aria-expanded', 'true');

      this.title.textContent = study.title;
      this.category.textContent = P.categories[study.category] || '';
      this.render(study);

      this.drawer.hidden = false;
      this.overlay.hidden = false;
      // Force reflow so the slide-in transition runs.
      void this.drawer.offsetWidth;
      this.drawer.classList.add('is-open');
      this.overlay.classList.add('is-open');
      document.body.classList.add('no-scroll');

      this.closeBtn.focus();
    },

    close: function () {
      var self = this;
      if (!this.isOpen()) return;

      this.drawer.classList.remove('is-open');
      this.overlay.classList.remove('is-open');
      document.body.classList.remove('no-scroll');
      if (this.lastTrigger) this.lastTrigger.setAttribute('aria-expanded', 'false');

      this.closeTimer = setTimeout(function () {
        self.drawer.hidden = true;
        self.overlay.hidden = true;
      }, CLOSE_MS);

      if (this.lastTrigger && typeof this.lastTrigger.focus === 'function') {
        this.lastTrigger.focus();
      }
    },

    trapFocus: function (e) {
      var nodes = P.ui.focusable(this.drawer);
      if (!nodes.length) { e.preventDefault(); return; }
      var first = nodes[0];
      var last = nodes[nodes.length - 1];
      var active = document.activeElement;

      if (e.shiftKey && (active === first || active === this.drawer)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      } else if (!this.drawer.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    }
  };
})();
