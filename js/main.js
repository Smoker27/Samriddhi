/* main.js — router, text binding, low-motion toggle, sound dock.
   Views register enter/leave hooks via SamApp.register(name, {enter, leave}). */
(function () {
  'use strict';
  var C = window.SAMRIDDHI_CONTENT, A = window.SAMRIDDHI_AUDIO || {}, Au = window.SamAudio;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var root = document.documentElement;

  /* ---------- icons ---------- */
  var ICONS = {
    play: '<path d="M8 5v14l11-7z"/>',
    pause: '<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>',
    prev: '<path d="M6 5h2v14H6zM9 12l10-7v14z"/>',
    next: '<path d="M16 5h2v14h-2zM15 12L5 5v14z"/>',
    vol: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    mute: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    lock: '<path d="M7 10V8a5 5 0 0110 0v2h1a1 1 0 011 1v9a1 1 0 01-1 1H6a1 1 0 01-1-1v-9a1 1 0 011-1zm2 0h6V8a3 3 0 00-6 0z"/>',
    close: '<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    calm: '<path d="M3 9h10a3 3 0 10-3-3M3 15h14a3 3 0 11-3 3M3 12h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    leaf: '<path d="M12 21c0-6 1-11 8-16-7 1-12 5-12 11 0 1 .2 3 .2 3z"/>',
    home: '<path d="M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3z"/>',
    amb: '<path d="M3 14c3-4 5 4 9 0s5-4 9 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  };
  function icon(name, size) {
    size = size || 22;
    return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="currentColor" aria-hidden="true" focusable="false">' + ICONS[name] + '</svg>';
  }

  /* ---------- text binding ---------- */
  function get(path) { return path.split('.').reduce(function (o, k) { return o && o[k]; }, C); }
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-t]').forEach(function (n) {
      var v = get(n.getAttribute('data-t'));
      if (typeof v === 'string') n.textContent = v;
    });
    document.querySelectorAll('[data-icon]').forEach(function (n) { n.innerHTML = icon(n.getAttribute('data-icon'), 20); });
    var sb = $('#secBody');
    (C.secret.paragraphs || []).forEach(function (p) {
      var e = document.createElement('p'); e.textContent = p; sb.appendChild(e);
    });
    init();
  });

  /* ---------- state ---------- */
  var views = ['garden', 'bouquet', 'music', 'letter'];
  var veilColor = { garden: '#f6e6c8', bouquet: '#f8efe6', music: '#241c2a', letter: '#120c08' };
  var hooks = {};
  var current = null, timer = null, initialAutoplay = true;

  /* ---------- low motion ---------- */
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var userMotion = null;
  try { userMotion = sessionStorage.getItem('sam.motion'); } catch (e) {}
  function isLow() { return root.classList.contains('lowmotion'); }
  function applyMotion() {
    var low = userMotion ? userMotion === 'calm' : mq.matches;
    root.classList.toggle('lowmotion', low);
    var t = $('#motionToggle');
    t.setAttribute('aria-pressed', String(low));
    t.setAttribute('title', low ? 'Calm motion is on (tap for full motion)' : 'Calm motion mode');
    t.setAttribute('aria-label', low ? 'Calm motion mode: on. Tap to turn off.' : 'Calm motion mode: off. Tap to turn on.');
  }
  function refreshView() {
    if (current === 'garden' || current === 'bouquet') {
      if (hooks[current] && hooks[current].leave) hooks[current].leave();
      if (hooks[current] && hooks[current].enter) hooks[current].enter();
    }
  }

  /* ---------- routing ---------- */
  function viewFromHash() {
    var h = location.hash.replace('#', '');
    return views.indexOf(h) > -1 ? h : 'garden';
  }
  function swap(next) {
    if (current) {
      $('#view-' + current).classList.remove('is-active');
      if (hooks[current] && hooks[current].leave) hooks[current].leave();
      /* A song belongs to its page. Do not let it continue after navigation.
         The gift button preloads the bouquet track before this swap, so retain
         that already-started track as the bouquet opens. */
      if (!Au.track || Au.track.id !== next) Au.pause();
    }
    var el = $('#view-' + next);
    el.classList.add('is-active');
    document.body.setAttribute('data-view', next);
    current = next;
    window.scrollTo(0, 0);
    document.title = C.pageTitles[next];
    dockFor(next);
    if (hooks[next] && hooks[next].enter) hooks[next].enter();
    /* This is intentionally an attempt: browsers can require the visitor's
       first tap before allowing audible autoplay. The dock play button remains
       the reliable control when that policy applies. */
    if (initialAutoplay && next === 'garden') {
      initialAutoplay = false;
      var openingTrack = trackFor('garden');
      if (openingTrack && openingTrack.src) {
        Au.play().catch(function () { renderDock(); });
      }
    }
    var f = $('[data-focus]', el);
    if (f) f.focus({ preventScroll: true });
  }
  function route() {
    var next = viewFromHash();
    if (next === current) return;
    clearTimeout(timer);
    if (current === null || isLow()) { swap(next); return; }
    var veil = $('#veil');
    veil.style.background = veilColor[next];
    veil.classList.add('on');
    timer = setTimeout(function () {
      var target = viewFromHash();
      swap(target);
      requestAnimationFrame(function () { veil.classList.remove('on'); });
    }, 430);
  }

  /* ---------- sound dock (garden + bouquet) ---------- */
  var dock = {};
  var flashTimer;
  function trackFor(view) {
    var cfg = view === 'garden' ? A.garden : view === 'bouquet' ? A.bouquet : view === 'letter' ? A.letter : null;
    if (!cfg) return null;
    var t = { id: view, title: cfg.title, artist: cfg.artist || '', src: cfg.src || '', externalUrl: cfg.externalUrl || '', searchable: cfg.searchable };
    t.url = Au.linkFor(t);
    return t;
  }
  function dockFor(view) {
    if (view !== 'garden' && view !== 'bouquet') {
      dock.el.hidden = true; Au.pause(); Au.stopAmbience(); return;
    }
    var t = trackFor(view);
    if (!Au.track || Au.track.id !== view) Au.setTrack(t);
    dock.track = t;
    /* Nothing to control and nothing to link to: hide the dock rather than show dead controls. */
    dock.el.hidden = !(t.src || t.url);
    if (view !== 'garden') Au.stopAmbience();
    renderDock();
  }
  function renderDock() {
    var t = dock.track; if (!t) return;
    var playing = !Au.el.paused;
    dock.play.innerHTML = icon(playing ? 'pause' : 'play');
    dock.play.setAttribute('aria-label', (playing ? 'Pause ' : 'Play ') + t.title);
    dock.play.setAttribute('aria-disabled', String(!t.src));
    dock.title.textContent = t.title + (t.artist ? ' · ' + t.artist : '');
    if (!t.src) dock.status.textContent = 'Audio isn’t set up yet';
    else dock.status.textContent = playing ? 'Playing' : 'Tap play to listen';
    var muted = Au.isMuted();
    dock.mute.innerHTML = icon(muted ? 'mute' : 'vol');
    dock.mute.setAttribute('aria-pressed', String(muted));
    dock.mute.setAttribute('aria-label', muted ? 'Unmute' : 'Mute');
    dock.mute.setAttribute('aria-disabled', String(!t.src));
    if (t.url) {
      dock.link.hidden = false; dock.link.href = t.url;
      dock.link.textContent = 'Listen on ' + Au.serviceName();
    } else dock.link.hidden = true;
    var amb = current === 'garden' && A.garden && A.garden.ambience && A.garden.ambience.src;
    dock.amb.hidden = !amb;
    if (amb) {
      dock.amb.innerHTML = icon('amb');
      dock.amb.setAttribute('aria-pressed', String(Au.ambOn));
      dock.amb.setAttribute('aria-label', Au.ambOn ? 'Turn ambience off' : 'Turn garden ambience on');
    }
  }
  function flash(msg) {
    dock.status.textContent = msg;
    clearTimeout(flashTimer);
    flashTimer = setTimeout(renderDock, 3200);
  }

  /* ---------- init ---------- */
  function init() {
    dock.el = $('#dock'); dock.play = $('#dockPlay'); dock.title = $('#dockTitle');
    dock.status = $('#dockStatus'); dock.link = $('#dockLink'); dock.mute = $('#dockMute'); dock.amb = $('#dockAmb');

    $('#motionToggle').innerHTML = icon('calm');
    $('#motionToggle').addEventListener('click', function () {
      userMotion = isLow() ? 'full' : 'calm';
      try { sessionStorage.setItem('sam.motion', userMotion); } catch (e) {}
      applyMotion(); refreshView();
    });
    (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(function () { if (!userMotion) { applyMotion(); refreshView(); } });
    applyMotion();

    dock.play.addEventListener('click', function () {
      var t = dock.track;
      if (!t || !t.src) { flash('No audio file is set up. Use the listen link.'); return; }
      Au.toggle().catch(function () { flash('Couldn’t start the audio.'); });
    });
    dock.mute.addEventListener('click', function () {
      if (!dock.track || !dock.track.src) { flash('No audio file is set up yet.'); return; }
      Au.toggleMute(); renderDock();
    });
    dock.amb.addEventListener('click', function () {
      Au.toggleAmbience(A.garden.ambience.src).then(renderDock).catch(function () { flash('Couldn’t start ambience.'); });
    });
    ['play', 'pause', 'ended', 'error'].forEach(function (ev) { Au.el.addEventListener(ev, function () { if (!dock.el.hidden) renderDock(); }); });

    /* "Here's your gift" tap is a user gesture: start the bouquet tune now, but only if one is configured. */
    $('#giftBtn').addEventListener('click', function () {
      var t = trackFor('bouquet');
      if (t && t.src) {
        Au.setTrack(t);
        Au.play().catch(function () {});
      }
    });

    /* Start the Letter soundtrack inside the navigation tap, which lets it
       restart reliably despite browser autoplay restrictions. */
    document.addEventListener('click', function (e) {
      var link = e.target.closest('a[href="#letter"]');
      if (!link) return;
      var t = trackFor('letter');
      if (t && t.src) {
        Au.setTrack(t);
        Au.play().catch(function () {});
      }
    });

    window.addEventListener('hashchange', route);
    route();
  }

  window.SamApp = {
    register: function (name, h) { hooks[name] = h; },
    icon: icon, isLow: isLow, $: $,
    announce: function (msg) { var l = $('#live'); l.textContent = ''; setTimeout(function () { l.textContent = msg; }, 50); }
  };
})();
