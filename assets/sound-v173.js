'use strict';
/* v183 (Chris, Dec 22): v182 was SILENT on his iPhone -- the WebAudio
   GainNode route (createMediaElementSource) can stay suspended on iOS,
   taking the whole song with it. No WebAudio now. Theme song at 50% is
   BAKED into the bird film audio under the chirp/rice (bird-intro-v183).
   When the film ends and the play button appears, a plain audio element
   plays song-fade-v183.mp3: the song continuing at the exact loop offset
   (film 25.166667s % song 19.753084s = 5.413583s) with the 50%->100%
   gradual ramp baked into the file (iPhone ignores element volume, so
   the ramp must live in the audio). The full looping song element runs
   muted in sync underneath; at 4s it unmutes and the fade element stops.
   Player can stop it with the button. Squirrel scene still pauses it.
   v182 (Chris, Dec 22, experiment): theme at 50% from tap, gradual fade.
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
    songFade: 'assets/sounds/song-fade-v183.mp3?v=183',
    pop: 'assets/sounds/bubble-pop-v173.mp3?v=173'
  };
  var VOL = { eating: 1, building: 1, song: 0.7, songFade: 0.7, pop: 0.9 };
  var els = {}, unlocked = false, priming = {}, pendingFx = {};
  var songOn = false, videoFlags = { bird: false, squirrel: false };
  // v183 theme state. Phases: 'intro' = 50% song baked in film, elements
  // primed in the tap gesture; 'fading' = baked-ramp element audible, full
  // song muted in sync; 'full' = full song audible.
  var introTheme = false;
  var phase = 'full';
  var fadeTimer = null, fadeRemaining = 0, fadeStartedAt = 0;
  var FADE_MS = 4000;
  var SONG_OFFSET = 5.413583; // film length % song length, loop continues
  var counts = { eating: 0, building: 0, song: 0, songFade: 0, pop: 0 };

  function el(name) {
    if (!els[name]) {
      var a = new Audio(SRC[name]);
      a.preload = name === 'songFade' ? 'auto' : 'none';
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
  function stopFadeTimer() { if (fadeTimer) { clearTimeout(fadeTimer); fadeTimer = null; } }
  function finishFade() {
    stopFadeTimer();
    phase = 'full';
    var a = el('song'), f = el('songFade');
    f.pause();
    if (songOn && !videoFlags.squirrel) { a.muted = false; if (a.paused) tryPlay('song').catch(function () {}); }
  }
  function armFadeTimer(ms) {
    stopFadeTimer();
    fadeRemaining = ms; fadeStartedAt = Date.now();
    fadeTimer = setTimeout(finishFade, ms);
  }
  // Film ended: audible baked-ramp element + full song muted in sync.
  function beginFade() {
    phase = 'fading';
    var a = el('song'), f = el('songFade');
    try { a.currentTime = SONG_OFFSET; } catch (e) {}
    a.muted = true;
    tryPlay('song').catch(function () {});
    try { f.currentTime = 0; } catch (e) {}
    f.muted = false; f.loop = false;
    armFadeTimer(FADE_MS);
    tryPlay('songFade').catch(function () { finishFade(); }); // never silent: full song instead
  }
  // Prime an element inside a user gesture so iOS lets it play later.
  function prime(name) {
    var a = el(name);
    a.muted = true;
    var p; try { p = a.play(); } catch (e) { return; }
    var done = function () { a.pause(); try { a.currentTime = 0; } catch (e) {} };
    if (p && p.then) p.then(done, done); else done();
  }
  function videoActive() { return videoFlags.bird || videoFlags.squirrel; }
  function syncSong() {
    var a = el('song'), f = el('songFade');
    var blocked = videoFlags.squirrel || videoFlags.bird; // intro song is baked in film
    if (songOn && !blocked) {
      if (phase === 'fading') {
        if (f.paused) { tryPlay('songFade').catch(function () {}); armFadeTimer(fadeRemaining || FADE_MS); }
        a.muted = true;
        if (a.paused) tryPlay('song').catch(function () {});
      } else if (phase === 'full') {
        a.muted = false;
        if (a.paused) tryPlay('song').catch(function () {});
      }
    } else {
      if (phase === 'fading' && fadeTimer) { // squirrel pause: keep ramp place
        fadeRemaining = Math.max(0, fadeRemaining - (Date.now() - fadeStartedAt));
        stopFadeTimer();
      }
      if (!a.paused) a.pause();
      if (!f.paused) f.pause();
    }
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
      songOn = !songOn;
      if (!songOn && phase === 'fading') { stopFadeTimer(); phase = 'full'; el('songFade').pause(); }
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
    // v183: called inside the tap-to-start gesture. 50% theme is baked
    // into the film; here we only prime the after-film elements (muted)
    // so iOS lets them play when the film ends.
    startTheme: function () {
      if (introTheme) return;
      introTheme = true;
      songOn = true;
      phase = 'intro';
      prime('song');
      prime('songFade');
      syncSong();
    },
    setVideo: function (name, on) {
      if (name in videoFlags) {
        videoFlags[name] = !!on;
        if (name === 'bird' && !on) {
          showButton(); // v174: film ended
          if (introTheme && songOn && phase === 'intro') beginFade(); // v183 baked ramp
        }
        syncSong();
      }
    },
    eating: function () { playFx('eating'); },
    building: function () { if (!videoFlags.bird) playFx('building'); }, // v177: dust cloud only, never at opening
    pop: function () { playFx('pop'); },
    toggleSong: function () {
      songOn = !songOn;
      if (!songOn && phase === 'fading') { stopFadeTimer(); phase = 'full'; el('songFade').pause(); }
      syncSong(); return songOn;
    },
    get songOn() { return songOn; },
    get state() {
      return {
        songOn: songOn,
        video: { bird: videoFlags.bird, squirrel: videoFlags.squirrel },
        counts: counts, unlocked: unlocked, buttonVisible: btnShown,
        introTheme: introTheme, phase: phase, fading: phase === 'fading',
        songMuted: els.song ? els.song.muted : null,
        fadeMuted: els.songFade ? els.songFade.muted : null,
        paused: Object.keys(els).reduce(function (o, k) { o[k] = els[k].paused; return o; }, {})
      };
    }
  };
})();
