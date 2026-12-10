/* effects.js — lightweight petals + butterflies (pure DOM + CSS animation). */
(function () {
  'use strict';
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var low = function () { return document.documentElement.classList.contains('lowmotion'); };
  function weak() {
    return window.matchMedia('(max-width: 700px)').matches || (navigator.hardwareConcurrency || 8) <= 4;
  }

  var Petals = {
    /* opts: { count, palette:[css classes], size:[min,max] } */
    start: function (box, opts) {
      Petals.stop(box);
      if (!box || low()) return;
      var n = opts.count, size = opts.size || [8, 14];
      for (var i = 0; i < n; i++) {
        var s = document.createElement('span');
        var w = rnd(size[0], size[1]);
        var dur = rnd(14, 26);
        var x0 = rnd(-15, 55), x1 = x0 + rnd(30, 70);
        s.className = 'petal ' + opts.palette[Math.floor(Math.random() * opts.palette.length)];
        s.style.cssText = '--x0:' + x0 + 'vw;--x1:' + x1 + 'vw;--dur:' + dur + 's;--dl:-' + rnd(0, dur) + 's;--fl:' + rnd(2.2, 4.2) + 's;width:' + w + 'px;height:' + (w * 1.4) + 'px';
        s.appendChild(document.createElement('i'));
        box.appendChild(s);
      }
    },
    stop: function (box) { if (box) box.innerHTML = ''; }
  };

  var Butterflies = {
    timer: null,
    start: function (box) {
      Butterflies.stop(box);
      if (!box || low()) return;
      (function loop(first) {
        Butterflies.timer = setTimeout(function () {
          if (!document.hidden && box.children.length < (weak() ? 1 : 2)) spawn(box);
          loop(false);
        }, first ? rnd(5000, 9000) : rnd(16000, 30000));
      })(true);
    },
    stop: function (box) {
      clearTimeout(Butterflies.timer);
      if (box) box.innerHTML = '';
    }
  };
  function spawn(box) {
    var b = document.createElement('div');
    var t = rnd(16, 24);
    b.className = 'butterfly';
    b.style.cssText = '--y:' + rnd(18, 55) + '%;--t:' + t + 's;--c:' + (Math.random() > .5 ? '#f3b27a' : '#f5d58a');
    b.innerHTML = '<i></i><i></i>';
    box.appendChild(b);
    setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, t * 1000 + 500);
  }

  window.Effects = { petals: Petals, butterflies: Butterflies, weak: weak, rnd: rnd };
})();
