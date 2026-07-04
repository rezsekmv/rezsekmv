(function () {
  'use strict';

  var output = document.getElementById('output');
  var terminalEl = document.getElementById('terminal');
  var hiddenInput = document.getElementById('hidden-input');
  var typedSpan = document.getElementById('typed');
  var inputLine = document.getElementById('input-line');

  var isAnimating = false;
  var interrupt = false;
  var bootSkipped = false;
  var history = [];
  var historyIndex = 0;

  // --- boot skip (any key/click during boot fast-forwards it) ---
  document.addEventListener('keydown', function () { bootSkipped = true; }, { once: true });
  document.addEventListener('click', function () { bootSkipped = true; }, { once: true });

  // --- always keep the hidden input focused; interrupt running typing animation ---
  document.addEventListener('keydown', function () {
    if (isAnimating) interrupt = true;
    hiddenInput.focus();
  });
  document.addEventListener('click', function () {
    if (isAnimating) interrupt = true;
    hiddenInput.focus();
  });

  // --- tiny 5x5 block font, just enough letters for "REZSEKMV" ---
  var FONT5 = {
    R: ['████ ', '█   █', '████ ', '█ █  ', '█  █ '],
    E: ['█████', '█    ', '███  ', '█    ', '█████'],
    Z: ['█████', '   █ ', '  █  ', ' █   ', '█████'],
    S: ['█████', '█    ', '█████', '    █', '█████'],
    K: ['█   █', '█  █ ', '███  ', '█  █ ', '█   █'],
    M: ['█   █', '██ ██', '█ █ █', '█   █', '█   █'],
    V: ['█   █', '█   █', '█   █', ' █ █ ', '  █  ']
  };
  function bigText(str) {
    var glyphs = str.split('').map(function (c) {
      return FONT5[c] || ['     ', '     ', '     ', '     ', '     '];
    });
    var rows = [];
    for (var r = 0; r < 5; r++) {
      rows.push(glyphs.map(function (g) { return g[r]; }).join(' '));
    }
    return rows.join('\n');
  }

  // --- command aliases ---
  var aliasesMap = {
    help: ['help'],
    whoami: ['whoami', 'rolam'],
    timeline: ['idovonal', 'timeline'],
    skills: ['skills', 'tech'],
    projects: ['projektek', 'ls projects'],
    profil: ['profil'],
    contact: ['kapcsolat', 'contact'],
    clear: ['clear'],
    hire: ['sudo hire-me']
  };
  function matchCommand(norm) {
    for (var key in aliasesMap) {
      if (aliasesMap[key].indexOf(norm) !== -1) return key;
    }
    return null;
  }

  function link(cmd, label) {
    return '<span class="cmd-link" data-cmd="' + cmd + '">' + (label || cmd) + '</span>';
  }

  var HELP_HTML =
    'Elérhető parancsok:\n\n' +
    '  ' + link('whoami') + ' / ' + link('rolam') + '        — bemutatkozás\n' +
    '  ' + link('idovonal') + ' / ' + link('timeline') + '    — tanulmányok és munkatapasztalat\n' +
    '  ' + link('skills') + ' / ' + link('tech') + '          — technológiák, amikkel dolgozom\n' +
    '  ' + link('projektek') + ' / ' + link('ls projects', 'ls projects') + '  — korábbi munkáim\n' +
    '  ' + link('profil') + '                 — profilkép megjelenítése\n' +
    '  ' + link('kapcsolat') + ' / ' + link('contact') + '     — elérhetőségeim\n' +
    '  ' + link('clear') + '                  — képernyő törlése\n' +
    '  ' + link('help') + '                   — ez a lista\n\n' +
    'Tipp: nyilakkal (↑/↓) böngészhetsz az előzmények között.';

  var commandSegments = {
    help: [{ type: 'html', content: HELP_HTML }],

    whoami: [{
      type: 'text',
      content:
        '27 éves, BME-n mérnökinformatikus mester szakon végzett webfejlesztő vagyok Budapest XI. kerületéből. ' +
        'Szeretek különféle programokat készíteni szabadidőmben és munkahelyen egyaránt.\n\n' +
        'Szeretek új technológiákkal megismerkedni, így ezt az oldalt is kísérletezésből építettem újra — ' +
        'ezúttal egy retro CRT terminál formájában, tiszta vanilla JavaScripttel.'
    }],

    timeline: [{
      type: 'text',
      content:
        'IDŐVONAL — tanulmányok és munkatapasztalat\n\n' +
        '[2011–2017] Szent Margit Gimnázium\n' +
        '  └─ —\n\n' +
        '[2017–2021] BME — Alapképzés (BSc)\n' +
        '  └─ Villamosmérnöki karon mérnökinformatikus szakon szereztem diplomát. ' +
        'Szakdolgozatom során a Connect4 nevű társasjátékhoz fejlesztettem mesterséges intelligenciával működő algoritmusokat.\n\n' +
        '[2020–] Nova Services Zrt.\n' +
        '  └─ Egy magyarországi nagy biztosító cégnek fejlesztettem, ahol több projektben is részt vettem: ' +
        'KGFB biztosítás kötő, MFO biztosítás kötő és Élet biztosítás kötő alkalmazások. ' +
        'Utóbbi kettőnél már frontend vezetőfejlesztői szerepet töltöttem be.\n\n' +
        '[2021–2024] BME — Mesterképzés (MSc)\n' +
        '  └─ Munka közben folytattam tanulmányaimat az egyetemen. Diplomamunkámat az AWS sokrétű szolgáltatásairól írtam.'
    }],

    skills: [{
      type: 'text',
      content:
        '┌─ FRONTEND ──────────────\n' +
        '│ Angular, React, Redux, TypeScript, JavaScript\n\n' +
        '┌─ BACKEND ───────────────\n' +
        '│ Java, Spring, Node.js, Python, SQL\n\n' +
        '┌─ ESZKÖZÖK ──────────────\n' +
        '│ Git, Docker, AWS\n\n' +
        '┌─ BESZÉLT NYELVEK ───────\n' +
        '│ magyar (anyanyelv), angol'
    }],

    projects: [
      { type: 'text', content: 'PROJEKTEK — korábbi munkáim\n\n== Connect4 AI ==\n' },
      {
        type: 'text',
        content:
          'Egy telefonos alkalmazás, melyben játszani lehet a Connect4 játékkal. Egyszemélyes játékmódot is ' +
          'ki lehet próbálni, ekkor kétféle mesterséges intelligencia ellenfél közül lehet választani.\n' +
          'Címkék: React Native, Typescript, AI, Neurális hálók\n'
      },
      { type: 'html', content: '<div class="preview-block"><img class="crt-img" src="assets/connect4.png" alt="Connect4 AI előnézet"></div>' },
      { type: 'text', content: '\n== Bevásárló lista ==\n' },
      {
        type: 'text',
        content:
          'Sok funkciós bevásárló lista, mely websocket segítségével valós időben frissíti az adatokat. Több ' +
          'különleges funkcióval is rendelkezik. Egy ilyen, hogy a vásárláskor kapott blokkot képként fel lehet ' +
          'tölteni, amiből az alkalmazás kielemzi a termékek árát. Az alkalmazás backendje kivétel nélkül AWS ' +
          'szolgáltatásokon fut.\n' +
          'Címkék: React Native, Typescript, AWS, Websocket\n'
      },
      { type: 'html', content: '<div class="preview-block"><img class="crt-img" src="assets/shopping.png" alt="Bevásárló lista előnézet"></div>' }
    ],

    profil: [
      { type: 'text', content: 'profil.jpg betöltése...\n' },
      { type: 'html', content: '<div class="preview-block"><img class="crt-img" src="assets/profil.jpg" alt="Rezsek Máté Vencel"></div>' }
    ],

    contact: [
      { type: 'text', content: 'KAPCSOLAT\n\n' },
      {
        type: 'html',
        content:
          'GitHub:   <a href="https://github.com/rezsekmv" target="_blank" rel="noopener noreferrer">https://github.com/rezsekmv</a>\n' +
          'LinkedIn: <a href="https://www.linkedin.com/in/m%C3%A1t%C3%A9-rezsek-078177254/" target="_blank" rel="noopener noreferrer">https://www.linkedin.com/in/máté-rezsek-078177254/</a>\n\n'
      },
      { type: 'text', content: 'Üzenj nekem — szívesen válaszolok bármilyen megkeresésre!\n\n' },
      { type: 'text', content: 'Készítette: Rezsek Máté Vencel · Copyright © 2025' }
    ],

    hire: [{
      type: 'text',
      content:
        '[sudo] jelszó ehhez: guest\nHozzáférés megadva.\n\n' +
        'HR modul betöltése... 100%\n\n' +
        'Eredmény: FELVÉVE (elméletben).\nA papírmunkához használd a "kapcsolat" parancsot — a többi már rajtad múlik. :)'
    }]
  };

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function scrollBottom() { terminalEl.scrollTop = terminalEl.scrollHeight; }

  function wait(ms) {
    return new Promise(function (resolve) {
      if (bootSkipped) return resolve();
      var start = performance.now();
      (function tick() {
        if (bootSkipped || performance.now() - start >= ms) return resolve();
        requestAnimationFrame(tick);
      })();
    });
  }

  function typeText(text) {
    return new Promise(function (resolve) {
      var div = document.createElement('div');
      output.appendChild(div);
      isAnimating = true;
      var i = 0;
      function step() {
        if (interrupt) {
          div.textContent = text;
          interrupt = false;
          isAnimating = false;
          scrollBottom();
          resolve();
          return;
        }
        if (i >= text.length) {
          isAnimating = false;
          resolve();
          return;
        }
        div.textContent += text[i++];
        scrollBottom();
        setTimeout(step, 2 + Math.random() * 3);
      }
      step();
    });
  }

  function renderHtml(html) {
    var div = document.createElement('div');
    div.innerHTML = html;
    output.appendChild(div);
    scrollBottom();
  }

  function renderSegments(segments) {
    return segments.reduce(function (chain, seg) {
      return chain.then(function () {
        if (seg.type === 'html') { renderHtml(seg.content); return; }
        return typeText(seg.content);
      });
    }, Promise.resolve());
  }

  function submitCommand(raw) {
    var trimmed = (raw || '').trim();
    var echoDiv = document.createElement('div');
    echoDiv.innerHTML = '<span class="prompt">guest@rezsekmv.hu:~$</span> ' + escapeHtml(trimmed);
    output.appendChild(echoDiv);
    scrollBottom();

    if (trimmed !== '' && history[history.length - 1] !== trimmed) history.push(trimmed);
    historyIndex = history.length;

    hiddenInput.value = '';
    syncTyped();

    var norm = trimmed.toLowerCase().replace(/\s+/g, ' ');
    var work;
    if (norm === '') {
      work = Promise.resolve();
    } else {
      var key = matchCommand(norm);
      if (key === 'clear') {
        output.innerHTML = '';
        work = Promise.resolve();
      } else if (key) {
        work = renderSegments(commandSegments[key]);
      } else {
        work = renderSegments([{ type: 'text', content: 'parancs nem található: ' + trimmed + ' — próbáld: help' }]);
      }
    }
    return work.then(function () {
      scrollBottom();
      hiddenInput.focus();
    });
  }

  function syncTyped() { typedSpan.textContent = hiddenInput.value; }

  hiddenInput.addEventListener('input', syncTyped);
  hiddenInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      submitCommand(hiddenInput.value);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!history.length) return;
      historyIndex = Math.max(0, historyIndex - 1);
      hiddenInput.value = history[historyIndex] || '';
      syncTyped();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!history.length) return;
      historyIndex = Math.min(history.length, historyIndex + 1);
      hiddenInput.value = history[historyIndex] || '';
      syncTyped();
    }
  });

  output.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('.cmd-link');
    if (el) submitCommand(el.getAttribute('data-cmd'));
  });

  function bootSequence() {
    var bootDiv = document.createElement('div');
    output.appendChild(bootDiv);
    function addLine(line) { bootDiv.textContent += line + '\n'; scrollBottom(); }

    addLine('REZSEK-OS v2.5 BIOS');
    return wait(300)
      .then(function () { addLine('Memory check ... OK'); return wait(300); })
      .then(function () { addLine('Loading portfolio.sh ... OK'); return wait(300); })
      .then(function () { addLine(''); return wait(150); })
      .then(function () {
        var banner = document.createElement('pre');
        banner.className = 'ascii-banner';
        banner.textContent = bigText('REZSEKMV');
        output.appendChild(banner);
        scrollBottom();
        return wait(500);
      })
      .then(function () {
        var motd = document.createElement('div');
        motd.textContent = '\nRezsek Máté Vencel — webfejlesztő (Full Stack Fejlesztő)\nÍrd be: help\n';
        output.appendChild(motd);
        scrollBottom();
        return wait(400);
      })
      .then(function () {
        inputLine.style.display = 'flex';
        hiddenInput.focus();
        return submitCommand('help');
      });
  }

  bootSequence();
})();
