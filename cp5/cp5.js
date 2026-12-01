// ===================== CP5 (checkpoint 5, SQUIRREL) — v54 =====================
// Port of v1 cp5/cp5.js (Builder 4, Nov 14 2026) onto the BASE LAYER.
// What changed vs v1 (and why — the base layer is NOT bv1):
//  * No eval hook: v1 wired in via window.__cp5Eval + a `step` swap inside the
//    bv1 IIFE. The base layer has no such hook, so this file is self-contained:
//    it reads brains through window.BASE_TIMERS, the placing state through
//    window.BASE_ITEMS.placing, and runs its own requestAnimationFrame tick
//    (window.cp5.tick, also callable by the harness). Nothing in base-layer.js
//    is patched except BRAIN_CAP (8 -> 9) and the ?checkpoint=5 shortcut.
//  * Draw: wraps window.BASE_QUEEN.drawUp (called by index.html's drawSurface
//    while state === 'entered', inside the world transform) instead of
//    swapping BV.drawUp. The squirrel + acorn therefore draw exactly where
//    the scout/soldier draw, in world coords.
//  * No save system: the base layer has no save, so v1's firstDone persistence
//    (squirrelDone / acornHex) has no equivalent. Once-only is per SESSION:
//    after the scene plays, SQ.state stays 'done' and it will not replay
//    until the page reloads. A reload replays it if brains are still >= 9
//    (with ?checkpoint=5 that means one brain-bubble tap away again).
//  * No idea game, no bank: BANK.built stays false; drawBank is gone. The
//    ground acorn is the Seed Money Bank's plain acorn (cp6/assets/bank/
//    acorn_bank_canvas_1024.png), drawn at BANK.S = 157.385 world, centred
//    on the drop point — acorn -> bank is 1:1 in checkpoint 6.
//  * No sound, no <video>, no skip button (v1 had none — do not add one).
//  * Everything else is v1 verbatim: trigger at 9 brains, preload at 8,
//    the 1:1 v70 path (185 frames @ 24 fps, 7.71 s, one entry per
//    composite frame, acorn pasted from take2 f168 and settled by take1
//    f209, exit left — the v61 loop/sprint/pause/spring rebuild is
//    deleted), the
//    1.2 s glide to the FIXED plate-box framing (v61: the video's framing
//    is the framing — the take1 video has a FIXED camera, no baked arc,
//    so the game camera holds one framing for the whole scene — the old
//    FAR/NEAR/END arc is deleted), and AFTER the scene the camera goes
//    back to where it was before it started (v73, Chris Nov 28: "It looks
//    perfect. So when the squirrel leaves the scene, I want the camera to
//    go back to where it was before it started." — the scene itself is
//    approved, so frames/plate/acorn/timing are untouched; only the return
//    is new: descend + a smooth glide back to the recorded pre-scene
//    framing, input blocked until it finishes).
// Classic script, one global: window.cp5. No ES modules, no CDN.
(function(){'use strict';
// ==== THE squirrel trigger (Chris 12:13 PM ET: the 9th brain). Change this ONE number to move it. ====
const SQUIRREL_AT_BRAINS=9;
// NP5 dfc7b054 index.html line 1325-1326 (item 23), ported verbatim: 2+ hexes from the mound, diagonally up-right first, first FREE one wins.
const SQ_HEXES=[[2,-2],[3,-3],[2,-3],[3,-2],[1,-2],[4,-3],[3,-4],[4,-4]];
// v61: FIXED camera on the plate box — the take1 video has a FIXED
// camera (no push-in, no zoom, no pan — the squirrel stays the same size
// the whole time), so the game must NOT add its own arc or the zooms
// compound (double zoom). The old v57 FAR_K/NEAR_K/END_K arc is DELETED:
// the camera glides once to the plate-box framing (DATA.plate, fit x0.94
// x FIX_K) and HOLDS it for the whole scene, so what Chris sees on his
// phone is the video's own framing (side view, entry from the right,
// stand at the mound, acorn on the bank spot, exit left).
// FIX_K 1.1 fits the widest stand frame inside the view (the median stand
// squirrel reads ~69% of screen width — the video is a close side shot,
// fitting wins over matching the fraction, so no tail is ever clipped).
const CINE={FIX_K:1.1,ZOOM_S:1.2,RETURN_S:1.75};
const C5={ready:false,errs:{},log:[],cine:null,restore:null,done:false};
const URLQ=new URLSearchParams(location.search);
const _src=(document.currentScript&&document.currentScript.src)||'';
const BASE=window.CP5_BASE||((_src.replace(/[^/]+$/,'')||'cp5/')+'assets/squirrel-v3/');
const DATA=window.CP5_DATA||null;
// Chris 1:33 PM ET: the ground acorn = the Seed Money Bank's own PLAIN acorn (existing art: squirrel-transparent/v2/acorn-end/acorn_bank_canvas_1024.png,
// "byte copy of the plain acorn cut-out, drawn like the Seed Bank picture"; outside the door / window / $ it is pixel-identical to
// bank_house_cutout_dollar.png, same 1024 canvas). Drawn with the bank's exact transform (BANK.x-.52S, BANK.y-.52S, S, S), so acorn -> bank is 1:1.
const PLAIN_SRC=window.CP5_PLAIN_ACORN||((_src?_src.replace(/cp5\/[^/]*$/,''):'')+'cp6/assets/bank/acorn_bank_canvas_1024.png');
function plog(t){C5.log.push(t);if(C5.log.length>400)C5.log.shift()}
function guard(name,fn,fb){return function(){try{return fn.apply(this,arguments)}catch(e){const k=name+':'+(e&&e.message);if(!C5.errs[k]){C5.errs[k]=1;console.warn('[cp5] '+name+' failed (kept running): '+(e&&e.stack||e))}if(fb)return fb.apply(this,arguments)}}}
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>t*t*(3-2*t);
const pad3=n=>String(n).padStart(3,'0');

// NP5 item 23 + Chris 11:20: the squirrel comes at 9 brains collected (BR.brains). No timer. ?force=squirrel / squirrelNow() still start at once.
const SQ={AT:20*60-20,state:'wait',t0:0,hex:null,off:{x:0,y:0},loaded:0,want:0,failed:0,IM:[],BM:[],BM_REST:null,BM_PLAIN:null,REST:null,preload:false};
const BANK={built:false,acorn:false,hex:null,x:0,y:0,S:157.385,t:0,ready:0,EVERY_S:120,PER_ANT:5,builtT:0};
const S2S=720/390;   // v3 camera s is on a 390x844 screen; bv1 spp is on the 720x1280 design

function imOk(im){return !!(im&&(im.ok||((im.naturalWidth||im.width)>0))&&!im.bad)}
function loadIm(src){const im=new Image();im.decoding='async';im.onload=()=>{im.ok=1;SQ.loaded++};im.onerror=()=>{im.bad=1;SQ.failed=(SQ.failed||0)+1;console.warn('[cp5] image failed: '+src)};im.src=src;SQ.want++;return im}
function sqLoad(){if(SQ.preload||!DATA)return;SQ.preload=true;
 // v75: ?v=75 on the frame + REST urls (phone cache-bust — the 240
 // 1:1 one-take frames are 0.5x images, same filenames as v72's set;
 // the v72 frames must never be served from cache; the frame FILES are
 // byte-identical to v72 — only the runtime changed).
 for(let i=0;i<DATA.n;i++)SQ.IM[i]=loadIm(BASE+'sq_'+pad3(i)+'.webp?v=75');
 SQ.REST=loadIm(BASE+'acorn_runtime.png?v=75');SQ.PLAIN=loadIm(PLAIN_SRC)}// v57: pre-DECODE the frames before the scene starts. The "skipping a beat"
// on Chris's phone is a decode hitch, not missing art: the squirrel IS one
// continuous take (v70: 185 frames @ 24 fps, 7.71 s), but each frame's FIRST
// drawImage decodes its alpha WebP lazily — on phone-class hardware that
// decode lands mid-scene and the wall-clock path index has already moved
// on, so a beat visibly jumps. Warming decodes every frame once (into an
// ImageBitmap, or an offscreen canvas where bitmaps are unavailable) during
// the preload window (8 brains -> 9th brain, ~10 s of bubble time) and the
// 1.2 s zoom glide, so by play time every draw is a cheap blit. Frame
// count, order, timing and art are unchanged — no slideshow, no fewer
// frames. 8 per tick keeps the warm itself jank-free.
function warmOne(im,set){try{
  if(typeof createImageBitmap==='function'){createImageBitmap(im).then(set).catch(function(){set(im)});return}
  if(typeof document!=='undefined'&&document.createElement){var c=document.createElement('canvas');c.width=im.naturalWidth||im.width||1;c.height=im.naturalHeight||im.height||1;var g=c.getContext&&c.getContext('2d');if(g){g.drawImage(im,0,0);set(c);return}}
  set(im);
 }catch(e){set(im)}}
function warmFrames(){if(!DATA||!SQ.preload)return;var n=0;
 for(let i=0;i<SQ.IM.length&&n<8;i++){if(SQ.BM[i]||!imOk(SQ.IM[i]))continue;n++;(function(idx){warmOne(SQ.IM[idx],function(b){SQ.BM[idx]=b})})(i)}
 if(imOk(SQ.REST)&&!SQ.BM_REST)warmOne(SQ.REST,function(b){SQ.BM_REST=b});
 if(imOk(SQ.PLAIN)&&!SQ.BM_PLAIN)warmOne(SQ.PLAIN,function(b){SQ.BM_PLAIN=b})}

// Surface axial hexes (NP5 hexCenter), in WORLD / map px. HEX is the opening's mound hex.
// VERIFIED v54: base-layer HEX is {cx:2812, cy:4999.5, w:136.8566720971564} —
// byte-identical to v1's, so this formula ports verbatim.
function hexCenter(q,r){const HR=HEX.w/2,HT=HEX.w*Math.sqrt(3)/4;return {cx:HEX.cx+1.5*HR*q,cy:HEX.cy+2*HT*(r+q/2)}}

// NP5 sqHexFree: hex distance >= 2 from the mound, and no building already on that surface hex. In bv1 the basement rooms live on their own
// 23-cell chamber grid (not on surface hexes, unlike NP5's same-grid ROOMS), so the only surface building that can take a hex is the bank.
// v54: there is no bank yet (checkpoint 6), so BANK.built is always false and the distance rule is the whole test.
function sqHexFree(q,r){if(Math.abs(q)+Math.abs(r)+Math.abs(q+r)<4)return false;return !(BANK.built&&BANK.hex&&BANK.hex[0]===q&&BANK.hex[1]===r)}
function pickAcornHex(){return (SQ_HEXES.find(([q,r])=>sqHexFree(q,r))||SQ_HEXES[0]).slice()}
function setHex(h){SQ.hex=h.slice();window.CP5_ACORN_HEX=h.slice();const c=hexCenter(h[0],h[1]),A=DATA.acorn;SQ.off={x:c.cx-A.c[0],y:c.cy-A.c[1]};
 const p=acornWorld();BANK.hex=h.slice();BANK.x=p.x;BANK.y=p.y;return p}
// ---- v69 (Chris Nov 25, 13:04, after watching v68: "The squirrel
// comes in in slow motion. Then [a] dirt mound appears out of the
// ground for no reason, it appears like the squirrel is picking
// something up from the ground when in fact he should've been bringing
// it in in his mouth. And then that object changes into an acorn. It
// would be so much easier if the squirrel would just be coming in
// with the acorn right off the bat."): fix all five. (1) FAST run-in —
// a NEW run take (runA, not the old run-only lope): the squirrel
// crosses in 2.25 s at ~204 px/s (2x v68's 5.71 s), bounding the
// whole way. (2) ACORN IN MOUTH from frame 0 — runA carries the
// acorn in its mouth, clearly visible the whole way in (min 1,457
// brown px per run frame); its colour matches the bank acorn
// (R-B 56.7 vs 61.5), no compositing needed. (3) NO DIRT MOUND —
// the v68 mound fade-in layer is DELETED and take2's baked-in mound
// is masked out (squirrel_only: ~16,500-21,000 dirt px removed per
// frame; take1's mound removed the same way, plus a despeckle); the
// game already has the ant mound. (4) NO PICK-UP — take2's pick-up
// frames (f32-~f64) are CUT: take2 starts at f68, already rearing
// up holding the acorn in its paws. The set-down bend (f152+) is
// the only time the head goes to the ground. (5) NO MORPH — the
// carried, paws and resting acorns all match the bank acorn's
// colour (carried R-B 56.7, paws 62.8, rest 69.8 vs bank 61.5;
// bank brown-selected R-B 71.2). The composite plays STRAIGHT
// THROUGH, frame for frame — 210 frames @ 24 fps, 8.75 s, one entry
// per composite frame at 1/24 s, dx=dy=0. Each frame is placed at its
// COMPOSITE position in the plate (cp5-data.js, build_v69.py), so the
// videos' own framing — FIXED cameras, side view, constant size — IS
// the motion: the run-in bounds in fast from the right carrying the
// acorn, stops at the mound and rears up, sets the acorn down, and
// the exit is take1's clean bound out to the left (gone by f209).
// ---- v71 (Chris Nov 26, 16:01, after watching v70: "it looked the
// same as last time"): the v69-vs-v70 diff was 85% byte-identical — the
// middle ~6 s are the SAME footage. Make the video VISIBLY different in
// its main body: a NEW run take (takeB, one of three new generations),
// a different squirrel bounding a LONGER stretch at high speed, acorn
// in its mouth from frame 0, wider framing (squirrel smaller, more
// ground visible — Chris: "wouldn't even mind if it zoomed out even
// more"). Run f0..f48, 2.04 s, nose 1178 -> 698 at ~235 px/s; first 12
// frames 371 px/s vs the last 12 of the pure run 164 px/s — it BURSTS
// in, no slow start. take2's stand/set-down and take1's exit leap are
// KEPT (byte-identical). The plate is TALLER (1440x490, crop y 150..640):
// the first v71 build (y200 crop) SLICED takeB's tail plume (tip to
// native y 4 at f48), so the plate now keeps the whole tail in frame
// (min top 42 px inside). Feet stay on the ground row (composite y 600);
// the paste/ORIGIN/acorn geometry are unchanged (acorn centre
// byte-identical to v68, ~25.8 deg vs bank 25.9 deg). The 10-frame
// cross-dissolve join (takeB f39..f48 x take2 f68..f77, noses on an eased
// path 763->698) and take1's exit leap with the ramping extra translation
// (0 -> 680 px, tail fully out by idx 177) are KEPT from v70. The
// composite plays STRAIGHT THROUGH — 195 frames @ 24 fps, 8.12 s, one
// entry per composite frame at 1/24 s, dx=dy=0.
// restFrame 181 (take1 f209 done): the first fully acorn-only frame,
// where the pasted bank acorn takes over with no jump — the frame's
// acorn and the PLAIN are the same canvas at the same centre and scale.
// The acorn rest sprite (acorn_runtime.png) is drawn from restFrame (181) on,
// centred on the hex: its final position = the bank position.
// ---- v72 (Chris Nov 28, 05:49: "Squirrel video looks great. Now try
// putting it in checkpoint five."): the APPROVED zoomed-out video, IN
// THE GAME. The video is the zoomed-out take 1 (Nov 27, 23:00) — a
// GENUINE ONE-TAKE, 1280x720, 24 fps, 10.00 s, 240 frames. No
// stitching, no join, no blend, no dissolve, no graft, no extra
// translation: the v69/v70/v71 failure class (composites that looked
// stitched) does not apply, because there is only one take. The PLATE
// IS THE TAKE FRAME (1280x720, S=1.0, DX=0, DY=0) — the take's framing
// IS the framing Chris approved (stand 40.1% of plate height, 29.6% of
// width), kept as-is, NOT rescaled to v71's size. Frames 1-4 empty
// (off-screen entrance, squirrel first appears f5); run f5-f35 (nose
// 1272 -> 504, ~595 px/s, fast from the first visible frame, acorn in
// its mouth from f8 on); stand f36-f153 (sits up, looks around, alive,
// constant size); bend f150-f154, set-down f154 (SET_DOWN idx 153);
// exit bound f195-f204, fully out by f205; acorn-only rest f205-f240
// (36 frames). The paste/ORIGIN/acorn geometry are unchanged in kind
// (acorn centre byte-identical to v63-v71, paste ~25.8 deg vs bank
// 25.9 deg) — only the plate and ORIGIN are new (ORIGIN =
// acorn.c - PASTE_C, PASTE_C = the take's own rest acorn at 509.5,
// 575.5). The take's own resting acorn (-25 deg, wrong diagonal) is
// removed from SET_DOWN on (brown R-B>55 px in the ground box), so
// only the pasted bank acorn shows at rest. The composite plays
// STRAIGHT THROUGH — 240 frames @ 24 fps, 10.00 s, one entry per
// composite frame at 1/24 s, dx=dy=0.
// restFrame 204 (take f205 done): the first fully acorn-only frame,
// where the pasted bank acorn takes over with no jump — the frame's
// acorn and the PLAIN are the same canvas at the same centre and scale.
// The acorn rest sprite (acorn_runtime.png) is drawn from restFrame (204) on,
// centred on the hex: its final position = the bank position.
// ---- v73 (Chris Nov 28, 07:09, after testing v72: "It looks perfect.
// So when the squirrel leaves the scene, I want the camera to go back to
// where it was before it started."): the scene above is APPROVED —
// frames, plate, acorn and timing are UNTOUCHED (cp5-data.js is
// byte-identical to v72, same 240 frames). The only change is the
// return: cineStart records the pre-scene camera + stage; after the
// scene fully plays (all 240 frames, rest included), the camera descends
// (the normal floor change) and glides smoothly back to the recorded
// framing over RETURN_S (1.75 s, same smoothstep ease as the zoom in) —
// NO snap cut. Input stays blocked until the return finishes. If the
// build menu was open when the scene triggered, it is reopened after the
// return. The acorn stays drawn on the surface; the squirrel does not replay.
// ---- v74 (Chris Nov 28, 10:55, after testing v73: "I love very much what
// you did with this video and the way it is done, everything I love very
// very much" — but the SEED beside the ant mound reads practically the size
// of the squirrel's head; in real life it should be no bigger than the
// squirrel's tooth. His call: SAVE v73 as Checkpoint 5 Attempt 1, then try
// OPTION 2 before locking cp5 — zoom out even more + make the squirrel
// bigger, so the seed reads tooth-sized; the squirrel must still come in
// and leave off-screen, never cut off. The squirrel VIDEO work is DONE —
// option 2 is a GAME-FRAMING change only, same 240 frames. DATA.S = 3.38:
// every DATA rect (plate, all 240 frame rects, acorn.tl/wh) is scaled by
// 3.38 around acorn.c (the bank position, unchanged). The frame IMAGES are
// unchanged (same files, 0.5x of the v73 rects); cp5.js stretches each
// image to its rect, so the on-screen squirrel is identical to v73. The
// camera needs NO change: fixedShot/fitS read DATA.plate, so spp becomes
// 0.5816/3.38 = 0.1721 automatically (above MIN_SPP 0.128). The resting
// acorn is drawn at BANK.S * DATA.S (drawAcorn, below), so there is NO
// size jump at set-down or at restFrame — the composite frames' baked
// paste (157 plate px, stretched by S) and the rest drawing (157.385 * S
// world) are the same size, as in v73. MEASURED (from the v73 cinematic
// render): head 44 screen px, seed perceived 87x41 px (core 40x28) —
// R = 0.51. At F = 3.38 the head stays 44 px, the seed shrinks to 26x12
// px — head/seed = 1.7x long (3.6x short, core 3.7x long). NOT tooth-sized
// (8x): the plate is pinned by the acorn on the bank hex [2,-2] and the
// world is only 5625 wide, so 3.3845 is the largest F that fits — 3.38 is
// the best this world allows, and the report says so plainly. The
// seed-vs-mound ratio does not change (both fixed world objects); the
// acorn on screen is unchanged (it scales with the plate). Enter/exit stay
// off-screen (plate edges ~71 world beyond the view, as in v73); the stand
// tail stays fully in frame. The v73 return (1.4 s descent + 1.75 s glide
// back to the exact pre-scene framing) is UNCHANGED. v73 is saved as
// Checkpoint 5 Attempt 1; v74 is Option 2, NOT locked.
function buildPath(){const T=[],fr=1/DATA.fps;
 for(let i=0;i<DATA.n;i++)T.push({k:i,dx:0,dy:0,d:fr});
 let c=0;SQ.cum=T.map(e=>(c+=e.d));SQ.path=T;SQ.restAt=DATA.restFrame;
 plog('path: 1:1 '+T.length+' frames, '+c.toFixed(2)+' s, rest at '+SQ.restAt);return T}
// r45: index = first entry whose cumulative end time is past the clock (entries have their own durations)
function pathIdx(now){const t=(now-SQ.t0)/1000;if(t<0)return -1;const C=SQ.cum;if(!C||!SQ.path)return Math.floor(t*DATA.fps);let lo=0,hi=C.length;while(lo<hi){const m=(lo+hi)>>1;if(C[m]<=t)lo=m+1;else hi=m}return lo}
function acornWorld(){const A=DATA.acorn,o=SQ.off;return {x:A.c[0]+o.x,y:A.c[1]+o.y}}

function beginPlay(now){if(!DATA||SQ.loaded<SQ.want*.7)return false;
 const p=setHex(pickAcornHex());BANK.acorn=false;
 // NP5 moves the approved layer as one piece onto the drop hex (np3 item 23); the clip clock starts once the far shot is reached (stepCine)
 SQ.state='pre';SQ.t0=0;plog('squirrel pre hex='+SQ.hex+' acorn='+p.x.toFixed(1)+','+p.y.toFixed(1));
 cineStart(now);return true}

function stepSquirrel(now,dt){if(SQ.state==='done'&&!C5.cine)return;
 if(SQ.state==='wait'){const go=TRIGGER();if(go||brains()>=SQUIRREL_AT_BRAINS-1)sqLoad();
  if(SQ.preload)warmFrames(); // v57: decode ahead while waiting for the trigger
  if(go&&SQ.preload&&SQ.loaded>=SQ.want*.7){
   const st=typeof state==='string'?state:'';if(IDEA_BLOCK())return;
   if(!(st==='underground'||st==='entered'||st==='menu'||st==='ascending'||st==='descending'))return;
   beginPlay(now)}}
 if(SQ.state==='play'){if(!SQ.path)buildPath();const i=pathIdx(now);if(i>=SQ.restAt)BANK.acorn=true;
  if(i>=SQ.path.length){SQ.state='done';BANK.acorn=true;markSquirrelDone();plog('acorn landed')}}}

// ==== SQUIRREL TRIGGER: comes when the player has collected SQUIRREL_AT_BRAINS brains (BR.brains). No timer. ====
// Override: window.CP5_TRIGGER=function(){return <true when the squirrel should come>}; or cp5.debug.squirrelNow() / ?force=squirrel.
// v54: brains come from the base layer's read-only handle (window.BASE_TIMERS.brain.brains); there is no save, so
// "already played" is a per-session flag (C5.done) — a reload replays it if brains are still >= 9.
function brains(){try{return (window.BASE_TIMERS&&BASE_TIMERS.brain&&BASE_TIMERS.brain.brains)|0}catch(e){return 0}}
function TRIGGER(T){try{if(typeof window.CP5_TRIGGER==='function')return !!window.CP5_TRIGGER(T)}catch(e){}
 if(SQ.state!=='wait')return false;
 if(C5.force||URLQ.get('force')==='squirrel')return true;
 if(C5.done)return false;
 return brains()>=SQUIRREL_AT_BRAINS}
function markSquirrelDone(){C5.done=true;C5.force=false}

// v54: the base layer has no idea game (BR.game does not exist). The only
// block is placing/carrying an item (BASE_ITEMS.placing).
function IDEA_BLOCK(){try{if(window.BASE_ITEMS&&BASE_ITEMS.placing)return true}catch(e){}return false}

// ---- NP4 note 19 cinematic, CP5-link version: freeze input, go up to the ground floor, glide to a VERY far wide shot of the whole
// squirrel + acorn scene, play the clip there, then settle on the acorn and STAY above ground (Chris 12:04: the player presses down). ----
function cineEl(){let el=document.getElementById('cineBlock');if(el)return el;
 el=document.createElement('div');el.id='cineBlock';el.style.cssText='position:absolute;inset:0;z-index:9999;display:none;background:transparent;pointer-events:none';
 // r49 (Chris 8:37 PM ET: 'couldn't zoom in when the video was playing'): the block layer lets touches through to the canvas, so the normal
 // pinch-zoom / one-finger pan work during the scene; button CLICKS (down arrow, menu...) are still swallowed while the scene runs.
 if(window.addEventListener)window.addEventListener('click',e=>{if(C5.cine&&e.target!==canvas){e.stopPropagation();if(e.cancelable)e.preventDefault()}},true);
 if(typeof game!=='undefined'&&game&&game.appendChild)game.appendChild(el);
 ['pointerdown','pointerup','pointermove','click','touchstart','touchend','touchmove','wheel'].forEach(k=>el.addEventListener(k,e=>{e.stopPropagation();if(e.cancelable)e.preventDefault()},{passive:false}));
 return el}
function sceneBox(){const o=SQ.off,A=DATA.acorn;let x0=A.tl[0],y0=A.tl[1],x1=A.tl[0]+A.wh[0],y1=A.tl[1]+A.wh[1];
 DATA.frames.forEach(f=>{if(!f)return;x0=Math.min(x0,f[0]);y0=Math.min(y0,f[1]);x1=Math.max(x1,f[0]+f[2]);y1=Math.max(y1,f[1]+f[3])});return {x0:x0+o.x,x1:x1+o.x,y0:y0+o.y,y1:y1+o.y}}
function fitS(b,k){const lo=typeof MIN_SPP==='number'?MIN_SPP:.1,hi=typeof MAX_SPP==='number'?MAX_SPP:8;return clamp(Math.min(720/(b.x1-b.x0),1280/(b.y1-b.y0))*0.94*k,lo,hi)}
// v57: the SURFACE mound hole (same formula as the base layer's
// SCOUT_HOLE_UP, which lives inside its IIFE and is not a global) — the
// settle framing's left anchor. Falls back to the mound hex centre.
function moundHole(){try{if(typeof MAP_RECT!=='undefined'&&typeof START_SPP!=='undefined'&&typeof FAR!=='undefined'&&typeof Q!=='undefined'&&typeof D!=='undefined')return {x:MAP_RECT.x+(FAR.ox+D.x*FAR.s)/START_SPP,y:MAP_RECT.y+(FAR.oy+(D.bottom-28)*FAR.s)/START_SPP};}catch(e){}return {x:HEX.cx,y:HEX.cy}}
// v57: the squirrel's current world position (centre of the frame being
// drawn) — the camera tracks this during play.
function sqPos(now){if(!SQ.path)return null;var i=pathIdx(now);if(i<0)i=0;if(i>=SQ.path.length)i=SQ.path.length-1;var e=SQ.path[i],f=DATA.frames[e.k];if(!f)return null;var o=SQ.off;return {x:f[0]+o.x+e.dx+f[2]/2,y:f[1]+o.y+e.dy+f[3]/2}}
// v61: the FIXED framing — the plate box (DATA.plate, canonical world
// coords) shifted by SQ.off, fit x0.94 x FIX_K. This is the whole scene's
// framing for the entire squirrel scene: the video's baked arc does the
// zooming, so the game camera does not move.
function fixedShot(){const o=SQ.off,P=DATA.plate;const b={x0:P.x+o.x,y0:P.y+o.y,x1:P.x+P.w+o.x,y1:P.y+P.h+o.y};return {x:(b.x0+b.x1)/2,y:(b.y0+b.y1)/2,s:fitS(b,CINE.FIX_K)}}
// ---- v73 (Chris Nov 28, 07:09, after testing v72: "It looks perfect.
// So when the squirrel leaves the scene, I want the camera to go back to
// where it was before it started."): the scene itself is APPROVED —
// frames, plate, acorn and timing are UNTOUCHED. The only change is what
// happens AFTER the scene: the camera goes back to the exact position/zoom
// it had before the cinematic started. The full rest frames (f205-f240,
// 1.5 s of the acorn resting on the surface) still play first; then the
// camera descends (the normal 1.4 s floor change, same as pressing down)
// and glides smoothly back to the recorded pre-scene framing over
// RETURN_S — NO snap cut. Input stays blocked until the camera has
// finished returning. The acorn stays drawn on the surface afterwards
// (it is the future bank position for cp6); the squirrel does not replay.
function cineStart(now){if(C5.cine)return;
 // v73: record the camera + stage BEFORE anything moves, so the return
 // can put the camera back exactly where it was (the underground view,
 // queen on her leaf bed).
 const st=typeof state==='string'?state:'';
 C5.restore={x:lookX,y:lookY,s:spp,state:st};
 C5.fixed=null;
 C5.cine={t0:now,phase:'up',g:null,downT0:0};cineEl().style.display='block';plog('cine:start restore '+st+' '+lookX.toFixed(1)+','+lookY.toFixed(1)+' @'+spp.toFixed(3));
 try{if(st==='underground'||st==='menu'){if(typeof begin==='function')begin('ascending')}}catch(e){}}
function setCam(x,y,s){lookX=x;lookY=y;spp=s;if(typeof cameraBounds==='function')cameraBounds();if(typeof positionTarget==='function')positionTarget();C5.camSet={x:lookX,y:lookY,s:spp}}
// r49: once the player pinches/pans (camera no longer where the scene put it), the scene stops driving the camera for the rest of the scene
function userCam(C){const k=C5.camSet;if(!C.user&&k&&(Math.abs(lookX-k.x)>.5||Math.abs(lookY-k.y)>.5||Math.abs(spp-k.s)>1e-4)){C.user=true;plog('cine: player camera')}return C.user}
function glideStep(G,now){const u=ease(clamp((now-G.t0)/1000/G.dur));if(C5.cine&&C5.cine.user)return u>=1;setCam(G.a.x+(G.b.x-G.a.x)*u,G.a.y+(G.b.y-G.a.y)*u,G.a.s+(G.b.s-G.a.s)*u);return u>=1}
// v73: the return glide — same smoothstep ease as the zoom glide, but it
// ALWAYS drives the camera (the zoom glide stops driving once the player
// takes the camera; the return is what Chris asked for, so it runs to the
// recorded pre-scene framing regardless of C.user).
function returnStep(G,now){const u=ease(clamp((now-G.t0)/1000/G.dur));setCam(G.a.x+(G.b.x-G.a.x)*u,G.a.y+(G.b.y-G.a.y)*u,G.a.s+(G.b.s-G.a.s)*u);return u>=1}
function startReturn(now){const R=C5.restore;C5.cine.g={t0:now,dur:CINE.RETURN_S,a:{x:lookX,y:lookY,s:spp},b:{x:R?R.x:lookX,y:R?R.y:lookY,s:R?R.s:spp}};C5.cine.phase='return';plog('cine:return glide '+C5.cine.g.a.x.toFixed(1)+','+C5.cine.g.a.y.toFixed(1)+' @'+C5.cine.g.a.s.toFixed(3)+' -> '+C5.cine.g.b.x.toFixed(1)+','+C5.cine.g.b.y.toFixed(1)+' @'+C5.cine.g.b.s.toFixed(3))}
function stepCine(now){const C=C5.cine;if(!C)return;const st=typeof state==='string'?state:'';userCam(C);
 if(C.phase==='up'){if(st!=='entered')return;C5.fixed=fixedShot();
  C.g={t0:now,dur:CINE.ZOOM_S,a:{x:lookX,y:lookY,s:spp},b:C5.fixed};C.phase='zoom';plog('cine:fixed spp '+C5.fixed.s.toFixed(3))}
 if(C.phase==='zoom'){warmFrames(); // v57: keep decoding during the glide
  if(glideStep(C.g,now)){C.phase='play';SQ.state='play';SQ.t0=now;SQ.path=null;buildPath();plog('squirrel play')}return}
 if(C.phase==='play'){if(!C.user)setCam(C5.fixed.x,C5.fixed.y,C5.fixed.s); // v61: HOLD the fixed framing — the video's framing is the framing; no tracking, no second zoom. The player can still pinch/pan out (userCam stops the drive, as before).
  if(SQ.state==='done')C.phase='settle';return} // v61: no settle glide — the fixed framing already IS the final view (acorn centred, mound hole in frame). v73 takes over from here: the camera returns.
 // v73: the scene has FULLY played — all 240 frames, including the 36
 // acorn-only rest frames (SQ.state is 'done' only after the path's last
 // entry). The camera goes back to where it was before the scene started:
 // descend first (the normal floor change, same as pressing down), then
 // glide the camera back to the recorded pre-scene framing. The return is
 // a smooth glide, never a snap; input stays blocked until it finishes.
 if(C.phase==='settle'){const R=C5.restore;
  if(R&&(R.state==='underground'||R.state==='menu')&&typeof begin==='function'){try{begin('descending')}catch(e){}C.downT0=now;C.phase='down';plog('cine:return down')}
  else startReturn(now);return}
 if(C.phase==='down'){if(st!=='underground'&&st!=='menu'){if(now-C.downT0>3000){plog('cine:return down timeout, gliding anyway');startReturn(now)}return} // the render loop finishes the 1.4 s floor change and calls begin('underground'); the 3 s fallback covers a stuck descent
  startReturn(now);return}
 if(C.phase==='return'){if(returnStep(C.g,now)){const R=C5.restore;setCam(R.x,R.y,R.s);cineEnd()}return}}
function cineEnd(){const C=C5.cine;if(!C)return;const R=C5.restore;C5.cine=null;cineEl().style.display='none';
 // v73: the camera is back where it was before the scene started. If the
 // build menu was open when the scene triggered, put it back too — the
 // arrival auto-open click that begin('underground') fires during the
 // descent is swallowed by the cineBlock while the cine is up, so the
 // menu is reopened here, once, after input is restored (C5.cine is null,
 // so the click passes through to the build menu).
 if(R&&R.state==='menu'){try{const q=document.querySelector('#queenTarget');if(q)q.click()}catch(e){}}
 plog('cine:end, camera returned ('+state+')')}

// ---- draw (world transform; called from the BASE_QUEEN.drawUp wrapper, after the existing up pass) ----
function drawAcorn(){if(!DATA||!imOk(SQ.REST)||BANK.built||SQ.state==='pre')return;if(SQ.state==='play'){if(!SQ.path||pathIdx(performance.now())<SQ.restAt)return}
 if(imOk(SQ.PLAIN)){const S=BANK.S;ctx.drawImage(SQ.BM_PLAIN||SQ.PLAIN,BANK.x-.52*S,BANK.y-.52*S,S,S);return} // v75: the resting acorn is drawn at BANK.S UNscaled (157.385 world). v74 drew BANK.S x DATA.S = 532 (3.38x too big). The v75 paste is 49 plate px x F=3.24 = 158.76 world, so the paste and the PLAIN match at BANK.S — no size jump at set-down or at restFrame.
 const A=DATA.acorn,o=SQ.off;ctx.drawImage(SQ.BM_REST||SQ.REST,A.tl[0]+o.x,A.tl[1]+o.y,A.wh[0],A.wh[1])}
function drawSquirrel(now){if(!DATA||(SQ.state!=='play'&&SQ.state!=='done'))return;
 if(SQ.state==='play'){if(!SQ.path)buildPath();const i=Math.max(0,pathIdx(now));drawAcorn();if(i>=SQ.path.length)return;
  for(let j=i;j>=Math.max(0,i-6);j--){const e=SQ.path[j],im=SQ.BM[e.k]||SQ.IM[e.k],f=DATA.frames[e.k];if(imOk(im)&&f){const o=SQ.off;const sy=e.sy||1;ctx.drawImage(im,f[0]+o.x+e.dx,f[1]+o.y+e.dy+f[3]*(1-sy),f[2],f[3]*sy);SQ.drawn={i,k:e.k,x:f[0]+o.x+e.dx,y:f[1]+o.y+e.dy,w:f[2],h:f[3]};return}}return}
 drawAcorn()}
function drawUpCP5(now,orig){if(orig)orig(now);drawSquirrel(now)}

// ---- tick (own rAF loop; the base layer has no step hook to borrow) ----
function cp5Tick(now){now=now||performance.now();stepSquirrel(now,0);stepCine(now)}
function loop(now){cp5Tick(now);if(typeof requestAnimationFrame==='function')requestAnimationFrame(loop)}

// ---- init ----
function init(){if(C5.ready)return;if(!DATA){plog('missing CP5_DATA (load cp5-data.js first)');return}
 // Wrap BASE_QUEEN.drawUp so the squirrel/acorn draw in the surface pass
 // (index.html drawSurface, state 'entered', world transform already applied).
 try{if(window.BASE_QUEEN&&typeof BASE_QUEEN.drawUp==='function'&&!BASE_QUEEN.__cp5Wrapped){const u0=BASE_QUEEN.drawUp;BASE_QUEEN.drawUp=guard('drawUp',function(now){drawUpCP5(now,u0)},u0);BASE_QUEEN.__cp5Wrapped=true}}catch(e){plog('drawUp wrap failed '+(e&&e.message))}
 sqLoad();C5.ready=true;plog('cp5 ready (v65 1:1 take1 art, 0.5x frames — Safari memory fix, '+SQ.want+' images)');
 if(typeof requestAnimationFrame==='function')requestAnimationFrame(loop)}

// ---- test helpers (QC / harness). squirrelNow = NP5 openingDemo.squirrelNow ----
function squirrelNow(){sqLoad();C5.force=true;plog('squirrelNow');return SQ.state}

window.cp5={init:guard('init',init),tick:guard('tick',cp5Tick),get ready(){return C5.ready},bank:BANK,sq:SQ,SQUIRREL_AT_BRAINS,SQ_HEXES,pickAcornHex,get acornHex(){return SQ.hex&&SQ.hex.slice()},
 debug:{C5,SQ,BANK,DATA,CINE,buildPath,hexCenter,sqHexFree,pickAcornHex,sceneBox,acornWorld,squirrelNow,sqLoad,beginPlay,moundHole,sqPos,warmFrames,fixedShot,
  get log(){return C5.log},get errs(){return Object.keys(C5.errs)},
  state:()=>({sq:SQ.state,cine:!!C5.cine,phase:C5.cine&&C5.cine.phase,fixed:C5.fixed||null,restore:C5.restore||null,warmed:SQ.BM.filter(Boolean).length,shared:window.CP5_ACORN_HEX||null,acorn:!!BANK.acorn,built:!!BANK.built,loaded:SQ.loaded,want:SQ.want,hex:SQ.hex,x:BANK.x,y:BANK.y,brains:brains()}),
  goUpstairs(){try{if(typeof begin==='function'&&state!=='entered')begin('entered');const h=SQ.hex||pickAcornHex(),c=hexCenter(h[0],h[1]);if(window.openingDemo&&openingDemo.setView)openingDemo.setView({spp:Math.min(MAX_SPP||4,2.4),lookX:c.cx,lookY:c.cy})}catch(e){}}}};
init();
})();
