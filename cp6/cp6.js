// ===================== CP6 (checkpoint 6, SEED MONEY BANK) — v79 =====================
// Port of v1 cp6/cp6.js (Builder 4, Nov 14 2026) onto the BASE LAYER.
// What changed vs v1 (and why — the base layer is NOT bv1):
//  * No eval hook: v1 wired in via window.__cp6Eval + `step` / `startIdea` /
//    `drawQueen` swaps inside the bv1 IIFE. The base layer has no such hook,
//    so this file is self-contained (like cp5.js): it reads brains through
//    window.BASE_TIMERS, drives the queen trip + bank ant intake with its
//    own requestAnimationFrame tick, wraps window.BASE_QUEEN.drawUp for the
//    surface draw and window.BASE_QUEEN.draw for the underground queen
//    during her trip. Nothing in base-layer.js is patched except the two
//    checkpoint-6 seams cp5 itself set the precedent for (cp5.js header:
//    "Nothing in base-layer.js is patched except BRAIN_CAP (8 -> 9) and the
//    ?checkpoint=5 shortcut"): BRAIN_CAP 9 -> 10, and the ?checkpoint=6
//    shortcut (setupCp6Test). cp5.js / cp5-data.js are untouched.
//  * No save system: the base layer has no save, so v1's firstDone
//    persistence (seedBankIdea / seedBankBuilt / acornHex) has no
//    equivalent. Idea + built are session-only, like the squirrel's
//    once-only. A reload starts over (with ?checkpoint=6 the shortcut
//    restores the test state again).
//  * No port-b: v1's bank panel went through portB.openSurface and its
//    bulldozer through port-b. The new build has no port-b, so the bank
//    panel is cp6's own DOM panel (same wording, same rows, same actions:
//    assign / send home / destroy), styled like the base layer's item
//    bubble (.bl-bubble).
//  * No money / hud / flashSeed / coins() in the base layer: v1's seed
//    money lived in index.html's `money` with a coin flight and a
//    top-right pill. The new build counts brain/scout coins in BR.coins
//    (read-only from here — BASE_TIMERS.brain.coins has no setter), with
//    no flight and no HUD. cp6 keeps its own bank wallet (C6.money) and
//    shows ONE number everywhere: total = BR.coins + C6.money. The
//    top-right "seed money N" pill is cp6's own element (v1 CSS, 2.5 s
//    flash); the brain menu's "seed money $ N" pill is overwritten with
//    the total whenever the menu is open. Bank collection adds directly
//    (flash + "+$n" float, v1 §5.8) — no per-coin flight. The brain/scout
//    coin flight (§1.4) was NOT retrofitted: it lives in v1's index.html
//    and was never ported; adding it would touch locked cp2-cp4 code.
//  * No startIdea to swap: v1 intercepted the 10th-brain setTimeout.
//    Here cp6 polls BASE_TIMERS.brain.brains in its tick; on the 9 -> 10
//    transition (idea not yet accepted, bank not built) it starts the
//    idea game 500 ms later. After the bank is built, reaching 10 brains
//    again does NOTHING (no re-trigger, no placeholder ideaBox — the
//    least-invasive fix for spec §8.8; the meter simply sits at 10/10).
//  * The tray card: base-layer renderMenu() rebuilds #emptyTray's
//    innerHTML on every render, so v1's one-time append would be wiped.
//    cp6 re-injects the card from its tick whenever it is missing (trade /
//    hammer tab only — v77, Chris Dec 1: the bank picture lives in the
//    hammer menu), and styles it with the base layer's own card classes
//    (.bl-card/.bl-thumb/.bl-name/.bl-build), not v1's .bvCard. Tapping
//    the card (picture or BUILD) takes the player upstairs to the acorn
//    on its own (v77 — no separate BUILD tap then hex tap).
//  * The brain-button flash: v1 flashed #bvBrainBtn, which does not exist
//    here. The equivalent is one pulse on #queenTarget (tap the queen =
//    the brain menu) when the idea lands. No pop-up, per v1.
//  * The hammer art: only the side strip is loaded. v1 also loaded the
//    front/back strips (QIM.front/back) but never drew them; they are
//    left out of this build entirely (spec §8.9).
//  * INTAKE (spec §8.1 — the v1 gap): nothing in v1 can put an ant inside
//    the bank (bankIn() reads C6.inside, which only the debug stockBank()
//    ever wrote), so stepBank always saw 0 and the bank could never pay.
//    NP5 had the path (assign via the ant menu, BANK_T, toBank -> inBank
//    -> fromBank) but the assign system was never ported. This port
//    implements the simplest faithful equivalent, reusing the base
//    layer's own ant walker (stepAnt walks any ant whose state is 'walk'
//    with a path + cb — cp6 sets those fields and the base layer walks
//    him): the bank panel's "Assign ant" takes the first grown, schooled,
//    idle ant with no job (in the ?checkpoint=6 shortcut: one of the
//    three desk ants; his desk frees — the drawer rule, same as
//    goToTrade), walks him underground to the pipe, 0.6 s gone, up at
//    the hole, walks to the bank door, vanishes inside (state 'gone').
//    "Send home" walks him back out. Cap 4. Bulldoze teleports the
//    inside ants home (they walk out only on "Send home").
//  * Placement: tapping the card takes the player upstairs to the acorn
//    on its own (v77 — Chris Dec 1: auto-upstairs), then the player taps
//    the acorn hex. Only the acorn hex is accepted; other taps are
//    swallowed. The camera is FREE while placing (v79 — Chris Dec 1):
//    the player can zoom out and look around before tapping the acorn;
//    BASE_PLACING is NOT held (it would freeze the camera), and only a
//    real tap (<12 px) places — a camera drag can never place by accident.
//    The bank is a ONE-TIME build (v77): once built the card
//    is gone forever — bulldozing returns the acorn but never re-offers
//    the bank, so it can never be built again.
//  * The queen trip reuses v1's numbers verbatim: GONE_S 0.6, BUILD_S 5,
//    QW speed/stride, QH 6 frames 400x340 @ 8 fps, bankPt fractions,
//    draw transform (x-.52S, y-.52S, S, S). The bank fades in UNDER the
//    covering cloud over the last 1.7 s of the hammer (v1 buildCover().room,
//    v79) — the old 900 ms post-build fade is already done by then.
//    EVERY_S, PER_ANT and the shared BANK object come from cp5.
//  * Payout (v77 — Chris Dec 1): the bank pays a FLAT $5 every 120 s,
//    no ants needed. The assign feature stays (ants can still be put
//    inside), but it no longer gates the timer or the payout.
//  * The idea game (v79 — Chris Dec 1): THREE BRAINS, the illusion of
//    choice — the player taps any one of the three brains and the SAME
//    idea is revealed. The reveal is smooth, in three beats (arrow-game.js):
//    the picked BRAIN flies to the centre and grows (its own pop), then
//    CROSS-FADES into the Seed Money Bank picture at the SAME size (the
//    idea came from the brain), then the BANK grows bigger at the centre.
//    No instant brain -> bank swap. The player never knows all three give
//    the same idea. v78's pop showed the bank picture directly (no brain
//    in the pop); that was a misread, corrected here.
//  * The build cloud (v79 — Chris Dec 1): the queen's 5 s hammer runs
//    under a WAY BIGGER cloud that COVERS the acorn — v1's drawBuildCloud
//    (the 5x4 radial-gradient cover, base-layer.js:3430), not just the
//    dustAt puffs. v78's dustAt alone was only PART of the cloud (the
//    acorn stayed visible through the sparse puffs). The cover grows in
//    over 0.45 s, hides the acorn while it fades into the bank, and clears
//    over the last 1.7 s as the bank fades in underneath it (buildCover).
//    The queen hammers IN FRONT of her own cloud (v1: she digs in front
//    of the cloud).
// Classic script, one global: window.cp6. No ES modules, no CDN.
(function(){'use strict';
const C6={ready:false,errs:{},log:[],idea:{bank:false},builtOnce:false,inside:[],picking:false,money:0,game:null,sched:false,seenBrains:0,panel:false,panelArmed:false,transit:[]};
const URLQ=new URLSearchParams(location.search);
const _src=(document.currentScript&&document.currentScript.src)||'';
const BASE=window.CP6_BASE||((_src.replace(/[^/]+$/,'')||'cp6/')+'assets/');
let lastNow=0,lastDt=0;
function plog(t){C6.log.push(t);if(C6.log.length>400)C6.log.shift()}
function guard(name,fn,fb){return function(){try{return fn.apply(this,arguments)}catch(e){const k=name+':'+(e&&e.message);if(!C6.errs[k]){C6.errs[k]=1;console.warn('[cp6] '+name+' failed (kept running): '+(e&&e.stack||e))}if(fb)return fb.apply(this,arguments)}}}
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function imOk(im){return !!(im&&((im.naturalWidth||im.width)>0)&&!im.bad)}
function loadIm(src){const im=new Image();im.decoding='async';im.onload=()=>{im.ok=1};im.onerror=()=>{im.bad=1;console.warn('[cp6] image failed: '+src)};im.src=src;return im}

// NP5 BANK is shared with CP5 (same object). Fallback only if CP5 is not on the page.
const BANK=(window.cp5&&cp5.bank)||{built:false,acorn:false,hex:null,x:0,y:0,S:157.385,t:0,ready:0,EVERY_S:120,PER_ANT:5,builtT:0};
const CAP_BANK=4;
const QW={N:16,STRIDE:2.6103,SPEED:40*69*0.175/26.1};
const QH={FPS:8,N:6,HIT:4,ay:234,ax:{side:200}};
const GONE_S=0.6,BUILD_S=5;
const BANK_IM=loadIm(BASE+'bank/bank_house_cutout_dollar.png');
const QIM={side:loadIm(BASE+'hammer-q2/queen_hammer_side_strip_v2.png')};
const IDEA_PIC=BASE+'bank/bank_house_cutout_dollar.png';
// v83 (parent's browser eyeball of live v82, Dec 2 — the bank picture was
// STILL small in the card): v82's "ink" count was misleading — it counted
// the DARK DIRT/TWIG MOUND below the house as part of the picture, so the
// HOUSE (the pod) itself still rendered only ~79x59px on the phone, about
// half the Globe's height. The house is a wide, low sideways acorn
// (550x412, 1.33:1) sitting in the upper-middle of the frame with the mound
// below it. v83 crops to the HOUSE POD ONLY — the mound is masked out
// (below the house's lower edge: acorn curve / door bottom / cap bottom,
// measured from the real PNG) and the house fills the card's picture area
// (fills the width). The house is as large as the card allows; its height
// is capped by its wide shape in the narrow card (~66px on the phone vs
// the Globe's ~100px) — that is the shape, not the crop. Same artwork, no
// redrawing; the idea-game reveal pop and the in-game bank draw still use
// IDEA_PIC / BANK_IM (the full original), unchanged.
const CARD_PIC=BASE+'bank/bank_house_cutout_dollar_house.png?v=83';
const QB={step:null,t:0,path:[],wf:0,face:1,ht0:0};
// Kid walk frames for the bank ant above ground (base layer draws ants
// only underground; cp6 draws the ant walking from the hole to the door).
// Same art + anchor + scale as base-layer drawKidWalk (side_00..15,
// anchor [36,46], sc = KW*(m*WALK_F/KID_SCALE), KW = HEX.w/791).
const KID_SIDE={};
function kidSide(n){const k=n%16;if(!KID_SIDE[k])KID_SIDE[k]=loadIm('assets/kid/kid-frames/kid50/side_'+String(k).padStart(2,'0')+'.png');return KID_SIDE[k]}

function bank(){return BANK}
function hexCenter(q,r){const HR=HEX.w/2,HT=HEX.w*Math.sqrt(3)/4;return {cx:HEX.cx+1.5*HR*q,cy:HEX.cy+2*HT*(r+q/2)}}
function bankPt(k){const S=BANK.S,x0=BANK.x-.52*S,y0=BANK.y-.52*S;
 if(k==='door')return {x:x0+520/1024*S,y:y0+604/1024*S};
 if(k==='walk')return {x:x0+452/1024*S,y:y0+790/1024*S};
 if(k==='hammer')return {x:x0+300/1024*S,y:y0+760/1024*S};
 if(k==='bub')return {x:BANK.x+6,y:y0+250/1024*S};
 return {x:BANK.x,y:BANK.y}}
function routeUpCp6(sx,sy,dx,dy){return (typeof window!=='undefined'&&window.BASE_ROUTE_UP)?window.BASE_ROUTE_UP(sx,sy,dx,dy):[{x:dx,y:dy}]} // v113: upstairs journeys walk around the mound/seeds/bank (base-layer router; bank excluded for its own door/walk/hammer targets)
function routeQueenCp6(sx,sy,dx,dy){return (typeof window!=='undefined'&&window.BASE_ROUTE_QUEEN)?window.BASE_ROUTE_QUEEN(sx,sy,dx,dy):[{x:dx,y:dy}]} // v115: the queen's underground leg to the pipe walks around every item, body and all
function bankAtWorld(w){if(!BANK.built)return false;return Math.hypot((w.x-BANK.x-4)/(BANK.S*.36),(w.y-BANK.y-2)/(BANK.S*.3))<=1}
function queenUp(){return QB.step==='up'||QB.step==='hammer'||QB.step==='back'}
function bankIn(){return C6.inside}
// v110 (Chris, Dec 11): ACCOUNTANTS work in the bank, max 4. Base bank is
// flat $5 every 120 s. Each accountant inside adds +$5 and shortens the
// interval by 15 s: 0=$5/120s, 1=$10/105s, 2=$15/90s, 3=$20/75s, 4=$25/60s.
function accountantCount(){return C6.inside.filter(function(a){return a&&a.job==='accountant'}).length}
function bankSpec(n){const c=Math.max(0,Math.min(CAP_BANK,n==null?accountantCount():n));return {accountants:c,payout:BANK.PER_ANT+5*c,interval:BANK.EVERY_S-15*c}}
function bankInterval(){return bankSpec().interval}
function bankPayout(){return bankSpec().payout}
function qSheetS(){return (typeof QUEEN_DOWN_W==='number'?QUEEN_DOWN_W:27.5)*(104/200)/207}
function qUnderW(){return (typeof QUEEN_UNDER_W==='number'?QUEEN_UNDER_W:34.36)}
function dustK(){const HT=HEX.w*Math.sqrt(3)/4;return 2*HT*1.05/147}
// v1 dustAt (v1 index.html:1060) — the build-cloud dust, ported verbatim.
// 25 tan/brown ellipses, bank-wide, fading in over 0.3 s and out over
// the last 0.45 s of the build. The base layer exposes no dust, so cp6
// carries its own faithful copy (v78 — Chris Dec 1: the dust cloud was
// missing while the queen hammered the bank).
function dustAt(t,wx,wy,dur,k){const fade=Math.min(1,t/.3,(dur-t)/.45);if(fade<=0)return;ctx.save();ctx.translate(wx,wy);ctx.scale(k,k);for(let i=0;i<25;i++){let p=((t*.65+i*.137)%1),a=i*2.399;let x=Math.cos(a)*p*120,y=-Math.sin(p*Math.PI)*80+(i%4)*7;let r=(20+p*22)*(1-p*.3);ctx.globalAlpha=clamp(fade)*(.16+.18*(1-p));ctx.fillStyle=['#bc9869','#c9ac7e','#9b784c'][i%3];ctx.beginPath();ctx.ellipse(x,y,r,r*.75,0,0,Math.PI*2);ctx.fill()}ctx.restore()}
// v1 build cloud (v1 index.html:388 + 1061-1065, the base layer's
// drawBuildCloud, base-layer.js:2889 + 3430): the cover grows in over
// 0.45 s, holds, then clears over the last 1.7 s as the item fades in
// underneath it (buildCover().room). v79 (Chris Dec 1): the dustAt puffs
// alone were only PART of the cloud — the acorn stayed visible through
// them. This 5x4 grid of big opaque radial-gradient blobs is the WAY
// BIGGER cloud that COVERS the acorn while it fades into the bank.
// Sizing: v1's room cloud is ~1x the room; the bank is small, so cp6's
// cloud is ~2x the bank (hw = hh = 0.8*S) — clearly bigger than the
// acorn, with the opaque core of every blob overlapping the acorn rect.
const BUILD_FX={REVEAL_S:1.7,GROW_S:0.45,COLS:['188,152,105','201,172,126','155,120,76']};
const easeFn=(typeof ease==='function')?ease:function(t){return t*t*(3-2*t)};
function buildCover(tt){const out=easeFn(clamp((tt-(BUILD_S-BUILD_FX.REVEAL_S))/BUILD_FX.REVEAL_S));return {cover:easeFn(clamp(tt/BUILD_FX.GROW_S))*(1-out),room:out}}
function drawBuildCloud(tt){const c=buildCover(tt);
 if(c.cover>0.002){const cx=BANK.x,cy=BANK.y,hw=BANK.S*0.8,hh=BANK.S*0.8;
  ctx.save();for(let j=0;j<5;j++)for(let i=0;i<4;i++){const n=j*4+i,ph=tt*1.3+n*1.7,x=cx+(-1+2*(i+.5)/4)*hw*.82+Math.sin(ph)*4,y=cy+(-1+2*(j+.5)/5)*hh*.86+Math.cos(ph*.8)*4,R0=Math.max(hw,hh)*(.62+.06*Math.sin(ph*1.1));
   const g=ctx.createRadialGradient(x,y,0,x,y,R0),col=BUILD_FX.COLS[n%3],a=c.cover;g.addColorStop(0,'rgba('+col+','+(.96*a).toFixed(3)+')');g.addColorStop(.55,'rgba('+col+','+(.82*a).toFixed(3)+')');g.addColorStop(1,'rgba('+col+',0)');
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,R0,0,Math.PI*2);ctx.fill()}ctx.restore()}
 dustAt(tt,BANK.x,BANK.y+20,BUILD_S,dustK()*.8)}
// v1 HOLE_UP / EMERGE_UP, from the opening's own numbers (the mound door
// and the spot just out of it) — same formula as base-layer SCOUT_HOLE_UP
// / SCOUT_EMERGE_UP, which live inside its IIFE. BASE_TEST._scoutHoleUp
// is the same hole, used when the globals are not in scope (harness).
function holeUp(){try{if(window.BASE_TEST&&BASE_TEST._scoutHoleUp)return BASE_TEST._scoutHoleUp()}catch(e){}
 try{if(typeof MAP_RECT!=='undefined'&&typeof START_SPP!=='undefined'&&typeof FAR!=='undefined'&&typeof Q!=='undefined'&&typeof D!=='undefined')
  return {x:MAP_RECT.x+(FAR.ox+D.x*FAR.s)/START_SPP,y:MAP_RECT.y+(FAR.oy+(D.bottom-28)*FAR.s)/START_SPP}}catch(e){}
 return {x:HEX.cx,y:HEX.cy}}
function emergeUp(){try{if(typeof MAP_RECT!=='undefined'&&typeof START_SPP!=='undefined'&&typeof FAR!=='undefined'&&typeof Q!=='undefined'&&typeof D!=='undefined')
  return {x:MAP_RECT.x+(FAR.ox+(2*Q.x-D.x)*FAR.s)/START_SPP,y:MAP_RECT.y+(FAR.oy+(2*Q.y-(D.bottom-28))*FAR.s)/START_SPP}}catch(e){}
 const h=holeUp();return {x:h.x+12,y:h.y+22}}
function appearPt(){try{if(typeof APPEAR==='object'&&APPEAR)return {x:APPEAR.x,y:APPEAR.y}}catch(e){}return holeUp()}
function bubbleR(){try{const pxw=spp*view.s;return Math.max(19,Math.min(30,HEX.w*pxw*0.13))/pxw}catch(e){return 8}}
function screenPos(x,y){try{const c=worldToCanvas(x,y);const panY=(typeof pan!=='undefined'?pan:0);return {x:view.x+c.x*view.s,y:view.y+(c.y-panY)*view.s}}catch(e){return {x:0,y:0}}}
function brains(){try{return (window.BASE_TIMERS&&BASE_TIMERS.brain&&BASE_TIMERS.brain.brains)|0}catch(e){return 0}}
function brainCoins(){try{return (window.BASE_TIMERS&&BASE_TIMERS.brain&&BASE_TIMERS.brain.coins)|0}catch(e){return 0}}
function totalMoney(){return brainCoins()+C6.money}
function kids(){try{return (window.BASE_TEST&&BASE_TEST.kids)||[]}catch(e){return []}}

// ---- seed-money HUD (v1 #seedHud, 2.5 s flash) + brain-menu pill sync ----
// v1: "seed money <b>N</b>", top right beside the floor arrows, opacity 0
// by default, .on while flashing. The brain menu's own pill ("seed money
// $ N", v62 green $) is the base layer's; cp6 overwrites its amount with
// the total whenever the menu is open (the base layer's updateSeedPill
// writes BR.coins on open — cp6's tick runs after it and corrects it).
let seedHudEl=null,seedHudT=null;
function seedHudCss(){if(document.getElementById('cp6SeedCss'))return;const st=document.createElement('style');st.id='cp6SeedCss';
 st.textContent='#seedHud{position:absolute;z-index:6;top:calc(16px + env(safe-area-inset-top,0px));right:calc(84px + env(safe-area-inset-right,0px));padding:5px 10px;border-radius:12px;background:rgba(40,30,20,.62);color:#ffe38a;font:700 15px/1.2 \'BM3 Sans\',\'DejaVu Sans\',sans-serif;pointer-events:none;opacity:0;transition:opacity .6s}#seedHud.on{opacity:1;transition:opacity .15s}#seedHud b{color:#fff}#seedHud.pop{animation:cp6pop .3s ease}@keyframes cp6pop{0%{transform:scale(1)}40%{transform:scale(1.12)}100%{transform:scale(1)}}'
  +'#cp6Cancel{position:absolute;z-index:7;left:50%;bottom:18px;transform:translateX(-50%);border:0;border-radius:10px;background:linear-gradient(180deg,#a93226,#7e241b);color:#fff;font-size:15px;font-weight:700;padding:10px 16px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.5)}'
  +'#cp6Toast{position:absolute;z-index:9;left:50%;bottom:70px;transform:translateX(-50%);padding:8px 14px;border-radius:12px;background:rgba(40,30,20,.85);color:#f3e6c8;font:700 14px/1.3 \'BM3 Sans\',\'DejaVu Sans\',sans-serif;pointer-events:none;opacity:0;transition:opacity .3s;white-space:nowrap;max-width:92vw;overflow:hidden;text-overflow:ellipsis}#cp6Toast.on{opacity:1}'
  +'#cp6Flash{animation:cp6qflash .9s ease}@keyframes cp6qflash{0%{filter:brightness(1)}30%{filter:brightness(1.9)}100%{filter:brightness(1)}}';
 document.head.appendChild(st)}
function ensureSeedHud(){seedHudCss();if(seedHudEl)return seedHudEl;const g=(typeof game!=='undefined'&&game)||document.querySelector('#game');if(!g)return null;
 seedHudEl=document.createElement('div');seedHudEl.id='seedHud';g.appendChild(seedHudEl);return seedHudEl}
function flashSeed(){const el=ensureSeedHud();if(!el)return;el.innerHTML='seed money <b>'+totalMoney()+'</b>';el.classList.add('on');el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');
 if(seedHudT)clearTimeout(seedHudT);seedHudT=setTimeout(function(){el.classList.remove('on')},2500)}
function syncBrainPill(){try{if(!window.BrainMenu3||!BrainMenu3.isOpen)return;const els=BrainMenu3.root.querySelectorAll('.smAmt');for(let i=0;i<els.length;i++){const t=String(totalMoney());if(els[i].textContent!==t)els[i].textContent=t}}catch(e){}}
// v97 (Chris, Dec 6): the GREEN $ earning cue — a green "$" that shines
// for ~1 s above the bank when it pays $5, so the player sees where the
// money came from. Green is the seed-money colour (#58d64d). Same DOM-float
// pattern as floatTxt (gold), but green, bigger, 1 s pop+fade.
function floatCoin(wx,wy){const g=(typeof game!=='undefined'&&game)||document.querySelector('#game');if(!g)return;if(window.ANT_SOUND&&ANT_SOUND.register)ANT_SOUND.register();const s=screenPos(wx,wy);
 const d=document.createElement('div');d.textContent='$';
 d.style.cssText="position:absolute;left:"+s.x+"px;top:"+s.y+"px;transform:translate(-50%,-50%) scale(1);z-index:9460;pointer-events:none;color:#58d64d;font:800 26px/1 'BM3 Sans','DejaVu Sans',sans-serif;text-shadow:0 0 10px #58d64d,0 2px 3px #000;transition:opacity 1s,margin-top 1s,transform .3s";
 g.appendChild(d);requestAnimationFrame(function(){d.style.transform='translate(-50%,-50%) scale(1.25)';d.style.opacity='0';d.style.marginTop='-32px'});setTimeout(function(){if(d.parentNode)d.parentNode.removeChild(d)},1000)}
function floatTxt(t,wx,wy){const g=(typeof game!=='undefined'&&game)||document.querySelector('#game');if(!g)return;const s=screenPos(wx,wy);
 const d=document.createElement('div');d.textContent=t;
 d.style.cssText="position:absolute;left:"+s.x+"px;top:"+s.y+"px;transform:translate(-50%,-50%);z-index:9460;pointer-events:none;color:#ffe38a;font:800 20px/1 'BM3 Sans','DejaVu Sans',sans-serif;text-shadow:0 2px 3px #000,0 0 6px #000a;transition:opacity .6s,margin-top .6s";
 g.appendChild(d);requestAnimationFrame(function(){d.style.opacity='0';d.style.marginTop='-28px'});setTimeout(function(){if(d.parentNode)d.parentNode.removeChild(d)},700)}
let toastT=null;
function toast(t){const g=(typeof game!=='undefined'&&game)||document.querySelector('#game');if(!g)return;let el=document.getElementById('cp6Toast');
 if(!el){el=document.createElement('div');el.id='cp6Toast';g.appendChild(el)}el.textContent=t;el.classList.add('on');
 if(toastT)clearTimeout(toastT);toastT=setTimeout(function(){el.classList.remove('on')},2200)}

// ---- queen walk (v1 qWalk, same speed/stride) ----
function qWalk(dt,done){let left=QW.SPEED*dt;while(left>1e-9&&QB.path.length){const p=QB.path[0],dx=p.x-queen.x,dy=p.y-queen.y,d=Math.hypot(dx,dy);if(Math.abs(dx)>.05)QB.face=dx<0?-1:1;const st=Math.min(left,d);if(d>1e-6){queen.x+=dx/d*st;queen.y+=dy/d*st;QB.wf+=st/(QW.STRIDE*qSheetS())}left-=st;if(st>=d-1e-6)QB.path.shift()}if(!QB.path.length&&done)done()}

// NP5 item 24: the queen walks out and hammers the acorn into the Seed Money Bank on that hex.
function startQueenBank(){if(QB.step||BANK.built)return false;
 if(!BANK.hex){const h=sharedHex(),c=hexCenter(h[0],h[1]);BANK.hex=h.slice();BANK.x=c.cx;BANK.y=c.cy}
 const appear=appearPt();
 // v137 (Chris, Dec 13): the journey starts from where the QUEEN is
 // (downstairs), never from where the PLAYER is looking. The old code
 // keyed on the player's floor: selecting the bank while looking at the
 // grass teleported her to the hole and she glitched across the surface
 // while she should still have been walking downstairs. Now she always
 // walks downstairs to the pipe first (drawn only downstairs), emerges
 // at the mound, then walks to the acorn.
 QB.step='toPipe';QB.t=0;QB.path=(typeof window!=='undefined'&&window.BASE_ROUTE_HOLE)?window.BASE_ROUTE_HOLE(queen.x,queen.y,1,true):routeQueenCp6(queen.x,queen.y,appear.x,appear.y) // v151 upstairs in front to black circle hole, no cutout // v115: around items to the pipe, never through them
 plog('queenBank hex='+(BANK.hex&&BANK.hex.join(',')));return true}

function stepQueenBank(dt,now){if(!QB.step)return;QB.t+=dt;
 const hole=holeUp(),emerge=emergeUp();
 if(QB.step==='toPipe'){qWalk(dt,function(){QB.step='gone';QB.t=0})}
 else if(QB.step==='gone'){if(QB.t>=GONE_S){queen.x=hole.x;queen.y=hole.y;QB.step='up';QB.t=0;const hp=bankPt('hammer');QB.path=routeUpCp6(hole.x,hole.y,hp.x,hp.y)}} // v113
 else if(QB.step==='up')qWalk(dt,function(){QB.step='hammer';QB.t=0;QB.ht0=now;QB.face=1});
 else if(QB.step==='hammer'){if(QB.t>=BUILD_S){BANK.built=true;BANK.builtT=now-900;BANK.acorn=false;markBuilt();QB.step='back';QB.t=0;const wp=bankPt('walk');QB.path=[wp].concat(routeUpCp6(wp.x,wp.y,hole.x,hole.y));plog('bankBuilt on hex '+(BANK.hex&&BANK.hex.join(',')))}} // v79: builtT is 900 ms in the past — the bank already faded in under the cloud during the last 1.7 s of the hammer, so the post-build fade is done.
 else if(QB.step==='back')qWalk(dt,function(){QB.step='down';QB.t=0});
 else if(QB.step==='down'){if(QB.t>=GONE_S){const appear=appearPt();queen.x=(typeof BC!=='undefined'&&BC.HOLE_W)?BC.HOLE_W.x:appear.x;queen.y=(typeof BC!=='undefined'&&BC.HOLE_W)?BC.HOLE_W.y:appear.y;QB.step=null; // v144 emerge at door, queenHome routes out
  // v84 (Chris Dec 2 — "How come the queen doesn't go back in the bed after building the seed money bank?"): the bank build never sent her home — she just stood at the entrance, and the brain timer only runs while she rests idle on the bed, so she could never earn another brain. Every other queen action ends with the base layer's queenHome(), so she walks back to the leaf bed and settles on it. queenHome is the base layer's own mechanism (queenTo + stepQueen + QN.cb); cp6 only calls it — it does not walk her itself and never sets queen.x/y for the walk home. (queenHome lives inside the base-layer IIFE, so v84 exposes it on window.BASE_QUEEN — one additive line, no behaviour change for checkpoints 1-5.)
  try{if(window.BASE_QUEEN&&typeof BASE_QUEEN.queenHome==='function')BASE_QUEEN.queenHome(function(){plog('queenBank done: queen home on bed')});else plog('queenBank done: queenHome missing — queen at entrance')}catch(e){plog('queenHome failed '+(e&&e.message))}}}
 if((typeof state==='string')&&state==='underground'&&typeof positionTarget==='function')positionTarget()}

function drawQueenBank(now){if(!queenUp())return;const s=qSheetS();let a=1;
 const hole=holeUp();if(QB.step==='up'&&QB.path.length>1&&hole)a=clamp(Math.hypot(queen.x-hole.x,queen.y-hole.y)/10);
 ctx.save();ctx.globalAlpha*=a;
 if(QB.step==='hammer'){
  // v79 (Chris Dec 1): the WAY BIGGER covering cloud FIRST — it covers
  // the acorn and the bank fading in underneath it. The queen hammers IN
  // FRONT of her own cloud (v1: she digs in front of the cloud), so her
  // strip is drawn after it.
  drawBuildCloud(QB.t);
  const im=QIM.side;if(imOk(im)){const f=Math.floor((now-QB.ht0)/1000*QH.FPS)%QH.N;ctx.translate(queen.x,queen.y);if(QB.face>0)ctx.scale(-1,1);ctx.drawImage(im,f*400,0,400,340,-QH.ax.side*s,-QH.ay*s,400*s,340*s)}ctx.restore();
  return}
 // walk: the opening's locked walk strip (already loaded as art.walk)
 if(typeof sprite==='function'&&typeof art==='object'&&art.walk){sprite(art.walk,Math.floor(QB.wf)%16,16,queen.x,queen.y,qUnderW(),a,QB.face>0);ctx.restore();return}
 ctx.restore()}

function drawBank(now){if(!imOk(BANK_IM))return;const S=BANK.S;let a=1;
 // v79 (Chris Dec 1): the bank fades in UNDER the covering cloud during
 // the last 1.7 s of the hammer (v1 buildCover().room) — the cloud hides
 // the acorn -> bank transition, then clears to reveal the bank. Before
 // that it is invisible (alpha 0). After the hammer it is fully opaque
 // (builtT is set 900 ms in the past at completion, so the old 900 ms
 // post-build fade is already done).
 if(QB.step==='hammer'){a=buildCover(QB.t).room;if(a<=0)return}
 else{if(!BANK.built)return;if(BANK.builtT&&now-BANK.builtT<900)a=clamp((now-BANK.builtT)/900)}
 ctx.save();ctx.globalAlpha*=a;ctx.drawImage(BANK_IM,BANK.x-.52*S,BANK.y-.52*S,S,S);ctx.restore()}
// v77 (Chris Dec 1): flat $5 every 120 s — no ants needed. The assign
// feature stays, but it no longer gates the timer or the payout.
function lvl205(a){return window.BASE_LEVEL?BASE_LEVEL.lvl(a):0}
function isAuto205(a){return !!(window.BASE_LEVEL&&BASE_LEVEL.isAuto(a))}
function levelOutAnt(){return C6.transit.find(function(a){return a&&a.bank&&a.bank.state==='levelOut'})||null}
function exitForLevel205(a){ // v205: ready to level -> comes OUTSIDE, stands by the bank, green arrow above him
 const ix=C6.inside.indexOf(a);if(ix>=0)C6.inside.splice(ix,1);
 if(C6.transit.indexOf(a)<0)C6.transit.push(a);
 a.hidden=false;a.bank=a.bank||{};const d=bankPt('door');a.x=d.x;a.y=d.y;a.bank.state='levelOut';
 const w=bankPt('walk');a.state='walk';a.path=[{x:w.x+34,y:w.y+26}];a.cb=function(){a.state='idle';a.path=[];a.cb=null};
 plog('accountant '+a.id+' outside bank for level-up (inside accountants '+accountantCount()+')')}
function returnFromLevel205(a){if(!a||!a.bank||a.bank.state!=='levelOut')return false;
 a.bank.state='door';const d=bankPt('door');a.state='walk';a.path=[{x:d.x,y:d.y}];a.cb=function(){antAtDoor(a)};return true}
function stepBank(dt){if(!BANK.built)return;
 // v205 (Chris, Dec 26): automation earned per accountant (5 level-ups).
 // Only a level-5 accountant inside auto-collects; otherwise bubble waits
 // for the player's tap. One accountant out for level-up at a time.
 if(BANK.ready){if(C6.inside.some(function(a){return a.job==='accountant'&&isAuto205(a)})){if(BANK.autoT==null)BANK.autoT=1.5;BANK.autoT-=dt;if(BANK.autoT<=0){BANK.autoT=null;collectBank()}}else BANK.autoT=null;return}
 BANK.t+=dt;const spec=bankSpec();if(BANK.t>=spec.interval){BANK.t=0;BANK.ready=spec.payout;BANK.autoT=null}}
function collectBank(){if(!BANK.ready)return 0;const v=BANK.ready;BANK.ready=0;BANK.t=0;BANK.autoT=null;
 // v205 round credit: lowest-level accountant inside (one out at a time;
 // if one is already out waiting, no new credit until he is pressed back in)
 try{if(window.BASE_LEVEL&&!levelOutAnt()){const cand=C6.inside.filter(function(a){return a.job==='accountant'&&!a.levelPending&&lvl205(a)<5}).sort(function(x,y){return lvl205(x)-lvl205(y)})[0];
  if(cand&&BASE_LEVEL.credit(cand))exitForLevel205(cand);}}catch(e){}
 try{C6.money+=v;flashSeed();syncBrainPill();
  const p=bankPt('bub');floatCoin(p.x,p.y); // v97: GREEN $ above the bank — it earned $5 (replaces the gold "+$5", the seed HUD still flashes the new total)
  if(window.BASE_MENU_REFRESH)window.BASE_MENU_REFRESH()}catch(e){} // v97: the balance changed, refresh the BUILD buttons
 plog('bank collect $'+v+' (wallet bank '+C6.money+', brain coins '+brainCoins()+')');return v}

// Chris 11:20 AM ET: the TENTH collected brain (BR.brains / IDEA_NEED) gives the seed money bank idea.
// No queen-level counter. No auto-start: after the idea the bank appears in the build menu; the player
// picks it, is offered only the acorn hex (window.CP5_ACORN_HEX), then the existing queen-hammer sequence runs.
function markIdea(){plog('idea: seed bank accepted')}
function markBuilt(){C6.builtOnce=true;removeBankCard();plog('bank built')}
function sharedHex(){const h=window.CP5_ACORN_HEX||(window.cp5&&cp5.acornHex)||(window.cp5&&cp5.pickAcornHex&&cp5.pickAcornHex());return h?h.slice():[2,-2]}
function ensureBankHex(){const h=sharedHex();BANK.hex=h.slice();const c=hexCenter(h[0],h[1]);BANK.x=c.cx;BANK.y=c.cy}

// CP5-4 (Chris 1:04 PM ET): no word pop-up. The idea card is gone; the brain-button flash is the only cue.
// Here the brain button is the queen herself (tap queen -> brain menu), so the flash is one pulse on #queenTarget.
function acceptIdea(){if(C6.idea.bank)return;C6.idea.bank=true;markIdea();plog('idea: seed money bank (10th brain)');
 try{syncBrainPill();seedHudCss();const q=document.querySelector('#queenTarget');if(q){q.style.animation='';void q.offsetWidth;q.style.animation='cp6qflash .9s ease';setTimeout(function(){q.style.animation=''},950)}}catch(e){}
 showBankCard()}
// v77 (Chris Dec 1): the bank picture lives in the HAMMER (trade) menu,
// and the build menu is usually always open — so when the idea lands,
// open the menu and show the hammer tab with the bank card in it.
function showBankCard(){
 try{
  const q=document.querySelector('#queenTarget');if(q)q.click(); // open the build menu (programmatic click passes through)
  const tab=document.querySelector('#emptyTray [data-tab="trade"]');
  if(tab)tab.click(); // hammer tab
  else{const qt=document.querySelector('#emptyTray [data-tab="queen"]');if(qt)qt.click()}
 }catch(e){}
 injectBankCard()}
// Chris 12:18 PM ET: the idea comes ONLY from the old three-brain idea game (tapping the 10th brain bubble -> startIdea), never on its own.
function offerIdea(){}
// NP5 dfc7b054 startIdeaGame (index.html 1462-1465), ported: the OLD arrow idea game with 3 brains (assets/minigame/arrow-game.js, its own art);
// first round = every brain is the Seed Money Bank.
// NOTE on the meter: v1 reset BR.brains to 0 on completion, but the new
// build exposes BR read-only (BASE_TIMERS.brain), so after the idea game
// brains stay at 10: the meter sits at 10/10, no more brain bubbles, no
// placeholder. The bank becomes the coin source. That is the documented
// least-invasive post-bank behaviour (spec §8.8) — nothing re-triggers.
function startIdeaGame(){if(C6.idea.bank||BANK.built||C6.game||typeof startArrowGame!=='function')return null;
 try{closeBuildMenu()}catch(e){}
 noCaption();C6.game=startArrowGame('Queen',function(r){const id=r&&r.id;C6.game=null;C6.lastGame=r;plog('idea game done: '+(id||r));
  if(id==='seedbank')acceptIdea()},{container:(typeof game!=='undefined'&&game)||document.querySelector('#game'),brains:3,ids:['seedbank','seedbank','seedbank'],popImg:IDEA_PIC}); // v78: the SPOTS are 3 brains (illusion of choice); the REVEAL — the pop at the centre — is the bank picture
 plog('idea game: 3 brains');return C6.game}
// CP5-4: the old idea game's 'Queen had an idea!' words (.ag-cap, locked arrow-game.js untouched) are hidden by a CSS rule; the brain still pops.
function noCaption(){if(document.getElementById('cp6NoCap'))return;const st=document.createElement('style');st.id='cp6NoCap';st.textContent='.ag-cap{display:none!important}';document.head.appendChild(st)}
function closeBuildMenu(){const m=document.querySelector('#buildMenu');if(m)m.classList.remove('open');
 try{if(typeof state==='string'&&state==='menu'){state='underground';if(typeof syncFloors==='function')syncFloors()}}catch(e){}}
// ---- Chris 12:18 + 12:20 PM ET: tap the ACORN (above ground) -> the queen's build menu with the bank card; tap the BUILT bank -> the bank
// panel (cp6's own, same wording as v1's port-b panel). The build menu is the queen's *downstairs* menu, so the camera goes down to it. ----
function openBuildMenuFromAcorn(){if(!C6.idea.bank||BANK.built||QB.step){plog('acorn tap: '+(C6.idea.bank?'busy':'no idea yet'));return false}
 C6.menuWait=performance.now();try{if(state==='entered'&&typeof begin==='function')begin('descending')}catch(e){}plog('acorn tap: build menu');return true}
function stepMenuWait(){if(!C6.menuWait)return;if(performance.now()-C6.menuWait>8000){C6.menuWait=0;return}
 if(state!=='underground')return;C6.menuWait=0;try{if(typeof queenTarget!=='undefined'&&queenTarget)queenTarget.click();injectBankCard()}catch(e){plog('menu open failed '+e.message)}}
function hitAcorn(w){if(!BANK.acorn||BANK.built)return false;return hitAcornHex(w)}
function mmss(t){t=Math.max(0,Math.ceil(t));return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')}
function openBankPanel(){if(!BANK.built)return false;C6.panel=true;renderBankPanel();plog('bank panel');return true}
function closeBankPanel(){C6.panel=false;C6.panelArmed=false;const el=document.getElementById('cp6BankPanel');if(el&&el.parentNode)el.parentNode.removeChild(el)}
// Bulldozer on the bank (v77 — Chris Dec 1: once the bank is built, the
// player can NEVER build it again): the bank is taken down and the ACORN
// comes back on the same hex, but the bank card NEVER comes back — no
// rebuild. Same busy guard as port-b dozerCheck (queen busy / placing /
// idea game).
function bulldozeBank(){if(!BANK.built)return false;if(QB.step||C6.picking||C6.game){toast('The queen is busy - try again in a moment');return false}
 closeBankPanel();
 // The ants inside come straight home (they walk out only on "Send home").
 bankIn().slice().forEach(function(a){releaseAntHome(a,true)});
 C6.transit.slice().forEach(function(a){releaseAntHome(a,true)});
 BANK.built=false;BANK.builtT=0;BANK.ready=0;BANK.t=0;BANK.acorn=true;C6.inside.length=0;C6.transit.length=0;
 C6.money+=1;flashSeed();syncBrainPill(); // v160: deleting an item pays +$1 salvage, bank included
 plog('bank bulldozed: acorn back on hex '+(BANK.hex&&BANK.hex.join(','))+', card gone for good');return true}

// ---- ant intake: assign a grown ant to the bank, walk him in/out ----
// Reuses the base layer's own walker: stepAnt walks any ant whose state is
// 'walk' with a path + cb, and fires the cb on arrival. cp6 only sets those
// fields (and the drawer-rule desk free, like goToTrade).
function freeAntCandidates(){return kids().filter(function(a){return a&&a.m>0.5&&a.schooled&&a.state==='idle'&&!a.job&&!a.train&&!a.slot&&!a.bank})}
function waitingAccountants(){return kids().filter(function(a){return a&&a.job==='accountant'&&!a.bank&&(a.state==='idle'||(a.state==='walk'&&a.accountant&&a.accountant.state==='wander'))&&!(a.accountant&&a.accountant.hold)})} // v112: a wandering accountant (walking the dug-out hexagons) is pulled in the moment the bank can take him
function startBankJourney(a){
 if(!a||C6.inside.indexOf(a)>=0||C6.transit.indexOf(a)>=0)return false;
 a.schoolDesk=null;a.toSchool=false;a.hidden=false;
 a.bank={state:'toPipe',t:0};C6.transit.push(a);
 if(a.job==='accountant'){a.accountant=a.accountant||{state:'wait',hold:false};a.accountant.state='toBank';a.accountant.hold=false}
 const ap=(typeof BC!=='undefined'&&BC.HOLE_W)?BC.HOLE_W:appearPt();a.state='walk';a.path=(typeof window!=='undefined'&&window.BASE_ROUTE_HOLE)?window.BASE_ROUTE_HOLE(a.x,a.y,1,false):[{x:ap.x,y:ap.y}];a.routeDest={x:ap.x,y:ap.y};a.holeRoute=true;a.cb=function(){antAtPipe(a)}; // v151 upstairs in front to hole // v112: walk around items to the pipe
 plog('ant '+a.id+' ('+(a.job||'bank')+') heading to bank');return true}
function acceptAccountant(a){ // v110: chalkboard graduate; waits sensibly if bank unbuilt/full
 if(!a||a.job!=='accountant')return false;
 a.accountant=a.accountant||{state:'wait',hold:false};
 if(a.bank||C6.inside.indexOf(a)>=0||C6.transit.indexOf(a)>=0)return true;
 if(!BANK.built||C6.inside.length+C6.transit.length>=CAP_BANK){if(a.state!=='walk')a.accountant.state='wait';return false} // v112: do not freeze him — the base layer walks him around the dug-out hexagons until the bank is built / has room
 return startBankJourney(a)}
function pullWaitingAccountants(){if(!BANK.built)return;const waiting=waitingAccountants();for(let i=0;i<waiting.length&&C6.inside.length+C6.transit.length<CAP_BANK;i++)acceptAccountant(waiting[i])}
function assignAnt(){if(!BANK.built||C6.inside.length+C6.transit.length>=CAP_BANK)return null;
 const acct=waitingAccountants()[0];if(acct){acct.accountant.hold=false;return acceptAccountant(acct)?acct:null}
 const a=freeAntCandidates()[0];if(!a){toast('No grown ant is free yet');return null}
 a.job='bank';startBankJourney(a);return a}
function antAtPipe(a){if(!a.bank||a.bank.state!=='toPipe')return;a.hidden=true;a.bank.state='pipe';a.bank.t=0;a.state='idle';a.path=[];a.cb=null}
function antPipeDone(a){const hole=holeUp();a.x=hole.x;a.y=hole.y;a.hidden=false;a.bank.state='up';
 const w=bankPt('walk');a.state='walk';a.path=routeUpCp6(hole.x,hole.y,w.x,w.y);a.cb=function(){antAtWalk(a)}} // v113: out around the mound to the bank
function antAtWalk(a){if(!a.bank||a.bank.state!=='up')return;a.bank.state='door';
 const d=bankPt('door');a.state='walk';a.path=[{x:d.x,y:d.y}];a.cb=function(){antAtDoor(a)}}
function antAtDoor(a){if(!a.bank||a.bank.state!=='door')return;a.hidden=true;a.state='gone';a.path=[];a.cb=null;a.bank.state='in';
 const ti=C6.transit.indexOf(a);if(ti>=0)C6.transit.splice(ti,1);if(C6.inside.indexOf(a)<0)C6.inside.push(a);if(a.job==='accountant'&&a.accountant)a.accountant.state='in';plog('ant '+a.id+' inside bank ('+C6.inside.length+'/'+CAP_BANK+', accountants '+accountantCount()+')')}
function sendAntHome(a){if(!a||!a.bank)return false;const ix=C6.inside.indexOf(a);if(ix>=0)C6.inside.splice(ix,1);
 // v76 fix: he left C6.transit at the door (antAtDoor moved him to inside),
 // so put him back in transit for the way home — stepBankAnts only ticks
 // ants in transit (pipeHome leg) and drawBankAnts only draws ants in
 // transit ('out' leg). Dropping him from transit here stranded him in
 // pipeHome with job 'bank' forever (he could never be re-assigned).
 if(C6.transit.indexOf(a)<0)C6.transit.push(a);
 if(a.job==='accountant'){a.accountant=a.accountant||{state:'wait',hold:true};a.accountant.state='wait';a.accountant.hold=true} // sent home: stays an accountant, does not auto-return until assigned again
 a.hidden=false;const d=bankPt('door');a.x=d.x;a.y=d.y;a.bank.state='out';
 const hole=holeUp();a.state='walk';a.path=routeUpCp6(d.x,d.y,hole.x,hole.y);a.cb=function(){antOutAtHole(a)};plog('ant '+a.id+' sent home');return true} // v113: around the mound, in at the hole
function antOutAtHole(a){if(!a.bank||a.bank.state!=='out')return;a.hidden=true;a.bank.state='pipeHome';a.bank.t=0;a.state='idle';a.path=[];a.cb=null}
function antHomeDone(a){const hole=(typeof BC!=='undefined'&&BC.HOLE_W)?BC.HOLE_W:appearPt();const drop={x:hole.x,y:hole.y+120};a.x=hole.x;a.y=hole.y;a.hidden=false;if(a.job!=='accountant')a.job=null;else if(a.accountant){a.accountant.state='wait'}a.bank=null;a.state='walk';a.path=(typeof window!=='undefined'&&window.BASE_ROUTE)?window.BASE_ROUTE(a.x,a.y,drop.x,drop.y):[{x:drop.x,y:drop.y}];a.routeDest={x:drop.x,y:drop.y};a.cb=function(){a.state='idle'}; // v145 out the black-hole door to hole+120, cleanup live
 const ti=C6.transit.indexOf(a);if(ti>=0)C6.transit.splice(ti,1);plog('ant '+a.id+' home')}
function releaseAntHome(a,instant){if(!a)return;const ix=C6.inside.indexOf(a);if(ix>=0)C6.inside.splice(ix,1);
 const ti=C6.transit.indexOf(a);if(ti>=0)C6.transit.splice(ti,1);
 const ap=appearPt();a.x=ap.x;a.y=ap.y;a.hidden=false;a.state='idle';if(a.job!=='accountant')a.job=null;else{a.accountant=a.accountant||{state:'wait',hold:false};a.accountant.state='wait';a.accountant.hold=false}a.bank=null;a.path=[];a.cb=null}
function stepBankAnts(dt){for(let i=C6.transit.length-1;i>=0;i--){const a=C6.transit[i];
 if(!a.bank)continue;
 if(a.bank.state==='pipe'||a.bank.state==='pipeHome'){a.bank.t+=dt;if(a.bank.t>=GONE_S){if(a.bank.state==='pipe')antPipeDone(a);else antHomeDone(a)}}}}

// ---- bank panel (cp6's own DOM panel; same wording as v1's port-b panel) ----
function renderBankPanel(){if(!C6.panel||!BANK.built)return;const g=(typeof game!=='undefined'&&game)||document.querySelector('#game');if(!g)return;
 let el=document.getElementById('cp6BankPanel');
 if(!el){el=document.createElement('div');el.id='cp6BankPanel';el.className='bl-bubble cp6-panel';
  el.style.cssText='display:block;min-width:210px;max-width:270px;z-index:8';
  ['pointerdown','pointerup','click','touchstart','touchend','wheel'].forEach(function(k){el.addEventListener(k,function(e){e.stopPropagation()})});
  g.appendChild(el)}
 const p=screenPos(BANK.x,BANK.y-40);
 el.style.left=clamp(p.x-110,8,Math.max(8,(typeof innerWidth==='number'?innerWidth:800)-220))+'px';
 el.style.top=clamp(p.y-40,8,Math.max(8,(typeof innerHeight==='number'?innerHeight:600)-220))+'px';
 while(el.children.length)el.removeChild(el.children[0]);
 const mk=function(tag,txt,cls){const d=document.createElement(tag);if(cls)d.className=cls;if(txt!=null)d.textContent=txt;el.appendChild(d);return d};
 mk('div','Seed Money Bank','bl-bname');
 mk('div','Pays seed money on a timer: $5 every 2 minutes. Up to 4 accountants can work inside — each one adds +$5 and takes 15 seconds off the wait (best: $25 every minute). Tap the money bubble to collect. Each collect is a round for an accountant inside — he comes outside and stands by the bank with a green arrow above him; press it to level him up and send him back in. After 5 levels he collects by himself. While he is outside, the bank pays less and slower.','bl-bdesc'); // v148 explanation (Chris)
 const L=bankIn();
 const spec=bankSpec();const sub=BANK.ready?'$'+BANK.ready+' ready to collect':'Next $'+spec.payout+' in '+mmss(spec.interval-BANK.t)+' ('+spec.accountants+'/'+CAP_BANK+' accountants)';
 mk('div',sub,'bl-bq');
 L.forEach(function(a,i){const row=document.createElement('div');row.className='bm3-row';row.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:8px;padding:2px 0';
  const b=document.createElement('b');b.textContent=(a.job==='accountant'?'Accountant ':'Ant ')+(i+1);row.appendChild(b);
  const s=document.createElement('span');s.textContent='Inside';row.appendChild(s);
  const h=document.createElement('button');h.type='button';h.textContent='Send home';h.style.cssText='border:0;border-radius:8px;padding:4px 8px;font-size:12px;font-weight:700;background:#5a5148;color:#e8dcc8;cursor:pointer';
  h.addEventListener('click',function(e){e.stopPropagation();sendAntHome(a);renderBankPanel()});row.appendChild(h);el.appendChild(row)});
 const brow=document.createElement('div');brow.className='bl-brow';el.appendChild(brow);
 const ab=document.createElement('button');ab.type='button';ab.className='bl-bmove';ab.textContent=waitingAccountants().length?'Assign accountant':'Assign ant';
 ab.disabled=L.length+C6.transit.length>=CAP_BANK||(!waitingAccountants().length&&!freeAntCandidates().length);ab.style.opacity=ab.disabled?'0.45':'1';
 ab.addEventListener('click',function(e){e.stopPropagation();if(assignAnt())renderBankPanel();else renderBankPanel()});brow.appendChild(ab);
 const dz=document.createElement('button');dz.type='button';dz.className='bl-berase';dz.textContent=C6.panelArmed?'Sure?':'Destroy';
 dz.addEventListener('click',function(e){e.stopPropagation();if(!C6.panelArmed){C6.panelArmed=true;renderBankPanel();return}bulldozeBank()});brow.appendChild(dz);
 const x=document.createElement('button');x.type='button';x.textContent='✕';x.setAttribute('aria-label','Close');
 x.style.cssText='position:absolute;top:4px;right:6px;border:0;background:transparent;color:#f3e6c8;font-size:15px;cursor:pointer';
 x.addEventListener('click',function(e){e.stopPropagation();closeBankPanel()});el.appendChild(x)}

// ---- build menu: bank card only after the idea; placement offers ONLY the acorn hex ----
const PLC={OK:'rgba(120,230,110,.30)',OK_LINE:'rgba(150,255,140,.95)',SUGGEST:'rgba(255,214,90,.95)'};
function acornHex(){ensureBankHex();return {q:BANK.hex[0],r:BANK.hex[1],cx:BANK.x,cy:BANK.y}}
function startBankPlace(){if(!C6.idea.bank||BANK.built||C6.builtOnce||QB.step)return false;
 if(typeof window!=='undefined'&&window.BASE_PLACING)return false; // already carrying a base-layer item
 closeBuildMenu();
 // v79 (Chris Dec 1): the camera is FREE while placing — do NOT hold
 // BASE_PLACING (index.html's camera pan/zoom ignores the pointer while
 // it is true, so holding it froze the camera upstairs). The player
 // zooms out and looks around before tapping the acorn; the pointerup
 // handler below only places on a real tap (<12 px), so a camera drag
 // can never place the bank by accident.
 C6.picking=true;
 showCancel(true);
 ensureBankHex();const c=acornHex();
 // v81 (Chris Dec 1 — the v80 timer was off-screen at the post-build
 // close-up on a wide screen): frame the camera 40 world units ABOVE the
 // acorn centre, so the bank AND its timer (8 world units above the bank
 // top) are in frame at the close-up, on a wide desktop and on the phone.
 // The timer itself does not move. The camera does not move after this
 // (the post-build view IS this placement view).
 try{if(typeof begin==='function'&&state!=='entered')begin('entered');
  if(window.openingDemo&&openingDemo.setView)openingDemo.setView({spp:Math.min((typeof MAX_SPP==='number'?MAX_SPP:4),2.8),lookX:c.cx,lookY:c.cy-40})}catch(e){}
 plog('place bank: only hex '+(BANK.hex&&BANK.hex.join(',')));return true}
function endBankPlace(){C6.picking=false;try{if(typeof window!=='undefined')window.BASE_PLACING=false}catch(e){}
 showCancel(false)}
function showCancel(on){let b=document.getElementById('cp6Cancel');
 if(on){if(!b){b=document.createElement('button');b.id='cp6Cancel';b.type='button';b.textContent='✕ Cancel';const g=(typeof game!=='undefined'&&game)||document.querySelector('#game');if(g)g.appendChild(b);
  b.addEventListener('click',function(e){e.stopPropagation();endBankPlace()})}b.style.display='block'}
 else if(b)b.style.display='none'}
function hitAcornHex(w){const c=acornHex(),rad=(typeof HEX==='object'?HEX.w:136)*0.55;return !!(w&&Math.hypot(w.x-c.cx,w.y-c.cy)<=rad)}
function onPickHex(w){if(!C6.picking||BANK.built)return false;
 if(!hitAcornHex(w))return true;   // refused other hexes (no new flash); swallow the tap
 endBankPlace();startQueenBank();return true}
function hexStroke(cx,cy,w){for(let i=0;i<6;i++){const a=i*Math.PI/3,r=w/2,x=cx+r*Math.cos(a),y=cy+r*Math.sin(a);i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.closePath()}
function hexW(){return (typeof HEX==='object'&&HEX.w)||(window.openingDemo&&openingDemo.HEX&&openingDemo.HEX.w)||136}
function drawPlaceHex(now){if(!C6.picking)return;
 const c=acornHex(),lw=1/((typeof spp==='number'&&spp)||1),k=.5+.5*Math.sin((now||performance.now())/220),w=hexW();
 ctx.save();ctx.beginPath();hexStroke(c.cx,c.cy,w);
 ctx.fillStyle=PLC.OK;ctx.fill();ctx.strokeStyle=PLC.OK_LINE;ctx.lineWidth=2.5*lw;ctx.stroke();
 ctx.beginPath();hexStroke(c.cx,c.cy,w*(.86+.06*k));ctx.strokeStyle=PLC.SUGGEST;ctx.lineWidth=(3+2*k)*lw;ctx.stroke();
 ctx.restore()}
// v77 (Chris Dec 1): once the bank is built the card is GONE from the
// menu — remove the stale card element now, so it does not sit visible in
// the tray until the next renderMenu. injectBankCard will never put it
// back (builtOnce), and tapping it would be a no-op anyway (startBankPlace
// guards on builtOnce), but a visible card after the build is wrong.
function removeBankCard(){try{const t=document.querySelector('#emptyTray');const card=t&&t.querySelector('[data-cp6="bank"]');if(card&&card.parentNode)card.parentNode.removeChild(card)}catch(e){}}
function injectBankCard(){if(!C6.idea.bank||BANK.built||C6.builtOnce)return;
 const t=document.querySelector('#emptyTray');if(!t)return;
 // v77 (Chris Dec 1): the bank picture lives in the HAMMER (trade) menu.
 // renderMenu rebuilds the tray on every tab switch, so the tick
 // re-injects whenever it is missing. Once built, builtOnce keeps the
 // card gone forever (bulldozing never brings it back).
 const tab=t.querySelector('.bl-tab.on');if(tab&&tab.getAttribute('data-tab')&&tab.getAttribute('data-tab')!=='trade')return;
 let cards=t.querySelector('.bl-cards');if(!cards)return;
 if(cards.querySelector('[data-cp6-build="bank"]'))return;
 const card=document.createElement('div');card.className='bl-card';card.setAttribute('data-cp6','bank');card.style.cursor='pointer';
 card.innerHTML='<div class="bl-thumb" style="background-image:url(\''+CARD_PIC+'\')"></div><div class="bl-name">Seed Money Bank</div>';
 // v77 (Chris Dec 1): tapping the bank PICTURE (the whole card) takes
 // the player upstairs to the acorn on its own — no separate BUILD tap.
 card.addEventListener('click',function(e){e.stopPropagation();startBankPlace()});
 const b=document.createElement('button');b.type='button';b.className='bl-build';b.setAttribute('data-cp6-build','bank');b.textContent='BUILD';
 b.addEventListener('click',function(e){e.stopPropagation();startBankPlace()});card.appendChild(b);cards.appendChild(card)}

function drawBankBubble(now){if(!BANK.built||!BANK.ready)return;if(typeof state==='string'&&state!=='entered')return;
 const p=bankPt('bub'),r=bubbleR(),k=1+.06*Math.sin(now/200),Rr=r*k,lw=3/(spp*(view&&view.s||1));
 ctx.save();ctx.beginPath();ctx.arc(p.x,p.y-r,Rr,0,7);ctx.fillStyle='rgba(255,255,255,.92)';ctx.fill();ctx.lineWidth=lw;ctx.strokeStyle='#f3cf82';ctx.stroke();
 ctx.font='900 '+(Rr*1.35).toFixed(3)+"px 'BM3 Sans','DejaVu Sans',sans-serif";ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=lw*1.2;ctx.strokeStyle='#1d5e1f';ctx.strokeText('$',p.x,p.y-r+Rr*.06);ctx.fillStyle='#2fae37';ctx.fillText('$',p.x,p.y-r+Rr*.06);ctx.restore();
 C6._bankB={x:p.x,y:p.y-r,r:Rr}}
function hitBankBub(w){const b=C6._bankB;return !!(BANK.ready&&b&&Math.hypot(w.x-b.x,w.y-b.y)<=b.r*1.35)}
// v80 (Chris Dec 1): "I don't see the timer above the acorn." The bank's
// 2-minute countdown existed ONLY in the bank's DOM panel (the "Next $5 in
// MM:SS" sub-line) — nothing was drawn in the world above the bank, and the
// green $ bubble only appears when the $5 is ready. So while the bank
// counted down, the player saw nothing above it. This draws the countdown
// in the WORLD above the bank, in v1's drawTag style (zero-padded white
// 11px bold text with a dark outline, bottom baseline 8 world units above
// the bank's top edge) — exactly like the other item timers (the slide
// timer sits above the slide, the desk timer above the desk, the miner's
// timer above him). drawTag itself lives inside the base layer's IIFE
// (not exposed), so cp6 carries its own faithful copy. When the $5 is
// ready the timer reads 00:00 (the game's stay-visible-at-00:00
// convention) and the $ bubble appears below it, clear of it.
function drawBankTimer(now){if(!BANK.built)return;if(typeof state==='string'&&state!=='entered')return;
 const S=BANK.S,y0=BANK.y-.52*S,txt=mmss(BANK.ready?0:bankInterval()-BANK.t);
 const m=ctx.getTransform(),X=m.a*BANK.x+m.c*(y0-8)+m.e,Y=m.b*BANK.x+m.d*(y0-8)+m.f,d=(typeof view!=='undefined'&&view&&view.d)||1;
 ctx.save();ctx.setTransform(1,0,0,1,0,0);
 ctx.font='700 '+(11*d)+"px 'BM3 Sans','DejaVu Sans',sans-serif";
 ctx.textAlign='center';ctx.textBaseline='bottom';
 ctx.lineJoin='round';ctx.lineWidth=3*d;ctx.strokeStyle='rgba(0,0,0,.72)';
 ctx.strokeText(txt,X,Y);ctx.fillStyle='#fff';ctx.fillText(txt,X,Y);ctx.restore()}
function drawBankAnts(now){for(let i=0;i<C6.transit.length;i++){const a=C6.transit[i];
 if(!a||!a.bank||a.hidden)continue;
 if(a.bank.state==='levelOut'){ // v205 stands by the bank, arrow above, jump on press
  const im2=kidSide(a.state==='walk'?Math.floor(a.wf)%16:0);if(imOk(im2)){const KW2=(typeof HEX==='object'?HEX.w:136.8566720971564)/791,sc2=KW2*(1*0.845/0.5);
   const jy=window.BASE_LEVEL?BASE_LEVEL.jumpDy(a):0;
   ctx.save();ctx.translate(Math.round(a.x),Math.round(a.y+jy));if(a.flip)ctx.scale(-1,1);
   ctx.drawImage(im2,-36*sc2,-46*sc2,im2.naturalWidth*sc2,im2.naturalHeight*sc2);ctx.restore()}
  if(window.BASE_LEVEL)BASE_LEVEL.drawArrow(a,now);continue}
 if(a.state!=='walk')continue;
 if(a.bank.state!=='up'&&a.bank.state!=='door'&&a.bank.state!=='out')continue;
 const im=kidSide(Math.floor(a.wf)%16);if(!imOk(im))continue;
 const KW=(typeof HEX==='object'?HEX.w:136.8566720971564)/791,sc=KW*(1*0.845/0.5);
 ctx.save();ctx.translate(Math.round(a.x),Math.round(a.y));if(a.flip)ctx.scale(-1,1);
 ctx.drawImage(im,-36*sc,-46*sc,im.naturalWidth*sc,im.naturalHeight*sc);ctx.restore()}}

function drawUpCP6(now,orig){if(orig)orig(now);
 if(!BANK.acorn&&!BANK.built&&!C6.picking&&!QB.step&&!C6.inside.length&&!C6.transit.length)return;
 drawPlaceHex(now);drawBank(now);drawQueenBank(now);drawBankAnts(now);drawBankBubble(now);drawBankTimer(now)}

function cp6Tick(dt,now){if(!C6.ready)return;
 // The 10th brain starts the idea game 500 ms later (v1 setTimeout(startIdea,500)).
 // Poll: the base layer owns BR and exposes it read-only through BASE_TIMERS.
 const b=brains();
 if(b>=10&&!C6.idea.bank&&!BANK.built&&!C6.game&&!C6.sched){C6.sched=true;setTimeout(function(){C6.sched=false;startIdeaGame()},500)}
 if(C6.seenBrains!==b)C6.seenBrains=b;
 stepBank(dt);stepMenuWait();stepBankAnts(dt);pullWaitingAccountants();syncBrainPill();
 if(C6.idea.bank&&!BANK.built&&!C6.builtOnce)injectBankCard();
 if(C6.panel&&BANK.built)renderBankPanel();
 stepCp6Shortcut(now)}
function loop(now){const n=now||performance.now();let dt=lastNow?Math.min(0.1,(n-lastNow)/1000):0;lastNow=n;lastDt=dt;
 guard('cp6.tick',function(){cp6Tick(dt,n);if(QB.step)stepQueenBank(dt,n)})();
 if(typeof requestAnimationFrame==='function')requestAnimationFrame(loop)}

// ---- ?checkpoint=6 test shortcut ----
// setupCp6Test (base-layer.js) puts the queen on her bed with 9 brains and
// BR.t=110, like ?checkpoint=5 — one bubble tap from the idea game. cp6
// adds the squirrel-done state here (the scene is skipped, not replayed):
// the acorn is already on the bank hex, BANK.acorn=true. C5.done is set at
// init (below) so the squirrel can never trigger once brains hit 9.
let cp6ShortcutDone=false;
function stepCp6Shortcut(now){if(cp6ShortcutDone||URLQ.get('checkpoint')!=='6')return;
 if(brains()<9)return; // wait for setupCp6Test to run (base-layer go() polls for ready)
 cp6ShortcutDone=true;
 try{if(window.cp5&&cp5.debug&&cp5.debug.C5){cp5.debug.C5.done=true;cp5.debug.SQ.state='done';cp5.debug.SQ.hex=[2,-2]}
  const c=hexCenter(2,-2);BANK.hex=[2,-2];BANK.x=c.cx;BANK.y=c.cy;BANK.acorn=true;window.CP5_ACORN_HEX=[2,-2];
  plog('cp6 shortcut: acorn on hex [2,-2] at ('+c.cx.toFixed(2)+','+c.cy.toFixed(2)+'), 9 brains')}catch(e){plog('cp6 shortcut failed '+(e&&e.message))}}

// ---- init ----
function init(){if(C6.ready)return;
 // Wrap BASE_QUEEN.drawUp so the bank / place hex / queen trip / bubble
 // draw in the surface pass (index.html drawSurface, state 'entered',
 // world transform already applied) — same pattern as cp5.
 try{if(window.BASE_QUEEN&&typeof BASE_QUEEN.drawUp==='function'&&!BASE_QUEEN.__cp6Wrapped){const u0=BASE_QUEEN.drawUp;BASE_QUEEN.drawUp=guard('drawUp',function(now){drawUpCP6(now,u0)},u0);BASE_QUEEN.__cp6Wrapped=true}}catch(e){plog('drawUp wrap failed '+(e&&e.message))}
 // Wrap BASE_QUEEN.draw so the queen walks to the pipe in her walk strip
 // (instead of gliding in her idle pose) and vanishes while in the pipe.
 // The clock still advances (stepFrame runs); only the draw is replaced.
 try{if(window.BASE_QUEEN&&typeof BASE_QUEEN.draw==='function'&&!BASE_QUEEN.__cp6DrawWrapped){const d0=BASE_QUEEN.draw;
  BASE_QUEEN.draw=guard('draw',function(now,phase){if(QB.step){try{if(window.BASE_QUEEN&&BASE_QUEEN.step)BASE_QUEEN.step(now)}catch(e){}
   // v137: respect the elevator depth phase — she draws ONCE, in her
   // layer (the old wrapper ignored phase and drew her in both passes,
   // on top of everything). While she is upstairs (up/hammer/back) or
   // in the pipe (gone/down) she is never drawn downstairs at all.
   if(QB.step==='toPipe'&&typeof sprite==='function'&&typeof art==='object'&&art.walk){const behind=false; // v151 queen upstairs in front, fully visible, no shaft cutout
if(!phase||(phase==='back'&&behind)||(phase==='front'&&!behind)){try{sprite(art.walk,Math.floor(QB.wf)%16,16,queen.x,queen.y,qUnderW(),1,QB.face>0)}catch(e){}}}
   return}
  return d0(now,phase)},d0);BASE_QUEEN.__cp6DrawWrapped=true}}catch(e){plog('draw wrap failed '+(e&&e.message))}
 // CP LINK: the tap's world point is taken at POINTERDOWN (the opening's own pointer code can move the surface camera before pointerup,
 // e.g. a second tap after a refused hex), and used on pointerup when the finger has not moved (< 12 px).
 const cw=function(e){try{const r=canvas.getBoundingClientRect(),c={x:(e.clientX-r.left-(view.x||0))/(view.s||1),y:(e.clientY-r.top-(view.y||0))/(view.s||1)};return typeof canvasToWorld==='function'?canvasToWorld(c.x,c.y):null}catch(err){return null}};
 if(typeof canvas!=='undefined'&&canvas&&canvas.addEventListener){canvas.addEventListener('pointerdown',function(e){try{C6.down={x:e.clientX,y:e.clientY,w:cw(e)}}catch(err){C6.down=null}},true);
 canvas.addEventListener('pointerup',function(e){
  try{const st=typeof state==='string'?state:'';const d=C6.down;C6.down=null;
   // v79 (Chris Dec 1): the camera is FREE while placing, so a drag pans
   // or zooms it — only a real TAP (the finger moved <12 px) may place
   // the bank or open anything. A drag ending on the acorn, the bank or
   // the $ bubble is a camera move, not a tap, and is ignored.
   if(!d||Math.hypot(e.clientX-d.x,e.clientY-d.y)>=12)return;
   const w=d.w||cw(e);if(!w)return;
   if(C6.picking){onPickHex(w);return}
   if(st==='entered'&&!QB.step&&!document.getElementById('cineBlock')){const la=levelOutAnt();if(la&&la.levelPending&&Math.hypot(w.x-la.x,w.y-(la.y-34))<=26){if(window.BASE_LEVEL)BASE_LEVEL.press(la);setTimeout(function(){returnFromLevel205(la)},600);return} // v205 press arrow: jump, level, back inside
   if(BANK.built&&!BANK.ready&&bankAtWorld(w)){openBankPanel();return}if(hitAcorn(w)){openBuildMenuFromAcorn();return}}
   if(st==='entered'&&BANK.ready&&hitBankBub(w)){try{if(window.ANT_SOUND)ANT_SOUND.pop()}catch(e){}collectBank()} /* v173 bubble pop */}catch(err){}},true)}
 // v114 (Chris, Dec 12): the Ideas panel is the base layer's alone now.
 // It lists ONLY ideas already won (storage room and/or this bank) and is
 // empty before any win — never a future idea. The old cp6 override that
 // replaced the panel with a bank-only row is gone, so a won storage-room
 // idea stays listed next to the bank.
 // ?checkpoint=6: never replay the squirrel — the scene is already done.
 try{if(URLQ.get('checkpoint')==='6'&&window.cp5&&cp5.debug&&cp5.debug.C5)cp5.debug.C5.done=true}catch(e){}
 C6.ready=true;plog('cp6 ready (10th brain idea; bank from the build menu on the acorn hex)');
 if(typeof requestAnimationFrame==='function')requestAnimationFrame(loop)}
// v89 (full-game playtest): debug.spendBank is the base layer's spend seam —
// a priced build charges brain coins first, then bank money. Additive only
// (same pattern as v84's queenHome exposure); collectBank/totalMoney unchanged.
window.cp6={init:guard('init',init),get ready(){return C6.ready},idea:C6.idea,QB,bank:BANK,
 debug:{C6,QB,BANK,QH,stepBank,levelOutAnt,exitForLevel205,returnFromLevel205,startQueenBank,acceptIdea,offerIdea,startIdeaGame,openBuildMenuFromAcorn,openBankPanel,closeBankPanel,bulldozeBank,hitAcorn,startBankPlace,endBankPlace,onPickHex,collectBank,bankPt,bankAtWorld,hexCenter,acornHex,hitAcornHex,hitBankBub,assignAnt,acceptAccountant,bankSpec,accountantCount,waitingAccountants,sendAntHome,totalMoney,spendBank(n){var s=Math.min(C6.money,Math.max(0,n|0));C6.money-=s;return s},flashSeed,injectBankCard,showBankCard,
  stockBank(n){C6.inside.length=0;for(let i=0;i<Math.max(1,n||1);i++)C6.inside.push({id:'bankant'+i,bank:{state:'in',stub:true}});return C6.inside.length},
  setBrains(n){plog('setBrains is a no-op in cp6 (BR is read-only from here)');return brains()},
  goUpstairs(){try{if(typeof begin==='function'&&state!=='entered')begin('entered');const h=BANK.hex||[2,-2],c=hexCenter(h[0],h[1]);if(window.openingDemo&&openingDemo.setView)openingDemo.setView({spp:Math.min((typeof MAX_SPP==='number'?MAX_SPP:4),2.4),lookX:c.cx,lookY:c.cy})}catch(e){}},
  get log(){return C6.log},get errs(){return Object.keys(C6.errs)},
  state:function(){const trayEl=document.querySelector('#emptyTray');return {brains:brains(),brainCoins:brainCoins(),bankMoney:C6.money,total:totalMoney(),idea:!!C6.idea.bank,builtOnce:!!C6.builtOnce,picking:!!C6.picking,qb:QB.step,acorn:!!BANK.acorn,built:!!BANK.built,ready:BANK.ready,hex:BANK.hex,x:BANK.x,y:BANK.y,inside:C6.inside.length,accountants:accountantCount(),bankSpec:bankSpec(),transit:C6.transit.length,tray:!!(document.querySelector('[data-cp6-build="bank"]')||(trayEl&&trayEl.querySelector('[data-cp6-build="bank"]'))),panel:!!C6.panel,game:!!C6.game}},
  eval:function(s){return eval(s)}}};
init();
})();
