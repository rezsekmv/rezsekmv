// Route draw-in: reveal the mapped path once it enters the viewport.
var route = document.querySelector(".route");
if (route && "IntersectionObserver" in window) {
  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          route.classList.add("in-view");
          io.disconnect();
        }
      });
    },
    { threshold: 0.15 }
  );
  io.observe(route);
} else if (route) {
  route.classList.add("in-view");
}

// Quiet contour parallax on scroll — skipped entirely if the user prefers reduced motion.
var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var bgField = document.querySelector(".bg-field");
if (bgField && !reduceMotion) {
  window.addEventListener(
    "scroll",
    function () {
      bgField.style.transform = "translateY(" + window.scrollY * 0.04 + "px)";
    },
    { passive: true }
  );
}
