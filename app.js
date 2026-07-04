(function () {
  'use strict';

  var tabbar = document.getElementById('tabbar');
  var editorBody = document.getElementById('editorBody');
  var sidebar = document.getElementById('sidebar');
  var sidebarBackdrop = document.getElementById('sidebarBackdrop');

  function panes() { return editorBody.querySelectorAll('.pane'); }
  function tabs() { return tabbar.querySelectorAll('.tab'); }

  function activatePane(id) {
    panes().forEach(function (p) { p.classList.toggle('active', p.dataset.pane === id); });
  }

  function activateTab(id) {
    tabs().forEach(function (t) { t.classList.toggle('active', t.dataset.tab === id); });
  }

  function selectTreeItem(id) {
    document.querySelectorAll('.tree-file').forEach(function (f) {
      f.classList.toggle('selected', f.dataset.tab === id);
    });
  }

  function makeTab(id, label, icon) {
    var tab = document.createElement('div');
    tab.className = 'tab';
    tab.dataset.tab = id;
    tab.innerHTML =
      '<span class="tab-icon ' + icon + '"></span>' +
      '<span class="tab-label"></span>' +
      '<button class="tab-close" aria-label="Bezárás">×</button>';
    tab.querySelector('.tab-icon').textContent = iconGlyph(icon);
    tab.querySelector('.tab-label').textContent = label;
    return tab;
  }

  function iconGlyph(icon) {
    switch (icon) {
      case 'md': return '📝';
      case 'json': return '🗂';
      case 'yaml': return '⚙️';
      case 'img': return '🖼';
      case 'http': return '⚡';
      default: return '📄';
    }
  }

  function openFile(id, label, icon) {
    var existing = tabbar.querySelector('.tab[data-tab="' + id + '"]');
    if (!existing) {
      existing = makeTab(id, label, icon);
      tabbar.appendChild(existing);
    }
    activateTab(id);
    activatePane(id);
    selectTreeItem(id);
    existing.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    closeSidebarOnMobile();
  }

  function closeTab(tabEl) {
    var wasActive = tabEl.classList.contains('active');
    var next = tabEl.nextElementSibling || tabEl.previousElementSibling;
    tabEl.remove();
    if (wasActive) {
      if (next) {
        activateTab(next.dataset.tab);
        activatePane(next.dataset.tab);
        selectTreeItem(next.dataset.tab);
      } else {
        activatePane('empty');
        selectTreeItem('');
      }
    }
  }

  // ---- Tree: file clicks ----
  document.querySelectorAll('.tree-file').forEach(function (el) {
    el.addEventListener('click', function () {
      openFile(el.dataset.tab, el.dataset.label, el.dataset.icon);
    });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        el.click();
      }
    });
  });

  // ---- Tree: folder expand/collapse ----
  document.querySelectorAll('.folder-label').forEach(function (label) {
    label.addEventListener('click', function () {
      label.closest('.tree-folder').classList.toggle('expanded');
    });
    label.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        label.click();
      }
    });
  });

  // ---- Tabbar: activate / close ----
  tabbar.addEventListener('click', function (e) {
    var closeBtn = e.target.closest('.tab-close');
    var tab = e.target.closest('.tab');
    if (!tab) return;
    if (closeBtn) {
      closeTab(tab);
    } else {
      activateTab(tab.dataset.tab);
      activatePane(tab.dataset.tab);
      selectTreeItem(tab.dataset.tab);
    }
  });

  // ---- Activity bar ----
  document.querySelectorAll('.ab-icon').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (btn.dataset.panel === 'explorer') {
        document.querySelectorAll('.ab-icon').forEach(function (b) { b.classList.toggle('active', b === btn); });
        // mobile: explorer icon also opens the sidebar
        if (window.matchMedia('(max-width: 390px)').matches) toggleSidebar(true);
        return;
      }
      showTooltip(btn, 'Nincs jogosultságod :)');
    });
  });

  function showTooltip(el, text) {
    var existing = document.querySelector('.ab-tooltip');
    if (existing) existing.remove();
    var tip = document.createElement('div');
    tip.className = 'ab-tooltip';
    tip.textContent = text;
    document.body.appendChild(tip);
    var rect = el.getBoundingClientRect();
    tip.style.left = rect.right + 8 + 'px';
    tip.style.top = rect.top + rect.height / 2 - tip.offsetHeight / 2 + 'px';
    setTimeout(function () { tip.remove(); }, 1600);
  }

  // ---- Mobile sidebar toggle ----
  var hamburger = document.getElementById('hamburger');
  function toggleSidebar(force) {
    var open = typeof force === 'boolean' ? force : !sidebar.classList.contains('open');
    sidebar.classList.toggle('open', open);
    sidebarBackdrop.classList.toggle('open', open);
  }
  function closeSidebarOnMobile() {
    if (window.matchMedia('(max-width: 390px)').matches) toggleSidebar(false);
  }
  hamburger.addEventListener('click', function () { toggleSidebar(); });
  sidebarBackdrop.addEventListener('click', function () { toggleSidebar(false); });

  // ---- Terminal panel ----
  var terminalPanel = document.getElementById('terminalPanel');
  var terminalToggle = document.getElementById('terminalToggle');
  var terminalClose = document.getElementById('terminalClose');
  function toggleTerminal() { terminalPanel.classList.toggle('open'); }
  terminalToggle.addEventListener('click', toggleTerminal);
  terminalClose.addEventListener('click', function () { terminalPanel.classList.remove('open'); });

  // ---- Quick Open (Ctrl/Cmd+P joke) ----
  var quickOpenOverlay = document.getElementById('quickOpenOverlay');
  var quickOpenInput = document.getElementById('quickOpenInput');
  var quickOpenResult = document.getElementById('quickOpenResult');
  var jokes = [
    'Nem hiszem, hogy ez a fájl itt van. De ott van a FELTÁRÁS panelban, bal oldalt.',
    'Ezt a parancspalettát még nem implementáltam — de a portfólió a bal oldali fastruktúrában elérhető.',
    'Ctrl+P varázsütésre sem hoz létre új projekteket. Nézd meg a "projektek" mappát!',
    'Ez itt csak dísz. Kattints egy fájlra bal oldalt.'
  ];

  function openQuickOpen() {
    quickOpenOverlay.classList.add('visible');
    quickOpenInput.value = '';
    quickOpenResult.textContent = 'Írj be bármit — a Feltárás panelban minden fájl ott van, ahol lennie kell. (Esc a bezáráshoz)';
    quickOpenInput.focus();
  }
  function closeQuickOpen() {
    quickOpenOverlay.classList.remove('visible');
  }

  document.addEventListener('keydown', function (e) {
    var isP = e.key === 'p' || e.key === 'P';
    if ((e.ctrlKey || e.metaKey) && isP) {
      e.preventDefault();
      openQuickOpen();
    } else if (e.key === 'Escape' && quickOpenOverlay.classList.contains('visible')) {
      closeQuickOpen();
    }
  });
  quickOpenInput.addEventListener('input', function () {
    quickOpenResult.textContent = quickOpenInput.value
      ? jokes[quickOpenInput.value.length % jokes.length]
      : 'Írj be bármit — a Feltárás panelban minden fájl ott van, ahol lennie kell. (Esc a bezáráshoz)';
  });
  quickOpenOverlay.addEventListener('click', function (e) {
    if (e.target === quickOpenOverlay) closeQuickOpen();
  });
})();
