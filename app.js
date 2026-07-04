// 8-bit RPG character sheet — small interactive bits, no frameworks.

(function typewriterStory() {
  var paragraphs = document.querySelectorAll('.story-text');
  if (!paragraphs.length) return;

  paragraphs.forEach(function (p) {
    p.dataset.full = p.textContent;
  });

  var played = false;

  function playTypewriter() {
    if (played) return;
    played = true;

    var i = 0;
    function typeNext() {
      if (i >= paragraphs.length) return;
      var p = paragraphs[i];
      var full = p.dataset.full;
      p.textContent = '';
      var c = 0;
      var timer = setInterval(function () {
        p.textContent = full.slice(0, c + 1);
        c++;
        if (c >= full.length) {
          clearInterval(timer);
          i++;
          typeNext();
        }
      }, 12);
    }
    typeNext();
  }

  var storyPanel = document.querySelector('.panel-story');
  if (!storyPanel || typeof IntersectionObserver === 'undefined') {
    playTypewriter();
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        playTypewriter();
        observer.disconnect();
      }
    });
  }, { threshold: 0.3 });

  observer.observe(storyPanel);
})();

// Konami code easter egg: flips the profile pic.
(function konami() {
  var sequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  var pos = 0;

  document.addEventListener('keydown', function (e) {
    var key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (key === sequence[pos]) {
      pos++;
      if (pos === sequence.length) {
        var pic = document.getElementById('profile-pic');
        if (pic) pic.classList.toggle('flipped');
        pos = 0;
      }
    } else {
      pos = (key === sequence[0]) ? 1 : 0;
    }
  });
})();
