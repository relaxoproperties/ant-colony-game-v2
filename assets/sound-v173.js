'use strict';
/* v187 (Chris, Dec 23): theme loop pause fixed — loop starts ON the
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
  // v187 seamless music: WebAudio buffer loop of the beat-aligned WAV.
  var MUSIC_SRC = 'assets/sounds/song-loop-v187.wav?v=187';
  var musicCtx = null, musicBuf = null, musicSrcNode = null, musicLoading = false;
  var musicPlaying = false, musicOffset = 0, musicStartedAt = 0, musicFallback = null;
  function ensureCtx() {
    if (!musicCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) { try { musicCtx = new AC(); } catch (e) { musicCtx = null; } }
    }
    if (musicCtx && musicCtx.state === 'suspended') { try { musicCtx.resume(); } catch (e) {} }
    return musicCtx;
  }
  function loadMusic() {
    if (musicBuf || musicLoading || musicFallback) return;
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
  function useFallback() { // no WebAudio: plain looping element, same WAV
    if (!musicFallback) { musicFallback = new Audio(MUSIC_SRC); musicFallback.loop = true; musicFallback.preload = 'auto'; }
  }
  function startMusic() {
    if (musicPlaying) return;
    if (musicBuf && ensureCtx()) {
      var src = musicCtx.createBufferSource();
      src.buffer = musicBuf; src.loop = true; // sample-accurate loop join
      src.connect(musicCtx.destination);
      musicStartedAt = musicCtx.currentTime;
      src.start(0, musicOffset % musicBuf.duration);
      musicSrcNode = src; musicPlaying = true;
    } else if (musicFallback) {
      var p; try { p = musicFallback.play(); } catch (e) {} if (p && p.catch) p.catch(function () {});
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
  function field() {
    if (!fieldEl) {
      fieldEl = new Audio('assets/sounds/field-wind-bug-v186.mp3?v=186');
      fieldEl.loop = true; fieldEl.preload = 'none'; // load at tap, never slow opening
    }
    return fieldEl;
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
    var f = field();
    if (fieldOn && !underground && started) { var q; try { q = f.play(); } catch (e) {} if (q && q.catch) q.catch(function () {}); }
    else f.pause(); // underground: field stops, choice remembered
  }
  function makeButton() {
    if (musicBtn) return;
    musicBtn = document.createElement('button');
    musicBtn.id = 'musicBtn'; musicBtn.type = 'button';
    musicBtn.style.cssText = 'position:absolute;top:calc(10px + env(safe-area-inset-top,0px));left:calc(10px + env(safe-area-inset-left,0px));z-index:6;width:52px;height:52px;border:0;border-radius:12px;background:rgba(20,12,8,.62);color:#f3e6c8;font-size:24px;line-height:1;cursor:pointer;display:none;touch-action:manipulation;-webkit-user-select:none;user-select:none';
    musicBtn.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      ensureCtx(); // inside the tap gesture, so iPhone allows playback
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
    ensureCtx(); // tap-to-start gesture unlocks WebAudio for the music loop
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
    tapStart: function () { started = true; makeButton(); syncMusic(); },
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
        musicPaused: musicIsPaused(), musicLoop: 'webaudio-buffer',
        fieldOn: fieldOn, beenUnderground: beenUnderground, started: started,
        fieldPaused: fieldEl ? fieldEl.paused : true,
        buttonShown: musicBtn ? musicBtn.style.display !== 'none' : false,
        paused: Object.keys(els).reduce(function (o, k) { o[k] = els[k].paused; return o; }, {})
      };
    }
  };
})();
