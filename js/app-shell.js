/* Desktop app-shell view switching and in-shell project showcases. */
(function () {
  'use strict';

  var P = (window.Portfolio = window.Portfolio || {});
  var VIEW_IDS = ['overview', 'projects', 'approach', 'skills', 'contact'];
  var desktopQuery = window.matchMedia('(min-width: 1024px)');
  var currentView = 'overview';
  var projectId = '';
  var projectIndex = 0;
  var selectedShot = 0;
  var projectTrigger = null;
  var projectOrder = [];
  var initialHash = true;

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#039;'}[char];
    });
  }

  function setActiveTab(view) {
    document.querySelectorAll('[data-app-tab]').forEach(function (link) {
      if (link.getAttribute('data-app-tab') === view) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  function emitViewChange(view) {
    document.dispatchEvent(new CustomEvent('portfolio:viewchange', {
      detail: { view: view }
    }));
  }

  function showView(view, updateHash, emitChange) {
    if (!desktopQuery.matches) return;
    currentView = VIEW_IDS.indexOf(view) >= 0 ? view : 'overview';
    document.querySelectorAll('.app-view').forEach(function (panel) {
      var active = panel.getAttribute('data-view') === currentView;
      panel.classList.toggle('is-active', active);
      panel.hidden = !active;
    });
    setActiveTab(currentView);
    if (updateHash !== false) history.replaceState(null, '', '#' + currentView);
    if (emitChange) emitViewChange(currentView);
  }

  function projectUrl(id) {
    return '#project/' + encodeURIComponent(id);
  }

  function showProject(id, updateHash, emitChange) {
    if (!desktopQuery.matches || !P.studies[id]) return;
    projectId = id;
    projectIndex = projectOrder.indexOf(id);
    selectedShot = 0;
    currentView = 'project';
    document.querySelectorAll('.app-view').forEach(function (panel) {
      var active = panel.getAttribute('data-view') === 'project';
      panel.classList.toggle('is-active', active);
      panel.hidden = !active;
    });
    setActiveTab('');
    renderProject();
    if (updateHash !== false) history.replaceState(null, '', projectUrl(id));
    if (emitChange) emitViewChange('project');
  }

  function renderList(id, items) {
    var node = document.getElementById(id);
    node.innerHTML = items.map(function (item) {
      var title = typeof item === 'string' ? '' : item.t;
      var description = typeof item === 'string' ? item : item.d;
      return '<article class="project-detail-card">' +
        (title ? '<h3>' + escapeHtml(title) + '</h3>' : '') +
        '<p>' + escapeHtml(description) + '</p></article>';
    }).join('');
  }

  function renderProject() {
    var study = P.studies[projectId];
    var showcase = study.showcase || {};
    var screenshots = showcase.screenshots || [];
    var content = document.getElementById('project-showcase-content');
    var stack = showcase.stack || [];

    content.innerHTML =
      '<section class="project-showcase-hero">' +
        '<button type="button" class="project-showcase-arrow project-showcase-arrow-prev" id="project-arrow-prev" aria-label="Previous project">' +
          '<span class="project-showcase-arrow-icon" aria-hidden="true">&larr;</span><span>Prev</span>' +
        '</button>' +
        '<button type="button" class="project-showcase-arrow project-showcase-arrow-next" id="project-arrow-next" aria-label="Next project">' +
          '<span>Next</span><span class="project-showcase-arrow-icon" aria-hidden="true">&rarr;</span>' +
        '</button>' +
        '<p class="eyebrow">' + escapeHtml(P.categories[study.category] || 'Project Showcase') + '</p>' +
        '<h1>' + escapeHtml(study.title) + '</h1>' +
        '<p class="project-showcase-role">' + escapeHtml(showcase.role || '') + '</p>' +
        '<ul class="pills project-showcase-stack">' + stack.map(function (item) {
          return '<li>' + escapeHtml(item) + '</li>';
        }).join('') + '</ul>' +
        '<nav class="quick-jumps" aria-label="Project showcase sections">' +
          '<a href="#project-overview">Overview</a><a href="#project-screenshots">Screenshots</a>' +
          '<a href="#project-architecture">Architecture</a><a href="#project-decisions">Decisions & Impact</a>' +
        '</nav>' +
      '</section>' +
      '<section class="project-showcase-section" id="project-overview">' +
        '<header><p class="eyebrow">Overview</p><h2>Problem & Operational Context</h2></header>' +
        '<div class="project-showcase-panel"><p>' + escapeHtml(study.problem) + '</p></div>' +
      '</section>' +
      '<section class="project-showcase-section" id="project-screenshots">' +
        '<header><p class="eyebrow">Screenshot Gallery</p><h2>Workflow previews</h2></header>' +
        '<div class="project-gallery" id="project-gallery"></div>' +
      '</section>' +
      '<section class="project-showcase-section" id="project-architecture">' +
        '<header><p class="eyebrow">System Architecture</p><h2>Data, boundaries & deployment</h2></header>' +
        '<div class="project-detail-grid" id="project-architecture-list"></div>' +
      '</section>' +
      '<section class="project-showcase-section" id="project-decisions">' +
        '<header><p class="eyebrow">Key Engineering Decisions</p><h2>Trade-offs & reliability safeguards</h2></header>' +
        '<div class="project-detail-grid" id="project-decisions-list"></div>' +
      '</section>' +
      '<section class="project-showcase-section" id="project-impact">' +
        '<header><p class="eyebrow">Operational Impact</p><h2>What the system enables</h2></header>' +
        '<div class="project-detail-grid" id="project-impact-list"></div>' +
      '</section>';

    renderList('project-architecture-list', study.architecture || []);
    renderList('project-decisions-list', study.highlights || []);
    renderList('project-impact-list', study.impact || []);
    renderGallery(screenshots);
    document.getElementById('project-showcase-scroll').scrollTop = 0;
  }

  function renderGallery(screenshots) {
    var gallery = document.getElementById('project-gallery');
    if (!screenshots.length) {
      gallery.innerHTML = '<div class="project-showcase-panel">No screenshots have been added yet.</div>';
      return;
    }
    var shot = screenshots[selectedShot];
    gallery.innerHTML =
      '<button type="button" class="project-gallery-preview" id="project-gallery-preview" aria-haspopup="dialog" aria-controls="project-lightbox" aria-expanded="false">' +
        '<img src="' + escapeHtml(shot.src) + '" alt="' + escapeHtml(shot.alt) + '" loading="lazy" decoding="async">' +
      '</button>' +
      '<p class="project-gallery-caption" id="project-gallery-caption" aria-live="polite">' + escapeHtml(shot.caption) + '</p>' +
      '<div class="project-gallery-thumbs">' + screenshots.map(function (item, index) {
        return '<button type="button" class="project-gallery-thumb" data-shot="' + index + '" aria-pressed="' + (index === selectedShot ? 'true' : 'false') + '">' +
          '<img src="' + escapeHtml(item.src) + '" alt="' + escapeHtml(item.alt) + '" loading="lazy" decoding="async">' +
          '<span>' + escapeHtml(item.caption) + '</span></button>';
      }).join('') + '</div>';

    gallery.querySelectorAll('img').forEach(function (image) {
      image.addEventListener('error', function () {
        if (image.dataset.fallbackApplied === 'true') return;
        image.dataset.fallbackApplied = 'true';
        image.src = 'assets/images/showcase/fallback.svg';
      });
    });
    gallery.querySelectorAll('[data-shot]').forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        selectedShot = Number(thumb.dataset.shot);
        renderGallery(screenshots);
      });
    });
    document.getElementById('project-gallery-preview').addEventListener('click', function (event) {
      projectTrigger = event.currentTarget;
      openLightbox(screenshots);
    });
  }

  function openLightbox(screenshots) {
    var dialog = document.getElementById('project-lightbox');
    var shot = screenshots[selectedShot];
    document.getElementById('project-lightbox-image').src = shot.src;
    document.getElementById('project-lightbox-image').alt = shot.alt;
    document.getElementById('project-lightbox-caption').textContent = shot.caption;
    dialog.showModal();
    projectTrigger.setAttribute('aria-expanded', 'true');
    document.getElementById('project-lightbox-close').focus();
  }

  function closeLightbox() {
    var dialog = document.getElementById('project-lightbox');
    if (!dialog.open) return;
    dialog.close();
    if (projectTrigger) {
      projectTrigger.setAttribute('aria-expanded', 'false');
      projectTrigger.focus();
    }
  }

  function moveProject(direction) {
    projectIndex = (projectIndex + direction + projectOrder.length) % projectOrder.length;
    showProject(projectOrder[projectIndex], true, true);
  }

  function bindProjectControls() {
    document.getElementById('project-showcase-content').addEventListener('click', function (event) {
      if (event.target.closest('#project-arrow-prev')) moveProject(-1);
      else if (event.target.closest('#project-arrow-next')) moveProject(1);
    });
    document.getElementById('project-back').addEventListener('click', function () {
      showView('projects', true, true);
    });
    document.getElementById('project-close').addEventListener('click', function () {
      showView('projects', true, true);
    });
    document.getElementById('project-lightbox-close').addEventListener('click', closeLightbox);
    document.getElementById('project-lightbox-prev').addEventListener('click', function () {
      var shots = P.studies[projectId].showcase.screenshots;
      selectedShot = (selectedShot - 1 + shots.length) % shots.length;
      openLightbox(shots);
    });
    document.getElementById('project-lightbox-next').addEventListener('click', function () {
      var shots = P.studies[projectId].showcase.screenshots;
      selectedShot = (selectedShot + 1) % shots.length;
      openLightbox(shots);
    });
    document.getElementById('project-lightbox').addEventListener('cancel', function (event) {
      event.preventDefault();
      closeLightbox();
    });
  }

  function handleHash() {
    var initial = initialHash;
    initialHash = false;
    var hash = window.location.hash.slice(1);
    if (hash.indexOf('project/') === 0) {
      showProject(decodeURIComponent(hash.slice(8)), false, !initial);
      return;
    }
    showView(VIEW_IDS.indexOf(hash) >= 0 ? hash : 'overview', false, !initial);
  }

  function bindTabs() {
    document.querySelectorAll('[data-app-tab]').forEach(function (link) {
      link.addEventListener('click', function (event) {
        if (!desktopQuery.matches) return;
        event.preventDefault();
        showView(link.getAttribute('data-app-tab'), true, true);
      });
    });
  }

  function bindKeyboard() {
    document.addEventListener('keydown', function (event) {
      if (!desktopQuery.matches) return;
      var tag = event.target.tagName;
      var typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if (typing) return;
      if (event.key === 'Escape') {
        var dialog = document.getElementById('project-lightbox');
        if (dialog.open) {
          event.preventDefault();
          closeLightbox();
        } else if (currentView === 'project') {
          event.preventDefault();
          showView('projects', true, true);
        }
      } else if (/^[1-5]$/.test(event.key)) {
        event.preventDefault();
        showView(VIEW_IDS[Number(event.key) - 1], true, true);
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        var index = VIEW_IDS.indexOf(currentView);
        if (currentView === 'project') index = 1;
        var delta = event.key === 'ArrowRight' ? 1 : -1;
        showView(VIEW_IDS[(index + delta + VIEW_IDS.length) % VIEW_IDS.length], true, true);
      }
    });
  }

  function init() {
    projectOrder = P.showcaseOrder || Object.keys(P.studies);
    bindTabs();
    bindProjectControls();
    bindKeyboard();
    window.addEventListener('hashchange', handleHash);
    desktopQuery.addEventListener ? desktopQuery.addEventListener('change', handleHash) : desktopQuery.addListener(handleHash);
    handleHash();
  }

  P.appShell = { init: init };
})();
