'use strict';
/* v184 (Chris, Dec 22): theme music REMOVED entirely and the play button
   removed with it. He tried the music experiment (v182/v183) and did not
   like having music in the game. Bird film audio is chirp + rice only.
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
    setVideo: function (name, on) {
      if (name in videoFlags) videoFlags[name] = !!on;
    },
    eating: function () { playFx('eating'); },
    building: function () { if (!videoFlags.bird) playFx('building'); }, // dust cloud only, never at opening
    pop: function () { playFx('pop'); },
    get state() {
      return {
        video: { bird: videoFlags.bird },
        counts: counts, unlocked: unlocked,
        paused: Object.keys(els).reduce(function (o, k) { o[k] = els[k].paused; return o; }, {})
      };
    }
  };
})();
