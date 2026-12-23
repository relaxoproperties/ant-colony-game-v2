'use strict';
/* v182 (Chris, Dec 22, experiment): theme song starts at the tap-to-start
   tap at 50% of its normal volume during the bird film (bird/rice baked
   sounds still play over it); when the film ends and the play button
   appears, volume fades GRADUALLY up to normal (4s ramp, no hard jump);
   player can then stop it with the button. iPhone ignores
   HTMLAudioElement.volume, so the song runs through a WebAudio GainNode
   (created inside the tap gesture); element volume is only a fallback.
   Squirrel scene still pauses the song as before.
   v177 (Chris, Dec 22): bird chirp baked in plays ONCE then silent;
   building sound must not play at opening. Root cause: unlock primed the
   effects at volume=0, but iPhone ignores audio volume, so they played
   audibly on the tap-to-start tap. Prime muted=true instead.
   v175 (Chris, Dec 22): bird chirp baked into bird film audio, no tap for it.
   v174 (Chris, Dec 22): song button hidden until opening bird video ends.
   v173 (Chris, Dec 22): his emailed sound clips, only the ones he assigned.
   2 bird chirping = opening bird-at-feeder video (once, then silent)
   7 eating        = leaves from the fridge collect
   10 building     = queen building dust cloud
   14 song         = play/arrow button upper left INSIDE the game; press =
                     song loops while playing, press again = stop; paused
                     during video clips (bird opening, squirrel), resumes
                     after if it was on
   17 bubble pop   = bubble the player presses + each water piece
                     (pop pop pop). No food pops (Chris corrected that).
   iPhone autoplay: unmuted audio may need a first tap. The bird chirp is
   attempted as soon as the film plays; if iOS refuses, the first tap
   anywhere starts it (while the bird is still on screen). Nothing here
   blocks startup: every play() failure is swallowed. */
(function () {
  var SRC = {
    eating: 'assets/sounds/eating-v173.mp3?v=173',
    building: 'assets/sounds/building-v173.mp3?v=173',
    song: 'assets/sounds/song-v173.mp3?v=173',
    pop: 'assets/sounds/bubble-pop-v173.mp3?v=173'
  };
  var VOL = { eating: 1, building: 1, song: 0.7, pop: 0.9 };
  var els = {}, unlocked = false, priming = {}, pendingFx = {};
  var songOn = false, videoFlags = { bird: false, squirrel: false };
  // v182 theme experiment state.
  var introTheme = false;          // song auto-started at tap-to-start
  var songLevel = 1;               // fraction of normal song volume
  var fadeTimer = null;
  var audioCtx = null, songGain = null;
  var FADE_MS = 4000;
  var counts = { eating: 0, building: 0, song: 0, pop: 0 };

  function el(name) {
    if (!els[name]) {
      var a = new Audio(SRC[name]);
      a.preload = 'none';
      a.volume = VOL[name];
      if (name === 'song') a.loop = true;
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
  // v182: apply songLevel (fraction of normal). GainNode does the real
  // work on iPhone; element volume kept in sync as a fallback.
  function applySongLevel() {
    var a = el('song');
    try { a.volume = VOL.song * songLevel; } catch (e) {}
    if (songGain) {
      try { songGain.gain.value = songLevel; } catch (e) {}
      try { a.volume = VOL.song; } catch (e) {} // gain carries the level
    }
  }
  function ensureGain() {
    if (songGain) { if (audioCtx && audioCtx.resume) audioCtx.resume().catch(function () {}); return; }
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      var src = audioCtx.createMediaElementSource(el('song'));
      songGain = audioCtx.createGain();
      songGain.gain.value = songLevel;
      src.connect(songGain); songGain.connect(audioCtx.destination);
      if (audioCtx.resume) audioCtx.resume().catch(function () {});
      applySongLevel();
    } catch (e) { songGain = null; }
  }
  function stopFade() { if (fadeTimer) { clearInterval(fadeTimer); fadeTimer = null; } }
  // Gradual ramp to normal volume (Chris: not hard). Linear steps.
  function fadeSongToFull() {
    stopFade();
    if (songLevel >= 1) { songLevel = 1; applySongLevel(); return; }
    var from = songLevel, t0 = Date.now();
    fadeTimer = setInterval(function () {
      var u = Math.min(1, (Date.now() - t0) / FADE_MS);
      songLevel = from + (1 - from) * u;
      applySongLevel();
      if (u >= 1) stopFade();
    }, 50);
  }
  function videoActive() { return videoFlags.bird || videoFlags.squirrel; }
  function syncSong() {
    var a = el('song');
    // v182: intro theme plays through the bird film at half volume;
    // squirrel scene still pauses it.
    var blocked = videoFlags.squirrel || (videoFlags.bird && !introTheme);
    if (songOn && !blocked) {
      if (a.paused) tryPlay('song').catch(function () {});
    } else if (!a.paused) a.pause();
    if (btn) {
      btn.textContent = songOn ? '❚❚' : '▶';
      btn.setAttribute('aria-label', songOn ? 'Stop song' : 'Play song');
      btn.setAttribute('aria-pressed', songOn ? 'true' : 'false');
    }
  }
  // First user gesture unlocks the effect elements for later timer/auto
  // triggers. Prime MUTED (v177): iPhone ignores volume, so the old
  // volume=0 prime played eating/building/pop audibly on the opening tap.
  function unlock() {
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
    if (songOn) syncSong();
  }
  ['pointerdown', 'touchend', 'keydown'].forEach(function (t) {
    window.addEventListener(t, unlock, { passive: true });
  });

  // Play/arrow button, upper left inside the game (Chris, Dec 22).
  var btn = null, btnShown = false;
  function showButton() { btnShown = true; if (btn) btn.style.display = ''; }
  function makeButton() {
    var game = document.querySelector('#game');
    if (!game || btn) return;
    btn = document.createElement('button');
    btn.id = 'songBtn'; btn.type = 'button';
    btn.textContent = '▶';
    btn.setAttribute('aria-label', 'Play song');
    btn.setAttribute('aria-pressed', 'false');
    btn.style.cssText = 'position:absolute;z-index:7;' +
      'top:calc(10px + env(safe-area-inset-top,0px));' +
      'left:calc(10px + env(safe-area-inset-left,0px));' +
      'width:52px;height:52px;border:0;border-radius:16px;' +
      'background:rgba(20,12,8,.62);color:#f3e6c8;font-size:24px;line-height:1;' +
      'cursor:pointer;touch-action:manipulation;-webkit-user-select:none;user-select:none;' +
      '-webkit-touch-callout:none;box-shadow:0 2px 12px #00000059';
    btn.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      unlocked = true;
      ensureGain();
      songOn = !songOn;
      if (!songOn) stopFade(); // v182: stopping mid-fade cancels the ramp
      else if (!videoFlags.bird) { songLevel = 1; applySongLevel(); }
      syncSong();
    });
    // A press on the button must not pan/zoom the game underneath.
    ['pointerdown', 'pointerup', 'touchstart', 'touchend'].forEach(function (t) {
      btn.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true });
    });
    if (!btnShown && typeof location !== 'undefined' && /[?&](checkpoint|start)=/.test(location.search)) btnShown = true;
    if (!btnShown) btn.style.display = 'none'; // v174: not over the bird film
    game.appendChild(btn);
  }
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', makeButton);
  else makeButton();

  // Squirrel scene is a frame sequence (cp5), not a <video>: poll its state.
  setInterval(function () {
    var on = false;
    try {
      var sq = window.cp5 && window.cp5.sq;
      on = !!(sq && (sq.state === 'play' || sq.state === 'pre'));
    } catch (e) {}
    if (on !== videoFlags.squirrel) { videoFlags.squirrel = on; syncSong(); }
  }, 400);

  window.ANT_SOUND = {
    // v182: called inside the tap-to-start gesture. Theme starts at 50%
    // of normal volume under the bird film.
    startTheme: function () {
      if (introTheme) return;
      introTheme = true;
      songOn = true;
      songLevel = 0.5;
      ensureGain();
      applySongLevel();
      syncSong();
    },
    setVideo: function (name, on) {
      if (name in videoFlags) {
        videoFlags[name] = !!on;
        if (name === 'bird' && !on) {
          showButton(); // v174: film ended
          if (introTheme && songOn) fadeSongToFull(); // v182 gradual
        }
        syncSong();
      }
    },
    eating: function () { playFx('eating'); },
    building: function () { if (!videoFlags.bird) playFx('building'); }, // v177: dust cloud only, never at opening
    pop: function () { playFx('pop'); },
    toggleSong: function () {
      songOn = !songOn;
      if (!songOn) stopFade();
      else if (!videoFlags.bird) { songLevel = 1; applySongLevel(); }
      syncSong(); return songOn;
    },
    get songOn() { return songOn; },
    get state() {
      return {
        songOn: songOn,
        video: { bird: videoFlags.bird, squirrel: videoFlags.squirrel },
        counts: counts, unlocked: unlocked, buttonVisible: btnShown,
        introTheme: introTheme, songLevel: songLevel, fading: !!fadeTimer,
        gain: songGain ? songGain.gain.value : null,
        paused: Object.keys(els).reduce(function (o, k) { o[k] = els[k].paused; return o; }, {})
      };
    }
  };
})();
