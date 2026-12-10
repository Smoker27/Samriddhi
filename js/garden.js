/* garden.js — builds the layered lily field and runs the page lifecycle.
   Implementation honesty: this is a layered 2D parallax scene (SVG lilies in
   CSS-animated layers), not true 3D and not a video. Each lily sways on its
   own timing, so the scene keeps moving after the camera drift settles. */
(function () {
  'use strict';
  var $ = SamApp.$;
  var built = false;

  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var rand = mulberry(20);
  var r = function (a, b) { return a + rand() * (b - a); };

  function plantSVG() {
    return '<svg viewBox="0 0 100 220" preserveAspectRatio="xMidYMax meet" focusable="false" aria-hidden="true">' +
      '<path class="stem" d="M50 220 C48 170 54 120 50 62"/>' +
      '<path class="leaf" d="M50 195 C30 183 18 165 14 145 C32 153 46 169 50 195Z"/>' +
      '<path class="leaf" d="M51 165 C70 155 82 139 86 121 C68 127 54 143 51 165Z"/>' +
      '<g class="head"><use href="#lily-head" x="12" y="24" width="76" height="76"/></g></svg>';
  }
  function plantEl(spec, variants) {
    var d = document.createElement('div');
    d.className = 'plant lily--' + variants[Math.floor(rand() * variants.length)];
    d.style.cssText = '--s:' + spec.s + ';--x:' + spec.x + ';--b:' + spec.b + ';--d:' + spec.d + 's;--dl:-' + spec.dl + 's;--a:' + spec.a;
    d.innerHTML = plantSVG();
    return d;
  }
  function fillLayer(sel, n, o) {
    var box = $(sel), list = [];
    for (var i = 0; i < n; i++) {
      list.push({
        s: +r(o.s[0], o.s[1]).toFixed(1),
        x: +(((i + .5) / n) * 100 + r(-3.5, 3.5)).toFixed(1),
        b: +r(o.b[0], o.b[1]).toFixed(1),
        d: +r(o.d[0], o.d[1]).toFixed(1),
        dl: +r(0, 7).toFixed(1),
        a: +r(o.a[0], o.a[1]).toFixed(1)
      });
    }
    list.sort(function (p, q) { return q.b - p.b; });   // farther (higher) first so nearer ones overlap them
    list.forEach(function (s) { box.appendChild(plantEl(s, o.v)); });
  }
  function passer(x, px) {
    var w = document.createElement('div');
    w.className = 'passer';
    w.style.cssText = '--s:30;--x:' + x + ';--px:' + px;
    var p = plantEl({ s: 100, x: 0, b: 0, d: 5, dl: 1, a: 3 }, ['peach', 'cream']);
    w.appendChild(p);
    $('.layer-front').appendChild(w);
  }
  function build() {
    if (built) return; built = true;
    var k = Effects.weak() ? .55 : 1;
    var n = function (v) { return Math.max(3, Math.round(v * k)); };
    fillLayer('.layer-far',   n(28), { s: [7, 10],  b: [43, 52],  d: [4.8, 7.4], a: [.8, 1.6],  v: ['cream', 'peach'] });
    fillLayer('.layer-mid',   n(16), { s: [12, 17], b: [27, 40],  d: [4.2, 6.8], a: [1.2, 2.4], v: ['cream', 'peach', 'blush'] });
    fillLayer('.layer-near',  n(9),  { s: [20, 27], b: [6, 22],   d: [3.8, 6.2], a: [1.6, 3],   v: ['peach', 'cream', 'blush'] });
    fillLayer('.layer-front', n(4),  { s: [30, 38], b: [-9, -2],  d: [4, 6.4],   a: [2, 3.4],   v: ['peach', 'cream'] });
    passer(4, '-42vw');
    passer(72, '42vw');
  }

  SamApp.register('garden', {
    enter: function () {
      build();
      var v = $('#view-garden');
      v.classList.remove('is-drifting'); void v.offsetWidth; v.classList.add('is-drifting');
      var weak = Effects.weak();
      Effects.petals.start($('#gardenPetals'), { count: weak ? 6 : 12, palette: ['pt-cream', 'pt-peach', 'pt-white'], size: [8, 14] });
      Effects.butterflies.start($('#butterflies'));
    },
    leave: function () {
      Effects.petals.stop($('#gardenPetals'));
      Effects.butterflies.stop($('#butterflies'));
    }
  });
})();
