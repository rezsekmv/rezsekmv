// Live Budapest clock — the one bit of the page that needs JS.
(function () {
  var timeEl = document.getElementById("clock");
  var dateEl = document.getElementById("clock-date");
  if (!timeEl || !dateEl) return;

  var timeFmt = new Intl.DateTimeFormat("hu-HU", {
    timeZone: "Europe/Budapest",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  var dateFmt = new Intl.DateTimeFormat("hu-HU", {
    timeZone: "Europe/Budapest",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  function tick() {
    var now = new Date();
    timeEl.textContent = timeFmt.format(now);
    dateEl.textContent = dateFmt.format(now);
  }

  tick();
  setInterval(tick, 1000);
})();
