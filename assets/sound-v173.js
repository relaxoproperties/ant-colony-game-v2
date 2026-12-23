'use strict';
/* v185 (Chris, Dec 22): music is an OPTION, underground only. Button
   appears underground, player toggles; upstairs = no button, no music.
   Choice remembered: left on underground, silent upstairs, resumes back
   underground; left off stays off. Seamless loop file song-loop-v185.m4a
   (clip14 trimmed at its 18.168s repeat point, 0.25s head crossfade).
   No music in bird film (chirp + rice only).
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
  var musicOn = false, underground = false, musicEl = null, musicBtn = null;
  function music() {
    if (!musicEl) {
      musicEl = new Audio('assets/sounds/song-loop-v185.m4a?v=185');
      musicEl.loop = true; musicEl.preload = 'auto';
    }
    return musicEl;
  }
  function syncMusic() {
    if (musicBtn) {
      musicBtn.style.display = underground ? 'block' : 'none';
      musicBtn.textContent = musicOn ? '\u275a\u275a' : '\u25b6';
      musicBtn.setAttribute('aria-label', musicOn ? 'Stop music' : 'Play music');
    }
    var a = music();
    if (musicOn && underground) { var p; try { p = a.play(); } catch (e) {} if (p && p.catch) p.catch(function () {}); }
    else a.pause(); // upstairs: silent, choice remembered
  }
  function makeButton() {
    if (musicBtn) return;
    musicBtn = document.createElement('button');
    musicBtn.id = 'musicBtn'; musicBtn.type = 'button';
    musicBtn.style.cssText = 'position:absolute;top:calc(10px + env(safe-area-inset-top,0px));left:calc(10px + env(safe-area-inset-left,0px));z-index:6;width:52px;height:52px;border:0;border-radius:12px;background:rgba(20,12,8,.62);color:#f3e6c8;font-size:24px;line-height:1;cursor:pointer;display:none;touch-action:manipulation;-webkit-user-select:none;user-select:none';
    musicBtn.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      if (!underground) return;
      musicOn = !musicOn; syncMusic();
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
    setUnderground: function (on) { underground = !!on; makeButton(); syncMusic(); },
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
        musicPaused: musicEl ? musicEl.paused : true,
        buttonShown: musicBtn ? musicBtn.style.display !== 'none' : false,
        paused: Object.keys(els).reduce(function (o, k) { o[k] = els[k].paused; return o; }, {})
      };
    }
  };
})();
