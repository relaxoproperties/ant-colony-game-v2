'use strict';
/* v189 (Chris, Dec 25): outdoor field sound from the very beginning,
   overlaying chirp/rice, faded in gently so the start is not abrupt.
   iPhone ignores HTMLAudio element volume, so the field sound now plays
   as a WebAudio buffer loop through a gain node (same media-session
   hardening as v188 music): 4s fade-in on the first start at tap-to-start,
   1.2s fade on later starts (toggle back on / return outside). Normal
   level unchanged once faded in (file's baked 0.8 gain, gain ends at 1).
   If WebAudio never runs, falls back to the old looping element so the
   field is at least audible. Button rules/remembered choices unchanged.
   v188 (Chris, Dec 24): kid pressed play underground, song did not play.
   v187's WebAudio route can be silent on iPhone even when 'playing':
   WebAudio obeys the ring/silent switch (HTMLAudio/video do not — the
   v186 element loop was audible), and a context left suspended/
   interrupted never sounds. Fixes: audioSession 'playback' (media
   category, ignores silent switch), resume from suspended AND
   interrupted, silent-buffer prime inside the tap gesture, start the
   loop only once the context is actually running, and fall back to
   the looping audio element (same WAV) if it never runs.
   v187 (Chris, Dec 23): theme loop pause fixed — loop starts ON the
   downbeat (v185 started in the clip's 0.17s quiet intro, replayed as a
   pause every repeat), WAV (no encoder padding), played as a WebAudio
   buffer loop (sample-accurate join, no HTMLAudio loop gap on iPhone).
   v186 (Chris, Dec 22): outdoor field sound (wind + rare bug, v3 example,
   1s crossfade loop, baked 0.8 gain) loops anytime OUTSIDE, starting at
   tap-to-start under the film chirp/rice. Same triangle button top-left:
   outside it toggles field sound, underground it toggles music. Button
   NOT seen outside until player has been underground at least once
   (never during beginning video), so field cannot be muted before then.
   Upstairs music stops; underground field stops. Music choice remembered
   (v185 seamless loop); field choice remembered too.
   Remaining sounds, his assignments only:
   2 bird chirping = opening bird-at-feeder video, baked in, once at
                     1.667s, then rice pour twice, then silent
   7 eating        = leaves from the fridge collect
   10 building     = queen building dust cloud (never at opening)
   17 bubble pop   = bubble the player presses + each water piece.
                     No food pops (Chris corrected that).
   Tap-to-start is the sound permission; effects are primed MUTED inside
   the first gesture (v177: iPhone ignores audio volume, so a volume=0
   prime played audibly on the opening tap). */
(function () {
  var SRC = {
    eating: 'assets/sounds/eating-v173.mp3?v=173',
    building: 'assets/sounds/building-v173.mp3?v=173',
    pop: 'assets/sounds/bubble-pop-v173.mp3?v=173'
  };
  var VOL = { eating: 1, building: 1, pop: 0.9 };
  var els = {}, unlocked = false, priming = {}, pendingFx = {};
  var videoFlags = { bird: false };
  var counts = { eating: 0, building: 0, pop: 0 };
  var musicOn = false, underground = false, musicBtn = null;
  var fieldOn = true, fieldEl = null, beenUnderground = false, started = false;
  // v189 field fade: WebAudio buffer loop + gain (element volume is
  // ignored on iPhone, so an element fade would not fade there).
  var FIELD_SRC = 'assets/sounds/field-wind-bug-v186.mp3?v=186';
  var FIELD_FADE_FIRST = 4, FIELD_FADE_LATER = 1.2; // seconds
  var fieldBuf = null, fieldGain = null, fieldNode = null, fieldLoading = false;
  var fieldPlaying = false, fieldOffset = 0, fieldStartedAt = 0;
  var fieldMode = null, fieldEverStarted = false, fieldFadeUsed = 0;
  // v187 seamless music: WebAudio buffer loop of the beat-aligned WAV.
  var MUSIC_SRC = 'assets/sounds/song-loop-v187.wav?v=187';
  var musicCtx = null, musicBuf = null, musicSrcNode = null, musicLoading = false;
  var musicPlaying = false, musicOffset = 0, musicStartedAt = 0, musicFallback = null;
  var musicMode = null, musicPrimed = false, musicPrimingEl = false; // 'webaudio' | 'element' once decided
  function setPlaybackSession() { // v188: media category — silent switch must not mute the song
    try {
      if (typeof navigator !== 'undefined' && navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch (e) {}
  }
  function ensureCtx() {
    setPlaybackSession();
    if (!musicCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) { try { musicCtx = new AC(); } catch (e) { musicCtx = null; } }
    }
    if (musicCtx && musicCtx.state !== 'running' && musicCtx.state !== 'closed') {
      try { var rp = musicCtx.resume(); if (rp && rp.catch) rp.catch(function () {}); } catch (e) {}
    }
    return musicCtx;
  }
  function primeCtx() { // v188: classic iOS unlock — play one silent frame inside the gesture
    if (!musicCtx || musicPrimed || typeof musicCtx.createBuffer !== 'function') return;
    try {
      var b = musicCtx.createBuffer(1, 1, musicCtx.sampleRate || 44100);
      var s = musicCtx.createBufferSource(); s.buffer = b;
      s.connect(musicCtx.destination); s.start(0);
      musicPrimed = true;
    } catch (e) {}
  }
  function loadMusic() {
    if (musicBuf || musicLoading || musicMode === 'element') return;
    if (!ensureCtx() || typeof fetch !== 'function') { useFallback(); return; }
    musicLoading = true;
    fetch(MUSIC_SRC).then(function (r) { return r.arrayBuffer(); }).then(function (ab) {
      return new Promise(function (res, rej) {
        var p = musicCtx.decodeAudioData(ab, res, rej);
        if (p && p.then) p.then(res, rej);
      });
    }).then(function (buf) {
      musicBuf = buf; musicLoading = false; syncMusic();
    }).catch(function () { musicLoading = false; useFallback(); syncMusic(); });
  }
  function useFallback() { // plain looping element, same WAV (audible route pre-v187)
    musicMode = 'element';
    if (!musicFallback) { musicFallback = new Audio(MUSIC_SRC); musicFallback.loop = true; musicFallback.preload = 'auto'; }
  }
  function primeFallbackGesture() { // v188: unlock element route inside the tap, in case it is needed later
    if (musicFallback) return;
    musicFallback = new Audio(MUSIC_SRC); musicFallback.loop = true; musicFallback.preload = 'auto';
    musicFallback.muted = true; musicPrimingEl = true;
    var done = function () {
      try { musicFallback.pause(); } catch (e) {}
      musicFallback.muted = false; musicPrimingEl = false;
      if (musicMode === 'element' && musicOn && underground) playFallback();
    };
    var p; try { p = musicFallback.play(); } catch (e) { musicFallback.muted = false; musicPrimingEl = false; return; }
    if (p && p.then) p.then(done, function () { musicFallback.muted = false; musicPrimingEl = false; }); else done();
  }
  function playFallback() {
    useFallback();
    if (musicPrimingEl) return; // prime completion replays it unmuted
    musicFallback.muted = false;
    var p; try { p = musicFallback.play(); } catch (e) {} if (p && p.catch) p.catch(function () {});
  }
  function startNode() {
    if (musicPlaying || !musicBuf || !musicCtx) return;
    var src = musicCtx.createBufferSource();
    src.buffer = musicBuf; src.loop = true; // sample-accurate loop join
    src.connect(musicCtx.destination);
    musicStartedAt = musicCtx.currentTime;
    src.start(0, musicOffset % musicBuf.duration);
    musicSrcNode = src; musicPlaying = true; musicMode = 'webaudio';
    if (musicFallback && !musicFallback.paused) musicFallback.pause();
  }
  function startMusic() {
    if (musicPlaying) return;
    if (musicMode === 'element') { playFallback(); return; }
    if (musicBuf && ensureCtx()) {
      if (musicCtx.state === 'running') { startNode(); return; }
      // v188: context not running yet — wait for resume, else element fallback.
      var settled = false;
      var giveUp = function () {
        if (settled) return; settled = true;
        if (musicOn && underground && !musicPlaying) playFallback();
      };
      try {
        var rp = musicCtx.resume();
        if (rp && rp.then) rp.then(function () {
          if (settled) return;
          if (musicCtx.state === 'running') { settled = true; if (musicOn && underground) startNode(); }
          else giveUp();
        }, giveUp); else giveUp();
      } catch (e) { giveUp(); }
      if (typeof setTimeout === 'function') setTimeout(giveUp, 600); // never leave silence
    } else if (musicFallback) {
      playFallback();
    } else loadMusic(); // starts from loadMusic's syncMusic when decoded
  }
  function stopMusic() {
    if (musicSrcNode) {
      if (musicBuf) musicOffset = (musicOffset + (musicCtx.currentTime - musicStartedAt)) % musicBuf.duration;
      try { musicSrcNode.stop(); } catch (e) {}
      try { musicSrcNode.disconnect(); } catch (e) {}
      musicSrcNode = null; musicPlaying = false;
    }
    if (musicFallback) musicFallback.pause();
  }
  function musicIsPaused() {
    if (musicPlaying) return false;
    if (musicFallback) return musicFallback.paused;
    return true;
  }
  function field() { // element fallback only (WebAudio never runs)
    if (!fieldEl) {
      fieldEl = new Audio(FIELD_SRC);
      fieldEl.loop = true; fieldEl.preload = 'none'; // load at tap, never slow opening
    }
    return fieldEl;
  }
  function fieldShouldPlay() { return fieldOn && !underground && started; }
  function loadField() {
    if (fieldBuf || fieldLoading || fieldMode === 'element') return;
    if (!ensureCtx() || typeof fetch !== 'function') { fieldMode = 'element'; syncMusic(); return; }
    fieldLoading = true; // fetched at tap-to-start, never slows the opening load
    fetch(FIELD_SRC).then(function (r) { return r.arrayBuffer(); }).then(function (ab) {
      return new Promise(function (res, rej) {
        var p = musicCtx.decodeAudioData(ab, res, rej);
        if (p && p.then) p.then(res, rej);
      });
    }).then(function (buf) {
      fieldBuf = buf; fieldLoading = false; syncMusic();
    }).catch(function () { fieldLoading = false; fieldMode = 'element'; syncMusic(); });
  }
  function startFieldNode() {
    if (fieldPlaying || !fieldBuf || !musicCtx) return;
    if (!fieldGain) {
      fieldGain = musicCtx.createGain();
      fieldGain.connect(musicCtx.destination);
    }
    var fade = fieldEverStarted ? FIELD_FADE_LATER : FIELD_FADE_FIRST;
    var t = musicCtx.currentTime;
    try {
      fieldGain.gain.cancelScheduledValues(t);
      fieldGain.gain.setValueAtTime(0, t); // from silence…
      fieldGain.gain.linearRampToValueAtTime(1, t + fade); // …to normal level
    } catch (e) { try { fieldGain.gain.value = 1; } catch (e2) {} }
    var src = musicCtx.createBufferSource();
    src.buffer = fieldBuf; src.loop = true; // crossfaded file, clean join
    src.connect(fieldGain);
    fieldStartedAt = t;
    src.start(0, fieldOffset % fieldBuf.duration);
    fieldNode = src; fieldPlaying = true; fieldMode = 'webaudio';
    fieldEverStarted = true; fieldFadeUsed = fade;
    if (fieldEl && !fieldEl.paused) fieldEl.pause();
  }
  function startField() {
    if (fieldPlaying) return;
    if (fieldMode === 'element') {
      var f = field();
      if (f.paused) { var q; try { q = f.play(); } catch (e) {} if (q && q.catch) q.catch(function () {}); }
      fieldEverStarted = true;
      return;
    }
    if (fieldBuf && ensureCtx()) {
      if (musicCtx.state === 'running') { startFieldNode(); return; }
      // Same hardening as v188 music: wait for resume, else element fallback.
      var settled = false;
      var giveUp = function () {
        if (settled) return; settled = true;
        if (fieldShouldPlay() && !fieldPlaying) { fieldMode = 'element'; startField(); }
      };
      try {
        var rp = musicCtx.resume();
        if (rp && rp.then) rp.then(function () {
          if (settled) return;
          if (musicCtx.state === 'running') { settled = true; if (fieldShouldPlay()) startFieldNode(); }
          else giveUp();
        }, giveUp); else giveUp();
      } catch (e) { giveUp(); }
      if (typeof setTimeout === 'function') setTimeout(giveUp, 600);
    } else loadField(); // starts from loadField's syncMusic once decoded
  }
  function stopField() {
    if (fieldNode) {
      if (fieldBuf) fieldOffset = (fieldOffset + (musicCtx.currentTime - fieldStartedAt)) % fieldBuf.duration;
      try { fieldNode.stop(); } catch (e) {}
      try { fieldNode.disconnect(); } catch (e) {}
      fieldNode = null; fieldPlaying = false;
    }
    if (fieldEl) fieldEl.pause(); // underground/off: stops, choice remembered
  }
  function fieldIsPaused() {
    if (fieldPlaying) return false;
    if (fieldEl) return fieldEl.paused;
    return true;
  }
  function syncMusic() {
    if (musicBtn) {
      var show = underground || beenUnderground;
      musicBtn.style.display = show ? 'block' : 'none';
      var on = underground ? musicOn : fieldOn;
      musicBtn.textContent = on ? '\u275a\u275a' : '\u25b6';
      musicBtn.setAttribute('aria-label', underground ? (musicOn ? 'Stop music' : 'Play music') : (fieldOn ? 'Mute outdoor sound' : 'Play outdoor sound'));
    }
    if (underground) loadMusic(); // decode ahead underground, never at opening
    if (musicOn && underground) startMusic();
    else stopMusic(); // upstairs: silent, choice remembered
    if (fieldShouldPlay()) startField(); // v189: from tap-to-start, faded in
    else stopField(); // underground: field stops, choice remembered
  }
  function makeButton() {
    if (musicBtn) return;
    musicBtn = document.createElement('button');
    musicBtn.id = 'musicBtn'; musicBtn.type = 'button';
    musicBtn.style.cssText = 'position:absolute;top:calc(10px + env(safe-area-inset-top,0px));left:calc(10px + env(safe-area-inset-left,0px));z-index:6;width:52px;height:52px;border:0;border-radius:12px;background:rgba(20,12,8,.62);color:#f3e6c8;font-size:24px;line-height:1;cursor:pointer;display:none;touch-action:manipulation;-webkit-user-select:none;user-select:none';
    musicBtn.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      ensureCtx(); primeCtx(); // inside the tap gesture, so iPhone allows playback
      if (underground && !musicOn && !musicBuf) primeFallbackGesture();
      if (underground) musicOn = !musicOn;
      else if (beenUnderground) fieldOn = !fieldOn;
      else return;
      syncMusic();
    });
    (document.querySelector('#game') || document.body).appendChild(musicBtn);
    syncMusic();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', makeButton); else makeButton();

  function el(name) {
    if (!els[name]) {
      var a = new Audio(SRC[name]);
      a.preload = 'none';
      a.volume = VOL[name];
      els[name] = a;
    }
    return els[name];
  }
  function tryPlay(name) {
    var a = el(name);
    counts[name]++;
    var p;
    try { p = a.play(); } catch (e) { return Promise.reject(e); }
    return p && p.catch ? p : Promise.resolve();
  }
  function playFx(name) { // one-shot, never loops; restart if already playing
    if (priming[name]) { pendingFx[name] = true; return; } // play after prime
    var a = el(name);
    a.loop = false; a.muted = false;
    try { a.currentTime = 0; } catch (e) {}
    tryPlay(name).catch(function () {});
  }
  function unlock() {
    ensureCtx(); primeCtx(); // tap-to-start gesture unlocks WebAudio for the music loop
    started = true; syncMusic(); // field sound from tap-to-start, under film
    if (unlocked) return; unlocked = true;
    ['eating', 'building', 'pop'].forEach(function (name) {
      var a = el(name);
      priming[name] = true;
      a.muted = true; a.loop = false;
      var p; try { p = a.play(); } catch (e) { priming[name] = false; a.muted = false; return; }
      var done = function () {
        a.pause(); try { a.currentTime = 0; } catch (e) {}
        a.muted = false; priming[name] = false;
        if (pendingFx[name]) { pendingFx[name] = false; playFx(name); }
      };
      if (p && p.then) p.then(done, done); else done();
    });
  }
  ['pointerdown', 'touchend', 'keydown'].forEach(function (t) {
    window.addEventListener(t, unlock, { passive: true });
  });

  window.ANT_SOUND = {
    setUnderground: function (on) { underground = !!on; if (underground) beenUnderground = true; makeButton(); syncMusic(); },
    tapStart: function () { ensureCtx(); primeCtx(); started = true; makeButton(); syncMusic(); },
    setVideo: function (name, on) {
      if (name in videoFlags) videoFlags[name] = !!on;
    },
    eating: function () { playFx('eating'); },
    building: function () { if (!videoFlags.bird) playFx('building'); }, // dust cloud only, never at opening
    pop: function () { playFx('pop'); },
    get state() {
      return {
        video: { bird: videoFlags.bird },
        counts: counts, unlocked: unlocked, musicOn: musicOn, underground: underground,
        musicPaused: musicIsPaused(), musicLoop: musicMode || 'webaudio-buffer',
        musicCtxState: musicCtx ? musicCtx.state : null,
        fieldOn: fieldOn, beenUnderground: beenUnderground, started: started,
        fieldPaused: fieldIsPaused(), fieldMode: fieldMode, fieldFade: fieldFadeUsed,
        buttonShown: musicBtn ? musicBtn.style.display !== 'none' : false,
        paused: Object.keys(els).reduce(function (o, k) { o[k] = els[k].paused; return o; }, {})
      };
    }
  };
})();
