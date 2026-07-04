// ===== Rezsek OS - vanilla desktop shell =====
(function () {
  "use strict";

  var MOBILE_BREAKPOINT = 600;
  function isMobile() {
    return window.innerWidth <= MOBILE_BREAKPOINT;
  }

  // default cascade positions per window id
  var WINDOWS = {
    about: { title: "Rólam.txt", icon: "📄", w: 480, h: 340, x: 60, y: 40 },
    timeline: { title: "Idővonal", icon: "🕑", w: 640, h: 340, x: 120, y: 70 },
    projects: { title: "Projektek", icon: "📁", w: 380, h: 200, x: 170, y: 110 },
    tech: { title: "Rendszertulajdonságok", icon: "⚙️", w: 480, h: 360, x: 210, y: 60 },
    namejegy: { title: "A REZSEK OS-ről", icon: "❔", w: 340, h: 320, x: 250, y: 90 },
    connect4: { title: "Connect4 AI", icon: "🎮", w: 420, h: 460, x: 150, y: 60 },
    shopping: { title: "Bevásárló lista", icon: "🛒", w: 420, h: 460, x: 190, y: 90 },
    photo: { title: "profil.jpg - Kép megjelenítő", icon: "🖼", w: 380, h: 420, x: 130, y: 50 }
  };

  var TECH_SKILLS = {
    frontend: ["Angular", "React", "Redux", "TypeScript", "JavaScript"],
    backend: ["Java", "Spring", "Node.js", "Python", "SQL"],
    eszkozok: ["Git", "Docker", "AWS"],
    nyelvek: ["Magyar (anyanyelv)", "Angol"]
  };

  var zTop = 10;

  // ---------- message box ----------
  function showMessageBox(title, text, buttons) {
    var overlay = document.getElementById("msgbox-overlay");
    overlay.querySelector(".titlebar-text").textContent = title;
    overlay.querySelector(".msgbox-text").textContent = text;
    var wrap = overlay.querySelector(".msgbox-buttons");
    wrap.innerHTML = "";
    buttons.forEach(function (b) {
      var btn = document.createElement("button");
      btn.className = "raised msgbox-btn";
      btn.textContent = b.label;
      btn.addEventListener("click", function () {
        hideMessageBox();
        if (b.action) b.action();
      });
      wrap.appendChild(btn);
    });
    overlay.classList.remove("hidden");
  }
  function hideMessageBox() {
    document.getElementById("msgbox-overlay").classList.add("hidden");
  }
  document.getElementById("msgbox-close").addEventListener("click", hideMessageBox);

  // ---------- windows ----------
  function windowEl(id) {
    return document.getElementById("win-" + id);
  }

  function createWindow(id) {
    var meta = WINDOWS[id];
    var tpl = document.getElementById("tpl-" + id);
    var win = document.createElement("div");
    win.className = "window raised";
    win.id = "win-" + id;

    if (isMobile()) {
      win.classList.add("maximized");
    } else {
      win.style.left = meta.x + "px";
      win.style.top = meta.y + "px";
      win.style.width = meta.w + "px";
      if (meta.h) win.style.height = meta.h + "px";
    }

    win.innerHTML =
      '<div class="titlebar">' +
      '<span class="titlebar-icon">' + meta.icon + "</span>" +
      '<span class="titlebar-text">' + meta.title + "</span>" +
      '<div class="titlebar-btns">' +
      '<button class="tb-btn" data-act="min" aria-label="Minimalizálás">_</button>' +
      '<button class="tb-btn" data-act="max" aria-label="Maximalizálás">□</button>' +
      '<button class="tb-btn tb-close" data-act="close" aria-label="Bezárás">X</button>' +
      "</div></div>" +
      '<div class="window-body"></div>';

    win.querySelector(".window-body").appendChild(tpl.content.cloneNode(true));
    document.getElementById("windows-layer").appendChild(win);

    var titlebar = win.querySelector(".titlebar");
    makeDraggable(win, titlebar);

    win.addEventListener("pointerdown", function () {
      focusWindow(id);
    });

    titlebar.addEventListener("dblclick", function (e) {
      if (!e.target.closest(".tb-btn")) toggleMaximize(id);
    });

    win.querySelector('[data-act="close"]').addEventListener("click", function () {
      closeWindow(id);
    });
    win.querySelector('[data-act="min"]').addEventListener("click", function () {
      minimizeWindow(id);
    });
    win.querySelector('[data-act="max"]').addEventListener("click", function () {
      toggleMaximize(id);
    });

    return win;
  }

  function makeDraggable(win, titlebar) {
    var dragging = false, startX, startY, origX, origY;
    titlebar.addEventListener("pointerdown", function (e) {
      if (isMobile() || win.classList.contains("maximized")) return;
      if (e.target.closest(".tb-btn")) return;
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      var rect = win.getBoundingClientRect();
      origX = rect.left;
      origY = rect.top;
      titlebar.setPointerCapture(e.pointerId);
    });
    titlebar.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var nx = origX + (e.clientX - startX);
      var ny = Math.max(0, origY + (e.clientY - startY));
      win.style.left = nx + "px";
      win.style.top = ny + "px";
    });
    function stop() { dragging = false; }
    titlebar.addEventListener("pointerup", stop);
    titlebar.addEventListener("pointercancel", stop);
  }

  function openWindow(id) {
    var win = windowEl(id);
    if (!win) {
      win = createWindow(id);
      addTaskbarButton(id);
    } else {
      win.style.display = "";
    }
    focusWindow(id);
    closeStartMenu();
  }

  function focusWindow(id) {
    document.querySelectorAll(".window").forEach(function (w) {
      w.classList.remove("active");
    });
    var win = windowEl(id);
    if (!win) return;
    win.classList.add("active");
    win.style.zIndex = ++zTop;
    win.classList.remove("minimized");
    updateTaskbarActive(id);
  }

  function minimizeWindow(id) {
    var win = windowEl(id);
    if (!win) return;
    win.classList.add("minimized");
    win.style.display = "none";
    win.classList.remove("active");
    updateTaskbarActive(null);
  }

  function toggleMaximize(id) {
    if (isMobile()) return; // ponytail: always maximized on mobile, nothing to toggle
    var win = windowEl(id);
    if (!win) return;
    if (win.classList.contains("maximized")) {
      win.classList.remove("maximized");
      win.style.left = win.dataset.prevLeft || "";
      win.style.top = win.dataset.prevTop || "";
      win.style.width = win.dataset.prevWidth || "";
      win.style.height = win.dataset.prevHeight || "";
    } else {
      win.dataset.prevLeft = win.style.left;
      win.dataset.prevTop = win.style.top;
      win.dataset.prevWidth = win.style.width;
      win.dataset.prevHeight = win.style.height;
      win.classList.add("maximized");
    }
  }

  function closeWindow(id) {
    var win = windowEl(id);
    if (win) win.remove();
    var btn = document.getElementById("task-" + id);
    if (btn) btn.remove();
  }

  // ---------- taskbar ----------
  function addTaskbarButton(id) {
    if (document.getElementById("task-" + id)) return;
    var meta = WINDOWS[id];
    var btn = document.createElement("button");
    btn.id = "task-" + id;
    btn.className = "taskbar-btn raised";
    btn.innerHTML = "<span>" + meta.icon + "</span> " + meta.title;
    btn.addEventListener("click", function () {
      var win = windowEl(id);
      if (!win) return;
      if (win.classList.contains("active") && win.style.display !== "none") {
        minimizeWindow(id);
      } else {
        win.style.display = "";
        focusWindow(id);
      }
    });
    document.getElementById("taskbar-buttons").appendChild(btn);
  }

  function updateTaskbarActive(activeId) {
    document.querySelectorAll(".taskbar-btn").forEach(function (b) {
      b.classList.remove("pressed");
      b.classList.add("raised");
    });
    if (activeId) {
      var b = document.getElementById("task-" + activeId);
      if (b) {
        b.classList.remove("raised");
        b.classList.add("pressed");
      }
    }
  }

  // ---------- icon select / open (desktop + folder, delegated) ----------
  function isCoarsePointer() {
    return window.matchMedia("(pointer: coarse)").matches || isMobile();
  }

  document.addEventListener("click", function (e) {
    var icon = e.target.closest(".oi");
    if (icon) {
      if (isCoarsePointer()) {
        openWindow(icon.dataset.window);
      } else {
        document.querySelectorAll(".oi.selected").forEach(function (i) {
          i.classList.remove("selected");
        });
        icon.classList.add("selected");
      }
      return;
    }
    if (!e.target.closest(".window")) {
      document.querySelectorAll(".oi.selected").forEach(function (i) {
        i.classList.remove("selected");
      });
    }
  });

  document.addEventListener("dblclick", function (e) {
    var icon = e.target.closest(".oi");
    if (icon) openWindow(icon.dataset.window);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Enter") return;
    var icon = e.target.closest(".oi");
    if (icon) openWindow(icon.dataset.window);
  });

  // ---------- install button (event delegation, all project windows) ----------
  document.addEventListener("click", function (e) {
    if (e.target.closest(".install-btn")) {
      showMessageBox("Telepítő", "A projekt már éles környezetben fut.", [
        { label: "OK" }
      ]);
    }
  });

  // ---------- tech tabs ----------
  document.addEventListener("click", function (e) {
    var tab = e.target.closest(".tab-btn");
    if (!tab) return;
    var tabs = tab.parentElement;
    var panels = tabs.nextElementSibling;
    tabs.querySelectorAll(".tab-btn").forEach(function (t) {
      t.classList.remove("active");
    });
    tab.classList.add("active");
    panels.querySelectorAll(".tab-panel").forEach(function (p) {
      p.classList.toggle("hidden", p.dataset.panel !== tab.dataset.tab);
    });
  });

  function segBar(percent) {
    var filled = Math.round(percent / 10);
    var html = '<span class="progress sunken">';
    for (var i = 0; i < 10; i++) {
      html += '<span class="seg' + (i < filled ? " filled" : "") + '"></span>';
    }
    html += "</span>";
    return html;
  }

  function fillTechTemplate() {
    var tpl = document.getElementById("tpl-tech");
    Object.keys(TECH_SKILLS).forEach(function (key) {
      var panel = tpl.content.querySelector('.tab-panel[data-panel="' + key + '"]');
      var html = "";
      // ponytail: no per-skill proficiency data in DATA.md, uniform bar for all
      TECH_SKILLS[key].forEach(function (skill) {
        html +=
          '<div class="skill-row"><span class="skill-name">' +
          skill +
          "</span>" +
          segBar(85) +
          "</div>";
      });
      panel.innerHTML = html;
    });
  }

  // ---------- start menu ----------
  var startBtn = document.getElementById("start-btn");
  var startMenu = document.getElementById("start-menu");

  function closeStartMenu() {
    startMenu.classList.add("hidden");
    startBtn.classList.remove("pressed");
    document.querySelectorAll(".submenu.open").forEach(function (s) {
      s.classList.remove("open");
    });
  }

  startBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    var willOpen = startMenu.classList.contains("hidden");
    if (willOpen) {
      startMenu.classList.remove("hidden");
      startBtn.classList.add("pressed");
    } else {
      closeStartMenu();
    }
  });

  document.addEventListener("click", function (e) {
    if (!e.target.closest("#start-menu") && !e.target.closest("#start-btn")) {
      closeStartMenu();
    }
  });

  document.querySelectorAll(".start-item[data-submenu]").forEach(function (item) {
    item.addEventListener("click", function (e) {
      e.stopPropagation();
      var sub = document.getElementById("submenu-" + item.dataset.submenu);
      var wasOpen = sub.classList.contains("open");
      document.querySelectorAll(".submenu.open").forEach(function (s) {
        s.classList.remove("open");
      });
      if (!wasOpen) sub.classList.add("open");
    });
  });

  document.querySelectorAll(".start-item[data-window]").forEach(function (item) {
    item.addEventListener("click", function () {
      openWindow(item.dataset.window);
    });
  });

  document.getElementById("shutdown-item").addEventListener("click", function () {
    closeStartMenu();
    showMessageBox("Leállítás", "Ez az oldal nem kapcsolható ki.", [{ label: "Mégse" }]);
  });

  // ---------- clock ----------
  function updateClock() {
    var now = new Date();
    var hh = String(now.getHours()).padStart(2, "0");
    var mm = String(now.getMinutes()).padStart(2, "0");
    document.getElementById("clock").textContent = hh + ":" + mm;
  }
  updateClock();
  setInterval(updateClock, 1000);

  // ---------- boot ----------
  fillTechTemplate();
  setTimeout(function () {
    document.getElementById("boot-screen").classList.add("hidden");
    openWindow("about");
  }, 1200);
})();
