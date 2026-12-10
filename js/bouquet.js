/* bouquet.js — builds the wrapped white-lily bouquet and runs the reveal.
   TO CHANGE THE PRESENTATION: edit HEADS (flower positions / sizes),
   the wrap shapes in build(), or the colours in css/bouquet.css. */
(function () {
  'use strict';
  var $ = SamApp.$;
  var timer = null;

  /* One entry per lily: centre x/y in the 400x500 canvas, and size. */
  var HEADS = [
    { x: 200, y: 112, s: 118 }, { x: 132, y: 162, s: 102 }, { x: 268, y: 162, s: 102 },
    { x: 86, y: 228, s: 86 },   { x: 314, y: 228, s: 86 },
    { x: 168, y: 222, s: 94 },  { x: 234, y: 222, s: 94 }
  ];
  /* Leaves: base x, angle (degrees from vertical), scale */
  var LEAVES = [[160, -62, .9], [178, -38, 1], [190, -14, 1.05], [210, 14, 1.05], [222, 38, 1], [240, 62, .9]];

  function build() {
    var stems = '', leaves = '', heads = '';
    HEADS.forEach(function (h, i) {
      var mx = (200 + h.x) / 2 + (h.x < 200 ? -10 : 10), my = (350 + h.y) / 2 + 28;
      stems += '<path class="b-stem" pathLength="1" style="--i:' + i + '" d="M200 352 Q' + mx + ' ' + my + ' ' + h.x + ' ' + (h.y + 10) + '" fill="none" stroke="#7f8d58" stroke-width="3.4" stroke-linecap="round"/>';
      heads += '<g class="bloom" style="--i:' + i + '"><g class="b-head" style="--hd:' + (4 + (i % 3) * 1.1) + 's;--hdl:-' + (i * 0.9) + 's">' +
        '<use class="lily lily--white" href="#lily-head" x="' + (h.x - h.s / 2) + '" y="' + (h.y - h.s / 2) + '" width="' + h.s + '" height="' + h.s + '"/></g></g>';
    });
    LEAVES.forEach(function (l, i) {
      leaves += '<g transform="translate(' + l[0] + ' 318) rotate(' + l[1] + ') scale(' + l[2] + ')">' +
        '<path class="b-leaf" style="--ld:' + (5 + i * .4) + 's;--ldl:-' + i + 's" d="M0 0 C14 -22 14 -62 0 -96 C-14 -62 -14 -22 0 0Z" fill="#8a9a62"/>' +
        '<path d="M0 -4 L0 -84" stroke="#6f7f4a" stroke-width="1.2" opacity=".5" fill="none"/></g>';
    });
    var wrap =
      '<path d="M96 292 Q200 326 304 292 L226 452 Q200 462 174 452 Z" fill="#f4e9d8" stroke="#e3d3b9" stroke-width="1.5"/>' +
      '<path d="M122 300 Q200 338 278 300 L214 452 Q200 458 190 452 Z" fill="#f6dfd6" opacity=".92"/>' +
      '<path d="M200 322 L200 456 M150 310 L186 452 M250 310 L214 452" stroke="#d9c6a8" stroke-width="1.2" opacity=".6" fill="none"/>' +
      '<path d="M150 338 Q200 358 250 338 L248 354 Q200 374 152 354Z" fill="#e8c4c0"/>' +
      '<path d="M200 350 C176 326 156 334 160 352 C164 366 188 360 200 350Z M200 350 C224 326 244 334 240 352 C236 366 212 360 200 350Z" fill="#efd0cb" stroke="#dfb3ae" stroke-width="1"/>' +
      '<circle cx="200" cy="351" r="6" fill="#e1b0aa"/>';
    return '<svg viewBox="0 0 400 500" focusable="false" aria-hidden="true">' +
      '<ellipse cx="200" cy="470" rx="72" ry="8" fill="rgba(110,76,56,.18)"/>' +
      '<g class="b-sway">' + leaves + stems + wrap + heads + '</g></svg>';
  }

  SamApp.register('bouquet', {
    enter: function () {
      var stage = $('#bouquetStage');
      stage.innerHTML = build();
      var v = $('#view-bouquet'), msg = $('#bouquetMessage');
      clearTimeout(timer);
      msg.classList.add('is-hidden');
      v.classList.remove('is-blooming'); void v.offsetWidth; v.classList.add('is-blooming');
      /* Reveal the message once the last lily has opened (immediate in calm mode). */
      var wait = SamApp.isLow() ? 0 : 1000 + HEADS.length * 850 + 600;
      timer = setTimeout(function () { msg.classList.remove('is-hidden'); }, wait);
      Effects.petals.start($('#bPetals'), { count: Effects.weak() ? 5 : 9, palette: ['pt-white', 'pt-blush', 'pt-white'], size: [9, 15] });
    },
    leave: function () {
      clearTimeout(timer);
      Effects.petals.stop($('#bPetals'));
    }
  });
})();
