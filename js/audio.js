/* audio.js — one shared <audio> element + honest helpers.
   Nothing here autoplays. Playback only starts from a user gesture, and only
   when a real `src` is configured in content/audio-config.js. */
(function () {
  'use strict';
  var A = window.SAMRIDDHI_AUDIO || {};
  var el = new Audio();            // main music channel
  el.preload = 'none';
  var amb = new Audio();           // optional ambience channel
  amb.loop = true; amb.preload = 'none';

  var muted = false;
  try { muted = sessionStorage.getItem('sam.muted') === '1'; } catch (e) {}
  el.muted = muted; amb.muted = muted;

  var SERVICES = {
    spotify: { name: 'Spotify', url: function (q) { return 'https://open.spotify.com/search/' + q; } },
    youtube: { name: 'YouTube Music', url: function (q) { return 'https://music.youtube.com/search?q=' + q; } },
    apple:   { name: 'Apple Music', url: function (q) { return 'https://music.apple.com/search?term=' + q; } }
  };
  var svc = SERVICES[A.listenService] || SERVICES.spotify;

  /* File names supplied with this site contain spaces, brackets and #. Encode
     each local path segment before assigning it to <audio>; otherwise # is
     interpreted as a URL fragment and the browser requests the wrong file. */
  function playableSrc(src) {
    if (!src || /^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(src) || /^data:/i.test(src)) return src;
    return src.split('/').map(encodeURIComponent).join('/');
  }

  var api = {
    el: el,
    track: null,
    ambOn: false,
    serviceName: function () { return svc.name; },

    /* Listen link: exact override > per-track override > automatic search link */
    linkFor: function (t) {
      if (!t) return '';
      if (t.externalUrl) return t.externalUrl;
      if (A.links && A.links[t.id]) return A.links[t.id];
      if (t.searchable === false) return '';
      var q = (t.title + ' ' + (t.artist || '')).trim();
      return svc.url(encodeURIComponent(q));
    },

    setTrack: function (t) {
      try { el.pause(); } catch (e) {}
      api.track = t || null;
      if (t && t.src) {
        el.src = playableSrc(t.src);
      } else if (el.getAttribute('src')) {
        el.removeAttribute('src');
        el.load();
      }
    },
    play: function () { return el.play(); },
    pause: function () { try { el.pause(); } catch (e) {} },
    toggle: function () { return el.paused ? el.play() : (el.pause(), Promise.resolve()); },

    isMuted: function () { return muted; },
    toggleMute: function () {
      muted = !muted; el.muted = muted; amb.muted = muted;
      try { sessionStorage.setItem('sam.muted', muted ? '1' : '0'); } catch (e) {}
      return muted;
    },

    toggleAmbience: function (src) {
      if (!src) return Promise.resolve();
      if (amb.paused) {
        if (amb.getAttribute('src') !== playableSrc(src)) amb.src = playableSrc(src);
        return amb.play().then(function () { api.ambOn = true; });
      }
      amb.pause(); api.ambOn = false; return Promise.resolve();
    },
    stopAmbience: function () { try { amb.pause(); } catch (e) {} api.ambOn = false; },

    /* gentle fade-out then pause (used when leaving for the letter) */
    fadeOut: function (ms) {
      if (el.paused) return;
      var v = el.volume, steps = 10, i = 0;
      var t = setInterval(function () {
        i++; el.volume = Math.max(0, v * (1 - i / steps));
        if (i >= steps) { clearInterval(t); el.pause(); el.volume = v; }
      }, (ms || 800) / steps);
    }
  };
  window.SamAudio = api;
})();
