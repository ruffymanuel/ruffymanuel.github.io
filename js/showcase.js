/* Project showcase: data-driven pages, gallery, and accessible lightbox. */
(function () {
  'use strict';

  var P = window.Portfolio;
  if (!P || !P.studies) return;

  var FALLBACK = 'assets/images/showcase/fallback.svg';
  var order = (P.showcaseOrder || []).slice();
  Object.keys(P.studies).forEach(function (id) {
    if (order.indexOf(id) < 0) order.push(id);
  });
  var params = new URLSearchParams(window.location.search);
  var projectId = params.get('project');
  var currentId = order.indexOf(projectId) >= 0 ? projectId : order[0];
  var currentIndex = order.indexOf(currentId);
  var study = P.studies[currentId];
  var showcase = study.showcase || {};
  var screenshots = showcase.screenshots || [];
  var selected = 0;
  var lastTrigger = null;

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
      }[char];
    });
  }

  function bindFallback(img) {
    img.addEventListener('error', function () {
      if (img.dataset.fallbackApplied === 'true') return;
      img.dataset.fallbackApplied = 'true';
      img.src = FALLBACK;
    });
  }

  function setProjectNavigation() {
    var previousIndex = (currentIndex - 1 + order.length) % order.length;
    var nextIndex = (currentIndex + 1) % order.length;
    var previous = P.studies[order[previousIndex]];
    var next = P.studies[order[nextIndex]];
    var previousUrl = 'showcase.html?project=' + encodeURIComponent(order[previousIndex]);
    var nextUrl = 'showcase.html?project=' + encodeURIComponent(order[nextIndex]);

    ['showcase-prev', 'showcase-prev-bottom'].forEach(function (id) {
      var link = document.getElementById(id);
      link.href = previousUrl;
      link.textContent = id === 'showcase-prev'
        ? 'Previous Project'
        : 'Previous: ' + previous.title;
      link.setAttribute('aria-label', 'Previous project: ' + previous.title);
      link.title = previous.title;
    });
    ['showcase-next', 'showcase-next-bottom'].forEach(function (id) {
      var link = document.getElementById(id);
      link.href = nextUrl;
      link.textContent = id === 'showcase-next'
        ? 'Next Project'
        : 'Next: ' + next.title;
      link.setAttribute('aria-label', 'Next project: ' + next.title);
      link.title = next.title;
    });
  }

  function renderList(id, items) {
    var node = document.getElementById(id);
    node.innerHTML = items.map(function (item) {
      var title = typeof item === 'string' ? '' : item.t;
      var description = typeof item === 'string' ? item : item.d;
      return '<article class="showcase-list-item">' +
        (title ? '<h3>' + escapeHtml(title) + '</h3>' : '') +
        '<p>' + escapeHtml(description) + '</p>' +
        '</article>';
    }).join('');
  }

  function renderGallery() {
    var gallery = document.getElementById('showcase-gallery');
    if (!screenshots.length) {
      gallery.innerHTML = '<div class="showcase-panel">No screenshot slots have been added for this project yet.</div>';
      return;
    }

    var first = screenshots[0];
    gallery.innerHTML =
      '<button type="button" class="gallery-preview" id="gallery-preview" aria-haspopup="dialog" aria-controls="showcase-lightbox" aria-expanded="false">' +
        '<img id="gallery-main-image" src="' + escapeHtml(first.src) + '" alt="' + escapeHtml(first.alt) + '" loading="lazy" decoding="async">' +
      '</button>' +
      '<p class="gallery-caption" id="gallery-caption" aria-live="polite">' + escapeHtml(first.caption) + '</p>' +
      '<div class="gallery-thumbs" aria-label="Screenshot thumbnails">' +
        screenshots.map(function (shot, index) {
          return '<button type="button" class="gallery-thumb" data-shot="' + index + '" aria-pressed="' + (index === 0 ? 'true' : 'false') + '">' +
            '<img src="' + escapeHtml(shot.src) + '" alt="' + escapeHtml(shot.alt) + '" loading="lazy" decoding="async">' +
            '<span>' + escapeHtml(shot.caption) + '</span>' +
          '</button>';
        }).join('') +
      '</div>';

    var mainImage = document.getElementById('gallery-main-image');
    bindFallback(mainImage);
    gallery.querySelectorAll('.gallery-thumb img').forEach(bindFallback);

    gallery.querySelectorAll('.gallery-thumb').forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        selectScreenshot(Number(thumb.dataset.shot));
      });
    });

    document.getElementById('gallery-preview').addEventListener('click', function (event) {
      openLightbox(selected, event.currentTarget);
    });
  }

  function selectScreenshot(index) {
    selected = (index + screenshots.length) % screenshots.length;
    var shot = screenshots[selected];
    var mainImage = document.getElementById('gallery-main-image');
    mainImage.dataset.fallbackApplied = '';
    mainImage.src = shot.src;
    mainImage.alt = shot.alt;
    document.getElementById('gallery-caption').textContent = shot.caption;
    document.querySelectorAll('.gallery-thumb').forEach(function (thumb, thumbIndex) {
      thumb.setAttribute('aria-pressed', thumbIndex === selected ? 'true' : 'false');
    });
  }

  function openLightbox(index, trigger) {
    var dialog = document.getElementById('showcase-lightbox');
    selected = (index + screenshots.length) % screenshots.length;
    lastTrigger = trigger || document.activeElement;
    updateLightbox();
    dialog.showModal();
    trigger.setAttribute('aria-expanded', 'true');
    document.getElementById('lightbox-close').focus();
  }

  function closeLightbox() {
    var dialog = document.getElementById('showcase-lightbox');
    if (!dialog.open) return;
    dialog.close();
    var preview = document.getElementById('gallery-preview');
    if (preview) preview.setAttribute('aria-expanded', 'false');
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
  }

  function updateLightbox() {
    var shot = screenshots[selected];
    var image = document.getElementById('lightbox-image');
    image.dataset.fallbackApplied = '';
    image.src = shot.src;
    image.alt = shot.alt;
    document.getElementById('lightbox-caption').textContent = shot.caption;
  }

  function bindLightbox() {
    var dialog = document.getElementById('showcase-lightbox');
    var image = document.getElementById('lightbox-image');
    bindFallback(image);

    document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
    document.getElementById('lightbox-prev').addEventListener('click', function () {
      selected = (selected - 1 + screenshots.length) % screenshots.length;
      updateLightbox();
    });
    document.getElementById('lightbox-next').addEventListener('click', function () {
      selected = (selected + 1) % screenshots.length;
      updateLightbox();
    });

    dialog.addEventListener('cancel', function (event) {
      event.preventDefault();
      closeLightbox();
    });
    document.addEventListener('keydown', function (event) {
      if (!dialog.open) return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        selected = (selected - 1 + screenshots.length) % screenshots.length;
        updateLightbox();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        selected = (selected + 1) % screenshots.length;
        updateLightbox();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        closeLightbox();
      }
    });
  }

  function closeShowcase() {
    sessionStorage.setItem('portfolio-page-change', '1');
    var referrer = document.referrer || '';
    if (referrer.indexOf('/portfolio/index.html') >= 0 || referrer.indexOf('/portfolio/') >= 0) {
      window.history.back();
      return;
    }
    window.location.href = 'index.html#projects';
  }

  function renderProject() {
    document.title = study.title + ' — Project Showcase';
    document.getElementById('showcase-category').textContent = P.categories[study.category] || 'Project Showcase';
    document.getElementById('showcase-title').textContent = study.title;
    document.getElementById('showcase-role').textContent = showcase.role || '';
    document.getElementById('showcase-stack').innerHTML = (showcase.stack || []).map(function (item) {
      return '<li>' + escapeHtml(item) + '</li>';
    }).join('');
    document.getElementById('showcase-problem').innerHTML = '<p>' + escapeHtml(study.problem) + '</p>';
    renderList('showcase-architecture', study.architecture || []);
    renderList('showcase-decisions', study.highlights || []);
    renderList('showcase-impact', study.impact || []);
    renderGallery();
    setProjectNavigation();
  }

  function init() {
    renderProject();
    bindLightbox();
    document.getElementById('showcase-close').addEventListener('click', closeShowcase);
    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      var dialog = document.getElementById('showcase-lightbox');
      if (dialog.open) return;
      event.preventDefault();
      closeShowcase();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
