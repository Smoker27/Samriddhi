/* letter.js — builds the letter from content/letter.js and runs the unfold.
   Words appear one after another (~38ms each). Tap the letter to skip ahead.
   In calm / reduced-motion mode the letter simply appears, fully readable. */
(function () {
  'use strict';
  var L = window.SAMRIDDHI_LETTER, A = window.SAMRIDDHI_AUDIO || {}, Au = window.SamAudio, $ = SamApp.$;
  var wordIndex = 0;

  function addWords(parent, text) {
    text.split(/\s+/).forEach(function (word) {
      if (!word) return;
      var s = document.createElement('span');
      s.className = 'w'; s.style.setProperty('--w', wordIndex++);
      s.textContent = word;
      parent.appendChild(s); parent.appendChild(document.createTextNode(' '));
    });
  }
  function build() {
    var box = $('#letterText'); box.innerHTML = ''; wordIndex = 0;
    var sal = document.createElement('p'); sal.className = 'l-salutation';
    addWords(sal, L.salutation); box.appendChild(sal); wordIndex += 4;
    L.paragraphs.forEach(function (t) {
      var p = document.createElement('p'); addWords(p, t); box.appendChild(p); wordIndex += 5;   // short pause between paragraphs
    });
    var c = document.createElement('p'); c.className = 'l-closing'; addWords(c, L.closing); box.appendChild(c); wordIndex += 3;
    var sg = document.createElement('p'); sg.className = 'l-signature'; addWords(sg, L.signature); box.appendChild(sg);
    $('#foldedLabel').textContent = L.foldedLabel || '';
  }
  function reset() {
    var sheet = $('#letterSheet'), folded = $('#letterFolded');
    sheet.hidden = true; sheet.classList.remove('is-open', 'is-writing', 'is-written');
    folded.hidden = false; folded.classList.remove('is-away');
    $('#openLetter').hidden = false; $('#skipHint').hidden = true;
  }
  function open() {
    var sheet = $('#letterSheet'), folded = $('#letterFolded'), btn = $('#openLetter');
    btn.hidden = true;
    sheet.hidden = false;
    var scroll = function () { sheet.scrollIntoView({ behavior: SamApp.isLow() ? 'auto' : 'smooth', block: 'start' }); };
    if (SamApp.isLow()) {
      folded.hidden = true;                          // reduced motion: no unfold, no writing animation
      scroll(); sheet.focus({ preventScroll: true });
      return;
    }
    folded.classList.add('is-away');
    setTimeout(function () { folded.hidden = true; }, 500);
    sheet.classList.add('is-open', 'is-writing');
    $('#skipHint').hidden = false;
    setTimeout(scroll, 350);
    var total = 1700 + wordIndex * 38 + 600;
    setTimeout(function () { $('#skipHint').hidden = true; }, total);
  }

  SamApp.register('letter', {
    enter: function () {
      build(); reset();
      /* Direct links/bookmarks do not have a navigation tap. Make the same
         playback attempt here; the click handler in main.js already starts it
         for ordinary navigation without resetting the song a second time. */
      var cfg = A.letter;
      if (cfg && cfg.src && (!Au.track || Au.track.id !== 'letter' || Au.el.paused)) {
        Au.setTrack({ id: 'letter', title: cfg.title, artist: cfg.artist || '', src: cfg.src, externalUrl: cfg.externalUrl || '', searchable: cfg.searchable });
        Au.play().catch(function () {});
      }
      var o = $('#openLetter');
      if (!o.dataset.bound) {
        o.dataset.bound = '1';
        o.addEventListener('click', open);
        $('#letterSheet').addEventListener('click', function () {
          this.classList.add('is-written'); $('#skipHint').hidden = true;   // show everything immediately
        });
      }
    }
  });
})();
