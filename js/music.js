/* music.js — Music Room: grid/list views, notes, expanded player with vinyl,
   "Play in order", hidden bonus track (Louise) and the secret popup sequence.

   HONESTY RULES implemented here:
   - A track only "plays" if it has a configured `src` (content/audio-config.js).
   - Without a `src`, the player says so, shows a "Listen on…" link, shows NO
     progress bar, and the vinyl never spins.
   - Louise's secret popup opens only from a deliberate action:
       * with audio: after the visitor presses Play on Louise and playback starts
       * without audio: via the clearly labelled "Continue to secret message" button
*/
(function () {
  'use strict';
  var S = window.SAMRIDDHI_SONGS, C = window.SAMRIDDHI_CONTENT, A = window.SAMRIDDHI_AUDIO || {};
  var Au = window.SamAudio, el = Au.el, $ = SamApp.$, icon = SamApp.icon;

  var tracks = S.tracks.map(function (t) {
    var c = Object.assign({}, t);
    c.src = (A.tracks && A.tracks[t.id]) || '';
    c.url = Au.linkFor(c);
    return c;
  });
  var byId = {}; tracks.forEach(function (t) { byId[t.id] = t; });
  var list = tracks.filter(function (t) { return !t.bonus; });
  var favs = tracks.filter(function (t) { return t.group === 'favourites'; });
  var adds = tracks.filter(function (t) { return t.group === 'additions'; });
  var bonusTrack = byId.louise;

  function store(k, v) { try { if (v === undefined) return JSON.parse(sessionStorage.getItem(k)); sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; }
  var heard = new Set(store('sam.heard') || []);
  var unlocked = !!store('sam.bonus');

  var cur = null;            // current track in the player
  var inOrder = false, orderIdx = 0;
  var secretArmed = false;   // popup already offered for this Louise session
  var rendered = false;

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function artistOf(t) { return t.artist || 'Artist to confirm'; }
  function fmt(s) { if (!isFinite(s)) return '0:00'; var m = Math.floor(s / 60), r = Math.floor(s % 60); return m + ':' + (r < 10 ? '0' : '') + r; }

  /* ---------- rendering ---------- */
  function card(t) {
    var a = document.createElement('article');
    a.className = 'track' + (heard.has(t.id) ? ' is-heard' : '');
    a.setAttribute('data-id', t.id);
    var html = '<button type="button" class="track-open" aria-label="' + esc((t.bonus ? 'Play ' : 'Open ') + t.title + ' by ' + artistOf(t)) + '">' +
      '<img class="track-art" src="' + esc(t.art) + '" alt="" width="600" height="600" loading="lazy">' +
      '<span class="track-text"><span class="track-title">' + esc(t.title) + '</span><span class="track-artist">' + esc(artistOf(t)) + '</span></span></button>';
    if (t.note) {
      html += '<button type="button" class="note-toggle" aria-expanded="false" aria-controls="note-' + t.id + '">Why this song</button>' +
        '<div class="note" id="note-' + t.id + '" hidden><p style="margin:0">' + esc(t.note) + '</p></div>';
    }
    a.innerHTML = html;
    return a;
  }
  function renderLists() {
    var f = $('#tracksFav'), d = $('#tracksAdd');
    f.innerHTML = ''; d.innerHTML = '';
    favs.forEach(function (t) { f.appendChild(card(t)); });
    adds.forEach(function (t) { d.appendChild(card(t)); });
  }
  function renderBonus() {
    var box = $('#bonusBody');
    if (!unlocked) {
      var n = adds.filter(function (t) { return heard.has(t.id); }).length;
      var dots = '';
      for (var i = 0; i < adds.length; i++) dots += '<i class="' + (i < n ? 'on' : '') + '"></i>';
      box.innerHTML = '<p class="bonus-lock">' + icon('lock', 20) + '<span>' + esc(C.music.bonusLocked) + '</span></p>' +
        '<div class="bonus-dots" role="img" aria-label="' + n + ' of ' + adds.length + ' additions finished">' + dots + '</div>';
    } else {
      box.innerHTML = '<p class="bonus-open">' + esc(C.music.bonusUnlocked) + '</p>';
      box.appendChild(card(bonusTrack));
    }
  }
  function markCurrent() {
    document.querySelectorAll('#view-music .track').forEach(function (n) {
      n.classList.toggle('is-current', !!cur && n.getAttribute('data-id') === cur.id);
    });
    $('#sharedNote').classList.toggle('is-active', !!cur && cur.group === 'additions');
  }

  /* ---------- progress state ---------- */
  function markHeard(id) {
    if (heard.has(id)) return;
    heard.add(id); store('sam.heard', Array.from(heard));
    var n = document.querySelector('#view-music .track[data-id="' + id + '"]');
    if (n) n.classList.add('is-heard');
    if (!unlocked) {
      renderBonus();
      if (adds.every(function (t) { return heard.has(t.id); })) unlock(true);
    }
  }
  function unlock(announce) {
    if (unlocked) return;
    unlocked = true; store('sam.bonus', true);
    renderBonus();
    if (announce) {
      var msg = 'A hidden bonus track has appeared at the bottom of the Music Room.';
      SamApp.announce(msg);
      if ($('#player').open) setStatus(msg);
    }
  }

  /* ---------- player ---------- */
  var P = {};
  function setStatus(msg) { P.status.textContent = msg || ''; }

  function openTrack(id, o) {
    o = o || {};
    cur = byId[id];
    Au.setTrack(cur);
    secretArmed = false;
    P.art.src = cur.art;
    P.title.textContent = cur.title;
    P.artist.textContent = artistOf(cur);
    P.vinyl.classList.remove('is-spinning');
    P.seek.value = 0; P.curT.textContent = '0:00'; P.durT.textContent = '0:00';
    P.progress.hidden = !cur.src;
    setStatus(cur.src ? '' : 'Audio for this track isn’t set up yet, so nothing is playing. You can listen using the link below.');
    renderNote(); renderActions(); renderControls();
    markCurrent();
    if (!P.dlg.open) P.dlg.showModal();
    if (o.autoplay && cur.src) startPlay();
  }
  function renderNote() {
    var n = P.note, t = cur;
    if (t.note) { n.hidden = false; n.textContent = t.note; }
    else if (t.group === 'additions') { n.hidden = false; n.textContent = C.music.sharedNote; }
    else { n.hidden = true; n.textContent = ''; }
  }
  function renderControls() {
    P.prev.hidden = P.next.hidden = cur.bonus || inOrder;
    P.play.innerHTML = icon(el.paused ? 'play' : 'pause', 28);
    P.play.setAttribute('aria-label', (el.paused ? 'Play ' : 'Pause ') + cur.title);
    P.play.setAttribute('aria-disabled', String(!cur.src));
    P.vinyl.classList.toggle('is-spinning', !!cur.src && !el.paused);
  }
  function renderActions() {
    var h = '';
    if (cur.url) h += '<a class="btn-soft" href="' + esc(cur.url) + '" target="_blank" rel="noopener noreferrer">Listen on ' + esc(Au.serviceName()) + '</a>';
    if (inOrder) {
      var last = orderIdx >= adds.length - 1;
      h += cur.src
        ? '<button type="button" class="btn-soft" data-act="skip">' + (last ? 'Skip &amp; finish' : 'Skip to next') + '</button>'
        : '<button type="button" class="btn-soft strong" data-act="heard-next">' + (last ? 'I’ve listened — finish' : 'I’ve listened — next song') + '</button>';
    } else if (cur.group === 'additions' && !cur.src && !heard.has(cur.id)) {
      h += '<button type="button" class="btn-soft" data-act="mark">I’ve listened to this</button>';
    }
    if (cur.bonus && !cur.src) h += '<button type="button" class="btn-soft strong" data-act="secret">Continue to secret message</button>';
    P.actions.innerHTML = h;
  }
  function startPlay() {
    el.play().then(function () {
      /* The secret popup follows a DELIBERATE play of Louise (once per open). */
      if (cur && cur.bonus && !secretArmed) {
        secretArmed = true;
        setTimeout(function () { if (cur && cur.bonus && !el.paused) showSecret(); }, 1800);
      }
    }).catch(function () {
      setStatus('Couldn’t start playback. Check the audio file path in content/audio-config.js, or use the listen link.');
    });
  }
  function step(dir) {
    var i = list.indexOf(cur); if (i < 0) return;
    var next = list[(i + dir + list.length) % list.length];
    var wasPlaying = !el.paused;
    openTrack(next.id, { autoplay: wasPlaying });
  }

  /* "Play in order" for the five additions */
  function startOrder() {
    inOrder = true; orderIdx = 0;
    openTrack(adds[0].id, { autoplay: true });
  }
  function advance(mark) {
    if (mark) markHeard(cur.id);
    orderIdx++;
    if (orderIdx >= adds.length) { finishOrder(); return; }
    openTrack(adds[orderIdx].id, { autoplay: true });
  }
  function finishOrder() {
    inOrder = false;
    P.dlg.close();
    unlock(true);
    var b = $('#bonus');
    setTimeout(function () { b.scrollIntoView({ behavior: SamApp.isLow() ? 'auto' : 'smooth', block: 'center' }); }, 250);
  }

  function revealBonus() {
    unlock(true);
    if (P.dlg.open) P.dlg.close();
    var b = $('#bonus');
    setTimeout(function () { b.scrollIntoView({ behavior: SamApp.isLow() ? 'auto' : 'smooth', block: 'center' }); }, 250);
  }

  function onEnded() {
    if (!cur) return;
    if (cur.group === 'additions') {
      if (inOrder) { advance(true); return; }
      markHeard(cur.id);
      if (adds.every(function (t) { return heard.has(t.id); })) { revealBonus(); return; }
    }
    /* Any regular Music Room song flows into the next one after it finishes.
       The last song stops rather than looping back to the beginning. */
    var i = list.indexOf(cur);
    if (i >= 0 && i < list.length - 1) { openTrack(list[i + 1].id, { autoplay: true }); return; }
    renderControls();
  }

  /* ---------- secret popup ---------- */
  function showSecret() {
    var d = $('#secret');
    if (!d.open) d.showModal();
    $('#secContinue').focus();
  }
  function secretContinue() {
    $('#secret').close();
    if (P.dlg.open) P.dlg.close();
    Au.fadeOut(900);
    location.hash = '#letter';
  }

  /* ---------- init ---------- */
  function init() {
    if (rendered) return; rendered = true;
    P = {
      dlg: $('#player'), art: $('#pArt'), title: $('#pTitle'), artist: $('#pArtist'), status: $('#pStatus'),
      progress: $('#pProgress'), curT: $('#pCur'), durT: $('#pDur'), seek: $('#pSeek'),
      prev: $('#pPrev'), play: $('#pPlay'), next: $('#pNext'), actions: $('#pActions'), note: $('#pNote'), vinyl: $('#vinyl')
    };
    $('#pClose').innerHTML = icon('close', 20);
    P.prev.innerHTML = icon('prev', 22); P.next.innerHTML = icon('next', 22);

    renderLists(); renderBonus();

    /* view toggle */
    document.querySelectorAll('.seg').forEach(function (b) {
      b.addEventListener('click', function () {
        var l = b.getAttribute('data-layout');
        $('#view-music').setAttribute('data-layout', l);
        document.querySelectorAll('.seg').forEach(function (x) {
          var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on));
        });
      });
    });

    /* delegated clicks on track cards + notes */
    $('#view-music').addEventListener('click', function (e) {
      var tg = e.target.closest('.note-toggle');
      if (tg) {
        var n = document.getElementById(tg.getAttribute('aria-controls'));
        var open = tg.getAttribute('aria-expanded') === 'true';
        tg.setAttribute('aria-expanded', String(!open)); n.hidden = open;
        tg.closest('.track').classList.toggle('is-open', !open);
        return;
      }
      var op = e.target.closest('.track-open');
      if (op) {
        var id = op.closest('.track').getAttribute('data-id');
        inOrder = false;
        /* Pressing a card for Louise IS a deliberate "play": open and start (if audio exists). */
        openTrack(id, { autoplay: byId[id].bonus });
      }
    });
    $('#playInOrder').addEventListener('click', startOrder);

    /* player controls */
    P.play.addEventListener('click', function () {
      if (!cur.src) { setStatus('No audio file is set up for this track yet. Use the listen link below.'); return; }
      if (el.paused) startPlay(); else el.pause();
    });
    P.prev.addEventListener('click', function () { step(-1); });
    P.next.addEventListener('click', function () { step(1); });
    P.seek.addEventListener('input', function () { if (isFinite(el.duration)) el.currentTime = el.duration * P.seek.value / 100; });
    P.actions.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b) return;
      var a = b.getAttribute('data-act');
      if (a === 'skip') advance(false);
      else if (a === 'heard-next') advance(true);
      else if (a === 'mark') { markHeard(cur.id); renderActions(); setStatus('Marked as listened.'); }
      else if (a === 'secret') showSecret();
    });
    $('#pClose').addEventListener('click', function () { P.dlg.close(); });
    P.dlg.addEventListener('click', function (e) { if (e.target === P.dlg) P.dlg.close(); });
    P.dlg.addEventListener('close', function () {
      Au.pause(); inOrder = false; cur = null; markCurrent(); P.vinyl.classList.remove('is-spinning');
    });

    /* real audio events — progress and vinyl follow actual playback only */
    el.addEventListener('play', function () { if (cur) renderControls(); });
    el.addEventListener('pause', function () { if (cur) renderControls(); });
    el.addEventListener('ended', onEnded);
    el.addEventListener('error', function () { if (cur && cur.src) { setStatus('This audio file couldn’t be loaded.'); renderControls(); } });
    el.addEventListener('loadedmetadata', function () { P.durT.textContent = fmt(el.duration); });
    el.addEventListener('timeupdate', function () {
      if (!cur || !cur.src || !isFinite(el.duration) || !el.duration) return;
      P.seek.value = el.currentTime / el.duration * 100;
      P.curT.textContent = fmt(el.currentTime);
    });

    /* secret popup buttons */
    $('#secContinue').addEventListener('click', secretContinue);
    $('#secClose').addEventListener('click', function () { $('#secret').close(); });
  }

  SamApp.register('music', {
    enter: function () { init(); },
    leave: function () {
      if ($('#secret').open) $('#secret').close();
      if ($('#player').open) $('#player').close();
      Au.pause();
    }
  });
})();
