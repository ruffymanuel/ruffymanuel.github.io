/* Category filter: smooth show/hide without reloads. */
(function () {
  'use strict';

  var P = (window.Portfolio = window.Portfolio || {});
  var HIDE_MS = 200;

  P.filter = {
    init: function () {
      var bar = document.querySelector('.filter-bar');
      var grid = document.getElementById('project-grid');
      var count = document.getElementById('filter-count');
      if (!bar || !grid) return;

      var cards = Array.prototype.slice.call(grid.querySelectorAll('.card'));
      var chips = Array.prototype.slice.call(bar.querySelectorAll('[data-filter]'));
      var timers = new Map();

      function apply(filter) {
        var shown = 0;

        cards.forEach(function (card) {
          var match = filter === 'all' || card.dataset.category === filter;
          clearTimeout(timers.get(card));

          if (match) {
            shown++;
            if (card.hidden) {
              card.hidden = false;
              card.classList.remove('is-hiding');
              card.classList.add('is-entering');
              setTimeout(function () { card.classList.remove('is-entering'); }, 300);
            } else {
              card.classList.remove('is-hiding');
            }
          } else if (!card.hidden) {
            card.classList.add('is-hiding');
            timers.set(card, setTimeout(function () { card.hidden = true; }, HIDE_MS));
          }
        });

        chips.forEach(function (chip) {
          var active = chip.dataset.filter === filter;
          chip.classList.toggle('is-active', active);
          chip.setAttribute('aria-pressed', String(active));
        });

        if (count) count.textContent = 'Showing ' + shown + ' of ' + cards.length;
      }

      bar.addEventListener('click', function (e) {
        var chip = e.target.closest('[data-filter]');
        if (chip) apply(chip.dataset.filter);
      });
    }
  };
})();
