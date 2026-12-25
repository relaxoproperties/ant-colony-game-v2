'use strict';
/* v190 (Chris, Dec 25): v189 playtest — "Seemed worse. No outdoor sound,
   and underground no sound, play button not responding, queen digging
   sound missing." Pattern across versions: v186 plain HTMLAudio elements
   were AUDIBLE on his iPhone (field, music with loop pause, building).
   v187 moved music to a WebAudio buffer loop -> kid pressed play, silence.
   v188 hardened WebAudio (audioSession/resume/prime/fallback) -> still
   unconfirmed. v189 moved the field sound to WebAudio gain too and ran
   shared AudioContext creation + fetch/decode inside tap-to-start, the
   unlock gesture and the button handler -> everything silent, button
   dead-feeling, building effect gone. Conclusion: the WebAudio route is
   the problem on his iPhone. v190 removes WebAudio ENTIRELY and restores
   the v186 element routes for field, music and effects:
   - Field: plain looping element, starts inside the tap-to-start gesture
     under the film chirp/rice, stops underground, choice remembered.
     The v189 fade-in is DROPPED: iPhone ignores element volume, a baked
     fade would dip every 19s loop, and the only other fade route was
     the WebAudio gain that just silenced the game. Audible beats faded.
   - Music: plain looping element playing the v187 seamless-loop FILE
     (starts on the downbeat, no pause — the file was fine, the WebAudio
     playback route was not), underground only, choice remembered.
     Element looping of a WAV has no encoder padding, so no added gap.
   - Effects: eating/building/pop elements, primed MUTED inside the
     first gesture exactly as v177/v186 (iPhone ignores volume).
   Button rules unchanged: outside toggles field, underground toggles
   music, button not seen outside until first underground visit (never
   during the beginning video). Tap-to-start/loading untouched.
   Chris's assignments only:
   2 bird chirping = opening bird video, baked in, once at 1.667s,
                     then rice pour twice, then silent
   7 eating        = leaves from the fridge collect
   10 building     = queen building dust cloud (never at opening)
   17 bubble pop   = bubble the player presses + each water piece.
                     No food pops (Chris corrected that).
   v191 (Chris, Dec 25): cash register cha-ching any time the green $
   appears. Sound file supplied by Chris himself (freesound_community
   cha-ching, 3.5s) copied byte-identical to
   assets/sounds/cash-register-v191.mp3, plain element route like
   every other effect (NO WebAudio — v190 lesson). Hooked at both
   floatCoin() definitions (base-layer.js + cp6 bank). Burst guard:
   retriggers within 250ms of the last start are ignored so a scout/
   bank burst gets one clear cha-ching instead of a stacked mess;
   events further apart each play.
   v192 (Chris, Dec 25): "Did you have this playing when the video
   started, because I did not hear it" — field sound during the bird
   film. Code DID call field play() inside tap-to-start, before
   startVideo(), and the file is not quiet (mean -22.8dB vs rice
   -34.8dB), so on iPhone the film starting (single audible-media
   policy) paused the field element, and nothing restarted it after
   the film (videoEnd never called syncMusic). Fix, plain elements
   only: field sound is now BAKED INTO the film audio
   (bird-intro-v192.mp4, picture stream exact copy, chirp/rice
   unchanged, field looped under with the 4s fade-in Chris asked
   for Dec 25), the field ELEMENT stays paused during the film, is
   primed muted inside the tap gesture (loads + unlocks), and
   starts when the film ends at loop position 6.17s (25.17s film
   mod 19s loop) so it continues where the baked track left off.
   If iOS pauses the field element while outside anyway, a pause
   listener resumes it when it should be playing. */
(function () {
  var SRC = {
    eating: 'assets/sounds/eating-v173.mp3?v=173',
    building: 'assets/sounds/building-v173.mp3?v=173',
    pop: 'assets/sounds/bubble-pop-v173.mp3?v=173',
    register: 'assets/sounds/cash-register-v191.mp3?v=191'
  };
  var VOL = { eating: 1, building: 1, pop: 0.9, register: 0.9 };
  var els = {}, unlocked = false, priming = {}, pendingFx = {};
  var videoFlags = { bird: false };
  var counts = { eating: 0, building: 0, pop: 0, register: 0 };
  var lastRegisterAt = -1e9; // v191 burst guard timestamp
  var musicOn = false, underground = false, musicBtn = null;
  var fieldOn = true, fieldEl = null, beenUnderground = false, started = false;
  var filmPlaying = false, fieldPrimed = false, introFieldDone = false; // v192 baked-in-film field
  var FIELD_SRC = 'assets/sounds/field-wind-bug-v186.mp3?v=186';
  var MUSIC_SRC = 'assets/sounds/song-loop-v187.wav?v=187'; // v187 downbeat loop file, element route
  var musicEl = null;
  function field() {
    if (!fieldEl) {
      fieldEl = new Audio(FIELD_SRC);
      fieldEl.loop = true; fieldEl.preload = 'none'; // load at tap, never slow opening
      if (fieldEl.addEventListener) fieldEl.addEventListener('pause', function () {
        // v192: iOS may pause the element when other media plays; if the
        // field should be audible outside right now, resume it.
        if (fieldOn && !underground && started && !filmPlaying && fieldEl.paused) playEl(fieldEl);
      });
    }
    return fieldEl;
  }
  function music() {
    if (!musicEl) {
      musicEl = new Audio(MUSIC_SRC);
      musicEl.loop = true; musicEl.preload = 'none'; // load on first underground press/visit
    }
    return musicEl;
  }
  function playEl(a) {
    if (!a.paused) return;
    var p; try { p = a.play(); } catch (e) { return; }
    if (p && p.catch) p.catch(function () {});
  }
  function syncMusic() {
    if (musicBtn) {
      var show = underground || beenUnderground;
      musicBtn.style.display = show ? 'block' : 'none';
      var on = underground ? musicOn : fieldOn;
      musicBtn.textContent = on ? '\u275a\u275a' : '\u25b6';
      musicBtn.setAttribute('aria-label', underground ? (musicOn ? 'Stop music' : 'Play music') : (fieldOn ? 'Mute outdoor sound' : 'Play outdoor sound'));
    }
    if (musicOn && underground) playEl(music()); // press/return underground: song on
    else if (musicEl) musicEl.pause(); // upstairs/off: silent, choice remembered, position kept
    if (fieldOn && !underground && started && !filmPlaying) playEl(field()); // v192: during film the baked track plays; element after
    else if (fieldEl) fieldEl.pause(); // underground/off: stops, choice remembered
  }
  function makeButton() {
    if (musicBtn) return;
    musicBtn = document.createElement('button');
    musicBtn.id = 'musicBtn'; musicBtn.type = 'button';
    musicBtn.style.cssText = 'position:absolute;top:calc(10px + env(safe-area-inset-top,0px));left:calc(10px + env(safe-area-inset-left,0px));z-index:6;width:52px;height:52px;border:0;border-radius:12px;background:rgba(20,12,8,.62);color:#f3e6c8;font-size:24px;line-height:1;cursor:pointer;display:none;touch-action:manipulation;-webkit-user-select:none;user-select:none';
    musicBtn.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      if (underground) musicOn = !musicOn;
      else if (beenUnderground) fieldOn = !fieldOn;
      else return;
      syncMusic(); // play() runs inside this tap gesture, so iPhone allows it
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
    started = true; syncMusic(); // field sound from tap-to-start, under film
    if (unlocked) return; unlocked = true;
    ['eating', 'building', 'pop', 'register'].forEach(function (name) {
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
    tapStart: function () {
      started = true; filmPlaying = true; makeButton(); syncMusic();
      if (!fieldPrimed) { // prime muted in the tap: loads + unlocks for after-film start
        fieldPrimed = true;
        var a = field(); a.muted = true;
        var p; try { p = a.play(); } catch (e) { a.muted = false; return; }
        var done = function () { a.pause(); a.muted = false; syncMusic(); };
        if (p && p.then) p.then(done, done); else done();
      }
    },
    setVideo: function (name, on) {
      if (name in videoFlags) videoFlags[name] = !!on;
      if (name === 'bird') {
        filmPlaying = !!on;
        if (!on && started && !introFieldDone) {
          introFieldDone = true;
          var a = field();
          try { a.currentTime = 6.17; } catch (e) {} // continue loop where baked film track ended
        }
        syncMusic(); // v192: film end starts field element outside; film start pauses it
      }
    },
    eating: function () { playFx('eating'); },
    building: function () { if (!videoFlags.bird) playFx('building'); }, // dust cloud only, never at opening
    pop: function () { playFx('pop'); },
    register: function () { // v191: green $ appeared; 250ms burst guard
      var now = Date.now();
      if (now - lastRegisterAt < 250) return; // burst: one clear cha-ching
      lastRegisterAt = now;
      playFx('register');
    },
    get state() {
      return {
        video: { bird: videoFlags.bird },
        counts: counts, unlocked: unlocked, musicOn: musicOn, underground: underground,
        musicPaused: musicEl ? musicEl.paused : true, musicLoop: 'element',
        fieldOn: fieldOn, beenUnderground: beenUnderground, started: started, filmPlaying: filmPlaying,
        fieldPaused: fieldEl ? fieldEl.paused : true, fieldMode: 'element',
        buttonShown: musicBtn ? musicBtn.style.display !== 'none' : false,
        paused: Object.keys(els).reduce(function (o, k) { o[k] = els[k].paused; return o; }, {})
      };
    }
  };
})();
