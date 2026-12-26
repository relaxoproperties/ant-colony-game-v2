'use strict';
/* v200 (Chris, Dec 25): effects delayed — pop not instant on press, cha-ching after $ gone. Causes: head silence (pop 87ms, register 142ms to 5% peak), MP3 encoder delay, preload=none, and currentTime=0 seek before EVERY play (iOS seek latency). Fix: pop/register/eggcrack trimmed to transient as WAV (7/7/4ms to 5% peak, no encoder delay; register sound itself untouched, dead air only), effect element POOLS preloaded+primed at tap, play picks a paused element with NO seek (ended elements auto-restart on play). Seek only if whole pool busy. */
/* v197 (Chris, Dec 25): egg-crack sound when eggs hatch. File supplied by Chris (egg-crack 362042, 2.25s), head silence trimmed 0.5s only -> egg-crack-v197.mp3 1.75s, crack lands ~0.08s in. Plain element fx route, primed tap-to-start, 250ms burst guard, music/field resume on ended. Hooked startHatch + hatchKids fallback (all baskets incl nursery).
   v196 (Chris, Dec 25): v195 dig stall gone, but no music on first
   arrival downstairs. Why: v195 never gesture-unlocked the music
   element before arrival (prime was gated to first underground
   gesture), so iPhone blocked the programmatic arrival play().
   Fix: unlock the music ELEMENT in the first real tap (tap-to-start)
   by playing a tiny silent clip on it — no 4.2MB file load during
   film/dig. iPhone unlock is per-element and survives a later src
   change, so after the queen dig finishes (walk-in, past the
   basement-decode window) the real long file is swapped into that
   same unlocked element and starts loading; first underground
   arrival then plays it (baked 4s fade head) with no gesture.
   Button stop/resume, off-stays-off, upstairs pause unchanged.
   v195 (Chris, Dec 25): v194 crashed during queen mound dig: pause, mound image reset with no door, blink, then downstairs — Safari memory/jank: v194 primed the 8.4MB music file on the queen tap, exactly while basement maps (5625x10000, ~225MB decoded each) decode and dig/field media start. Fix: music file halved (mono 64k, 4.2MB, same 545s/level/joins), music NEVER loads/primes during surface/dig/film (prime on first underground gesture; arrival auto-play + next-tap unlock retry), pause-listener resumes rate-limited 1/sec, dig restart capped at once, fxActive is per-effect so one effect ending cannot resume field/music over another. No event storm found in iOS-policy simulation (20 events). Behaviour unchanged.
   v190 (Chris, Dec 25): v189 playtest — "Seemed worse. No outdoor sound,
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
   listener resumes it when it should be playing.
   v194 (Chris, Dec 25): loop example approved ("That music loop was
   perfect") but in-game pause remained + queen dig sound silent +
   music must not interfere with downstairs effects. Music is now ONE
   long baked file (song-long-v194.mp3, 545s: 4s fade-in head then
   the 18.176s loop repeated inside the file, baked -11dB under the
   effects: music mean -26.4dB/peak -11.4dB vs building mean
   -28.8/peak -1.3, eating -34.2/-2.5, pop -21.8/-1.1, register
   -22.8/-1.5) on one plain element — no fade->loop swap, no seek,
   element restart only after ~9min (replays fade, acceptable).
   Dig: field auto-resume listener (v192) could fight the dig
   element on iPhone single-audible-media policy; field now pauses
   during the dig and resumes after, auto-resume suppressed while
   digging/effects play, effects ending re-syncs field/music so an
   effect never leaves music/field dead.
   v193 (Chris, Dec 25): (1) queen building sound while she digs the
   ant mound after the film (player taps, she digs 10s) — dedicated
   element, same building clip, restarts when it ends (5.57s) so it
   covers the dig, stops when she walks in. Dust-cloud building
   unchanged. (2) Theme music fades in AUTOMATICALLY the first time
   the player gets underground; player stops it with the triangle
   button if annoyed. Fade is BAKED (song-fadein-v193.wav = first
   4s of the seamless loop, 0->full) because iPhone ignores element
   volume and WebAudio is banned (v190). Fade element plays first,
   on 'ended' the looping element takes over at 4.0s loop position —
   no pause, no jump. Auto-start is first underground visit ONLY:
   if the player turns music off, later floor changes never force
   it back on. Stop during fade pauses immediately; pressing play
   again resumes the fade where it left off; upstairs pauses,
   return underground resumes per remembered choice (no re-fade
   once the loop is running). Music/fade/dig elements are primed
   muted in the first tap gesture so the later programmatic
   play() calls (auto fade-in, fade->loop swap, dig restart) are
   allowed on iPhone. */
(function () {
  var SRC = {
    eating: 'assets/sounds/eating-v173.mp3?v=173',
    building: 'assets/sounds/building-v173.mp3?v=173',
    pop: 'assets/sounds/bubble-pop-v200.wav?v=200',
    register: 'assets/sounds/cash-register-v200.wav?v=200',
    eggcrack: 'assets/sounds/egg-crack-v200.wav?v=200'
  };
  var VOL = { eating: 1, building: 1, pop: 0.9, register: 0.9, eggcrack: 1 };
  var els = {}, unlocked = false, priming = {}, pendingFx = {};
  var videoFlags = { bird: false };
  var counts = { eating: 0, building: 0, pop: 0, register: 0, eggcrack: 0 };
  var lastRegisterAt = -1e9, lastEggAt = -1e9; // v191/v197 burst guard timestamps
  var musicOn = false, underground = false, musicBtn = null;
  var fieldOn = true, fieldEl = null, beenUnderground = false, started = false;
  var filmPlaying = false, fieldPrimed = false, introFieldDone = false; // v192 baked-in-film field
  var FIELD_SRC = 'assets/sounds/field-wind-bug-v186.mp3?v=186';
  var MUSIC_SRC = 'assets/sounds/song-long-v195.mp3?v=195'; // v194 one long baked file: 4s fade + loop repeated ~9min, -11dB under effects
  var musicEl = null, musicPrimed = false, musicLoaded = false, SILENCE_SRC = 'data:audio/wav;base64,UklGRmQGAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YUAGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA', // v196 tiny silent clip unlocks element, no file load
     fxActive = false, fxPlaying = {}, digRestarts = 0, lastResume = { field: 0, music: 0 }; // v195 crash hardening
  var musicAutoDone = false; // v193: auto fade-in happens first underground visit only
  var fadeState = 'baked'; // v194 fade is baked into the long music file head
  var digEl = null, digging = false; // v193 queen mound dig
  function field() {
    if (!fieldEl) {
      fieldEl = new Audio(FIELD_SRC);
      fieldEl.loop = true; fieldEl.preload = 'none'; // load at tap, never slow opening
      if (fieldEl.addEventListener) fieldEl.addEventListener('pause', function () {
        // v192: iOS may pause the element when other media plays; if the
        // field should be audible outside right now, resume it.
        if (fieldOn && !underground && started && !filmPlaying && !digging && !fxActive && fieldEl.paused && Date.now() - lastResume.field > 1000) { lastResume.field = Date.now(); playEl(fieldEl); } // v194/v195: never fight dig/effects, max 1 resume/sec (no media ping-pong)
      });
    }
    return fieldEl;
  }
  function music() {
    if (!musicEl) {
      musicEl = new Audio(SILENCE_SRC); // v196 silent until dig done; unlock survives src swap
      musicEl.loop = true; musicEl.preload = 'none'; // v194 long file; primed after film, streams
      if (musicEl.addEventListener) musicEl.addEventListener('pause', function () {
        // v194: if iOS paused music for an effect, resume once no
        // effect/dig is playing; effects ending also re-sync.
        if (musicOn && underground && !fxActive && !digging && musicEl.paused && Date.now() - lastResume.music > 1000) { lastResume.music = Date.now(); playEl(musicEl); } // v195 max 1 resume/sec
      });
    }
    return musicEl;
  }

  function unlockMusic() { // v196: in a real gesture, play silence on the music element (muted) so iPhone allows later programmatic play; 4.2MB file NOT loaded yet
    if (musicPrimed) return; musicPrimed = true;
    var m = music(); if (!m.paused) return;
    m.muted = true;
    var p; try { p = m.play(); } catch (e) { m.muted = false; return; }
    var done = function () { if (!musicLoaded) m.pause(); m.muted = false; syncMusic(); };
    if (p && p.then) p.then(done, done); else done();
  }
  function loadMusic() { // v196: swap real long file into the unlocked element (after dig / on arrival fallback)
    if (musicLoaded) return; musicLoaded = true;
    var m = music(); m.src = MUSIC_SRC; m.preload = 'auto';
    if (m.load) { try { m.load(); } catch (e) {} }
  }
  function digSound() {
    if (!digEl) {
      digEl = new Audio(SRC.building);
      digEl.loop = false; digEl.preload = 'auto'; digEl.volume = VOL.building; // v201 decode ahead like v200 effects
      if (digEl.addEventListener) digEl.addEventListener('ended', function () {
        // v193: building clip is 5.57s, mound dig is 10s — restart
        // once so the sound covers the whole dig.
        if (digging && digRestarts < 1) { digRestarts++; try { digEl.currentTime = 0; } catch (e) {} playEl(digEl); counts.building++; } // v195 restart at most once
      });
    }
    return digEl;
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
    if (musicOn && underground) { loadMusic(); playEl(music()); } // v194 one element baked fade; v196 file swapped into unlocked element
    else if (musicEl && !musicEl.paused) musicEl.pause(); // upstairs/off: silent, choice remembered, position kept
    if (fieldOn && !underground && started && !filmPlaying && !digging) playEl(field()); // v192 baked film; v194 field yields during queen dig
    else if (fieldEl && !fieldEl.paused) fieldEl.pause(); // underground/off: stops, choice remembered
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

  var POOL = { eating: 2, building: 2, pop: 3, register: 3, eggcrack: 2 }; // v200 alternating elements = no seek on play
  function pool(name) {
    if (!els[name]) {
      els[name] = [];
      for (var i = 0; i < (POOL[name] || 1); i++) {
        var a = new Audio(SRC[name]);
        a.preload = 'auto'; // v200 decode ahead, not on first press
        a.volume = VOL[name];
        if (a.addEventListener) a.addEventListener('ended', function () { fxPlaying[name] = els[name].some(function (x) { return !x.paused; }); fxActive = Object.keys(fxPlaying).some(function (k) { return fxPlaying[k]; }); syncMusic(); });
        els[name].push(a);
      }
    }
    return els[name];
  }
  function el(name) { return pool(name)[0]; }
  function playFx(name) { // v200 one-shot, instant: paused pool element, NO seek
    if (priming[name]) { pendingFx[name] = true; return; }
    var list = pool(name), a = null;
    for (var i = 0; i < list.length; i++) if (list[i].paused) { a = list[i]; break; }
    if (!a) { a = list[0]; try { a.currentTime = 0; } catch (e) {} } // whole pool busy: rare seek restart
    fxPlaying[name] = true; fxActive = true;
    a.loop = false; a.muted = false; counts[name]++;
    var p; try { p = a.play(); } catch (e) { p = null; }
    if (p && p.catch) p.catch(function () { fxPlaying[name] = list.some(function (x) { return !x.paused; }); fxActive = Object.keys(fxPlaying).some(function (k) { return fxPlaying[k]; }); syncMusic(); });
  }
  function unlock() {
    started = true; syncMusic(); // field sound from tap-to-start, under film
    unlockMusic(); // v196 silent unlock in any real gesture; file loads after dig
    if (unlocked) return; unlocked = true;
    ['eating', 'building', 'pop', 'register', 'eggcrack'].forEach(function (name) {
      priming[name] = true;
      var left = pool(name).length;
      pool(name).forEach(function (a) { // v200 prime+decode every pool element in the tap
        a.muted = true; a.loop = false;
        var p; try { p = a.play(); } catch (e) { p = null; }
        var done = function () {
          a.pause(); try { a.currentTime = 0; } catch (e) {} // seek now, not on press
          a.muted = false;
          if (--left <= 0) { priming[name] = false; if (pendingFx[name]) { pendingFx[name] = false; playFx(name); } }
        };
        if (p && p.then) p.then(done, done); else done();
      });
    });
    // v193: prime music/fade/dig elements muted in this gesture too,
    // so later programmatic play() (auto fade-in first underground,
    // fade->loop swap, dig restart) is allowed on iPhone. Never
    // prime an element that is already playing.
    [digSound()].forEach(function (a) {
      if (!a.paused) return;
      a.muted = true;
      var p; try { p = a.play(); } catch (e) { a.muted = false; return; }
      var done = function () {
        var shouldPlay = (a === digEl && digging);
        if (!shouldPlay) { a.pause(); try { a.currentTime = 0; } catch (e) {} }
        a.muted = false; syncMusic();
      };
      if (p && p.then) p.then(done, done); else done();
    });
  }
  ['pointerdown', 'touchend', 'keydown'].forEach(function (t) {
    window.addEventListener(t, unlock, { passive: true });
  });

  window.ANT_SOUND = {
    setUnderground: function (on) {
      underground = !!on;
      if (underground) {
        beenUnderground = true;
        if (!musicAutoDone) { // v193/v194: first time in the basement, theme fades in by itself (baked head)
          musicAutoDone = true; musicOn = true;
          var m = music(); try { m.currentTime = 0; } catch (e) {}
        }
      }
      makeButton(); syncMusic();
    },
    queenDig: function () { // v193: queen starts digging the ant mound
      if (filmPlaying || videoFlags.bird) return; // never during the film
      digging = true; digRestarts = 0;
      if (fieldEl && !fieldEl.paused) fieldEl.pause(); // v194 field yields so dig is audible; resumes on dig stop
      var a = digSound(); a.muted = false;
      if (a.currentTime > 0.05) { try { a.currentTime = 0; } catch (e) {} } // v201 no seek on tap (primed at 0; iOS seek = delay)
      counts.building++;
      playEl(a);
    },
    queenDigStop: function () { // v193: dig done, she walks in
      digging = false;
      loadMusic(); // v196 dig done/descending: load real file into unlocked element, past decode window
      if (digEl && !digEl.paused) digEl.pause();
      syncMusic(); // v194 field resumes outside
    },
    tapStart: function () {
      started = true; filmPlaying = true; makeButton(); unlockMusic(); syncMusic(); // v196 unlock music element in tap-to-start gesture (silence only)
      if (!fieldPrimed) { // prime muted in the tap: loads + unlocks for after-film start
        fieldPrimed = true;
        var a = field(); a.muted = true;
        var p; try { p = a.play(); } catch (e) { a.muted = false; return; }
        var done = function () { a.pause(); a.muted = false; syncMusic(); };
        if (p && p.then) p.then(done, done); else done();
      }
    },
    restore: function (o) { // v198 save: choices back, no auto-force
      if (!o) return;
      musicOn = !!o.musicOn; fieldOn = o.fieldOn !== false;
      beenUnderground = !!o.beenUnderground; musicAutoDone = !!o.musicAutoDone;
      makeButton(); syncMusic();
    },
    tapContinue: function () { // v198: Continue tap = sound unlock, no film
      started = true; filmPlaying = false; introFieldDone = true;
      makeButton(); unlockMusic(); loadMusic(); syncMusic();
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
    eggCrack: function () { // v197: eggs hatch; 250ms burst guard
      var now = Date.now();
      if (now - lastEggAt < 250) return;
      lastEggAt = now;
      playFx('eggcrack');
    },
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
        fadeState: fadeState, fadePaused: true, musicAutoDone: musicAutoDone, musicPrimed: musicPrimed, musicLoaded: musicLoaded, fxActive: fxActive,
        digging: digging, digPaused: digEl ? digEl.paused : true,
        buttonShown: musicBtn ? musicBtn.style.display !== 'none' : false,
        paused: Object.keys(els).reduce(function (o, k) { o[k] = els[k].every(function (x) { return x.paused; }); return o; }, {})
      };
    }
  };
})();
