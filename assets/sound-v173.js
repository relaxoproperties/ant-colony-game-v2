'use strict';
/* v174 (Chris, Dec 22): song button hidden until opening bird video ends.
   v173 (Chris, Dec 22): his emailed sound clips, only the ones he assigned.
   2 bird chirping = opening bird-at-feeder video (loops while it plays)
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
    bird: 'assets/sounds/bird-chirp-v173.mp3?v=173',
    eating: 'assets/sounds/eating-v173.mp3?v=173',
    building: 'assets/sounds/building-v173.mp3?v=173',
    song: 'assets/sounds/song-v173.mp3?v=173',
    pop: 'assets/sounds/bubble-pop-v173.mp3?v=173'
  };
  var VOL = { bird: 0.9, eating: 1, building: 1, song: 0.7, pop: 0.9 };
  var els = {}, unlocked = false;
  var birdWanted = false, birdBlocked = false;
  var songOn = false, videoFlags = { bird: false, squirrel: false };
  var counts = { bird: 0, eating: 0, building: 0, song: 0, pop: 0 };

  function el(name) {
    if (!els[name]) {
      var a = new Audio(SRC[name]);
      a.preload = name === 'bird' ? 'auto' : 'none';
      a.volume = VOL[name];
      if (name === 'bird' || name === 'song') a.loop = true;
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
  function playFx(name) { // one-shot; restart if already playing
    var a = el(name);
    try { a.currentTime = 0; } catch (e) {}
    tryPlay(name).catch(function () {});
  }
  function videoActive() { return videoFlags.bird || videoFlags.squirrel; }
  function syncSong() {
    var a = el('song');
    if (songOn && !videoActive()) {
      if (a.paused) tryPlay('song').catch(function () {});
    } else if (!a.paused) a.pause();
    if (btn) {
      btn.textContent = songOn ? '❚❚' : '▶';
      btn.setAttribute('aria-label', songOn ? 'Stop song' : 'Play song');
      btn.setAttribute('aria-pressed', songOn ? 'true' : 'false');
    }
  }
  function syncBird() {
    var a = el('bird');
    if (birdWanted) {
      if (a.paused) tryPlay('bird').then(function () { birdBlocked = false; },
        function () { birdBlocked = true; }); // iOS: waits for first tap
    } else if (!a.paused) a.pause();
  }
  // First user gesture unlocks the effect elements (muted prime) and, if the
  // bird film is still playing, starts the chirp iOS may have refused.
  function unlock() {
    if (unlocked) return; unlocked = true;
    ['eating', 'building', 'pop'].forEach(function (name) {
      var a = el(name), v = a.volume;
      a.volume = 0;
      var p; try { p = a.play(); } catch (e) { a.volume = v; return; }
      var done = function () { a.pause(); try { a.currentTime = 0; } catch (e) {} a.volume = v; };
      if (p && p.then) p.then(done, done); else done();
    });
    if (birdWanted) syncBird();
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
    bird: function (on) { birdWanted = !!on; syncBird(); },
    setVideo: function (name, on) {
      if (name in videoFlags) {
        videoFlags[name] = !!on;
        if (name === 'bird' && !on) showButton(); // v174: film ended
        syncSong();
      }
    },
    eating: function () { playFx('eating'); },
    building: function () { playFx('building'); },
    pop: function () { playFx('pop'); },
    toggleSong: function () { songOn = !songOn; syncSong(); return songOn; },
    get songOn() { return songOn; },
    get state() {
      return {
        birdWanted: birdWanted, birdBlocked: birdBlocked, songOn: songOn,
        video: { bird: videoFlags.bird, squirrel: videoFlags.squirrel },
        counts: counts, unlocked: unlocked, buttonVisible: btnShown,
        paused: Object.keys(els).reduce(function (o, k) { o[k] = els[k].paused; return o; }, {})
      };
    }
  };
})();
