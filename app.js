// Kis, statikus site-hoz elég egy fájl: contribution grid generálás + commit UI.

(function buildContribGrid() {
  var grid = document.getElementById('contribGrid');
  if (!grid) return;

  var cols = 52, rows = 7;
  // ponytail: nincs valódi contribution adat, ezért determinisztikus
  // ál-random mintát generálunk (lineáris kongruens generátor fix maggal),
  // ami az utóbbi hónapokban (jobb oldali oszlopok) sűrűbb.
  var seed = 42;
  function rand() {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  }

  var frag = document.createDocumentFragment();
  for (var c = 0; c < cols; c++) {
    var recency = c / cols; // 0 (régen) .. 1 (most)
    for (var r = 0; r < rows; r++) {
      var roll = rand() * (0.3 + recency * 0.9);
      var level = 0;
      if (roll > 0.9) level = 4;
      else if (roll > 0.7) level = 3;
      else if (roll > 0.5) level = 2;
      else if (roll > 0.3) level = 1;
      var cell = document.createElement('span');
      cell.className = 'cell';
      cell.dataset.level = String(level);
      frag.appendChild(cell);
    }
  }
  grid.appendChild(frag);
})();

document.addEventListener('click', function (e) {
  var expandBtn = e.target.closest('.expand-btn');
  if (expandBtn) {
    var body = expandBtn.closest('.commit-msg-line').nextElementSibling;
    var open = body.classList.toggle('hidden') === false;
    expandBtn.setAttribute('aria-expanded', String(open));
    expandBtn.textContent = open ? '▾ …' : '▸ …';
    return;
  }

  var hashBtn = e.target.closest('.hash-chip');
  if (hashBtn) {
    var hash = hashBtn.dataset.hash;
    if (navigator.clipboard) navigator.clipboard.writeText(hash);
    showToast('Másolva!');
  }
});

function showToast(msg) {
  var toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(function () {
    toast.classList.remove('show');
  }, 1500);
}
