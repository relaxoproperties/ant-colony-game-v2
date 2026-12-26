// ===================== BASE LAYER (Nov 15 2026) + CHECKPOINT 2 PLACEMENT (Nov 15 2026, REDESIGNED) =====================
// Checkpoint 1 (LOCKED): the opening (unchanged) + the pocket downstairs + the queen's
// idle + a build menu that is always on, 2/3 as tall, with just the four first
// build items (leaf bed, egg basket, fridge, water cooler) and a bulldozer to
// remove a placed item. No brain menu, no crown, no ants menu, no seed money,
// no water/food meters. The menu opens by itself when she gets downstairs.
// Checkpoint 2 (placement, REDESIGNED Nov 15 18:02 — replaces the 6-hexagon flow):
// ONLY the one entrance hexagon (the VISUAL one below the hole, centre world
// (2812,5039), w 136.86 — NOT the grid's (0,0) at (2812,4999.5)). Tap BUILD and
// the item appears as a white ghost; drag/tap so the box TOUCHES the entrance
// hex to place it (it may hang over the edge; white = can place, red = not
// touching the hex at all or overlapping another item). Tap a placed item and
// a bubble appears: arrows to MOVE it inside the hex, bulldozer to ERASE it
// (asks "are you sure?" first).
// CHECKPOINT 2 TIMERS (Nov 15, v1 values, reused not invented): every item has
// a timer. Bed = the brain timer: v1's counter above her head in the royal
// chamber counts down 120s while she rests on the bed (NP5 drawTag, "02:00");
// at 0:00 the brain bubble appears, tap = +1 brain, 2-3 coins tracked,
// no HUD, no idea minigame. The counter IS the brain-giver. CHECKPOINT 2 STOPPED
// at 8 brains; CHECKPOINT 5 (v54) raises the cap to 9, where the squirrel comes
// (idea game at 10 is checkpoint 6).
// Fridge = kitchen room timer 5:00, cooler = water room timer 7:00: a countdown
// over the item; at 00:00 a leaf/drop bubble appears, tap = she eats/drinks (3s)
// and the timer restarts. Basket = the egg cycle: lay (2s) -> tends at +2/+4/+6
// min -> hatch at +8 min (basket empties; the kid ants need v1's whole kid
// system and are NOT ported). Unlock chain (v1): only the bed is buildable at
// first; the fridge unlocks after she settles on the bed, the cooler after she
// eats at the fridge, the basket after she drinks at the cooler. The basket is
// last (no playground in checkpoint 2). Checkpoint 2 stops at 8 brains.
// CHECKPOINT 3 (Nov 16, v29): the park + kids school, layered on checkpoint 2.
// The eggs now hatch into BABY ANTS (kids, v1's GENS/newKid/walkAnt + kid
// sprites). A new PARK tab (slide picture) appears once the first babies
// hatch. It offers the four park items (slide free, swing set / teeter totter /
// spinning circle $10 first copy) and, once the ants complete their FIRST PASS
// on the slide (one full 10.25s slide loop), the DESK (first free, next $5).
// Kids ride the placed park pieces on v1's play loops, then stand at the desk
// for school (10s, v1 CYCLE1.SCHOOL_S) and grow to adult size (1.2s).
// ?checkpoint=2 skips the opening for testing: straight underground, menu open.
// ?checkpoint=3 does the same for checkpoint 3 testing.
// CHECKPOINT 4 (Nov 17): skill training / trade school, layered on checkpoint 3.
// The trade school tab (hammer) opens when the first kid grows up at the desk.
// Globe (miner, FREE) -> easel (scout, one free at random, the other $10) ->
// dumbbell (soldier, FREE; treadmill + bench press $5). The miner mines the
// rock fog one hexagon at a time (frontier rule); cleared hexagons become
// buildable. ?checkpoint=4 skips to trade school with a grown-up ant at a desk,
// so checkpoint 4 can be tested WITHOUT playing through checkpoints 1-3.
// CHECKPOINT 5 (Nov 21, v54): the SQUIRREL, layered on checkpoint 4. At 9
// brains the squirrel runs in from the right, drops the plain acorn (the
// future Seed Money Bank's acorn, 1:1) on the first free surface hex, and
// runs out left; the game stays above ground and the acorn stays drawn.
// Brains are NOT reset — the 10th brain / idea game / bank are checkpoint 6.
// ?checkpoint=5 starts with 8 brains (one brain-bubble tap from the squirrel).
(function () {
  'use strict';
  var URLQ = new URLSearchParams(location.search);

  // ---- the four first build items (Chris's CORRECTED sizes, Nov 15) ----
  // Bed 27.34 and basket 9.69 world = their visible widths in his game
  // (royal-chamber placement.json). Fridge 18.0 and cooler 19.5 world: the ant
  // is a 6 ft human, the fridge is 5 ft tall, the cooler is 4.5 ft tall
  // (visible heights 20.63 and 18.57 world). Queen size NEVER changes.
  // Default spots are inside the entrance hex (fallbacks only; the player places them).
  var ITEMS = [
    { id: 'leafbed',    name: 'Leaf bed',    src: 'assets/items/leaf-bed.png',    cx: 2790, floorY: 5050, w: 27.34, desc: 'The queen rests here. Every 2 minutes resting, a brain bubble pops up — tap it to collect the idea and 2–3 coins. The timer pauses while she is away.' },
    { id: 'eggbasket',  name: 'Egg basket',  src: 'assets/items/egg-basket.png',  cx: 2835, floorY: 5045, w: 9.69, thumb: 'background-size:78% auto;', desc: 'The queen lays 2 eggs here. At 2 minutes tap the heart bubble to tend them; babies hatch at 4 minutes. Ignore the heart for 2 minutes and the eggs spoil.' },
    { id: 'fridge',     name: 'Fridge',      src: 'assets/items/fridge.png?v=27', cx: 2770, floorY: 5060, w: 18.0, thumb: 'background-position:center 13px;', desc: 'Every 5 minutes a leaf bubble pops up. Tap it and the queen eats here: +35 food. Each fridge runs on its own timer. If this fills both meters to 100, the queen gets a +$1 reward, once per fill.' },
    { id: 'watercooler',name: 'Water cooler',src: 'assets/items/water-cooler.png',cx: 2855, floorY: 5055, w: 19.5, thumb: 'background-position:center 19px;', desc: 'Every 5 minutes a water-drop bubble pops up. Tap it and the queen drinks here: +40 water. Each cooler runs on its own timer. If this fills both meters to 100, the queen gets a +$1 reward, once per fill.' }
  ];
  // ---- CHECKPOINT 3: the park items (Chris, Nov 16) ----
  // The park tab's four items. Sizes are v1's playground-A /
  // kid-school-combined template px x the world scale (0.173 world/px, the
  // same scale as the queen items): slide 124px -> 21.5, swing 150px -> 26.0,
  // teeter 200px -> 34.6, spinning circle 160px -> 27.7, desk 72px -> 12.5.
  // `first` = the FIRST copy's price (Chris): the slide and the desk are FREE
  // first; the swing set, teeter totter and spinning circle are $5 first
  // (v106, Chris Dec 8: ALL items $5 instead of $10).
  // After the first copy the per-type price escalates by $5 (nextPrice).
  // Default spots are inside the entrance hexagon (fallbacks only; the
  // player places them). The park items and the desk are placed in the SAME
  // entrance hexagon as the queen items (checkpoint 2's locked "only one
  // hexagon" design) — v1's playground is a separate hex room, but checkpoint
  // 2 redesigned placement to the single entrance hexagon, and Chris's
  // checkpoint 3 words describe items on a tab, not a new area.
  var PARK_ITEMS = [
    { id: 'slide',         name: 'Slide',          src: 'assets/items/slide.png',           cx: 2812, floorY: 5080, w: 21.5, first: 0, desc: 'Baby ants slide here before school, one at a time. First ride is 12 seconds; later rides on this slide take longer.' },
    { id: 'swingset',      name: 'Swing set',      src: 'assets/items/swing-set.png',       cx: 2770, floorY: 5075, w: 26.0, first: 5, desc: 'Baby ants swing here before school, one at a time. First ride is 12 seconds; later rides on this swing set take longer.' },
    { id: 'teetertotter',  name: 'Teeter totter',  src: 'assets/items/teeter-totter.png',   cx: 2860, floorY: 5075, w: 34.6, first: 5, desc: 'Baby ants ride here before school, one at a time. First ride is 12 seconds; later rides on this teeter totter take longer.' },
    { id: 'spinningcircle',name: 'Spinner',src: 'assets/items/spinning-circle.png', cx: 2812, floorY: 5100, w: 27.7, first: 5, desc: 'Baby ants spin here before school, one at a time. First ride is 12 seconds; later rides on this Spinner take longer.' }
  ];
  // ---- CHECKPOINT 3: the school tab (Chris, Nov 16, v32) ----
  // The desk does NOT live on the park tab. It has its OWN school tab, which
  // appears only after the first slide pass (like the park tab appears only
  // after the first hatch). The school tab's picture is the desk.
  var SCHOOL_ITEMS = [
    { id: 'desk',          name: 'Desk',           src: 'assets/items/desk.png',            cx: 2790, floorY: 5090, w: 12.5, first: 0, desc: 'Kids study here, then grow into adult ants. One kid at a time. First study is 10 seconds; later studies at this desk take longer.' }
  ];
  // ---- CHECKPOINT 4: the trade school items (Chris, Nov 17) ----
  // Trade order: MINER -> SCOUT -> SOLDIER. The globe (miner) is FREE
  // first; the microscope (miner) is $5, shown but not buildable yet (the
  // player starts with $0 seed money). The scout trains on the MAP easel
  // (FREE first). The dumbbell curls (soldier) are FREE; the treadmill and
  // the bench press are $10. Widths follow the training loop's own scale
  // (v1 SC 0.45296 x KW world/px x the frame width), so the static item
  // matches the furniture in its training loop and there is no size jump
  // when training starts. v48 (Chris, Nov 18): the two easels have
  // DIFFERENT pictures now — each shows its own board (a dark chalkboard
  // with chalk marks, a map with landmasses). Before, both used the same
  // counting-board easel, so neither showed a chalkboard or a map. The
  // easel itself is unchanged; only the board is different.
  // v101 (Chris, Dec 6 — THE BIG REDESIGN): the CHALKBOARD is no longer a
  // scout trainer — offering it as one in cp4 was a mistake. It is now the
  // SUPPLY CHAIN ant trainer (trade: 'supply'): it appears in the hammer
  // tab FREE the moment a storage room is built, and it trains an adult
  // ant to ferry seeds from a wild seed to the storage room. The scout
  // trains on the map easel ONLY (the map easel is the FREE scout item).
  // (v106, Chris Dec 8: ALL items $5 instead of $10 — microscope,
  // treadmill and bench press drop from $10 to $5; first copies that are
  // free stay free.)
  var TRADE_ITEMS = [
    { id: 'globe',      name: 'Globe',              src: 'assets/items/globe.png?v=44',                                                 cx: 2812, floorY: 5085, w: 13,   first: 0,  trade: 'miner', desc: 'Trains a Miner. He digs new hexagons underground so the colony has more room to build. More miners dig together, faster.' },
    { id: 'bonsai',     name: 'Bonsai tree',        src: 'assets/items/bonsai-tree-v117.png?v=117', cx: 2812, floorY: 5085, w: 26, first: 0, trade: 'weeder', desc: 'Trains a Weeder. Without Garden space he claims a hexagon and farms it slowly by himself: rake, seed, water, then food bubbles show in turn and he triggers each one. Planting uses one seed piece from storage or the messy pile; watering needs a kitchen or water cooler. Each step takes 20 minutes. Collecting gives +10 food, no money. A Garden quarter is much faster and pays better.' },
    { id: 'easelchalk', name: 'Chalkboard', src: 'assets/items/easel-chalkboard-v112.png?v=112', cx: 2812, floorY: 5085, w: 14.64, first: 0, trade: 'accountant', desc: 'Trains an Accountant. He keeps the colony\'s books and looks after its seed money.' },
    { id: 'easelmap',   name: 'Map',        src: 'assets/items/easel-map-v112.png?v=112', cx: 2860, floorY: 5085, w: 14.76, first: 0, trade: 'scout', desc: 'Trains a Scout. He explores the surface, clears the fog, collects small seeds for coins, and marks big seeds so runners can fetch them.' },
    { id: 'dumbbell',   name: 'Dumbbell curls',     src: 'assets/gym/dumbbell_curls/chris_ant_dumbbell_curls_empty_equipment.png?v=44',     cx: 2812, floorY: 5085, w: 23.5, first: 0,  trade: 'soldier', thumb: 'background-image:url(assets/gym/dumbbell_curls/chris_ant_dumbbell_curls_empty_equipment_thumb.png?v=51);', desc: 'Trains a Soldier. He patrols upstairs around the mound to protect the colony.' }, // v51 fix 2: the empty-equipment picture is two tiny dumbbells at the bottom of a 300x395 transparent frame (ink 133x30 px at y318-348), so at 104px contain it read as a ~46x10 black bar. The card thumbnail is a tight CROP of the same picture (173x66, ink fills it) — the in-game item is unchanged. Treadmill (423x230 ink) and bench (452x305 ink) already read large; left alone.
    { id: 'benchpress', name: 'Bench press', src: 'assets/gym/bench_press/chris_ant_bench_press_empty_equipment.png?v=142', cx: 2812, floorY: 5085, w: 33.2, first: 0, trade: 'soldier', desc: 'Trains a Soldier. He patrols upstairs around the mound to protect the colony.' }, // v142 gym station only, hidden card
    { id: 'chinup', name: 'Chin-up', src: 'assets/furniture/training-camp-A/training-camp-A-chin-up-frame-twig-full.png?v=142', cx: 2812, floorY: 5085, w: 32, first: 0, trade: 'soldier', desc: 'Trains a Soldier. He patrols upstairs around the mound to protect the colony.' }, // v142 gym station only, hidden card
    { id: 'treadmill',  name: 'Treadmill',          src: 'assets/gym/treadmill_run/chris_ant_treadmill_run_empty_equipment.png?v=44',       cx: 2770, floorY: 5085, w: 34.5, first: 0, trade: 'runner', desc: 'Trains a Runner. He carries seed pieces home from big seeds outside, one piece at a time. With no storage room he drops pieces in a messy pile inside; once a storage room is built, Runners clean the mess into it.' }
  ];
  // v101 (Chris, Dec 6): the scout's FREE item is the MAP easel — the
  // chalkboard is no longer a scout trainer at all (it is the supply chain
  // trainer, see above). No random pick any more.
  // ---- v101: THE BIG REDESIGN — the room category (cube tab) ----
  // The storage room lives on the CUBE tab and is built UNDERGROUND on a
  // cleared hexagon, like any other item. Its picture (crates and barrels
  // around the edges, NO walls, centre left clear for the seed pile) was
  // created for v101 from the warehouse likeness (34-warehouse.webp) and
  // shaped to fit the hexagon. One wild seed = 100 mini pieces; one
  // storage room holds 100, so a fully-harvested seed fills exactly one
  // room. The build option unlocks after the queen earns her FIFTH brain
  // (v106, Chris Dec 8): the three-brain idea minigame, prize = the
  // storage room. (v101 unlocked it when the scout found his first seed —
  // SUPERSEDED.)
  var ROOM_ITEMS = [
    { id: 'storageroom', name: 'Storage room', src: 'assets/items/storage-room-v147.png?v=147', cx: 2812, floorY: 5085, w: 136.86, first: 0, desc: 'Runners pile seed pieces in the middle of this room and clean up messy seed pieces into it. It holds 100 pieces — one whole big seed. If you delete it, its pile stays on the floor blocking building until another storage room is built there.' },
    { id: 'garden', name: 'Garden', src: 'assets/items/garden-room-v137.png?v=137', cx: 2812, floorY: 5085, w: 136.86, first: 10, desc: 'Up to 4 Weeders work here, one in each quarter. Tap each quarter bubble in turn — rake to till, seed to plant, water to water, food to collect. A full round earns the Weeder a green arrow; press it to level him up, and after 5 levels he triggers the bubbles himself. Planting uses one seed piece from storage or the messy pile; watering needs a kitchen or water cooler. Each step takes 5 minutes. Collecting gives +35 food and +$1.' },
    // v138 (Chris, Dec 13): room pictures are FURNITURE ONLY. Chamber /
    // Nursery / Kitchen / School use Chris's exact existing furniture
    // assets (royal-chamber / nursery-v4 / kitchen / school layers),
    // cropped/padded only so the canvas centre is the template floor
    // centre — furniture at template scale and spots, nothing redrawn;
    // the school centre globe is Chris's own globe picture (the antique
    // one did not match), at the training globe's true scale w=13 world
    // (v139: v138 matched the antique's 27.7-world width — huge). Food
    // Storage: seed bags where the storage
    // room's barrels were, tables where its chests were, centre clear.
    // v137 ROOM IDEA GAME (Chris, Dec 13): rooms revealed one at a time by
    // the 7/12/15-brain idea games. Hidden until revealed — never named in
    // any clue/description before then (no-spoiler law). Art is Chris's own
    // 50-room set, hexagon-shaped; card picture = room picture.
    { id: 'queenschamber', name: "Queen's Chamber", src: 'assets/items/queenschamber-room-v152.png?v=152', thumb: 'background-size:auto 125%;background-position:center 8%;', cx: 2812, floorY: 5085, w: 155.72, first: 10, desc: 'The queen\'s own room and bed. She rests here for a brain idea every 2 minutes, and each brain pays +$1 extra. Building this replaces her leaf bed.' },
    { id: 'nursery', name: 'Nursery', src: 'assets/items/nursery-room-v154.png?v=154', thumb: 'background-size:auto 125%;background-position:center 8%;', cx: 2812, floorY: 5085, w: 155.72, first: 10, desc: 'Three egg baskets in one room. Eggs are tended and hatch here just like a normal basket.' },
    { id: 'foodstorage', name: 'Food Storage', src: 'assets/items/foodstorage-room-v154.png?v=154', thumb: 'background-size:auto 125%;background-position:center 8%;', cx: 2812, floorY: 5085, w: 155.72, first: 10, desc: 'Runners pile seed pieces in the middle, just like a storage room. Holds 100 pieces — one whole big seed — and pays +$1 when it fills up.' },
    { id: 'kitchen', name: 'Kitchen', src: 'assets/items/kitchen-room-v154.png?v=154', thumb: 'background-size:auto 125%;background-position:center 8%;', cx: 2812, floorY: 5085, w: 155.72, first: 10, desc: 'Food and water in one trip: +35 food and +40 water. Timer is 25 minutes, 5 minutes faster for each of up to 4 culinary ants working here (fastest 5 minutes). Tap the bubble and a culinary ant walks up to the stove and the water source to collect; with none, the queen comes. Each collect is a round — press the green arrow above the ant to level him up, and after 5 levels he triggers the bubble himself. A fridge and water cooler moved inside doubles the food and water, and their bubbles work the same way. Whenever both meters reach 100, from any source, the queen gets a +$1 reward — once per fill.' },
    { id: 'school', name: 'School', src: 'assets/items/school-room-v140.png?v=140', thumb: 'background-size:auto 125%;background-position:center 8%;', cx: 2812, floorY: 5085, w: 155.72, first: 10, desc: 'Four desks in one room. Kids study here and grow into adults. One teacher can work here and cuts study time in half.' },
    { id: 'clinic', name: 'Clinic', src: 'assets/items/clinic-room-v140.png?v=140', thumb: 'background-size:auto 125%;background-position:center 8%;', cx: 2812, floorY: 5085, w: 155.72, first: 10, desc: 'Trains 1 doctor and 2 nurses — one nurse stays here, the other tends egg baskets and clears spoiled eggs — tap the heart or spoil bubble and she goes. Each tend or clear is a round; press the green arrow above her to level her up, and after 5 levels she triggers the bubbles herself. The doctor walks up to the microscope, the clinic nurse walks up to the computer, and they walk up to a patient’s bed to check it. Fully staffed (doctor + clinic nurse trained) it pays +$1 every 5 minutes. The 4 beds are for hard times: if food or water runs out, ants rest here. If both run out, an ant in a bed lasts 5 minutes instead of 1, giving you time to fix it.' },
    { id: 'playground', name: 'Playground', src: 'assets/items/playground-room-v202.png?v=202', thumb: 'background-image:url(assets/items/playground-room-v202-thumb.png?v=202);background-size:auto 125%;background-position:center 8%;', cx: 2812, floorY: 5085, w: 155.72, first: 10, desc: 'Slide, swing set, teeter totter and Spinner in one room. Baby ants play here before school.' },
    { id: 'gym', name: 'Gym', src: 'assets/items/gym-room-v152.png?v=152', thumb: 'background-size:auto 125%;background-position:center 8%;', cx: 2812, floorY: 5085, w: 155.72, first: 10, desc: 'Four training stations in one room. Adult ants train here to become Soldiers, who patrol upstairs around the mound.' }
  ];
  var IDEA_ROOMS = ['kitchen', 'playground', 'school', 'clinic', 'garden', 'queenschamber', 'nursery', 'gym', 'foodstorage']; // v142
  var ALL_ITEMS = ITEMS.concat(PARK_ITEMS, SCHOOL_ITEMS, TRADE_ITEMS, ROOM_ITEMS);
  var IMGS = {};
  ALL_ITEMS.forEach(function (it) {
    var im = new Image();
    im.src = it.src;
    IMGS[it.id] = im;
    it.h = it.w * 0.8; // replaced on load with the true aspect
    im.onload = function () { if (im.naturalHeight) it.h = it.w * im.naturalHeight / im.naturalWidth; };
  });
  function isRoomItem(id) { return id === 'storageroom' || id === 'garden' || IDEA_ROOMS.indexOf(id) >= 0; } // v110: both rooms fill a whole hexagon and use the v108 room placement
  function itemById(id) { var found = null; ALL_ITEMS.forEach(function (x) { if (x.id === id) found = x; }); return found; } // CHECKPOINT 3: park + desk live in ALL_ITEMS too (queen-only search broke their prices and place())
  function placedByUid(uid) { for (var i = 0; i < placed.length; i++) if (placed[i].uid === uid) return placed[i]; return null; } // v39: find a placed item by uid (the ksDesk loop draws at its desk's position)
  function itemH(it) { var im = IMGS[it.id]; return (im && im.naturalWidth) ? it.w * im.naturalHeight / im.naturalWidth : it.w * 0.8; }

  // ---- CHECKPOINT 2: the unlock rule (Chris, Nov 15, basket gated Nov 16;
  // UNLOCK ORDER REWRITTEN v101 — THE BIG REDESIGN, Chris Dec 6) ----
  // The bed is the first gate. At the start the menu shows ONLY the bed; the
  // fridge, water cooler, and egg basket are HIDDEN, not "Locked". Once she
  // settles on the bed, the EGG BASKET appears first (it used to wait behind
  // the fridge and cooler — Chris moved it up); the FRIDGE and WATER COOLER
  // appear once the basket is BUILT, and are buildable in EITHER order —
  // there is no forced sequence between them. Erasing the bed closes the
  // gate again (all three hide until the bed is rebuilt); erasing the basket
  // hides the fridge and cooler again until it is rebuilt — but an
  // already-built fridge or cooler stays placed, only the menu availability
  // is gated. Moving an item changes nothing.
  // An item is either visible and buildable, or hidden. No "Locked" cards.
  var bedGate = false; // opens when she settles on the bed
  // CHECKPOINT 3 gates (Chris, Nov 16): the park tab and its four items only
  // appear once the first babies HATCH (v1: the first hatch unlocks the
  // playground). The desk stays hidden until the ants complete their FIRST
  // PASS on the slide (one full slide loop), then it appears. Hidden items
  // are never shown as "Locked" — they simply are not there yet.
  var parkUnlocked = false; // opens when the first babies hatch
  var firstSlidePass = false; // set when a kid completes one full slide loop
  var tradeUnlocked = false; // CHECKPOINT 4: opens when the first kid grows up at the desk
  // v106 (Chris, Dec 8): the storage room unlocks after the queen earns her
  // FIFTH brain — the three-brain idea minigame (same shape as the
  // checkpoint-6 bank game at 10 brains), prize = the storage room. The
  // chalkboard (supply chain trainer) appears only once a storage room is
  // built. storageUnlocked is set by acceptStorageIdea() below (v101 set it
  // from the first small seed — SUPERSEDED; a seed found before 5 brains
  // just waits as a supply source until the room is built).
  var storageUnlocked = false;
  // v106: the 5-brain storage idea game — mirrors cp6's bank game (C6.game /
  // C6.sched). The game starts 500 ms after the 5th-brain tap (see
  // tapBrainBubble); storageIdeaSched is the pending flag, storageIdeaGame
  // the running controller. It fires only on the exact 5th-brain tap, so
  // test shortcuts that start at 8/9 brains never trigger it.
  var storageIdeaGame = null;
  var storageIdeaSched = false;
  // v137 ROOM IDEA GAME: at 7, 12 and 15 brains the three-brain game
  // offers three brains; the player picks one and does NOT know which room
  // he gets (Chris: "That's the part of the game that is fun and
  // unpredictable"). Pools are internal only, never shown: 7 = Queen's
  // Chamber/Nursery/Food Storage; 12 = the two not gotten + Kitchen;
  // 15 = the two not gotten + School. One room revealed per milestone.
  var revealedRooms = {};
  var roomIdeaRemaining = ['kitchen', 'playground', 'school']; // v142 1-brain pool
  var roomIdeaDone = {};
  var roomIdeaGame = null, roomIdeaSched = false;
  var ROOM_IDEA_ADD = { 3:'clinic', 7:'garden', 12:'queenschamber', 14:'nursery', 16:'gym', 18:'foodstorage' }; // v142 every two brains; 5 storage, 9 squirrel video, 10 bank controlled
  function roomIdeaPool(milestone) {
    var pool = roomIdeaRemaining.slice(), add = ROOM_IDEA_ADD[milestone];
    if (add && pool.indexOf(add) < 0 && !revealedRooms[add]) pool.push(add);
    return pool;
  }
  function startRoomIdeaGame(milestone) {
    if (roomIdeaDone[milestone] || roomIdeaGame || typeof startArrowGame !== 'function') return null;
    var pool = roomIdeaPool(milestone);
    if (pool.length !== 3) return null;
    try { var m = document.querySelector('#buildMenu'); if (m) m.classList.remove('open'); if (typeof state === 'string' && state === 'menu') { state = 'underground'; if (typeof syncFloors === 'function') syncFloors(); } } catch (e) {}
    var pop = {}; pool.forEach(function (id) { pop[id] = itemById(id).src; });
    roomIdeaGame = startArrowGame('Queen', function (r) {
      var id = r && r.id; roomIdeaGame = null;
      if (pool.indexOf(id) < 0) return;
      revealedRooms[id] = true; roomIdeaDone[milestone] = true;
      roomIdeaRemaining = pool.filter(function (x) { return x !== id; }); // ungotten rooms carry forward
      renderMenu();
      try { var q = document.querySelector('#queenTarget'); if (q) q.click(); var tab = document.querySelector('#emptyTray [data-tab="rooms"]'); if (tab) tab.click(); } catch (e) {}
    }, { container: (typeof game !== 'undefined' && game) || document.querySelector('#game'), brains: 3, ids: pool, popImg: pop });
    return roomIdeaGame;
  }
  function roomBonus(x, y) { // v137: +$1 per room timer payout (big room instead of individual item)
    BR.coins += 1; floatCoin(x, y - 6); refreshMenuAfford();
  }
  // v157 (Chris, Dec 20): ANY time both meters reach 100 — fridge, cooler,
  // kitchen, garden, any source — the queen gets +$1, ONCE per fill. The
  // latch resets only when a meter drops below 100, so staying full and
  // re-tapping cannot farm it. This REPLACES the v152 kitchen-only bonus
  // (no double pay on a kitchen fill). $ floats above the QUEEN, longer.
  // v158 bug fix: meters are floats and DISPLAY rounded (Math.round), so
  // 99.6 shows "100"; drain between icon landings also pulls a capped
  // meter just under 100 before the second meter lands. Chris saw both
  // showing 100 with $0. Threshold now matches the display: >= cap - 0.5
  // (i.e. rounds to 100) pays, and the latch re-arms only when a meter
  // drops below that (displayed 99 or less).
  var fullMetersPaid = false;
  function checkFullMetersReward() {
    if (MV.food < METERS.food.cap - 0.5 || MV.water < METERS.water.cap - 0.5) { fullMetersPaid = false; return false; }
    if (fullMetersPaid) return false;
    fullMetersPaid = true;
    BR.coins += 1;
    floatCoin(queen.x, queen.y - 26, 2200); // above the queen, 2.2 s so it is seen
    refreshMenuAfford();
    return true;
  }
  var STORAGE_PIC = 'assets/items/storage-room-v147.png?v=147'; // the reveal picture — the picked brain grows into the storage room at the centre (same src as the ROOM_ITEMS card, so the browser reuses it)
  function isVisible(id) {
    // v126 (Chris, Dec 12): there is only one queen, so only ONE leaf bed.
    // Once a bed exists (built, building, or being moved) its build card is
    // gone — hidden, never greyed. Move the bed instead; bulldoze it and
    // the card comes back so the player can build a replacement.
    if (id === 'leafbed') return !placed.some(function (p) { return p.id === 'leafbed' || p.id === 'queenschamber'; }) &&
      !(typeof moveFrom !== 'undefined' && moveFrom && moveFrom.id === 'leafbed'); // v137: chamber built = no second bed
    if (id === 'eggbasket') return bedGate;
    if (id === 'fridge' || id === 'watercooler') return bedGate && isBuilt('eggbasket');
    if (id === 'desk') return parkUnlocked && firstSlidePass;
    if (id === 'slide' || id === 'swingset' || id === 'teetertotter' || id === 'spinningcircle') return parkUnlocked;
    // CHECKPOINT 4: the globe (and the $5 microscope beside it) are offered
    // once trade school unlocks; the map easel once the miner is BUILT; the
    // gym items once the map easel is BUILT. Hidden until offered, never
    // "Locked". v101: the chalkboard is NOT a scout trainer any more — it
    // is the supply chain trainer, offered FREE only once a storage room is
    // built (and only then).
    // v112 (Chris, Dec 12 — flow control): only the GLOBE (Minor) and MAP
    // (Scout) are buildable first. The weights, bonsai, chalkboard and
    // treadmill unlock once a Minor AND a Scout have both been fully
    // trained — building everything at once left ants standing around
    // doing nothing. v115 (Chris, Dec 12): until then those four cards are
    // HIDDEN entirely, never shown as greyed "Locked" cards. When the gate
    // opens they appear, and renderMenu's fresh-item diff auto-opens the
    // trade tab so the player sees them arrive.
    if (id === 'globe' || id === 'easelmap') return tradeUnlocked;
    if (id === 'dumbbell' || id === 'bonsai' || id === 'easelchalk' || id === 'treadmill') return tradeUnlocked && tradeGateOpen();
    if (id === 'storageroom') return storageUnlocked;
    if (IDEA_ROOMS.indexOf(id) >= 0) return !!revealedRooms[id]; // v137: hidden until the idea game reveals it
    if (id === 'benchpress' || id === 'chinup') return false; // v142 gym stations only, never menu cards
    if (id === 'garden') return !!revealedRooms.garden; // v142 garden joins idea pools at 7
    return bedGate;
  }
  var TRAINED = { miner: false, scout: false }; // v112: set in finishTrain when training COMPLETES (job assigned at goToTrade is not trained yet)
  function tradeGateOpen() { // v112: the other four training items unlock once a Minor AND a Scout are fully trained
    if (TRAINED.miner && TRAINED.scout) return true;
    if (typeof ANTS === 'undefined' || !ANTS) return false;
    var miner = TRAINED.miner, scout = TRAINED.scout;
    for (var i = 0; i < ANTS.length; i++) {
      var a = ANTS[i];
      if (a.job === 'miner' && a.mine) miner = true; // already digging = trained (preset/shortcut colonies)
      if (a.job === 'scout' && (a.scout || a.follow)) scout = true;
    }
    return miner && scout;
  }
  function isBuildable(id) { // v115: visible == buildable for every item; not-yet-available items are hidden, never "Locked"
    return isVisible(id);
  }
  function openPark() {
    if (parkUnlocked) return;
    parkUnlocked = true;
    renderMenu();
  }
  function openStorage() { // v106 (Chris, Dec 8): called by acceptStorageIdea when the 5-brain idea game is won — the storage room unlocks (cube tab auto-opens via renderMenu). (v101 called it from the first small seed — SUPERSEDED.)
    if (storageUnlocked) return;
    storageUnlocked = true;
    renderMenu();
  }
  // v106 (Chris, Dec 8): the STORAGE ROOM idea game — the queen's 5th brain.
  // Same shape as cp6's 10th-brain bank game (startArrowGame, three brains,
  // every brain reveals the SAME prize): the picked brain goes to the
  // centre and grows, fades into the storage room picture, then the room
  // grows bigger at the centre (arrow-game.js does the three beats — the
  // brain pop, the cross-fade, the bigger pop — for any popImg). The build
  // menu closes for the game (cp6 does the same) and re-opens on the cube
  // tab when the idea lands (acceptStorageIdea, mirroring showBankCard).
  function startStorageIdeaGame() {
    if (storageUnlocked || storageIdeaGame || typeof startArrowGame !== 'function') return null;
    try { var m = document.querySelector('#buildMenu'); if (m) m.classList.remove('open'); if (typeof state === 'string' && state === 'menu') { state = 'underground'; if (typeof syncFloors === 'function') syncFloors(); } } catch (e) {}
    storageIdeaGame = startArrowGame('Queen', function (r) { var id = r && r.id; storageIdeaGame = null; if (id === 'storageroom') acceptStorageIdea(); }, { container: (typeof game !== 'undefined' && game) || document.querySelector('#game'), brains: 3, ids: ['storageroom', 'storageroom', 'storageroom'], popImg: STORAGE_PIC }); // v78: the SPOTS are 3 brains (illusion of choice); the REVEAL — the pop at the centre — is the storage room picture
    return storageIdeaGame;
  }
  function acceptStorageIdea() {
    if (storageUnlocked) return;
    openStorage(); // sets storageUnlocked + renderMenu (the v101 auto-open switches to the cube tab)
    try { var q = document.querySelector('#queenTarget'); if (q) q.click(); var tab = document.querySelector('#emptyTray [data-tab="rooms"]'); if (tab) tab.click(); } catch (e) {} // re-open the build menu on the cube tab (it was closed for the game) — mirrors cp6's showBankCard
  }
  function openBedGate() {
    if (bedGate) return;
    bedGate = true;
    renderMenu();
  }
  function closeBedGate() {
    if (!bedGate) return;
    bedGate = false;
    renderMenu();
  }

  // ---- placed items (drawn in world space by drawUnderground) ----
  var placed = []; // {uid, id, cx, floorY, w, h, building, t0, cost}
  var everBuilt = {}; var paidRoomsBuilt205 = 0; // v205: first five PAID rooms $5, then $10; free first storage doesn't count, deleting never resets // v162 (Chris, Dec 20): a free first copy is a ONE-TIME offer per type. Count every fresh build ever (moves and room slots don't count); deleting a copy never resets the count, so the rebuild climbs the paid ladder instead of being free again. This also closes the v160 salvage loop (build free, delete +$1, rebuild free).
  function everBuiltCount(id) { return everBuilt[id] || 0; }
  var nextUid = 1; // each placed copy gets its own id, so multiples of one type never get mixed up
  function placedCount(id) { var n = 0; for (var i = 0; i < placed.length; i++) if (placed[i].id === id && !placed[i].roomSlot) n++; return n; } // v137: room slots (nursery baskets/school desks) don't raise item prices
  // A type counts as BUILT once a copy of it is on the floor and its build
  // cloud has cleared (building === false). A copy she is still walking to
  // or digging does not count yet — the basket only unlocks once the fridge
  // and the cooler are both actually built.
  function isBuilt(id) { for (var i = 0; i < placed.length; i++) if (placed[i].id === id && !placed[i].building) return true; return false; }
  // Seed-money price of the NEXT copy of a type (Chris, Nov 15 + Nov 16;
  // v106, Chris Dec 8: ALL items $5 instead of $10):
  // the FIRST copy costs `first` (0 = FREE for the queen items, the slide
  // and the desk; 5 for the swing set, teeter totter and spinning circle),
  // then each next copy costs 5 more than the last, counted PER TYPE
  // (slide 0/5/10..., swing 5/10/15..., desk 0/5/10...). The player
  // starts with ZERO seed money (Chris, Nov 16), so a priced copy is
  // unaffordable until he explains how seed money is earned. No earning
  // method or wallet exists yet.
  // EXCEPTION (Chris Dec 8, confirmed): the STORAGE ROOM's escalation stays
  // $10 per copy — first FREE, second $10 (0/10/20...), even though every
  // other item dropped to $5.
  // v112 (Chris, Dec 12): paid copies cost $2, then $3, then $4, then $5,
  // then STAY at $5. First copies that were free stay free (slide, desk,
  // globe, map, weights, bonsai, chalkboard, treadmill: 0/2/3/4/5/5...);
  // items with no free first copy (swing, teeter, spinning circle) start
  // at $2 (2/3/4/5/5...). ROOMS are fixed $10 flat each (first storage
  // room still free from the 5-brain idea; every later storage room $10,
  // every Garden $10 — no escalation). The queen items keep their old
  // pricing (first free, +$5 a copy) — unchanged, as Chris asked.
  // v116 (Chris, Dec 12): the EGG BASKET joins the ladder too — first
  // basket free, then $2/$3/$4/$5 capped — so the player can afford more
  // baskets and hatch more ants. Leaf bed / fridge / water cooler stay
  // first-free +$5 a copy.
  // v117 (Chris, Dec 12): the $2 basket was a mistake — the basket ladder
  // is first free, then $3, then $5, then stays $5 (0/3/5/5 capped).
  function roomPrice205() { return paidRoomsBuilt205 < 5 ? 5 : 10; } // v205 Chris: first five non-free rooms $5, then $10 standard
  function priceForCount(id, count) {
    if (id === 'storageroom') return count === 0 ? 0 : roomPrice205();
    if (id === 'garden' || IDEA_ROOMS.indexOf(id) >= 0) return roomPrice205(); // v205 (was $10 flat)
    if (id === 'leafbed' || id === 'fridge' || id === 'watercooler') return count * 5;
    if (id === 'eggbasket') return count === 0 ? 0 : count === 1 ? 3 : 5;
    var it = itemById(id), freeFirst = !it || !it.first;
    var paidIndex = freeFirst ? count - 1 : count; // 0 = first PAID copy
    if (paidIndex < 0) return 0;
    return Math.min(5, 2 + paidIndex);
  }
  function firstPrice(id) { return priceForCount(id, 0); }
  // v162: price off copies EVER built, not copies currently standing —
  // deleting the free first copy does not bring the free offer back; the
  // next build pays the ladder (slide $2, egg basket $3, fridge $5,
  // storage room $10). max() keeps test presets that pre-place copies
  // (bed/desks) on the same ladder as before.
  function nextPrice(id) { return priceForCount(id, Math.max(placedCount(id), everBuiltCount(id))); }
  // Seed-money balance: the player starts with ZERO (Chris, Nov 16).
  // v89 (full-game playtest): the spendable balance is the total the game
  // already displays everywhere (brain-menu "seed money" pill, seed HUD):
  // brain coins + bank money. Brain bubbles pay 2-3 coins each and the
  // scout's small seeds pay 2-3 (v1), both counted in BR.coins; the bank
  // pays $5 per bubble into cp6's wallet, exposed read-only through
  // cp6.debug.totalMoney(). The old hardcoded 0 meant NO priced item
  // could ever be built, even after the player had earned coins — the
  // economy was earn-only, never spendable. canAfford() is the gate for
  // the BUILD button colour: GREEN when the balance covers the price (a
  // FREE copy is always affordable), RED only when the price is above
  // the balance, and a red button cannot be tapped to build.
  function seedBalance() {
    try {
      if (typeof window !== 'undefined' && window.cp6 && window.cp6.debug && typeof window.cp6.debug.totalMoney === 'function') return window.cp6.debug.totalMoney();
    } catch (e) {}
    return BR.coins;
  }
  function canAfford(price) { return price <= seedBalance(); }
  // v89 (full-game playtest): spending. A fresh build charges its price
  // against the spendable balance — brain coins first, then bank money
  // (cp6's spendBank seam, the same additive pattern as v84's queenHome
  // exposure). A moved copy is never re-charged. The spend is capped at
  // the available balance, so a test placement that bypasses the BUILD
  // gate can never drive it negative.
  function spendCoins(n) {
    var rem = n;
    var fromBrain = Math.min(BR.coins, rem); BR.coins -= fromBrain; rem -= fromBrain;
    if (rem > 0) {
      try {
        if (typeof window !== 'undefined' && window.cp6 && window.cp6.debug && typeof window.cp6.debug.spendBank === 'function') rem -= window.cp6.debug.spendBank(rem);
      } catch (e) {}
    }
    return n - rem;
  }
  function rectOf(cx, floorY, w, h) { return { x0: cx - w / 2, x1: cx + w / 2, y0: floorY - h, y1: floorY }; }
  function rectsOverlap(a, b) { return a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0; }
  // ---- v128 (Chris, Dec 12): THE ENTRANCE ELEVATOR ----
  // The winding tunnel shaft + hole baked into underground-map-hd.jpg is a
  // vertical elevator to the next floor, not flat dirt. Measured from the
  // shipped background (world coords = image coords): the light winding
  // shaft runs y~4785-4992, ending at the dark hole
  // (~2820,4978; BC.HOLE_W). v129 (Chris, Dec 12): he redrew the
  // elevator's width in red either side of the hole/shaft base —
  // ~32 world units wide (x 2802-2834), narrower than v128's 56.
  // Rules: (1) no item box may overlap this
  // footprint and no room may be built on a hexagon the footprint passes
  // through; (2) depth — an ant whose feet are above the shaft base
  // (ELEVATOR_BASE_Y) is BEHIND it and is occluded by the shaft, an ant
  // below the base is IN FRONT. Routing is unchanged: the shaft is depth,
  // not a wall, so ants may still walk behind/in front of it; entering
  // the tunnel through the hole works as before (he passes behind the
  // shaft face into the hole).
  var ELEVATOR_BOX = { x0: 2802, x1: 2834, y0: 4780, y1: 4992 };
  var ELEVATOR_POLY = [[2808, 4778], [2825, 4778], [2831, 4824], [2821, 4864], [2832, 4904], [2824, 4944], [2833, 4968], [2833, 4992], [2801, 4992], [2801, 4966], [2810, 4938], [2802, 4898], [2811, 4858], [2803, 4818]];
  var ELEVATOR_BASE_Y = 4992; // the shaft's foot / hole bottom: feet above = behind, below = in front
  function rectOverlapsElevator(cx, floorY, w, h) { return rectsOverlap(rectOf(cx, floorY, w, h), ELEVATOR_BOX); }
  function elevatorBehind(x, y) { return y < ELEVATOR_BASE_Y && x > ELEVATOR_BOX.x0 - 6 && x < ELEVATOR_BOX.x1 + 6; } // v136: was +-24 (80 wide vs Chris's 32-wide shaft) — same oversized-zone flaw as the mound; occlusion poly already matched the shaft, classification now does too
  function antDrawY(a) { // the y an underground ant is actually drawn at (scout delivery legs draw at S.under)
    if (a.job === 'scout' && a.scout && a.scout.under && (a.scout.state === 'down' || a.scout.state === 'rest' || a.scout.state === 'downOut')) return a.scout.under.y;
    return a.y;
  }
  function antDrawX(a) {
    if (a.job === 'scout' && a.scout && a.scout.under && (a.scout.state === 'down' || a.scout.state === 'rest' || a.scout.state === 'downOut')) return a.scout.under.x;
    return a.x;
  }
  function drawElevatorShaft() { // redraw the baked shaft (dirt + fog exactly as the background layers left it) over the ants behind it
    if (typeof ctx === 'undefined') return;
    ctx.save();
    ctx.beginPath();
    ELEVATOR_POLY.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
    ctx.closePath(); ctx.clip();
    if (typeof art !== 'undefined' && art.under && art.under.complete && art.under.naturalWidth) ctx.drawImage(art.under, 0, 0, WORLD.w, WORLD.h);
    if (typeof window !== 'undefined' && window.BASE_FOG) window.BASE_FOG.draw();
    ctx.restore();
  }
  // Upstairs end of the same elevator: the mound. v136 (Chris, Dec 13):
  // "we didn't have any problems upstairs before we made the elevator
  // downstairs... What we used to do upstairs is that the ants just
  // wouldn't walk through it, so by walking around it we were avoiding
  // the whole problem." Correct: the v128 upstairs occlusion (and its
  // v134 dark-patch snapshot fix) is REMOVED, restoring pre-elevator
  // behaviour. Walk-around routing (v113/v125) keeps every ant's body
  // clear of the mound body box (MOUND_BOX x 2774-2825, y 4981-5027,
  // expanded by body clearance), so no ant overlaps the mound picture
  // and none needs hiding — front (his red path), beside, and behind
  // all stay fully visible. Hole entry/exit unchanged. The DOWNSTAIRS
  // shaft depth above is untouched.
  function moundBehind(x, y) { return false; } // v136: no upstairs occlusion
  // ---- v112/v115/v125 (Chris, Dec 12): ants walk AROUND items/objects ----
  // Visibility-graph routing over item/object boxes expanded by the
  // walker's BODY footprint (Minkowski sum), not just his feet point.
  // v112 treated non-queen ants as a point with a 3.5-unit margin, so
  // their feet could hug an item's bottom clearance edge while the body
  // — drawn UP from the feet — crossed the item: exactly the queen bug
  // v115 fixed for her, and Chris's v124 report for the other ants.
  // Grown ants walk at the queen's walking size (17.86 x 11.85 world;
  // body 10.48 to the side, 11.51 above the feet, 0.52 below, measured
  // from the walk sprite alpha) plus 1 unit clearance. Kids are
  // half-size, so their clearance is half. The feet point must stay out
  // of the expanded box for the BODY to clear the item.
  // Origin/target exception is narrow (v115): a spot at/on an item
  // (desk, ride spot, training item, build spot, bed) sits inside its
  // expanded box, so the ant leaves/arrives through the NEAREST edge of
  // that clearance and routes the middle of the walk around everything.
  // The old v112 rule excluded the origin/target item for the WHOLE
  // walk, which let an ant cross his own item from the far side.
  // Rooms are still walked into (centre clear), but their FURNITURE is
  // an obstacle: garden boxes and the storage room's chests/barrels
  // (alpha-component boxes measured from the room pictures, world units
  // relative to the room centre cx / floorY).
  var ANT_CLEAR_X = 11.5, ANT_CLEAR_TOP = 1.5, ANT_CLEAR_BOT = 12.5;
  var ROOM_FURNITURE = {
    garden: [], // v136: one giant bed — weeders stand IN their quadrant, so no furniture obstacle (was four box obstacles)
    storageroom: [[-63.8, -43.5, -97.6, -75.5], [43.5, 63.7, -97.6, -75.5], [-48.1, -29.7, -122.4, -102.4], [29.5, 47.9, -122.4, -102.4], [-33.8, -21.7, -139.1, -122.2], [-19.8, -7.8, -140.0, -123.1]],
    // v138: furniture-only room pictures — obstacle boxes are the alpha
    // components of Chris's exact furniture assets (build-rooms-exact-v138.py).
    foodstorage: [[-34.5, -21.0, -136.2, -123.3], [-20.5, -7.1, -136.2, -123.3], [-52.4, -25.4, -120.4, -103.1], [25.2, 52.3, -120.4, -103.1], [-65.7, -38.6, -94.6, -77.3], [38.6, 65.7, -94.6, -77.3]],
    kitchen: [[-69.4, 8.0, -219.2, -84.6], [-35.3, -20.1, -129.6, -114.5], [-24.0, -10.0, -137.4, -84.6], [-2.6, 18.2, -83.6, -63.2], [3.5, 69.9, -219.2, -122.2], [20.4, 50.5, -94.0, -73.0], [52.3, 61.2, -112.8, -102.9]],
    queenschamber: [[-52.3, -34.4, -137.4, -105.7], [-51.7, -37.7, -197.8, -145.0], [-27.0, 23.4, -97.4, -73.4], [-27.0, 23.7, -164.4, -99.7], [24.9, 35.5, -143.3, -128.0], [33.7, 46.5, -126.0, -109.3], [37.7, 51.7, -197.8, -145.0]],
    nursery: [[-63.3, -37.5, -191.9, -116.4], [-30.1, -3.6, -219.2, -163.3], [8.1, 62.5, -219.2, -130.1], [18.7, 37.9, -120.4, -96.5]],
    school: [[-68.0, -49.8, -122.3, -95.3], [-60.0, -45.3, -156.8, -133.9], [-47.2, -21.5, -218.7, -157.8], [-38.9, -19.7, -75.1, -63.3], [-29.6, -10.4, -100.2, -88.4], [-14.4, 14.4, -80.6, -49.8], [-6.2, 6.4, -135.6, -121.1], [7.8, 46.0, -130.8, -103.6], [10.2, 29.4, -100.2, -88.4], [19.9, 39.1, -75.1, -63.3], [22.1, 46.4, -218.7, -158.0], [43.8, 70.2, -168.5, -95.9]]
  };
  // v153 (Chris, Dec 19): baked room-picture furniture is overlap-protected.
  // Measured boxes: alpha pixels of each current room picture on a 5-world-unit
  // grid, merged runs, [x0,x1,y0,y1] relative to room cx/floorY. Placement
  // only — ant routing obstacles (ROOM_FURNITURE above) untouched.
  var ROOM_PICTURE_BOXES = {
    storageroom: [[-33.4, -23.4, -135.0, -125.0], [-18.4, -8.4, -135.0, -125.0], [-48.4, -33.4, -115.0, -110.0], [-48.4, -38.4, -110.0, -105.0], [36.6, 51.6, -115.0, -105.0], [-43.4, -38.4, -105.0, -100.0], [41.6, 46.6, -105.0, -100.0], [-63.4, -48.4, -90.0, -80.0], [-63.4, -53.4, -80.0, -75.0], [51.6, 66.6, -90.0, -75.0]],
    garden: [[-33.4, 36.6, -125.0, -120.0], [-38.4, 36.6, -120.0, -115.0], [-43.4, 41.6, -115.0, -110.0], [-43.4, 46.6, -110.0, -105.0], [-48.4, 46.6, -105.0, -100.0], [-48.4, 51.6, -100.0, -95.0], [-53.4, 51.6, -95.0, -90.0], [-53.4, 56.6, -90.0, -85.0], [-58.4, 56.6, -85.0, -80.0], [-63.4, 61.6, -80.0, -75.0], [-63.4, 66.6, -75.0, -65.0], [-63.4, 61.6, -65.0, -60.0], [-58.4, 61.6, -60.0, -55.0], [-58.4, 56.6, -55.0, -50.0], [-53.4, 56.6, -50.0, -45.0], [-53.4, 51.6, -45.0, -40.0], [-48.4, 51.6, -40.0, -35.0], [-48.4, 46.6, -35.0, -30.0], [-43.4, 46.6, -30.0, -25.0], [-43.4, 41.6, -25.0, -20.0], [-38.4, 41.6, -20.0, -15.0], [-38.4, 36.6, -15.0, -10.0], [-33.4, 36.6, -10.0, -5.0]],
    queenschamber: [[-32.9, -22.9, -219.2, -214.2], [27.1, 32.1, -219.2, -214.2], [-37.9, -12.9, -214.2, -209.2], [12.1, 37.1, -214.2, -209.2], [37.1, 52.1, -199.2, -189.2], [-32.9, -12.9, -209.2, -184.2], [12.1, 32.1, -209.2, -184.2], [27.1, 32.1, -184.2, -179.2], [-47.9, -37.9, -199.2, -174.2], [-32.9, -22.9, -184.2, -174.2], [22.1, 32.1, -179.2, -174.2], [37.1, 47.1, -189.2, -174.2], [-37.9, -17.9, -174.2, -169.2], [17.1, 37.1, -174.2, -169.2], [-37.9, -12.9, -169.2, -164.2], [12.1, 37.1, -169.2, -164.2], [-22.9, 22.1, -164.2, -159.2], [-47.9, -42.9, -174.2, -154.2], [-27.9, 22.1, -159.2, -154.2], [42.1, 47.1, -174.2, -154.2], [-27.9, -2.9, -154.2, -149.2], [2.1, 22.1, -154.2, -149.2], [-52.9, -37.9, -154.2, -144.2], [7.1, 27.1, -149.2, -144.2], [37.1, 52.1, -154.2, -144.2], [-52.9, -37.9, -139.2, -134.2], [-27.9, -12.9, -149.2, -134.2], [-52.9, -32.9, -134.2, -129.2], [-27.9, -17.9, -134.2, -129.2], [12.1, 37.1, -144.2, -129.2], [-52.9, -37.9, -129.2, -124.2], [12.1, 47.1, -129.2, -124.2], [-27.9, -12.9, -129.2, -119.2], [7.1, 22.1, -124.2, -119.2], [-27.9, 22.1, -119.2, -114.2], [32.1, 47.1, -124.2, -109.2], [-52.9, -32.9, -124.2, -104.2], [-27.9, 27.1, -114.2, -104.2], [-12.9, 12.1, -104.2, -99.2], [-17.9, 17.1, -99.2, -94.2], [-27.9, 22.1, -94.2, -89.2], [-27.9, 27.1, -89.2, -79.2], [-22.9, 22.1, -79.2, -74.2], [-12.9, 7.1, -74.2, -69.2]],
    nursery: [[-22.9, -17.9, -189.2, -184.2], [27.1, 32.1, -184.2, -179.2], [27.1, 37.1, -179.2, -174.2], [27.1, 32.1, -174.2, -169.2], [47.1, 52.1, -169.2, -164.2], [-27.9, -17.9, -184.2, -159.2], [-32.9, -17.9, -159.2, -154.2], [22.1, 32.1, -169.2, -154.2], [47.1, 57.1, -164.2, -154.2], [-32.9, -2.9, -154.2, -149.2], [27.1, 32.1, -154.2, -149.2], [-37.9, -2.9, -149.2, -144.2], [-32.9, -22.9, -144.2, -139.2], [-12.9, -2.9, -144.2, -139.2], [27.1, 37.1, -149.2, -139.2], [47.1, 52.1, -154.2, -134.2], [57.1, 67.1, -144.2, -134.2], [32.1, 37.1, -134.2, -129.2], [47.1, 67.1, -134.2, -129.2], [27.1, 67.1, -129.2, -124.2], [-57.9, -47.9, -149.2, -119.2], [32.1, 52.1, -124.2, -119.2], [57.1, 67.1, -124.2, -119.2], [-62.9, -47.9, -119.2, -114.2], [32.1, 67.1, -119.2, -114.2], [-62.9, -42.9, -114.2, -109.2], [37.1, 52.1, -114.2, -109.2], [62.1, 67.1, -114.2, -109.2], [-62.9, -47.9, -109.2, -104.2], [-67.9, -47.9, -104.2, -99.2], [57.1, 72.1, -109.2, -99.2], [-62.9, -52.9, -99.2, -94.2], [-57.9, -42.9, -94.2, -84.2], [22.1, 32.1, -89.2, -84.2], [-52.9, -42.9, -84.2, -79.2], [22.1, 37.1, -84.2, -79.2], [22.1, 32.1, -79.2, -74.2]],
    foodstorage: [[-32.9, -22.9, -169.2, -164.2], [-17.9, -7.9, -169.2, -164.2], [-32.9, -7.9, -164.2, -159.2], [-32.9, -22.9, -159.2, -154.2], [-17.9, -7.9, -159.2, -154.2], [-37.9, -27.9, -154.2, -149.2], [27.1, 37.1, -154.2, -149.2], [27.1, 47.1, -149.2, -144.2], [-47.9, -27.9, -149.2, -139.2], [27.1, 52.1, -144.2, -139.2], [-42.9, -37.9, -139.2, -134.2], [37.1, 42.1, -139.2, -134.2], [-52.9, -42.9, -129.2, -124.2], [42.1, 52.1, -129.2, -124.2], [-62.9, -37.9, -124.2, -114.2], [37.1, 62.1, -124.2, -114.2], [-57.9, -47.9, -114.2, -109.2], [47.1, 57.1, -114.2, -109.2]],
    kitchen: [[-37.9, -32.9, -199.2, -194.2], [-42.9, -32.9, -194.2, -184.2], [12.1, 22.1, -194.2, -179.2], [-47.9, -42.9, -179.2, -169.2], [-37.9, -32.9, -184.2, -169.2], [17.1, 22.1, -179.2, -169.2], [32.1, 42.1, -189.2, -169.2], [-47.9, -12.9, -169.2, -164.2], [12.1, 42.1, -169.2, -159.2], [17.1, 42.1, -159.2, -154.2], [-52.9, -12.9, -164.2, -149.2], [32.1, 42.1, -154.2, -149.2], [-47.9, -27.9, -149.2, -144.2], [47.1, 57.1, -144.2, -129.2], [42.1, 57.1, -129.2, -124.2], [37.1, 57.1, -124.2, -119.2], [37.1, 62.1, -119.2, -114.2], [37.1, 67.1, -114.2, -109.2], [47.1, 67.1, -109.2, -104.2]],
    school: [[-32.9, -22.9, -219.2, -209.2], [22.1, 32.1, -219.2, -199.2], [-32.9, -17.9, -209.2, -194.2], [-32.9, -22.9, -194.2, -189.2], [-2.9, 2.1, -189.2, -184.2], [-32.9, -27.9, -189.2, -179.2], [27.1, 32.1, -199.2, -179.2], [-32.9, -22.9, -179.2, -174.2], [27.1, 37.1, -179.2, -174.2], [-37.9, -17.9, -174.2, -169.2], [-7.9, 7.1, -184.2, -169.2], [22.1, 42.1, -174.2, -169.2], [-37.9, -22.9, -169.2, -164.2], [-7.9, -2.9, -169.2, -164.2], [2.1, 7.1, -169.2, -164.2], [22.1, 37.1, -169.2, -164.2], [-7.9, 12.1, -149.2, -144.2], [-12.9, 12.1, -144.2, -139.2], [52.1, 62.1, -149.2, -139.2], [-12.9, -2.9, -139.2, -134.2], [2.1, 12.1, -139.2, -134.2], [-62.9, -47.9, -149.2, -119.2], [-27.9, -12.9, -129.2, -119.2], [12.1, 27.1, -129.2, -119.2], [47.1, 62.1, -139.2, -119.2], [-62.9, -52.9, -119.2, -114.2], [-57.9, -52.9, -114.2, -109.2], [-62.9, -52.9, -109.2, -104.2], [52.1, 62.1, -119.2, -104.2], [-67.9, -47.9, -104.2, -99.2], [-32.9, -22.9, -104.2, -99.2], [-62.9, -47.9, -99.2, -94.2], [-37.9, -22.9, -99.2, -94.2], [22.1, 37.1, -104.2, -94.2], [47.1, 67.1, -104.2, -94.2]],
    clinic: [[-12.9, 12.1, -214.2, -209.2], [-12.9, 17.1, -209.2, -204.2], [-12.9, 12.1, -204.2, -199.2], [-12.9, 17.1, -199.2, -189.2], [27.1, 32.1, -194.2, -189.2], [-32.9, -22.9, -199.2, -184.2], [22.1, 32.1, -189.2, -184.2], [-37.9, -17.9, -184.2, -179.2], [-2.9, 2.1, -189.2, -179.2], [-37.9, 17.1, -179.2, -174.2], [-32.9, 17.1, -174.2, -169.2], [-32.9, -22.9, -169.2, -164.2], [-12.9, 12.1, -169.2, -164.2], [22.1, 37.1, -184.2, -164.2], [-37.9, -22.9, -164.2, -159.2], [-7.9, 12.1, -164.2, -159.2], [27.1, 32.1, -164.2, -159.2], [-37.9, -27.9, -159.2, -154.2], [27.1, 37.1, -159.2, -154.2], [-37.9, -22.9, -154.2, -144.2], [22.1, 37.1, -154.2, -144.2], [-37.9, -32.9, -144.2, -139.2], [-27.9, -22.9, -144.2, -139.2], [22.1, 27.1, -144.2, -139.2], [32.1, 37.1, -144.2, -139.2], [-32.9, -12.9, -134.2, -124.2], [-62.9, -47.9, -139.2, -119.2], [-32.9, -17.9, -124.2, -119.2], [47.1, 62.1, -139.2, -119.2], [-62.9, -52.9, -119.2, -114.2], [-57.9, -52.9, -114.2, -109.2], [-32.9, -12.9, -119.2, -109.2], [-62.9, -52.9, -109.2, -104.2], [-32.9, -17.9, -109.2, -104.2], [17.1, 32.1, -134.2, -104.2], [52.1, 62.1, -119.2, -104.2], [-67.9, -47.9, -104.2, -99.2], [-62.9, -47.9, -99.2, -94.2], [47.1, 67.1, -104.2, -94.2], [-37.9, -22.9, -94.2, -89.2], [-42.9, -22.9, -89.2, -64.2], [22.1, 42.1, -94.2, -64.2]],
    playground: [[-12.9, -7.9, -174.2, -169.2], [7.1, 12.1, -174.2, -169.2], [-12.9, 12.1, -169.2, -154.2], [-12.9, 17.1, -154.2, -149.2], [-7.9, 7.1, -149.2, -144.2], [-47.9, -37.9, -144.2, -139.2], [-52.9, -32.9, -139.2, -129.2], [-52.9, -27.9, -129.2, -119.2], [32.1, 52.1, -114.2, -109.2], [27.1, 57.1, -109.2, -94.2], [7.1, 17.1, -79.2, -74.2], [-12.9, -7.9, -74.2, -69.2], [-2.9, 17.1, -74.2, -69.2], [-17.9, 17.1, -69.2, -54.2]],
    gym: [[-32.9, 2.1, -169.2, -164.2], [-7.9, -2.9, -164.2, -154.2], [27.1, 32.1, -169.2, -154.2], [-7.9, 32.1, -154.2, -149.2], [-7.9, 17.1, -149.2, -144.2], [22.1, 32.1, -149.2, -144.2], [-32.9, -27.9, -164.2, -139.2], [-7.9, -2.9, -144.2, -139.2], [-52.9, -47.9, -139.2, -134.2], [-7.9, 2.1, -139.2, -134.2], [-32.9, -22.9, -139.2, -129.2], [-52.9, -42.9, -134.2, -109.2], [42.1, 52.1, -99.2, -89.2], [47.1, 52.1, -89.2, -84.2], [17.1, 52.1, -84.2, -79.2], [-42.9, -27.9, -74.2, -69.2]]
  };
  function expandBox(b, scale) {
    var f = (scale == null ? 1 : scale);
    return { x0: b.x0 - ANT_CLEAR_X * f, x1: b.x1 + ANT_CLEAR_X * f, y0: b.y0 - ANT_CLEAR_TOP * f, y1: b.y1 + ANT_CLEAR_BOT * f, kind: b.kind, id: b.id, uid: b.uid, cx: b.cx, cy: b.cy, raw: { x0: b.x0, x1: b.x1, y0: b.y0, y1: b.y1 } };
  }
  function itemRawBox(p) {
    var im = IMGS[p.id];
    var h = (im && im.naturalWidth) ? p.w * im.naturalHeight / im.naturalWidth : p.w * 0.8;
    return { x0: p.cx - p.w / 2, x1: p.cx + p.w / 2, y0: p.floorY - h, y1: p.floorY, id: p.id, uid: p.uid };
  }
  function antObstacles(scale) {
    var _eb={x0:2786,x1:2840,y0:4978,y1:5034,kind:'elevatorSquare'}; _eb.raw={x0:_eb.x0,x1:_eb.x1,y0:_eb.y0,y1:_eb.y1}; var out=[_eb]; // v140: avoid square around underground elevator hole unless destination is inside it (using elevator)
    for (var i = 0; i < placed.length; i++) {
      var p = placed[i];
      if (isRoomItem(p.id)) {
        var furn = ROOM_FURNITURE[p.id] || [];
        for (var j = 0; j < furn.length; j++) {
          var r = furn[j];
          out.push(expandBox({ x0: p.cx + r[0], x1: p.cx + r[1], y0: p.floorY + r[2], y1: p.floorY + r[3], kind: 'furniture', id: p.id, uid: p.uid }, scale));
        }
      } else out.push(expandBox(itemRawBox(p), scale));
    }
    return out;
  }
  function queenObstacles() { return antObstacles(1); }
  function pointInBox(x, y, b) { return x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1; }
  function segHitsBox(x0, y0, x1, y1, b) { // segment vs box INTERIOR (grazing an edge/corner is allowed)
    var e = 0.02, lo = { x: b.x0 + e, y: b.y0 + e }, hi = { x: b.x1 - e, y: b.y1 - e };
    var dx = x1 - x0, dy = y1 - y0, t0 = 0, t1 = 1, t;
    if (Math.abs(dx) < 1e-9) { if (x0 <= lo.x || x0 >= hi.x) return false; }
    else { var ta = (lo.x - x0) / dx, tb = (hi.x - x0) / dx; t0 = Math.max(t0, Math.min(ta, tb)); t1 = Math.min(t1, Math.max(ta, tb)); }
    if (Math.abs(dy) < 1e-9) { if (y0 <= lo.y || y0 >= hi.y) return false; }
    else { var tc = (lo.y - y0) / dy, td = (hi.y - y0) / dy; t0 = Math.max(t0, Math.min(tc, td)); t1 = Math.min(t1, Math.max(tc, td)); }
    return t1 > t0;
  }
  function pushOutsideBoxes(x, y, obs) { // nearest way out of any clearance box containing (x,y)
    // Nearest boundary, NOT the boundary toward the destination: a spot
    // sits just in front of (below) its item, so the ant steps out the
    // bottom edge he came in by — pushing toward a destination beyond
    // the item would send him straight through its body.
    var px = x, py = y;
    for (var iter = 0; iter < 12; iter++) {
      var hit = null;
      for (var i = 0; i < obs.length; i++) if (pointInBox(px, py, obs[i])) { hit = obs[i]; break; }
      if (!hit) break;
      var dl = px - hit.x0, dr = hit.x1 - px, dt = py - hit.y0, db = hit.y1 - py;
      var m = Math.min(dl, dr, dt, db);
      if (m === dl) px = hit.x0 - 1;
      else if (m === dr) px = hit.x1 + 1;
      else if (m === dt) py = hit.y0 - 1;
      else py = hit.y1 + 1;
    }
    return { x: px, y: py };
  }
  function routeBody(sx, sy, dx, dy, obs, allowSameBox) {
    var pre = [], post = [];
    var startIn = obs.some(function (b) { return pointInBox(sx, sy, b); });
    var destIn = obs.some(function (b) { return pointInBox(dx, dy, b); });
    var same = null;
    if (startIn && destIn) for (var i = 0; i < obs.length; i++) if (pointInBox(sx, sy, obs[i]) && pointInBox(dx, dy, obs[i])) { same = obs[i]; break; }
    // Already at/on the same item (queen reaction spot -> bed edge; an
    // ant stepping from his item to a spot in front of it): direct only
    // for the queen's established case, or when the segment does not
    // cross the item's actual body.
    if (same && Math.hypot(dx - sx, dy - sy) < 40 && (allowSameBox || !segHitsBox(sx, sy, dx, dy, same.raw))) return [{ x: dx, y: dy }];
    var mx = sx, my = sy, nx = dx, ny = dy;
    if (startIn) { var exit = pushOutsideBoxes(sx, sy, obs); pre.push(exit); mx = exit.x; my = exit.y; }
    if (destIn) { var entry = pushOutsideBoxes(dx, dy, obs); post.push({ x: dx, y: dy }); nx = entry.x; ny = entry.y; }
    // Middle leg avoids every item/object. If an endpoint could not be
    // pushed clear (items packed wall-to-wall), exclude only the boxes
    // still containing that endpoint so the ant is never stuck; the
    // walled-in direct fallback in routeWithObstacles is the last resort.
    var use = obs.filter(function (b) { return !pointInBox(mx, my, b) && !pointInBox(nx, ny, b); });
    var mid = (Math.hypot(nx - mx, ny - my) < 0.01) ? [] : routeWithObstacles(mx, my, nx, ny, use);
    var path = pre.concat(mid, post), out = [];
    for (var j = 0; j < path.length; j++) {
      var q = out[out.length - 1];
      if (!q || Math.hypot(path[j].x - q.x, path[j].y - q.y) > 0.01) out.push({ x: path[j].x, y: path[j].y });
    }
    return out.length ? out : [{ x: dx, y: dy }];
  }
  // v144 ELEVATOR LAW (Chris): ANY ant changing floors uses the usual
  // black-hole door only. Walk AROUND the avoid-square (never through
  // it), approach the door from the front/south, final leg straight
  // into the hole; emerging, first leg straight out of the hole to the
  // door approach. Walking BEHIND the tower/shaft for depth is unchanged
  // (elevatorBehind occlusion) — only floor change is via the door.
  function elevatorDoorPath(sx, sy, dx, dy, scale, queen) {
    var H = (typeof BC !== 'undefined' && BC.HOLE_W) ? BC.HOLE_W : null;
    if (!H) return null;
    var door = { x: H.x, y: H.y + 78 };
    var obs = antObstacles(scale);
    // v146: the avoid-square's only way in/out is the south door
    // approach. An ant left standing inside it (APPEAR, or the runner
    // waiting at the hole for a storage room) must leave/arrive via
    // the door — routeBody's nearest-edge exit pushed him out the TOP
    // of the square, through the tower, or looped him around it.
    var sq = obs[0]; // elevatorSquare is always first in antObstacles
    var startInSq = pointInBox(sx, sy, sq), destInSq = pointInBox(dx, dy, sq);
    if (Math.hypot(dx - H.x, dy - H.y) < 2) {
      if (startInSq) return [{ x: H.x, y: H.y }]; // already at the door — no loop around the top
      return routeBody(sx, sy, door.x, door.y, obs, queen).concat([{ x: H.x, y: H.y }]);
    }
    if (startInSq && destInSq) return [door, { x: dx, y: dy }];
    if (startInSq) return [door].concat(routeBody(door.x, door.y, dx, dy, obs, queen));
    if (destInSq) return routeBody(sx, sy, door.x, door.y, obs, queen).concat([{ x: dx, y: dy }]);
    return null;
  }
  function routeAround(sx, sy, dx, dy, scale) { return elevatorDoorPath(sx, sy, dx, dy, scale, false) || routeBody(sx, sy, dx, dy, antObstacles(scale), false); }
  // v151 (Chris, Dec 19): ant going UPSTAIRS is IN FRONT, fully visible
  // until the black circle hole — no cutout/invisible hole in his back.
  // v150 behind-entry was wrong. Route: around the avoid-square to the
  // front/south door approach, final leg straight north into the hole,
  // drawn in the FRONT layer the whole leg (antBehind below). Walking
  // around (not upstairs) still disappears behind the elevator and
  // still avoids the square — both untouched.
  function holeFrontPath(sx, sy, scale, queen) {
    var H = (typeof BC !== 'undefined' && BC.HOLE_W) ? BC.HOLE_W : null;
    if (!H) return [{ x: sx, y: sy }];
    return elevatorDoorPath(sx, sy, H.x, H.y, scale, queen) || routeBody(sx, sy, H.x, H.y, antObstacles(scale), queen);
  }
  function antBehind(a) { return !a.holeRoute && elevatorBehind(antDrawX(a), antDrawY(a)); } // v151: upstairs ant never clipped by shaft redraw
  if (typeof window !== 'undefined') window.BASE_ROUTE_HOLE = holeFrontPath; // cp6: accountant + queen upstairs, in front to the hole
  function routeQueen(sx, sy, dx, dy) { return elevatorDoorPath(sx, sy, dx, dy, 1, true) || routeBody(sx, sy, dx, dy, antObstacles(1), true); }
  function segBlockedObs(sx, sy, dx, dy, obs) { // re-route check: leaving an item's clearance is not a blockage; entering/crossing one is
    for (var i = 0; i < obs.length; i++) {
      if (pointInBox(sx, sy, obs[i])) continue;
      if (segHitsBox(sx, sy, dx, dy, obs[i])) return true;
    }
    return false;
  }
  function segBlocked(sx, sy, dx, dy, scale) { return segBlockedObs(sx, sy, dx, dy, antObstacles(scale)); }
  function segBlockedQueen(sx, sy, dx, dy) { return segBlocked(sx, sy, dx, dy, 1); }
  function routeWithObstacles(sx, sy, dx, dy, obs) {
    var direct = [{ x: dx, y: dy }];
    var blocked = false, i, j;
    for (i = 0; i < obs.length; i++) if (segHitsBox(sx, sy, dx, dy, obs[i])) { blocked = true; break; }
    if (!blocked) return direct;
    // Only boxes near the walk corridor can matter for the detour.
    var cx0 = Math.min(sx, dx) - 80, cx1 = Math.max(sx, dx) + 80, cy0 = Math.min(sy, dy) - 80, cy1 = Math.max(sy, dy) + 80;
    var near = obs.filter(function (b) { return b.x1 >= cx0 && b.x0 <= cx1 && b.y1 >= cy0 && b.y0 <= cy1; });
    var nodes = [{ x: sx, y: sy }, { x: dx, y: dy }];
    near.forEach(function (b) {
      nodes.push({ x: b.x0, y: b.y0 }, { x: b.x1, y: b.y0 }, { x: b.x0, y: b.y1 }, { x: b.x1, y: b.y1 });
    });
    var N = nodes.length, dist = [], prev = [], done = [];
    for (i = 0; i < N; i++) { dist[i] = Infinity; prev[i] = -1; done[i] = false; }
    dist[0] = 0;
    for (var iter = 0; iter < N; iter++) {
      var u = -1, best = Infinity;
      for (i = 0; i < N; i++) if (!done[i] && dist[i] < best) { best = dist[i]; u = i; }
      if (u < 0) break;
      if (u === 1) break;
      done[u] = true;
      for (j = 0; j < N; j++) {
        if (done[j] || j === u) continue;
        var a = nodes[u], b2 = nodes[j], hit = false;
        for (var k = 0; k < obs.length; k++) if (segHitsBox(a.x, a.y, b2.x, b2.y, obs[k])) { hit = true; break; }
        if (hit) continue;
        var w = Math.hypot(b2.x - a.x, b2.y - a.y);
        if (dist[u] + w < dist[j]) { dist[j] = dist[u] + w; prev[j] = u; }
      }
    }
    if (!isFinite(dist[1])) return direct; // walled in — never stuck
    var path = [], cur = 1;
    while (cur > 0) { path.unshift({ x: nodes[cur].x, y: nodes[cur].y }); cur = prev[cur]; }
    return path.length ? path : direct;
  }
  if (typeof window !== 'undefined') { window.BASE_ROUTE = routeAround; window.BASE_ROUTE_QUEEN = routeQueen; } // cp6: accountant routes around items body-and-all (grown-ant footprint); the queen's underground leg likewise
  // ---- v113/v125 (Chris, Dec 12): ants walk AROUND upstairs objects ----
  // The ant mound, seeds and the seed money bank upstairs are obstacles,
  // expanded by the grown-ant body footprint like the underground items
  // (v125 — v113 used the same 3.5-unit point margin). Target exceptions
  // stay narrow: the mound HOLE is reached via the emerge spot just out
  // of it, then out of the mound's body clearance (come around the
  // mound to the hole, never cross the mound body); a SEED is approached
  // to the edge of its body clearance, so the body clears the seed; the
  // BANK door/walk/hammer points are inside the bank clearance, so the
  // ant enters/leaves through its nearest edge (the front) and routes
  // the middle of the walk around everything. The locked checkpoint-5
  // squirrel scene is NOT routed (its path is approved art).
  // Mound body measured from the surface art (plain-image dome x110-410,
  // y460-720 mapped to world); the hole sits on its front-right face and
  // the emerge spot is just outside the box, south-east.
  var MOUND_BOX = { x0: 2774, x1: 2825, y0: 4981, y1: 5027, kind: 'mound' };
  function moundBox() { // anchored to the hole (on the mound's front-right face) so the emerge spot is always outside the box
    var h = (typeof SCOUT_HOLE_UP !== 'undefined' && SCOUT_HOLE_UP) ? SCOUT_HOLE_UP : null;
    if (!h) return MOUND_BOX;
    return { x0: h.x - 46.8, x1: h.x + 4.2, y0: h.y - 38.3, y1: h.y + 7.7, kind: 'mound' };
  }
  function upObstacles() {
    var out = [expandBox(moundBox(), 1)], i, g, sm;
    if (typeof SCOUT_GIANTS !== 'undefined' && SCOUT_GIANTS) for (i = 0; i < SCOUT_GIANTS.length; i++) {
      g = SCOUT_GIANTS[i];
      if (g.gone) continue;
      // Only seeds the player can see (fog lifted) or already found are
      // obstacles — a scout does not detour around a seed still in fog.
      var found = false;
      if (typeof SUPPLY_SEEDS !== 'undefined' && SUPPLY_SEEDS) for (var j = 0; j < SUPPLY_SEEDS.length; j++) if (SUPPLY_SEEDS[j].id === g.id) found = true;
      if (!found && typeof scoutFogAt === 'function' && scoutFogAt(g.x, g.y) > 128) continue;
      out.push(expandBox({ x0: g.x - 62, x1: g.x + 62, y0: g.y - 46, y1: g.y + 46, kind: 'seed', id: g.id, cx: g.x, cy: g.y }, 1));
    }
    if (typeof SCOUT_SMALL !== 'undefined' && SCOUT_SMALL) for (i = 0; i < SCOUT_SMALL.length; i++) {
      sm = SCOUT_SMALL[i];
      if (sm.taken) continue;
      if (typeof scoutFogAt === 'function' && scoutFogAt(sm.x, sm.y) > 128) continue;
      out.push(expandBox({ x0: sm.x - 7, x1: sm.x + 7, y0: sm.y - 5, y1: sm.y + 5, kind: 'seed', cx: sm.x, cy: sm.y }, 1));
    }
    try {
      var bk = (typeof window !== 'undefined' && ((window.cp6 && window.cp6.bank) || (window.cp5 && window.cp5.bank))) || null;
      if (bk && (bk.built || bk.acorn) && bk.x > 0 && bk.y > 0)
        out.push(expandBox({ x0: bk.x - 57, x1: bk.x + 57, y0: bk.y - 47, y1: bk.y + 47, kind: 'bank', cx: bk.x, cy: bk.y }, 1));
    } catch (e) {}
    return out;
  }
  function boxEdgePoint(b, fx, fy) { // the point on box b's edge nearest the approach from (fx,fy), pushed a hair outside (ray from the object's own centre, so a seed approached from the side is met at its side)
    var cx = (b.cx != null ? b.cx : (b.x0 + b.x1) / 2), cy = (b.cy != null ? b.cy : (b.y0 + b.y1) / 2), dx = fx - cx, dy = fy - cy;
    if (Math.abs(dx) < 1e-6 && Math.abs(dy) < 1e-6) return { x: b.x1 + 1, y: cy };
    var tx = Math.abs(dx) > 1e-6 ? ((dx > 0 ? b.x1 - cx : cx - b.x0) + 1) / Math.abs(dx) : Infinity;
    var ty = Math.abs(dy) > 1e-6 ? ((dy > 0 ? b.y1 - cy : cy - b.y0) + 1) / Math.abs(dy) : Infinity;
    var t = Math.min(tx, ty);
    return { x: cx + dx * t, y: cy + dy * t };
  }
  function routeUp(sx, sy, dx, dy, opts) {
    opts = opts || {};
    var obs = upObstacles(), pre = [], post = [], i, b;
    var emerge = (typeof SCOUT_EMERGE_UP !== 'undefined' && SCOUT_EMERGE_UP) ? SCOUT_EMERGE_UP : null;
    // Starting at the hole (inside the mound box): exit to the emerge spot
    // first, then route — never straight across the mound body.
    var mb = moundBox();
    if (emerge && pointInBox(sx, sy, mb) && !pointInBox(dx, dy, mb)) {
      pre.push({ x: emerge.x, y: emerge.y }); sx = emerge.x; sy = emerge.y;
    }
    // Heading for the hole (inside the mound box): route to the emerge
    // spot, then the short final leg into the hole itself.
    if (emerge && pointInBox(dx, dy, mb) && !pointInBox(sx, sy, mb)) {
      post.push({ x: dx, y: dy }); dx = emerge.x; dy = emerge.y;
    }
    // Starting inside a seed (scout leaving the seed he parked on): step
    // out to the edge toward the destination first.
    for (i = 0; i < obs.length; i++) {
      b = obs[i];
      if (b.kind === 'seed' && pointInBox(sx, sy, b) && !pointInBox(dx, dy, b)) {
        var ep = boxEdgePoint(b, dx, dy); pre.push(ep); sx = ep.x; sy = ep.y; break;
      }
    }
    // Destination inside a seed: approach its edge. With stopAtEdge the
    // edge IS the arrival (runner loading, scout fog target); otherwise
    // the final short leg to the centre is appended (target exception).
    for (i = 0; i < obs.length; i++) {
      b = obs[i];
      if (b.kind === 'seed' && pointInBox(dx, dy, b) && !pointInBox(sx, sy, b)) {
        var ep2 = boxEdgePoint(b, sx, sy);
        if (!opts.stopAtEdge) post.unshift({ x: dx, y: dy });
        dx = ep2.x; dy = ep2.y; break;
      }
    }
    // v125: any other endpoint inside a body clearance (bank door/walk/
    // hammer point, emerge spot inside the mound clearance, a patrol or
    // follower point inside an object) leaves/arrives through the
    // nearest clearance edge; the middle leg avoids every object. The
    // old origin/target exclusion let the whole walk cross that object.
    if (obs.some(function (o) { return pointInBox(sx, sy, o); }) && !obs.some(function (o) { return pointInBox(sx, sy, o) && pointInBox(dx, dy, o); })) {
      var exitUp = pushOutsideBoxes(sx, sy, obs); pre.push(exitUp); sx = exitUp.x; sy = exitUp.y;
    }
    if (obs.some(function (o) { return pointInBox(dx, dy, o); }) && !obs.some(function (o) { return pointInBox(sx, sy, o) && pointInBox(dx, dy, o); })) {
      var entryUp = pushOutsideBoxes(dx, dy, obs); post.unshift({ x: dx, y: dy }); dx = entryUp.x; dy = entryUp.y;
    }
    var use = obs.filter(function (o) { return !pointInBox(sx, sy, o) && !pointInBox(dx, dy, o); }); // endpoints still inside a clearance (packed objects) — never stuck
    var mid = (sx === dx && sy === dy) ? [] : routeWithObstacles(sx, sy, dx, dy, use);
    var path = pre.concat(mid, post), out = [];
    for (i = 0; i < path.length; i++) {
      var p = path[i], q = out[out.length - 1];
      if (!q || Math.hypot(p.x - q.x, p.y - q.y) > 0.01) out.push({ x: p.x, y: p.y });
    }
    return out.length ? out : [{ x: dx, y: dy }];
  }
  function routeUpLegs(sx, sy, pts) { // route each leg of a waypoint list around upstairs objects
    var out = [], cx = sx, cy = sy;
    for (var i = 0; i < pts.length; i++) {
      var leg = routeUp(cx, cy, pts[i].x, pts[i].y);
      for (var j = 0; j < leg.length; j++) {
        var q = out[out.length - 1];
        if (!q || Math.hypot(leg[j].x - q.x, leg[j].y - q.y) > 0.01) out.push(leg[j]);
      }
      cx = pts[i].x; cy = pts[i].y;
    }
    return out;
  }
  function segBlockedUp(sx, sy, dx, dy) { return segBlockedObs(sx, sy, dx, dy, upObstacles()); } // v125: leaving a clearance is not a blockage; crossing/entering one is
  if (typeof window !== 'undefined') { window.BASE_ROUTE_UP = routeUp; window.BASE_ROUTE_UP_LEGS = routeUpLegs; } // cp6's upstairs journeys (queen to bank, accountant to door) route around mound/seeds/bank too
  function placedRect(p) { // v138: a room's footprint is its hexagon (136.86 x 118.5 centred on it); the tall furniture picture overhangs into wall space and must not block neighbouring hexagons
    var im = IMGS[p.id];
    var ph = (im && im.naturalWidth) ? p.w * im.naturalHeight / im.naturalWidth : p.w * 0.8;
    if (isRoomItem(p.id)) return rectOf(p.cx, p.floorY - ph / 2 + HEXW * Math.sqrt(3) / 4, HEXW, HEXW * Math.sqrt(3) / 2);
    return rectOf(p.cx, p.floorY, p.w, ph);
  }
  function roomContaining(cx, floorY) { for (var i=0;i<placed.length;i++){var p=placed[i]; if(isRoomItem(p.id)&&!p.building){var cy=p.floorY-itemH(itemById(p.id))/2; if(hexDist(cx,floorY,p.cx,cy,HEXW)<=0) return p;}} return null; } // v152: furnish ANY room (Chris)
  function overlapsPlaced(cx, floorY, w, h) {
    var r = rectOf(cx, floorY, w, h), host = roomContaining(cx, floorY);
    if (typeof SEED_PILES !== 'undefined') for (var pi = 0; pi < SEED_PILES.length; pi++) { // v155: deleted-storage pile is an obstacle
      var pile = SEED_PILES[pi];
      if (rectsOverlap(r, rectOf(pile.cx, pile.cy + 8, 50, 38))) return true;
    }
    for (var fi = 0; fi < placed.length; fi++) { // v153: no item on baked room furniture (counter, beds, lamps...)
      var fp = placed[fi]; if (!isRoomItem(fp.id) || fp.building) continue;
      var fb = ROOM_PICTURE_BOXES[fp.id] || [];
      for (var fj = 0; fj < fb.length; fj++) { var fr = fb[fj];
        if (rectsOverlap(r, { x0: fp.cx + fr[0], x1: fp.cx + fr[1], y0: fp.floorY + fr[2], y1: fp.floorY + fr[3] })) return true; }
    }
    if (host) { // v152 protected areas: seed-pile centre / garden bed
      var hcy = host.floorY - itemH(itemById(host.id)) / 2;
      if (host.id === 'storageroom' || host.id === 'foodstorage') { if (rectsOverlap(r, rectOf(host.cx, hcy + 26, 52, 52))) return true; }
      if (host.id === 'garden') { if (rectsOverlap(r, rectOf(host.cx, hcy + 58, 125, 116))) return true; }
    }
    return placed.some(function (p) {
      if (host && p.uid === host.uid) return false; // item inside its host room
      return rectsOverlap(r, placedRect(p)); // room slots + other items keep boundaries, no overlap
    });
  }
  function hexOccupied(cell, forId) { // v108/v110: a Weeder auto-plot needs a cleared hexagon with no item box touching it and no other plot. (Room placement uses roomHexOccupied below — Chris's Dec 12 rule is different.)
    for (var i = 0; i < placed.length; i++) {
      var p = placed[i], pr = placedRect(p);
      if (rectTouchesHex(p.cx, pr.y1, pr.x1 - pr.x0, pr.y1 - pr.y0, cell.x, cell.y)) return true;
    }
    if (forId !== 'garden' && typeof WEED_PLOTS !== 'undefined' && WEED_PLOTS) {
      for (var j = 0; j < WEED_PLOTS.length; j++) if (WEED_PLOTS[j].cellK === cell.k && !WEED_PLOTS[j].fading) return true;
    }
    return false;
  }
  function roomHexHasRoom(cell) { // v127: a room occupies the hexagon its CENTRE sits in (its floorY anchor is at/below the hexagon's bottom edge)
    for (var i = 0; i < placed.length; i++) {
      var p = placed[i];
      if (!isRoomItem(p.id)) continue;
      var it = itemById(p.id), cy = p.floorY - (it ? itemH(it) : p.w * 0.8) / 2;
      if (hexDist(p.cx, cy, cell.x, cell.y, HEXW) <= 0) return true;
    }
    return false;
  }
  function roomHexDirectItems(cell) { // v127 (Chris, Dec 12): an ordinary item counts as placed DIRECTLY on a hexagon only when its placement anchor — the bottom-centre point (cx, floorY) where the player set it down — lies inside that hexagon (edge counts). An item anchored in a neighbouring hexagon whose box merely overhangs across the line does NOT count.
    for (var i = 0; i < placed.length; i++) {
      var p = placed[i];
      if (isRoomItem(p.id)) continue;
      if (hexDist(p.cx, p.floorY, cell.x, cell.y, HEXW) <= 0) return true;
    }
    return false;
  }
  function roomHexElevator(cell) { // v128 (Chris, Dec 12): RED when the entrance-elevator shaft/hole footprint passes through this hexagon — no room is built on top of the elevator. The shaft crosses the entrance hexagon and the two above it, so all three are red.
    return rectTouchesHex((ELEVATOR_BOX.x0 + ELEVATOR_BOX.x1) / 2, ELEVATOR_BOX.y1, ELEVATOR_BOX.x1 - ELEVATOR_BOX.x0, ELEVATOR_BOX.y1 - ELEVATOR_BOX.y0, cell.x, cell.y);
  }
  function roomHexOccupied(cell, forId) { // v127 (Chris, Dec 12, correcting v111): RED/not buildable when the hexagon already holds a room OR has items placed directly on it. GREEN/buildable when cleared with no direct items, even if neighbouring items slightly overhang its edge. v128: the entrance elevator's hexagon(s) are RED too.
    if (typeof SEED_PILES !== 'undefined' && forId !== 'storageroom' && forId !== 'foodstorage') // v155: only a storage room can be built on a leftover seed pile
      for (var i = 0; i < SEED_PILES.length; i++) if (hexDist(SEED_PILES[i].cx, SEED_PILES[i].cy, cell.x, cell.y, HEXW) <= 0) return true;
    return roomHexHasRoom(cell) || roomHexDirectItems(cell) || roomHexElevator(cell);
  }
  function placedItemAt(wx, wy) {
    for (var i = placed.length - 1; i >= 0; i--) {
      var p = placed[i], im = IMGS[p.id];
      if (!im || !im.naturalWidth) continue;
      var h = p.w * im.naturalHeight / im.naturalWidth;
      if (wx >= p.cx - p.w / 2 && wx <= p.cx + p.w / 2 && wy >= p.floorY - h && wy <= p.floorY) return p;
    }
    return null;
  }
  function removeItem(uid) { // v160 (Chris): deleting pays salvage — item +$1, room +$2. Only this player-destroy path pays; queen destroying her leaf bed and room-slot cleanup bypass it and pay nothing. Room slots pay nothing.
    for (var i = placed.length - 1; i >= 0; i--) {
      if (placed[i].uid === uid) {
        var p = placed.splice(i, 1)[0];
        if (!p.roomSlot) {
          var salvage = isRoomItem(p.id) ? 2 : 1;
          BR.coins += salvage;
          floatCoin(p.cx, (isRoomItem(p.id) ? roomCentre(p).y : p.floorY - 10) - 6, 1000, salvage === 2 ? '$$' : '$');
        }
        renderMenu(); onItemRemoved(p); return true;
      }
    }
    return false;
  }

  // ---- CHECKPOINT 2: the queen controller (ported from v1, index.html ~469-510) ----
  // v1's QN system, in world coords (v1's queenTo took chamber-image px and
  // converted with toW; placed positions here are already world coords).
  // She walks with her locked walk art; every other moment she uses the
  // established front idle strip. She only takes over AFTER she has arrived
  // underground AND the player places an item (queenFree). Before that,
  // checkpoint 1's arrival (pinned at APPEAR, landing frame + breathe) is untouched.
  var QN = { mode: 'idle', path: [], until: 0, cb: null, wf: 0, flip: false, home: null, busy: false, settled: false };
  var QSPD = 36; // world units per second (v1)
  var QT = 0, qLastNow = 0; // queen clock (v1's T), advanced in the draw step
  var lastDrainNow = 0; // v95: real-time clock for the food/water drain (see stepFrame) — the drain tracks real elapsed time, NOT the capped frame dt
  var EAT_WAIT_S = 3, DRINK_WAIT_S = 3, LAY_WAIT_S = 2, BED_WAIT_S = 2; // v1 EGG_CYCLE values
  var queenFree = false;
  var runningScriptId = null;
  var pendingScripts = []; // {id, cx, floorY} — an item placed while she is busy waits its turn
  function queenTo(wx, wy, cb) { QN.mode = 'walk'; QN.path = routeQueen(queen.x, queen.y, wx, wy); QN.routeDest = { x: wx, y: wy }; QN.routeN = placed.length; QN.cb = cb || null; } // v115: she walks around EVERY item, body and all (build journeys, reactions, return to bed)
  function queenWait(s, cb) { QN.mode = 'act'; QN.until = QT + s; QN.cb = cb || null; }
  function queenHome(cb) {
    if (QN.home) queenTo(QN.home.x, QN.home.y, function () { QN.mode = 'idle'; cb && cb(); });
    else { QN.mode = 'idle'; cb && cb(); }
  }
  function stepQueen(dt) {
    if (QN.mode === 'walk') {
      if (QN.path.length && QN.routeDest && QN.routeN !== placed.length) { QN.routeN = placed.length; if (segBlockedQueen(queen.x, queen.y, QN.path[0].x, QN.path[0].y)) QN.path = routeQueen(queen.x, queen.y, QN.routeDest.x, QN.routeDest.y); } // v115: an item built in her path — re-route around it
      var left = QSPD * dt;
      while (left > 0 && QN.path.length) {
        var p = QN.path[0], dx = p.x - queen.x, dy = p.y - queen.y, d = Math.hypot(dx, dy);
        if (Math.abs(dx) > 1e-3) QN.flip = dx > 0;
        var s = Math.min(left, d);
        queen.x += dx / (d || 1) * s; queen.y += dy / (d || 1) * s; left -= s;
        QN.wf += s / (QUEEN_UNDER_W * 0.06);
        if (s >= d - 1e-6) QN.path.shift();
      }
      if (!QN.path.length) { QN.mode = 'idle'; var cb = QN.cb; QN.cb = null; cb && cb(); }
    } else if (QN.mode === 'act' && QT >= QN.until) {
      QN.mode = 'idle'; var cb2 = QN.cb; QN.cb = null; cb2 && cb2();
    }
  }
  // v1 Q3: the established front idle strip (11 cells 400x420, order 0..10,0,0,0
  // at 7 fps, anchor 200,395 = feet), drawn at her current size.
  var Q3 = { cellW: 400, cellH: 420, ax: 200, ay: 395, fps: 7, order: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0, 0, 0] };
  var Q3_BODY_MATCH = (104 / 200) / (145 / 400);
  var QIDLE = new Image(); var qidleOk = false;
  QIDLE.onload = function () { qidleOk = true; };
  QIDLE.src = 'assets/queen/queen_idle_front_strip_v1.png';
  function drawQueenFront(x, y, w, alpha, now) {
    if (!qidleOk) { sprite(art.landing, 125, 12, x, y, w, alpha); return; }
    var f = Q3.order[Math.floor(now / 1000 * Q3.fps) % Q3.order.length], s = w * Q3_BODY_MATCH / Q3.cellW;
    ctx.save(); ctx.globalAlpha *= alpha;
    ctx.drawImage(QIDLE, f * Q3.cellW, 0, Q3.cellW, Q3.cellH, x - Q3.ax * s, y - Q3.ay * s, Q3.cellW * s, Q3.cellH * s);
    ctx.restore();
  }
  function drawQueen(now) {
    if (QN.dig && QN.mode !== 'walk') { sprite(art.dig, Math.floor((QT - QN.dig.t0) * 8) % 6, 6, queen.x, queen.y, QUEEN_UNDER_W); return; }
    if (QN.mode === 'walk') sprite(art.walk, Math.floor(QN.wf) % 16, 16, queen.x, queen.y, QUEEN_UNDER_W, 1, QN.flip);
    else drawQueenFront(queen.x, queen.y, QUEEN_UNDER_W, 1, now);
  }
  // Advance the game clock and step all the game logic (queen, timers,
  // eggs, kids, trades) WITHOUT drawing. queenFrame (underground) and the
  // upstairs step (v49) both use this — the game keeps running while Chris
  // is upstairs, so the scout keeps scouting and the miner keeps digging.
  // Called at most once per unique `now` (qLastNow): a second call with the
  // same `now` gets dt = 0 and steps nothing, so calling it from both the
  // underground draw and the upstairs draw in one frame is safe.
  function stepFrame(now) {
    var dt = qLastNow ? Math.min(0.1, (now - qLastNow) / 1000) : 0;
    qLastNow = now;
    QT += dt;
    // v95 (Chris, Dec 6): the food/water meters DRAIN at the v1 rate (food
    // 1.0/min, water 1.2/min), clamped at 0, on REAL elapsed time — NOT on
    // the capped frame dt. dt is capped at 0.1 s per call (to stop the game
    // jumping forward after the tab is backgrounded), so when the render
    // loop runs slower than 10 fps the capped dt discards real time: on
    // the live v94 page the browser's rAF ran at ~1 fps, so each frame
    // only credited 0.1 s of the ~1.2 s that actually passed and the
    // meters drained ~12x too slowly (1 point per 12 min instead of
    // ~1/min). The drain is a slow background process that must tick in
    // real time, so it tracks its own clock (lastDrainNow) and drains for
    // the real seconds since the last update, independent of the frame dt.
    // The queen only refills them by eating/drinking at the fridge/cooler,
    // so nothing auto-refills. QT and all game logic still use the capped
    // dt — only the drain uses real time.
    // v101 (Chris, Dec 6 — THE BIG REDESIGN): the drain SCALES with the
    // colony — every ant added makes food AND water drain 1% faster:
    // rate = base x (1 + 0.01 x ant count). Base rates unchanged (food
    // 1.0/min, water 1.2/min). Ant count = ANTS.length — every ant ever
    // born is in ANTS from birth (newKid pushes to ANTS and to its gen's
    // kids; nothing ever removes one), the queen is NOT in ANTS, so the
    // count is exactly the colony size. A bigger colony eats more — that
    // is the point: the player must keep the fridge and cooler fed.
    if (lastDrainNow && now > lastDrainNow) {
      var drainDt = (now - lastDrainNow) / 1000; // real seconds, uncapped
      var drainF = 1 + 0.01 * ANTS.length; // v101: +1% per ant in the colony
      MV.food = Math.max(0, MV.food - METERS.food.drainPerMin * drainF * drainDt / 60);
      MV.water = Math.max(0, MV.water - METERS.water.drainPerMin * drainF * drainDt / 60);
      checkFullMetersReward(); // v158: re-arms below displayed 100; also pays if both display 100 by any path
    }
    lastDrainNow = now;
    stepQueen(dt);
    // Brain timer (v1): runs only while she rests idle and settled on the bed.
    // v100 (Chris, Dec 6): it PAUSES when she leaves the bed — BR.t keeps
    // its remaining time and the timer RESUMES when she settles back on the
    // bed. It does NOT reset to 2:00 (the old v1 brainReset calls are gone);
    // the timer only restarts to 0 after a brain is earned (tapBrainBubble).
    var brainIdle = QN.mode === 'idle' && !QN.busy && mode !== 'carrying' &&
      (typeof state === 'undefined' || state === 'underground' || state === 'menu') && atHome();
    if (mode !== 'carrying' && brainIdle && !BR.ready) { // v110 (Chris, Dec 11): no brain limit — brains accumulate
      BR.t += dt;
      if (BR.t >= BRAIN_EVERY) BR.ready = true;
    }
    stepRoomTimers();
    stepStarvation();
    stepEggs();
    stepKids(dt); // CHECKPOINT 3: the kids walk, ride, go to school, grow
    // v55: while the queen's brain menu is open, its numbers stay live —
    // the S.W.A.R.M.S. counts, the food/water meters and the roster refresh
    // twice a second as ants change task. (bmRefreshT is declared with the
    // v55 block below; var hoisting makes this safe before it runs.)
    // v57: the roster panel refreshes on the same tick while it is open.
    // v59: the roster button lives INSIDE the brain menu now (Chris:
    // "I only want that to be in the brain menu, not in the actual
    // game"), so no game-screen visibility toggle is needed — the
    // button is hidden whenever the menu is hidden.
    if (typeof window !== 'undefined' && QT - bmRefreshT > 0.5) {
      bmRefreshT = QT;
      // v93: the HUD food/water bars refresh here too, so the v1 drain is
      // VISIBLE on the game screen — hudMeters used to run only on a refill,
      // so the bars would have sat at 70 while MV drained underneath.
      hudMeters();
      if (window.BrainMenu3 && BrainMenu3.isOpen) BrainMenu3.refresh();
      if (typeof rosterWin !== 'undefined' && rosterWin && !rosterWin.hidden) renderRosterWin();
    }
  }
  // Called from drawUnderground (index.html) once per frame while she is free.
  function queenFrame(now, phase) { // v128: phase 'back'/'front' = entrance-elevator depth layer (index.html); no phase = draw her + bubbles as before
    stepFrame(now);
    var behind = elevatorBehind(queen.x, queen.y);
    if (!phase || (phase === 'back' && behind) || (phase === 'front' && !behind)) drawQueen(now);
    if (phase === 'back') return; // bubbles draw with the front layer, on top
    drawBrainBubble(now);
    drawRoomTimerBubbles(now);
    drawBasketBubbles(now);
    drawWeedBubbles(now); // v110: plot/Garden countdowns + harvest bubbles
    ANTS.forEach(function (a) { if (!a.bank) drawLevelArrow205(a, now); }); // v205 green level-up arrows
    drawPlaygroundStageTimer(now); // v40 fix 2: the slide ride's timer ABOVE the slide
    drawSchoolStageTimer(now); // v40 fix 4: the desk timer ABOVE the desk (grow when it finishes)
    drawTradeTrainTimer(now); // CHECKPOINT 4: the 8s training countdown ABOVE the trade item being trained at
    drawRoomJobTimers(now); // v143: room-job training + clinic patient timers
    // v90 (Chris Dec 4): miner dig timer removed — no timer above a working ant.
    if (QN.mode === 'walk') positionTarget();
  }
  window.BASE_QUEEN = {
    get free() { return queenFree; },
    draw: queenFrame,
    step: stepFrame, // v49: advance the clock + step the logic without drawing (upstairs — the game keeps running while Chris is up there)
    drawUp: drawUpScout, // v49: draw the scout(s) on the surface while they are out (upstairs); v52: also the patrolling soldier(s)
    tapUp: tapUpScout, // v96 (Chris, Dec 6): a surface tap on/near a WAITING scout (parked on a giant seed) releases him to carry it home — index.html's endPtr calls this in state 'entered'. tapUpScout is a hoisted function declaration (defined in the scout section below), so this reference resolves.
    elevatorBehind: elevatorBehind, // v137: cp6 queen journey draws in her depth layer
    queenHome: queenHome, // v84 (cp6): the bank build sends her back to the bed — the base layer's own queenHome, exposed so cp6 can call it (it lives inside this IIFE, so it was not reachable from cp6 before). One additive line; no behaviour change for checkpoints 1-5.
  };

  // ---- CHECKPOINT 2: the brain timer (v1 CHAMBER_BUB / BRAIN_BED_ONLY) ----
  // v1: a 2-minute timer that runs ONLY while she rests idle and settled on her
  // Royal grass bed. When it completes, a brain bubble appears above her head;
  // tap = +1 brain, 2-3 coins (counted in BR.coins; checkpoint 2 has no money
  // HUD and no idea minigame). The timer PAUSES whenever she leaves the bed
  // (v100, Chris Dec 6: it keeps its remaining time and continues when she
  // goes back to her bed — it does NOT reset to 2:00). The timer only
  // restarts to 0 after a brain is earned (tapBrainBubble).
  var BRAIN_EVERY = 120; // v1 CHAMBER_BUB.EVERY_S
  var BRAIN_COINS = [2, 3]; // v1
  // v110 (Chris, Dec 11): NO BRAIN LIMIT. The 5-brain storage idea and 10-brain bank idea remain milestones; earning continues past both.
  var BR = { t: 0, ready: false, brains: 0, coins: 0 };
  function queenHeadW() { return { x: queen.x, y: queen.y - QUEEN_UNDER_W * 0.58 }; } // v1
  function atHome() {
    if (!QN.home) return false;
    return Math.hypot(queen.x - QN.home.x, queen.y - QN.home.y) < 2; // v1 (<2 world units)
  }
  function bubbleR() {
    var pxw = spp * view.s;
    return Math.max(19, Math.min(30, HEX.w * pxw * 0.13)) / pxw; // v1
  }
  var IBRAIN = new Image(); IBRAIN.src = 'assets/menu-ant/iBrain.webp';
  // v55 fix 1 (Chris, Nov 21): the bubble must ALSO appear while the build
  // menu is open (state === 'menu'). The timer already runs in menu state,
  // but the old `state === 'menu'` suppression meant that at 00:00 the
  // screen showed neither the counter (hidden once BR.ready) nor the
  // bubble. The placing suppression stays (hidden while carrying, per v1).
  function brainBubble() {
    if (!BR.ready || mode === 'carrying') return null;
    var h = queenHeadW(), r = bubbleR();
    return { kind: 'brain', x: h.x, y: h.y - r - 4 / (spp * view.s), r: r }; // v1, hidden while placing
  }
  // v1's brain counter (port-b TIMERS_SRC, NP5 drawTag, unchanged from dfc7b054):
  // the counter on top of the queen in the royal chamber IS the brain-giver.
  // It counts down the 120s brain timer above her head; at 0:00 the brain
  // bubble appears and tapping it gives +1 brain and 2-3 coins, and the
  // counter restarts. mmss is zero-padded ("02:00"); the tag is drawn in
  // screen space (constant size whatever the zoom), white with a dark outline,
  // baseline bottom, at queen.y - QUEEN_UNDER_W*0.62. Same condition as v1:
  // only while she rests idle and settled on the bed, not ready, not busy.
  // v1 draws it in underground AND menu states, with no placing check (the
  // timer itself pauses while placing). The meters exist now (food/water at
  // the top), but there is no drain, so the starve-red flash does not apply
  // (always white).
  function brainMmss(sec) {
    sec = Math.max(0, Math.ceil(sec - 1e-6));
    return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
  }
  function drawTag(x, y, txt, mid, col) {
    var m = ctx.getTransform(), X = m.a * x + m.c * y + m.e, Y = m.b * x + m.d * y + m.f, d = view.d || 1;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.font = '700 ' + (11 * d) + "px 'BM3 Sans','DejaVu Sans',sans-serif";
    ctx.textAlign = 'center'; ctx.textBaseline = mid ? 'middle' : 'bottom';
    ctx.lineJoin = 'round'; ctx.lineWidth = 3 * d; ctx.strokeStyle = 'rgba(0,0,0,.72)';
    ctx.strokeText(txt, X, Y); ctx.fillStyle = col || '#fff'; ctx.fillText(txt, X, Y);
    ctx.restore();
  }
  function drawBrainBubble(now) {
    var b = brainBubble();
    if (b) {
      var k = 1 + .06 * Math.sin(now / 200), Rr = b.r * k, lw = 3 / (spp * view.s); // v1 pulse
      ctx.save();
      ctx.beginPath(); ctx.arc(b.x, b.y, Rr, 0, 7);
      ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fill();
      ctx.lineWidth = lw; ctx.strokeStyle = '#f3cf82'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(b.x - Rr * .28, b.y + Rr * .9);
      ctx.lineTo(b.x, b.y + Rr * 1.32); ctx.lineTo(b.x + Rr * .28, b.y + Rr * .9);
      ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fill();
      if (IBRAIN.complete && IBRAIN.naturalWidth) {
        var q = Rr * 1.5;
        ctx.drawImage(IBRAIN, b.x - q / 2, b.y - q / 2, q, q);
      }
      ctx.restore();
      return;
    }
    // v1 brain counter (see above): counts down BRAIN_EVERY-BR.t above her head.
    // Checkpoint 6 stops at 10 brains: no counter once she has 10.
    if (!BR.ready && atHome() && QN.mode === 'idle' && !QN.busy) {
      drawTag(queen.x, queen.y - QUEEN_UNDER_W * 0.62, brainMmss(BRAIN_EVERY - BR.t), 0, 0);
    }
  }
  // v1 floatTxt2 (DOM): a floating "+1" at screen coords, then it fades away.
  function worldToScreen(x, y) {
    var c = worldToCanvas(x, y);
    var panY = (typeof pan !== 'undefined' ? pan : 0);
    return { x: view.x + c.x * view.s, y: view.y + (c.y - panY) * view.s };
  }
  function floatTxt(t, wx, wy) {
    var game = document.querySelector('#game');
    if (!game) return;
    var s = worldToScreen(wx, wy);
    var d = document.createElement('div');
    d.textContent = t;
    d.style.cssText = "position:absolute;left:" + s.x + "px;top:" + s.y + "px;transform:translate(-50%,-50%);z-index:9460;pointer-events:none;color:#ffe38a;font:800 20px/1 'BM3 Sans','DejaVu Sans',sans-serif;text-shadow:0 2px 3px #000,0 0 6px #000a;transition:opacity .6s,margin-top .6s";
    game.appendChild(d);
    requestAnimationFrame(function () { d.style.opacity = '0'; d.style.marginTop = '-28px'; });
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 700);
  }
  // v97 (Chris, Dec 6): the GREEN $ earning cue — a green "$" that shines
  // for ~1 s above the ant who earned seed money, so the player sees who
  // earned it and where it came from. Green is the seed-money colour
  // (#58d64d, the seed-money pill). Same DOM-float pattern as floatTxt
  // (gold "+1"), but green, bigger, and a 1 s pop+fade: it pops to 1.25x
  // with a bright green glow, then floats up and fades over 1 s.
  function floatCoin(wx, wy, durMs, txt) { // v157: optional longer life; v160: txt for $$ salvage
    var game = document.querySelector('#game');
    if (!game) return;
    if (window.ANT_SOUND && ANT_SOUND.register) ANT_SOUND.register(); // v191: cash register any time the $ appears
    var s = worldToScreen(wx, wy);
    var d = document.createElement('div');
    d.textContent = txt || '$';
    d.style.cssText = "position:absolute;left:" + s.x + "px;top:" + s.y + "px;transform:translate(-50%,-50%) scale(1);z-index:9460;pointer-events:none;color:#58d64d;font:800 26px/1 'BM3 Sans','DejaVu Sans',sans-serif;text-shadow:0 0 10px #58d64d,0 2px 3px #000;transition:opacity " + ((durMs || 1000) / 1000) + "s,margin-top " + ((durMs || 1000) / 1000) + "s,transform .3s";
    game.appendChild(d);
    requestAnimationFrame(function () { d.style.transform = 'translate(-50%,-50%) scale(1.25)'; d.style.opacity = '0'; d.style.marginTop = '-32px'; });
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, durMs || 1000);
  }
  function tapBrainBubble(b) {
    BR.ready = false; BR.t = 0; BR.brains += 1; // v110: no cap — brains keep counting past 10
    // v106 (Chris, Dec 8): the 5th brain gives the STORAGE ROOM idea — the
    // three-brain minigame, 500 ms later (mirrors cp6's 10th-brain bank
    // game). Only on the exact 5th tap (BR.brains === 5): a shortcut that
    // starts at 8/9 brains never passes through 5, so it never triggers.
    // Brain earning CONTINUES past 5 toward 10 — nothing is capped here;
    // the 10th-brain bank game is untouched (cp6's own poll).
    if (BR.brains === 5 && !storageUnlocked && !storageIdeaGame && !storageIdeaSched) { storageIdeaSched = true; setTimeout(function () { storageIdeaSched = false; startStorageIdeaGame(); }, 500); }
    if ((BR.brains === 1 || BR.brains === 3 || BR.brains === 7 || BR.brains === 12 || BR.brains === 14 || BR.brains === 16 || BR.brains === 18) && !roomIdeaDone[BR.brains] && !roomIdeaGame && !roomIdeaSched) { var _ms = BR.brains; roomIdeaSched = true; setTimeout(function () { roomIdeaSched = false; startRoomIdeaGame(_ms); }, 500); } // v137 room idea game
    var n = BRAIN_COINS[0] + Math.floor(Math.random() * (BRAIN_COINS[1] - BRAIN_COINS[0] + 1));
    if (placed.some(function (p) { return p.id === 'queenschamber' && !p.building; })) n += 1; // v137: chamber bed brain timer pays +$1
    BR.coins += n;
    floatTxt('+1', b.x, b.y);
    floatCoin(b.x, b.y - 6); // v97: green $ above the queen — she earned coins (offset from the +1 so they do not sit on top of each other)
    refreshMenuAfford(); // v97: the balance changed, refresh the BUILD buttons
    // (coins counted in BR.coins; no money HUD in checkpoint 2, no idea minigame)
  }

  // ---- CHECKPOINT 2: the fridge / water room timers (v1 R3-5 / ROOM_STALL_S) ----
  // v1: the kitchen counts down 5:00 and the water room 7:00 (ROOM_STALL_S).
  // v101 (Chris, Dec 6): BOTH are 5:00 now — the cooler goes 7:00 -> 5:00.
  // The countdown is drawn over the item; at 00:00 it stops and a leaf (fridge)
  // / water-drop (cooler) bubble pops over the item. Tap = she walks over and
  // eats / drinks (3s, the existing reaction) and the timer restarts. The 3s
  // eat/drink itself has no visible countdown in v1 — the room timer is the
  // visible countdown. The timer starts only after the item is built (the
  // cloud is gone), never while the cloud is still going. The meters exist
  // now (food/water at the top), but there is no drain, so the timer never
  // starves.
  var ROOM_STALL_S = { fridge: 300, watercooler: 300, kitchen: 1500 }; // v140 kitchen 25min -5/culinary ant // v137: Kitchen = fridge + cooler, same 5:00 // v101: both 5:00 (v1 kitchen 300, water was 420)
  // v126 (Chris, Dec 12): "Same if I add a fridge, it's supposed to act
  // just like a fridge, and same with the water cooler." Timers are PER
  // COPY (keyed by uid): each fridge/cooler has its own 5:00 countdown,
  // its own bubble, its own eat/drink. Before v126 there was one timer
  // per TYPE over the first copy only, and building a second fridge
  // restarted the first one's wait.
  var roomTimers = {}; // uid -> {id, start, ready} in queen-clock (QT) seconds
  var ILEAF = new Image(); ILEAF.src = 'assets/icons/fi_leaf.webp';
  var IDROP = new Image(); IDROP.src = 'assets/icons/icon_water_droplet.png';
  function startRoomTimer(id, uid) {
    if (!ROOM_STALL_S[id]) return;
    if (uid == null) { var p0 = null; for (var i = 0; i < placed.length; i++) if (placed[i].id === id) { p0 = placed[i]; break; } if (!p0) return; uid = p0.uid; }
    roomTimers[uid] = { id: id, start: QT, ready: false };
  }
  function clearRoomTimer(uid) { delete roomTimers[uid]; }
  function kitchenDur(uid){ var n=0; for(var i=0;i<ANTS.length;i++) if(ANTS[i].job==='culinary'&&ANTS[i].roomJob&&ANTS[i].roomJob.roomUid===uid&&ANTS[i].roomJob.trained) n++; return Math.max(300,1500-300*Math.min(4,n)); } // v140
  function roomTimerDur(rt){ return rt.id==='kitchen'?kitchenDur(rt.uid||0):ROOM_STALL_S[rt.id]; }
  function roomTimerLeft(uid) {
    var rt = roomTimers[uid];
    if (!rt) return null; rt.uid = uid;
    return Math.max(0, rt.start + roomTimerDur(rt) - QT);
  }
  var AUTO_BUBBLE_S = 1.5;
  // v205 (Chris, Dec 26): automation is EARNED per ant. Assigned ants start
  // manual (player clicks bubbles); each whole round -> green arrow above
  // the ant; press arrow -> jump + level; 5 levels -> ant automates.
  // No round credit while an arrow waits. Death/replacement starts at 0
  // (fields live on the ant, saved with ANTS).
  function autoLvl(a) { return a ? Math.min(5, a.autoLvl || 0) : 0; }
  function isAutoAnt(a) { return !!a && autoLvl(a) >= 5 && !a.levelPending; }
  function creditRound205(a) { if (!a || autoLvl(a) >= 5 || a.levelPending) return false; a.levelPending = true; return true; }
  function pressLevelArrow205(a) { if (!a || !a.levelPending) return false; a.levelPending = false; a.autoLvl = Math.min(5, autoLvl(a) + 1); a.jumpT0 = QT; snd('pop'); return true; }
  function jumpDy205(a) { if (!a || a.jumpT0 == null) return 0; var u = (QT - a.jumpT0) / 0.55; if (u < 0 || u >= 1) return 0; return -Math.sin(u * Math.PI) * 10; }
  function drawLevelArrow205(a, now) {
    if (!a || !a.levelPending || a.hidden || a.state === 'gone') return;
    var bob = Math.sin((now || 0) / 220 + (a.ph || 0)) * 2.5, x = a.x, y = a.y - 34 + bob;
    ctx.save(); ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x, y + 9); ctx.lineTo(x - 8, y - 3); ctx.lineTo(x - 3.2, y - 3); ctx.lineTo(x - 3.2, y - 11); ctx.lineTo(x + 3.2, y - 11); ctx.lineTo(x + 3.2, y - 3); ctx.lineTo(x + 8, y - 3); ctx.closePath();
    ctx.fillStyle = '#35c759'; ctx.strokeStyle = '#14532d'; ctx.lineWidth = 1.6; ctx.fill(); ctx.stroke(); ctx.restore();
  }
  function hitLevelArrow205(w) { // generous phone hit box above the ant
    var best = null, bd = 1e18;
    ANTS.forEach(function (a) { if (!a.levelPending || a.hidden || a.state === 'gone') return; if (a.bank) return; var d = Math.hypot(w.x - a.x, w.y - (a.y - 34)); if (d <= 26 && d < bd) { bd = d; best = a; } });
    return best;
  }
  if (typeof window !== 'undefined') window.BASE_LEVEL = { lvl: autoLvl, isAuto: isAutoAnt, credit: creditRound205, press: pressLevelArrow205, jumpDy: jumpDy205, drawArrow: drawLevelArrow205, get QT() { return QT; } };
  function snd(name){ try{ if(window.ANT_SOUND&&ANT_SOUND[name])ANT_SOUND[name](); }catch(e){} } // v173 Chris sound clips // v169 (Chris, Dec 22): assigned ants run their room — the bubble still SHOWS, then the ant triggers it, like the player tapped it
  function culinaryTrained(uid){ var n=0; for(var i=0;i<ANTS.length;i++) if(ANTS[i].job==='culinary'&&ANTS[i].roomJob&&ANTS[i].roomJob.roomUid===uid&&ANTS[i].roomJob.trained&&!ANTS[i].patient) n++; return n; } // v171: a patient in a clinic bed cannot walk up and trigger it
  // v170 (Chris, Dec 22): a fridge/cooler INSIDE the Kitchen is run by the
  // kitchen's culinary ants too — its bubble shows, then it collects itself.
  // Outside the Kitchen, or no culinary ant assigned there, it still waits
  // for the player's tap, as before.
  function culinaryRoomUid205(rt, uid) {
    if (rt.id === 'kitchen') return uid;
    if (rt.id === 'fridge' || rt.id === 'watercooler') { var p = placedByUid(uid); if (!p || p.building) return null; var room = roomContaining(p.cx, p.floorY); return (room && room.id === 'kitchen') ? room.uid : null; }
    return null;
  }
  function autoRoomTimer(rt, uid) { // v205: only a level-5 culinary ant automates; mixed room: he triggers, manual ants don't block
    var ru = culinaryRoomUid205(rt, uid); if (ru == null) return false;
    return culinaryAnts(ru).some(isAutoAnt);
  }
  // v171 (Chris, Dec 22): the assigned ant must physically WALK UP to the
  // thing before initializing it — no remote trigger. The bubble shows
  // while he walks (and at least AUTO_BUBBLE_S, like a player tap), and
  // the collect fires only on arrival: fridge/cooler = beside it facing
  // it; kitchen = stove (food) and water source/basin (water), two
  // culinary ants in parallel when available, one ant stove-then-water
  // otherwise. One combined centre bubble/display/amounts unchanged.
  var autoWalkTasks = [];
  function culinaryAnts(uid){var out=[];for(var i=0;i<ANTS.length;i++){var a=ANTS[i];if(a.job==='culinary'&&a.roomJob&&a.roomJob.roomUid===uid&&a.roomJob.trained&&!a.patient)out.push(a);}return out;}
  function autoAntFree(a){return a.roomJob&&a.roomJob.phase!=='autoWalk'&&a.roomJob.phase!=='autoWait';}
  function releaseAutoAnt(a){if(a&&a.roomJob&&(a.roomJob.phase==='autoWalk'||a.roomJob.phase==='autoWait')){a.path=[];a.cb=null;a.roomJob.phase='station';a.roomJob.until=QT+3;a.roomJob.animT0=QT;a.state='roomwork';}}
  function removeAutoTask(task,release){var i=autoWalkTasks.indexOf(task);if(i>=0)autoWalkTasks.splice(i,1);var rt=roomTimers[task.uid];if(rt&&rt.walkTask===task)rt.walkTask=null;if(release)task.legs.forEach(function(l){if(l.ant)releaseAutoAnt(l.ant);});}
  function autoLegSpot(task,leg,ant){
    if(leg.spot)return leg.spot;
    var p=placedByUid(task.uid);if(!p)return null;
    var side=ant.x<=p.cx?-1:1; // stand beside the fridge/cooler, facing it
    return leg.spot={x:p.cx+side*(p.w/2+11),y:p.floorY+6,face:-side,label:task.id};
  }
  function assignAutoLeg(task,leg,ant){
    var spot=autoLegSpot(task,leg,ant);if(!spot)return false;
    if(task.id==='kitchen'){var _o3=culinaryOrder202(ant);spot={x:spot.x+(spot.face<0?_o3*13:-_o3*13),y:spot.y+(_o3%2)*9,face:spot.face,label:spot.label};} // v202 no stacking at stove/water
    leg.ant=ant;leg.started=true;leg.arrived=false;
    ant.roomJob.phase='autoWalk';ant.roomJob.face=spot.face;
    walkAnt(ant,{x:spot.x,y:spot.y},function(){
      leg.arrived=true;
      if(ant.roomJob){ant.roomJob.phase='autoWait';ant.roomJob.face=spot.face;ant.roomJob.until=QT+3;ant.roomJob.animT0=QT;ant.state='roomwork';}
      advanceAutoTask(task);
    });
    return true;
  }
  function advanceAutoTask(task){
    if(autoWalkTasks.indexOf(task)<0)return;
    // one-ant kitchen: stove arrived -> same ant walks to the water source
    for(var i=0;i<task.legs.length;i++){var leg=task.legs[i];
      if(!leg.started&&task.legs[0].arrived&&task.legs[0].ant&&task.legs[0].ant.roomJob&&task.legs[0].ant.roomJob.phase==='autoWait'){assignAutoLeg(task,leg,task.legs[0].ant);return;}}
    tryCollectAutoTask(task);
  }
  function tryCollectAutoTask(task){
    if(QT<task.showUntil)return; // bubble shows at least AUTO_BUBBLE_S
    for(var i=0;i<task.legs.length;i++)if(!task.legs[i].arrived)return; // arrival before trigger
    var rt=roomTimers[task.uid],kp=placedByUid(task.uid);
    if(!rt||!rt.ready||rt.walkTask!==task||!kp||kp.building||(!task.manual&&!autoRoomTimer(rt,task.uid))){removeAutoTask(task,true);return;}
    var ants=task.legs.map(function(l){return l.ant;}); ants.filter(function(a,i){return a&&ants.indexOf(a)===i;}).forEach(creditRound205); // v205 round credit (manual or auto collect; no credit while arrow waits)
    removeAutoTask(task,false);
    if(task.id==='kitchen'){
      var _km=kitchenBountyMult(task.uid);
      startRoomTimer('kitchen',task.uid);
      flyIcons('food',kp.cx,kp.floorY-itemH(itemById('kitchen'))/2,_km);
      flyIcons('water',kp.cx,kp.floorY-itemH(itemById('kitchen'))/2,_km);
    }else{
      startRoomTimer(task.id,task.uid);
      if(task.id==='fridge')snd('eating'); // v173: leaves from the fridge collect
      flyIcons(task.id==='fridge'?'food':'water',kp.cx,kp.floorY-itemH(itemById(task.id))/2);
    }
    ants.forEach(releaseAutoAnt);
  }
  function assignAutoTask(task){
    var free=culinaryAnts(task.roomUid).filter(autoAntFree);
    if (!task.manual) free = free.filter(isAutoAnt); // v205 auto legs only level-5 ants
    else free.sort(function(a,b){return autoLvl(a)-autoLvl(b);}); // manual: lowest level earns first
    if(!free.length)return;
    var kp=placedByUid(task.uid);if(!kp)return;
    free.sort(function(a,b){return Math.hypot(a.x-kp.cx,a.y-kp.floorY)-Math.hypot(b.x-kp.cx,b.y-kp.floorY);});
    for(var i=0;i<task.legs.length&&free.length;i++){
      if(task.legs[i].started)continue;
      // kitchen second leg with only one ant total goes sequential (advanceAutoTask)
      if(task.id==='kitchen'&&i===1&&task.legs[0].started&&free.length<1)break;
      assignAutoLeg(task,task.legs[i],free.shift());
    }
  }
  function startAutoTask(rt,uid,manual){
    var kp=placedByUid(uid);if(!kp||kp.building)return;
    var roomUid=uid,legs;
    if(rt.id==='kitchen'){
      var c=roomCentre(kp);
      legs=[{spot:{x:c.x-42,y:c.y-24,face:-1,label:'stove'},ant:null,started:false,arrived:false},
            {spot:{x:c.x+38,y:c.y-24,face:1,label:'water'},ant:null,started:false,arrived:false}];
    }else{
      var room=roomContaining(kp.cx,kp.floorY);if(!room)return;roomUid=room.uid;
      legs=[{spot:null,ant:null,started:false,arrived:false}];
    }
    var task={id:rt.id,uid:uid,roomUid:roomUid,legs:legs,showUntil:manual?QT:QT+AUTO_BUBBLE_S,manual:!!manual};
    rt.walkTask=task;rt.autoAt=null;autoWalkTasks.push(task);assignAutoTask(task);
  }
  function stepAutoWalkTasks(){
    for(var i=autoWalkTasks.length-1;i>=0;i--){var task=autoWalkTasks[i];
      var rt=roomTimers[task.uid],kp=placedByUid(task.uid);
      if(!rt||!rt.ready||rt.walkTask!==task||!kp||kp.building||(!task.manual&&!autoRoomTimer(rt,task.uid))){removeAutoTask(task,true);continue;}
      task.legs.forEach(function(l){if(l.started&&l.ant&&(!l.ant.roomJob||l.ant.patient||ANTS.indexOf(l.ant)<0)){l.ant=null;l.started=false;l.arrived=false;}}); // v171: leg ant lost (patient/dead) — another culinary ant takes the leg
      if(task.legs.some(function(l){return !l.started;}))assignAutoTask(task);
      advanceAutoTask(task);
    }
  }
  function stepRoomTimers() {
    for (var uid in roomTimers) {
      var rt = roomTimers[uid];
      if (!rt.ready && roomTimerLeft(uid) <= 0) { rt.ready = true; rt.autoAt = null; } // 00:00: bubble appears
      // v169/v170 automatic, v171 walk-up: bubble shows, assigned culinary
      // ant walks to the fridge/cooler/stove/water source, collect on arrival.
      if (rt.ready && autoRoomTimer(rt, +uid)) {
        if (!rt.walkTask) startAutoTask(rt, +uid);
      } else if (rt.ready) rt.autoAt = null;
    }
    stepAutoWalkTasks();
  }
  function roomTimerBubble(id, uid) { // one copy's bubble (uid), or the first ready copy of the type
    if (mode === 'carrying') return null;
    for (var i = 0; i < placed.length; i++) {
      var p = placed[i];
      if (p.id !== id || p.building) continue;
      if (uid != null && p.uid !== uid) continue;
      var rt = roomTimers[p.uid];
      if (!rt || !rt.ready) { if (uid != null) return null; continue; }
      var r = bubbleR();
      var im = IMGS[p.id];
      var h = (im && im.naturalWidth) ? p.w * im.naturalHeight / im.naturalWidth : p.w * 0.8;
      return { kind: id === 'fridge' ? 'eat' : id === 'kitchen' ? 'eatdrink' : 'drink', id: id, uid: p.uid, x: p.cx, y: p.id === 'kitchen' ? p.floorY - h / 2 : p.floorY - h - r * 2.2, r: r }; // v137: room bubble in the MIDDLE of the room
    }
    return null;
  }
  function roomTimerBubbles() { // v126: every ready fridge/cooler bubble
    var out = [], ids = ['fridge', 'watercooler', 'kitchen'];
    for (var k = 0; k < ids.length; k++)
      for (var i = 0; i < placed.length; i++) {
        if (placed[i].id !== ids[k]) continue;
        var b = roomTimerBubble(ids[k], placed[i].uid);
        if (b) out.push(b);
      }
    return out;
  }
  function drawRoomTimerBubbles(now) {
    for (var i = 0; i < placed.length; i++) { // v126: each copy draws its own
      var p = placed[i], id = p.id;
      if ((id !== 'fridge' && id !== 'watercooler' && id !== 'kitchen') || p.building) continue;
      var im = IMGS[p.id];
      var h = (im && im.naturalWidth) ? p.w * im.naturalHeight / im.naturalWidth : p.w * 0.8;
      var left = roomTimerLeft(p.uid);
      // Countdown over the item while the timer runs: v1's drawTag (NP5),
      // zero-padded mmss, white with a dark outline — same as the brain counter.
      if (left !== null && left > 0) {
        drawTag(p.cx, id === 'kitchen' ? p.floorY - h / 2 : p.floorY - h - 8, brainMmss(left), 1, 0); // v137: room timer in the MIDDLE of the room
      }
      // Leaf / drop bubble at 00:00 (v1's eat/drink bubble, same bubble style).
      var b = roomTimerBubble(id, p.uid);
      if (b) {
        var k = 1 + .06 * Math.sin(now / 200), Rr = b.r * k, lw = 3 / (spp * view.s);
        var ic = (b.kind === 'eat') ? ILEAF : IDROP;
        ctx.save();
        ctx.beginPath(); ctx.arc(b.x, b.y, Rr, 0, 7);
        ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fill();
        ctx.lineWidth = lw; ctx.strokeStyle = '#f3cf82'; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(b.x - Rr * .28, b.y + Rr * .9);
        ctx.lineTo(b.x, b.y + Rr * 1.32); ctx.lineTo(b.x + Rr * .28, b.y + Rr * .9);
        ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fill();
        if (ic.complete && ic.naturalWidth) {
          var q = Rr * 1.36, a = ic.naturalWidth / ic.naturalHeight || 1;
          var w = a >= 1 ? q : q * a, hh = a >= 1 ? q / a : q;
          ctx.drawImage(ic, b.x - w / 2, b.y - hh / 2, w, hh);
        }
        ctx.restore();
      }
    }
  }
  // ---- v40 fix 2: the SLIDE timer goes ABOVE THE SLIDE (Chris, Nov 16) ----
  // v39 drew the playground stage timer (12s) at the entrance hexagon centre.
  // Chris: "The timer for the slide must be above the slide." So the timer is
  // drawn above the park piece the kid is RIDING — the slide, swing set,
  // teeter totter or spinning circle — at that piece's position, in v1's
  // drawTag style (zero-padded mmss, white 11px bold, dark outline), the
  // same "above the item" offset as the fridge/cooler room timers (piece
  // top - 8). It is the kid's 12s ride countdown (arrT + PLAY_S - QT): the
  // first ride AND a later ride (a waiting kid taking a freed piece) both
  // show it. v42 (Chris): the timer does NOT disappear at 00:00 — the ant
  // stays ON the piece after the timer runs out (he only leaves it once a
  // desk is built and he goes to school), so the timer stays visible above
  // the piece, clamped at 00:00 (brainMmss clamps at 0), for the whole time
  // he occupies it — while riding, after the timer runs out, and while the
  // desk is offered-but-not-built. It vanishes only when he leaves the piece.
  // If two kids ride two pieces, each piece shows its own timer above it.
  // NOT at the hexagon centre, NOT on the slide or the kid — ABOVE the piece.
  function drawPlaygroundStageTimer(now) {
    for (var i = 0; i < ANTS.length; i++) {
      var a = ANTS[i];
      if (a.state !== 'ride' || !a.slot || !a.slot.p || a.arrT == null) continue;
      // v93: the ride time escalates per piece — the timer shows this ride's
      // own duration (rideDur, fixed when he started riding), not the base 12s.
      var left = a.arrT + (a.rideDur != null ? a.rideDur : CYCLE1.PLAY_S) - QT;
      // v42: no `left <= 0` skip — the timer stays visible (00:00) while the
      // ant is still riding / occupying the piece after the timer runs out.
      var p = a.slot.p, it = itemById(a.slot.piece);
      var h = it ? itemH(it) : p.w * 0.8;
      drawTag(p.cx, p.floorY - h - 8, brainMmss(left), 1, 0);
    }
  }
  // ---- v40 fix 4: the DESK timer goes ABOVE THE DESK (Chris, Nov 16) ----
  // "Then the timer for the desk should be above the desk. And when that
  // timer is complete, that is when the ant grows up." The school stage
  // timer (10s, v1 CYCLE1.SCHOOL_S) is drawn above each desk a kid is
  // STUDYING at, in v1's drawTag style (zero-padded mmss, white 11px bold,
  // dark outline), above the top of the ksDesk drawing (desk floorY -
  // KSDESK_W - 8). One timer per occupied desk; two kids at two desks each
  // see their own timer above their desk. When the timer hits 00:00 the
  // existing stall-end rule runs startGrow — the kid grows up (1.2s, v1
  // CYCLE1.GROW_S) — so the grow IS triggered by the desk timer completing.
  function drawSchoolStageTimer(now) {
    // v143: draw per-ant, not per-generation. A kid can reach a desk while
    // his sibling is still riding (gen still 'playground'), so gating on
    // g.stage==='kidschool' && phase==='stall' hid his timer (Chris photo).
    // Timer shows above desk while he occupies it, incl 00:00, until leaves.
    for (var i = 0; i < ANTS.length; i++) {
      var a = ANTS[i];
      if (a.schoolDesk == null || a.studyUntil == null) continue;
      if (!a.toSchool && !a.schooled) continue;
      if (a.state !== 'idle' && a.state !== 'grow') continue;
      var d = placedByUid(a.schoolDesk);
      if (!d) continue;
      drawTag(d.cx, d.floorY - KSDESK_W - 8, brainMmss(a.studyUntil - QT), 1, 0);
    }
  }

  function drawRoomJobTimers(now){ // v143 audit: teacher/culinary/doctor/nurse training, clinic beds
    for(var i=0;i<ANTS.length;i++){var a=ANTS[i];
      if(a.roomJob&&a.roomJob.phase==='train'&&a.roomJob.until)drawTag(a.x,a.y-34,brainMmss(a.roomJob.until-QT),1,0);
      if(a.patient&&a.state==='patient'&&a.patient.deadline)drawTag(a.x,a.y-34,brainMmss(a.patient.deadline-QT),1,0);
    }
  }
  function tapRoomTimerBubble(b) {
    // v1 R3-5: tap = queue; when she is free she walks there and eats/drinks, timer restarts.
    var id = b.id;
    var p = null;
    for (var j = 0; j < placed.length; j++) if (placed[j].id === id && (b.uid == null || placed[j].uid === b.uid)) { p = placed[j]; break; } // v126: the tapped copy
    if (!p) return;
    var _rt205 = roomTimers[p.uid], _ru205 = _rt205 ? culinaryRoomUid205(_rt205, p.uid) : null;
    if (_rt205 && _rt205.ready && _ru205 != null && culinaryAnts(_ru205).length) { // v205 player click -> assigned ant walks up/triggers (earns the round)
      if (!_rt205.walkTask) startAutoTask(_rt205, p.uid, true);
      return;
    }
    startRoomTimer(id, p.uid); // restart THIS copy's countdown now (v1 restarts it when she goes)
    if (QN.busy) {
      for (var i = 0; i < pendingScripts.length; i++) {
        if (pendingScripts[i].uid === p.uid) { pendingScripts[i].cx = p.cx; pendingScripts[i].floorY = p.floorY; return; }
      }
      pendingScripts.push({ uid: p.uid, id: id, cx: p.cx, floorY: p.floorY });
      return;
    }
    runItemScript(id, p.cx, p.floorY, p.uid);
  }

  // ---- CHECKPOINT 2: the egg cycle (v1 EGG_CYCLE, doLay/doTend/doRemove, stepEggs) ----
  // v1 values: lay 2s, tends at +2/+4 min, hatch at +8 min, spoil window 120s.
  // v100 (Chris, Dec 6): ONE heart egg REMOVED to help accelerate the game
  // — an egg needed 3 heart tends to hatch (at +2/+4/+6 min), now it needs
  // 2 (at +2/+4 min). The hatch stays at +8 min and the spoil window stays
  // 120 s; the tend phase now completes at +4 min instead of +6 min, so the
  // queen makes one fewer tend trip and there is one fewer 120 s spoil
  // window that could spoil the basket. The number of kids per basket (2)
  // and the grow (1.2 s) are unchanged.
  // v126 (Chris, Dec 12): "any new basket that I add is supposed to act
  // with the same rules that my egg basket usually has." Every placed egg
  // basket runs this cycle INDEPENDENTLY (its own eggs, tend bubble,
  // spoil window, hatch, timer). Before v126 every egg function used
  // basketPlaced() — the FIRST basket only — so a second basket never
  // got eggs, a bubble, or a timer and could never hatch.
  // Lay: she walks to the basket, waits 2s, two eggs appear, the cycle starts.
  // Tend: at each tend time a bubble (egg cutout + heart) appears over the basket;
  // tap = she walks over, tends 2s, the next tend is due (or the hatch is set).
  // Spoil: a tend untapped for 120s spoils the basket; tap the fried-egg bubble
  // and she removes the spoiled eggs (2s) and the basket is empty again.
  // Hatch: at +6 min (all tends done) the eggs hatch and the basket empties.
  // v101 (Chris, Dec 6): the basket's timer NEVER exceeds 2 minutes. The
  // visible countdown is the time to the next event: lay -> tend 1 = 2 min,
  // tend 1 -> tend 2 = 2 min, tend 2 -> hatch was 4 min (480-240) — the one
  // leg that broke the cap. HATCH_AT_S is now 360 (+6 min), so the last leg
  // is 2 min too and the timer above the basket never shows more than 2:00.
  // The tends themselves are UNCHANGED (+2/+4 min, 2 tends — Chris Dec 6:
  // "The egg should not change. We had the eggs good"). The hatch is fixed,
  // not escalating — like the fridge and the water cooler.
  // v116 (Chris, Dec 12): ONE MORE heart tend REMOVED — mid-game felt like
  // about a minute too much waiting, and more eggs hatching is more fun.
  // An egg now needs ONE heart tend (at +2 min) and hatches at +4 min
  // (was 2 tends, hatch +6 min). Hearts still come every 2 minutes, every
  // leg is still 2 min (the basket timer never exceeds 2:00), the spoil
  // window stays 120 s, and it is still 2 kids per basket.
  // The hatch spawns 2 kid ants in v1 (GENS/newKid/walkAnt + kid sprites) —
  // checkpoint 3 ports that whole kid system (see "the kids" above).
  var EGG_CYCLE = {
    TEND_AT_S: [120],
    TEND_COUNT: 1,
    HATCH_AT_S: 240,
    SPOIL_WINDOW_S: 120,
    LAY_WAIT_S: 2, TEND_LOOK_S: 2, SPOIL_REMOVE_S: 2
  };
  var IEGG = new Image(); IEGG.src = 'assets/items/egg-cutout.png';
  var IPAC = new Image(); IPAC.src = 'assets/job-icons/256/job-pacifier.png?v=41'; // v41: v1 lay bubble icon (job-pacifier, md5 2db59444 — already in the base layer, same file as v1)
  var IBASKET_EMPTY = new Image(); IBASKET_EMPTY.src = 'assets/items/egg-basket-empty.png';
  // ---- CHECKPOINT 3, v34: v1's egg-cracking hatch (index.html, hatch-timeline.json, 12 fps) ----
  // Ported as-is from v1, not invented. The eggs CRACK and the little ants
  // climb OUT of them. Timeline frames (12 fps, 127 frames = 10.6 s):
  // 0-5 two eggs; 6-27 the egg wobbles and cracks (crack_stage 0-5);
  // 28+ the shells open and the kid climbs out of the bowl (idle frames,
  // rim-clipped while in the bowl); at frame 60 the real kid ant spawns at
  // LAND and walks to a nursery spot; the shells fade to frame 126; the
  // basket empties when the left egg passes frame 126 (11.5 s after h0).
  // The left egg runs 1 s behind the right (STAGGER_S). All coordinates are
  // v1 nursery room px, relative to the basket's top-left; the basket art
  // is 113x133, so the world scale is the placed basket's width / 113.
  var HATCH = {
    FRONT_TL: [647, 1012], LAND: [830, 1165], STAGGER_S: 1.0, BASKET_GAP_S: 1.5,
    LOFF: { x: -18.97, y: 1.76 }, PIV: { x: 72.1, y: 61 }, CAP_PIV: { x: 71.3, y: 43.5 }, NEST_Y: 62.5,
    BASKET_W: 113
  };
  var HATCH_TL; // undefined = still loading, false = failed to load, object = the timeline JSON
  if (typeof fetch === 'function') {
    fetch('assets/kid/hatch-timeline.json').then(function (r) { return r.json(); }).then(function (d) { HATCH_TL = d; }).catch(function () { HATCH_TL = false; });
  } else { HATCH_TL = false; }
  var HATCHIMG = {};
  function hatchImg(name) {
    var src = 'assets/kid/egg-overlays/' + name;
    if (!HATCHIMG[src]) { var im = new Image(); im.src = src; HATCHIMG[src] = im; }
    return HATCHIMG[src];
  }
  var IBASKET2 = new Image(); IBASKET2.src = 'assets/items/basket-two-eggs.png'; // v1 BASKET2 (two-eggs basket, 113x133)
  var leftEggCut = null;
  function getLeftEgg() { // v1: the approved left egg's own pixels (soft clip of the two-eggs basket)
    if (leftEggCut) return leftEggCut;
    if (!IBASKET2.complete || !IBASKET2.naturalWidth) return null;
    try {
      var c = document.createElement('canvas'); c.width = 113; c.height = 133;
      var g = c.getContext('2d');
      if (!g) return null;
      g.save(); g.beginPath(); g.ellipse(70.8 + HATCH.LOFF.x + 0.5, 48.9 + HATCH.LOFF.y + 0.5, 9.9, 12.7, 4 * Math.PI / 180, 0, 7); g.clip(); g.drawImage(IBASKET2, 0, 0); g.restore();
      leftEggCut = c; return c;
    } catch (err) { return null; } // a canvas failure must never break the draw — the left egg just stays uncut
  }
  function rimClipLocal(off) { // v1 rimClip: keeps only the part of the kid above the basket rim (in the bowl)
    ctx.beginPath(); ctx.moveTo(-80 + off.x, -300);
    for (var x = -80; x <= 200; x += 2) { var t = clamp((x - 58) / 45, -1, 1), ry = 40 + 32 * Math.sqrt(1 - t * t); ctx.lineTo(x + off.x, Math.min(ry, HATCH.NEST_Y) + off.y); }
    ctx.lineTo(200 + off.x, -300); ctx.closePath(); ctx.clip();
  }
  var basketJob = null; // 'tend' | 'remove' | 'lay' while she is doing a basket job
  var basketQueue = []; // {kind, uid} jobs waiting while she is busy (v126: per basket)
  function basketPlaced() {
    for (var i = 0; i < placed.length; i++) if (placed[i].id === 'eggbasket') return placed[i];
    return null;
  }
  function basketsPlaced() { // v126: EVERY placed egg basket, in placement order
    var out = [];
    for (var i = 0; i < placed.length; i++) if (placed[i].id === 'eggbasket') out.push(placed[i]);
    return out;
  }
  function basketByUid(uid) {
    for (var i = 0; i < placed.length; i++) if (placed[i].id === 'eggbasket' && placed[i].uid === uid) return placed[i];
    return null;
  }
  function layEggs(p) { // v126: lays in THE basket given (default: the first)
    if (!p) p = basketPlaced();
    if (!p) return;
    p.layTapped = false; // v144
    p.egg = {
      state: 'two', laidAt: QT, tendsDone: 0, tapped: false,
      tendDueAt: QT + EGG_CYCLE.TEND_AT_S[0], tendAppearedAt: null, spoilAt: null, hatchAt: null
    };
  }
  // v1 first-play fast hatch (index.html armFirstPlayHatch, FIRST_PLAY_HATCH_S=15 — Chris, Nov 16: 15 s, was 30 s):
  // the FIRST basket lay hatches in 15 s with no tends and no spoil, so the
  // player sees a hatch fast the first time. Only ever runs once per session.
  var firstPlayHatch = false;
  var FIRST_PLAY_HATCH_S = 15;
  function armFirstPlayHatch(p) { // v126: arms on the basket just laid in
    if (firstPlayHatch) return;
    if (!p) p = basketPlaced();
    if (!p || !p.egg) return; // no eggs laid (basket erased mid-walk) — flag stays for the next lay
    firstPlayHatch = true;
    var e = p.egg;
    e.tendsDone = EGG_CYCLE.TEND_COUNT;
    e.tendDueAt = null; e.tendAppearedAt = null; e.spoilAt = null; e.tapped = false;
    e.hatchAt = QT + FIRST_PLAY_HATCH_S;
  }
  function markTend(p) {
    var e = p.egg;
    if (!e) return;
    e.tendsDone++;
    e.tendAppearedAt = null; e.spoilAt = null; e.tapped = false; e.nurseClaimed = false; // v170
    if (e.tendsDone < EGG_CYCLE.TEND_COUNT) e.tendDueAt = e.laidAt + EGG_CYCLE.TEND_AT_S[e.tendsDone];
    else { e.tendDueAt = null; e.hatchAt = Math.max(e.laidAt + EGG_CYCLE.HATCH_AT_S, QT); }
  }
  function basketTimer(p) {
    var e = p.egg;
    if (!e || e.state !== 'two') return null;
    if (e.tendAppearedAt != null) return e.tapped ? null : e.spoilAt - QT;
    if (e.tendsDone < EGG_CYCLE.TEND_COUNT) return e.tendDueAt - QT;
    return e.hatchAt - QT;
  }
  function stepEggs() {
    var all = basketsPlaced(); // v126: each basket's cycle steps on its own
    for (var i = 0; i < all.length; i++) stepBasketEggs(all[i]);
  }
  function stepBasketEggs(p) {
    if (!p || !p.egg) return;
    var e = p.egg;
    if (e.state === 'hatch') { stepHatch(p); return; }
    if (e.state !== 'two') return;
    if (e.tendsDone < EGG_CYCLE.TEND_COUNT) {
      if (e.tendAppearedAt == null && QT >= e.tendDueAt) { e.tendAppearedAt = QT; e.spoilAt = QT + EGG_CYCLE.SPOIL_WINDOW_S; }
      else if (e.tendAppearedAt != null && !e.tapped && QT >= e.spoilAt) {
        e.state = 'spoiled'; e.tendAppearedAt = null; e.spoilAt = null; e.hatchAt = null;
        e.spoilAppearedAt = QT; e.nurseClaimed = false; // v170: spoil bubble shows fresh; the nurse triggers it after AUTO_BUBBLE_S
      }
    } else if (QT >= e.hatchAt && !QN.busy) {
      // v34: the eggs crack and the kids climb out (v1 hatch timeline).
      // If the timeline hasn't loaded yet, wait (retry next tick); if it
      // failed to load, fall back to the instant hatch so the game never stalls.
      if (HATCH_TL === undefined) return;
      if (HATCH_TL === false) { hatchKids(p); return; }
      startHatch(p);
    }
  }
  // ---- v34: the egg-cracking hatch (v1 hatchGen / stepBaskets / onBasketHatched) ----
  function startHatch(p) {
    // v1 hatchGen: the basket enters the 'hatch' state and the cracking
    // timeline runs (12 fps). The gen is made now; its kids join it as
    // they spawn at frame 60. The basket empties at 11.5 s (finishHatch).
    var e = p.egg;
    e.state = 'hatch'; e.h0 = QT; e.spawned = [false, false];
    snd('eggCrack'); // v197: Chris egg-crack sound as eggs start hatching
    genN++;
    e.gen = { id: genN, stage: 'nursery', phase: 'idle', kids: [], until: 0, growEnd: 0, bx: p.cx, by: p.floorY };
    GENS.push(e.gen);
  }
  function hatchScale(p) {
    return p.w / HATCH.BASKET_W; // world per v1 room px
  }
  function hatchBasketTop(p) {
    var im = IMGS['eggbasket'];
    var h = im ? p.w * im.naturalHeight / im.naturalWidth : p.w;
    return { bx: p.cx - p.w / 2, by: p.floorY - h, s: hatchScale(p) };
  }
  function stepHatch(p) {
    var e = p.egg;
    var fR = Math.floor((QT - e.h0) * 12);
    var fL = Math.floor((QT - e.h0 - HATCH.STAGGER_S) * 12);
    // v1 stepBaskets: at frame 60 the real kid spawns at LAND and walks to a nursery spot.
    if (fR >= 60 && !e.spawned[0]) { e.spawned[0] = true; spawnHatchKid(p, e.gen, 0); }
    if (fL >= 60 && !e.spawned[1]) { e.spawned[1] = true; spawnHatchKid(p, e.gen, 1); }
    // v1: both eggs hatched (left frame past 126) -> the basket empties.
    if (fL > 126) finishHatch(p);
  }
  function spawnHatchKid(p, g, i) {
    var o = i ? HATCH.LOFF : { x: 0, y: 0 };
    var t = hatchBasketTop(p);
    var lx = t.bx + (HATCH.LAND[0] - HATCH.FRONT_TL[0] + o.x) * t.s;
    var ly = t.by + (HATCH.LAND[1] - HATCH.FRONT_TL[1] + o.y) * t.s;
    var a = newKid(g, lx, ly);
    walkAnt(a, { x: p.cx + (i === 0 ? -16 : 16), y: p.floorY + 6 }); // kids hang around the Nursery
  }
  function finishHatch(p) {
    // v1 onBasketHatched: the basket empties; the first hatch unlocks the
    // playground (the park tab). If park pieces are already built, the new
    // kids go straight to the playground (v1 afterHatch/goNext).
    var g = p.egg.gen;
    p.egg = null;
    if (!parkUnlocked) openPark();
    // v45: only send the gen to the playground if it is STILL in the
    // nursery. The kids are created (and sent to play) in hatchKids, but
    // this runs later, when the cracking timeline finishes — by then a
    // quick kid may already have ridden and been sent to school
    // (goToSchool via tryAssignSchool), so the gen may already be in
    // kidschool. Yanking it back to playground here would strand that
    // kid's desk assignment (he keeps schoolDesk while the gen is back in
    // the playground) and leave the gen stuck in the playground stall
    // with no free desk. hatchKids already sends a fresh gen to play.
    if (g && parkPiecesBuilt() && g.stage === 'nursery') goToPlayground(g);
  }
  // ---- v34: drawing the cracking hatch (v1 drawBasket / drawEgg) ----
  // Everything is drawn in v1's room-px space, translated to the placed
  // basket's top-left and scaled by the basket's width / 113. The emerging
  // kid is drawn at the base layer's kid size (KW), so it matches the real
  // kid ant that takes over at frame 60 — no size jump at the handoff.
  function drawHatchBasket(p) {
    var e = p.egg;
    var TL = HATCH_TL && HATCH_TL.timeline;
    if (!TL) return;
    var t = hatchBasketTop(p);
    var fR = Math.floor((QT - e.h0) * 12);
    var fL = Math.floor((QT - e.h0 - HATCH.STAGGER_S) * 12);
    ctx.save();
    ctx.translate(t.bx, t.by);
    ctx.scale(t.s, t.s);
    // v1 drawBasket: the basket base while the eggs are still whole. After
    // the left egg starts cracking there is no base in v1 (the room art
    // carries the wicker) — here the basket is a placed item, so the empty
    // basket stays underneath so the wicker never vanishes mid-hatch.
    if (fR < 6) {
      if (IBASKET2.complete && IBASKET2.naturalWidth) ctx.drawImage(IBASKET2, 0, 0);
    } else if (fL < 6) {
      var tk = hatchImg('basket-front-spot_right-egg-taken-out_WORKING-LAYER.png');
      if (tk && tk.complete && tk.naturalWidth) ctx.drawImage(tk, 0, 0);
    } else {
      if (IBASKET_EMPTY.complete && IBASKET_EMPTY.naturalWidth) ctx.drawImage(IBASKET_EMPTY, 0, 0);
    }
    drawHatchEgg(fR, false, t.s);
    drawHatchEgg(fL, true, t.s);
    ctx.restore();
  }
  function drawHatchEgg(f, isLeft, s) {
    if (f < 6 || f > 126) return;
    var TL = HATCH_TL && HATCH_TL.timeline;
    if (!TL) return;
    var e = TL[f];
    var o = isLeft ? HATCH.LOFF : { x: 0, y: 0 };
    if (f < 28 && e.egg) { // the egg wobbles and cracks
      var st = e.egg.crack_stage;
      ctx.save();
      ctx.translate(HATCH.PIV.x + o.x, HATCH.PIV.y + o.y);
      ctx.rotate(-e.egg.angle * Math.PI / 180);
      ctx.translate(-(HATCH.PIV.x + o.x), -(HATCH.PIV.y + o.y));
      if (!isLeft) {
        var im = hatchImg(st ? 'egg-right-cracked-stage-' + st + '.png' : 'egg-right-cutout_from-approved-two-eggs.png');
        if (im && im.complete && im.naturalWidth) ctx.drawImage(im, 0, 0);
      } else {
        var c = getLeftEgg();
        if (c) ctx.drawImage(c, 0, 0);
        if (st) {
          var cl = hatchImg('crack-lines-stage-' + st + '.png');
          if (cl && cl.complete && cl.naturalWidth) ctx.drawImage(cl, o.x, o.y);
        }
      }
      ctx.restore();
      return;
    }
    var sh = e.shells, k = (e.kid && f < 60) ? e.kid : null, inBowl = !!(k && k.in_bowl);
    var drawKidLocal = function () { // the kid climbing out of the egg, at the base layer's kid size
      if (!k) return;
      var im = kidImg('idle_' + pad2n(k.src_frame) + '.png');
      if (!im || !im.complete || !im.naturalWidth) return;
      var ks = KW / s;
      var an = kidAnchorFor('idle_' + pad2n(k.src_frame) + '.png');
      var fx = k.feet[0] - HATCH.FRONT_TL[0] + o.x, fy = k.feet[1] - HATCH.FRONT_TL[1] + o.y;
      ctx.save();
      if (inBowl) rimClipLocal(o);
      ctx.drawImage(im, fx - an[0] * ks, fy - an[1] * ks, im.naturalWidth * ks, im.naturalHeight * ks);
      ctx.restore();
    };
    var drawShells = function () { // the cracked shells, fading in the basket
      if (!sh || sh.alpha <= 0) return;
      ctx.save();
      ctx.globalAlpha *= sh.alpha;
      var sb = hatchImg('shell-bottom-cup-open.png');
      if (sb && sb.complete && sb.naturalWidth) ctx.drawImage(sb, o.x, o.y);
      ctx.translate(sh.cap[0], sh.cap[1]);
      ctx.translate(HATCH.CAP_PIV.x + o.x, HATCH.CAP_PIV.y + o.y);
      ctx.rotate(-sh.cap[2] * Math.PI / 180);
      ctx.translate(-(HATCH.CAP_PIV.x + o.x), -(HATCH.CAP_PIV.y + o.y));
      var cap = hatchImg('shell-top-cap.png');
      if (cap && cap.complete && cap.naturalWidth) ctx.drawImage(cap, o.x, o.y);
      ctx.restore();
    };
    if (inBowl) { drawKidLocal(); drawShells(); } else { drawShells(); drawKidLocal(); }
  }
  function runBasketJob(kind, uid) { // v126: uid = the basket this job belongs to
    var p = uid != null ? basketByUid(uid) : basketPlaced();
    if (!p) return;
    if (kind === 'lay') {
      // v41: re-lay (v1 doLay interact path, index.html:623) — no gate, no
      // cost. The basket must be empty and the queen free; a busy queen
      // queues it like any other basket job. armFirstPlayHatch is a no-op
      // after the first lay, so a re-lay runs the normal cycle.
      if (p.egg) return;
      if (QN.busy) { queueBasketJob(kind, p.uid); return; }
      basketJob = kind;
      runningScriptId = p.uid;
      var spot = itemSpot('eggbasket', p.cx, p.floorY);
      QN.busy = true;
      queenTo(spot.x, spot.y, function () {
        queenWait(LAY_WAIT_S, function () {
          layEggs(basketByUid(p.uid)); // v126: eggs go in THIS basket
          basketJob = null; runningScriptId = null;
          queenHome(function () { QN.busy = false; armFirstPlayHatch(); runBasketPending(); });
        });
      });
      return;
    }
    if (!p.egg) return;
    if (QN.busy) { queueBasketJob(kind, p.uid); return; }
    basketJob = kind;
    runningScriptId = p.uid; // the basket she is working on (for multiples)
    var spot = itemSpot('eggbasket', p.cx, p.floorY);
    QN.busy = true;
    queenTo(spot.x, spot.y, function () {
      if (kind === 'tend') {
        queenWait(EGG_CYCLE.TEND_LOOK_S, function () {
          var pp = basketByUid(p.uid); // v126: tend THIS basket
          if (pp && pp.egg && pp.egg.state === 'two' && pp.egg.tendAppearedAt != null) {
            markTend(pp);
            floatTxt('\u2665', pp.cx, pp.floorY - 10); // v1 doTend heart
          }
          basketJob = null; runningScriptId = null;
          queenHome(function () { QN.busy = false; runBasketPending(); });
        });
      } else { // remove
        queenWait(EGG_CYCLE.SPOIL_REMOVE_S, function () {
          var pp = basketByUid(p.uid); // v126: empty THIS basket
          if (pp && pp.egg && pp.egg.state === 'spoiled') pp.egg = null;
          basketJob = null; runningScriptId = null;
          queenHome(function () { QN.busy = false; runBasketPending(); });
        });
      }
    });
  }
  function queueBasketJob(kind, uid) { // v126: one queued job per kind PER BASKET
    for (var i = 0; i < basketQueue.length; i++) if (basketQueue[i].kind === kind && basketQueue[i].uid === uid) return;
    basketQueue.push({ kind: kind, uid: uid });
  }
  function runBasketPending() {
    if (QN.busy) return;
    var job = basketQueue.shift();
    if (job) runBasketJob(job.kind, job.uid);
    else runPending();
  }
  function basketBubbles() {
    if (mode === 'carrying') return [];
    var out = [], all = basketsPlaced(); // v126: every basket shows its own bubble
    for (var bi = 0; bi < all.length; bi++) basketBubbleFor(all[bi], out);
    return out;
  }
  function basketBubbleFor(p, out) {
    var r = bubbleR();
    var im = IMGS[p.id];
    var h = (im && im.naturalWidth) ? p.w * im.naturalHeight / im.naturalWidth : p.w * 0.8;
    var bx = p.cx, by = p.floorY - h - r;
    if (!p.egg) {
      // v41: the basket is EMPTY — v1 lay bubble (pacifier), the re-lay
      // trigger (v1 index.html:851). A spoiled basket still has p.egg, so it
      // shows the spoil bubble below, never this one.
      // v103 (Chris, Dec 6): the pacifier bubble must NOT show before the
      // first egg hatches. The first lay is automatic (the build script
      // lays the eggs when the basket is built), so during the first build
      // the bubble just sits above the basket and the player never touches
      // it. It only becomes the way to lay again AFTER a hatch empties the
      // basket — and by then parkUnlocked is true (first hatch unlocks the
      // park / soother tab). Edge case, noted in REPORT-v103: a basket
      // bulldozed and spoiled before any hatch leaves an empty basket with
      // no bubble — recover by bulldozing and rebuilding (the build script
      // lays automatically).
      if (parkUnlocked && !p.layTapped) out.push({ kind: 'lay', uid: p.uid, x: bx, y: by, r: r }); // v144: bubble disappears once clicked
      return;
    }
    var e = p.egg;
    // v170 (Chris, Dec 22): the tend/spoil bubbles SHOW even with a basket
    // nurse assigned, same as for the player — she triggers the bubble
    // herself after AUTO_BUBBLE_S (nurseClaimed hides it from then on, like
    // a player tap). Before v170 the nurse hid the tend bubble entirely
    // and the spoil bubble still waited for the player's tap.
    if (e.state === 'two' && e.tendAppearedAt != null && !e.tapped && !e.nurseClaimed) {
      out.push({ kind: 'tend', uid: p.uid, x: bx, y: by, r: r });
    }
    if (e.state === 'spoiled' && !e.spoilTapped && !e.nurseClaimed) {
      out.push({ kind: 'spoil', uid: p.uid, x: bx, y: by, r: r }); // v144
    }
  }
  function drawBasketBubbles(now) {
    var list = basketBubbles();
    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      var k = 1 + .06 * Math.sin(now / 200), Rr = b.r * k, lw = 3 / (spp * view.s);
      ctx.save();
      ctx.beginPath(); ctx.arc(b.x, b.y, Rr, 0, 7);
      ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fill();
      ctx.lineWidth = lw; ctx.strokeStyle = '#f3cf82'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(b.x - Rr * .28, b.y + Rr * .9);
      ctx.lineTo(b.x, b.y + Rr * 1.32); ctx.lineTo(b.x + Rr * .28, b.y + Rr * .9);
      ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fill();
      if (b.kind === 'tend') {
        // v1 tend bubble: the egg cutout clipped in the circle + a small heart.
        if (IEGG.complete && IEGG.naturalWidth) {
          ctx.save();
          ctx.beginPath(); ctx.arc(b.x, b.y, Rr * .86, 0, 7); ctx.clip();
          var q = Rr * 3.2;
          ctx.drawImage(IEGG, b.x - q * .63, b.y - q * .37, q, q * 133 / 113);
          ctx.restore();
        }
        ctx.save();
        ctx.font = '800 ' + (Rr * .434).toFixed(3) + "px 'BM3 Sans','DejaVu Sans',sans-serif"; // tend-bubble heart, 30% smaller (70% of v25 size)
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.shadowColor = '#000'; ctx.shadowOffsetY = 2; ctx.shadowBlur = 3;
        ctx.fillStyle = '#ffe38a';
        ctx.fillText('\u2665', b.x + Rr * .30, b.y - Rr * .26);
        ctx.restore();
      } else if (b.kind === 'spoil') {
        // v1 spoil bubble: fried-egg glyph.
        ctx.font = '900 ' + (Rr * 1.25).toFixed(3) + "px 'Apple Color Emoji','Noto Color Emoji','Segoe UI Emoji',sans-serif";
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = '#000';
        ctx.fillText('\uD83C\uDF73', b.x, b.y + Rr * .08);
      } else if (b.kind === 'lay') {
        // v41: v1 lay bubble — the pacifier (job-pacifier.png), drawn at
        // Rr*1.36 like v1 index.html:869.
        if (IPAC.complete && IPAC.naturalWidth) {
          var q = Rr * 1.36;
          ctx.drawImage(IPAC, b.x - q / 2, b.y - q / 2, q, q);
        }
      }
      ctx.restore();
    }
    // Countdown over the basket (v1 basketTimer, seconds left): v1's drawTag
    // (NP5), zero-padded mmss, white with a dark outline — same as the brain counter.
    var allB = basketsPlaced(); // v126: a countdown over each basket with eggs
    for (var ti = 0; ti < allB.length; ti++) {
      var p = allB[ti];
      if (p.egg && p.egg.state === 'two') {
        var left = basketTimer(p);
        if (left !== null && left > 0) {
          var im2 = IMGS[p.id];
          var h2 = (im2 && im2.naturalWidth) ? p.w * im2.naturalHeight / im2.naturalWidth : p.w * 0.8;
          drawTag(p.cx, p.floorY - h2 - 8, brainMmss(left), 1, 0);
        }
      }
    }
  }
  function tapBasketBubble(b) {
    var p = b.uid != null ? basketByUid(b.uid) : basketPlaced(); // v126: the tapped basket
    if (!p) return;
    if (b.kind === 'lay') { p.layTapped = true; runBasketJob('lay', p.uid); return; } // v144: disappear on click like other bubbles // v41: re-lay from the empty basket's pacifier bubble
    if (!p.egg) return;
    var _nurse205 = ANTS.some(function (x) { return x.job === 'nurse' && x.roomJob && x.roomJob.duty === 'nursery' && x.roomJob.trained && !x.patient; });
    if (b.kind === 'tend') {
      p.egg.tapped = true; // v1: the tap counts as the tend in time (spoil clock stops)
      if (_nurse205) { p.egg.nurseManual = true; return; } // v205 player click sends the basket nurse (earns round)
      runBasketJob('tend', p.uid);
    } else if (b.kind === 'spoil') {
      p.egg.spoilTapped = true;
      if (_nurse205) { p.egg.nurseManual = true; return; }
      runBasketJob('remove', p.uid); // v144
    }
  }

  // ---- CHECKPOINT 3: the kids (v1 GENS/newKid/walkAnt + kid sprites) ----
  // v1's generation system, ported to world coords. v1's kid positions are
  // chamber-image px; the base layer is world coords, so speeds and offsets
  // are x KW (HEX.w/791 world per chamber px). Two kids hatch per basket.
  // They idle near the nursery, ride the placed park pieces on v1's play
  // loops, stand at the desk for school, then grow to adults. Cycle 1
  // (Chris's checkpoint 3): nursery -> playground -> kidschool -> grow.
  // CYCLE1 waits (v1): PLAY_S 12 (playground stage), SCHOOL_S 10 (school
  // stage), GROW_S 1.2 (grow). The desk unlock is NOT the 12s stage end —
  // Chris: it unlocks when the ants complete their FIRST PASS on the slide
  // (one full 10.25s slide loop, 123 frames @ 12 fps).
  var KW = HEX.w / 791;
  var KID_SCALE = 0.5; // v1: kid = 0.5 x Albert
  // v53 (Chris, Nov 20): ANT SIZES — the queen WALKING is the reference.
  // Measured from the sprite files (PIL, alpha>=32, largest component):
  // queen-walk.webp frame: ant body 104x69 px, drawn at QUEEN_UNDER_W/200
  // world/px -> 17.86 wide x 11.85 high world. A grown side-walk sprite
  // (kid50/side_*.png) is visible 59x42 px, drawn at KW*2 world/px ->
  // 20.42 x 14.53 world — ~9% wider, ~15% taller than the queen walking.
  // That is why the scout/soldier read BIGGER when walking. WALK_F scales
  // every WALKING sprite so its visible body matches the queen's walking
  // body (width ratio 0.875, height ratio 0.816, geometric mean 0.845).
  // Idle sprites are NOT scaled: grown idle is 23.53 high vs the queen
  // idle 25.38 — already within 7%. Kids stay half-size (their walk is
  // WALK_F * 0.5, so a kid walking is half a grown ant walking, as in v1).
  var QUEEN_WALK_BODY_W = 17.86, QUEEN_WALK_BODY_H = 11.85;
  var WALK_F = 0.845;
  // v53 miner: the old "41 px visible ant" was WRONG — 41 px was the
  // frame rows 0..40, which include the baked-in DIRT DOTS. The ant body
  // itself (largest component, PIL) is 24 px wide x 27 px high, rows
  // 14..40, feet on row 40. At the old PW_S (23.53/41) the body was only
  // 13.8 x 15.5 world — that is why the digger looked super small.
  // MINER_PW_S sizes the body WIDTH to the queen's walking body width:
  // 24 px * PW_S = 17.86 world (body then 20.1 world high, digging pose).
  var MINER_BODY_W_PX = 24, MINER_BODY_H_PX = 27, MINER_FEET_ROW = 40;
  var MINER_PW_S = QUEEN_WALK_BODY_W / MINER_BODY_W_PX; // ~0.744 world/px
  var KID_SPEED = 2.5437173536208046 * 12 * KW; // v1 KID_SPEED (chamber px/s) -> world/s
  var AD_SPEED = KID_SPEED / KID_SCALE; // v1: grown ants
  var KSTEP = 8.364, K_SIDE_AD = 0.2027512636394711; // v1 STEP + K_SIDE_AD
  var IDLE_PLAY = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0, 0, 0], IDLE_FPS = 7; // v1 OT12 idle
  var CYCLE1 = { PLAY_S: 12, SCHOOL_S: 10, GROW_S: 1.2 }; // v1
  var GENS = [], ANTS = [], genN = 0, antN = 0;
  // v1 play timing (kid-play/*-timing.json, 12 fps). One full loop = one
  // pass/ride. The slide loop is 10.25s — the "first pass" that unlocks the
  // desk. The JSONs are fetched for the per-frame rider animation; the loop
  // lengths below are v1's numbers, so the mechanic works even before a
  // JSON finishes loading. `tl` is v1's PG piece top-left (room template px).
  var PLAY_LOOP = {
    slide: { key: 'slide', json: 'assets/kid-play/slide/kid-slide-timing.json', frames: 123, fps: 12, tl: [268, 898] },
    swingset: { key: 'swing', json: 'assets/kid-play/swing/kid-swing-timing.json', frames: 24, fps: 12, tl: [465, 742] },
    spinningcircle: { key: 'merry', json: 'assets/kid-play/merry-go-round/kid-merry-go-round-timing.json', frames: 54, fps: 12, tl: [575, 980] },
    teetertotter: { key: 'seesaw', json: 'assets/kid-play/seesaw/kid-seesaw-timing.json', frames: 48, fps: 12, tl: [325, 1119] }
  };
  var PLAY_JSON = {};
  Object.keys(PLAY_LOOP).forEach(function (id) {
    var cfg = PLAY_LOOP[id];
    if (typeof fetch === 'function') {
      fetch(cfg.json).then(function (r) { return r.json(); }).then(function (d) { PLAY_JSON[cfg.key] = d; }).catch(function () { PLAY_JSON[cfg.key] = null; });
    }
  });
  // ---- v39 fix 2: the desk ANIMATION (v1 ksDesk, port-b.js:34) ----
  // 24 frames, 8 fps, a kid sitting at a small WOODEN desk (the kid and
  // the desk are drawn TOGETHER in every frame — the desk is baked into the
  // loop). The static blue-topped desk + pink stool is the EMPTY station;
  // the moment a kid sits at a desk for school, the static desk is hidden
  // and this loop plays instead (v1 standingKS, port-b.js:122-127). The
  // frames are copied UNCHANGED from v1 (assets/portb/np5loops/desk/) —
  // no stool, no blue top, no pink. The MENU desk image stays the blue
  // desk (Chris likes it); only the in-world desk during school changes.
  var KSDESK_N = 24, KSDESK_FPS = 8, KSDESK_AX = 50, KSDESK_AY = 94; // v1 ksDesk: 24 frames, 8 fps, anchor (50,94) in a 100x100 frame
  var KSDESK = [];
  for (var kdi = 0; kdi < KSDESK_N; kdi++) {
    var kdim = new Image();
    kdim.src = 'assets/kid/desk-study/chris_ant_study_desk_v3_roompx_' + String(kdi).padStart(2, '0') + '.png?v=39';
    KSDESK.push(kdim);
  }
  function ksDeskFrame(a) {
    // the loop frame for a kid studying at a desk, counted from when he arrived (arrT), 8 fps, looping
    var idx = Math.floor((QT - (a.arrT != null ? a.arrT : QT)) * KSDESK_FPS) % KSDESK_N;
    if (idx < 0) idx += KSDESK_N;
    return KSDESK[idx];
  }
  function deskOccupied(uid) {
    // a kid is SITTING at this desk studying (arrived, idle, toSchool) —
    // the static blue desk is hidden while he studies (the ksDesk loop is
    // drawn instead). While he walks there, or once he grows/leaves, the
    // desk shows again.
    for (var i = 0; i < ANTS.length; i++) {
      var a = ANTS[i];
      if (a.toSchool && a.schoolDesk === uid && a.state === 'idle') return true;
    }
    return false;
  }
  // v40 fix 3: the ant in the desk animation must be the SAME SIZE as the
  // ant before he sits (Chris: "The animation of the ant at the desk is
  // smaller relative to the ant before he uses the desk"). Measured Nov 16:
  // kid sprite idle frame 74x92, visible height 68 px (rows 11-79), drawn at
  // KW (HEX.w/791) -> 11.77 world. ksDesk frame 100x100: kid head top row
  // 23, feet (anchor) row 94 -> kid height 71 px. v39 drew the frame at the
  // desk width (12.5), so the kid read 12.5/16.57 = 0.75x — ~25% too small.
  // The frame scale is (68*KW)/71 world/px, so the frame width is
  // 100*(68*KW)/71 = 16.57 world and the kid in it is 71*16.57/100 = 11.77
  // world — exactly the sprite kid's height. The desk in the frame gets
  // bigger too (it is baked in) — correct; the kid matching is what matters.
  // The anchor (50,94) still lands at the desk's foot (d.cx, d.floorY), so
  // the kid stays grounded at the desk.
  var KSDESK_W = 100 * KW * 68 / 71;
  function drawKsDesk(a) {
    // v1 ksDesk: the kid + wooden desk, one loop frame, anchored at the
    // desk's foot (the kid's feet). The frame is 100x100; it is drawn at
    // KSDESK_W (v40 fix 3) so the kid in it is the same size as the kid
    // sprite before he sat down — NOT at the desk item's width (v39, which
    // made him ~25% too small).
    var d = placedByUid(a.schoolDesk);
    if (!d) return;
    var im = ksDeskFrame(a);
    if (!im || !im.complete || !im.naturalWidth) return;
    var w = KSDESK_W, h = w * im.naturalHeight / im.naturalWidth;
    var ax = KSDESK_AX / im.naturalWidth, ay = KSDESK_AY / im.naturalHeight;
    if (d.roomSlot) { // v202: school room — kid sits at the desk IN the picture; draw only the ant (frame rows above the desk top), no second desk
      var cropH = 62;
      ctx.drawImage(im, 0, 0, im.naturalWidth, cropH, d.cx - ax * w, d.floorY - ay * h, w, h * cropH / im.naturalHeight);
      return;
    }
    ctx.drawImage(im, d.cx - ax * w, d.floorY - ay * h, w, h);
  }
  // Ride-spot offsets (world) from a placed piece's top-left, from v1's
  // first timeline frame feet minus the piece tl (PG). The kid walks TO this
  // spot; the play loop then moves the rider each frame.
  var RIDE_OFF = {
    slide: [[2.11, 16.83]],
    swingset: [[16.85, 13.00]],
    spinningcircle: [[13.84, 9.46]],
    teetertotter: [[3.69, 10.69], [30.92, 3.01]]
  };
  // v117 (Chris, Dec 12): the swing rider looked like he was floating
  // above the seat — lower ONLY the swing rider by 1/8 inch on his
  // iPhone 17 Pro Max screen. At the start view (spp 720/168 = 4.2857
  // canvas units/world, view.s 956/1280 = 0.7469) one world unit is
  // 3.201 CSS px, and 1/8 inch at ~460 ppi is ~19.2 CSS px, so the
  // offset is 19.2 / 3.201 = 6.0 world units. A fixed world offset keeps
  // him seated on the swing at every zoom.
  var SWING_RIDER_DY = 6.0;
  function riderDrawY(piece, y) { return y + (piece === 'swingset' ? SWING_RIDER_DY : 0); }
  function rideSpot(p, id, k) {
    var off = (RIDE_OFF[id] || [[0, 0]])[k || 0];
    var it = itemById(id);
    var h = it ? itemH(it) : p.w * 0.8;
    return { x: p.cx - p.w / 2 + off[0], y: p.floorY - h + off[1] };
  }
  // v127 (Chris, Dec 12): the park EQUIPMENT moves with the ant. The
  // teeter plank rocks about its fulcrum instead of the ant bouncing on a
  // still plank like a trampoline, and the occupied swing's seat + chains
  // swing with the rider (the frame and empty seat stay still). This uses
  // the game's own layered Playground A art (same pictures, same size and
  // footprint — the flattened item picture is those layers composited)
  // and the exact pivots/angles from the kid-play timing files:
  // swing ±10° over 2 s about the chain-top pivot; seesaw plank 0° to
  // -28° and back over 4 s about the fulcrum bolt. The pose is taken at
  // the rider's current timeline frame, so equipment and ant stay in step.
  var PARK_EQUIP = {
    swingset: {
      sourceW: 150, sourceH: 118, splitX: 75, // empty swing left of x=75, occupied (right) swing right of it — the layer's alpha columns are empty at x=72..78
      pivot: [97.2, 14.4], seat: [97.4, 75.1], emptyPivot: [51.0, 15.2], emptySeat: [51.6, 78.1],
      layers: {
        frame: 'assets/furniture/playground-A/playground-A-swing-set-twig-aframe-frame.png?v=127',
        moving: 'assets/furniture/playground-A/playground-A-swing-set-twig-aframe-moving-swings.png?v=127'
      }
    },
    teetertotter: {
      sourceW: 200, sourceH: 96,
      pivot: [115.0, 51.2], seat: [21.3, 61.8],
      layers: {
        back: 'assets/furniture/playground-A/playground-A-seesaw-leaf-seats-frame-back.png?v=127',
        plank: 'assets/furniture/playground-A/playground-A-seesaw-leaf-seats-moving-plank.png?v=127',
        front: 'assets/furniture/playground-A/playground-A-seesaw-leaf-seats-frame-front.png?v=127'
      }
    }
  };
  var PARK_LAYER_IMGS = {};
  Object.keys(PARK_EQUIP).forEach(function (piece) {
    PARK_LAYER_IMGS[piece] = {};
    Object.keys(PARK_EQUIP[piece].layers).forEach(function (name) {
      var im = new Image();
      im.src = PARK_EQUIP[piece].layers[name];
      PARK_LAYER_IMGS[piece][name] = im;
    });
  });
  function parkEquipmentPose(piece, elapsed) {
    var cfg = PLAY_LOOP[piece], spec = PARK_EQUIP[piece];
    if (!cfg || !spec) return null;
    var t = Math.max(0, elapsed || 0);
    var idx = Math.floor(t * cfg.fps) % cfg.frames;
    var ft = idx / cfg.fps; // the rider timeline's current frame time
    var angleDeg = (piece === 'swingset')
      ? 10 * Math.sin(Math.PI * ft) // ±10°, 2 s period (kid-swing-timing.json)
      : -14 + 14 * Math.cos(Math.PI * ft / 2); // 0° -> -28° -> 0°, 4 s (kid-seesaw-timing.json)
    var canvasRad = -angleDeg * Math.PI / 180; // timeline angles are counter-clockwise-positive; canvas rotation is clockwise-positive
    var dx = spec.seat[0] - spec.pivot[0], dy = spec.seat[1] - spec.pivot[1];
    var cos = Math.cos(canvasRad), sin = Math.sin(canvasRad);
    return {
      piece: piece, frame: idx, angleDeg: angleDeg, canvasRad: canvasRad,
      pivot: spec.pivot.slice(), seatRest: spec.seat.slice(),
      seat: [spec.pivot[0] + dx * cos - dy * sin, spec.pivot[1] + dx * sin + dy * cos],
      emptyAngleDeg: (piece === 'swingset' ? 0 : null) // the empty swing never moves
    };
  }
  function activeParkRider(p) {
    for (var i = 0; i < ANTS.length; i++) {
      var a = ANTS[i];
      if (a.state === 'ride' && a.slot && a.slot.p && a.slot.p.uid === p.uid) return a;
    }
    return null;
  }
  function drawParkLayer(im, p, h, alpha, spec, srcRect, pose) {
    var fullX = p.cx - p.w / 2, fullY = p.floorY - h;
    var sx = srcRect ? srcRect[0] : 0, sw = srcRect ? srcRect[2] : spec.sourceW;
    var dx = fullX + p.w * sx / spec.sourceW, dw = p.w * sw / spec.sourceW;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (pose) {
      var px = fullX + p.w * pose.pivot[0] / spec.sourceW;
      var py = fullY + h * pose.pivot[1] / spec.sourceH;
      ctx.translate(px, py);
      ctx.rotate(pose.canvasRad);
      ctx.drawImage(im, sx, 0, sw, spec.sourceH, dx - px, fullY - py, dw, h);
    } else {
      ctx.drawImage(im, sx, 0, sw, spec.sourceH, dx, fullY, dw, h);
    }
    ctx.restore();
  }
  function drawParkEquipment(p, h, alpha) { // true when the moving-equipment layers were drawn (rider present + layers loaded)
    var spec = PARK_EQUIP[p.id];
    if (!spec) return false;
    var rider = activeParkRider(p);
    if (!rider) return false; // nobody riding: the static flattened picture, exactly as before
    var imgs = PARK_LAYER_IMGS[p.id];
    for (var name in imgs) {
      if (!imgs[name] || !imgs[name].complete || !imgs[name].naturalWidth) return false; // layers not ready: static picture rather than a partial piece
    }
    var pose = parkEquipmentPose(p.id, QT - (rider.arrT != null ? rider.arrT : QT));
    if (p.id === 'swingset') {
      drawParkLayer(imgs.frame, p, h, alpha, spec, null, null); // A-frame still
      drawParkLayer(imgs.moving, p, h, alpha, spec, [0, 0, spec.splitX, spec.sourceH], null); // empty swing still
      drawParkLayer(imgs.moving, p, h, alpha, spec, [spec.splitX, 0, spec.sourceW - spec.splitX, spec.sourceH], pose); // occupied seat + chains swing with the ant
    } else {
      drawParkLayer(imgs.back, p, h, alpha, spec, null, null); // fulcrum stand still
      drawParkLayer(imgs.plank, p, h, alpha, spec, null, pose); // plank rocks about the fulcrum bolt, ant seated on it
      drawParkLayer(imgs.front, p, h, alpha, spec, null, null); // front bracket over the plank
    }
    return true;
  }
  var KIDIMG = {};
  function kidImg(name) {
    var src = (name.indexOf('wdo') === 0 || name.indexOf('wu') === 0)
      ? 'assets/kid-play/kid-frames-extra/kid50/' + name
      : 'assets/kid/kid-frames/kid50/' + name;
    if (!KIDIMG[src]) { var im = new Image(); im.src = src; KIDIMG[src] = im; }
    return KIDIMG[src];
  }
  function kidAnchorFor(name) {
    if (name.indexOf('idle') === 0) return [34, 78]; // v1 kid-frames.json
    if (name.indexOf('side') === 0) return [36, 46]; // v1 kid-frames.json
    return [30, 78]; // wdo / wu, v1 kid-frames-extra.json
  }
  function kidSrcName(s) { // v1 srcName: 'wu-plain frame N' -> 'wu_NN.png'
    var m = /^(wu|wdo)-plain frame (\d+)/.exec(s || '');
    if (m) return m[1] + '_' + String(+m[2]).padStart(2, '0') + '.png';
    return s;
  }
  function pad2n(n) { return String(n).padStart(2, '0'); }
  function drawKidSprite(name, x, y, flip, m) {
    var im = kidImg(name);
    if (!im || !im.complete || !im.naturalWidth) return;
    var sc = KW * (m / KID_SCALE); // kid (m 0.5) -> natural x KW; grown (m 1) -> 2x
    var an = kidAnchorFor(name);
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(im, -an[0] * sc, -an[1] * sc, im.naturalWidth * sc, im.naturalHeight * sc);
    ctx.restore();
  }
  function drawKidWalk(name, x, y, flip, m) { // v53: WALKING only — same sprite, scaled by WALK_F so the visible walking body matches the queen's walking body (17.86 x 11.85 world). Idle/riding sprites keep their v1 scale.
    drawKidSprite(name, x, y, flip, m * WALK_F);
  }
  function newKid(g, x, y) { // v1 newKid
    // v30 fix 4 (Chris): one kid per park item — rode = has used a park item
    // (only a kid who rode moves on to school); schooled = finished school
    // and grew; toSchool/schoolDesk = assigned to a desk this trip;
    // wanderAt = when this idle kid next wanders near where he was born.
    var a = { id: 'k' + (++antN), gen: g, x: x, y: y, state: 'idle', path: [], cb: null, wf: 0, flip: false, m: KID_SCALE, ph: Math.random() * 3, slot: null, arrT: null, growT0: null, hidden: false, rode: false, schooled: false, toSchool: false, schoolDesk: null, wanderAt: 0 };
    ANTS.push(a); g.kids.push(a); return a;
  }
  function walkAnt(a, p, cb) { a.state = 'walk';
    // v144 (Chris): elevator entry through the DOOR. Route around the back/side of the avoid-square to the front door approach south of the hole, then straight in — never enter through the side of the shaft where he disappears. Applies to scout/soldier/runner (all walkAnt to HOLE_W).
    a.path = routeAround(a.x, a.y, p.x, p.y, a.m); a.routeDest = { x: p.x, y: p.y }; a.routeN = placed.length; a.cb = cb || null; a.holeRoute = false; } // v1 walkAnt; v125: routed around placed items/room furniture with THIS ant's body clearance (kid half, grown full)
  function walkAntToHole(a, cb) { a.state = 'walk'; // v151: upstairs in front, fully visible to black circle hole
    a.path = holeFrontPath(a.x, a.y, a.m, false); a.routeDest = { x: BC.HOLE_W.x, y: BC.HOLE_W.y }; a.routeN = placed.length; a.cb = cb || null; a.holeRoute = true; } // v151 in front to hole
  function stepAnt(a, dt) { // v1 stepAnt (world coords)
    if (a.state !== 'walk') return;
    if (a.path.length && a.routeDest && a.routeN !== placed.length) { a.routeN = placed.length; var px125 = a.x, py125 = a.y, blocked125 = false; for (var pi125 = 0; pi125 < a.path.length; pi125++) { var last125 = pi125 === a.path.length - 1; if (!(last125 && antObstacles(a.m).some(function (b) { return pointInBox(a.routeDest.x, a.routeDest.y, b); })) && segBlocked(px125, py125, a.path[pi125].x, a.path[pi125].y, a.m)) { blocked125 = true; break; } px125 = a.path[pi125].x; py125 = a.path[pi125].y; } if (blocked125) a.path = a.holeRoute ? holeFrontPath(a.x, a.y, a.m, false) : routeAround(a.x, a.y, a.routeDest.x, a.routeDest.y, a.m); } // v125: re-route around an item built anywhere in his remaining path, body and all
    // CHECKPOINT 4: a miner walks at MINER_SPEED (a.spd) to his hex — 3x
    // slower than a scout. Every other ant uses the v1 speed below.
    var sp = (a.spd != null) ? a.spd : (a.m <= KID_SCALE ? KID_SPEED : AD_SPEED * a.m);
    var left = sp * dt;
    while (left > 0 && a.path.length) {
      var p = a.path[0], dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy);
      if (Math.abs(dx) > 0.3) a.flip = dx < 0;
      var s = Math.min(left, d);
      a.x += dx / (d || 1) * s; a.y += dy / (d || 1) * s; left -= s;
      a.wf += s / (KSTEP * K_SIDE_AD * a.m * KW);
      if (s >= d - 1e-6) a.path.shift();
    }
    if (!a.path.length) {
      a.state = a.slot ? 'ride' : 'idle'; if (!a.moveResume) a.arrT = QT; // v138: a resumed ride keeps its elapsed time (arrT set by the resume callback) // v30 fix 4: the moment he starts riding he has had his turn on that item (rode=true) — a kid walking to a slot that gets erased never rode, so he can take another slot
      if (a.slot && !a.moveResume) { // v138: resumed ride — uses/rideDur already counted at first arrival
        a.rode = true; // v39: rode = has had his turn on a park item (gates school). The item itself is NOT used up — it FREES when he gets off, and a waiting kid takes it (Chris's capacity rule). The v32 "used forever" rule is gone.
        // v93 (Chris, Dec 6): the ride time ESCALATES — the 1st ride is
        // the base 12s, the 2nd is 1 min, the 3rd 2 min, the 4th 3 min,
        // the 5th 4 min, +1 min each time (v100). v97 (Chris, Dec 6): the
        // count is per PIECE INSTANCE — a newly-built piece starts FRESH
        // at the base 12 s, it does NOT inherit the first piece's counter.
        // (RIDE_COUNT stays as the per-piece-type TOTAL for the test
        // handle.) The duration is fixed the moment he starts riding
        // (arrT), so the timer above the piece shows the right time for
        // this ride.
        var pc = a.slot.p.uses || 0;
        a.rideDur = escalatedDur(CYCLE1.PLAY_S, pc);
        a.slot.p.uses = pc + 1;
        RIDE_COUNT[a.slot.piece] = (RIDE_COUNT[a.slot.piece] || 0) + 1;
      }
      // v39: no `used` on the desk either — a desk FREES when its kid
      // leaves it for the next thing, never on grow (v43 drawer rule: the
      // grown ant stays at the desk, so a waiting kid takes a freed desk
      // only when its ant leaves, or a NEW desk is built). (v32 marked it
      // used forever.)
      var cb = a.cb; a.cb = null; a.holeRoute = false; cb && cb(); // v151 front-layer flag ends on arrival
    }
  }
  function drawKid(a) { var _jy = jumpDy205(a); if (_jy) { var _oy = a.y; a.y += _jy; drawKidInner205(a); a.y = _oy; } else drawKidInner205(a); }
  function drawKidInner205(a) {
    if (a.state === 'gone' || a.hidden) return;
    if (a.bank && (a.bank.state === 'up' || a.bank.state === 'door' || a.bank.state === 'out')) return; // v137: bank ant is UPSTAIRS (drawn by cp6 drawBankAnts) — never drawn underground at surface coords
    if (a.job === 'soldier' && a.guard) return; // v52: guarding UPSTAIRS — drawn in drawUp, never underground
    if (a.state === 'ride') { drawRider(a); return; }
    // CHECKPOINT 4: a training ant is the training loop (ant + equipment,
    // like the ksDesk loop), not the idle sprite — and a digging miner is
    // the dig strip. Both replace the ant's own sprite while they run.
    if (a.state === 'patient') { drawKidSprite('idle_' + pad2n(IDLE_PLAY[Math.floor((QT + a.ph) * IDLE_FPS) % IDLE_PLAY.length]) + '.png', a.x, a.y, false, a.m); return; } // v140 front-facing in bed
    if (a.state === 'roomwork' && a.roomJob) { // v140
      if (a.job==='teacher' && a.roomJob.phase==='station') { var _r=placedByUid(a.roomJob.roomUid); if(_r){var _c=roomCentre(_r); if(drawTrainLoop(KS_CHALK,{cx:_c.x,floorY:_c.y-59},QT- (QT%4))) return;} } // v202: loop board aligned over the picture chalkboard
      if (a.job==='teacher' && a.roomJob.phase==='desk') { var _r2=placedByUid(a.roomJob.roomUid); if(_r2){var _c2=roomCentre(_r2); var _im=ksDeskFrame(a); if(_im&&_im.complete&&_im.naturalWidth){var _w=KSDESK_W*1.7; ctx.drawImage(_im,0,0,_im.naturalWidth,62,_c2.x-_w/2,_c2.y-25.3-(_w*62/100)+5.5,_w,_w*62/100); return;}} } // v202: teacher sits at the teacher desk in the picture, ant only, no second desk
      var _s=stationSpot(a.job, placedByUid(a.roomJob.roomUid)||{cx:a.x,floorY:a.y+60,id:'clinic'}, a);
      if (a.job==='doctor'||a.job==='nurse') { // v160: crisp hands, no rocks; face stored per destination (computer/microscope/bed/basket)
        if (a.roomJob.phase==='walkaround') { drawKidSprite('idle_' + pad2n(IDLE_PLAY[Math.floor((QT + a.ph) * IDLE_FPS) % IDLE_PLAY.length]) + '.png', a.x, a.y, (a.roomJob.face||_s.face)<0, a.m); return; }
        var _f=a.roomJob.face||_s.face||1;
        if (!drawTrainLoop(KS_CLINIC_HANDS,{cx:a.x,floorY:a.y},a.roomJob.animT0||0,_f<0)) drawKidSprite('idle_' + pad2n(IDLE_PLAY[Math.floor((QT + a.ph) * IDLE_FPS) % IDLE_PLAY.length]) + '.png', a.x, a.y, _f<0, a.m);
        return; }
      if (a.roomJob.phase==='walkaround') { drawKidSprite('idle_' + pad2n(IDLE_PLAY[Math.floor((QT + a.ph) * IDLE_FPS) % IDLE_PLAY.length]) + '.png', a.x, a.y, ((a.roomJob.face||1)<0), a.m); return; } // v205 idle pose
      var _old=a.mine; a.mine={digT0:a.ph||0,target:{x:a.x+((a.roomJob&&a.roomJob.face)||_s.face||1)*10,y:a.y}}; drawMinerDig(a,true); a.mine=_old; return; } // v168: kitchen culinary = fresh approved ant, arms alternate, NO dirt (dirt only when digging)
    if (a.state === 'train') { drawTrainAnt(a); return; }
    if (a.job === 'weeder' && a.weed && a.weed.state === 'work' && a.state !== 'walk') { // v205 wandering weeder draws walk sprite below, not sliding idle // v160: fetching farmer walks (carry icon below), not sliding idle
      var idle155 = function (dy) { drawKidSprite('idle_' + pad2n(IDLE_PLAY[Math.floor((QT + a.ph) * IDLE_FPS) % IDLE_PLAY.length]) + '.png', a.x, a.y + (dy || 0), false, a.m); };
      if (a.weed.gardenUid) { // v155: animation matches the quadrant step
        var gp155 = placedByUid(a.weed.gardenUid), q155 = gp155 ? gardenQuad(gp155, a.weed.box) : null;
        if (q155 && QT < q155.collectUntil) { if (!drawTrainLoop(KS_GARDEN_COLLECT, { cx: a.x, floorY: a.y }, q155.collectUntil - 3)) idle155(0); return; } // v156 collect hands + food bling
        if (!q155 || !q155.working) { idle155(0); return; } // waiting for the player's click / fetching seed or water
        if (q155.stage === 0) { if (!drawTrainLoop(KS_RAKE, { cx: a.x, floorY: a.y }, a.weed.t0 || 0)) idle155(0); return; } // tilling: the rake
        if (q155.stage === 1) { if (!drawTrainLoop(KS_GARDEN_PLANT, { cx: a.x, floorY: a.y }, a.weed.t0 || 0)) idle155(0); return; } // v156 planting hands
        if (q155.stage === 2) { if (!drawTrainLoop(KS_GARDEN_WATER, { cx: a.x, floorY: a.y }, a.weed.t0 || 0)) idle155(0); return; } // v156 jug held, dipping
        idle155(0); return;
      }
      var plot159 = weedPlotById(a.weed.plotId); // v159: auto-plot uses same stage animations, much slower
      if (plot159 && QT < plot159.collectUntil) { if (!drawTrainLoop(KS_GARDEN_COLLECT, { cx: a.x, floorY: a.y }, plot159.collectUntil - 3)) idle155(0); return; }
      if (!plot159 || !plot159.working) { idle155(0); return; }
      if (plot159.stage === 1) { if (!drawTrainLoop(KS_GARDEN_PLANT, { cx: a.x, floorY: a.y }, a.weed.t0 || 0)) idle155(0); return; }
      if (plot159.stage === 2) { if (!drawTrainLoop(KS_GARDEN_WATER, { cx: a.x, floorY: a.y }, a.weed.t0 || 0)) idle155(0); return; }
      if (plot159.stage === 0 && drawTrainLoop(KS_RAKE, { cx: a.x, floorY: a.y }, a.weed.t0 || 0)) return; // v160: rake animation ONLY while tilling stage 0
      idle155(0); return;
    }
    if (a.state === 'dig') { drawMinerDig(a); return; }
    // v51: a scout carrying/delivering downstairs (v1 'down' / 'rest' /
    // 'downOut') is drawn underground at his under position, walking or
    // idle there — not at his (stale) surface spot, and not hidden.
    if (a.job === 'scout' && a.scout && a.scout.under && (a.scout.state === 'down' || a.scout.state === 'rest' || a.scout.state === 'downOut')) {
      var U = a.scout.under;
      if (U.path.length) drawKidWalk('side_' + pad2n(Math.floor(U.wf) % 16) + '.png', U.x, U.y, U.flip, a.m); // v53: walking size = queen walking size
      else drawKidSprite('idle_' + pad2n(IDLE_PLAY[Math.floor((QT + a.ph) * IDLE_FPS) % IDLE_PLAY.length]) + '.png', U.x, U.y, false, a.m);
      return;
    }
    // v39 fix 2: a kid STUDYING at a desk is the ksDesk loop (v1) — the kid
    // at a small wooden desk, baked together — not the idle kid sprite and
    // not the blue desk. The static blue desk is hidden while he studies
    // (see BASE_ITEMS.draw / deskOccupied).
    if (a.state === 'idle' && a.toSchool && a.schoolDesk != null) { drawKsDesk(a); return; }
    if (a.state === 'grow') { // v1: smooth scale-up on the locked idle
      var k = clamp((QT - a.growT0) / CYCLE1.GROW_S, 0, 1);
      var m = KID_SCALE + (1 - KID_SCALE) * ease(k);
      drawKidSprite('idle_' + pad2n(IDLE_PLAY[Math.floor((QT + a.ph) * IDLE_FPS) % IDLE_PLAY.length]) + '.png', a.x, a.y, false, m);
      return;
    }
    if (a.state === 'walk') {
      drawKidWalk('side_' + pad2n(Math.floor(a.wf) % 16) + '.png', a.x, a.y, a.flip, a.m); // v53: walking size = queen walking size
      if (a.weed && a.weed.carry) { // v156: seed piece / water jug carried back to the Garden
        ctx.save();
        if (a.weed.carry === 'seed') { ctx.fillStyle = '#8a5a2b'; ctx.strokeStyle = '#3b2410'; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.ellipse(a.x + (a.flip ? -8 : 8), a.y - 9, 3.2, 2.2, 0.4, 0, 7); ctx.fill(); ctx.stroke(); }
        else if (IDROP.complete && IDROP.naturalWidth) ctx.drawImage(IDROP, a.x + (a.flip ? -13 : 3), a.y - 17, 10, 10);
        ctx.restore();
      }
      return;
    }
    drawKidSprite('idle_' + pad2n(IDLE_PLAY[Math.floor((QT + a.ph) * IDLE_FPS) % IDLE_PLAY.length]) + '.png', a.x, a.y, false, a.m);
  }
  function drawRider(a) {
    // v1 drawRider: the rider's position + sprite come from the play loop's
    // current frame (feet + src), relative to the placed piece. v127: the
    // swing seat/chains and teeter plank move with him (drawParkEquipment,
    // same timeline frame); the slide is static in v1 too (only the kid
    // moves), so the slide ride is complete.
    var s = a.slot;
    if (!s) return;
    var cfg = PLAY_LOOP[s.piece];
    var p = s.p;
    var it = itemById(s.piece);
    var h = it ? itemH(it) : p.w * 0.8;
    var tlx = p.cx - p.w / 2, tly = p.floorY - h;
    var J = PLAY_JSON[cfg.key];
    var feet = null, src = null, flip = false;
    if (J && J.timeline) {
      var idx = Math.floor((QT - a.arrT) * cfg.fps) % cfg.frames;
      var fr = J.timeline[idx];
      if (fr && fr.kid && fr.kid[s.k]) { feet = fr.kid[s.k].feet; src = fr.kid[s.k].src; flip = !!fr.kid[s.k].flip; }
    }
    if (!feet) {
      var pose127 = parkEquipmentPose(s.piece, QT - (a.arrT != null ? a.arrT : QT));
      if (pose127) { // timing JSON not loaded yet: sit him on the moving seat/plank from the same pose math
        var spec127 = PARK_EQUIP[s.piece];
        drawKidSprite('idle_' + pad2n(IDLE_PLAY[Math.floor((QT + a.ph) * IDLE_FPS) % IDLE_PLAY.length]) + '.png',
          tlx + p.w * pose127.seat[0] / spec127.sourceW,
          riderDrawY(s.piece, tly + h * pose127.seat[1] / spec127.sourceH), false, a.m);
        return;
      }
      var spot = rideSpot(p, s.piece, s.k);
      drawKidSprite('idle_' + pad2n(IDLE_PLAY[Math.floor((QT + a.ph) * IDLE_FPS) % IDLE_PLAY.length]) + '.png', spot.x, riderDrawY(s.piece, spot.y), false, a.m);
      return;
    }
    var wx = tlx + (feet[0] - cfg.tl[0]) * KW;
    var wy = riderDrawY(s.piece, tly + (feet[1] - cfg.tl[1]) * KW);
    drawKidSprite(kidSrcName(src || 'idle_00.png'), wx, wy, flip, a.m);
  }
  // ---- playground slots (the placed park pieces are the slots) ----
  function parkSlots() {
    // v1 makeSlots order is swing, slide, merry, seesaw — checkpoint 3 puts
    // the slide FIRST so the first kid rides the slide (the desk unlock
    // depends on the slide pass) and the free gateway item is used first.
    // v39 (Chris's capacity rule): a piece is a slot whenever it is BUILT —
    // NOT only when never-used. It is OCCUPIED while a kid is walking to it
    // or riding it (slotTaken) and FREED the moment he gets off; a waiting
    // kid takes a freed piece. The v32 "used forever" rule is gone.
    var order = ['slide', 'swingset', 'spinningcircle', 'teetertotter'];
    var slots = [];
    order.forEach(function (id) {
      placed.forEach(function (p) {
        if (p.id === id && !p.building) {
          // v30 fix 4 (Chris): ONE kid per park item. v1's seesaw has TWO
          // seats (makeSlots pushes k:0 and k:1), but Chris's rule overrides
          // it — the teeter totter gets ONE slot, like every other piece.
          slots.push({ piece: id, k: 0, p: p });
        }
      });
    });
    return slots;
  }
  function slotTaken(pUid, k) {
    for (var i = 0; i < ANTS.length; i++) {
      var a = ANTS[i];
      if (a.slot && a.slot.p.uid === pUid && a.slot.k === k && a.state !== 'gone') return true;
    }
    return false;
  }
  // v97 (Chris, Dec 6): a baby RANDOMLY picks a park item among those
  // with a FREE spot (drawer rule: one ant per item) — so no piece gets
  // overcrowded, the same principle as the v92 random job selection. BUT
  // the FIRST time a newly-built item is used, the next baby goes
  // DIRECTLY to it (first-use showcase: the player sees the new item
  // being used). After that item has been used once, babies choose
  // randomly. A never-used item is one whose placed instance has
  // uses===0 (uses is per instance, v97). If several new items are free,
  // the most recently built one (highest uid) gets showcased first.
  function pickParkSlot(usedKeys) {
    var slots = parkSlots();
    var free = [];
    for (var j = 0; j < slots.length; j++) {
      var key = slots[j].p.uid + ':' + slots[j].k;
      if (usedKeys && usedKeys[key]) continue;
      if (slotTaken(slots[j].p.uid, slots[j].k)) continue;
      free.push(slots[j]);
    }
    if (!free.length) return null;
    var unused = [];
    for (var k = 0; k < free.length; k++) if (!(free[k].p.uses > 0)) unused.push(free[k]);
    if (unused.length) {
      var best = unused[0];
      for (var m = 1; m < unused.length; m++) if (unused[m].p.uid > best.p.uid) best = unused[m];
      return best;
    }
    return free[Math.floor(Math.random() * free.length)];
  }
  function playSpots(n, bx, by) { // v1 playSpots: ride slots first, extras idle on the floor
    var slots = parkSlots();
    var out = [], used = {};
    for (var i = 0; i < n; i++) {
      var s = pickParkSlot(used); // v97: first-use-directly, else random (was: first free slot in fixed order)
      if (s) used[s.p.uid + ':' + s.k] = true;
      if (s) {
        var spot = rideSpot(s.p, s.piece, s.k);
        out.push({ x: spot.x, y: spot.y, slot: s });
      } else {
        // v30 fix 4 (Chris): a kid with no free slot does NOT queue on a
        // busy piece — he stays IDLE near where he was born (the basket /
        // nursery), bx/by = the gen's birth spot. He waits there for a slot.
        var ibx = (bx != null) ? bx : ENTRANCE.x, iby = (by != null) ? by : ENTRANCE.y;
        out.push({ x: ibx + (i - 0.5) * 14, y: iby + 6, slot: null });
      }
    }
    return out;
  }
  function parkPiecesBuilt() {
    for (var i = 0; i < placed.length; i++) {
      var id = placed[i].id;
      if ((id === 'slide' || id === 'swingset' || id === 'teetertotter' || id === 'spinningcircle') && !placed[i].building) return true;
    }
    return false;
  }
  function deskPlaced() {
    for (var i = 0; i < placed.length; i++) if (placed[i].id === 'desk' && !placed[i].building) return placed[i];
    return null;
  }
  function deskSpots() {
    // v30 fix 4 (Chris): ONE kid per desk. v1 kidschool flanks ONE desk
    // with TWO kids, but Chris's rule overrides it — each desk takes one
    // kid, standing at the desk's front centre.
    // v39 (Chris's capacity rule): a desk is a spot whenever it is BUILT
    // and no kid is currently at school on it (assigned, walking there, or
    // studying). The v32 "used forever" rule is gone.
    // v43 (Chris's DRAWER rule, Nov 17): an item is a drawer — an ant in
    // it occupies it whether the timer is done, starting, or in the middle.
    // The desk frees ONLY when its ant physically leaves it for the next
    // thing. A grown-up ant STAYS at the desk (there is no next thing in
    // checkpoint 3 — Chris will explain it in a future checkpoint), so the
    // desk stays occupied by him; a second ant needs a second desk. The
    // busy check is therefore the ant's schoolDesk association (set when he
    // is assigned, kept while he studies, grows, and stands there grown),
    // NOT toSchool — toSchool is cleared when he grows (so the ksDesk loop
    // stops and the blue desk shows again), which is drawing only, not
    // occupancy. Do NOT free the desk when he grows up.
    var out = [];
    for (var i = 0; i < placed.length; i++) {
      var p = placed[i];
      if (p.id !== 'desk' || p.building) continue;
      var busy = false;
      for (var j = 0; j < ANTS.length; j++) {
        if (ANTS[j].schoolDesk === p.uid && ANTS[j].state !== 'gone') { busy = true; break; }
      }
      if (!busy) out.push({ x: p.cx, y: p.floorY, desk: p });
    }
    return out;
  }
  function releaseStage(g) { // v1 releaseStage (playground part)
    if (g.stage === 'playground') {
      g.kids.forEach(function (a) { if (a.slot) a.slot = null; if (a.state === 'ride') a.state = 'idle'; });
    }
  }
  function goToPlayground(g) { // v1 goTo (playground)
    releaseStage(g);
    g.stage = 'playground'; g.phase = 'move';
    var spots = playSpots(g.kids.length, g.bx, g.by); // v30 fix 4: idle extras go near the birth spot
    g.kids.forEach(function (a, i) {
      a.slot = spots[i].slot || null;
      walkAnt(a, { x: spots[i].x, y: spots[i].y });
    });
  }
  // v97 (Chris, Dec 6): a kid RANDOMLY picks a desk among those with a
  // FREE spot — so no desk gets overcrowded, the same principle as the
  // v92 random job selection and the park (pickParkSlot). BUT the FIRST
  // time a newly-built desk is used, the next kid goes DIRECTLY to it
  // (first-use showcase: the player sees the new desk being used). After
  // that desk has been used once, kids choose randomly. A never-used desk
  // is one whose placed instance has uses===0 (uses is per instance,
  // v97). If several new desks are free, the most recently built one
  // (highest uid) gets showcased first.
  function pickDesk(excludeUids) {
    var spots = deskSpots();
    var free = [];
    for (var j = 0; j < spots.length; j++) {
      if (excludeUids && excludeUids[spots[j].desk.uid]) continue;
      free.push(spots[j]);
    }
    if (!free.length) return null;
    var unused = [];
    for (var k = 0; k < free.length; k++) if (!(free[k].desk.uses > 0)) unused.push(free[k]);
    if (unused.length) {
      var best = unused[0];
      for (var m = 1; m < unused.length; m++) if (unused[m].desk.uid > best.desk.uid) best = unused[m];
      return best;
    }
    return free[Math.floor(Math.random() * free.length)];
  }
  // v105: a rider is done when he is not riding, or his ride time has
  // elapsed. A rider still riding is NEVER pulled off early.
  // v116: hoisted out of goToSchool so joinSchool can use it too.
  function rideDone(a) {
    if (a.moveHold) return false; // v138: his piece is being moved — timer paused, ride not done
    if (a.state !== 'ride') return true;
    if (a.arrT == null) return true;
    return QT >= a.arrT + (a.rideDur != null ? a.rideDur : CYCLE1.PLAY_S);
  }
  function teacherFactor(desk){ if(!desk||!desk.roomUid) return 1; for(var i=0;i<ANTS.length;i++){var a=ANTS[i]; if(a.job==='teacher'&&a.roomJob&&a.roomJob.roomUid===desk.roomUid&&a.roomJob.trained) return 0.5;} return 1; } // v140
  function goToSchool(g) { // v1 goTo (kidschool)
    // v30 fix 4 (Chris): ONE kid per desk, and only kids who RODE a park
    // item move on to school. A kid who never rode stays idle near where he
    // was born — he gets a desk slot later, when a desk frees (tryAssignSchool).
    // A kid who already grew never goes again.
    // v39: only the kids GOING to school leave their park pieces. A kid who
    // just took a freed piece (has not ridden yet) KEEPS his slot — he stays
    // at the park while his sibling goes to school. (v1's releaseStage freed
    // EVERY slot, but v1 moved the whole gen together; Chris's per-kid flow
    // lets a waiting kid take the freed piece the moment its rider leaves.)
    var spots = deskSpots();
    if (!spots.length) return; // no desk to go to — the gen stays where it is
    // v105 (Chris, Dec 8): a rider goes to school when HIS ride is DONE —
    // he is NOT held hostage to a still-riding sibling in the same gen.
    // (v93's all-or-nothing gate did that: the swing baby sat at 00:00
    // while a desk was free because his brother was still on the slide;
    // then, when the brother's ride finally ended, the brother took the
    // desk and the done baby was left idle at the basket.) The v93 rule
    // stands for the rider himself — a rider still riding is NEVER pulled
    // off early — but only DONE riders are moved. Still-riding siblings
    // keep their slots and keep riding; the gen goes to 'kidschool' with
    // them, and they join the school stage on their own the moment their
    // ride ends and a desk is free (joinSchool, v116 — tryAssignSchool
    // retries every tick, including during the school stage itself).
    var schoolKids0 = g.kids.filter(function (a) { return a.rode && a.m <= KID_SCALE && !a.schooled && rideDone(a) && !a.toSchool && !a.moveHold; }); // v138
    if (!schoolKids0.length) return; // nobody has finished riding yet — the gen stays where it is
    schoolKids0.forEach(function (a) { if (a.slot) a.slot = null; if (a.state === 'ride') a.state = 'idle'; });
    g.stage = 'kidschool'; g.phase = 'move';
    // v43 (drawer rule): only reset the school assignment for kids who
    // have NOT grown yet. A grown-up ant KEEPS his schoolDesk — he is
    // still standing at his desk (occupying it), and clearing it here
    // would wrongly free that desk for another kid. Schooled kids never
    // go to school again, so skipping them changes nothing for this trip.
    // v116: a kid who already HAS a desk (assigned, walking there, or
    // studying) keeps it too — resetting him would free his desk under
    // him and restart his study.
    g.kids.forEach(function (a) { if (!a.schooled && a.schoolDesk == null) { a.toSchool = false; } });
    var schoolKids = schoolKids0;
    var assignedUids = {};
    schoolKids.forEach(function (a) {
      var sp = pickDesk(assignedUids); // v97: first-use-directly, else random (was: the desks in placed order, first-fit)
      if (sp) {
        assignedUids[sp.desk.uid] = true;
        a.toSchool = true; a.schoolDesk = sp.desk.uid;
        walkAnt(a, { x: sp.x, y: sp.y });
      } else {
        // no free desk for this kid — he waits near where he was born
        walkAnt(a, { x: g.bx + (g.kids.indexOf(a) - 0.5) * 14, y: g.by + 6 });
      }
    });
    // Kids who never rode stay where they are (idle near the birth area).
  }
  function finishGrowAnt(a) {
    // v135: one ant finishing his grow (batch or individual). He STAYS at
    // his desk (drawer rule) until he physically leaves for trade training
    // (goToTrade clears schoolDesk) or another next thing; toSchool clears
    // so the ksDesk loop stops. The FIRST kid growing up opens trade school.
    if (a.state !== 'grow') return;
    a.m = 1; a.state = 'idle'; a.schooled = true; a.toSchool = false; a.growUntil = null;
    if (!tradeUnlocked) {
      tradeUnlocked = true;
      if (mode !== 'carrying') activeTab = 'trade';
      renderMenu();
    }
  }
  function startGrow(g) { // v1 startGrow
    g.phase = 'grow'; g.growEnd = QT + CYCLE1.GROW_S;
    // v30 fix 4: only the kids who WENT to school grow — a kid who waited
    // near the birth area (never rode, or no free desk) stays a kid until
    // his own school trip.
    g.kids.forEach(function (a) { if (a.toSchool && a.m <= KID_SCALE && !a.schooled) { a.state = 'grow'; a.growT0 = QT; a.growUntil = g.growEnd; } }); // v152: school pays no money (Chris)
  }
  function tryAssignIdleKids(g) {
    // v39 (Chris's capacity rule): an idle kid takes a park slot whenever
    // one is FREE — a piece a rider just got off is FREED, not used up, so
    // the waiting kid takes it the moment it frees, even while a sibling is
    // at school (the gen may be in 'kidschool' stage). He does NOT wait for
    // a NEW item. Only kids who have NOT yet ridden take a slot — a kid who
    // already rode has had his turn and moves on to school instead. One kid
    // per slot, per piece. (parkSlots lists every BUILT piece; slotTaken is
    // the occupancy check — a piece is free when no kid is walking to it or
    // riding it.)
    if (!g) return;
    for (var i = 0; i < g.kids.length; i++) {
      var a = g.kids[i];
      if (a.state !== 'idle' || a.slot || a.rode || a.m > KID_SCALE || a.schooled) continue;
      var s = pickParkSlot(null); // v97: first-use-directly, else random (was: first free slot in fixed order)
      if (!s) continue;
      var spot = rideSpot(s.p, s.piece, s.k);
      a.slot = s;
      walkAnt(a, { x: spot.x, y: spot.y });
    }
  }
  function deskFree() {
    // A built desk no kid is currently at (schoolDesk) — a slot for a
    // leftover kid's school trip. (v39: deskSpots already filters out desks
    // a kid is at school on, so the first spot is a free desk. v43: a desk
    // does NOT free when its kid grows — the grown ant stays at it, so a
    // waiting kid takes a freed desk only when its ant leaves for the next
    // thing, or a NEW desk is built.)
    var spots = deskSpots();
    return spots.length ? spots[0].desk : null;
  }
  function joinSchool(g) {
    // v116 (Chris, Dec 12): a leftover rider whose ride is DONE joins the
    // school stage his sibling is already in — he takes a free desk the
    // moment one is free, instead of sitting on the slide until the
    // sibling's study counter finishes. (That was the glitch Chris
    // watched: slide ant done, desk free, but he only moved when the
    // first desk's counter ran out — tryAssignSchool refused to run
    // while the gen was in 'kidschool' stage.) The studying sibling is
    // NOT disturbed: his desk, study clock and the stage end only ever
    // extend to cover the joiner's own study, never restart.
    var assignedUids = {};
    g.kids.forEach(function (a) {
      if (!a.rode || a.m > KID_SCALE || a.schooled || a.toSchool || a.moveHold || !rideDone(a)) return; // v138
      var sp = pickDesk(assignedUids); // v97: first-use-directly, else random
      if (!sp) return; // no free desk yet — he keeps his piece and retries next tick
      assignedUids[sp.desk.uid] = true;
      if (a.slot) a.slot = null; // his park piece frees the moment he leaves it
      if (a.state === 'ride') a.state = 'idle';
      a.toSchool = true; a.schoolDesk = sp.desk.uid;
      if (g.phase === 'move') {
        // His sibling is still walking to a desk: he joins the same trip
        // and the move->stall transition starts both study clocks.
        walkAnt(a, { x: sp.x, y: sp.y });
        return;
      }
      // Study is already running: his own clock starts when he ARRIVES at
      // the desk (full study time at the desk, timer above it), and the
      // stage end extends to cover walk + study so grow never fires
      // while he is still on his way.
      var suc = sp.desk.uses || 0;
      a.studyDur = escalatedDur(CYCLE1.SCHOOL_S, suc) * teacherFactor(sp.desk);
      sp.desk.uses = suc + 1;
      walkAnt(a, { x: sp.x, y: sp.y }, function () {
        a.studyUntil = QT + a.studyDur;
        if (a.studyUntil > g.until) g.until = a.studyUntil;
      });
      var walkEst = 0, px = a.x, py = a.y;
      for (var i = 0; i < a.path.length; i++) { walkEst += Math.hypot(a.path[i].x - px, a.path[i].y - py); px = a.path[i].x; py = a.path[i].y; }
      a.studyUntil = QT + walkEst / KID_SPEED + a.studyDur; // provisional, for the stage end + timer fallback
      if (a.studyUntil > g.until) g.until = a.studyUntil;
      if (g.phase !== 'stall') g.phase = 'stall'; // defensive: a school stage with a joiner must be able to finish
    });
  }
  function tryAssignSchool(g) {
    // v30 fix 4 (Chris): a kid who RODE but never got a desk (too few desks)
    // gets his school trip when a desk FREES (its ant left for the next
    // thing) or a new desk is built. (v39: deskFree returns a built desk
    // no kid is at school on — a freed desk counts, not only a newly
    // built one. v43: a desk does NOT free when its kid grows — the grown
    // ant stays at it.)
    // v105 (Chris, Dec 8): this runs during the playground 'stall' too,
    // not only 'wait'. A gen 'stalls' while it waits for its longest ride
    // to end — but a rider whose own ride is DONE must not sit through a
    // sibling's longer ride while a desk is free (that is the stall Chris
    // reported: swing baby at 00:00, desk free, brother still on the
    // slide). goToSchool moves only done riders (v105), so running here
    // during the stall is safe — the still-riding sibling is never pulled
    // off early. 'move' still blocks (kids are walking to their spots).
    // v116 (Chris, Dec 12): this ALSO runs while the gen is in the
    // 'kidschool' stage itself. A done rider left behind on his park
    // piece (his ride ended after his sibling went to school) joins the
    // running school stage the moment a desk is free (joinSchool) —
    // before, the kidschool early-return made him wait for the sibling's
    // whole study counter even with a desk sitting free. Only 'grow'
    // blocks: it lasts 1.2 s, then the gen returns to playground/wait
    // and the normal path assigns him. This runs every tick
    // (stepKidFlow), so ride-finished, desk-freed and desk-built are all
    // picked up immediately.
    if (!g) return;
    if (g.stage === 'kidschool') {
      if (g.phase === 'grow' || g.phase === 'done') return;
      joinSchool(g);
      return;
    }
    if (g.phase === 'move') return;
    var left = g.kids.some(function (a) { return a.rode && a.m <= KID_SCALE && !a.schooled && !a.toSchool && !a.moveHold && rideDone(a); }); // v138
    if (!left) return;
    if (!deskFree()) return;
    goToSchool(g);
  }
  function wanderIdleKids(g) {
    // v30 fix 4 (Chris): the idle baby ant "can walk around a bit" near
    // where he was born. An idle kid who has not ridden yet, in the nursery
    // or playground stage and not in the middle of a move, takes a short
    // wander near the birth spot every few seconds.
    if (!g || g.phase === 'move' || g.phase === 'grow' || g.phase === 'done') return;
    if (g.stage !== 'nursery' && g.stage !== 'playground') return;
    var bx = (g.bx != null) ? g.bx : ENTRANCE.x, by = (g.by != null) ? g.by : ENTRANCE.y;
    for (var i = 0; i < g.kids.length; i++) {
      var a = g.kids[i];
      if (a.state !== 'idle' || a.slot || a.rode || a.m > KID_SCALE || a.schooled || a.toSchool) continue;
      if (QT < a.wanderAt) continue;
      a.wanderAt = QT + 4 + Math.random() * 4;
      var wp125 = { x: bx + (Math.random() * 2 - 1) * 18, y: by + 6 + (Math.random() * 2 - 1) * 6 };
      wp125 = pushOutsideBoxes(wp125.x, wp125.y, antObstacles(a.m)); // v125: a wander spot never sits inside an item
      walkAnt(a, wp125);
    }
  }
  function checkSlidePass(g) {
    // Chris: the desk unlocks when the ants complete their FIRST PASS on the
    // slide — one full slide loop (v1: 123 frames @ 12 fps = 10.25s), counted
    // from the moment the kid arrives on the slide (arrT).
    // v30 fix 2: this runs on EVERY stepKids tick for every playground-stage
    // gen, whatever the gen's phase — it used to run only inside the 12 s
    // 'stall' phase, so if the stall ended (or the gen was in another phase)
    // before the loop finished, the desk never unlocked.
    // v32 fix 2: the desk lives on its OWN school tab (not the park tab).
    // The school tab opens the moment the first slide pass completes, and
    // the menu switches to it so he SEES the desk appear (it was easy to
    // miss while another tab was showing). No switch while he is placing an
    // item (mode 'carrying'), so a placement is never interrupted.
    if (firstSlidePass) return;
    for (var i = 0; i < g.kids.length; i++) {
      var a = g.kids[i];
      if (a.state === 'ride' && a.slot && a.slot.piece === 'slide' && a.arrT != null) {
        if (QT - a.arrT >= PLAY_LOOP.slide.frames / PLAY_LOOP.slide.fps) {
          firstSlidePass = true;
          schoolUnlocked = true;
          if (mode !== 'carrying') activeTab = 'soother'; // v101: show the soother tab (with the desk in the same row as the park items, v104) the moment it unlocks
          renderMenu(); // the school tab appears, with the desk on it
          break;
        }
      }
    }
  }
  function stepKids(dt) {
    for (var i = 0; i < ANTS.length; i++) stepAnt(ANTS[i], dt);
    // v135: an individual grow (started when a kid's OWN desk timer hit
    // zero, below) completes on its own 1.2 s clock, whatever phase his
    // generation is in — then stepTrade can send him to a free station.
    for (var gi = 0; gi < ANTS.length; gi++) {
      var ga = ANTS[gi];
      if (ga.state === 'grow' && ga.growUntil != null && QT >= ga.growUntil) finishGrowAnt(ga);
    }
    for (var j = 0; j < GENS.length; j++) {
      var g = GENS[j];
      if (g.stage === 'playground') checkSlidePass(g); // v30 fix 2: every tick, any phase — the desk unlocks the moment a kid finishes one full slide loop, not only inside the stall
      if (g.stage === 'playground' && g.phase === 'wait') {
        // v42 (Chris's occupancy rule): a rider does NOT get off just
        // because 12s elapsed. He stays ON his piece — it stays OCCUPIED —
        // until he actually leaves it for school (goToSchool, once a desk
        // is built). The timer running out does NOT free the piece, and the
        // school unlock does not move him off it. A waiting kid takes a
        // piece only when its rider physically leaves it. A leftover kid
        // who rode gets his school trip when a desk frees (tryAssignSchool).
        tryAssignIdleKids(g);
        tryAssignSchool(g);
      }
      wanderIdleKids(g); // v30 fix 4: idle kids wander a bit near the birth spot
      if (g.phase === 'move') {
        var arrived = g.kids.every(function (a) { return a.state !== 'walk'; });
        if (arrived) {
          g.phase = 'stall';
          // v93 (Chris, Dec 6): the stage time ESCALATES per item — the 1st
          // use is the base time, the 2nd is 1 min, the 3rd 2 min, the 4th
          // 3 min, the 5th 4 min, +1 min each time (v100). Playground: the
          // stall lasts until the LONGEST ride among the kids riding ends
          // (each rider's rideDur was fixed when he started riding); a gen
          // with no rider keeps the base 12s. School: one desk count for
          // the whole stage (the kids study together) — the 1st school
          // stage is 10s, the 2nd 1 min, the 3rd 2 min, and so on. The EGG
          // does not escalate and the grow (1.2s) does not escalate.
          if (g.stage === 'playground') {
            var pu = QT + CYCLE1.PLAY_S;
            for (var ri = 0; ri < g.kids.length; ri++) {
              var rk = g.kids[ri];
              if (rk.state === 'ride' && rk.rideDur != null && rk.arrT != null) pu = Math.max(pu, rk.arrT + rk.rideDur);
            }
            g.until = pu;
          } else if (g.stage === 'kidschool') {
            // v97 (Chris, Dec 6): the study time is per DESK INSTANCE — a
            // newly-built desk starts FRESH at the base 10 s, it does NOT
            // inherit the first desk's counter. Each kid's study duration
            // comes from HIS desk's use count (studyDur / studyUntil, so
            // the timer above each desk shows that kid's own remaining
            // time); the stage lasts until the LONGEST study finishes.
            // (STUDY_COUNT.desk stays as the per-stage TOTAL for the test
            // handle — one count per school stage, not per desk-use.)
            var maxStudy = 0;
            for (var si = 0; si < g.kids.length; si++) {
              var sa = g.kids[si];
              if (!sa.toSchool || sa.schoolDesk == null || sa.moveHold) continue; // v138: held desk kid starts/resumes on arrival at the moved desk
              var sd = placedByUid(sa.schoolDesk);
              var suc = sd ? (sd.uses || 0) : 0;
              sa.studyDur = escalatedDur(CYCLE1.SCHOOL_S, suc) * teacherFactor(sd);
              sa.studyUntil = QT + sa.studyDur;
              if (sd) sd.uses = suc + 1;
              if (sa.studyDur > maxStudy) maxStudy = sa.studyDur;
            }
            g.until = QT + (maxStudy > 0 ? maxStudy : CYCLE1.SCHOOL_S);
            STUDY_COUNT.desk++;
          } else {
            g.until = QT;
          }
        }
      } else if (g.phase === 'stall') {
        if (g.kids.some(function (a) { return a.moveHold; })) g.until = Math.max(g.until, QT + 1); // v138: a held kid's timer is paused — the stage never ends under him
        if (QT >= g.until) {
          if (g.stage === 'playground') {
            if (deskPlaced()) {
              goToSchool(g);
              // v45: goToSchool returns early (no free desk spot, or nobody
              // rode yet) WITHOUT moving the gen — do not leave it stuck in
              // 'stall' with until in the past, or tryAssignSchool (which
              // returns early for 'stall') can never retry when a desk
              // frees. Park it in 'wait' like the no-desk case below.
              if (g.stage === 'playground' && g.phase === 'stall') { g.phase = 'wait'; tryAssignIdleKids(g); }
            }
            else {
              // v42 (Chris's occupancy rule): the riders do NOT get off
              // when the stage ends. The timer running out does NOT free a
              // piece — a rider stays ON it (still occupying it) until he
              // physically leaves it for school, which only happens once a
              // desk is built (goToSchool). The slide stays occupied through
              // the whole window: while riding, after the timer runs out,
              // and while the desk is offered-but-not-built. A waiting kid
              // stays at the basket (tryAssignIdleKids finds no free slot).
              g.phase = 'wait'; // school next, once the desk is built
              tryAssignIdleKids(g);
            }
          } else if (g.stage === 'kidschool') {
            startGrow(g);
          }
        } else if (g.stage === 'kidschool') {
          // v135 (Chris, Dec 13): a kid grows up when HIS desk timer hits
          // zero — not when the whole generation's longest study ends.
          // Desks escalate per instance, so siblings at two desks finish
          // minutes apart; before, the early finisher sat at his desk at
          // 00:00 (still a kid, desk occupied, park riders waiting behind
          // him) until his sibling's counter ran out, even with trade
          // stations standing free. Now he starts his own 1.2 s grow the
          // tick his studyUntil passes; finishGrowAnt + stepTrade move
          // him on to a free station (or he waits grown at the desk if
          // none is free — the intended bottleneck). The sibling keeps
          // studying, undisturbed; the stage end still covers him.
          for (var ei = 0; ei < g.kids.length; ei++) {
            var ea = g.kids[ei];
            if (ea.toSchool && ea.schoolDesk != null && ea.m <= KID_SCALE && !ea.schooled &&
                ea.state === 'idle' && ea.studyUntil != null && QT >= ea.studyUntil) {
              ea.state = 'grow'; ea.growT0 = QT; ea.growUntil = QT + CYCLE1.GROW_S;
            }
          }
        }
      } else if (g.phase === 'grow') {
        if (QT >= g.growEnd) {
          // v30 fix 4: only the kids who went to school grow. If some kids
          // still have not been to school (they never rode, or there was no
          // free desk), the gen is not done — they wait near the birth area
          // for a desk slot (tryAssignSchool) or a park slot.
          g.kids.forEach(function (a) {
            // v43 (Chris's DRAWER rule, Nov 17): when he grows up he STAYS
            // at the desk — he only gets out of the drawer when the player
            // builds the next thing he is going to, and there is no next
            // thing in checkpoint 3. So schoolDesk is KEPT (the desk stays
            // occupied by him; deskSpots treats it as busy). toSchool is
            // cleared so the ksDesk loop stops and the blue desk shows
            // again — that is drawing only, not occupancy. Do NOT clear
            // schoolDesk here and do NOT free the desk when he grows up.
            if (a.state === 'grow') { a.m = 1; a.state = 'idle'; a.schooled = true; a.toSchool = false; }
          });
          // CHECKPOINT 4 (Chris, Nov 17): the FIRST kid growing up opens
          // trade school — the trade tab appears (with the globe offered),
          // and the menu switches to it so he SEES it, like the school tab
          // on the first slide pass. No switch while he is placing an item.
          if (!tradeUnlocked) {
            tradeUnlocked = true;
            if (mode !== 'carrying') activeTab = 'trade';
            renderMenu();
          }
          var left = g.kids.some(function (a) { return a.m <= KID_SCALE && !a.schooled; });
          if (left) { g.stage = 'playground'; g.phase = 'wait'; }
          else g.phase = 'done'; // grown ants idle (no job rooms in checkpoint 3)
        }
      }
      // v39: per-kid capacity flow, every tick, any stage — a rider who has
      // ridden a full play stage (12s) gets off, and a waiting kid takes a
      // freed piece the moment it frees, even while a sibling is at school
      // (the gen may be in 'kidschool' stage). An ant moves on when there
      // is room for it in the next room. This is what makes the freed slide
      // get taken the moment its rider leaves for school, instead of waiting
      // for a NEW item to be built.
      stepKidFlow(g);
    }
    stepTrade(dt); // CHECKPOINT 4: training stalls end, miners dig, scouts come and go, soldiers patrol; idle grown ants take a free trade station
  }
  function stepKidFlow(g) {
    // v42 (Chris's occupancy rule): per-kid, every tick, any stage. A rider
    // stays ON his piece until goToSchool moves him to school — the 12s ride
    // ending does NOT get him off, and the piece is NOT freed on timer
    // expiry. The piece frees ONLY when its rider physically leaves it for
    // school (goToSchool) or the piece is erased/moved (releaseKidsFor). A
    // waiting kid takes a freed piece the moment its rider leaves, even
    // while a sibling is at school (the gen may be in 'kidschool' stage).
    // An ant moves on when there is room for it in the next room.
    tryAssignIdleKids(g);
    tryAssignSchool(g);
  }
  function hatchKids(p) {
    snd('eggCrack'); // v197: instant-hatch fallback, same crack
    // v1 stepBaskets/onBasketHatched: 2 kids per basket, spawned at the
    // basket, then they walk to nursery idle spots. The FIRST hatch unlocks
    // the playground (the park tab). If park pieces are already built, the
    // new kids go straight to the playground (v1 afterHatch/goNext).
    p.egg = null; // the basket empties (v1: both eggs hatched -> empty)
    // v152: nursery pays no money (Chris)
    genN++;
    // v30 fix 4: the gen remembers its BIRTH SPOT (the basket it hatched
    // from) — an idle kid stays near it, never queues on a busy park item.
    var g = { id: genN, stage: 'nursery', phase: 'idle', kids: [], until: 0, growEnd: 0, bx: p.cx, by: p.floorY };
    GENS.push(g);
    var bx = p.cx, by = p.floorY;
    for (var i = 0; i < 2; i++) newKid(g, bx + (i === 0 ? -6 : 6), by + 2);
    if (!parkUnlocked) openPark();
    if (parkPiecesBuilt()) {
      goToPlayground(g);
    } else {
      g.kids.forEach(function (a, i) {
        walkAnt(a, { x: bx + (i === 0 ? -16 : 16), y: by + 6 });
      });
    }
  }
  function releaseKidsFor(p) {
    // A park piece / desk was erased or picked up to move: free any kid
    // riding it or walking to it. Erasing the desk cancels the school stage
    // (the gen waits for the desk to be built again).
    for (var i = 0; i < ANTS.length; i++) {
      var a = ANTS[i];
      if (a.slot && a.slot.p.uid === p.uid) {
        // v135 (Chris, Dec 13): assigned item unavailable -> release and
        // re-pick randomly among available items for that stage. A rider
        // whose ride had not finished has not completed the park stage,
        // so rode resets and tryAssignIdleKids re-picks a park piece; a
        // finished rider moves on to a desk instead (tryAssignSchool).
        if (a.state === 'ride' && !rideDone(a)) a.rode = false;
        a.slot = null; a.cb = null; a.path = [];
        if (a.state === 'ride' || a.state === 'walk') { a.state = 'idle'; }
      }
    }
    if (p.id === 'desk') {
      // v43 (drawer rule): schoolDesk now persists after grow (the grown
      // ant stays at his desk), so erasing/moving a desk must clear it for
      // ANY ant at that desk — including a grown-up ant standing at it —
      // or the (rebuilt/moved) desk would stay wrongly occupied by an ant
      // who is no longer there. A grown ant just stays idle where he is
      // (nowhere to go in checkpoint 3); a kid is walked back by the gen
      // loop below.
      for (var m = 0; m < ANTS.length; m++) {
        if (ANTS[m].schoolDesk === p.uid) { ANTS[m].schoolDesk = null; ANTS[m].toSchool = false; }
      }
      for (var j = 0; j < GENS.length; j++) {
        var g = GENS[j];
        if (g.stage === 'kidschool' && (g.phase === 'move' || g.phase === 'stall')) {
          g.stage = 'playground'; g.phase = 'wait';
          g.kids.forEach(function (a) {
            a.toSchool = false; a.schoolDesk = null; a.cb = null; // no longer going to school (v135: no stale study callback; tryAssignSchool re-picks an available desk)
            if (a.state === 'walk') { a.path = []; a.state = 'idle'; }
            // a kid who was at the desk waits near where he was born
            if (a.rode && a.m <= KID_SCALE && !a.schooled) walkAnt(a, { x: g.bx + (g.kids.indexOf(a) - 0.5) * 14, y: g.by + 6 });
          });
        }
      }
    }
    // v39: a freed kid who never rode can take a FREED slot (a piece a rider just got off) — not only a newly built item.
    for (var k = 0; k < GENS.length; k++) tryAssignIdleKids(GENS[k]);
  }

  // ---- CHECKPOINT 4: skill training / trade school (Chris, Nov 17) ----
  // After a kid grows up at the desk he goes to trade school. Trade order:
  // MINER -> SCOUT -> SOLDIER — get at least to the soldier. The ants move
  // automatically (born -> park -> school -> trade school -> work); the
  // player builds the rooms and the ants move on their own. Bottlenecks
  // (more ants than items) are the fun. The DRAWER rule applies to every
  // trade item: while an ant is training at it, no other ant can use it;
  // it frees ONLY when he physically leaves it. A grown-up ant stays at
  // his desk until the next thing is built — when the globe is built he
  // leaves the desk for it (the desk frees for the next kid).
  var TRAIN_S = 8; // v1 CYCLE1.TRAIN_S — the training stall at every trade item
  // v93/v111 (Chris, Dec 6 + Dec 12): the time an ant spends at a step
  // ESCALATES per item instance, at a faster pace: first use is the quick
  // base time, then 30 s, 45 s, 1 min, 1.5 min, 2 min, 2.5 min, and
  // +30 s each step after that. The escalation is INDEPENDENT per item:
  // each trade item, each park piece and each school desk has its own
  // count, and a newly built item starts fresh at its base time.
  // The EGG does NOT escalate (Chris: "The egg should not change. We had
  // the eggs good") and the grow (1.2s) does not escalate either — it is a
  // 1.2s transition, not a step the ant "does".
  function escalatedDur(baseS, count) { return count === 0 ? baseS : count === 1 ? 30 : count === 2 ? 45 : 60 + (count - 3) * 30; }
  var TRAIN_COUNT = { miner: 0, scout: 0, soldier: 0, weeder: 0, accountant: 0, runner: 0 }; // trainings so far, per trade (v110: checkpoint 7 jobs)
  var RIDE_COUNT = {}; // rides so far, per park piece id (slide/swingset/spinningcircle/teetertotter)
  var STUDY_COUNT = { desk: 0 }; // school stages so far (one desk type; the kids study together)
  var MINER_SPEED = (40 * 69 * 0.175 / 26.1) / 3; // v1's live scoutSpeed (SCOUT_WALK) / 3 = ~6.17 world/s — slow, 3x slower than a scout
  // v46 (Chris, Nov 17): the miner discovers a hexagon GRADUALLY — the fog
  // clears progressively as he digs/walks through it, never all at once.
  // v128 (Chris, Dec 12): miners work as a TEAM (see the miner section).
  // The old solo duration was 2352 s (39.2 min, 10x a scout tile); Chris's
  // team rule replaces it: 45 min solo, minus 5 min per extra miner on the
  // team, down to 5 min for a full team of nine. Digging stays slow by
  // design; rushing miners is how a skilled player clears a large area.
  var TEAM_MAX = 9; // v128 (Chris, Dec 12): a miner team and a scout team each hold at most nine; the tenth starts a new team
  var MINE_DISCOVER_S = 2700; // v128: solo team dig time per hexagon — 45 minutes (was 2352 s before Chris's team rule)
  var MINE_TEAM_STEP_S = 300; // v128: each extra miner on the team takes 5 minutes off the dig
  function minerTeamDur(size) { // v128: 1->45, 2->40, 3->35, 4->30, 5->25, 6->20, 7->15, 8->10, 9->5 minutes
    size = Math.max(1, Math.min(TEAM_MAX, size || 1));
    return MINE_DISCOVER_S - MINE_TEAM_STEP_S * (size - 1);
  }
  var FIRST_MINE_S = 120; // v48 (Chris, Nov 18): the FIRST hexagon takes only 2 minutes. v128: the same fast clear applies whenever a new miner joins a team (that team's current hexagon) and to a new team's first hexagon.
  var minedCount = 0; // v48: how many hexagons the miner has fully cleared (0 = the next dig is the first one, 120 s)
  // v49 (Chris, Nov 18): the miner WALKS through the hexagon, carving a
  // path like the scout — the fog clears WHERE HE GOES (v1's nearestFog +
  // clearFogIn, ported from a surface tile to a hexagon). MINE_CLEAR_R is
  // the rock-fog clear radius around him as he walks (world units, like
  // v1's SCOUT_R ~55 — smaller, because a hexagon is 13.5x smaller than a
  // tile). MINE_PATH_PER_HEX is the expected path length (world units) he
  // walks to clear one hexagon — measured by simulation (greedy nearest-fog
  // walk, clear radius 20: 528-637 world depending on entry edge, mean ~580).
  // His dig speed is PATH/duration, so a hexagon takes ~its duration
  // (120 s first/fast-join, team duration after). MINE_FOG_CLEAR is v1's FOG_CLEAR (a
  // fog-mask cell counts as fogged while above it).
  var MINE_CLEAR_R = 20;
  var MINE_FOG_CLEAR = 24;
  var MINE_PATH_PER_HEX = 580;
  // v51: the 20 s wander-and-return timer (SCOUT_OUT_S, returnScout,
  // scoutNextOut) is GONE — it was invented in v49/v50; v1 has no such
  // timer. The scout below is the v1 tile machine (see the scout section).
  // v92 (Chris, Dec 5): the soldier patrols the FULL square tile the ant
  // mound sits on (the home surface tile) — not the tight v1 arc at the
  // hole. GUARD_TILE_MARGIN is how far inside the tile edge his route
  // runs, so he stays visibly inside the tile. (The v1 cp4 arc —
  // GUARD_ARC 165..15, RX 30, RY 16 — is gone; it kept him in a 60x32
  // patch at the hole while the tile is 311.67 x 526.53.)
  var GUARD_TILE_MARGIN = 20; // world units inside the tile edge
  var GUARD_SPEED = 40 * 69 * 0.175 / 26.1; // v1 cp4 GUARD.SPEED = v1's scoutSpeed (~18.5 world/s)
  var GUARD_GONE_S = 0.6, GUARD_FADE_S = 0.4; // v1 cp4 GUARD.GONE_S / FADE_S (emerge pause + fade-in)
  var GUARD_STEP_R = 8; // v1 cp4 GUARD.STEP_R (each extra soldier patrols one ring further out)
  var LOOP_S = 0.45296 * KW; // v1 SC (130/287): the training loops are drawn at this scale for a grown ant, as in v1
  var TRADE_ORDER = ['miner', 'weeder', 'accountant', 'runner', 'scout', 'soldier']; // v110: all six S.W.A.R.M.S. trades; least-crowded preference still decides
  // ---- the training loops (v1, copied unchanged — never rewritten) ----
  // ksGlobe / ksChalk / ksMap: port-b.js NP5 loops (anchor = the scene's
  // floor contact). Gym: cp3's loops (treadmill 16f @ 16 fps, curls and
  // bench 24f @ 8 fps), with their empty_equipment.png as the static item.
  function loadLoopFrames(loop) {
    var frames = [];
    for (var f = 0; f < loop.n; f++) {
      var im = new Image();
      im.src = loop.dir + String(f).padStart(2, '0') + '.png?v=49';
      frames.push(im);
    }
    loop.frames = frames;
    return loop;
  }
  var KS_GLOBE = loadLoopFrames({ dir: 'assets/portb/np5loops/globe/chris_ant_globe_', n: 32, fps: 8, ax: 318, ay: 334 });
  // v49 (Chris, Nov 18): the chalk and map training loops are the NEW
  // no-step composites (assets/items/ks-chalk-nostep, ks-map-nostep) — the
  // ant from v1's loops, composited onto the new square-chalkboard /
  // world-map easel, standing on the GROUND. v1's chalk loop had the ant on
  // a step (kept in assets/portb/np5loops/chalk, untouched); the map loop
  // was already step-free but had no map visible. Same frame counts, sizes
  // and anchors, so the training (8 s, desk-swap) is unchanged.
  // v51 fix 3 (Chris, Nov 19): the chalk/map training loops are drawn at
  // their OWN scale, not LOOP_S — the easel in the loop must match the
  // static easel item on the floor. Measured: the static easel image is
  // 244x420, ink 205 px wide, drawn at w=15 -> easel ink 12.60 world wide.
  // At LOOP_S (0.07837) the loop easels were 258 px (chalk) / 256 px (map)
  // of ink -> 20.2 / 20.1 world wide, ~1.6x the static easel — that is why
  // the training easel read "much larger" in his screenshot. The loop
  // scale is static-ink-width / loop-ink-width: 12.60/258 = 0.0488 (chalk),
  // 12.60/256 = 0.0492 (map). Same desk-swap idea as KSDESK_W (v40 fix 3):
  // the loop is sized by what it has to match, not by the generic loop
  // scale. TRADE-OFF, stated plainly: the loop easels are WIDE boards on
  // short legs while the static easel is NARROW and TALL, so no one uniform
  // scale matches both dimensions — width-matched, the loop easel stands
  // shorter than the static one (chalk frame 21.0 tall vs static 25.8),
  // and the ant in the loop shrinks with it (~15.8 world vs a grown ant's
  // 23.5). The globe/microscope loops are untouched (not part of this fix).
  // v112 (Chris, Dec 12): the placed easel pictures are now cut from these
  // very loop frames (ant removed, canvas cropped to the anchor row:
  // easel-chalkboard-v112.png 300x413, easel-map-v112.png 300x343) and the
  // item widths are exactly frame-width x loop scale (14.64 / 14.76), so
  // the placed easel and the training animation are the SAME rendered size
  // at the same spot — no picture change when the animation begins.
  var KS_CHALK_S = 0.0488, KS_MAP_S = 0.0492;
  var KS_CHALK = loadLoopFrames({ dir: 'assets/items/ks-chalk-nostep/chris_ant_chalkboard_', n: 32, fps: 8, ax: 150, ay: 413, s: KS_CHALK_S });
  var KS_MAP = loadLoopFrames({ dir: 'assets/items/ks-map-nostep/chris_ant_point_map_', n: 24, fps: 8, ax: 150, ay: 343, s: KS_MAP_S });
  var KS_RAKE = loadLoopFrames({ dir: 'assets/garden/rake/chris_ant_garden_plow_hoe_v2_', n: 16, fps: 8, ax: 92, ay: 202, s: 0.115 }); // v110: existing garden plow/hoe loop, reused for the working weeder
  // v156 (Chris, Dec 20): approved photo examples as frame strips — plant
  // hands sprinkling seeds, watering jug HELD in both hands dipping,
  // collect hands up with food leaves. 400x540 frames, anchor (200,525),
  // scale gives ~22-world ant like the rake loop.
  // v204 (Chris, Dec 26): Garden + Clinic ants rebuilt from his approved
  // fresh ant (original colour, rake-ant height 20.8 world, arms alternate).
  // Generated-ant v156/v160 sets no longer referenced anywhere.
  var KS_GARDEN_PLANT = loadLoopFrames({ dir: 'assets/garden/plant-v204/chris_ant_garden_plant_v204_', n: 12, fps: 8, ax: 209, ay: 600, s: 0.0723 });
  var KS_GARDEN_WATER = loadLoopFrames({ dir: 'assets/garden/water-v204/chris_ant_garden_water_v204_', n: 12, fps: 8, ax: 209, ay: 600, s: 0.0723 }); // watering can kept
  var KS_GARDEN_COLLECT = loadLoopFrames({ dir: 'assets/garden/collect-v204/chris_ant_garden_collect_v204_', n: 12, fps: 8, ax: 209, ay: 600, s: 0.0723 });
  var KS_CLINIC_HANDS = loadLoopFrames({ dir: 'assets/clinic/hands-v204/chris_ant_clinic_hands_v204_', n: 12, fps: 8, ax: 209, ay: 600, s: 0.0723 }); // hands up/down typing/microscope/bed-check/tend, NO rocks
  var KS_GYM = {
    treadmill: loadLoopFrames({ dir: 'assets/gym/treadmill_run/chris_ant_treadmill_run_', n: 16, fps: 16, ax: 220, ay: 394 }),
    curls: loadLoopFrames({ dir: 'assets/gym/dumbbell_curls/chris_ant_dumbbell_curls_', n: 24, fps: 8, ax: 150, ay: 334 }),
    bench: loadLoopFrames({ dir: 'assets/gym/bench_press/chris_ant_bench_press_', n: 24, fps: 8, ax: 235, ay: 330 }) // v142 bench animation back in gym
  };
  // v112 (Chris, Dec 12): the microscope is REMOVED entirely (it served no
  // purpose) — item, training visual and menu card all gone.
  function trainLoopFor(itemId) {
    if (itemId === 'globe') return KS_GLOBE;
    if (itemId === 'easelchalk') return KS_CHALK;
    if (itemId === 'easelmap') return KS_MAP;
    if (itemId === 'dumbbell') return KS_GYM.curls;
    if (itemId === 'treadmill') return KS_GYM.treadmill;
    if (itemId === 'benchpress') return KS_GYM.bench;
    return null;
  }
  function drawTrainLoop(loop, d, t0, flip) { // v160: optional flip so clinic hands face the computer/microscope/bed/basket
    var idx = Math.floor((QT - t0) * loop.fps) % loop.n;
    if (idx < 0) idx += loop.n;
    var im = loop.frames[idx];
    if (!im || !im.complete || !im.naturalWidth) return false;
    var s = loop.s || LOOP_S, w = im.naturalWidth * s, h = im.naturalHeight * s; // v51 fix 3: chalk/map loops carry their own scale (loop.s) so the easel matches the static item; every other loop uses LOOP_S
    if (flip) { ctx.save(); ctx.translate(d.cx, 0); ctx.scale(-1, 1); ctx.drawImage(im, -loop.ax * s, d.floorY - loop.ay * s, w, h); ctx.restore(); }
    else ctx.drawImage(im, d.cx - loop.ax * s, d.floorY - loop.ay * s, w, h);
    return true;
  }
  function drawTrainAnt(a) {
    // v1 desk-swap pattern: while he trains, the static item is hidden and
    // the loop (ant + equipment together) plays at the item's spot instead.
    var tr = a.train;
    if (!tr) return;
    var p = placedByUid(tr.uid);
    if (!p) return;
    if (tr.itemId === 'chinup') { var bob = Math.sin((QT - tr.t0) * 4) * 6; drawKidSprite('idle_' + pad2n(IDLE_PLAY[Math.floor((QT + a.ph) * IDLE_FPS) % IDLE_PLAY.length]) + '.png', p.cx, p.floorY - 30 + bob, false, a.m); return; } // v142 front ant up/down at bar
    if (tr.itemId === 'bonsai') { drawBonsaiPrune(a, p); return; } // v110: the bonsai stays visible; the ant prunes it
    var loop = trainLoopFor(tr.itemId);
    if (loop) {
      if (!drawTrainLoop(loop, p, tr.t0)) drawKidSprite('idle_' + pad2n(IDLE_PLAY[Math.floor((QT + a.ph) * IDLE_FPS) % IDLE_PLAY.length]) + '.png', a.x, a.y, false, a.m);
    }
  }
  function tradeItemTraining(uid) {
    // a trade item with an ant TRAINING at it (the loop is drawn instead of
    // the static item). Walking there does not hide it yet — only training does.
    for (var i = 0; i < ANTS.length; i++) {
      var a = ANTS[i];
      if (a.state === 'train' && a.train && a.train.uid === uid) return true;
    }
    return false;
  }
  function drawTradeTrainTimer(now) {
    // v1 cp3: a timer tag over a training ant while his room timer runs.
    // The 8s training countdown above the trade item, in v1's drawTag style
    // (zero-padded mmss, white 11px bold, dark outline) — same as the desk timer.
    for (var i = 0; i < ANTS.length; i++) {
      var a = ANTS[i];
      if (a.state !== 'train' || !a.train) continue;
      var p = placedByUid(a.train.uid);
      if (!p) continue;
      var it = itemById(a.train.itemId);
      var h = it ? itemH(it) : p.w * 0.8;
      drawTag(p.cx, p.floorY - h - 8, brainMmss(a.train.until - QT), 1, 0);
    }
  }
  // v90 (Chris, Dec 4): drawMinerDigTimer REMOVED — the digging miner has no timer above him any more. Once the ants have jobs there is no reason for the player to click on them, so no timer. The miner still digs and clears fog exactly as before (startMining / stepTrade / finishDig untouched); only the drawTag above him is gone. (v47 added it at Chris's Nov 18 ask; he changed his mind Dec 4 after the full-game playtest.)
  // ---- the trade assignment (drawer rule, capacity rule) ----
  // A grown-up ant (schooled, adult size, no job yet) takes the earliest
  // A trade is open for the next graduate when it has a BUILT, FREE
  // station — a station is a trade item no ant is training at or walking
  // to (the drawer rule, per item). v99 (Chris, Dec 6): a free station
  // trains the next graduate even if that trade already has workers —
  // stations train ants CONTINUOUSLY, one after another. If nothing is
  // free he waits where he is (at the desk).
  function tradeStations(trade) {
    var out = [];
    for (var i = 0; i < placed.length; i++) {
      var p = placed[i], it = itemById(p.id);
      if (it && (p.slotTrade || it.trade) === trade && !p.building) out.push(p); // v142 gym treadmill = soldier station
    }
    return out;
  }
  function tradeItemBusy(uid) {
    for (var i = 0; i < ANTS.length; i++) {
      var a = ANTS[i];
      if (a.tradeItem === uid && a.state !== 'gone') return true;
    }
    return false;
  }
  function tradeFreeStation(trade) {
    var sts = tradeStations(trade);
    for (var i = 0; i < sts.length; i++) if (!tradeItemBusy(sts[i].uid)) return sts[i];
    return null;
  }
  // v92 (Chris, Dec 5): a soldier who has gone upstairs to guard STILL
  // counts as a soldier — guarding upstairs IS his job, he never comes
  // back. The old 'gone' exclusion made the soldier trade look empty
  // (0 workers) the moment the first soldier went upstairs, so every new
  // graduate was funnelled into soldier again (two soldiers in a row
  // while miner/scout sat full). v99 (Chris, Dec 6): the count is ONLY
  // used to prefer the least-crowded trade — it is NEVER a cap on how
  // many workers a trade may have. A free station trains the next
  // graduate even if that trade already has workers.
  // v47 (Chris, Nov 18): how many ants already work a trade. v99: a
  // second worker does NOT need a second station — he trains at the same
  // station once it frees up. Two stations are only needed to train two
  // workers AT THE SAME TIME.
  function tradeWorkerCount(trade) {
    var n = 0;
    for (var i = 0; i < ANTS.length; i++) { var a = ANTS[i]; if (a.job === trade) n++; }
    return n;
  }
  function goToTrade(a, p, trade) {
    // Leaving the desk frees it: the drawer rule — he physically leaves the
    // desk for the next thing (the trade item), so the next kid can use it.
    a.schoolDesk = null; a.toSchool = false;
    a.job = trade; a.tradeItem = p.uid;
    walkAnt(a, { x: p.cx, y: p.floorY }, function () { startTrain(a, p, trade); });
  }
  // v92 (Chris, Dec 5): a graduating ant picks its job AT RANDOM among
  // the trades that have a free station, preferring the LEAST-crowded
  // trades first — so the jobs spread evenly and no sector gets
  // overcrowded (two soldiers in a row). v99 (Chris, Dec 6): a trade
  // item trains ants CONTINUOUSLY — a free station trains the next
  // graduate even if that trade already has workers. The worker count
  // is ONLY a preference (least-crowded first), NEVER a cap: the v47
  // "one station = one worker" cap is REMOVED. The only constraint is
  // the drawer rule — one ant per station AT A TIME. To train faster
  // (in parallel) the player builds more stations; that is the
  // bottleneck, not a cap on total workers. If no trade has a free
  // station, the ant waits.
  // In the standard cp4 progression (globe, then easel, then dumbbell,
  // one at a time) only one trade has a free station at each step, so
  // the pick is deterministic there — the randomness only matters when
  // several trades have free stations at once.
  function pickTrade() {
    var open = [];
    for (var t = 0; t < TRADE_ORDER.length; t++) {
      var trade = TRADE_ORDER[t];
      if (!tradeFreeStation(trade)) continue;
      open.push(trade);
    }
    if (!open.length) return null;
    var min = Infinity;
    for (var j = 0; j < open.length; j++) min = Math.min(min, tradeWorkerCount(open[j]));
    var tied = open.filter(function (tr) { return tradeWorkerCount(tr) === min; });
    return tied[Math.floor(Math.random() * tied.length)];
  }
  // v97 (Chris, Dec 6): a newly-built trade item gets its FIRST use
  // directly — the next graduate goes straight to it (first-use showcase,
  // the same pattern as the park and the school). A never-used item is one
  // whose placed instance has uses===0 (uses is per instance, v97). If
  // several new items are free, the most recently built one (highest uid)
  // gets showcased first. (The v92 random pick does NOT guarantee this —
  // a new station of an already-crowded trade is not the least-crowded,
  // so pickTrade alone can leave the new item waiting.) v99 (Chris,
  // Dec 6): the showcase applies even if the trade already has workers —
  // the new item is free and gets its first use directly, no worker cap.
  function newTradeStation() {
    var best = null;
    for (var i = 0; i < placed.length; i++) {
      var p = placed[i], it = itemById(p.id);
      if (!it || !(p.slotTrade || it.trade) || p.building) continue;
      if (p.uses > 0) continue; // already used — not new
      if (tradeItemBusy(p.uid)) continue;
      if (!best || p.uid > best.uid) best = p; // most recently built new station
    }
    return best;
  }
  function tryAssignTrade(a) {
    if (!a || a.job || a.state !== 'idle' || a.m <= KID_SCALE || !a.schooled || a.moveHold) return false;
    var _opts = openRoomJobs().length + TRADE_ORDER.filter(function (t) { return !!tradeFreeStation(t); }).length; // v142 random career among free trades + built-room jobs with a slot
    if (_opts && Math.random() < openRoomJobs().length / _opts && tryAssignRoomJob(a)) return true;
    if (!pickTrade() && tryAssignRoomJob(a)) return true;
    var ns = newTradeStation(); // v97: a brand-new trade item gets its first use directly
    if (ns) {
      var ntrade = ns.slotTrade || itemById(ns.id).trade;
      goToTrade(a, ns, ntrade);
      return true;
    }
    var trade = pickTrade();
    if (!trade) return false;
    var st = tradeFreeStation(trade);
    if (!st) return false;
    goToTrade(a, st, trade);
    return true;
  }
  function tryAssignTrades() {
    for (var i = 0; i < ANTS.length; i++) tryAssignTrade(ANTS[i]);
  }
  function startTrain(a, p, trade) {
    a.state = 'train'; a.arrT = QT;
    // v93 (Chris, Dec 6): the training time ESCALATES — the 1st training
    // is the base 8s demo, the 2nd is 1 min, the 3rd 2 min, the 4th 3 min,
    // the 5th 4 min, +1 min each time (v100). v97 (Chris, Dec 6): the count
    // is per ITEM INSTANCE — a newly-built trade item starts FRESH at the
    // base 8 s, it does NOT inherit the first item's counter. (TRAIN_COUNT
    // stays as the per-trade TOTAL for the test handle.) The timer above
    // the item reads a.train.until, so it shows the escalated time.
    var tc = p.uses || 0;
    a.train = { uid: p.uid, itemId: p.id, trade: trade, t0: QT, until: QT + escalatedDur(TRAIN_S, tc) };
    p.uses = tc + 1;
    TRAIN_COUNT[trade] = (TRAIN_COUNT[trade] || 0) + 1;
  }
  function finishTrain(a) {
    var tr = a.train;
    a.train = null; a.tradeItem = null; // the drawer frees: he physically leaves the item
    a.state = 'idle'; a.arrT = QT;
    // v55 redesign (Chris, Nov 21): NO skill points — the brain menu is a
    // queen-only colony overview now, and the S.W.A.R.M.S. card numbers are
    // live counts of ants on each task, not spendable points. Nothing here
    // grants points any more.
    if (!tr) return;
    if (tr.trade === 'miner' || tr.trade === 'scout') { TRAINED[tr.trade] = true; renderMenu(); } // v112: fully trained — the other training items may unlock now
    if (tr.trade === 'miner') startMining(a);
    else if (tr.trade === 'scout') startScouting(a);
    else if (tr.trade === 'soldier') startGuarding(a);
    else if (tr.trade === 'weeder') startWeeding(a); // v110: bonsai graduate
    else if (tr.trade === 'accountant') startAccountant(a); // v110: chalkboard graduate
    else if (tr.trade === 'runner') startSupply(a); // v110: treadmill graduate runs the supply chain
  }
  // ---- the miner's job (Chris, Nov 17; TEAMS v128, Dec 12) ----
  // After training he joins the miner TEAM (see MINER TEAMS below). The
  // team mines the brown rock fog ONE frontier hexagon at a time, SLOW —
  // a hexagon touching the exposed area, picked at random — walks to its
  // EDGE, digs together (120 s first/fast-join; then 45 min solo minus
  // 5 min per extra miner), and the hexagon is discovered progressively
  // until it joins the exposed area (BASE_FOG.clearHex) and the team
  // moves together to the next one. No frontier left (all 23 cleared) =
  // the team idles.
  // v45 (Chris): he digs from the EDGE, never the centre. He stops the
  // moment he TOUCHES the edge — the point where the straight line from the
  // hexagon's centre to where he is coming from crosses the boundary — and
  // the digging animation begins there. (The old code walked him to the
  // hexagon's centre.)
  // v46 (Chris): the discovery is SLOW — the digging animation + rocks
  // flying play the WHOLE time, and the fog is revealed gradually, not all
  // at once. v48: the FIRST hexagon takes only 120 s (FIRST_MINE_S).
  // v128: solo is now 45 min (MINE_DISCOVER_S = 2700; was 2352 s), minus
  // 5 min per extra miner on the team.
  // v49 (Chris, Nov 18): he WALKS through the hexagon, carving a path like
  // the scout — he targets the nearest fogged spot inside the hexagon,
  // walks to it, and the rock fog clears in a radius around him as he moves
  // (v1's nearestFog + clearFogIn, ported from a surface tile to a hexagon).
  // The fog clears WHERE HE GOES, so the cleared area is a path he carves
  // — not a circle growing from a fixed point (v46-v48). His walk speed is
  // set at dig start (PATH/duration) so the hexagon takes ~its duration.
  function hexEdgePoint(cx, cy, w, fromX, fromY) {
    // Point on the hexagon's boundary closest to (fromX, fromY): the
    // intersection of the ray from the centre toward (fromX, fromY) with
    // the hexagon's edge. The six edge normals are the same ones hexDist
    // uses (30, 90, 150, 210, 270, 330 deg); the ray exits through the
    // edge whose normal has the largest dot product with the ray, at
    // distance apothem / cos(angle-to-that-normal) from the centre.
    var dx = fromX - cx, dy = fromY - cy;
    var L = Math.sqrt(dx * dx + dy * dy);
    if (L < 1e-6) return { x: cx + w / 2, y: cy }; // degenerate: standing on the centre already
    var ux = dx / L, uy = dy / L;
    var a = w * Math.sqrt(3) / 4; // apothem (see hexDist)
    var s3 = Math.sqrt(3) / 2;
    var ns = [[s3, 0.5], [0, 1], [-s3, 0.5], [-s3, -0.5], [0, -1], [s3, -0.5]];
    var m = -Infinity, i, d;
    for (i = 0; i < 6; i++) { d = ux * ns[i][0] + uy * ns[i][1]; if (d > m) m = d; }
    var t = a / m; // distance from the centre to the boundary along the ray
    return { x: cx + ux * t, y: cy + uy * t };
  }
  // v49: the fog inside one hexagon, counted and targeted (v1's nearestFog
  // + FOG_CLEAR, ported from a surface tile to a hexagon). A fog-mask cell
  // counts as fogged while it is WELL INSIDE the hexagon (past the soft
  // feather at the edge — the feather is cosmetic, not fog to clear) and its
  // mask value is above MINE_FOG_CLEAR. The mask is only ever lowered, so
  // these counts only ever fall.
  function countFogInHex(cell) {
    var R = HEXW / 2 + FOG_FEATHER, f2 = FOG_FEATHER / 2;
    var i0 = Math.max(0, Math.floor((cell.x - R) / FOG_FC)), i1 = Math.min(FOG_FW - 1, Math.ceil((cell.x + R) / FOG_FC));
    var j0 = Math.max(0, Math.floor((cell.y - R) / FOG_FC)), j1 = Math.min(FOG_FH - 1, Math.ceil((cell.y + R) / FOG_FC));
    var n = 0, i, j, k, px, py;
    for (j = j0; j <= j1; j++) {
      for (i = i0; i <= i1; i++) {
        px = i * FOG_FC + FOG_FC / 2; py = j * FOG_FC + FOG_FC / 2;
        if (hexDist(px, py, cell.x, cell.y, HEXW) >= -f2) continue;
        k = j * FOG_FW + i;
        if (fogMask[k] > MINE_FOG_CLEAR) n++;
      }
    }
    return n;
  }
  function nearestFogHex(cell, x, y, team, slot) {
    // The nearest still-fogged fog-mask cell centre inside hexagon cell
    // (v1's nearestFog). Returns null when the hexagon's interior is fully
    // revealed. v125: fog cells inside an item's body clearance are not
    // dig targets (an item may overlap into the hexagon being dug; he digs
    // around it and his clear radius lifts the fog behind it). v128: with
    // a team+slot, only fog in that miner's sector band counts, so the
    // team spreads across the hexagon instead of stacking on one spot.
    var obs125 = antObstacles(1);
    var R = HEXW / 2 + FOG_FEATHER, f2 = FOG_FEATHER / 2;
    var i0 = Math.max(0, Math.floor((cell.x - R) / FOG_FC)), i1 = Math.min(FOG_FW - 1, Math.ceil((cell.x + R) / FOG_FC));
    var j0 = Math.max(0, Math.floor((cell.y - R) / FOG_FC)), j1 = Math.min(FOG_FH - 1, Math.ceil((cell.y + R) / FOG_FC));
    var best = null, bd = Infinity, i, j, k, px, py, dd;
    for (j = j0; j <= j1; j++) {
      for (i = i0; i <= i1; i++) {
        px = i * FOG_FC + FOG_FC / 2; py = j * FOG_FC + FOG_FC / 2;
        if (hexDist(px, py, cell.x, cell.y, HEXW) >= -f2) continue;
        k = j * FOG_FW + i;
        if (fogMask[k] <= MINE_FOG_CLEAR) continue;
        var inObs125 = false;
        for (var oi125 = 0; oi125 < obs125.length; oi125++) if (pointInBox(px, py, obs125[oi125])) { inObs125 = true; break; }
        if (inObs125) continue;
        if (team && !minerSectorContains(team, slot, px, py)) continue; // v128: his own sector band
        dd = (px - x) * (px - x) + (py - y) * (py - y);
        if (dd < bd) { bd = dd; best = { x: px, y: py }; }
      }
    }
    return best;
  }
  // ---- v128 (Chris, Dec 12): MINER TEAMS ----
  // Miners work as a team. A newly trained miner JOINS the existing team —
  // he walks to them and digs with them; he never picks his own hexagon.
  // The team digs ONE frontier hexagon together, clears it, then moves
  // together to the next. Members spread in sector bands across the
  // digging edge so they do not stack into one sprite. First-time fast
  // clear (FIRST_MINE_S = 120 s): the very first hexagon, a new team's
  // first hexagon, and — whenever a new miner joins a team — that team's
  // CURRENT hexagon (remaining dig becomes the fast duration, applied
  // when the joiner visibly arrives). After that, team dig time is
  // 45 min solo minus 5 min per extra miner (minerTeamDur: 45/40/35/30/
  // 25/20/15/10/5). Team cap TEAM_MAX = 9; the 10th miner starts a new
  // team on another hexagon and later miners fill the newest team first.
  // Teams never dig the same hexagon. No timer over miners. All 23
  // hexagons cleared = the team idles.
  var MINER_TEAMS = [], minerTeamSeq = 0;
  function minerTeamPrune() {
    MINER_TEAMS = MINER_TEAMS.filter(function (t) {
      t.members = t.members.filter(function (a) { return a.job === 'miner' && a.mine && a.mine.team === t; });
      return t.members.length > 0;
    });
  }
  function minerTeamSync(team) {
    team.members.forEach(function (a, i) {
      if (!a.mine) a.mine = {};
      a.mine.team = team; a.mine.teamId = team.id; a.mine.slot = i; a.mine.teamSize = team.members.length;
      a.mine.cell = team.cell;
      if (team.phase === 'dig') {
        a.mine.dur = team.dur; a.mine.digT0 = team.digT0; a.mine.digEndsAt = team.digEndsAt;
        a.mine.fogTotal = team.fogTotal; a.mine.fogLeft = team.fogLeft; a.mine.lastSync = team.lastSync;
        if (a.mine.phase === 'dig') a.mine.spd = MINE_PATH_PER_HEX / (team.dur * team.members.length);
      }
    });
  }
  function minerSlotCentre(team, slot) {
    var n = team.members.length, half = 52;
    return n <= 1 ? 0 : -half + (slot + 0.5) * (2 * half / n);
  }
  function minerSectorContains(team, slot, x, y) {
    var n = team.members.length;
    if (n <= 1 || !team.cell) return true;
    var half = 52, w = 2 * half / n, v = (x - team.cell.x) * team.vx + (y - team.cell.y) * team.vy;
    var lo = -half + slot * w - 6, hi = -half + (slot + 1) * w + 6; // small overlap so no fog strip is orphaned between bands
    return v >= lo && v <= hi;
  }
  function minerEdgePoint(team, slot) {
    var c = minerSlotCentre(team, slot);
    var fx = team.cell.x - team.ux * 90 + team.vx * c, fy = team.cell.y - team.uy * 90 + team.vy * c;
    return hexEdgePoint(team.cell.x, team.cell.y, HEXW, fx, fy);
  }
  function pickMinerTeamCell(team) {
    var busy = {};
    MINER_TEAMS.forEach(function (t) { if (t !== team && t.cell) busy[t.cell.k] = true; });
    var f = frontierCells().filter(function (c) { return !busy[c.k]; });
    return f.length ? f[Math.floor(Math.random() * f.length)] : null;
  }
  function startMinerTeamDig(team) {
    if (team.phase === 'dig' || !team.cell) return;
    team.phase = 'dig';
    team.dur = (team.fastFirst || minedCount === 0) ? FIRST_MINE_S : minerTeamDur(team.members.length);
    team.fastFirst = false;
    team.digT0 = QT; team.digEndsAt = QT + team.dur;
    team.fogTotal = countFogInHex(team.cell); team.fogLeft = team.fogTotal; team.lastSync = QT;
    minerTeamSync(team);
  }
  function minerTeamFastJoin(team) { // a joiner just arrived: the current hexagon clears fast (first-time rule again)
    if (team.phase === 'walk') { team.fastFirst = true; return; }
    if (team.phase !== 'dig') return;
    if (team.digEndsAt - QT > FIRST_MINE_S) {
      team.dur = FIRST_MINE_S; team.digT0 = QT; team.digEndsAt = QT + FIRST_MINE_S; team.fastJoin = true;
    }
    minerTeamSync(team);
  }
  function walkMinerToTeam(a, team, joining) {
    if (!team.cell) { a.state = 'idle'; if (a.mine) a.mine.phase = 'idle'; return; }
    var gen = team.gen, slot = team.members.indexOf(a);
    var edge = minerEdgePoint(team, slot < 0 ? 0 : slot);
    a.mine.phase = 'walk'; a.mine.edge = edge; a.mine.target = null; a.mine.path = null;
    a.spd = MINER_SPEED;
    walkAnt(a, edge, function () {
      if (a.job !== 'miner' || !a.mine || a.mine.team !== team) return;
      if (team.gen !== gen) { walkMinerToTeam(a, team, joining); return; } // team moved to the next hexagon while he walked — follow them
      a.spd = null;
      if (!team.cell) { a.state = 'idle'; a.mine.phase = 'idle'; return; }
      a.state = 'dig'; a.mine.phase = 'dig'; a.mine.target = null; a.mine.path = null;
      if (team.phase === 'walk') { if (joining) team.fastFirst = true; startMinerTeamDig(team); }
      else if (team.phase === 'dig' && joining) minerTeamFastJoin(team);
      minerTeamSync(team);
    });
  }
  function advanceMinerTeam(team, fast) {
    var cell = pickMinerTeamCell(team);
    team.gen++;
    if (!cell) { // all 23 hexagons cleared (or every frontier hexagon is another team's) — idle sensibly
      team.cell = null; team.phase = 'idle'; team.dur = null;
      team.members.forEach(function (a) { a.state = 'idle'; a.spd = null; if (a.mine) { a.mine.phase = 'idle'; a.mine.target = null; a.mine.path = null; } });
      minerTeamSync(team);
      return false;
    }
    team.cell = cell; team.phase = 'walk'; team.dur = null; team.digT0 = null; team.digEndsAt = null;
    team.fastFirst = !!fast; team.fastJoin = false; team.fogTotal = 0; team.fogLeft = 0;
    var cx = 0, cy = 0;
    team.members.forEach(function (a) { cx += a.x; cy += a.y; });
    cx /= team.members.length; cy /= team.members.length;
    var dx = cell.x - cx, dy = cell.y - cy, L = Math.hypot(dx, dy);
    if (L < 1e-6) { dx = 0; dy = -1; L = 1; }
    team.ux = dx / L; team.uy = dy / L; team.vx = -team.uy; team.vy = team.ux;
    minerTeamSync(team);
    team.members.slice().forEach(function (a) { walkMinerToTeam(a, team, false); });
    return true;
  }
  function finishMinerTeamDig(team) {
    if (team.phase !== 'dig' || !team.cell) return;
    var cell = team.cell;
    clearedCells[cell.k] = true;
    minedCount++;
    if (window.BASE_FOG) BASE_FOG.clearHex(cell.x, cell.y, HEXW);
    team.cell = null;
    advanceMinerTeam(team, false); // the whole team moves together to the next hexagon (or idles)
  }
  function startMining(a) {
    minerTeamPrune();
    if (a.mine && a.mine.team && a.mine.team.members.indexOf(a) >= 0) {
      if (a.mine.team.phase === 'idle') advanceMinerTeam(a.mine.team, true);
      return;
    }
    var team = null;
    for (var i = 0; i < MINER_TEAMS.length; i++) if (MINER_TEAMS[i].members.length < TEAM_MAX) { team = MINER_TEAMS[i]; break; }
    var isNew = !team;
    if (isNew) {
      team = { id: ++minerTeamSeq, members: [], cell: null, phase: 'idle', gen: 0, ux: 0, uy: -1, vx: 1, vy: 0, dur: null, digT0: null, digEndsAt: null, fogTotal: 0, fogLeft: 0, lastSync: QT, fastFirst: true, fastJoin: false };
      MINER_TEAMS.push(team);
    }
    team.members.push(a);
    a.mine = { team: team, teamId: team.id, slot: team.members.length - 1, teamSize: team.members.length, cell: team.cell, phase: 'walk', edge: null, target: null, path: null };
    minerTeamSync(team);
    if (isNew || !team.cell) { advanceMinerTeam(team, true); return; } // new team (first hexagon fast) or idle team restarting
    // Joining a working team: sectors re-split, he walks to the team, and
    // his arrival makes the current hexagon clear fast.
    team.members.forEach(function (m) { if (m !== a && m.mine) { m.mine.target = null; m.mine.path = null; } });
    walkMinerToTeam(a, team, true);
  }
  function finishDig(a) {
    if (a.mine && a.mine.team) { finishMinerTeamDig(a.mine.team); return; }
    if (!a.mine || !a.mine.cell) return;
    var cell = a.mine.cell; // legacy preset without a team (harness scaffolding)
    clearedCells[cell.k] = true;
    minedCount++;
    if (window.BASE_FOG) BASE_FOG.clearHex(cell.x, cell.y, HEXW);
    a.mine = null; a.state = 'idle';
    startMining(a);
  }
  function stepMinerAnt(a, dt) { // v128: one team member digging the team's hexagon in his sector
    var m = a.mine;
    if (!m) return;
    var team = m.team;
    if (!team) { // adopt a legacy preset into a team of one, keeping its clock
      team = { id: ++minerTeamSeq, members: [a], cell: m.cell, phase: m.phase === 'dig' ? 'dig' : 'walk', gen: 0, ux: 0, uy: -1, vx: 1, vy: 0, dur: m.dur || MINE_DISCOVER_S, digT0: m.digT0 != null ? m.digT0 : QT, digEndsAt: (m.digT0 != null ? m.digT0 : QT) + (m.dur || MINE_DISCOVER_S), fogTotal: m.fogTotal || 0, fogLeft: m.fogLeft || 0, lastSync: m.lastSync || QT, fastFirst: false, fastJoin: false };
      MINER_TEAMS.push(team); minerTeamSync(team);
    }
    if (team.phase !== 'dig' || m.phase !== 'dig' || !team.cell) return;
    if (QT >= team.digEndsAt) { finishMinerTeamDig(team); return; } // the team duration is the dig's length (fog is progress-gated to it below)
    var cell = team.cell;
    if (!m.target) {
      var n = nearestFogHex(cell, a.x, a.y, team, m.slot) || nearestFogHex(cell, a.x, a.y); // own sector first, then help anywhere
      m.target = n || { x: a.x, y: a.y }; // fog already gone: keep digging in place until the team clock finishes
      m.path = null;
    }
    if (!m.path || !m.path.length) m.path = routeAround(a.x, a.y, m.target.x, m.target.y, 1);
    else if (m.path.length > 1 && segBlocked(a.x, a.y, m.path[0].x, m.path[0].y, 1)) m.path = routeAround(a.x, a.y, m.target.x, m.target.y, 1);
    var wp = m.path[0] || m.target;
    var dx = wp.x - a.x, dy = wp.y - a.y, d = Math.hypot(dx, dy);
    var step = Math.min((m.spd || MINER_SPEED) * dt, d);
    if (d > 1e-6) {
      a.x += dx / d * step; a.y += dy / d * step;
      if (Math.abs(dx) > 0.3) a.flip = dx < 0;
      a.wf += step / (KSTEP * K_SIDE_AD * a.m * KW);
    }
    // Fog recedes over the team duration: clear around him only while the
    // fog left is ahead of schedule, so a big team spread across the
    // hexagon cannot strip it far faster than Chris's dig time.
    var frac = clamp((QT - team.digT0) / team.dur, 0, 1);
    if (team.fogTotal <= 0 || team.fogLeft > team.fogTotal * (1 - frac) + 2 || frac > 0.98)
      clearFogHexPartialMask(cell.x, cell.y, HEXW, a.x, a.y, MINE_CLEAR_R);
    if (QT - (team.lastSync || 0) >= 0.5) { team.lastSync = QT; fogMaskToCanvas(); team.fogLeft = countFogInHex(cell); minerTeamSync(team); }
    if (step >= d - 1e-6) { m.path.shift(); if (!m.path.length) { m.target = null; m.path = null; } }
  }
  function drawMinerDig(a,noDirt) { // v168: noDirt = kitchen strip (fresh ant, arms alternate, no dirt balls)
    // v46: the miner digs with ALBERT's digging animation — v1's adult-ant
    // "work" strip (assets/plain-work.webp: 6 frames @ 8 fps, 64x61/frame).
    // Side profile facing left, hands moving, dirt dots kicked up behind
    // him to the left. NO hard hat, NO crown — bare-headed (Chris, Nov 17:
    // the hard hat in his screenshot is a separate overlay strip,
    // hatM-work.webp — the digging itself has no hat). The v45 side strip
    // (queen-dig-side.webp, the queen WITH A CROWN) is no longer the
    // miner's dig; the front strip (queen-dig.webp, art.dig) stays the
    // QUEEN's dig (room builds).
    // SIZE (v53, Chris Nov 20): the miner digs at the QUEEN's walking
    // size. CORRECTION to the v46 measurement: "41 px" was the frame rows
    // 0..40, which include the baked-in DIRT DOTS. The ant BODY itself
    // (largest component, PIL) is 24 px wide x 27 px high, rows 14..40,
    // feet on row 40 — at the old PW_S (23.53/41) the body was only
    // 13.8 x 15.5 world, which is why the digger looked super small.
    // MINER_PW_S sizes the body WIDTH to the queen's walking body width
    // (24 px * PW_S = 17.86 world; body then 20.1 world high, digging pose).
    // The digging animation plays the WHOLE discovery, with the dirt dots
    // baked into the strip flying behind him the whole time (v46: the slow
    // progressive reveal — the animation never stops until the hexagon is
    // fully discovered). v48: no dustAt cloud (Chris — it looked like a
    // little tornado); the strip's own dirt dots are the whole effect.
    // The discovery is 120 s first/fast-join, then the team duration (v128).
    // v132 (Chris, Dec 12): the v58 re-posed front leg read as an extra
    // "hockey stick" leg under his two front arms. plain-work-arms-v132.webp
    // removes that diagonal leg entirely and animates only the two existing
    // front arms up and down together from their shoulders (angles
    // -36/-18/+10/+36/+18/-10 degrees over the 6 frames). Source is the v57
    // cleaned strip; originals untouched, body/dirt/size/facing unchanged.
    // The queen's dig is the separate front queen-dig.webp strip and does
    // not share this flaw.
    var strip = (noDirt && art.plainWorkClean) ? art.plainWorkClean : art.plainWork; // v172
    if (!strip || !strip.complete || !strip.naturalWidth) {
      drawKidSprite('idle_' + pad2n(IDLE_PLAY[Math.floor((QT + a.ph) * IDLE_FPS) % IDLE_PLAY.length]) + '.png', a.x, a.y, false, a.m);
      return;
    }
    var t0 = (a.mine && a.mine.digT0 != null) ? a.mine.digT0 : QT;
    var f = Math.floor((QT - t0) * 8) % 6;
    if (f < 0) f += 6;
    var FW = strip.naturalWidth / 6, FH = strip.naturalHeight; // v172: Chris-approved example — debris specks (not dirt balls) only when digging, black removed from arms, kitchen uses no-dirt strip
    var PW_S = MINER_PW_S * 64 / FW * 0.70; // v172: miner/kitchen ant at 70% — upright pose read too big vs queen/adult (Chris Dec 22)
    var W = FW * PW_S, H = FH * PW_S;
    // Face the hexagon he is digging. v47 fix 2 (Chris, Nov 18): he was
    // digging BACKWARDS — the flip was inverted. The plain-work strip
    // faces RIGHT by default (verified by looking at the frames: the ant's
    // head, eye and antennae are on the RIGHT, the abdomen on the LEFT,
    // the baked-in dirt dots behind him to the LEFT). So when the hexagon
    // is to his right he needs NO flip, and when it is to his left he is
    // flipped. The old code did the opposite (flipped when the hex was
    // right), so he faced AWAY from the hexagon in both directions.
    // (v48: the dustAt puffs that used to sit behind him are gone — the
    // strip's own baked-in dirt dots are the whole effect now.)
    // v49: he faces the fogged spot he is digging toward (his target), so he
    // digs INTO the fog as he walks — not just the hexagon's centre. (The
    // v47 fix still holds: plain-work faces RIGHT by default, so no flip
    // when the target is right, flip when it is left.)
    var m = a.mine;
    var faceRight;
    if (m && m.target && Math.abs(m.target.x - a.x) > 1) faceRight = m.target.x > a.x;
    else faceRight = !!(m && m.cell && m.cell.x > a.x);
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.scale(faceRight ? 1 : -1, 1);
    // Feet (frame row 40) land on a.y; frame centred on a.x.
    ctx.drawImage(strip, f * FW, 0, FW, FH, -W / 2, -MINER_FEET_ROW * (MINER_PW_S) * 0.70, W, H); // v172: feet anchor scaled with 70% ant
    ctx.restore();
    // v48 (Chris, Nov 18): NO dust cloud on the digging miner — the v1
    // dustAt puffs here looked like "a little tornado cloud" and he
    // doesn't want it. The dirt kicked up behind him is the dirt dots
    // BAKED INTO the plain-work strip itself (he likes those), so the
    // strip alone is the whole effect. dustAt itself stays (the build
    // cloud still uses it) — only the miner's call is gone.
  }
  // ---- the scout's job (Chris, Nov 17; v51 port from v1, Nov 19) ----
  // v51: the scout is v1's scout, ported faithfully from the old game
  // (index.html scout section + cp4 followers/solo). The v49/v50 scout —
  // a 20 s wander near the hole with no tile, no fog, no seeds, returning
  // on a clock (SCOUT_OUT_S, returnScout, scoutNextOut) — is GONE; that
  // whole timer loop was invented, v1 has no 20-second return timer.
  // v1's scout, in full:
  //  * TILE SYSTEM: the surface is tiles (TILE_MAP 311.67 x 526.53 world,
  //    centred on the mound). Home tile (0,0) first; then a tile picked at
  //    RANDOM from the 3x3 around his own tile (scoutChoices) that touches
  //    the discovered area (selectableTile). He finishes the tile, then
  //    picks the next one straight away.
  //  * SURFACE FOG: a fog mask (FM, 10-world cells, FOG_ALPHA 0.5) covers
  //    the map; the home tile is cleared at the start (clearHomeTile). He
  //    walks to the NEAREST fogged cell in his tile (nearestFog) and clears
  //    fog in a ~55-world radius only inside that tile (clearFogIn). When
  //    no fog is left in the tile, the tile is done (tileDone — cleared
  //    whole, soft edge) and joins the discovered area.
  //  * SMALL SEEDS: picked up ON THE MOVE at tile completion — never
  //    stopped for (+1 seed, +2-3 coins; the first one unlocks the farm
  //    in v1). Counted here (scoutSeedsFound / scoutCoinsEarned); this
  //    build has no seed inventory, no coins/wallet and no farm yet, so
  //    there is nothing to unlock or pay into — the counts are kept for
  //    checkpoint 6 (seed money bank), and the farm unlock is NOT claimed.
  //  * GIANT SEEDS: only after a tile is fully revealed, if a giant seed
  //    is on it (giantOnTile — the bird-feeder seed patches, coords copied
  //    verbatim from cp4's SEED_EXACT/SEED_XFORM; map-hd.jpg is exactly
  //    5625x10000 = WORLD, so those coords are world coords): v96 (Chris,
  //    Dec 6) he STOPS ON the seed and WAITS for the player to tap him —
  //    v1 cp4's holdFinder/parkAtSeed, ported here as parkScoutAtSeed
  //    (the v51 port sent him straight home instead, so he walked past
  //    the seed and the player could never tap him). Tapping the waiting
  //    scout (BASE_QUEEN.tapUp, wired to surface taps in index.html)
  //    releases him to carry it home (toHole -> goneDown -> down to the
  //    classroom drop -> rest 3 s -> downOut -> emerge) and pick the next
  //    tile. v1 also paid 2-3 coins on the giant find (cp4 payFindCoins)
  //    — the port does not; v96 does not add it (the v89 economy is
  //    locked; delivery only counts the seed).
  //  * MAP DONE: when no selectable tile is left anywhere, he comes home
  //    and STAYS home (cp4 scoutsStep: waiting -> toHole, rest held).
  //  * TEAMS (v128, Chris Dec 12 — replaces cp4 followers/solo): a new
  //    scout JOINS the existing scout team upstairs, walks to them and
  //    explores the SAME tile tile-to-tile; he never picks his own tile.
  //    NO time rule: members spread in sector bands across the tile and
  //    fog clears around each scout as he walks, so more scouts discover
  //    the tile faster by movement alone. Solo pace unchanged. Cap 9;
  //    the 10th scout starts a new team that picks its own tiles.
  // Per-ant state: a.scout (team leader machine) or a.follow (team member).
  // a.state stays 'out' + a.hidden while he is on the surface; while he
  // is downstairs carrying/delivering (down/rest/downOut) he is drawn
  // underground at S.under (drawKid branch) and a.hidden is false.
  var SCOUT_TILE_W = 311.6667, SCOUT_TILE_H = 526.5278;
  var SCOUT_GX = HEX.cx, SCOUT_GY = HEX.cy;
  var SCOUT_ORIG = SCOUT_TILE_W / 499; // v1 ORIG_TO_MAP
  var SCOUT_R = 88 * SCOUT_ORIG; // ~55 world — fog clear radius around him
  var SCOUT_FOG_CLEAR = 24, SCOUT_FC = 10, SCOUT_TILE_MARGIN = 14 * SCOUT_ORIG;
  var SCOUT_FOG_ALPHA = 0.5, SCOUT_TILE_F = 70; // tileDone soft edge
  var SCOUT_WALK = 40 * 69 * 0.175 / 26.1; // v1 SCOUT_WALK (~18.5 world/s)
  // v1 HOLE_UP / EMERGE_UP, from the opening's own numbers (the mound door
  // and the spot just out of it). Falls back to the mound hex centre when
  // the opening's consts are not in scope (harness).
  var SCOUT_HOLE_UP = (function () {
    try {
      if (typeof MAP_RECT !== 'undefined' && typeof START_SPP !== 'undefined' && typeof FAR !== 'undefined' && typeof Q !== 'undefined' && typeof D !== 'undefined')
        return { x: MAP_RECT.x + (FAR.ox + D.x * FAR.s) / START_SPP, y: MAP_RECT.y + (FAR.oy + (D.bottom - 28) * FAR.s) / START_SPP };
    } catch (e) {}
    return { x: HEX.cx, y: HEX.cy };
  })();
  var SCOUT_EMERGE_UP = (function () {
    try {
      if (typeof MAP_RECT !== 'undefined' && typeof START_SPP !== 'undefined' && typeof FAR !== 'undefined' && typeof Q !== 'undefined' && typeof D !== 'undefined')
        return { x: MAP_RECT.x + (FAR.ox + (2 * Q.x - D.x) * FAR.s) / START_SPP, y: MAP_RECT.y + (FAR.oy + (2 * Q.y - (D.bottom - 28)) * FAR.s) / START_SPP };
    } catch (e) {}
    return { x: HEX.cx + 12, y: HEX.cy + 22 };
  })();
  // ---- surface fog (v1 FM / fogCanvas, black at FOG_ALPHA) ----
  var SF_FW = Math.ceil(WORLD.w / SCOUT_FC), SF_FH = Math.ceil(WORLD.h / SCOUT_FC);
  var SFM = new Uint8Array(SF_FW * SF_FH).fill(255);
  var sfC = null, sfX = null, sfID = null, sfDirty = true, sfPutAt = -1e9, sfOn = false, sfCanvasOk = false;
  var scoutDiscovered = new Set(['0,0']);
  var scoutScoutsHome = false; // map fully explored: scouts come home and stay home
  var scoutSeedsFound = 0, scoutCoinsEarned = 0, scoutFirstSeed = false;
  var scoutFinderHeld = false; // v96 (Chris, Dec 6): a scout is currently parked ON a giant seed, waiting for the player's tap (v1 cp4 C4.finderHeld — set by parkScoutAtSeed, cleared by tapUpScout). The parked scout himself is identified by state 'waiting' + found, not by this flag.
  var SCOUT_TAP_R = 40; // v96: tap radius (world units) for the waiting scout — about two ant-widths, so a finger tap on/near him releases him.
  var SCOUT_SMALL = []; // {x,y,taken}
  var SCOUT_LEAD = null; // the first team's leader ant (compatibility handle)
  var SCOUT_TEAMS = [], scoutTeamSeq = 0; // v128: scout teams — {id, leader, members[], homeDone, holdSeed, delivering, returning, mapDone}
  function scoutTeamPrune() {
    SCOUT_TEAMS = SCOUT_TEAMS.filter(function (t) {
      t.members = t.members.filter(function (a) { return a.job === 'scout' && ((a.scout && a.scout.team === t) || (a.follow && a.follow.team === t)); });
      return t.leader && t.members.indexOf(t.leader) >= 0;
    });
  }
  function scoutTeamSync(team) {
    team.members.forEach(function (a, i) {
      if (a.scout) { a.scout.team = team; a.scout.teamId = team.id; a.scout.slot = i; a.scout.teamSize = team.members.length; }
      if (a.follow) { a.follow.team = team; a.follow.teamId = team.id; a.follow.slot = i; a.follow.teamSize = team.members.length; }
    });
  }
  function scoutHomeDoneAny() {
    if (SCOUT_LEAD && SCOUT_LEAD.scout && SCOUT_LEAD.scout.homeDone) return true;
    return SCOUT_TEAMS.some(function (t) { return t.homeDone; });
  }
  function scoutSectorContains(team, slot, x, c) { // v128: vertical sector bands across the tile — members spread out, fog clears around each
    var n = team ? team.members.length : 1;
    if (n <= 1) return true;
    var t = scoutTileRect(c, 0), w = SCOUT_TILE_W / n;
    var lo = t.x0 + slot * w - 8, hi = t.x0 + (slot + 1) * w + 8;
    return x >= lo && x <= hi;
  }
  function collectSmallSeedsNear(x, y) { // v128: small seeds are collected ON THE MOVE by whichever scout passes a revealed one
    var got = 0;
    for (var i = 0; i < SCOUT_SMALL.length; i++) {
      var sm = SCOUT_SMALL[i];
      if (sm.taken || scoutFogAt(sm.x, sm.y) > SCOUT_FOG_CLEAR) continue;
      if (Math.hypot(sm.x - x, sm.y - y) > SCOUT_R + 10) continue;
      sm.taken = true; scoutSeedsFound++;
      var sc = 2 + Math.floor(Math.random() * 2); scoutCoinsEarned += sc; BR.coins += sc;
      floatCoin(x + got * 16, y - 14); got++;
      if (!scoutFirstSeed) scoutFirstSeed = true;
    }
    if (got) refreshMenuAfford();
    return got;
  }
  function sfInitCanvas() {
    if (sfC) return sfCanvasOk;
    try {
      sfC = document.createElement('canvas'); sfC.width = SF_FW; sfC.height = SF_FH;
      sfX = sfC.getContext('2d');
      if (!sfX || typeof sfX.createImageData !== 'function' || typeof sfX.putImageData !== 'function') { sfCanvasOk = false; return false; }
      sfID = sfX.createImageData(SF_FW, SF_FH);
      sfCanvasOk = true; return true;
    } catch (e) { sfCanvasOk = false; return false; }
  }
  function sfFogCanvas(now) { // v1 fogCanvas: putImageData at most every 90 ms; alpha = mask, RGB black
    if (!sfInitCanvas()) return null;
    if (sfDirty && now - sfPutAt > 90) {
      var d = sfID.data, k;
      for (k = 0; k < SFM.length; k++) d[k * 4 + 3] = SFM[k];
      try { sfX.putImageData(sfID, 0, 0); } catch (e) { return null; }
      sfDirty = false; sfPutAt = now;
    }
    return sfC;
  }
  function scoutFogAt(x, y) { var i = Math.floor(x / SCOUT_FC), j = Math.floor(y / SCOUT_FC); if (i < 0 || j < 0 || i >= SF_FW || j >= SF_FH) return 255; return SFM[j * SF_FW + i]; }
  function scoutTileRect(c, r) { var cx = SCOUT_GX + c * SCOUT_TILE_W, cy = SCOUT_GY + r * SCOUT_TILE_H; return { x0: cx - SCOUT_TILE_W / 2, y0: cy - SCOUT_TILE_H / 2, x1: cx + SCOUT_TILE_W / 2, y1: cy + SCOUT_TILE_H / 2, cx: cx, cy: cy }; }
  function scoutTileValid(c, r) { var t = scoutTileRect(c, r); return t.cx >= 0 && t.cx <= WORLD.w && t.cy >= 0 && t.cy <= WORLD.h; }
  function scoutTileCells(c, r) { var t = scoutTileRect(c, r); return { i0: Math.max(0, Math.ceil(t.x0 / SCOUT_FC)), i1: Math.min(SF_FW, Math.floor(t.x1 / SCOUT_FC)), j0: Math.max(0, Math.ceil(t.y0 / SCOUT_FC)), j1: Math.min(SF_FH, Math.floor(t.y1 / SCOUT_FC)), t: t }; }
  function scoutTileOfPt(x, y) { return [Math.round((x - SCOUT_GX) / SCOUT_TILE_W), Math.round((y - SCOUT_GY) / SCOUT_TILE_H)]; }
  function scoutTileBusy(k) { // v128: a tile is busy while any scout TEAM's leader is working it (teams never share a tile)
    for (var i = 0; i < ANTS.length; i++) { var a = ANTS[i]; if (a.scout && a.scout.tile && !a.scout.tileDone && a.scout.tile.join(',') === k) return true; }
    return false;
  }
  function scoutSelectableTile(c, r) { // v1 selectableTile, team-aware (v128): home first, then an unexplored tile touching the scouted area; a second team may start on a frontier tile while the first finishes home
    var k = c + ',' + r;
    if (!scoutTileValid(c, r) || scoutTileBusy(k)) return false;
    if (!c && !r) return !scoutHomeDoneAny();
    if (!scoutHomeDoneAny() && SCOUT_TEAMS.length < 2) return false;
    if (scoutDiscovered.has(k)) return false;
    for (var dc = -1; dc <= 1; dc++) for (var dr = -1; dr <= 1; dr++) if ((dc || dr) && scoutDiscovered.has((c + dc) + ',' + (r + dr))) return true;
    return false;
  }
  function scoutChoices(x, y) { // v1 scoutChoices: the 3x3 around the ant's own tile, else the nearest open tiles on the scouted edge
    var c0r0 = scoutTileOfPt(x, y), c0 = c0r0[0], r0 = c0r0[1], out = [], p, c, r;
    for (p = 1; p <= 9; p++) { c = c0 + (p - 1) % 3 - 1; r = r0 + Math.floor((p - 1) / 3) - 1; if (scoutSelectableTile(c, r)) out.push(c + ',' + r); }
    if (out.length) return out;
    var all = [];
    scoutDiscovered.forEach(function (kk) { var pp = kk.split(','), cc = +pp[0], rr = +pp[1]; for (var dc = -1; dc <= 1; dc++) for (var dr = -1; dr <= 1; dr++) { var n = (cc + dc) + ',' + (rr + dr); if ((dc || dr) && all.indexOf(n) < 0 && scoutSelectableTile(cc + dc, rr + dr)) all.push(n); } });
    if (!all.length) return all;
    var d = function (kk) { var pp = kk.split(','); return Math.max(Math.abs(+pp[0] - c0), Math.abs(+pp[1] - r0)); };
    var b = Math.min.apply(null, all.map(d));
    return all.filter(function (kk) { return d(kk) === b; });
  }
  function scoutNearestFog(c, r, x, y, team, slot) { // v1 nearestFog: the nearest still-fogged cell in the tile (v128: team+slot = only his sector band)
    var q = scoutTileCells(c, r), t = q.t, best = null, bd = 1e18, i, j, px, py, dd;
    var obs113 = upObstacles(); // v113: fog cells inside the mound/a revealed seed/the bank are not walk targets (he walks around those, and his clear radius lifts the fog around them) — otherwise he would loop at a seed's edge forever
    for (j = q.j0; j < q.j1; j++) for (i = q.i0; i < q.i1; i++) {
      if (SFM[j * SF_FW + i] <= SCOUT_FOG_CLEAR) continue;
      px = clamp(i * SCOUT_FC + SCOUT_FC / 2, t.x0 + SCOUT_TILE_MARGIN, t.x1 - SCOUT_TILE_MARGIN);
      py = clamp(j * SCOUT_FC + SCOUT_FC / 2, t.y0 + SCOUT_TILE_MARGIN, t.y1 - SCOUT_TILE_MARGIN);
      var inObs = false;
      for (var oi = 0; oi < obs113.length; oi++) if (pointInBox(px, py, obs113[oi])) { inObs = true; break; }
      if (inObs) continue;
      if (team && !scoutSectorContains(team, slot, px, c)) continue; // v128: his own sector band
      dd = (px - x) * (px - x) + (py - y) * (py - y);
      if (dd < bd) { bd = dd; best = { x: px, y: py }; }
    }
    return best;
  }
  function scoutClearFogIn(x, y, rad, c, rr) { // v1 clearFogIn: clears only inside his chosen tile
    var t = scoutTileRect(c, rr);
    if (x < t.x0 || x > t.x1 || y < t.y0 || y > t.y1) return;
    var i0 = Math.max(0, Math.floor((Math.max(x - rad, t.x0)) / SCOUT_FC)), i1 = Math.min(SF_FW - 1, Math.floor((Math.min(x + rad, t.x1)) / SCOUT_FC));
    var j0 = Math.max(0, Math.floor((Math.max(y - rad, t.y0)) / SCOUT_FC)), j1 = Math.min(SF_FH - 1, Math.floor((Math.min(y + rad, t.y1)) / SCOUT_FC));
    for (var j = j0; j <= j1; j++) for (var i = i0; i <= i1; i++) {
      var d = Math.hypot(i * SCOUT_FC + SCOUT_FC / 2 - x, j * SCOUT_FC + SCOUT_FC / 2 - y) / rad;
      if (d >= 1) continue;
      var q = Math.max(0, (d - 0.55) / 0.45), v = Math.round(255 * q * q * (3 - 2 * q)), k = j * SF_FW + i;
      if (v < SFM[k]) { SFM[k] = v; sfDirty = true; }
    }
  }
  function scoutTileDone(c, r) { // v1 tileDone: the finished tile clears whole, soft edge outside it
    var t = scoutTileRect(c, r), F = SCOUT_TILE_F;
    var i0 = Math.max(0, Math.floor((t.x0 - F) / SCOUT_FC)), i1 = Math.min(SF_FW - 1, Math.ceil((t.x1 + F) / SCOUT_FC));
    var j0 = Math.max(0, Math.floor((t.y0 - F) / SCOUT_FC)), j1 = Math.min(SF_FH - 1, Math.ceil((t.y1 + F) / SCOUT_FC));
    for (var j = j0; j <= j1; j++) for (var i = i0; i <= i1; i++) {
      var x = i * SCOUT_FC + SCOUT_FC / 2, y = j * SCOUT_FC + SCOUT_FC / 2;
      var dx = Math.max(t.x0 - x, 0, x - t.x1), dy = Math.max(t.y0 - y, 0, y - t.y1);
      var u = clamp(Math.hypot(dx, dy) / F, 0, 1), v = Math.round(255 * u * u * (3 - 2 * u)), k = j * SF_FW + i;
      if (v < SFM[k]) { SFM[k] = v; sfDirty = true; }
    }
    scoutDiscovered.add(c + ',' + r);
  }
  function scoutClearHomeTile() { // v1 clearHomeTile: one fog, soft oval = the feathered close-up (or the home tile, fallback)
    if (typeof MAP_RECT !== 'undefined' && typeof START_SPP !== 'undefined') {
      var rx = 360 / START_SPP, ry = 640 / START_SPP, cx = MAP_RECT.x + rx, cy = MAP_RECT.y + ry, i, j, x, y, e, u, v;
      for (j = Math.max(0, Math.floor((cy - ry) / SCOUT_FC)); j < Math.min(SF_FH, Math.ceil((cy + ry) / SCOUT_FC)); j++)
        for (i = Math.max(0, Math.floor((cx - rx) / SCOUT_FC)); i < Math.min(SF_FW, Math.ceil((cx + rx) / SCOUT_FC)); i++) {
          x = i * SCOUT_FC + SCOUT_FC / 2; y = j * SCOUT_FC + SCOUT_FC / 2;
          e = Math.hypot((x - cx) / rx, (y - cy) / ry); u = clamp((e - 0.55) / 0.45, 0, 1); v = Math.round(255 * u * u * (3 - 2 * u));
          if (v < SFM[j * SF_FW + i]) SFM[j * SF_FW + i] = v;
        }
      sfDirty = true; return;
    }
    var q = scoutTileCells(0, 0), F = 24, i2, j2, x2, y2, d, u2, v2;
    for (j2 = q.j0; j2 < q.j1; j2++) for (i2 = q.i0; i2 < q.i1; i2++) {
      x2 = i2 * SCOUT_FC + SCOUT_FC / 2; y2 = j2 * SCOUT_FC + SCOUT_FC / 2;
      d = Math.min(x2 - q.t.x0, q.t.x1 - x2, y2 - q.t.y0, q.t.y1 - y2); u2 = clamp(d / F, 0, 1); v2 = Math.round(255 * (1 - u2 * u2 * (3 - 2 * u2)));
      if (v2 < SFM[j2 * SF_FW + i2]) SFM[j2 * SF_FW + i2] = v2;
    }
    sfDirty = true;
  }
  // ---- small + giant seeds (v1 placeSmallSeeds / cp4 giantList) ----
  // The big-seed exclusion list is v1's (world coords); the giant list is
  // cp4's SEED_EXACT/SEED_XFORM verbatim (map-hd.jpg is 5625x10000, so
  // those coords are world coords). The giant seed patches themselves are
  // baked into map-hd.jpg — nothing is drawn for them here; the fog
  // lifting reveals them, as in v1.
  var SCOUT_BIG_SEEDS = [[1824.2, 426.7], [2782.9, 1309.9], [2405.3, 3320.3], [1986.9, 3994.3], [3753.3, 4226.7], [3398.9, 4854.2], [1690.6, 4987.9], [1928.8, 5324.9], [3410.5, 6167.4], [2655.1, 7730.4], [1894.0, 8741.4], [2302, 2559], [4121, 3341]];
  var SCOUT_GIANTS = [
    { id: 's01', kind: 'safflower', x: 1739 + 175 / 2, y: 348 + 175 / 2 },
    { id: 's10', kind: 'corn', x: 4222 + 209 / 2, y: 4031 + 209 / 2 },
    { id: 's12', kind: 'sunflower', x: 3294 + 219 / 2, y: 4751 + 219 / 2 },
    { id: 's02', kind: 'sunflower', x: 2790, y: 1314 },
    { id: 's09', kind: 'sunflower', x: 1992, y: 4001 },
    { id: 's11', kind: 'sunflower', x: 3751, y: 4236 },
    { id: 's14', kind: 'sunflower', x: 1928, y: 5333 },
    { id: 's15', kind: 'sunflower', x: 3408, y: 6177 },
    { id: 's18', kind: 'sunflower', x: 1896, y: 8751 },
    { id: 's05', kind: 'corn', x: 2302, y: 2559 },
    { id: 's08', kind: 'corn', x: 4121, y: 3341 }
  ];
  function scoutGiantOnTile(c, r) { var t = scoutTileRect(c, r); return SCOUT_GIANTS.filter(function (s) { return !s.gone && s.x >= t.x0 && s.x <= t.x1 && s.y >= t.y0 && s.y <= t.y1; }); } // v108: a depleted giant (gone) is no longer on the map — the scout never parks on it again
  function scoutPlaceSmallSeeds() {
    var c, r, ring, t, tries, x, y, ok, b;
    for (c = -3; c <= 3; c++) for (r = -3; r <= 3; r++) {
      if (!c && !r || !scoutTileValid(c, r)) continue;
      ring = Math.max(Math.abs(c), Math.abs(r));
      if (Math.random() > (ring === 1 ? 0.5 : 0.35)) continue;
      t = scoutTileRect(c, r);
      for (tries = 0; tries < 20; tries++) {
        x = t.x0 + SCOUT_TILE_MARGIN + Math.random() * (SCOUT_TILE_W - 2 * SCOUT_TILE_MARGIN);
        y = t.y0 + SCOUT_TILE_MARGIN + Math.random() * (SCOUT_TILE_H - 2 * SCOUT_TILE_MARGIN);
        ok = true;
        for (b = 0; b < SCOUT_BIG_SEEDS.length; b++) if (Math.hypot(SCOUT_BIG_SEEDS[b][0] - x, SCOUT_BIG_SEEDS[b][1] - y) < 60) { ok = false; break; }
        if (!ok) continue;
        SCOUT_SMALL.push({ x: x, y: y, taken: false }); break;
      }
    }
    if (SCOUT_SMALL.length < 2) { var t2 = scoutTileRect(1, 0); SCOUT_SMALL.push({ x: t2.cx, y: t2.cy - 40, taken: false }); }
  }
  function scoutSmallSeedFound() { for (var i = 0; i < SCOUT_SMALL.length; i++) if (!SCOUT_SMALL[i].taken && scoutFogAt(SCOUT_SMALL[i].x, SCOUT_SMALL[i].y) <= SCOUT_FOG_CLEAR) return i; return -1; }
  // ---- the walk helpers (v1 walkSimple / trail) ----
  function scoutTrail(S, d) { S.wf += d / (KSTEP * K_SIDE_AD * KW); var L = S.trail, p = L[L.length - 1]; if (!p || Math.hypot(p.x - S.x, p.y - S.y) > 1.5) { L.push({ x: S.x, y: S.y }); if (L.length > 600) L.shift(); } }
  function rerouteFirstLegUp(S) { // v125: an object revealed/built in his path mid-walk (seed uncovered by the scout, bank built) — detour around it to the same waypoint, body and all. A waypoint INSIDE a clearance is an entry/exit exception leg (emerge spot, bank entry, patrol point in a seed): never re-route it, or the entry leg loops forever.
    if (!S.path || !S.path.length) return;
    var wp = S.path[0], obs = upObstacles();
    for (var i = 0; i < obs.length; i++) if (pointInBox(wp.x, wp.y, obs[i])) return;
    if (segBlockedUp(S.x, S.y, wp.x, wp.y))
      S.path = routeUp(S.x, S.y, wp.x, wp.y).concat(S.path.slice(1));
  }
  function scoutWalkSimple(S, dt, speed, done) {
    rerouteFirstLegUp(S);
    var left = speed * dt;
    while (left > 1e-9 && S.path.length) {
      var p = S.path[0], dx = p.x - S.x, dy = p.y - S.y, dd = Math.hypot(dx, dy);
      if (dd > 1e-6) S.dir = Math.atan2(dy, dx);
      var st = Math.min(left, dd);
      S.x += dx / (dd || 1) * st; S.y += dy / (dd || 1) * st; left -= st;
      scoutTrail(S, st);
      if (st >= dd - 1e-6) S.path.shift();
    }
    if (!S.path.length) done();
  }
  function scoutWalkUnder(U, dt) { // the downstairs leg (v1 'down'/'downOut'): walk a path at grown-ant speed
    var left = AD_SPEED * dt;
    while (left > 0 && U.path.length) {
      var p = U.path[0], dx = p.x - U.x, dy = p.y - U.y, d = Math.hypot(dx, dy);
      if (Math.abs(dx) > 0.3) U.flip = dx < 0;
      var s = Math.min(left, d);
      U.x += dx / (d || 1) * s; U.y += dy / (d || 1) * s; left -= s;
      U.wf += s / (KSTEP * K_SIDE_AD * KW);
      var L = U.trail, q = L[L.length - 1];
      if (!q || Math.hypot(q.x - U.x, q.y - U.y) > 6) { L.push({ x: U.x, y: U.y }); if (L.length > 300) L.shift(); }
      if (s >= d - 1e-6) U.path.shift();
    }
  }
  function scoutPick(a) { // v1 scoutPick, per TEAM leader (v128): one tile at random from the choices; no choices = this team comes home (map done when no team has a tile left)
    var S = a.scout, team = S.team, f = scoutChoices(S.x, S.y);
    if (!f.length) {
      S.state = 'toHole'; S.carry = false; S.target = null;
      S.path = routeUp(S.x, S.y, SCOUT_HOLE_UP.x, SCOUT_HOLE_UP.y); // v113: around the mound/seeds to the hole
      if (team) team.mapDone = true;
      var otherWorking = SCOUT_TEAMS.some(function (t) { return t !== team && t.leader && t.leader.scout && t.leader.scout.tile && !t.leader.scout.tileDone; });
      if (!otherWorking) scoutScoutsHome = true;
      return;
    }
    if (team) { team.mapDone = false; team.holdSeed = null; team.delivering = false; team.returning = false; }
    var k = f[Math.floor(Math.random() * f.length)], parts = k.split(','), c = +parts[0], r = +parts[1];
    S.tile = [c, r]; S.tileDone = false; S.tiles.push(k);
    var t = scoutTileRect(c, r);
    S.target = { x: t.cx, y: t.cy }; S.upPath = null; S.state = 'out'; // v113: upPath routed on first step
  }
  function scoutLeadScouting(lead) { var S = lead && lead.scout; return !!(S && !scoutLeadFound(lead) && ['emerge', 'out', 'scouting'].indexOf(S.state) >= 0); } // cp4 albertScouting
  function scoutLeadFound(lead) { var S = lead && lead.scout; return !!(S && (S.carry || ['toHole', 'goneDown', 'down', 'rest', 'downOut', 'toSeedFind', 'seedStop', 'trailHome', 'trailBack'].indexOf(S.state) >= 0)); } // v137: trail-laying team counts as found — joiners join the team // cp4 albertFound — a parked finder (carry=true, waiting) counts as found, v128: a new graduate still joins this team and holds with them
  // v137 (Chris, Dec 13, longest run): PHEROMONE TRAIL. The scouts stop
  // ON the giant seed the moment they find it (mid-tile — tile discovery
  // pauses where it is), walk back to the ant mound laying a pheromone
  // cloud trail ONE time, then return and resume scouting the SAME tile.
  // Runners then collect the seed following the pheromones. No player
  // tap: the old park-and-wait-for-tap (v96) is replaced — tapUpScout is
  // now a no-op. The cloud is Chris's old-game pheromone animation
  // (NP5 pherDraw/callAnt): GREEN radial-gradient puffs around the ant
  // that DISSIPATE in 2 s — no permanent trail painted on the ground;
  // only the route is remembered so runners can follow it.
  var PHER_COL = ['120,235,110', '95,215,90', '80,200,80']; // v137: Chris's old-game pheromone greens (NP5 PHER.COL)
  var PHER_FADE_S = 2.0, PHER_WALK_K = 69 * 0.175 / 26.1; // NP5 pherDraw: 2 s dissipation, radius (22+10u)*WALK_K
  var PHER_TRAILS = []; // {seedId, x, y, puffs:[{x,y}], done} — persists while the seed remains; removed when depleted
  var PHER_PUFF_GAP = 14; // world units between cloud puffs along the trail
  function pherTrailFor(seedId) { for (var i = 0; i < PHER_TRAILS.length; i++) if (PHER_TRAILS[i].seedId === seedId) return PHER_TRAILS[i]; return null; }
  function pherLayPuff(trail, x, y, holder) { // route point remembered for runners; visible cloud dissipates in PHER_FADE_S. v155: holder = the ant laying it, so EVERY scout puffs along his own path
    var last = holder ? holder.lastPuff : trail.puffs[trail.puffs.length - 1];
    if (!last || Math.hypot(x - last.x, y - last.y) >= PHER_PUFF_GAP) {
      var pf = { x: x, y: y, t: QT, c: PHER_COL[trail.puffs.length % 3] };
      trail.puffs.push(pf); if (holder) holder.lastPuff = pf;
    }
  }
  function pherCloudAround(trail, x, y) { // NP5 callAnt: green cloud around the ant, 3 spots, staggered, two rounds, dissipates
    var k = PHER_WALK_K, spots = [[-30 * k, -6], [30 * k, -6], [0, -20 * k]];
    for (var p = 0; p < 2; p++) for (var i = 0; i < 3; i++)
      trail.puffs.push({ x: x + spots[i][0], y: y + spots[i][1], t: QT + i * 0.1 + p * (PHER_FADE_S / 2 + 0.3), c: PHER_COL[i], cloud: true });
  }
  function scoutGiantFound(a) { // a revealed giant on his tile that has no trail yet — the find triggers mid-tile, not at tile completion
    var S = a.scout; if (!S || !S.tile) return null;
    var giants = scoutGiantOnTile(S.tile[0], S.tile[1]);
    for (var i = 0; i < giants.length; i++) {
      var g = giants[i];
      if (g.trailLaid || g.trailStarted) continue;
      if (scoutFogAt(g.x, g.y) > SCOUT_FOG_CLEAR) continue; // still in fog — not found yet
      return g;
    }
    return null;
  }
  function startSeedFind(a, seed) { // stop ON the seed: walk to it first if he is not already there
    var S = a.scout; if (!S || !seed) return;
    seed.trailStarted = true;
    S.found = seed.kind || seed.id; S.carry = false; S.target = null; S.upPath = null;
    S.trailSeed = seed; S.resumeTile = S.tile ? S.tile.slice() : null;
    if (S.team) { S.team.trailSeed = { id: seed.id, x: seed.x, y: seed.y }; S.team.holdSeed = null; S.team.delivering = false; S.team.returning = false; }
    recordSeedFound(seed); // supply source from the find; runners wait for the trail (trailReady gate)
    if (Math.hypot(S.x - seed.x, S.y - seed.y) < 4) { S.x = seed.x; S.y = seed.y; S.state = 'seedStop'; S.ph = 0; scoutFinderHeld = true; }
    else { S.state = 'toSeedFind'; S.path = routeUp(S.x, S.y, seed.x, seed.y); }
  }
  function parkScoutAtSeed(a, seed) { startSeedFind(a, seed); } // v137: old name kept for callers; behaviour is now stop -> trail -> resume, no tap wait
  function beginTrailHome(a) { // lay the pheromone cloud trail back to the mound, one time
    var S = a.scout, seed = S.trailSeed; if (!seed) return;
    scoutFinderHeld = false;
    var trail = pherTrailFor(seed.id);
    if (!trail) { trail = { seedId: seed.id, x: seed.x, y: seed.y, puffs: [], done: false }; PHER_TRAILS.push(trail); }
    S.pherTrail = trail; S.lastPuff = null; pherLayPuff(trail, S.x, S.y, S); pherCloudAround(trail, S.x, S.y); // green cloud around the ant on the seed, dissipates
    S.state = 'trailHome'; S.path = routeUp(S.x, S.y, SCOUT_HOLE_UP.x, SCOUT_HOLE_UP.y);
  }
  function finishTrailHome(a) { // at the mound: trail complete — runners may now follow it; scouts head back to resume the tile
    var S = a.scout, seed = S.trailSeed;
    if (S.pherTrail) { pherLayPuff(S.pherTrail, S.x, S.y, S); S.pherTrail.done = true; }
    if (seed) { seed.trailLaid = true; activateSupplyTrail(seed.id); }
    scoutSeedsFound++; if (!scoutFirstSeed) scoutFirstSeed = true; // the find counts once the trail is laid
    S.state = 'trailBack';
    var back = seed || { x: S.x, y: S.y };
    S.path = routeUp(S.x, S.y, back.x, back.y, { stopAtEdge: true });
  }
  function finishTrailBack(a) { // resume scouting the SAME tile, discovery progress (fog) preserved
    var S = a.scout;
    if (S.resumeTile) S.tile = S.resumeTile;
    S.trailSeed = null; S.pherTrail = null; S.found = null; S.target = null; S.upPath = null;
    if (S.team) S.team.trailSeed = null;
    S.state = 'scouting';
  }
  function tapUpScout(w) { return false; } // v137: no tap any more — the trail is automatic on find (Chris, Dec 13)
  function stepScoutAnt(a, dt) { // v1 stepScout, per team leader (v128)
    var S = a.scout;
    if (!S) return;
    if (S.state === 'emerge') {
      S.alpha = clamp(S.alpha + dt / 0.4, 0, 1);
      scoutWalkSimple(S, dt, SCOUT_WALK, function () {
        S.alpha = 1;
        var team = S.team;
        if (team && team.delivering && team.holdSeed && team.members.length > 1) {
          // v128: walk back to the waiting team first, then pick the next tile together
          team.returning = true; S.state = 'return';
          S.path = routeUp(S.x, S.y, team.holdSeed.x, team.holdSeed.y, { stopAtEdge: true });
        } else scoutPick(a);
      });
      return;
    }
    if (S.state === 'return') { // v128: rejoining his team at the giant seed after delivery
      scoutWalkSimple(S, dt, SCOUT_WALK, function () { scoutPick(a); });
      return;
    }
    if (S.state === 'toHole') {
      scoutWalkSimple(S, dt, SCOUT_WALK, function () { S.state = 'goneDown'; S.ph = 0; });
      S.alpha = clamp(Math.hypot(S.x - SCOUT_HOLE_UP.x, S.y - SCOUT_HOLE_UP.y) / 12, 0, 1);
      return;
    }
    if (S.state === 'goneDown') {
      S.ph += dt;
      if (S.ph >= 0.6) {
        var drop = { x: BC.HOLE_W.x, y: BC.HOLE_W.y + 120 };
        S.state = 'down';
        S.under = { x: BC.HOLE_W.x, y: BC.HOLE_W.y, path: routeAround(BC.HOLE_W.x, BC.HOLE_W.y, drop.x, drop.y), wf: 0, flip: false, trail: [] }; // v144 emerge through black-hole door // v112: around items
        a.hidden = false; // drawn underground from here (drawKid, under pos)
      }
      return;
    }
    if (S.state === 'down') {
      scoutWalkUnder(S.under, dt);
      if (!S.under.path.length) {
        if (S.carry) { S.carry = false; scoutSeedsFound++; if (!scoutFirstSeed) scoutFirstSeed = true; } // v1: the giant seed delivered (meterFill seeds + farm unlock — counted; no farm/inventory in cp4)
        S.state = 'rest'; S.ph = 0;
        a.state = 'idle'; // home underground, drawn at the drop
      }
      return;
    }
    if (S.state === 'rest') {
      if (scoutScoutsHome) { S.ph = 0; return; } // cp4: map done — he stays home for good (rest held)
      S.ph += dt;
      if (S.ph >= 3) { S.state = 'downOut'; S.under.path = routeAround(S.under.x, S.under.y, BC.HOLE_W.x, BC.HOLE_W.y); } // v144 door
      return;
    }
    if (S.state === 'downOut') {
      scoutWalkUnder(S.under, dt);
      if (!S.under.path.length) {
        S.state = 'emerge'; S.x = SCOUT_HOLE_UP.x; S.y = SCOUT_HOLE_UP.y;
        S.path = [{ x: SCOUT_EMERGE_UP.x, y: SCOUT_EMERGE_UP.y }]; S.alpha = 0; S.under = null;
        a.hidden = true; a.state = 'out';
      }
      return;
    }
    if (S.state === 'toSeedFind') { // v137: walking to the seed he just found, to stop ON it
      scoutWalkSimple(S, dt, SCOUT_WALK, function () { var sd = S.trailSeed; if (sd) { S.x = sd.x; S.y = sd.y; } S.state = 'seedStop'; S.ph = 0; scoutFinderHeld = true; });
      return;
    }
    if (S.state === 'seedStop') { // v137: stopped ON the seed a moment, then lay the trail home — no tap, no standing around
      S.ph += dt;
      if (S.ph >= 1) beginTrailHome(a);
      return;
    }
    if (S.state === 'trailHome') { // v137: laying the pheromone cloud trail back to the mound
      scoutWalkSimple(S, dt, SCOUT_WALK, function () { finishTrailHome(a); });
      if (S.pherTrail) pherLayPuff(S.pherTrail, S.x, S.y, S);
      S.alpha = clamp(Math.hypot(S.x - SCOUT_HOLE_UP.x, S.y - SCOUT_HOLE_UP.y) / 12, 0, 1) * 0.5 + 0.5;
      return;
    }
    if (S.state === 'trailBack') { // v137: back to the tile to resume scouting where he left off
      S.alpha = clamp(S.alpha + dt / 0.4, 0, 1);
      scoutWalkSimple(S, dt, SCOUT_WALK, function () { finishTrailBack(a); });
      return;
    }
    if (S.state === 'waiting') { S.state = 'scouting'; return; } // v137: legacy parked state no longer occurs — resume instead of standing around
    // --- v1 NP5 search loop (unchanged): nearest fog in the tile, clear as he walks, tile done -> seeds -> giant or next tile ---
    var left = SCOUT_WALK * dt, guard;
    for (guard = 0; guard < 6 && left > 0 && S.state !== 'toHole'; guard++) {
      if (!S.tile) { scoutPick(a); if (S.state === 'toHole') break; continue; }
      if (!S.target) {
        var cr = S.tile, n = scoutNearestFog(cr[0], cr[1], S.x, S.y, S.team, S.slot || 0) || scoutNearestFog(cr[0], cr[1], S.x, S.y); // v128: his sector first, then help anywhere on the team tile
        if (!n) {
          if (!S.tileDone) { S.tileDone = true; scoutTileDone(cr[0], cr[1]); if (!cr[0] && !cr[1]) { S.homeDone = true; if (S.team) S.team.homeDone = true; } }
          // v1 R3-13: a scout NEVER stops for a small seed — picked up on the move at tile completion.
          var sIdx, seedsGot = 0;
          for (sIdx = scoutSmallSeedFound(); sIdx >= 0; sIdx = scoutSmallSeedFound()) {
            SCOUT_SMALL[sIdx].taken = true; S.seen.push(sIdx);
            scoutSeedsFound++; var sc = 2 + Math.floor(Math.random() * 2); scoutCoinsEarned += sc; BR.coins += sc; // v1: +1 seed, +2-3 coins to the wallet (v89: spendable via seedBalance; counted here for the later bank)
            floatCoin(S.x + seedsGot * 16, S.y - 14); // v97: green $ above the scout — he earned coins (offset per seed so two in one tile fan out instead of stacking)
            seedsGot++;
            if (!scoutFirstSeed) { scoutFirstSeed = true; } // v106 (Chris, Dec 8): the first SMALL seed NO LONGER unlocks the storage room (v101 did — SUPERSEDED). It still pays its 2-3 coins, as before; the room now comes from the 5-brain idea game, and the supply chain starts from GIANT seeds (recordSeedFound) once the room is built.
          }
          if (seedsGot) refreshMenuAfford(); // v97: the balance changed, refresh the BUILD buttons
          var foundGiant = scoutGiantFound(a);
          if (foundGiant) { startSeedFind(a, foundGiant); break; } // v137: stop on the seed, lay the pheromone trail home, resume this tile — no tap
          scoutPick(a);
          if (S.state === 'toHole') break;
          continue;
        }
        S.target = n; S.upPath = null; S.state = 'scouting'; // v113
      }
      // v113: walk the routed path around the mound/seeds/bank to the
      // target (stopAtEdge: a fog point inside an object is reached at
      // its edge — the clear radius does the rest). Fog clearing, tile
      // choice and seed rules are unchanged.
      if (!S.upPath) S.upPath = routeUp(S.x, S.y, S.target.x, S.target.y, { stopAtEdge: true });
      var wp = S.upPath[0] || S.target;
      // v125: re-route around a seed revealed mid-walk, but NEVER on an
      // exception leg (waypoint inside a clearance — the emerge->hole
      // leg to the tile centre): re-routing that leg reset the path
      // every frame and the scout oscillated at the mound forever.
      if (!upObstacles().some(function (o) { return pointInBox(wp.x, wp.y, o); }) && segBlockedUp(S.x, S.y, wp.x, wp.y)) { S.upPath = routeUp(S.x, S.y, S.target.x, S.target.y, { stopAtEdge: true }); wp = S.upPath[0] || S.target; }
      var dx = wp.x - S.x, dy = wp.y - S.y, dd = Math.hypot(dx, dy);
      if (dd > 1e-6) S.dir = Math.atan2(dy, dx);
      var st = Math.min(left, dd);
      S.x += dx / (dd || 1) * st; S.y += dy / (dd || 1) * st; left -= st;
      S.wf += st / (KSTEP * K_SIDE_AD * KW);
      if (S.tile) scoutClearFogIn(S.x, S.y, SCOUT_R, S.tile[0], S.tile[1]);
      collectSmallSeedsNear(S.x, S.y); // v128: collected on the move by whichever scout passes
      var midGiant = scoutGiantFound(a); // v137: found mid-tile (fog lifted off the seed) — stop on it now, do not finish the tile first
      if (midGiant) { startSeedFind(a, midGiant); break; }
      if (st >= dd - 1e-6) { S.upPath.shift(); if (!S.upPath.length) { S.target = null; S.upPath = null; } }
    }
  }
  // ---- scout team members (v128; replaces cp4 followers/solo) ----
  var FOLLOW_OFF = [{ dx: 16, dy: 10 }, { dx: -14, dy: 12 }, { dx: 18, dy: -8 }, { dx: -16, dy: -10 }, { dx: 12, dy: 16 }, { dx: -12, dy: 14 }, { dx: 24, dy: 18 }, { dx: -24, dy: 18 }]; // hold spots around a giant seed / the leader
  function stepFollower(a, dt) { // v128: an active team member — joins the team, explores his sector of the team tile, holds at a giant seed, comes home when the map is done
    var f = a.follow;
    if (!f || !f.team || !f.team.leader || !f.team.leader.scout) return;
    var team = f.team, lead = team.leader, S = lead.scout;
    f.alpha = clamp((f.alpha || 0) + dt / 0.4, 0, 1);
    f.tile = S.tile ? S.tile.join(',') : null;
    var beforeX = f.x, beforeY = f.y;
    function walkTo(target, stopAtEdge, done) {
      if (!f.path || !f.path.length || f.destKey !== target.x + ',' + target.y) {
        f.path = routeUp(f.x, f.y, target.x, target.y, stopAtEdge ? { stopAtEdge: true } : null); // v113/v125: around mound/seeds/bank, body and all
        f.destKey = target.x + ',' + target.y;
      }
      scoutWalkSimple(f, dt, SCOUT_WALK, function () { f.destKey = null; if (done) done(); });
    }
    if (scoutScoutsHome && team.mapDone) { // map done: come home through the hole and stay downstairs
      f.state = 'home';
      walkTo({ x: SCOUT_HOLE_UP.x, y: SCOUT_HOLE_UP.y }, false, function () {
        a.follow = null; a.hidden = false; a.x = BC.HOLE_W.x; a.y = BC.HOLE_W.y; walkAnt(a, { x: BC.HOLE_W.x, y: BC.HOLE_W.y + 120 }, function () { a.state = 'idle'; }); // v144 out the door
      });
    } else if (team.trailSeed && ['toSeedFind', 'seedStop', 'trailHome', 'trailBack'].indexOf(S.state) >= 0) {
      // v137: the whole team stops on the seed, walks the pheromone trail
      // back to the mound with the leader, then returns to resume the tile.
      f.state = 'trail';
      var toff = FOLLOW_OFF[(f.slot || 1) % FOLLOW_OFF.length];
      var tx = S.x + toff.dx, ty = S.y + toff.dy;
      if (!f.path || !f.path.length || !f.trailDest || Math.hypot(f.trailDest.x - tx, f.trailDest.y - ty) > 24) {
        f.path = routeUp(f.x, f.y, tx, ty, { stopAtEdge: true });
        f.trailDest = { x: tx, y: ty }; f.destKey = null;
      }
      scoutWalkSimple(f, dt, SCOUT_WALK, function () { f.trailDest = null; });
      if (S.state === 'trailHome') { // v155 (Chris): every scout releases pheromone clouds, not just the leader
        var tr155 = pherTrailFor(team.trailSeed.id);
        if (tr155) {
          if (f.pherCloudFor !== team.trailSeed.id) { f.pherCloudFor = team.trailSeed.id; f.lastPuff = null; pherCloudAround(tr155, f.x, f.y); }
          pherLayPuff(tr155, f.x, f.y, f);
        }
      }
    } else if (team.holdSeed && (S.state === 'waiting' || team.delivering || team.returning)) {
      // Giant seed: the team holds nearby around the seed while the finder
      // waits for the tap, carries it home, and walks back to rejoin.
      f.state = 'hold';
      var off = FOLLOW_OFF[(f.slot || 1) % FOLLOW_OFF.length];
      walkTo({ x: team.holdSeed.x + off.dx, y: team.holdSeed.y + off.dy }, true, null);
    } else if (S.tile && !S.tileDone && ['out', 'scouting', 'emerge'].indexOf(S.state) >= 0) {
      // Explore his sector of the TEAM tile. Fog clears around him as he
      // walks — that movement is the whole speedup, no time formula.
      if (f.tileKey !== f.tile) { f.tileKey = f.tile; f.target = null; f.path = []; f.destKey = null; }
      if (!f.target) {
        f.target = scoutNearestFog(S.tile[0], S.tile[1], f.x, f.y, team, f.slot || 0) || scoutNearestFog(S.tile[0], S.tile[1], f.x, f.y);
        f.path = []; f.destKey = null;
      }
      if (f.target) {
        f.state = f.state === 'join' && Math.hypot(f.x - f.target.x, f.y - f.target.y) > 40 ? 'join' : 'explore';
        walkTo(f.target, true, function () { f.target = null; });
        scoutClearFogIn(f.x, f.y, SCOUT_R, S.tile[0], S.tile[1]);
        collectSmallSeedsNear(f.x, f.y);
      } else { // his sector (and the tile) is clear — stay with the leader until the next tile
        f.state = 'explore';
        var off2 = FOLLOW_OFF[(f.slot || 1) % FOLLOW_OFF.length];
        walkTo({ x: S.x + off2.dx, y: S.y + off2.dy }, true, null);
      }
    } else {
      // Leader between tiles / heading home / resting: walk to the team
      // anchor (leader if upstairs, else the emerge spot) and wait there.
      f.state = team.mapDone ? 'homeWait' : 'join';
      var anchor = (['emerge', 'out', 'scouting', 'waiting', 'return'].indexOf(S.state) >= 0) ? { x: S.x, y: S.y } : { x: SCOUT_EMERGE_UP.x, y: SCOUT_EMERGE_UP.y };
      var off3 = FOLLOW_OFF[(f.slot || 1) % FOLLOW_OFF.length];
      walkTo({ x: anchor.x + off3.dx, y: anchor.y + off3.dy }, true, null);
    }
    f.moving = Math.hypot(f.x - beforeX, f.y - beforeY) > 0.01;
    if (f.moving && f.alpha >= 1) f.state = f.state; // state already reflects join/explore/hold/home
  }
  function startScouting(a) { // v128: join the existing scout team (cap 9), else start a new team as its leader
    walkAntToHole(a, function () {
      a.state = 'out'; a.hidden = true;
      scoutTeamPrune();
      if ((a.scout && a.scout.team) || (a.follow && a.follow.team)) return; // already on a team
      var team = null;
      for (var i = 0; i < SCOUT_TEAMS.length; i++) if (SCOUT_TEAMS[i].members.length < TEAM_MAX) { team = SCOUT_TEAMS[i]; break; }
      if (!team) {
        team = { id: ++scoutTeamSeq, leader: a, members: [a], homeDone: scoutHomeDoneAny(), holdSeed: null, delivering: false, returning: false, mapDone: false };
        SCOUT_TEAMS.push(team);
        if (!SCOUT_LEAD) SCOUT_LEAD = a;
        a.scout = { role: 'lead', state: 'emerge', x: SCOUT_HOLE_UP.x, y: SCOUT_HOLE_UP.y, dir: 0, path: [{ x: SCOUT_EMERGE_UP.x, y: SCOUT_EMERGE_UP.y }], tile: null, target: null, tileDone: false, tiles: [], seen: [], scoutPts: 1, alpha: 0, wf: 0, trail: [], carry: false, under: null, ph: 0, homeDone: team.homeDone, team: team, teamId: team.id, slot: 0, teamSize: 1 };
        if (!sfOn) { sfOn = true; scoutClearHomeTile(); scoutPlaceSmallSeeds(); }
        scoutTeamSync(team);
        return;
      }
      // Join the team upstairs — even while the leader waits on / carries
      // a giant seed (he holds with the team, never goes solo).
      team.members.push(a);
      a.follow = { team: team, teamId: team.id, slot: team.members.length - 1, teamSize: team.members.length, off: FOLLOW_OFF[(team.members.length - 1) % FOLLOW_OFF.length], state: 'join', alpha: 0, wf: 0, x: SCOUT_HOLE_UP.x, y: SCOUT_HOLE_UP.y, dir: 0, path: [], trail: [], target: null, tile: null, tileKey: null, destKey: null, moving: true };
      scoutTeamSync(team);
      // Sectors re-split for the bigger team: everyone re-targets.
      team.members.forEach(function (m) {
        if (m.scout && ['out', 'scouting'].indexOf(m.scout.state) >= 0) { m.scout.target = null; m.scout.upPath = null; }
        if (m.follow && m !== a) { m.follow.target = null; m.follow.path = []; m.follow.destKey = null; }
      });
    });
  }

  // v155: Chris's crisp seed pictures laid over the map (ported from his
  // old game cp4 drawBigSeeds — the layer was dropped when scouting was
  // rebuilt, leaving the fuzzy seed baked into map-hd.jpg showing).
  var SEED_KIND155 = {
    sunflower: { src: 'assets/seeds/seed_patch_sunflower_s12_game.png', hi: 'assets/seeds/seed_patch_sunflower_s12_hires.png', w: 219, h: 219, len: 111.9, ang: -151.2 },
    safflower: { src: 'assets/seeds/seed_patch_safflower_s01_game.png', hi: 'assets/seeds/seed_patch_safflower_s01_hires.png', w: 175, h: 175, len: 76.0, ang: -160.0 },
    corn: { src: 'assets/seeds/seed_patch_corn_s10_game.png', hi: 'assets/seeds/seed_patch_corn_s10_hires.png', w: 209, h: 209, len: 76.0, ang: 113.2 } };
  var SEED_EXACT155 = [
    { id: 's01', kind: 'safflower', x: 1739, y: 348, w: 175, h: 175 },
    { id: 's10', kind: 'corn', x: 4222, y: 4031, w: 209, h: 209 },
    { id: 's12', kind: 'sunflower', x: 3294, y: 4751, w: 219, h: 219 } ];
  var SEED_XFORM155 = [
    { id: 's02', kind: 'sunflower', cx: 2790, cy: 1314, len: 91, ang: 60.6 },
    { id: 's09', kind: 'sunflower', cx: 1992, cy: 4001, len: 76, ang: 55.1 },
    { id: 's11', kind: 'sunflower', cx: 3751, cy: 4236, len: 69, ang: -141.9 },
    { id: 's14', kind: 'sunflower', cx: 1928, cy: 5333, len: 71, ang: -159.9 },
    { id: 's15', kind: 'sunflower', cx: 3408, cy: 6177, len: 76, ang: 51.7 },
    { id: 's18', kind: 'sunflower', cx: 1896, cy: 8751, len: 91, ang: 86.3 },
    { id: 's05', kind: 'corn', cx: 2302, cy: 2559, len: 76, ang: -175.7 },
    { id: 's08', kind: 'corn', cx: 4121, cy: 3341, len: 76, ang: 79.4 } ];
  var SEED_TINT155 = {"s01":{"g":"seeds/tint/s01_game.png","h":"seeds/tint/s01_hires.png","box":[0.29371,0.40571,0.41486,0.22914],"rgb":[227,236,206]},"s02":{"g":"seeds/tint/s02_game.png","h":"seeds/tint/s02_hires.png","box":[0.27808,0.37169,0.45434,0.3],"rgb":[115,121,76]},"s05":{"g":"seeds/tint/s05_game.png","h":"seeds/tint/s05_hires.png","box":[0.389,0.31866,0.25311,0.35742],"rgb":[213,187,100]},"s08":{"g":"seeds/tint/s08_game.png","h":"seeds/tint/s08_hires.png","box":[0.389,0.31866,0.25311,0.35742],"rgb":[220,199,125]},"s09":{"g":"seeds/tint/s09_game.png","h":"seeds/tint/s09_hires.png","box":[0.27808,0.37169,0.45434,0.3],"rgb":[135,141,96]},"s10":{"g":"seeds/tint/s10_game.png","h":"seeds/tint/s10_hires.png","box":[0.389,0.31866,0.25311,0.35742],"rgb":[217,198,121]},"s11":{"g":"seeds/tint/s11_game.png","h":"seeds/tint/s11_hires.png","box":[0.27808,0.37169,0.45434,0.3],"rgb":[153,163,117]},"s12":{"g":"seeds/tint/s12_game.png","h":"seeds/tint/s12_hires.png","box":[0.27808,0.37169,0.45434,0.3],"rgb":[138,150,94]},"s14":{"g":"seeds/tint/s14_game.png","h":"seeds/tint/s14_hires.png","box":[0.27808,0.37169,0.45434,0.3],"rgb":[130,144,100]},"s15":{"g":"seeds/tint/s15_game.png","h":"seeds/tint/s15_hires.png","box":[0.27808,0.37169,0.45434,0.3],"rgb":[160,172,122]},"s18":{"g":"seeds/tint/s18_game.png","h":"seeds/tint/s18_hires.png","box":[0.27808,0.37169,0.45434,0.3],"rgb":[110,116,71]}};
  var SEED_IM155 = {}, SEED_HI155 = {}, TINT_IM155 = {}, TINT_HI155 = {};
  function seedGone155(id) { for (var i = 0; i < SCOUT_GIANTS.length; i++) if (SCOUT_GIANTS[i].id === id) return !!SCOUT_GIANTS[i].gone; return false; }
  function wantSeedHires155() { return (spp || 1) * (view && view.s || 1) >= 4; }
  function seedIm155(kind) {
    var K = SEED_KIND155[kind]; if (!K) return null;
    if (wantSeedHires155()) { if (!SEED_HI155[kind]) { SEED_HI155[kind] = new Image(); SEED_HI155[kind].src = K.hi; } if (SEED_HI155[kind].complete && SEED_HI155[kind].naturalWidth) return SEED_HI155[kind]; }
    if (!SEED_IM155[kind]) { SEED_IM155[kind] = new Image(); SEED_IM155[kind].src = K.src; }
    return SEED_IM155[kind];
  }
  function drawSeedTint155(id, x, y, w, h) {
    var t = SEED_TINT155[id]; if (!t) return;
    var im;
    if (wantSeedHires155()) { if (!TINT_HI155[id]) { TINT_HI155[id] = new Image(); TINT_HI155[id].src = 'assets/' + t.h; } im = TINT_HI155[id].complete && TINT_HI155[id].naturalWidth ? TINT_HI155[id] : null; }
    if (!im) { if (!TINT_IM155[id]) { TINT_IM155[id] = new Image(); TINT_IM155[id].src = 'assets/' + t.g; } im = TINT_IM155[id]; }
    if (im && im.complete && im.naturalWidth) ctx.drawImage(im, x + t.box[0] * w, y + t.box[1] * h, t.box[2] * w, t.box[3] * h);
  }
  function drawCrispSeeds() { // under the fog (drawn before it), over the fuzzy baked seed; a depleted seed's crisp picture disappears with it
    ctx.save(); ctx.imageSmoothingEnabled = true; try { ctx.imageSmoothingQuality = 'high'; } catch (e) {}
    SEED_EXACT155.forEach(function (rec) {
      if (seedGone155(rec.id)) return;
      var im = seedIm155(rec.kind); if (!im || !im.complete || !im.naturalWidth) return;
      ctx.drawImage(im, rec.x, rec.y, rec.w, rec.h); drawSeedTint155(rec.id, rec.x, rec.y, rec.w, rec.h);
    });
    SEED_XFORM155.forEach(function (rec) {
      if (seedGone155(rec.id)) return;
      var K = SEED_KIND155[rec.kind], im = seedIm155(rec.kind); if (!im || !im.complete || !im.naturalWidth) return;
      var sc = rec.len / K.len, rot = (rec.ang - K.ang) * Math.PI / 180;
      ctx.save(); ctx.translate(rec.cx, rec.cy); ctx.rotate(rot); ctx.scale(sc, sc);
      ctx.drawImage(im, -K.w / 2, -K.h / 2, K.w, K.h); drawSeedTint155(rec.id, -K.w / 2, -K.h / 2, K.w, K.h); ctx.restore();
    });
    ctx.restore();
  }
  function drawUpScout(now) { // v1 drawUp: small seeds, then the scouts AND the soldier(s), then the surface fog over the map
    // v128 (Chris, Dec 12): mound depth — ants behind the mound (feet above
    // its foot, over its span) draw first and the mound is redrawn over
    // them; ants in front draw after. Entering/leaving at the hole itself
    // always draws in front (he is in the doorway, not behind the mound).
    var upEntries = []; // {behind, runner, fn}
    function upDraw(behind, runner) { upEntries.forEach(function (e) { if (e.behind === behind && e.runner === runner) e.fn(); }); }
    // v52: the soldier patrols UPSTAIRS — drawn here alongside the scouts,
    // whether or not any scout has switched the surface fog on yet.
    for (var s0 = 0; s0 < ANTS.length; s0++) {
      var sa = ANTS[s0];
      if (sa.job !== 'soldier' || !sa.guard) continue;
      var G = sa.guard;
      if (G.wait > 0) continue;
      upEntries.push({ behind: moundBehind(G.x, G.y), runner: false, fn: (function (G) { return function () {
        ctx.save(); ctx.globalAlpha *= (G.alpha == null ? 1 : G.alpha);
        drawKidWalk('side_' + pad2n(Math.floor(G.wf) % 16) + '.png', G.x, G.y, Math.cos(G.dir || 0) < 0, 1); // v53: walking size = queen walking size
        ctx.restore();
      }; })(G) });
    }
    if (!sfOn) { drawCrispSeeds(); drawGoneGiants(); upDraw(false, false); return; } // v163: crisp seeds upstairs ALWAYS — before the first scout sfOn is false and only the fuzzy baked seed showed (Chris Dec 20 photo). v136: no mound occlusion upstairs
    var i, j, a;
    ctx.save(); ctx.fillStyle = '#8a5a2b'; ctx.strokeStyle = '#3b2410'; ctx.lineWidth = 0.4; // v1 drawUpSeeds (placeholder seed shape)
    for (i = 0; i < SCOUT_SMALL.length; i++) {
      var sm = SCOUT_SMALL[i];
      if (sm.taken || scoutFogAt(sm.x, sm.y) > 128) continue;
      ctx.beginPath(); ctx.ellipse(sm.x, sm.y, 2.2, 1.5, 0.4, 0, 7); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    drawCrispSeeds(); // v155: Chris's crisp seed pictures over the fuzzy baked ones
    drawGoneGiants(); // v108: a depleted giant seed is GONE — bare ground where it lay
    for (j = 0; j < ANTS.length; j++) { // v128: scout team leaders + members, grown-ant size
      a = ANTS[j];
      if (a.job !== 'scout') continue;
      if (a.scout) {
        var S = a.scout;
        if (['emerge', 'out', 'scouting', 'waiting', 'toHole', 'toSeedFind', 'seedStop', 'trailHome', 'trailBack'].indexOf(S.state) < 0) continue; // v137: trail states draw upstairs
        var atHole = (S.state === 'emerge' || S.state === 'toHole') && Math.hypot(S.x - SCOUT_HOLE_UP.x, S.y - SCOUT_HOLE_UP.y) < 26;
        upEntries.push({ behind: !atHole && moundBehind(S.x, S.y), runner: false, fn: (function (a, S) { return function () {
          var walking = S.state !== 'waiting' && S.state !== 'seedStop'; // v137: stopped ON the seed = idle
          var frame = walking ? 'side_' + pad2n(Math.floor(S.wf) % 16) + '.png' : 'idle_' + pad2n(IDLE_PLAY[Math.floor((QT + a.ph) * IDLE_FPS) % IDLE_PLAY.length]) + '.png';
          ctx.save(); ctx.globalAlpha *= (S.alpha == null ? 1 : S.alpha);
          if (walking) drawKidWalk(frame, S.x, S.y, Math.cos(S.dir || 0) < 0, 1); // v53: walking size = queen walking size
          else drawKidSprite(frame, S.x, S.y, Math.cos(S.dir || 0) < 0, 1); // waiting: idle, v1 scale
          ctx.restore();
          if (S.carry) { ctx.save(); ctx.fillStyle = '#8a5a2b'; ctx.strokeStyle = '#3b2410'; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.ellipse(S.x, S.y - 12, 2.2, 1.5, 0.4, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); } // v1: the carried seed over him
        }; })(a, S) });
      } else if (a.follow) {
        var f = a.follow;
        upEntries.push({ behind: moundBehind(f.x, f.y), runner: false, fn: (function (f) { return function () {
          var moving = !!f.moving; // v128: team member walk cycle only while actually moving
          ctx.save(); ctx.globalAlpha *= (f.alpha == null ? 1 : f.alpha);
          if (moving) drawKidWalk('side_' + pad2n(Math.floor(f.wf) % 16) + '.png', f.x, f.y, Math.cos(f.dir || 0) < 0, 1); // v53: walking size = queen walking size
          else drawKidSprite('idle_00.png', f.x, f.y, Math.cos(f.dir || 0) < 0, 1); // idle, v1 scale
          ctx.restore();
        }; })(f) });
      }
    }
    for (var sj = 0; sj < ANTS.length; sj++) { // v111 (Chris, Dec 12): runners draw AFTER the surface fog, so a Runner upstairs is visible wandering his tile even before any Scout has cleared the fog / found a seed
      var sa2 = ANTS[sj];
      if (sa2.job !== 'runner' || !sa2.supply || !sa2.hidden) continue;
      var SP = sa2.supply;
      if (['toSeed', 'load', 'toHoleUp', 'down', 'wander'].indexOf(SP.state) < 0) continue; // v108: a wandering ant (no chain) walks his tile outside too
      var runnerAtHole = SP.state === 'down' || (SP.state === 'toHoleUp' && Math.hypot(SP.x - SCOUT_HOLE_UP.x, SP.y - SCOUT_HOLE_UP.y) < 26);
      upEntries.push({ behind: !runnerAtHole && moundBehind(SP.x, SP.y), runner: true, fn: (function (SP) { return function () {
        var moving = SP.state === 'toSeed' || SP.state === 'toHoleUp' || SP.state === 'wander';
        ctx.save(); ctx.globalAlpha *= (SP.alpha == null ? 1 : SP.alpha);
        if (moving) drawKidWalk('side_' + pad2n(Math.floor(SP.wf) % 16) + '.png', SP.x, SP.y, Math.cos(SP.dir || 0) < 0, 1); // v53: walking size = queen walking size
        else drawKidSprite('idle_00.png', SP.x, SP.y, Math.cos(SP.dir || 0) < 0, 1); // loading at the seed, or pausing at the hole: idle
        ctx.restore();
        if (SP.carrying) { ctx.save(); ctx.fillStyle = '#8a5a2b'; ctx.strokeStyle = '#3b2410'; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.ellipse(SP.x, SP.y - 12, 2.2, 1.5, 0.4, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); } // the mini piece he carries, over his head like the scout's carried seed
      }; })(SP) });
    }
    upDraw(false, false); // v136: ants walk AROUND the mound (v113) — no occlusion redraw
    var fc = sfFogCanvas(now); // v1 drawUp: the fog over the map (NP5 fog of war)
    if (fc) { ctx.save(); ctx.globalAlpha = SCOUT_FOG_ALPHA; ctx.imageSmoothingEnabled = true; ctx.drawImage(fc, 0, 0, SF_FW * SCOUT_FC, SF_FH * SCOUT_FC); ctx.restore(); }
    drawPheromoneTrails(now); // v137: cloud trail over the fog so the player sees the path the runners follow
    upDraw(false, true); // v136: runners keep v111 after-fog visibility; no mound occlusion
  }
  function drawPheromoneTrails(now) { // v137: Chris's old-game pheromone cloud (NP5 pherDraw ported) — GREEN radial puffs that DISSIPATE in 2 s; route remembered invisibly for runners, no permanent trail painted
    for (var i = 0; i < PHER_TRAILS.length; i++) {
      var tr = PHER_TRAILS[i];
      for (var j = 0; j < tr.puffs.length; j++) {
        var pf = tr.puffs[j], u = (QT - pf.t) / PHER_FADE_S;
        if (u < 0 || u >= 1) continue; // dissipated
        var a = Math.pow(Math.sin(Math.PI * u), 1.5) * 0.55, r = (22 + 10 * u) * PHER_WALK_K * (pf.cloud ? 1 : 0.55);
        ctx.save();
        var g = ctx.createRadialGradient(pf.x, pf.y, 0, pf.x, pf.y, r);
        g.addColorStop(0, 'rgba(' + pf.c + ',' + a.toFixed(3) + ')');
        g.addColorStop(1, 'rgba(' + pf.c + ',0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(pf.x, pf.y, r, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
  }
  // ---- v101: THE BIG REDESIGN — the supply chain (Chris, Dec 6) ----
  // When the scout finds a seed, the player builds a STORAGE ROOM (cube
  // tab, underground) and the CHALKBOARD appears in the hammer tab, FREE.
  // The chalkboard trains an adult ant into a SUPPLY CHAIN ant. His job:
  // go back and forth from the seed to the storage room, carrying seed
  // pieces, making a little pile of seed balls in the centre of the room,
  // until the room reaches its limit (100 pieces). When a room is full the
  // player must build another storage room. One wild seed = 100 mini
  // pieces; one storage room holds 100 — a fully-harvested seed fills
  // exactly one room.
  // The seed he serves is his job (a route: that seed <-> the storage
  // room). v108 (Chris, Dec 11) refines the v101 "forever job": when his
  // seed is depleted (100 pieces taken — it disappears from the map), he
  // moves on to a different supply chain; if none exists he walks about
  // his tile outside with no purpose until a new seed is discovered, then
  // resumes the new chain. Assignment (Chris, Dec 6): each newly discovered
  // seed gets ONE supply chain ant FORCED to it — a minimum of one forced
  // action per seed. After every discovered seed has its ant, additional
  // supply chain ants RANDOMLY pick which seed to serve. The same pattern
  // as the v97 first-use showcase, applied to seeds.
  // The supply sources are the GIANT seeds (SCOUT_GIANTS) — the big seeds
  // lying in the wild that the scout stops on. A giant becomes a source
  // the moment the scout parks on it (recordSeedFound, from
  // parkScoutAtSeed). The storage room itself unlocks earlier, from the
  // 5-brain idea game (v106 — v101 unlocked it on the first SMALL seed
  // collected, SUPERSEDED). The ant ferries one piece per round
  // trip: out to the seed, back to the hole, down to a room with space,
  // deposit, repeat. He reuses the scout's emerge path (SCOUT_HOLE_UP /
  // SCOUT_EMERGE_UP) and the normal walkAnt underground legs, so the
  // camera and the up/down mechanism are untouched (CAMERA LAW).
  var SEED_PIECES = 100; // one wild seed = 100 mini pieces (Chris, Dec 6)
  var ROOM_CAPACITY = 100; // one storage room holds 100 mini pieces
  var SUPPLY_SEEDS = []; // {id, kind, x, y, piecesLeft, antId} — discovered giant seeds
  var SUPPLY_LOAD_S = 1, SUPPLY_UNLOAD_S = 1; // pause to pick up / put down one piece
  function supplySeedById(id) { for (var i = 0; i < SUPPLY_SEEDS.length; i++) if (SUPPLY_SEEDS[i].id === id) return SUPPLY_SEEDS[i]; return null; }
  function depleteSupplySeed(rec) { // v108 (Chris, Dec 11): 100 pieces taken — the wild seed is GONE, it disappears from the map and is no longer a supply source
    if (!rec) return;
    for (var i = 0; i < SCOUT_GIANTS.length; i++) {
      if (SCOUT_GIANTS[i].id === rec.id) { SCOUT_GIANTS[i].gone = true; break; }
    }
    rec.antId = null; // no ant serves a gone seed (the carrier keeps his piece and reassigns after unloading)
    PHER_TRAILS = PHER_TRAILS.filter(function (t) { return t.seedId !== rec.id; }); // v137: seed gone — its pheromone trail fades with it
  }
  function drawGoneGiants() { // v108: a depleted giant seed is GONE — bare ground where it lay (the seed is baked into the map image, so cover it with a soft earth patch)
    for (var i = 0; i < SCOUT_GIANTS.length; i++) {
      var g = SCOUT_GIANTS[i]; if (!g.gone) continue;
      if (scoutFogAt(g.x, g.y) > 128) continue; // still fogged — the map hides it anyway
      var R = 110;
      var gr = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, R);
      gr.addColorStop(0, 'rgba(124,112,76,0.9)');
      gr.addColorStop(0.7, 'rgba(124,112,76,0.55)');
      gr.addColorStop(1, 'rgba(124,112,76,0)');
      ctx.save(); ctx.fillStyle = gr;
      ctx.beginPath(); ctx.ellipse(g.x, g.y, R, R * 0.72, 0, 0, 7); ctx.fill();
      ctx.restore();
    }
  }
  function seedsNeedingAnt() { return SUPPLY_SEEDS.filter(function (s) { return s.piecesLeft > 0 && !s.antId && s.trailReady; }); } // v137: runners wait for the pheromone trail
  function recordSeedFound(seed) { // the scout just parked on a giant seed — it becomes a supply source with 100 pieces
    if (!seed || !seed.id) return null;
    for (var i = 0; i < SUPPLY_SEEDS.length; i++) if (SUPPLY_SEEDS[i].id === seed.id) return SUPPLY_SEEDS[i]; // already known (a second scout parking on the same giant)
    var rec = { id: seed.id, kind: seed.kind || 'seed', x: seed.x, y: seed.y, piecesLeft: SEED_PIECES, antId: null, trailReady: !seed.trailStarted } // v137: gated only when scouts are laying the trail; direct registration (no trail) is ready; // v137: trailReady when the scouts finish laying the trail
    SUPPLY_SEEDS.push(rec);
    // A seed with no supply ant gets one FORCED: any trained supply ant
    // waiting for a seed takes it now (each waiting ant takes the next
    // seed still waiting, so two seeds found at once get two ants).
    // v108: a WANDERING ant (no chain — walking his tile outside) is
    // assigned too, and resumes the supply on the new seed.
    if (rec.trailReady) activateSupplyTrail(rec.id); // no trail being laid (direct registration): runners take it now
    return rec; // v137: otherwise assignment happens in activateSupplyTrail, once the trail reaches the mound — runners follow the pheromones, they do not head out before the trail exists
  }
  function activateSupplyTrail(seedId) { // v137: trail laid to the mound — waiting/wandering runners now take the seed, following the pheromones
    var rec = supplySeedById(seedId); if (!rec) return;
    rec.trailReady = true;
    for (var j = 0; j < ANTS.length; j++) {
      var a = ANTS[j];
      if (a.job === 'runner' && a.supply && !a.supply.seedId && (a.supply.state === 'wait' || a.supply.state === 'wander') && assignSupplySeed(a)) supplyToSeed(a);
    }
  }
  function trailPathToSeed(S, seed) { // v137: mound -> seed ALONG the pheromone puffs (reversed), stopping at the seed's edge to load
    var tr = pherTrailFor(seed.id);
    if (!tr || !tr.puffs.length) return null;
    var pts = [];
    for (var i = tr.puffs.length - 1; i >= 0; i--) {
      var pf = tr.puffs[i];
      if (Math.hypot(pf.x - seed.x, pf.y - seed.y) < 66) continue; // load at the edge, never walk onto the seed
      pts.push({ x: pf.x, y: pf.y });
    }
    if (!pts.length) return null;
    var head = routeUp(S.x, S.y, pts[0].x, pts[0].y); // get to the trail's mound end first
    return head.concat(pts);
  }
  function trailPathToHole(S, seed) { // v137: seed -> mound along the puffs, then in at the hole
    var tr = seed && pherTrailFor(seed.id);
    if (!tr || !tr.puffs.length) return null;
    var pts = tr.puffs.map(function (pf) { return { x: pf.x, y: pf.y }; });
    pts.push({ x: SCOUT_HOLE_UP.x, y: SCOUT_HOLE_UP.y });
    return pts;
  }
  function assignSupplySeed(a) { // the v101 assignment rule (see the header): forced first, random after
    if (!a.supply) return false;
    var needy = seedsNeedingAnt();
    var pick = null;
    if (needy.length) pick = needy[0]; // FORCED: the first discovered seed still waiting for its ant
    else {
      var live = SUPPLY_SEEDS.filter(function (s) { return s.piecesLeft > 0 && s.trailReady; }); // v137
      if (live.length) pick = live[Math.floor(Math.random() * live.length)]; // every seed has its ant — pick randomly
    }
    if (!pick) return false;
    pick.antId = a.id;
    a.supply.seedId = pick.id;
    return true;
  }

  // v155 (Chris, Dec 19): MESSY SEEDS. With no storage room (or none with
  // space) a Runner brings his piece inside and drops it randomly in the
  // base, making a messy area. Once a storage room is built, Runners
  // carry the messy pieces into it until the base is clean. Deleting a
  // storage room leaves its organized pile on the floor as an obstacle:
  // no item and no other room can be built on it — only another storage
  // room there clears it back into a neat pile.
  var SEED_MESS = []; // {x, y, claimedBy} loose pieces dropped inside
  var SEED_PILES = []; // {cx, cy, floorY, pieces} organized pile left by a deleted storage room
  function messyUnclaimed() { return SEED_MESS.filter(function (m) { return !m.claimedBy; }); }
  function messyDropPoint() { // a random spot on cleared floor, not inside an item/room/elevator
    var cells = HEX_GRID.filter(function (c) { return clearedCells[c.k]; });
    for (var tries = 0; tries < 40 && cells.length; tries++) {
      var cell = cells[Math.floor(Math.random() * cells.length)];
      var x = cell.x + (Math.random() - 0.5) * HEXW * 0.72;
      var y = cell.y + (Math.random() - 0.5) * HEXW * 0.62;
      if (hexDist(x, y, cell.x, cell.y, HEXW) > -6) continue;
      if (rectOverlapsElevator(x, y, 8, 8)) continue;
      var inside = false;
      for (var i = 0; i < placed.length; i++) { var pr = placedRect(placed[i]); if (x > pr.x0 - 4 && x < pr.x1 + 4 && y > pr.y0 - 4 && y < pr.y1 + 4) { inside = true; break; } }
      if (!inside) return { x: x, y: y };
    }
    return { x: BC.HOLE_W.x + 30, y: BC.HOLE_W.y + 130 };
  }
  function supplyNextJob(a) { // after a drop/deposit: clean the mess first, else his seed chain, else wander
    var S = a.supply;
    if (messyUnclaimed().length && supplyRoomWithSpace()) { supplyCleanMessy(a); return; }
    var sd = supplySeedById(S.seedId);
    if (!sd || sd.piecesLeft <= 0) {
      if (sd) sd.antId = null;
      S.seedId = null;
      if (!assignSupplySeed(a)) { supplyToWander(a); return; }
    }
    supplyToSeed(a);
  }
  function supplyDropMessy(a) { // walk to a random spot inside and drop the piece he carries
    var S = a.supply; if (!S) return;
    var pt = messyDropPoint();
    S.state = 'toMessyDrop'; S.messySource = false;
    walkAnt(a, pt, function () { S.state = 'messyDrop'; S.waitUntil = QT + SUPPLY_UNLOAD_S; });
  }
  function supplyCleanMessy(a) { // claim one messy piece and carry it to a storage room
    var S = a.supply; if (!S) return false;
    var room = supplyRoomWithSpace(); if (!room) return false;
    var best = null, bd = Infinity;
    messyUnclaimed().forEach(function (m) { var d = Math.hypot(m.x - a.x, m.y - a.y); if (d < bd) { bd = d; best = m; } });
    if (!best) return false;
    best.claimedBy = a.id; S.messyPiece = best;
    if (a.hidden) { // upstairs wandering: come in the hole first, then pick it up
      S.state = 'toHoleUp'; S.afterDown = 'messyPick';
      S.path = routeUp(S.x, S.y, SCOUT_HOLE_UP.x, SCOUT_HOLE_UP.y);
      return true;
    }
    S.state = 'toMessyPick';
    walkAnt(a, { x: best.x, y: best.y }, function () { S.state = 'messyPick'; S.waitUntil = QT + SUPPLY_LOAD_S; });
    return true;
  }
  function wakeMessyRunners() { // a storage room just built: waiting/wandering runners start cleaning
    ANTS.forEach(function (a) {
      if (a.job !== 'runner' || !a.supply) return;
      if (['wait', 'wander', 'waitRoom'].indexOf(a.supply.state) >= 0 && messyUnclaimed().length && supplyRoomWithSpace()) supplyCleanMessy(a);
    });
  }
  function leaveSeedPile(p) { // deleted storage room: organized pile stays as an obstacle
    if (!p || !(p.pieces > 0)) return;
    var im = IMGS[p.id], h = (im && im.naturalWidth) ? p.w * im.naturalHeight / im.naturalWidth : p.w * 0.8;
    SEED_PILES.push({ cx: p.cx, cy: p.floorY - h * 0.42, floorY: p.floorY, pieces: p.pieces });
  }
  function absorbSeedPile(pp) { // storage room built on a leftover pile: pile becomes its neat pile again
    for (var i = SEED_PILES.length - 1; i >= 0; i--) {
      var pile = SEED_PILES[i];
      if (Math.hypot(pile.cx - pp.cx, pile.cy - (pp.floorY - itemH(itemById(pp.id)) / 2)) > HEXW * 0.75) continue;
      var take = Math.min(ROOM_CAPACITY - (pp.pieces || 0), pile.pieces);
      if (take > 0) { pp.pieces = (pp.pieces || 0) + take; pile.pieces -= take; }
      if (pile.pieces <= 0) SEED_PILES.splice(i, 1);
    }
  }
  function drawSeedPileAt(cx, cy, pieces) {
    if (pieces <= 0) return;
    var spec = supplyPileSpec(pieces), n = spec.n, sc = spec.s;
    ctx.save(); ctx.fillStyle = '#8a5a2b'; ctx.strokeStyle = '#3b2410'; ctx.lineWidth = 0.4;
    for (var i = 0; i < n; i++) {
      var ang = i * 2.399, rad = (4 + 9 * Math.sqrt(i / Math.max(n, 1))) * sc;
      var x = cx + Math.cos(ang) * rad, y = cy + Math.sin(ang) * rad * 0.7 - (1 - i / Math.max(n, 1)) * 4 * sc;
      ctx.beginPath(); ctx.ellipse(x, y, 2.6 * sc, 1.8 * sc, 0.4, 0, 7); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
  function drawSeedMessAndPiles() { // messy pieces scattered + leftover organized piles, on the floor
    ctx.save(); ctx.fillStyle = '#8a5a2b'; ctx.strokeStyle = '#3b2410'; ctx.lineWidth = 0.4;
    SEED_MESS.forEach(function (m) { ctx.beginPath(); ctx.ellipse(m.x, m.y, 2.6, 1.8, 0.4, 0, 7); ctx.fill(); ctx.stroke(); });
    ctx.restore();
    SEED_PILES.forEach(function (pile) { drawSeedPileAt(pile.cx, pile.cy, pile.pieces); });
  }
  function supplyRoomWithSpace() { // the first built storage room with room left (placement order)
    for (var i = 0; i < placed.length; i++) { var p = placed[i]; if ((p.id === 'storageroom' || p.id === 'foodstorage') && !p.building && (p.pieces || 0) < ROOM_CAPACITY) return p; } // v137: Food Storage acts like a storage room
    return null;
  }
  function startSupply(a) { // a chalkboard graduate becomes a supply chain ant — his chain is his job (v108: not forever — he moves on when that seed is depleted)
    a.supply = { seedId: null, state: 'wait', x: SCOUT_HOLE_UP.x, y: SCOUT_HOLE_UP.y, path: [], wf: 0, dir: 0, alpha: 1, trail: [], carrying: false, waitUntil: 0, roomUid: null, ph: 0 };
    if (messyUnclaimed().length && supplyRoomWithSpace() && supplyCleanMessy(a)) return; // v155: clean the mess first
    if (!assignSupplySeed(a)) { supplyToWander(a); return; } // no discovered seed yet — he walks his tile outside with no purpose until the scout finds one; recordSeedFound assigns him then
    supplyToSeed(a);
  }
  function supplyWanderPoint() { // v108: a random point on the home surface tile (the mound's tile — the supply route's tile), where a chainless ant walks about with no purpose
    var t = scoutTileRect(0, 0), m = 60, p = null, obs = upObstacles();
    for (var tries = 0; tries < 12; tries++) {
      p = {
        x: t.x0 + m + Math.random() * Math.max(1, (t.x1 - t.x0) - 2 * m),
        y: t.y0 + m + Math.random() * Math.max(1, (t.y1 - t.y0) - 2 * m)
      };
      var inside = false;
      for (var i = 0; i < obs.length; i++) if (pointInBox(p.x, p.y, obs[i])) { inside = true; break; } // v113: not inside the mound/a seed/the bank
      if (!inside) break;
    }
    return p;
  }
  function supplyToWander(a) { // v108 (Chris, Dec 11): no supply chain — walk about his tile outside with no purpose until a new seed is discovered, then resume the new chain
    var S = a.supply; if (!S) return;
    S.seedId = null; S.carrying = false;
    if (a.hidden) { // already upstairs (his seed ran out while he stood on it) — wander from here
      S.state = 'wander';
      var wp0 = supplyWanderPoint(); S.path = routeUp(S.x, S.y, wp0.x, wp0.y); // v113: around mound/seeds/bank
      return;
    }
    S.state = 'toWanderHole';
    walkAntToHole(a, function () {
      a.state = 'out'; a.hidden = true; // upstairs now — drawn by drawUpScout, never underground
      S.x = SCOUT_HOLE_UP.x; S.y = SCOUT_HOLE_UP.y; S.alpha = 0;
      var wp1 = supplyWanderPoint(); S.path = routeUp(S.x, S.y, wp1.x, wp1.y); // v113: out at the emerge spot, around the mound
      S.state = 'wander';
    });
  }
  function supplyToSeed(a) { // walk underground to the hole, emerge, walk out to his seed
    var S = a.supply; if (!S) return;
    if (!S.seedId) { supplyToWander(a); return; } // no seed assigned — walk his tile outside with no purpose
    var seed = supplySeedById(S.seedId);
    if (!seed || seed.piecesLeft <= 0) { S.seedId = null; supplyToWander(a); return; } // his seed is gone — walk outside until a new one is found
    if (a.hidden) { // already upstairs (wandering, or standing on a depleted seed) — walk straight to the new seed, no underground leg
      S.state = 'toSeed';
      S.path = trailPathToSeed(S, seed) || routeUp(S.x, S.y, seed.x, seed.y, { stopAtEdge: true }); // v137: follow the pheromone trail; v113 route as fallback
      S.alpha = 1;
      return;
    }
    S.state = 'toHoleDown';
    walkAntToHole(a, function () {
      a.state = 'out'; a.hidden = true; // upstairs now — drawn by drawUpScout, never underground
      S.x = SCOUT_HOLE_UP.x; S.y = SCOUT_HOLE_UP.y; S.alpha = 0;
      S.path = trailPathToSeed(S, seed) || routeUp(S.x, S.y, seed.x, seed.y, { stopAtEdge: true }); // v137: out of the mound, follow the pheromones to the seed
      S.state = 'toSeed';
    });
  }
  function supplyToRoom(a) { // walk back to the hole with his piece, then down to a room with space
    var S = a.supply; if (!S) return;
    S.state = 'toHoleUp';
    S.path = trailPathToHole(S, supplySeedById(S.seedId)) || routeUp(S.x, S.y, SCOUT_HOLE_UP.x, SCOUT_HOLE_UP.y); // v137: back along the pheromone trail, in at the hole
  }
  function stepSupplyAnt(a, dt) { // one supply ant's round trip, stepped from stepTrade
    var S = a.supply; if (!S) return;
    if (S.state === 'wait') { // no seed yet — recordSeedFound assigns him the moment one is discovered; the tick check is a backup
      if (messyUnclaimed().length && supplyRoomWithSpace()) { supplyCleanMessy(a); return; } // v155
      if (S.seedId) supplyToSeed(a);
      return;
    }
    if (S.state === 'waitRoom') { // legacy state: clean the mess or resume his chain
      if (messyUnclaimed().length && supplyRoomWithSpace()) { supplyCleanMessy(a); return; }
      if (supplyRoomWithSpace()) supplyToSeed(a);
      return;
    }
    if (S.state === 'messyDrop') { // v155: dropping his piece in the messy area
      if (QT < S.waitUntil) return;
      SEED_MESS.push({ x: a.x + (Math.random() - 0.5) * 6, y: a.y + (Math.random() - 0.5) * 4, claimedBy: null });
      S.carrying = false;
      supplyNextJob(a);
      return;
    }
    if (S.state === 'messyPick') { // v155: picking a messy piece up to carry it to storage
      if (QT < S.waitUntil) return;
      var mp = S.messyPiece, mi = SEED_MESS.indexOf(mp);
      if (mi >= 0) SEED_MESS.splice(mi, 1);
      S.messyPiece = null; S.carrying = true; S.messySource = true;
      var mroom = supplyRoomWithSpace();
      if (!mroom) { supplyDropMessy(a); return; } // room filled/deleted meanwhile — drop it messy again
      S.roomUid = mroom.uid; S.state = 'toRoom';
      walkAnt(a, { x: mroom.cx, y: mroom.floorY }, function () { S.state = 'unload'; S.waitUntil = QT + SUPPLY_UNLOAD_S; });
      return;
    }
    if (S.state === 'wander') { // v108: no supply chain — walking his tile outside with no purpose; a new seed pulls him back (recordSeedFound -> supplyToSeed)
      if (messyUnclaimed().length && supplyRoomWithSpace()) { supplyCleanMessy(a); return; } // v155: storage built — come clean the mess
      if (S.seedId) { supplyToSeed(a); return; } // assigned while wandering (backup — recordSeedFound calls supplyToSeed directly)
      scoutWalkSimple(S, dt, AD_SPEED, function () { var wp2 = supplyWanderPoint(); S.path = routeUp(S.x, S.y, wp2.x, wp2.y); }); // v113
      S.alpha = clamp(S.alpha + dt / 0.4, 0, 1);
      return;
    }
    if (S.state === 'toSeed') {
      if (!S.carrying && messyUnclaimed().length && supplyRoomWithSpace()) { supplyCleanMessy(a); return; } // v155: storage built — clean the mess before fetching more
      scoutWalkSimple(S, dt, AD_SPEED, function () { S.state = 'load'; S.waitUntil = QT + SUPPLY_LOAD_S; });
      S.alpha = clamp(S.alpha + dt / 0.4, 0, 1);
      return;
    }
    if (S.state === 'load') { // picking up one mini piece at the seed
      if (QT < S.waitUntil) return;
      var seed = supplySeedById(S.seedId);
      if (!seed || seed.piecesLeft <= 0) { supplyToWander(a); return; } // v108: the seed ran out while he walked here (another ant finished it) — he walks his tile outside with no purpose until a new seed is found
      seed.piecesLeft--;
      if (seed.piecesLeft <= 0) depleteSupplySeed(seed); // v108: the 100th piece is taken — the seed is GONE from the map
      S.carrying = true;
      supplyToRoom(a);
      return;
    }
    if (S.state === 'toHoleUp') {
      scoutWalkSimple(S, dt, AD_SPEED, function () { S.state = 'down'; S.ph = 0; });
      S.alpha = clamp(Math.hypot(S.x - SCOUT_HOLE_UP.x, S.y - SCOUT_HOLE_UP.y) / 12, 0, 1);
      return;
    }
    if (S.state === 'down') { // the 0.6 s pause at the hole (the scout's goneDown), then downstairs
      S.ph += dt;
      if (S.ph < 0.6) return;
      a.hidden = false; // drawn underground from here (drawKid, under pos)
      a.x = BC.HOLE_W.x; a.y = BC.HOLE_W.y; // v144 emerge through black-hole door, walkAnt routes out
      if (S.afterDown === 'messyPick') { // v155: came in to clean a messy piece
        S.afterDown = null; S.state = 'toMessyPick';
        var bmp = S.messyPiece;
        if (!bmp || SEED_MESS.indexOf(bmp) < 0) { S.messyPiece = null; supplyNextJob(a); return; }
        walkAnt(a, { x: bmp.x, y: bmp.y }, function () { S.state = 'messyPick'; S.waitUntil = QT + SUPPLY_LOAD_S; });
        return;
      }
      var room = supplyRoomWithSpace();
      S.state = 'toRoom';
      if (!room) { supplyDropMessy(a); return; } // v155: no storage room with space — drop it in the messy area inside
      S.roomUid = room.uid;
      walkAnt(a, { x: room.cx, y: room.floorY }, function () { S.state = 'unload'; S.waitUntil = QT + SUPPLY_UNLOAD_S; });
      return;
    }
    if (S.state === 'unload') { // putting his piece on the pile in the room
      if (QT < S.waitUntil) return;
      var rm = placedByUid(S.roomUid);
      if (!rm || (rm.pieces || 0) >= ROOM_CAPACITY) rm = supplyRoomWithSpace(); // his room filled (or was erased) while he walked — use another with space
      if (!rm) { supplyDropMessy(a); return; } // v155: every room full/gone — drop it in the messy area
      rm.pieces = (rm.pieces || 0) + 1;
      if (rm.id === 'foodstorage' && rm.pieces >= ROOM_CAPACITY) roomBonus(rm.cx, rm.floorY - 40); // v137: +$1 when the Food Storage fills (its completed cycle)
      S.carrying = false; S.messySource = false;
      S.roomUid = rm.uid;
      supplyNextJob(a); // v155: clean messy pieces first, else back out for the next piece
      return;
    }
    // 'toHoleDown' and 'toRoom' are driven by walkAnt callbacks, not here.
  }
  function supplyPileSpec(pieces) { // v108 (Chris, Dec 11): the pile VISIBLY grows — a tiny speck at 1 piece, a full pile at 100 (one wild seed = one full room)
    var f = Math.max(0, Math.min(1, (pieces || 0) / ROOM_CAPACITY));
    var n = pieces > 0 ? Math.max(1, Math.round(28 * f)) : 0; // ball count grows with the pieces
    var s = 0.35 + 0.65 * f; // the pile's scale — a speck at 1 piece, full size at 100
    return { n: n, s: s, f: f };
  }
  function drawSupplyPile(p) { // the little pile of seed balls growing in the centre of a storage room (drawn in drawUnderground, after the placed items)
    var pieces = p.pieces || 0;
    if (pieces <= 0 || p.building) return;
    var im = IMGS[p.id];
    if (!im || !im.naturalWidth) return;
    var h = p.w * im.naturalHeight / im.naturalWidth;
    var cx = p.cx, cy = p.floorY - h * 0.42; // the room's centre, left clear by the picture (crates and barrels sit around the edges)
    drawSeedPileAt(cx, cy, pieces); // v108 pile grows with pieces; v155 shared with leftover piles
  }
  // ---- CHECKPOINT 7: WEEDER + GARDEN + ACCOUNTANT (Chris, Dec 11) ----
  // Weeder: bonsai-trained. With no Garden space he auto-claims the next
  // available hexagon (cleared AND empty), rakes it while vegetation grows,
  // and farms it through the same four clicks as a Garden quarter, but
  // far slower (v159). Garden room: $10, player-chosen hexagon (v108 room
  // placement), 4 boxes, max 4 weeders, one cycle per quadrant.
  // Building a Garden pulls plot weeders into its boxes and their plots
  // fade; a full Garden sends a new weeder to a random available plot.
  // v159 (Chris, Dec 20): Garden 5 min/stage, +35 food +$1; auto-plot
  // 20 min/stage, +10 food, no money — the room is much faster/better.
  var WEED_PLOT_STAGE_S = 1200, WEED_PLOT_S = WEED_PLOT_STAGE_S, GARDEN_S = 300, GARDEN_MAX = 4;
  var WEED_PLOT_REWARD = { food: 10, water: 0, money: 0 };
  var GARDEN_REWARD_PER_ANT = { food: 3, water: 3, money: 2 };
  var WEED_PLOTS = []; // {id, antId, cellK, x, y, stage, t, ready, working, dirt, collectUntil, growth, fading, fade}
  var weedPlotN = 0;
  // v136 (Chris, Dec 13): ONE GIANT GARDEN BED (garden-room-v136.png,
  // hexagon-shaped, filling the room) instead of four plant holders —
  // the rake animation never matched standing beside a box. The bed is
  // divided into four QUADRANTS purely as assignment areas: max 4
  // weeders, one per quadrant, each raking IN his quadrant while
  // vegetation grows there. Same room rules, same animation.
  // Quadrant centres / soil / work spots relative to the room centre,
  // matching the bed picture (soil hex x +-55, y +-47 world units;
  // cross dividers on the centre lines). Room width is HEXW.
  var GARDEN_BOXES = [
    { x: -28, y: -24, soilX: -28, soilY: -24, soilW: 48, soilH: 40, workX: -28, workY: -18 },
    { x: 28, y: -24, soilX: 28, soilY: -24, soilW: 48, soilH: 40, workX: 28, workY: -18 },
    { x: -28, y: 24, soilX: -28, soilY: 24, soilW: 48, soilH: 40, workX: -28, workY: 30 },
    { x: 28, y: 24, soilX: 28, soilY: 24, soilW: 48, soilH: 40, workX: 28, workY: 30 }
  ];
  function gardenCenter(p) { var it = itemById(p.id); return { x: p.cx, y: p.floorY - (it ? itemH(it) : p.w * 0.8) / 2 }; }
  // v155 (Chris, Dec 19): each Garden quadrant is its own farming cycle.
  // The player clicks the quadrant bubble at every step: rake (till, dirt
  // fades dark) -> seed (plant) -> water (watering can) -> food (collect
  // +35 food, +$1, no water). v159: each step takes 5 minutes of work.
  var GARDEN_STAGE_S = 300;
  function gardenQuadNew() { return { stage: 0, t: 0, ready: true, working: false, dirt: 0, collectUntil: 0 }; }
  function ensureGarden(p) {
    if (!p.garden) p.garden = { t: 0, ready: false, growth: 0.12, lastWorkers: 0 };
    if (!p.garden.quads) p.garden.quads = [gardenQuadNew(), gardenQuadNew(), gardenQuadNew(), gardenQuadNew()];
    return p.garden;
  }
  function gardenQuad(p, box) { return ensureGarden(p).quads[box] || ensureGarden(p).quads[0]; }
  function farmGrowth(q, stageS) {
    if (q.stage === 0) return 0;
    if (q.stage === 1) return q.working ? 0.05 + 0.25 * q.t / stageS : 0.05;
    if (q.stage === 2) return q.working ? 0.3 + 0.5 * q.t / stageS : 0.3;
    return 1;
  }
  function gardenQuadGrowth(q) { return farmGrowth(q, GARDEN_STAGE_S); }
  function gardenWorkerFor(uid, box) {
    for (var i = 0; i < ANTS.length; i++) { var a = ANTS[i]; if (a.job === 'weeder' && a.weed && a.weed.gardenUid === uid && a.weed.box === box && a.weed.state === 'work') return a; }
    return null;
  }
  function gardenAssignedFor(uid, box) { // v156: assigned even while roaming/fetching (bubble tap must find him)
    for (var i = 0; i < ANTS.length; i++) { var a = ANTS[i]; if (a.job === 'weeder' && a.weed && a.weed.gardenUid === uid && a.weed.box === box) return a; }
    return null;
  }
  function gardenWorkers(uid) { return ANTS.filter(function (a) { return a.job === 'weeder' && a.weed && a.weed.gardenUid === uid; }); }
  function gardenWorking(uid) { return gardenWorkers(uid).filter(function (a) { return a.weed.state === 'work'; }).length; }
  function gardenFreeBox(p) {
    var used = {};
    gardenWorkers(p.uid).forEach(function (a) { used[a.weed.box] = true; });
    for (var i = 0; i < GARDEN_MAX; i++) if (!used[i]) return i;
    return -1;
  }
  function gardenWithSpace(excludeUid) {
    for (var i = 0; i < placed.length; i++) {
      var p = placed[i];
      if (p.id === 'garden' && !p.building && p.uid !== excludeUid && gardenFreeBox(p) >= 0) return p;
    }
    return null;
  }
  function anyGardenBuilt(excludeUid) { return placed.some(function (p) { return p.id === 'garden' && !p.building && p.uid !== excludeUid; }); }
  function availablePlotCells() {
    return HEX_GRID.filter(function (cell) { return clearedCells[cell.k] && !hexOccupied(cell); });
  }
  function weedPlotById(id) { for (var i = 0; i < WEED_PLOTS.length; i++) if (WEED_PLOTS[i].id === id) return WEED_PLOTS[i]; return null; }
  function fadeWeedPlot(plot) {
    if (!plot || plot.fading) return;
    plot.fading = true; plot.fade = 0; plot.ready = false;
    var a = null;
    for (var i = 0; i < ANTS.length; i++) if (ANTS[i].id === plot.antId) a = ANTS[i];
    if (a && a.weed && a.weed.plotId === plot.id) a.weed.plotId = null;
  }
  function farmCarry(cycle, fromStageS) { // v160: cycle progress survives a forced move (item built on his plot / Garden built / Garden destroyed) — no silent reset to ploughing
    if (!cycle) return null;
    return { stage: cycle.stage, frac: cycle.working ? Math.min(1, cycle.t / fromStageS) : 0, dirt: cycle.dirt, growth: cycle.growth, ready: cycle.ready, working: cycle.working };
  }
  function farmApply(cycle, carry, stageS) {
    if (!carry) return;
    cycle.stage = carry.stage; cycle.dirt = carry.dirt; cycle.growth = carry.growth;
    cycle.ready = carry.ready; cycle.working = carry.working; cycle.fetching = false;
    cycle.t = carry.working ? carry.frac * stageS : 0;
  }
  function releaseMessyClaim(a) { SEED_MESS.forEach(function (m) { if (m.claimedBy === a.id) m.claimedBy = null; }); if (a.weed) { a.weed.fetching = false; a.weed.carry = null; } }
  function assignGarden(a, p, box, carry) {
    if (a.weed && a.weed.plotId) { if (!carry) carry = farmCarry(weedPlotById(a.weed.plotId), WEED_PLOT_STAGE_S); fadeWeedPlot(weedPlotById(a.weed.plotId)); }
    releaseMessyClaim(a);
    ensureGarden(p);
    var _q = gardenQuad(p, box); if (carry && _q.stage === 0 && !_q.working && _q.ready) farmApply(_q, carry, GARDEN_STAGE_S);
    a.weed = { state: 'toGarden', plotId: null, gardenUid: p.uid, box: box, t0: QT };
    var c = gardenCenter(p), b = GARDEN_BOXES[box];
    walkAnt(a, { x: c.x + b.workX, y: c.y + b.workY }, function () {
      if (a.weed && a.weed.gardenUid === p.uid && a.weed.box === box) { a.weed.state = 'work'; a.weed.t0 = QT; a.state = 'idle'; }
    });
    return true;
  }
  function claimWeedPlot(a, randomPick, carry) {
    var cells = availablePlotCells();
    if (!cells.length) return false;
    var cell = randomPick ? cells[Math.floor(Math.random() * cells.length)] : cells[0]; // no Garden: NEXT available; Garden full: RANDOM available (Chris, Dec 11)
    var plot = { id: ++weedPlotN, antId: a.id, cellK: cell.k, x: cell.x, y: cell.y, stage: 0, t: 0, ready: true, working: false, fetching: false, dirt: 0, collectUntil: 0, growth: 0, fading: false, fade: 0 };
    farmApply(plot, carry, WEED_PLOT_STAGE_S); // v160: keep his stage/timer
    WEED_PLOTS.push(plot);
    a.weed = { state: 'toPlot', plotId: plot.id, gardenUid: null, box: null, t0: QT };
    walkAnt(a, { x: cell.x, y: cell.y + 20 }, function () {
      if (a.weed && a.weed.plotId === plot.id && !plot.fading) { a.weed.state = 'work'; a.weed.t0 = QT; a.state = 'idle'; }
    });
    return true;
  }
  function tryAssignWeederWork(a, excludeGardenUid, carry) {
    var g = gardenWithSpace(excludeGardenUid);
    if (g) return assignGarden(a, g, gardenFreeBox(g), carry);
    return claimWeedPlot(a, anyGardenBuilt(excludeGardenUid), carry);
  }
  function startWeedWander(a) { // v117 (Chris, Dec 12): nowhere to work yet — walk the dug-out hexagons exactly like the Accountant waiting for the bank (same wander points, same pause), visible the whole time, never standing still
    if (!a.weed || a.weed.state !== 'wander' || a.state !== 'idle') return;
    if (a.weed.pauseUntil && QT < a.weed.pauseUntil) return;
    var p = accountantWanderPoint();
    if (!p) return;
    a.weed.cellK = p.cellK;
    walkAnt(a, p, function () {
      if (a.job === 'weeder' && a.weed && a.weed.state === 'wander') a.weed.pauseUntil = QT + 0.8 + Math.random() * 1.6;
    });
  }
  function assignWeeder(a, excludeGardenUid, carry) {
    if (!a || a.job !== 'weeder') return false;
    if (tryAssignWeederWork(a, excludeGardenUid, carry)) return true;
    var wasWandering = !!(a.weed && a.weed.state === 'wander');
    if (!wasWandering) {
      a.weed = { state: 'wander', plotId: null, gardenUid: null, box: null, t0: QT, cellK: null, pauseUntil: 0 };
      a.path = []; a.cb = null; a.state = 'idle'; a.hidden = false;
    }
    startWeedWander(a);
    return false;
  }
  function startWeeding(a) { a.weed = { state: 'wait', plotId: null, gardenUid: null, box: null, t0: QT }; assignWeeder(a); }
  function weedWorkPoint(a) { // v117: the next spot to rake around his own plot / Garden box
    a.weed.moveN = (a.weed.moveN || 0) + 1;
    var ang = a.weed.moveN * 2.399 + (a.ph || 0);
    if (a.weed.plotId) {
      var plot = weedPlotById(a.weed.plotId);
      if (!plot || plot.fading) return null;
      return { x: plot.x + Math.cos(ang) * 30, y: plot.y + 18 + Math.sin(ang) * 12 };
    }
    if (a.weed.gardenUid) {
      var p = placedByUid(a.weed.gardenUid);
      if (!p || p.id !== 'garden' || p.building) return null;
      var c = gardenCenter(p), b = GARDEN_BOXES[a.weed.box] || GARDEN_BOXES[0];
      var rx = 14, ry = 10; // v136: roam his quadrant of the giant bed, raking as he goes
      return { x: c.x + b.workX + Math.cos(ang) * rx, y: c.y + b.workY + Math.sin(ang) * ry };
    }
    return null;
  }
  function stepWeederWorkMove(a) { // v117: while working he keeps moving around his plot/box raking — never frozen in one spot (the plot/Garden timers keep running: weed.state stays 'work')
    if (a.state !== 'idle') return;
    if (a.weed.fetching) return; // v156: away fetching seed/water
    // v205: between stages he wanders his quadrant/plot and idles (natural, not frozen) — bubble click still fetches/works at once
    if (a.weed.pauseUntil && QT < a.weed.pauseUntil) return;
    var p = weedWorkPoint(a);
    if (!p) return;
    var plotId = a.weed.plotId, gardenUid = a.weed.gardenUid, box = a.weed.box;
    walkAnt(a, p, function () {
      if (a.job === 'weeder' && a.weed && a.weed.state === 'work' && a.weed.plotId === plotId && a.weed.gardenUid === gardenUid && a.weed.box === box) a.weed.pauseUntil = QT + 0.6 + Math.random() * 1.2;
    });
  }
  function stepWeederAnt(a, dt) {
    if (!a.weed) return;
    if (a.weed.state === 'wait' || a.weed.state === 'wander') {
      if (tryAssignWeederWork(a)) return; // a hexagon cleared / Garden space opened — claim it at once, even mid-wander
      a.weed.state = 'wander'; a.hidden = false;
      startWeedWander(a);
    } else if (a.weed.state === 'work') stepWeederWorkMove(a);
  }
  function onGardenBuilt(p) {
    ensureGarden(p);
    // Plot and waiting weeders move into the Garden (up to 4); their plots fade.
    for (var i = 0; i < ANTS.length; i++) {
      var a = ANTS[i];
      if (a.job !== 'weeder' || !a.weed) continue;
      if (a.weed.gardenUid) continue;
      var box = gardenFreeBox(p);
      if (box < 0) break;
      assignGarden(a, p, box);
    }
    renderMenu();
  }
  function releaseGardenWorkers(p) {
    var workers = gardenWorkers(p.uid), carries = {};
    workers.forEach(function (a) { carries[a.id] = farmCarry(gardenQuad(p, a.weed.box), GARDEN_STAGE_S); releaseMessyClaim(a); a.weed = { state: 'wait', plotId: null, gardenUid: null, box: null, t0: QT }; a.path = []; a.cb = null; a.state = 'idle'; });
    workers.forEach(function (a) { assignWeeder(a, p.uid, carries[a.id]); }); // another Garden, else an auto-plot, else wait — stage kept (v160)
  }
  function fadePlotsTouchedBy(p) {
    var it = itemById(p.id), h = it ? itemH(it) : p.w * 0.8, moved = [];
    WEED_PLOTS.slice().forEach(function (plot) {
      if (plot.fading) return;
      var cell = hexCellByKey(plot.cellK);
      // v160: only displace him if the built item actually covers his dirt
      // centre — a neighbour item touching his hexagon edge used to reset
      // his whole 20-minute cycle back to ploughing (Chris's bug).
      if (cell && Math.abs(plot.x - p.cx) <= p.w / 2 && plot.y + 18 >= p.floorY - h && plot.y + 18 <= p.floorY) {
        var a = null;
        for (var i = 0; i < ANTS.length; i++) if (ANTS[i].id === plot.antId) a = ANTS[i];
        var carry = farmCarry(plot, WEED_PLOT_STAGE_S);
        fadeWeedPlot(plot);
        if (a && a.job === 'weeder') { releaseMessyClaim(a); a.weed = { state: 'wait', plotId: null, gardenUid: null, box: null, t0: QT }; moved.push({ a: a, carry: carry }); }
      }
    });
    moved.forEach(function (m) { assignWeeder(m.a, null, m.carry); }); // v160: stage/timer carried to the new plot
  }
  function stepWeedJobs(dt) {
    for (var i = WEED_PLOTS.length - 1; i >= 0; i--) {
      var plot = WEED_PLOTS[i];
      if (plot.fading) { plot.fade += dt / 2; if (plot.fade >= 1) WEED_PLOTS.splice(i, 1); continue; }
      var a = null;
      for (var j = 0; j < ANTS.length; j++) if (ANTS[j].id === plot.antId) a = ANTS[j];
      if (a && a.weed && a.weed.plotId === plot.id && a.weed.state === 'work' && plot.working) {
        plot.t += dt;
        if (plot.stage === 0) plot.dirt = Math.min(1, plot.t / WEED_PLOT_STAGE_S);
        plot.growth = farmGrowth(plot, WEED_PLOT_STAGE_S);
        if (plot.t >= WEED_PLOT_STAGE_S) { plot.t = 0; plot.working = false; plot.ready = true; plot.autoAt = null; plot.stage = Math.min(3, plot.stage + 1); if (plot.stage >= 1) plot.dirt = 1; plot.growth = farmGrowth(plot, WEED_PLOT_STAGE_S); a.path = []; a.cb = null; a.state = 'idle'; } // v160: stage done — stop, wait by the next bubble; never replough
      }
    }
    placed.forEach(function (p) { // v155: per-quadrant cycle timers
      if (p.id !== 'garden' || p.building) return;
      var g = ensureGarden(p), n = gardenWorking(p.uid);
      if (n > 0) g.lastWorkers = n;
      g.quads.forEach(function (q, box) {
        if (!q.working || !gardenWorkerFor(p.uid, box)) return;
        q.t += dt;
        if (q.stage === 0) q.dirt = Math.min(1, q.t / GARDEN_STAGE_S); // dirt fades dark while tilling
        if (q.t >= GARDEN_STAGE_S) { q.t = 0; q.working = false; q.ready = true; q.autoAt = null; q.stage = Math.min(3, q.stage + 1); if (q.stage >= 1) q.dirt = 1; var _gw = gardenWorkerFor(p.uid, box); if (_gw) { _gw.path = []; _gw.cb = null; _gw.state = 'idle'; } } // v169: bubble shows, then his Weeder triggers it
      });
    });
    // v169 (Chris, Dec 22): the farm runs itself. Every ready stage bubble
    // still shows (AUTO_BUBBLE_S), then the assigned Weeder triggers it —
    // same tapWeedBubble path as the player's tap, fetching included.
    // No seed/water source: bubble stays up and he retries every 2s.
    WEED_PLOTS.forEach(function (plot) {
      if (plot.fading || !plot.ready || plot.working || plot.fetching) { if (!plot.ready) plot.autoAt = null; return; }
      var wa = null; for (var wi = 0; wi < ANTS.length; wi++) if (ANTS[wi].id === plot.antId) wa = ANTS[wi];
      if (!wa || !wa.weed || wa.weed.plotId !== plot.id || wa.weed.state !== 'work' || !isAutoAnt(wa)) { plot.autoAt = null; return; } // v205 manual until level 5
      if (plot.autoAt == null) { plot.autoAt = QT + AUTO_BUBBLE_S; return; }
      if (QT < plot.autoAt) return;
      var res = tapWeedBubble({ kind: 'weedplot', plotId: plot.id, stage: plot.stage, x: plot.x, y: plot.y - 58, r: bubbleR() });
      plot.autoAt = res ? (plot.ready ? QT + AUTO_BUBBLE_S : null) : QT + 2;
    });
    placed.forEach(function (p) {
      if (p.id !== 'garden' || p.building) return;
      var g = ensureGarden(p), c = gardenCenter(p);
      g.quads.forEach(function (q, box) {
        if (!q.ready || q.working || q.fetching) { if (!q.ready) q.autoAt = null; return; }
        var _gw205 = gardenWorkerFor(p.uid, box); if (!_gw205 || !isAutoAnt(_gw205)) { q.autoAt = null; return; } // v205
        if (q.autoAt == null) { q.autoAt = QT + AUTO_BUBBLE_S; return; }
        if (QT < q.autoAt) return;
        var res = tapWeedBubble({ kind: 'gardenquad', gardenUid: p.uid, box: box, stage: q.stage, x: c.x + GARDEN_BOXES[box].x, y: c.y + GARDEN_BOXES[box].y - 34, r: bubbleR() * 0.82 });
        q.autoAt = res ? (q.ready ? QT + AUTO_BUBBLE_S : null) : QT + 2;
      });
    });
  }
  function gardenReward(p) {
    var g = ensureGarden(p), n = Math.max(1, gardenWorking(p.uid) || g.lastWorkers || 1);
    return { ants: n, food: GARDEN_REWARD_PER_ANT.food * n, water: GARDEN_REWARD_PER_ANT.water * n, money: GARDEN_REWARD_PER_ANT.money * n };
  }
  function weedBubbles() {
    var out = [], r = bubbleR();
    if (mode === 'carrying') return out;
    WEED_PLOTS.forEach(function (plot) {
      var wa = null; for (var wi = 0; wi < ANTS.length; wi++) if (ANTS[wi].id === plot.antId) wa = ANTS[wi];
      if (plot.ready && !plot.fading && wa && wa.weed && wa.weed.plotId === plot.id && wa.weed.state === 'work') out.push({ kind: 'weedplot', plotId: plot.id, stage: plot.stage, x: plot.x, y: plot.y - 58, r: r });
    });
    placed.forEach(function (p) { // v155: one bubble per quadrant, icon = next step
      if (p.id !== 'garden' || p.building) return;
      var g = ensureGarden(p), c = gardenCenter(p);
      g.quads.forEach(function (q, box) {
        if (q.ready && gardenWorkerFor(p.uid, box)) out.push({ kind: 'gardenquad', gardenUid: p.uid, box: box, stage: q.stage, x: c.x + GARDEN_BOXES[box].x, y: c.y + GARDEN_BOXES[box].y - 34, r: r * 0.82 });
      });
    });
    return out;
  }
  // v156 (Chris, Dec 20): planting needs a real seed piece — the Weeder
  // walks to a Storage/Food Storage pile, a messy piece, or a leftover
  // organized pile, takes ONE piece (consumed), carries it back, then
  // plants. Watering needs water — he walks to the Kitchen basin or a
  // water cooler, fills his jug, carries it back, then waters. No seed
  // or no water source: the bubble stays up waiting.
  function gardenSeedSource(a) {
    var best = null, bd = Infinity;
    placed.forEach(function (p) {
      if ((p.id === 'storageroom' || p.id === 'foodstorage') && !p.building && (p.pieces || 0) > 0) {
        var c = roomCentre(p), d = Math.hypot(c.x - a.x, c.y - a.y);
        if (d < bd) { bd = d; best = { kind: 'room', p: p, x: c.x, y: c.y + 30 }; }
      }
    });
    messyUnclaimed().forEach(function (m) { var d = Math.hypot(m.x - a.x, m.y - a.y); if (d < bd) { bd = d; best = { kind: 'messy', m: m, x: m.x, y: m.y }; } });
    SEED_PILES.forEach(function (pile) { if (pile.pieces > 0) { var d = Math.hypot(pile.cx - a.x, pile.cy - a.y); if (d < bd) { bd = d; best = { kind: 'pile', pile: pile, x: pile.cx, y: pile.cy + 24 }; } } });
    return best;
  }
  function gardenWaterSource(a) {
    var best = null, bd = Infinity;
    placed.forEach(function (p) {
      if (p.building) return;
      if (p.id === 'kitchen') { var c = roomCentre(p), d = Math.hypot(c.x - a.x, c.y - a.y); if (d < bd) { bd = d; best = { x: c.x + 34, y: c.y + 26 }; } } // kitchen basin, right side
      if (p.id === 'watercooler') { var d2 = Math.hypot(p.cx - a.x, p.floorY - a.y); if (d2 < bd) { bd = d2; best = { x: p.cx + 12, y: p.floorY }; } }
    });
    return best;
  }
  function farmFetch(a, cycle, stage, back, stillMine) { // v156/v159 shared Garden + auto-plot fetching
    var src = stage === 1 ? gardenSeedSource(a) : gardenWaterSource(a);
    if (!src) return false; // no seed / no water source — bubble stays
    if (src.kind === 'messy') src.m.claimedBy = a.id;
    cycle.ready = false; cycle.fetching = true;
    a.weed.fetching = stage === 1 ? 'seed' : 'water'; a.weed.carry = null;
    walkAnt(a, { x: src.x, y: src.y }, function () {
      if (!stillMine()) return;
      if (stage === 1) {
        if (src.kind === 'room') src.p.pieces = Math.max(0, (src.p.pieces || 0) - 1);
        else if (src.kind === 'pile') src.pile.pieces = Math.max(0, src.pile.pieces - 1);
        else { var mi = SEED_MESS.indexOf(src.m); if (mi >= 0) SEED_MESS.splice(mi, 1); }
      }
      a.weed.carry = stage === 1 ? 'seed' : 'water';
      walkAnt(a, back, function () {
        if (!stillMine()) return;
        a.weed.fetching = null; a.weed.carry = null; a.state = 'idle';
        cycle.fetching = false; cycle.working = true; cycle.t = 0; a.weed.t0 = QT;
      });
    });
    return true;
  }
  function gardenFetch(a, p, box, stage) {
    var c = gardenCenter(p), b = GARDEN_BOXES[box];
    return farmFetch(a, gardenQuad(p, box), stage, { x: c.x + b.workX, y: c.y + b.workY }, function () { return !!(a.weed && a.weed.gardenUid === p.uid && a.weed.box === box); });
  }
  function plotFetch(a, plot, stage) {
    return farmFetch(a, plot, stage, { x: plot.x, y: plot.y + 20 }, function () { return !!(a.weed && a.weed.plotId === plot.id && !plot.fading); });
  }
  function tapWeedBubble(b) {
    var reward = null, x = b.x, y = b.y;
    if (b.kind === 'weedplot') { // v159: same four clicks, 20 min/stage, +10 food, no $
      var plot = weedPlotById(b.plotId);
      if (!plot || !plot.ready || plot.fading) return false;
      var pwa = null; for (var pwi = 0; pwi < ANTS.length; pwi++) if (ANTS[pwi].id === plot.antId) pwa = ANTS[pwi];
      if (!pwa || !pwa.weed || pwa.weed.plotId !== plot.id) return false;
      if (plot.stage === 1 || plot.stage === 2) {
        if (!plotFetch(pwa, plot, plot.stage)) return false;
        return { stage: plot.stage, fetching: true };
      }
      if (plot.stage < 3) { plot.ready = false; plot.working = true; plot.t = 0; pwa.weed.t0 = QT; return { stage: plot.stage }; }
      plot.stage = 0; plot.t = 0; plot.dirt = 0; plot.growth = 0; plot.ready = true; plot.working = false; plot.collectUntil = QT + 3;
      creditRound205(pwa); // v205 full auto-plot cycle = 1 round
      reward = { food: WEED_PLOT_REWARD.food, water: 0, money: 0 };
    } else if (b.kind === 'gardenquad') { // v155: click starts the step; collect pays out
      var p = placedByUid(b.gardenUid);
      if (!p || p.id !== 'garden') return false;
      var q = gardenQuad(p, b.box);
      if (!q.ready) return false;
      if (q.stage === 1 || q.stage === 2) { // v156: fetch seed/water first, then the 5-min step
        var wk = gardenAssignedFor(p.uid, b.box);
        if (!wk || !gardenFetch(wk, p, b.box, q.stage)) return false;
        return { stage: q.stage, fetching: true };
      }
      if (q.stage < 3) { q.ready = false; q.working = true; q.t = 0; return { stage: q.stage }; }
      q.stage = 0; q.t = 0; q.dirt = 0; q.ready = true; q.working = false; q.collectUntil = QT + 3;
      creditRound205(gardenAssignedFor(p.uid, b.box)); // v205 full quadrant cycle = 1 round
      reward = { food: 35, water: 0, money: 1 };
    } else return false;
    MV.food = Math.min(METERS.food.cap, MV.food + reward.food);
    MV.water = Math.min(METERS.water.cap, MV.water + reward.water);
    BR.coins += reward.money;
    checkFullMetersReward(); // v157: garden/weeder fill counts too
    flashMeters(); hudMeters(); refreshMenuAfford();
    floatTxt(reward.water ? '+' + reward.food + ' food  +' + reward.water + ' water' : '+' + reward.food + ' food', x, y);
    if (reward.money > 0) floatCoin(x, y - 8); // v159 auto-plot pays no money
    return reward;
  }
  function drawVegetation(cx, cy, w, h, growth, seed) {
    var n = Math.round(3 + 21 * growth);
    ctx.save(); ctx.lineCap = 'round';
    for (var i = 0; i < n; i++) {
      var u = Math.abs(Math.sin(seed * 127.1 + i * 311.7)) % 1, v = Math.abs(Math.sin(seed * 74.7 + i * 157.3)) % 1;
      var x = cx + (u - 0.5) * w, y = cy + (v - 0.5) * h, tall = 2.5 + 8.5 * growth * (0.55 + v * 0.7);
      ctx.strokeStyle = i % 3 ? '#4d8f2f' : '#67b83e'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 1.6, y - tall * 0.55, x - 2.6, y - tall); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 1.6, y - tall * 0.55, x + 2.6, y - tall * 0.9); ctx.stroke();
      ctx.fillStyle = '#79c94d'; ctx.beginPath(); ctx.ellipse(x, y - tall, 1.7, 1.0, -0.5, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  function drawWeedPlots() {
    WEED_PLOTS.forEach(function (plot) {
      var alpha = plot.fading ? Math.max(0, 1 - plot.fade) : 1;
      if (alpha <= 0) return;
      ctx.save(); ctx.globalAlpha = alpha;
      if (plot.dirt > 0) { ctx.fillStyle = 'rgba(74,48,28,' + (0.55 * plot.dirt) + ')'; // v159 dirt fades dark while tilling
        ctx.beginPath(); ctx.ellipse(plot.x, plot.y + 18, 46, 24, 0, 0, 7); ctx.fill(); }
      if (plot.growth > 0) drawVegetation(plot.x, plot.y + 16, 82, 34, plot.growth, plot.id + 3);
      ctx.restore();
    });
  }
  function drawGardenVegetation(p) {
    if (p.building) return;
    var g = ensureGarden(p), c = gardenCenter(p);
    // v137 (Chris, Dec 13): dirt goes all the way to the edge, NO wood
    // border — and vegetation is clipped to the dirt hexagon itself, so
    // no plant can ever grow outside the bed.
    var rx = p.w * 317 / 700, ry = rx * 276 / 317;
    ctx.save(); ctx.beginPath();
    var hp = [[-rx, 0], [-rx / 2, -ry], [rx / 2, -ry], [rx, 0], [rx / 2, ry], [-rx / 2, ry]];
    hp.forEach(function (q, i) { if (i) ctx.lineTo(c.x + q[0], c.y + q[1]); else ctx.moveTo(c.x + q[0], c.y + q[1]); });
    ctx.closePath(); ctx.clip();
    GARDEN_BOXES.forEach(function (b, i) { // v155: untilled quadrant dirt is ground-coloured, fades dark as he tills
      var quad = g.quads[i];
      if (quad.dirt < 1) { ctx.save(); ctx.globalAlpha = (1 - quad.dirt) * 0.88; ctx.fillStyle = '#a9835a'; ctx.fillRect(c.x + b.soilX - b.soilW / 2 - 4, c.y + b.soilY - b.soilH / 2 - 6, b.soilW + 8, b.soilH + 12); ctx.restore(); }
      var gr = gardenQuadGrowth(quad);
      if (gr > 0) drawVegetation(c.x + b.soilX, c.y + b.soilY + 4, b.soilW * 0.98, b.soilH * 0.82, gr, p.uid * 10 + i + 1);
    });
    ctx.restore();
  }
  function drawWeedBubbles(now) {
    // Countdowns above the plot / Garden, then the harvest bubble at 00:00.
    WEED_PLOTS.forEach(function (plot) {
      if (plot.fading || !plot.working) return;
      drawTag(plot.x, plot.y, brainMmss(WEED_PLOT_STAGE_S - plot.t), 1, 0); // v159 20:00 stage timer, middle
    });
    placed.forEach(function (p) { // v155: each working quadrant shows its own countdown
      if (p.id !== 'garden' || p.building) return;
      var g = ensureGarden(p), c = gardenCenter(p);
      g.quads.forEach(function (q, box) {
        if (q.working) drawTag(c.x + GARDEN_BOXES[box].x, c.y + GARDEN_BOXES[box].y, brainMmss(GARDEN_STAGE_S - q.t), 1, 0);
      });
    });
    weedBubbles().forEach(function (b) {
      var k = 1 + .06 * Math.sin(now / 200), Rr = b.r * k, lw = 3 / (spp * view.s);
      ctx.save();
      ctx.beginPath(); ctx.arc(b.x, b.y, Rr, 0, 7); ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fill();
      ctx.lineWidth = lw; ctx.strokeStyle = '#f3cf82'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(b.x - Rr * .28, b.y + Rr * .9); ctx.lineTo(b.x, b.y + Rr * 1.32); ctx.lineTo(b.x + Rr * .28, b.y + Rr * .9); ctx.closePath(); ctx.fill();
      if (b.kind === 'gardenquad' || b.kind === 'weedplot') { // v155/v159 stage icons: rake / seed / water drop / food leaf
        if (b.stage === 0) { // rake
          ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = Rr * 0.14; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(b.x - Rr * 0.42, b.y + Rr * 0.5); ctx.lineTo(b.x + Rr * 0.3, b.y - Rr * 0.42); ctx.stroke();
          ctx.strokeStyle = '#555'; ctx.lineWidth = Rr * 0.1;
          ctx.beginPath(); ctx.moveTo(b.x + Rr * 0.05, b.y - Rr * 0.62); ctx.lineTo(b.x + Rr * 0.55, b.y - Rr * 0.22); ctx.stroke();
          for (var ti = 0; ti < 4; ti++) { var tx = b.x + Rr * (0.1 + ti * 0.13), ty = b.y - Rr * (0.58 - ti * 0.1); ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + Rr * 0.12, ty + Rr * 0.2); ctx.stroke(); }
        } else if (b.stage === 1) { // seed
          ctx.fillStyle = '#8a5a2b'; ctx.strokeStyle = '#3b2410'; ctx.lineWidth = Rr * 0.06;
          ctx.beginPath(); ctx.ellipse(b.x, b.y, Rr * 0.42, Rr * 0.28, 0.5, 0, 7); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#d9b380'; ctx.beginPath(); ctx.ellipse(b.x, b.y, Rr * 0.24, Rr * 0.13, 0.5, 0, 7); ctx.stroke();
        } else {
          var ic155 = b.stage === 2 ? IDROP : ILEAF;
          if (ic155.complete && ic155.naturalWidth) { var qq = Rr * 1.25; ctx.drawImage(ic155, b.x - qq / 2, b.y - qq / 2, qq, qq); }
        }
      }
      ctx.restore();
    });
  }
  // v117 (Chris, Dec 12): NO scissors — the old crossed-lines snip read as
  // a crazy-big X, and the shears baked into the old bonsai picture are
  // gone too (bonsai-tree-v117.png, same canvas/tree/pot, shears erased).
  // Instead the Weeder tends the bonsai the way the Minor acts at the
  // globe: he walks from one side of the tree to the other and back,
  // around the front of the pot, at queen walking size. Green leaf
  // debris kicks up behind him like the Minor's rocks while digging, at
  // about half the amount: the dig strip shows ~7 dirt clumps a frame,
  // so 4 green leaves are in the air here (~50%).
  var MINOR_DEBRIS_CLUMPS = 7, BONSAI_LEAF_DEBRIS = 4;
  function bonsaiPruneSpec(elapsed, p) {
    var it = itemById('bonsai'), h = it ? itemH(it) : p.w * 0.77;
    var ph = ((elapsed % 4) + 4) % 4 / 4; // one side-to-side-and-back cycle = 4 s
    var side = -Math.cos(ph * Math.PI * 2); // -1 left, 0 centre, +1 right, 0, -1
    var dir = Math.sin(ph * Math.PI * 2) >= 0 ? 1 : -1; // walking direction
    var x = p.cx + side * p.w * 0.36;
    var y = p.floorY + 2 + (1 - Math.abs(side)) * 4; // swings around the FRONT of the pot at centre
    var leaves = [];
    for (var i = 0; i < BONSAI_LEAF_DEBRIS; i++) {
      var lp = ((elapsed * 0.9 + i / BONSAI_LEAF_DEBRIS) % 1 + 1) % 1;
      leaves.push({
        x: x - dir * (4 + lp * 9) + Math.sin(i * 2.1 + lp * 5) * 1.6, // kicked up BEHIND him
        y: p.floorY - h * (0.60 - 0.42 * lp), // pruned leaves drift down from the canopy
        rx: 1.7, ry: 0.9, rot: lp * 3 + i, shade: i % 3
      });
    }
    return { x: x, y: y, side: side, dir: dir, flip: dir < 0, leaves: leaves, leafCount: BONSAI_LEAF_DEBRIS, minorDebris: MINOR_DEBRIS_CLUMPS };
  }
  function drawBonsaiPrune(a, p) {
    var elapsed = QT - (a.train ? a.train.t0 : 0);
    var spec = bonsaiPruneSpec(elapsed, p);
    ctx.save();
    spec.leaves.forEach(function (leaf) {
      ctx.fillStyle = leaf.shade === 0 ? '#4d8f2f' : leaf.shade === 1 ? '#67b83e' : '#79c94d';
      ctx.beginPath(); ctx.ellipse(leaf.x, leaf.y, leaf.rx, leaf.ry, leaf.rot, 0, 7); ctx.fill();
    });
    ctx.restore();
    drawKidWalk('side_' + pad2n(Math.floor(elapsed * 8) % 16) + '.png', spec.x, spec.y, spec.flip, a.m); // queen walking size, like the globe ant
  }
  function startAccountant(a) {
    a.accountant = { state: 'wait', hold: false };
    try { if (window.cp6 && cp6.debug && cp6.debug.acceptAccountant) cp6.debug.acceptAccountant(a); } catch (e) {}
    // v112: if the bank is not built (or full), stepAccountantAnt sends him
    // walking the dug-out hexagons instead of standing frozen.
  }
  function accountantWanderPoint() { // v112: a random spot inside a random dug-out (cleared) hexagon; v125: never inside an item's body clearance
    var cells = HEX_GRID.filter(function (cell) { return clearedCells[cell.k]; });
    if (!cells.length) return null;
    var obs = antObstacles(1), p = null;
    for (var tries = 0; tries < 12; tries++) {
      var cell = cells[Math.floor(Math.random() * cells.length)];
      var ang = Math.random() * Math.PI * 2, rad = Math.random() * HEXW * 0.3;
      p = { x: cell.x + Math.cos(ang) * rad, y: cell.y + Math.sin(ang) * rad * 0.8, cellK: cell.k };
      var inside = false;
      for (var i = 0; i < obs.length; i++) if (pointInBox(p.x, p.y, obs[i])) { inside = true; break; }
      if (!inside) return p;
    }
    var out = pushOutsideBoxes(p.x, p.y, obs);
    return { x: out.x, y: out.y, cellK: p.cellK };
  }
  function stepAccountantAnt(a, dt) { // v112 (Chris, Dec 12): a trained accountant with no bank to work in WALKS the available dug-out hexagons until the bank is built (cp6 pulls him in then); a fifth accountant (bank full) wanders the same way. Visible the whole time.
    if (a.bank || a.train || a.tradeItem) return;
    if (!a.accountant) a.accountant = { state: 'wait', hold: false };
    if (a.state !== 'idle') return;
    if (a.accountant.pauseUntil && QT < a.accountant.pauseUntil) return;
    var p = accountantWanderPoint();
    if (!p) return;
    a.accountant.state = 'wander';
    a.accountant.cellK = p.cellK;
    walkAnt(a, p, function () {
      if (a.job === 'accountant' && a.accountant && !a.bank) { a.accountant.state = 'wander'; a.accountant.pauseUntil = QT + 0.8 + Math.random() * 1.6; }
    });
  }

  // ---- the soldier's job (Chris, Nov 17) ----
  // After training he GUARDS UPSTAIRS: he walks out through the hole to
  // the surface (the same emerge path the v51 scout uses — SCOUT_HOLE_UP /
  // SCOUT_EMERGE_UP), then patrols the mound. v92 (Chris, Dec 5): the
  // patrol area is the FULL square tile the ant mound sits on (the home
  // surface tile) — he roams the whole tile, not just a tight circle at
  // the hole. He stays around the mound (within that tile) and never
  // wanders to other tiles. NO THREAT in checkpoint 4 — he patrols only;
  // the attacks come in a future checkpoint.
  // v52 fix 1: the v44-v51 code patrolled BELOW ground — guardPoint used
  // BC.HOLE_W (the underground spiral hole, ~2820,4980) and the normal
  // underground ant draw drew him there. That whole path is gone: he now
  // emerges upstairs (a.guard, stepped by stepSoldierUp from stepTrade,
  // drawn in drawUp alongside the scout) and is never drawn underground
  // while guarding. The route walks the tile perimeter (corners + edge
  // midpoints), reversed at each end, GONE_S 0.6 emerge pause, FADE_S 0.4
  // fade-in; each extra soldier patrols a smaller concentric rectangle
  // (inset by GUARD_STEP_R per soldier) so they don't overlap.
  function guardRoute(a, rev) {
    var k = 0;
    for (var i = 0; i < ANTS.length; i++) { if (ANTS[i] === a) break; if (ANTS[i].guard) k++; } // v92: each extra soldier patrols one ring further IN (tile-bounded)
    var inset = GUARD_TILE_MARGIN + GUARD_STEP_R * k;
    var t = scoutTileRect(0, 0); // the home tile the mound sits on
    var x0 = t.x0 + inset, x1 = t.x1 - inset, y0 = t.y0 + inset, y1 = t.y1 - inset;
    var mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    var pts = [
      { x: x0, y: y0 }, { x: mx, y: y0 }, { x: x1, y: y0 },
      { x: x1, y: my },
      { x: x1, y: y1 }, { x: mx, y: y1 }, { x: x0, y: y1 },
      { x: x0, y: my }
    ];
    if (rev) pts.reverse();
    return pts;
  }
  function startGuarding(a) { // v1 cp4 soldierStep: walk to the underground hole, then emerge upstairs to patrol
    walkAntToHole(a, function () {
      a.state = 'gone'; a.hidden = true; // upstairs now — never drawn underground while guarding
      a.guard = { x: SCOUT_HOLE_UP.x, y: SCOUT_HOLE_UP.y, alpha: 0, wf: 0, dir: 0, rev: false, path: [], wait: GUARD_GONE_S };
      a.guard.path = routeUpLegs(a.guard.x, a.guard.y, guardRoute(a, false)); // v113: out around the mound to the patrol route
    });
  }
  function stepSoldierUp(a, dt) { // v1 cp4 stepSoldiersUp: fade in, then walk the arc back and forth at GUARD_SPEED
    var g = a.guard;
    if (!g) return;
    if (g.wait > 0) { g.wait -= dt; return; }
    g.alpha = clamp(g.alpha + dt / GUARD_FADE_S, 0, 1);
    rerouteFirstLegUp(g); // v125: patrol detours around a seed/bank revealed in his leg
    var left = GUARD_SPEED * dt, n = 0;
    while (left > 1e-9 && n++ < 8) {
      if (!g.path.length) { g.rev = !g.rev; g.path = routeUpLegs(g.x, g.y, guardRoute(a, g.rev)); } // v113: patrol legs around mound/seeds/bank
      var p = g.path[0], dx = p.x - g.x, dy = p.y - g.y, d = Math.hypot(dx, dy);
      if (d > 1e-6) g.dir = Math.atan2(dy, dx);
      var st = Math.min(left, d);
      g.x += dx / (d || 1) * st; g.y += dy / (d || 1) * st; left -= st;
      g.wf += st / (KSTEP * K_SIDE_AD * KW); // same walk-cycle units as the scout's upstairs wf
      if (st >= d - 1e-6) g.path.shift();
    }
  }
  // ---- v140 room jobs + clinic + starvation ----
  var ROOM_JOB_CAPS = { teacher:1, culinary:4, doctor:1, nurse:2 };
  function roomCentre(p){ return {x:p.cx, y:p.floorY-itemH(itemById(p.id))/2}; }
  function roomJobCount(role,uid){var n=0;for(var i=0;i<ANTS.length;i++){var a=ANTS[i];if(a.job===role&&a.roomJob&&a.roomJob.roomUid===uid)n++;}return n;}
  function openRoomJobs(){var out=[];placed.forEach(function(p){if(p.building)return;
    if(p.id==='school'&&roomJobCount('teacher',p.uid)<1)out.push({role:'teacher',room:p});
    if(p.id==='kitchen'&&roomJobCount('culinary',p.uid)<4)out.push({role:'culinary',room:p});
    if(p.id==='clinic'){if(roomJobCount('doctor',p.uid)<1)out.push({role:'doctor',room:p});
      // nurses sequential computer training: only offer next nurse if no nurse currently training
      var training=ANTS.some(function(a){return a.job==='nurse'&&a.roomJob&&a.roomJob.roomUid===p.uid&&!a.roomJob.trained;});
      if(roomJobCount('nurse',p.uid)<2&&!training)out.push({role:'nurse',room:p});}
  });return out;}
  function culinaryOrder202(a){var n=0;for(var i=0;i<ANTS.length;i++){var x=ANTS[i];if(x.job==='culinary'&&x.roomJob&&a.roomJob&&x.roomJob.roomUid===a.roomJob.roomUid){if(x===a)return n;n++;}}return 0;} // v202: each culinary ant his own spot, no stacking/glitch overlap
  function stationSpot(role,p,a){var c=roomCentre(p);
    if(role==='teacher')return{x:c.x,y:c.y-56,face:1,anim:'chalk'}; // v202: at the chalkboard baked in the school picture (top centre)
    if(role==='culinary'){var _o=a?culinaryOrder202(a):0;return{x:c.x-42+_o*13,y:c.y-24+(_o%2)*9,face:-1,anim:'dig'};} // v202 own spot per ant
    if(role==='doctor')return{x:c.x+19,y:c.y-28,face:1,anim:'hands'}; // v204: feet at table floor, hands on microscope (right table), facing it
    if(role==='nurse')return{x:c.x-18,y:c.y-28,face:-1,anim:'hands'}; // v204 (Chris): mirrored computer setup — keyboard between ant and screen, ant faces FRONT of screen (left table), hands on keyboard
    return{x:c.x,y:c.y,face:1,anim:'idle'};}
  function assignRoomJob(a,opt){a.schoolDesk=null;a.toSchool=false;a.job=opt.role;
    var nurses=roomJobCount('nurse',opt.room.uid);
    var s=stationSpot(opt.role,opt.room,a);
    a.roomJob={role:opt.role,roomUid:opt.room.uid,trained:false,phase:'trainWalk',until:0,idx:0,face:s.face||1,animT0:QT,
      duty:(opt.role==='nurse'?(nurses===0?'clinic':'nursery'):opt.role)};
    walkAnt(a,{x:s.x,y:s.y},function(){if(a.roomJob){a.roomJob.phase='train';a.roomJob.until=QT+30;a.roomJob.animT0=QT;a.state='roomwork';}});}
  function tryAssignRoomJob(a){if(!a||a.job||a.state!=='idle'||a.m<=KID_SCALE||!a.schooled||a.moveHold)return false;
    var open=openRoomJobs(); if(!open.length)return false;
    // random choice among room jobs and trades: caller decides; here pick least crowded room role
    open.sort(function(x,y){return roomJobCount(x.role,x.room.uid)-roomJobCount(y.role,y.room.uid);});
    var min=roomJobCount(open[0].role,open[0].room.uid);
    var tied=open.filter(function(o){return roomJobCount(o.role,o.room.uid)===min;});
    assignRoomJob(a,tied[Math.floor(Math.random()*tied.length)]);return true;}
  function roomByUid(uid){return placedByUid(uid);}
  function roomJobWalk(a,x,y,phase,wait,face){if(face&&a.roomJob)a.roomJob.face=face;a.state='walk';walkAnt(a,{x:x,y:y},function(){if(a.roomJob){a.roomJob.phase=phase;a.roomJob.until=QT+(wait||3);a.roomJob.animT0=QT;a.state='roomwork';}});} // v160: face = what he looks at on arrival
  function stepRoomJob(a,dt){var rj=a.roomJob;if(!rj)return;var room=roomByUid(rj.roomUid);
    if(!room||room.building){resetRoomJobAnt(a);return;}
    if(a.patient)return;
    var c=roomCentre(room),s=stationSpot(rj.role,room,a);
    if(rj.phase==='train'&&QT>=rj.until){rj.trained=true;rj.phase='station';rj.until=QT+3;
      if(rj.role==='nurse'){var _ns=ANTS.filter(function(x){return x.job==='nurse'&&x.roomJob&&x.roomJob.roomUid===rj.roomUid&&x.roomJob.trained;});
        if(_ns.length===2){var _pick=_ns[Math.floor(Math.random()*2)];_ns.forEach(function(x){x.roomJob.duty=(x===_pick?'nursery':'clinic');});}} // v142 one nurse randomly to nursery, permanent
      renderMenu();return;}
    if(!rj.trained)return;
    if(rj.role==='culinary'){
      if(rj.phase==='autoWalk'||rj.phase==='autoWait')return; // v171: walking up to fridge/cooler/stove/water to trigger it
      if(a.state==='walk'||QT<rj.until)return; // v203: THE circled-ant bug — no walk guard, until stayed past during walk, target flipped every tick, ant jittered in place whole session
      if(QT>=rj.until){rj.idx=(rj.idx+1)%4;var _o2=culinaryOrder202(a);
        if(rj.idx===1||rj.idx===3){var wx2=c.x+(Math.random()*70-35)+_o2*8;roomJobWalk(a,wx2,c.y+26+Math.random()*16,'walkaround',3,wx2>=c.x?1:-1);} // v205 wander + idle pose, like clinic
        else{var _stove=rj.idx===0;var tx=c.x+(_stove?-42+_o2*13:38-_o2*13),ty=c.y-24+(_o2%2)*9;roomJobWalk(a,tx,ty,'station',6,_stove?-1:1);}}return;} // stove -> wander/idle -> water -> wander/idle
    if(rj.role==='nurse'&&rj.duty==='nursery'){ // v160 (Chris): she tends EVERY egg basket — standalone baskets and Nursery baskets alike; she does not stay in the clinic
      // v170 (Chris, Dec 22): the bubble SHOWS first, same as for the
      // player — she only triggers it once it has shown AUTO_BUBBLE_S,
      // then walks over and does the job herself (tend, or removing
      // spoiled eggs — before v170 spoil still waited for a player tap).
      // Tend-due first (it has the spoil deadline), then spoiled baskets.
      var _auto205=isAutoAnt(a); // v205 manual until level 5: only a player-clicked bubble (nurseManual) sends her
      var target=null,tkind=null,td=Infinity;placed.forEach(function(p){if(p.id==='eggbasket'&&p.egg&&p.egg.tendAppearedAt!=null&&(!p.egg.tapped||p.egg.nurseManual)&&!p.egg.nurseClaimed&&(p.egg.nurseManual||(_auto205&&QT>=p.egg.tendAppearedAt+AUTO_BUBBLE_S))){var d=p.egg.tendAppearedAt;if(d<td){td=d;target=p;tkind='tend';}}});
      if(!target){td=Infinity;placed.forEach(function(p){if(p.id==='eggbasket'&&p.egg&&p.egg.state==='spoiled'&&(!p.egg.spoilTapped||p.egg.nurseManual)&&!p.egg.nurseClaimed&&(p.egg.nurseManual||(_auto205&&QT>=(p.egg.spoilAppearedAt||0)+AUTO_BUBBLE_S))){var d=p.egg.spoilAppearedAt||0;if(d<td){td=d;target=p;tkind='spoil';}}});}
      if(target&&rj.phase!=='tendWalk'&&rj.phase!=='tend'){var side=a.x<=target.cx?-1:1;rj.phase='tendWalk';rj.face=-side;a.state='walk';
        if(target.egg)target.egg.nurseClaimed=true; // bubble goes, like a player tap
        walkAnt(a,{x:target.cx+side*14,y:target.floorY+8},function(){
          if(tkind==='tend'&&target.egg&&target.egg.tendAppearedAt!=null){markTend(target);floatTxt('\u2665',target.cx,target.floorY-10);creditRound205(a);} // v205 tend = 1 round
          else if(tkind==='spoil'&&target.egg&&target.egg.state==='spoiled'){target.egg=null;creditRound205(a);} // v205 spoil-clear = 1 round
          if(a.roomJob){a.roomJob.phase='tend';a.roomJob.until=QT+2;a.roomJob.animT0=QT;a.roomJob.face=-side;a.state='roomwork';}});return;} // stands beside the basket, facing it
      if(rj.phase==='tendWalk')return;
      if(QT>=rj.until){var home=null,hd=Infinity;placed.forEach(function(p){if(p.id==='eggbasket'){var d=Math.hypot(p.cx-a.x,p.floorY-a.y);if(d<hd){hd=d;home=p;}}});
        if(home){rj.idx=(rj.idx+1)%3; if(rj.idx===1){var wx205=home.cx+(Math.random()*64-32);roomJobWalk(a,wx205,home.floorY+22+Math.random()*14,'walkaround',3,wx205>=home.cx?1:-1);} else {var hs=a.x<=home.cx?-1:1;roomJobWalk(a,home.cx+hs*16,home.floorY+10,'station',4,-hs);}} // v205 wander/idle near baskets, then check the cribs
        else{var nur=null;placed.forEach(function(p){if(p.id==='nursery')nur=p;});var nc=nur?roomCentre(nur):c;roomJobWalk(a,nc.x+(Math.random()*40-20),nc.y+30,'station',4,1);}}return;}
    // teacher / doctor / clinic nurse routine loop
    if(QT<rj.until||a.state==='walk')return;
    rj.idx=(rj.idx+1)%4;
    if(rj.idx===0)roomJobWalk(a,s.x,s.y,'station',rj.role==='teacher'?4:3,s.face);
    else if(rj.idx===1){
      if(rj.role==='teacher')roomJobWalk(a,c.x,c.y-8,'check',3);
      else{ // v171 (Chris): walk UP TO the patient's bed — beside that bed, facing it — before the check animation; no patient, walk to a bed the same way
        var beds171=clinicBeds().filter(function(b){return b.roomUid===rj.roomUid;});
        var pat171=ANTS.filter(function(x){return x.patient&&x.patient.roomUid===rj.roomUid&&x.state==='patient';});
        var bed171=null;
        if(pat171.length){var pp=pat171[Math.floor(Math.random()*pat171.length)];bed171=beds171.filter(function(b){return b.bed===pp.patient.bed;})[0]||null;}
        if(!bed171&&beds171.length)bed171=beds171[Math.floor(Math.random()*beds171.length)];
        if(bed171){var bs171=bed171.x<c.x?-1:1;roomJobWalk(a,bed171.x-bs171*18,bed171.y+10,'check',3,bs171);}
        else roomJobWalk(a,c.x+24,c.y+8,'check',3,1);
      }}
    else if(rj.idx===2){if(rj.role==='teacher')roomJobWalk(a,c.x,c.y-20,'desk',3); else{var wx=c.x+(Math.random()*56-28);roomJobWalk(a,wx,c.y+42,'walkaround',3,wx>=c.x?1:-1);}}
    else roomJobWalk(a,s.x,s.y,'station',3,s.face);}
  function resetRoomJobAnt(a){a.job=null;a.roomJob=null;a.patient=null;a.state='idle';a.path=[];a.cb=null;}
  function releaseRoomJobsFor(p){ANTS.forEach(function(a){if(a.roomJob&&a.roomJob.roomUid===p.uid)resetRoomJobAnt(a);if(a.patient&&a.patient.roomUid===p.uid)a.patient=null;});}
  // v160 (Chris): Clinic pays +$1 every 5 minutes when fully staffed —
  // trained doctor + trained clinic nurse (the basket nurse is out tending
  // eggs and does not count). Timer pauses while unstaffed, never resets.
  function clinicFullyStaffed(uid){
    var doc=false,nur=false;
    ANTS.forEach(function(a){if(a.roomJob&&a.roomJob.roomUid===uid&&a.roomJob.trained){if(a.job==='doctor')doc=true;if(a.job==='nurse'&&a.roomJob.duty==='clinic')nur=true;}});
    return doc&&nur;}
  function stepClinicPay(dt){placed.forEach(function(p){if(p.id!=='clinic'||p.building)return;
    if(!clinicFullyStaffed(p.uid))return;
    p.clinicPayT=(p.clinicPayT||0)+dt;
    if(p.clinicPayT>=300){p.clinicPayT-=300;var c=roomCentre(p);roomBonus(c.x,c.y);}});}
  // starvation
  var starveNextDeath=null;
  function clinicBeds(){var out=[];placed.forEach(function(p){if(p.id==='clinic'&&!p.building){var c=roomCentre(p);[[-24,-6],[24,-6],[-31,38],[31,38]].forEach(function(o,i){out.push({roomUid:p.uid,bed:i,x:c.x+o[0],y:c.y+o[1]});});}});return out;}
  function stepStarvation(){
    var hungry=(MV.food<=0||MV.water<=0), both=(MV.food<=0&&MV.water<=0);
    if(!hungry){starveNextDeath=null;ANTS.forEach(function(a){if(a.patient){a.patient=null;a.state='idle';if(a.roomJob){a.roomJob.phase='station';a.roomJob.until=QT+1;}}});return;}
    var beds=clinicBeds(),taken={};ANTS.forEach(function(a){if(a.patient)taken[a.patient.roomUid+':'+a.patient.bed]=true;});
    var candidates=ANTS.filter(function(a){return a.m>KID_SCALE&&a.schooled&&!a.patient&&a.state!=='gone'&&['teacher','doctor','nurse'].indexOf(a.job)<0;});
    candidates.forEach(function(a){var bed=beds.filter(function(b){return !taken[b.roomUid+':'+b.bed];})[0];
      if(bed){taken[bed.roomUid+':'+bed.bed]=true;a.patient={roomUid:bed.roomUid,bed:bed.bed,since:QT,deadline:both?QT+300:null};a.state='walk';walkAnt(a,{x:bed.x,y:bed.y},function(){if(a.patient)a.state='patient';});}});
    if(!both){starveNextDeath=null;return;}
    ANTS.forEach(function(a){if(a.patient&&a.patient.deadline==null)a.patient.deadline=QT+300;});
    if(starveNextDeath==null)starveNextDeath=QT+60;
    // bed patients die at their 5-min deadline
    for(var i=ANTS.length-1;i>=0;i--){var a=ANTS[i];if(a.patient&&a.patient.deadline&&QT>=a.patient.deadline)killAnt(a);}
    if(QT>=starveNextDeath){starveNextDeath=QT+60;
      var pool=ANTS.filter(function(a){return a.m>KID_SCALE&&a.schooled&&!a.patient&&['teacher','doctor','nurse'].indexOf(a.job)<0;});
      if(!pool.length)pool=ANTS.filter(function(a){return a.m>KID_SCALE&&a.schooled&&!a.patient;});
      if(pool.length)killAnt(pool[Math.floor(Math.random()*pool.length)]);}}
  function killAnt(a){a.state='gone';a.hidden=true;a.job=null;a.roomJob=null;a.patient=null;a.path=[];a.cb=null;
    var i=ANTS.indexOf(a);if(i>=0)ANTS.splice(i,1);renderMenu();}
  // ---- the trade driver (runs every tick from stepKids) ----
  function stepTrade(dt) {
    for (var i = 0; i < ANTS.length; i++) {
      var a = ANTS[i];
      if (a.state === 'train' && a.train && QT >= a.train.until) finishTrain(a);
      else if (a.state === 'dig' && a.mine && a.mine.phase === 'dig') stepMinerAnt(a, dt); // v128: miner team member digging his sector of the team's hexagon
      else if (a.job === 'scout' && a.scout) stepScoutAnt(a, dt); // v128: scout team leader tile machine
      else if (a.job === 'scout' && a.follow) stepFollower(a, dt); // v128: scout team member explores his sector
      else if (a.job === 'soldier' && a.guard) stepSoldierUp(a, dt); // v92: the soldier patrols UPSTAIRS around the full home tile (v52 was the tight arc at the hole)
      else if (a.job === 'runner' && a.supply) stepSupplyAnt(a, dt); // v110: the runner ferries seed pieces (seed <-> storage room)
      else if (a.job === 'weeder') stepWeederAnt(a, dt); // v110: retry a waiting weeder when a plot/garden space opens
      else if (a.job === 'accountant') stepAccountantAnt(a, dt);
      else if (a.roomJob) stepRoomJob(a, dt); // v140
    }
    stepWeedJobs(dt); // v110: plot/Garden timers + vegetation growth
    stepClinicPay(dt); // v160: clinic +$1/5min fully staffed
    tryAssignTrades();
  }
  function releaseTradeFor(p) {
    // A trade item was erased or picked up to move: an ant walking to train
    // there, or training there, loses the spot — his job is cancelled (he
    // never trained) and he idles, so tryAssignTrade can send him elsewhere.
    // An ant who already finished training keeps his job: his work does not
    // need the item any more (the miner's hex, the scout's hole, the
    // soldier's arc are all independent of it).
    for (var i = 0; i < ANTS.length; i++) {
      var a = ANTS[i];
      if (a.tradeItem === p.uid || (a.train && a.train.uid === p.uid)) {
        a.tradeItem = null; a.train = null; a.job = null; a.cb = null; a.path = []; // v135: no stale startTrain callback survives the pickup
        if (a.state === 'train' || a.state === 'walk') { a.state = 'idle'; }
      }
    }
  }

  // ---- CHECKPOINT 2: the four item reactions (v1 queenScript, at placed positions) ----
  // The 4 items ARE the 4 rooms without walls (bed = royal, fridge = kitchen,
  // cooler = water, basket = nursery). Each reaction uses its PLACED position
  // in the entrance hexagon, not a fixed room spot. The bed gate opens when
  // she settles on the bed (openBedGate); the other reactions unlock nothing —
  // after the bed, the three are buildable in any order. The reactions run only
  // after the item is built (the cloud is gone); the build sequence calls
  // them. While she eats, leaves fly from the fridge to the FOOD meter; while
  // she drinks, droplets fly from the cooler to the WATER meter (v1 flyIcons).
  // v1's doLay needs the whole egg/generation system, so the basket is walk ->
  // wait (the lay wait) -> return home; no eggs appear yet.
  function itemSpot(id, cx, floorY) {
    // Bed: ON the bed (v1 royal: feet ~17.5% up from the bed's foot).
    // Others: just in front of the item.
    if (id === 'leafbed') {
      var it = itemById(id);
      var h = it ? itemH(it) : 0;
      return { x: cx, y: floorY - h * 0.175 };
    }
    if (id === 'queenschamber') return { x: cx - 1.7, y: floorY - itemH(itemById(id)) / 2 + 9 }; // v138: on the leaf bed in Chris's chamber picture (template foot spot)
    if (id === 'kitchen' || id === 'nursery' || id === 'school' || id === 'clinic' || id === 'playground' || id === 'gym') return { x: cx, y: floorY - itemH(itemById(id)) / 2 + 48 }; // v138: front inside the hexagon (the tall furniture canvas puts floorY far below it)
    return { x: cx, y: floorY + 6 };
  }
  // ---- CHECKPOINT 2: flying eat/drink icons (v1 flyIcons, index.html ~973-978) ----
  // v1: 5 leaves fly from the fridge/counter to the FOOD meter while she eats
  // (3s), 5 droplets fly from the cooler/tank to the WATER meter while she
  // drinks (3s). Same icons, same count (5), same stagger (175ms) and flight
  // (750ms) as v1, same keyframes (up-arc then to the target). The target is
  // the meter row's icon at the top of the screen — the leaves fly UP TO THE
  // RIGHT into the food meter, the droplets into the water meter — and each
  // landing steps that meter up (v1: the meter steps up as each lands). Runs
  // on every eat/drink — the first one and every later one from the
  // room-timer bubble — because it lives in runItemScript, the one entry
  // point for both. (v1's scr is worldToScreen here; the old code called a
  // global scr that does not exist in this build, so nothing flew.)
  var FLY = { food: { n: 5, ic: 'assets/icons/fi_leaf.webp' }, water: { n: 5, ic: 'assets/icons/icon_water_droplet.png' } };
  var FLY_MS = 750, FLY_STAGGER_MS = 175; // v1 COIN.FLY_MS / COIN.STAGGER_MS
  // v1's food/water meters (index.html METERS/MV): cap 100, start 70, a full
  // eat/drink cycle fills 35 (food) / 40 (water), split across the 5 icons.
  // v93 (Chris, Dec 6): the meters DRAIN again at the v1 rate — food
  // 1.0/min, water 1.2/min — so the queen's food and water visibly go down
  // over time (food 70 -> 60 and water 70 -> 58 over 10 min). The drain
  // was never ported ("No drain in checkpoint 2"), so the meters sat at 70
  // forever; that is the bug Chris noticed. Clamped at 0 (nothing in this
  // build gates on the meters, so an empty meter is display-only).
  var METERS = { food: { cap: 100, start: 70, fillPerCycle: 35, drainPerMin: 1.0 }, water: { cap: 100, start: 70, fillPerCycle: 40, drainPerMin: 1.2 } };
  var MV = { food: METERS.food.start, water: METERS.water.start };
  function flyIcons(kind, srcX, srcY, mult) {
    var cfg = FLY[kind];
    if (!cfg) return;
    var gameEl = document.querySelector('#game');
    if (!gameEl) return;
    var step = METERS[kind].fillPerCycle * (mult||1) / cfg.n;
    flashMeters(); // the meters show while the icons fly to them
    for (var i = 0; i < cfg.n; i++) {
      (function (k) {
        setTimeout(function () {
          if (kind === 'water') snd('pop'); // v173: pop for each water piece; no food pops
          // v1: the source and the meter target are read at flight time.
          var s = worldToScreen(srcX, srcY);
          var tx = s.x, ty = s.y;
          var row = metersEl ? metersEl.querySelector('[data-m="' + kind + '"] i') : null;
          if (row) {
            var gr = gameEl.getBoundingClientRect(), hr = row.getBoundingClientRect();
            tx = hr.left - gr.left + hr.width / 2;
            ty = hr.top - gr.top + hr.height / 2;
          }
          var c = document.createElement('img');
          c.className = 'bvFly'; c.alt = ''; c.src = cfg.ic;
          c.style.left = s.x + 'px'; c.style.top = s.y + 'px';
          gameEl.appendChild(c);
          var done = function () {
            if (c.parentNode) c.parentNode.removeChild(c);
            MV[kind] = Math.min(METERS[kind].cap, MV[kind] + step); // v1: the meter steps up as each lands
            checkFullMetersReward(); // v157: pays the moment the second meter lands on 100
            hudMeters();
            flashMeters();
          };
          if (c.animate) {
            var a = c.animate([
              { transform: 'translate(0,0) scale(.6)', opacity: 1 },
              { transform: 'translate(0,-26px) scale(1.15)', opacity: 1, offset: .22 },
              { transform: 'translate(' + (tx - s.x) + 'px,' + (ty - s.y) + 'px) scale(.8)', opacity: .95 }
            ], { duration: FLY_MS, easing: 'ease-in' });
            a.onfinish = done;
          } else setTimeout(done, FLY_MS);
        }, k * FLY_STAGGER_MS);
      })(i);
    }
  }
  function spawnRoomSlots(room) { // v137: Nursery = 3 egg baskets, School = 4 desks, as real slots inside the room (drawer + re-pick rules apply like items)
    if (placed.some(function (p) { return p.roomUid === room.uid; })) return;
    // v138: slots sit ON the furniture in Chris's exact room pictures —
    // the three nursery baskets and four school desks, at their template
    // foot spots (world offsets from the hexagon centre).
    var specs = room.id === 'nursery' ? [{ id: 'eggbasket', w: 9.69, spots: [[-9.6, -32.8], [-49.4, 26.9], [27.6, 33.8]] }] // v152 baskets in approved picture
      : room.id === 'playground' ? [ // v142 four park slots on the approved furniture
          { id: 'swingset', w: 26.0, spots: [[0, -39.4]] }, { id: 'slide', w: 21.5, spots: [[-39.4, -10.3]] },
          { id: 'spinningcircle', w: 27.7, spots: [[42.3, 14.8]] }, { id: 'teetertotter', w: 34.6, spots: [[0, 53.2]] }] // v152 true-size pieces
      : room.id === 'gym' ? [ // v142 four soldier stations; treadmill slot trains soldier here
          { id: 'chinup', w: 32, trade: 'soldier', spots: [[-17.3, -23.8]] }, { id: 'benchpress', w: 33.2, trade: 'soldier', spots: [[15.6, -36.8]] },
          { id: 'dumbbell', w: 23.5, trade: 'soldier', spots: [[-37.3, 38.5]] }, { id: 'treadmill', w: 34.5, trade: 'soldier', spots: [[34.2, 29.8]] }] // v152 true-size stations
      : [{ id: 'desk', w: 12.5, spots: [[-20.0, -9.6], [19.8, -9.6], [-29.3, 15.5], [29.5, 15.5]] }]; // v202: ON the desks baked in the school picture (measured), not 29 units below them
    var cy = room.floorY - itemH(itemById(room.id)) / 2; // hexagon centre
    specs.forEach(function (spec) { spec.spots.forEach(function (sp) {
      placed.push({ uid: nextUid++, id: spec.id, cx: room.cx + sp[0], floorY: cy + sp[1], w: spec.w, building: false, t0: QT, cost: 0, roomSlot: true, roomUid: room.uid, slotTrade: spec.trade || null, hideSlot: (room.id === 'gym' || room.id === 'school' || (room.id === 'playground' && (spec.id === 'slide' || spec.id === 'spinningcircle'))) }); // v202 hideSlot: picture furniture vs individual animated
    }); });
    if (room.id === 'school') for (var gi = 0; gi < GENS.length; gi++) if (GENS[gi].stage === 'playground' && GENS[gi].phase === 'wait') goToSchool(GENS[gi]);
  }
  function kitchenBountyMult(uid){var room=placedByUid(uid);if(!room)return 1;var c=roomCentre(room),f=false,w=false;placed.forEach(function(p){if(hexDist(p.cx,p.floorY,c.x,c.y,HEXW)<=0){if(p.id==='fridge')f=true;if(p.id==='watercooler')w=true;}});return (f&&w)?2:1;} // v140
  function runItemScript(id, cx, floorY, uid) {
    var spot = itemSpot(id, cx, floorY);
    runningScriptId = (uid != null ? uid : id);
    if (id === 'leafbed') {
      // v1 queenScript royal: walks to the leaf bed by herself and settles.
      QN.busy = true;
      queenTo(spot.x, spot.y, function () {
        QN.home = { x: spot.x, y: spot.y }; QN.settled = true;
        if (uid != null) QN.homeUid = uid; // the bed she settled on (for multiples: erasing another bed keeps her home)
        queenWait(BED_WAIT_S, function () { QN.busy = false; runningScriptId = null; openBedGate(); runPending(); });
      });
    } else if (id === 'fridge') {
      // v1 queenScript kitchen: walks to the fridge and eats, then returns home.
      QN.busy = true;
      queenTo(spot.x, spot.y, function () {
        snd('eating'); flyIcons('food', cx, floorY - itemH(itemById('fridge')) / 2); // v173 eating + v1: leaves fly from the fridge to her while she eats
        queenWait(EAT_WAIT_S, function () { queenHome(function () { QN.busy = false; runningScriptId = null; runPending(); }); });
      });
    } else if (id === 'watercooler') {
      // v1 queenScript water: walks to the cooler and drinks, then returns home.
      QN.busy = true;
      queenTo(spot.x, spot.y, function () {
        flyIcons('water', cx, floorY - itemH(itemById('watercooler')) / 2); // v1: droplets fly from the cooler to her while she drinks
        queenWait(DRINK_WAIT_S, function () { queenHome(function () { QN.busy = false; runningScriptId = null; runPending(); }); });
      });
    } else if (id === 'eggbasket') {
      // v1 queenScript nursery (doLay) minus the egg system: walks to the
      // basket, waits the lay wait, the two eggs appear and the cycle starts,
      // then returns home. No eggs appear yet in the old build — now they do.
      QN.busy = true;
      queenTo(spot.x, spot.y, function () {
        queenWait(LAY_WAIT_S, function () {
          var bp = uid != null ? basketByUid(uid) : basketPlaced(); // v126: the basket just built
          if (bp && !bp.egg) layEggs(bp);
          queenHome(function () { QN.busy = false; runningScriptId = null; armFirstPlayHatch(bp); runPending(); });
        });
      });
    } else if (id === 'slide' || id === 'swingset' || id === 'teetertotter' || id === 'spinningcircle') {
      // CHECKPOINT 3 (v1): the queen has no reaction to the playground — the
      // KIDS go there. The queen walks to the spot (the build sequence), then
      // returns home; a generation waiting near the nursery is sent to play.
      QN.busy = true;
      queenTo(spot.x, spot.y, function () {
        queenWait(0.5, function () {
          queenHome(function () { QN.busy = false; runningScriptId = null; runPending(); });
        });
        for (var i = 0; i < GENS.length; i++) {
          var g = GENS[i];
          if (g.stage === 'nursery' && (g.phase === 'idle' || g.phase === 'wait')) goToPlayground(g);
          // v30 fix 4: a NEW park item means a free slot — an idle kid who
          // was waiting near the birth area takes it.
          if (g.stage === 'playground') tryAssignIdleKids(g);
        }
      });
    } else if (id === 'desk') {
      // CHECKPOINT 3 (v1): the queen has no reaction to the school — the
      // KIDS go there. The queen walks to the spot, then returns home; a
      // generation waiting for school (playground done) is sent to the desk.
      QN.busy = true;
      queenTo(spot.x, spot.y, function () {
        queenWait(0.5, function () {
          queenHome(function () { QN.busy = false; runningScriptId = null; runPending(); });
        });
        for (var i = 0; i < GENS.length; i++) {
          var g = GENS[i];
          if (g.stage === 'playground' && g.phase === 'wait') goToSchool(g);
        }
      });
    } else if (id === 'globe' || id === 'bonsai' || id === 'easelchalk' || id === 'easelmap' || id === 'dumbbell' || id === 'treadmill') {
      // CHECKPOINT 4 (v1): the queen has no reaction to trade school — the
      // GROWN ANTS go there. She walks to the spot, then returns home; a
      // grown ant waiting at a desk is sent to the new trade item.
      QN.busy = true;
      queenTo(spot.x, spot.y, function () {
        queenWait(0.5, function () {
          queenHome(function () { QN.busy = false; runningScriptId = null; runPending(); });
        });
        tryAssignTrades();
      });
    } else if (id === 'kitchen') { // v137: eats AND drinks, +$1 room bonus, then home
      QN.busy = true;
      queenTo(spot.x, spot.y, function () {
        var _km = kitchenBountyMult(uid); // v140 fridge+cooler inside doubles
        flyIcons('food', cx, floorY - itemH(itemById('kitchen')) / 2, _km);
        flyIcons('water', cx, floorY - itemH(itemById('kitchen')) / 2, _km);
        // v157: no kitchen-only bonus — checkFullMetersReward pays +$1 once when both meters land on 100, any source
        queenWait(EAT_WAIT_S, function () { queenHome(function () { QN.busy = false; runningScriptId = null; runPending(); }); });
      });
    } else if (id === 'queenschamber') { // v137: chamber bed becomes home; she goes back and DESTROYS her old leaf bed, then settles in the chamber
      QN.busy = true;
      var oldBed = null;
      for (var bi = 0; bi < placed.length; bi++) if (placed[bi].id === 'leafbed') { oldBed = placed[bi]; break; }
      var settleChamber = function () {
        queenTo(spot.x, spot.y, function () {
          QN.home = { x: spot.x, y: spot.y }; QN.settled = true; if (uid != null) QN.homeUid = uid;
          queenWait(BED_WAIT_S, function () { QN.busy = false; runningScriptId = null; openBedGate(); runPending(); });
        });
      };
      if (oldBed) {
        queenTo(oldBed.cx, oldBed.floorY + 6, function () {
          queenWait(1, function () { // she destroys the old bed herself
            var idx = placed.indexOf(oldBed);
            if (idx >= 0) { placed.splice(idx, 1); onItemRemoved(oldBed); }
            renderMenu(); settleChamber();
          });
        });
      } else settleChamber();
    } else if (id === 'storageroom' || id === 'garden' || id === 'nursery' || id === 'foodstorage' || id === 'school' || id === 'clinic' || id === 'playground' || id === 'gym') {
      // v101: the queen has no reaction to the storage room — the SUPPLY
      // CHAIN ants go there. She walks to the spot, then returns home.
      // (Without a case here she would stay busy forever after the build:
      // beginBuild leaves QN.busy true and only a runItemScript branch
      // frees her.)
      QN.busy = true;
      queenTo(spot.x, spot.y, function () {
        queenWait(0.5, function () {
          queenHome(function () { QN.busy = false; runningScriptId = null; runPending(); });
        });
      });
    }
  }
  function runPending() {
    if (QN.busy) return;
    // A build waiting for the queen goes first, then a queued reaction.
    if (activeBuild) return; // activeBuild implies busy; a stale one must not stall the queue
    // v91 (Chris, Dec 4): a TAPPED egg tend queued while the queen was busy
    // must not stall forever. runBasketPending() is the only drain that
    // looks at basketQueue, and it is only called when a BASKET job
    // finishes — a tend tapped during a build (or any non-basket job) sat
    // queued while runPending() ran on every other job's completion, so
    // the tap had hidden the timer (tapped=true) and the egg then sat
    // with no timer, no bubble, no next tend and no hatch. Drain the
    // basket queue here too; a moot job (basket/egg gone) falls through
    // to the builds below instead of stalling them.
    var k = basketQueue.shift();
    if (k) {
      runBasketJob(k.kind, k.uid);
      if (QN.busy) return; // the basket job started; it drains the rest when done
    }
    var b = buildQueue.shift();
    if (b) { beginBuild(b); return; }
    var next = pendingScripts.shift();
    if (next) runItemScript(next.id, next.cx, next.floorY, next.uid);
  }
  // ---- CHECKPOINT 2: the build sequence (v1 index.html build() / stepAuto / drawBuildCloud) ----
  // v1: the player picks a spot; the queen WALKS to the spot first; ONLY when
  // she arrives does the cloud begin (she digs, the cloud covers the spot for
  // BUILD_SECONDS); when the cloud clears the item is revealed underneath; the
  // timer starts only after the item is built; then she does the item's
  // reaction. The item is added to placed[] at pick time with t0 = DIG_PEND
  // (not dug yet — no cloud, invisible, v1 build() / notes1 #5); t0 is set to
  // the queen clock when she arrives and starts digging.
  var BUILD_SECONDS = 5; // v1
  var BUILD_FX = { REVEAL_S: 1.7, GROW_S: 0.45, COLS: ['188,152,105', '201,172,126', '155,120,76'] }; // v1
  var DIG_PEND = 1e9; // v1: room not dug yet (no cloud, invisible)
  var buildQueue = []; // {uid, id, cx, floorY} waiting for the queen
  var activeBuild = null; // {uid, id, cx, floorY} while she walks / the cloud runs
  function buildCover(tt) { // v1 buildCover: cover grows in, then fades as the room reveals
    var out = ease(clamp((tt - (BUILD_SECONDS - BUILD_FX.REVEAL_S)) / BUILD_FX.REVEAL_S));
    return { cover: ease(clamp(tt / BUILD_FX.GROW_S)) * (1 - out), room: out };
  }
  function startBuild(uid, id, cx, floorY) {
    if (QN.busy || activeBuild) { buildQueue.push({ uid: uid, id: id, cx: cx, floorY: floorY }); return; }
    beginBuild({ uid: uid, id: id, cx: cx, floorY: floorY });
  }
  function beginBuild(job) {
    activeBuild = job;
    QN.busy = true;
    var spot = itemSpot(job.id, job.cx, job.floorY);
    queenTo(spot.x, spot.y, function () {
      // She arrived: the cloud begins NOW (v1: r.t0 = T when she digs).
      var p = null;
      for (var i = 0; i < placed.length; i++) if (placed[i].uid === job.uid) { p = placed[i]; break; }
      if (!p) { activeBuild = null; QN.busy = false; runPending(); return; } // erased while she walked
      p.t0 = QT;
      QN.dig = { t0: QT }; snd('building'); // v173: building sound with the dust cloud; v1: she digs at the spot
      queenWait(BUILD_SECONDS, function () {
        // The cloud cleared: the item is built. Guard the erase-during-cloud case.
        var pp = null;
        for (var j = 0; j < placed.length; j++) if (placed[j].uid === job.uid) { pp = placed[j]; break; }
        QN.dig = null;
        activeBuild = null;
        if (!pp) { QN.busy = false; runPending(); return; }
        pp.building = false;
        resumeAntsAfterMove(pp, false); // v138: item rebuilt at its new spot — held ant walks there, timer resumes on arrival (no-op for a fresh build)
        // The basket unlocks when BOTH the fridge and the cooler are built:
        // re-render the menu so it appears the moment the second one is revealed.
        // v48 (Chris, Nov 18): the same for the trade chain — the easels
        // must appear the MOMENT the globe is built, and the gym items the
        // moment an easel is built, so the player can build the next trade
        // right away (not when the ant finishes training or goes off to work).
        // v101: the unlock order changed — the FRIDGE and COOLER appear the
        // moment the EGG BASKET is built, and the CHALKBOARD (supply chain
        // trainer) appears the moment the STORAGE ROOM is built. The menu
        // re-renders for those too, so the new card appears (and the v101
        // auto-open switches to its tab) the moment the build completes.
        if (job.id === 'eggbasket' || job.id === 'fridge' || job.id === 'watercooler' || job.id === 'globe' || job.id === 'bonsai' || job.id === 'easelchalk' || job.id === 'easelmap' || job.id === 'storageroom' || job.id === 'garden') renderMenu();
        if (job.id === 'storageroom' || job.id === 'foodstorage') { absorbSeedPile(pp); wakeMessyRunners(); } // v155: pile back into the room; runners clean the mess
        if (job.id === 'garden') onGardenBuilt(pp); // v110: plot weeders move in, plots fade
        if (job.id === 'nursery' || job.id === 'school' || job.id === 'playground' || job.id === 'gym') spawnRoomSlots(pp); // v137: 3 baskets / 4 desks inside the room
        if (IDEA_ROOMS.indexOf(job.id) >= 0) renderMenu();
        // The timer starts ONLY after the item is built (cloud gone), never
        // while the cloud is still going.
        if ((job.id === 'fridge' || job.id === 'watercooler' || job.id === 'kitchen') && !roomTimers[job.uid]) startRoomTimer(job.id, job.uid); // v126: the new copy's own timer (a moved copy keeps its running timer)
        runItemScript(job.id, job.cx, job.floorY, job.uid); // her reaction, then the unlock chain
      });
    });
  }
  function cancelBuild(uid) {
    for (var i = buildQueue.length - 1; i >= 0; i--) if (buildQueue[i].uid === uid) buildQueue.splice(i, 1);
    if (activeBuild && activeBuild.uid === uid) {
      activeBuild = null;
      QN.dig = null;
      QN.mode = 'idle'; QN.path = []; QN.cb = null; QN.busy = false;
      runPending();
    }
  }

  // ---- v138 (Chris, Dec 13): MOVING AN ITEM IN USE ----
  // Chris moved the slide and spinning wheel while ants were on them and
  // the ants kept animating in mid-air where the items used to be (the
  // rider is drawn from his piece; release left him idle-animating at the
  // stale spot). His chosen handling: "Ant walks to new spot, timer
  // resumes." Picking an item up PAUSES its ant (animation stops, timer
  // frozen, drawer occupancy kept — the item stays his); when the item is
  // back on the floor (move cancelled, or queen finished rebuilding it at
  // the new spot) the ant walks to it and the timer resumes from the
  // remaining time. Destroying still releases + re-picks (v135 rule).
  function holdAntsForMove(p) {
    for (var i = 0; i < ANTS.length; i++) {
      var a = ANTS[i];
      if (a.slot && a.slot.p.uid === p.uid) {
        if (a.state === 'ride') {
          var spot = rideSpot(p, a.slot.piece, a.slot.k);
          a.moveHold = { uid: p.uid, kind: 'ride', elapsed: QT - (a.arrT != null ? a.arrT : QT),
            remaining: Math.max(0, (a.arrT != null ? a.arrT : QT) + (a.rideDur != null ? a.rideDur : CYCLE1.PLAY_S) - QT) };
          a.state = 'idle'; a.x = spot.x; a.y = p.floorY; a.path = []; a.cb = null;
        } else if (a.state === 'walk') {
          a.moveHold = { uid: p.uid, kind: 'rideWalk' };
          a.state = 'idle'; a.path = []; a.cb = null;
        }
      }
      if (a.schoolDesk === p.uid && a.state !== 'gone') {
        if (a.toSchool && !a.schooled && a.state !== 'grow') {
          a.moveHold = { uid: p.uid, kind: 'desk', started: a.studyUntil != null,
            remaining: a.studyUntil != null ? Math.max(0, a.studyUntil - QT) : (a.studyDur != null ? a.studyDur : CYCLE1.SCHOOL_S) };
          a.studyUntil = null;
        } else {
          a.moveHold = { uid: p.uid, kind: 'deskGrown' };
        }
        if (a.state === 'walk' || a.state === 'idle') { a.state = 'idle'; a.path = []; a.cb = null; }
      }
      if (a.state === 'train' && a.train && a.train.uid === p.uid) {
        a.moveHold = { uid: p.uid, kind: 'train', elapsed: QT - a.train.t0, remaining: Math.max(0, a.train.until - QT) };
        a.state = 'idle'; a.path = []; a.cb = null;
      } else if (a.tradeItem === p.uid && a.state === 'walk') {
        a.moveHold = { uid: p.uid, kind: 'tradeWalk', trade: a.job };
        a.state = 'idle'; a.path = []; a.cb = null;
      }
    }
    if (p.id === 'nursery' || p.id === 'school') {
      // The room's slots move WITH the room (before v138 they stayed
      // orphaned at the old hexagon): hold their ants, lift the slots out,
      // restore them at the room's new hexagon on resume.
      p._heldSlots = [];
      for (var si = placed.length - 1; si >= 0; si--) {
        if (placed[si].roomUid !== p.uid) continue;
        var slot = placed.splice(si, 1)[0];
        slot._dx = slot.cx - p.cx; slot._dy = slot.floorY - p.floorY;
        holdAntsForMove(slot);
        p._heldSlots.push(slot);
      }
    }
    if (p.id === 'eggbasket' && p.egg) p._eggHoldAt = QT; // egg clock pauses while carried
    if (roomTimers[p.uid]) roomTimers[p.uid].pausedLeft = roomTimerLeft(p.uid); // fridge/cooler/kitchen timer pauses
    if ((p.id === 'leafbed' || p.id === 'queenschamber') && QN.homeUid === p.uid) {
      p._queenHome = { home: QN.home, settled: QN.settled };
      QN.home = null; QN.settled = false; // brain timer pauses off the bed, as always
    }
  }
  function resumeAntsAfterMove(p, cancelled) {
    if (p._heldSlots) {
      var held = p._heldSlots; p._heldSlots = null;
      held.forEach(function (slot) {
        slot.cx = p.cx + slot._dx; slot.floorY = p.floorY + slot._dy;
        placed.push(slot);
        resumeAntsAfterMove(slot, cancelled);
      });
    }
    if (p.id === 'eggbasket' && p.egg && p._eggHoldAt != null) {
      var shift = QT - p._eggHoldAt; p._eggHoldAt = null;
      ['laidAt', 'tendDueAt', 'tendAppearedAt', 'spoilAt', 'hatchAt', 'h0'].forEach(function (k) {
        if (p.egg[k] != null) p.egg[k] += shift;
      });
    }
    if (roomTimers[p.uid] && roomTimers[p.uid].pausedLeft != null) {
      var rt = roomTimers[p.uid];
      rt.start = QT - ((rt.id==='kitchen'?kitchenDur(p.uid):ROOM_STALL_S[rt.id]) - rt.pausedLeft);
      rt.ready = rt.pausedLeft <= 0; rt.pausedLeft = null;
    }
    if (p._queenHome) {
      if (cancelled) { QN.home = p._queenHome.home; QN.settled = p._queenHome.settled && !!QN.home && Math.hypot(queen.x - QN.home.x, queen.y - QN.home.y) < 6; }
      p._queenHome = null; // re-placed: the build script re-settles her at the new spot
    }
    for (var i = 0; i < ANTS.length; i++) {
      var a = ANTS[i];
      if (a.supply && a.supply.state === 'toRoom' && a.supply.roomUid === p.uid) {
        // a runner heading for the moved storage room retargets its new spot
        (function (ant) {
          walkAnt(ant, { x: p.cx, y: p.floorY }, function () { ant.supply.state = 'unload'; ant.supply.waitUntil = QT + SUPPLY_UNLOAD_S; });
        })(a);
      }
      if (!a.moveHold || a.moveHold.uid !== p.uid) continue;
      (function (ant, hold) {
        if (hold.kind === 'ride') {
          ant.slot.p = p; // same piece, new placed object
          ant.moveResume = true;
          var spot = rideSpot(p, ant.slot.piece, ant.slot.k);
          walkAnt(ant, { x: spot.x, y: spot.y }, function () {
            ant.moveResume = false; ant.moveHold = null;
            ant.state = 'ride'; ant.arrT = QT - hold.elapsed; // animation + timer resume where they paused
          });
        } else if (hold.kind === 'rideWalk') {
          ant.slot.p = p; ant.moveHold = null;
          var spot2 = rideSpot(p, ant.slot.piece, ant.slot.k);
          walkAnt(ant, { x: spot2.x, y: spot2.y }); // arrival starts the ride normally
        } else if (hold.kind === 'desk') {
          walkAnt(ant, { x: p.cx, y: p.floorY }, function () {
            ant.moveHold = null;
            if (!hold.started) { ant.studyDur = hold.remaining; p.uses = (p.uses || 0) + 1; }
            ant.studyUntil = QT + hold.remaining;
            if (ant.gen && ant.studyUntil > ant.gen.until) ant.gen.until = ant.studyUntil;
          });
        } else if (hold.kind === 'deskGrown') {
          walkAnt(ant, { x: p.cx, y: p.floorY }, function () { ant.moveHold = null; ant.state = 'idle'; });
        } else if (hold.kind === 'train') {
          walkAnt(ant, { x: p.cx, y: p.floorY }, function () {
            ant.moveHold = null; ant.state = 'train';
            ant.train.t0 = QT - hold.elapsed; ant.train.until = QT + hold.remaining; ant.arrT = ant.train.t0;
          });
        } else if (hold.kind === 'tradeWalk') {
          ant.moveHold = null;
          walkAnt(ant, { x: p.cx, y: p.floorY }, function () { startTrain(ant, p, hold.trade); });
        }
      })(a, a.moveHold);
    }
  }
  function onItemRemoved(p) {
    var id = p.id;
    cancelBuild(p.uid); // a build in progress for THIS copy stops with it, not the other copies
    // A copy of this type still on the floor keeps the type alive: pending
    // reactions re-point to it; only when the LAST copy goes do they drop.
    var remaining = null;
    for (var i = 0; i < placed.length; i++) if (placed[i].id === id) { remaining = placed[i]; break; }
    for (var i = pendingScripts.length - 1; i >= 0; i--) {
      if (pendingScripts[i].id !== id) continue;
      if (remaining) { pendingScripts[i].uid = remaining.uid; pendingScripts[i].cx = remaining.cx; pendingScripts[i].floorY = remaining.floorY; }
      else pendingScripts.splice(i, 1);
    }
    for (var j = basketQueue.length - 1; j >= 0; j--) if (basketQueue[j].uid === p.uid) basketQueue.splice(j, 1); // v126: only this basket's jobs
    if (id === 'fridge' || id === 'watercooler' || id === 'kitchen') clearRoomTimer(p.uid); // v126: only this copy's timer
    if (id === 'nursery' || id === 'school' || id === 'playground' || id === 'gym') { // v137/v142: destroying the room removes its slots (kids/eggs re-pick via releaseKidsFor)
      for (var si = placed.length - 1; si >= 0; si--) if (placed[si].roomUid === p.uid) { var slot = placed.splice(si, 1)[0]; releaseKidsFor(slot); }
    }
    if (id === 'queenschamber' && QN.homeUid === p.uid) { QN.home = null; QN.settled = false; QN.homeUid = null; }
    if (id === 'eggbasket' && !remaining) basketJob = null;
    if (id === 'slide' || id === 'swingset' || id === 'teetertotter' || id === 'spinningcircle' || id === 'desk') releaseKidsFor(p); // CHECKPOINT 3: free any kid riding it / at school there
    if (itemById(id) && itemById(id).trade) releaseTradeFor(p); // free any ant walking to train / training there
    if (id === 'storageroom' || id === 'foodstorage') leaveSeedPile(p); // v155: organized pile stays as an obstacle
    if (id === 'garden') releaseGardenWorkers(p);
    if (id==='school'||id==='kitchen'||id==='clinic') releaseRoomJobsFor(p); // v140 destroy resets training // v110: weeders move to another Garden / auto-plot
    // v100: removing an item does NOT reset the brain timer — it pauses
    // while she is off the bed and resumes when she settles back on it.
    if (id === 'leafbed') {
      // Her home is the bed she settled on; erasing a different bed leaves it.
      if (QN.homeUid === p.uid) { QN.home = null; QN.settled = false; QN.homeUid = null; }
      if (!remaining) closeBedGate(); // the bed is the gate: the last bed going hides the three again
    }
    if (runningScriptId === p.uid) {
      // She was mid-reaction to the copy that no longer exists: stop, stand still.
      runningScriptId = null;
      basketJob = null;
      QN.mode = 'idle'; QN.path = []; QN.cb = null; QN.busy = false;
      runPending();
    }
  }

  // ---- CHECKPOINT 2: the ONE entrance hexagon (visual, below the hole) ----
  // The hexagon Chris sees and confirmed, from the game's own grid overlay:
  // chamber centre (3599,1452), w 791 px = world centre (2812,5039), w 136.86.
  // This is NOT the placement grid's (0,0) at HEX (2812,4999.5) — the visual
  // entrance hex sits ~40 world units lower, near SPIRAL_W. Only this one hex
  // is the play area; the full hexagon pattern is NOT built.
  var HEXW = HEX.w;
  var ENTRANCE = { x: 2812, y: 5039 };
  // ---- v37: the brown fog as a SEPARATE clearable layer (Chris, Nov 16) ----
  // The underground is built in LAYERS. The dirt layer is
  // underground-map-hd.jpg (uniform light dirt, no fog). The brown fog sits
  // on top as its own layer. The live fog-map (underground-fog-map.jpg) is
  // that dirt WITH the fog baked in — it is used ONLY to initialise the fog
  // layer's shape, never drawn as the background, and never edited. The fog
  // layer is a low-res mask + canvas (the fog is soft/dark, so low res is
  // fine and the upscale blur softens the edge). The entrance hexagon is
  // cleared from it at game start; the miner will clear other hexagons one
  // at a time later (checkpoint 4). Never paste a dirt patch over the fog.
  // The mask is the source of truth (0 = clear dirt, 255 = fog); the canvas
  // is only the display of the mask. No full-res offscreen canvas: the fog
  // layer is 1/8 scale (704x1250, ~3.5 MB), never 5625x10000 (~225 MB).
  // ---- v38: the fog looks like ROCK, not solid brown (Chris, Nov 16) ----
  // v37's fog was one flat RGB [87,61,34] for every cell — it read as solid
  // brown, not fog. Chris wants rock. The rock is generated PROCEDURALLY in
  // code as a single continuous noise field over the fog layer — never tiled
  // from a small image (the old rock images failed because he could see the
  // pattern when zoomed out) and never copied/pasted from an image file (he
  // forbade pasting image parts). A single continuous field has no tile
  // seams and no repetition, so there is nothing to spot at any zoom. It is
  // generated ONCE at init (not per frame), at fog resolution (704x1250),
  // and the mask stays the source of truth (0 = clear dirt, 255 = fog).
  // The noise is deterministic (fixed seed) so the rock is the same every
  // load. The hash is non-periodic: it mixes the absolute integer grid
  // coordinates, never wraps them, so the field cannot repeat.
  var FOG_FC = 8;
  var FOG_FW = Math.ceil(WORLD.w / FOG_FC), FOG_FH = Math.ceil(WORLD.h / FOG_FC);
  var FOG_RED = 120; // fog-map pixels with red below this are fog (fog ~87, clear ~153)
  var FOG_FEATHER = 20; // world units of soft edge when a hexagon is cleared
  var fogMask = new Uint8Array(FOG_FW * FOG_FH); // 0 = clear, 255 = fog
  var fogC = null, fogX = null, fogImg = null, fogReady = false, fogInitFailed = false;
  // v92 (Chris, Dec 5): the dirty rectangle of the fog mask — the cells
  // that changed since the last canvas sync. The miner's dig only ever
  // touches a few hundred cells per step, so syncing just that rect
  // (instead of all 704x1250 = 880,000 cells every 0.5 s) removes the
  // main-thread spike that showed as flicker while he digs. null = nothing
  // changed since the last sync. Set to the full mask for the first sync
  // (initFog), when the whole mask is new.
  var fogDirty = null;
  function markFogDirty(i0, i1, j0, j1) {
    if (!fogDirty) fogDirty = { i0: i0, i1: i1, j0: j0, j1: j1 };
    else {
      if (i0 < fogDirty.i0) fogDirty.i0 = i0;
      if (i1 > fogDirty.i1) fogDirty.i1 = i1;
      if (j0 < fogDirty.j0) fogDirty.j0 = j0;
      if (j1 > fogDirty.j1) fogDirty.j1 = j1;
    }
  }
  // Signed distance from a point to a hexagon edge (negative inside,
  // positive outside, 0 on the edge). Convex-polygon SDF: the max over the
  // six edge normals of (dot(p - centre, n) - apothem).
  function hexDist(px, py, cx, cy, w) {
    var dx = px - cx, dy = py - cy, a = w * Math.sqrt(3) / 4, s3 = Math.sqrt(3) / 2;
    var d0 = dx * s3 + dy * 0.5 - a, d1 = dy - a, d2 = -dx * s3 + dy * 0.5 - a;
    var d3 = -dx * s3 - dy * 0.5 - a, d4 = -dy - a, d5 = dx * s3 - dy * 0.5 - a;
    return Math.max(d0, d1, d2, d3, d4, d5);
  }
  // Threshold fog-map pixels into the fog mask: dark = fog (255), light =
  // clear pocket (0). data is an ImageData.data RGBA array, already at fog
  // resolution (FOG_FW x FOG_FH). Returns the number of fog cells.
  function fogThreshold(data) {
    var n = 0, i, cell;
    for (i = 0; i < data.length; i += 4) {
      cell = i / 4;
      if (cell >= fogMask.length) break;
      if (data[i] < FOG_RED) { fogMask[cell] = 255; n++; } else { fogMask[cell] = 0; }
    }
    return n;
  }
  // Erase one hexagon from the fog mask with a SOFT feathered edge (no hard
  // line, no sticker edge). The feather runs OUTWARD from the hexagon edge:
  // fully clear (0) at the edge itself, ramping to full fog over
  // FOG_FEATHER world units outside. v91 (Chris, Dec 4): the old feather
  // was CENTRED on the edge (t=(d+10)/20, so the edge itself stayed 50%
  // fog) — the shared edge between two cleared hexagons kept a dark line,
  // a visible "joint" seam. With the feather outward, two cleared
  // hexagons join with no line at all, and the outer boundary still has
  // the same 20-unit soft transition into the fog. Only clears (never
  // re-fogs). Only cells in the hexagon's bounding box are touched.
  function clearFogHexMask(cx, cy, w) {
    var r = w / 2 + FOG_FEATHER;
    var i0 = Math.max(0, Math.floor((cx - r) / FOG_FC)), i1 = Math.min(FOG_FW - 1, Math.ceil((cx + r) / FOG_FC));
    var j0 = Math.max(0, Math.floor((cy - r) / FOG_FC)), j1 = Math.min(FOG_FH - 1, Math.ceil((cy + r) / FOG_FC));
    var i, j, k, px, py, d, t, target;
    for (j = j0; j <= j1; j++) {
      for (i = i0; i <= i1; i++) {
        px = i * FOG_FC + FOG_FC / 2; py = j * FOG_FC + FOG_FC / 2;
        d = hexDist(px, py, cx, cy, w);
        t = d / FOG_FEATHER; if (t < 0) t = 0; else if (t > 1) t = 1;
        target = Math.round(255 * t);
        k = j * FOG_FW + i;
        if (target < fogMask[k]) fogMask[k] = target;
      }
    }
    markFogDirty(i0, i1, j0, j1);
  }
  // v46 (Chris): PROGRESSIVE reveal of one hexagon — the miner discovers
  // it the way the scout discovers a tile, but 10x slower. Clears the fog
  // inside hexagon (cx,cy,w) only up to a soft circular front of radius r
  // around the dig point (fx,fy): the reveal starts at the edge where he
  // digs and spreads across the hexagon as r grows. A cell is clear only
  // when BOTH the hexagon feather AND the reveal front say clear (the mask
  // value is the max of the two), so the reveal never clears fog outside
  // the hexagon. The hexagon feather is the same outward feather as
  // clearFogHexMask (v91: fully clear at the edge, so no joint seam when
  // the hexagon joins the exposed area). Only clears (never re-fogs).
  // Only cells in the hexagon's bounding box are touched.
  function clearFogHexPartialMask(cx, cy, w, fx, fy, r) {
    var R = w / 2 + FOG_FEATHER, f2 = FOG_FEATHER / 2;
    var i0 = Math.max(0, Math.floor((cx - R) / FOG_FC)), i1 = Math.min(FOG_FW - 1, Math.ceil((cx + R) / FOG_FC));
    var j0 = Math.max(0, Math.floor((cy - R) / FOG_FC)), j1 = Math.min(FOG_FH - 1, Math.ceil((cy + R) / FOG_FC));
    var i, j, k, px, py, d, t, target, dr, tr, reveal;
    for (j = j0; j <= j1; j++) {
      for (i = i0; i <= i1; i++) {
        px = i * FOG_FC + FOG_FC / 2; py = j * FOG_FC + FOG_FC / 2;
        d = hexDist(px, py, cx, cy, w);
        t = d / FOG_FEATHER; if (t < 0) t = 0; else if (t > 1) t = 1;
        target = Math.round(255 * t);
        // Reveal front: soft circle of radius r around the dig point.
        dr = Math.hypot(px - fx, py - fy);
        tr = (dr - r + f2) / FOG_FEATHER; if (tr < 0) tr = 0; else if (tr > 1) tr = 1;
        reveal = Math.round(255 * tr);
        if (reveal > target) target = reveal;
        k = j * FOG_FW + i;
        if (target < fogMask[k]) fogMask[k] = target;
      }
    }
    markFogDirty(i0, i1, j0, j1);
  }
  // ---- v38 rock texture (procedural, single continuous field, no tiling) ----
  // A deterministic seeded value-noise fBm. The hash mixes absolute integer
  // grid coordinates (never wrapped), so the field is one continuous random
  // field with no period and no repeating motif — nothing to spot zoomed out.
  var ROCK_SEED = 20261116;
  var rockRGB = null; // Uint8Array, 3 bytes per fog cell (the rock texture)
  function rockHash(gx, gy, salt) {
    var h = (gx * 374761393 + gy * 668265263 + salt * 974634) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h = (h ^ (h >>> 16)) >>> 0;
    return h / 4294967296;
  }
  // One octave's grid values, precomputed (small: a few thousand values).
  function rockGrid(cols, rows, salt) {
    var g = new Float32Array((cols + 1) * (rows + 1)), i, j;
    for (j = 0; j <= rows; j++) for (i = 0; i <= cols; i++) g[j * (cols + 1) + i] = rockHash(i, j, salt);
    return { g: g, cols: cols, rows: rows };
  }
  // One fBm field's octave grids, precomputed once (not per cell).
  // Each octave carries sx/sy (grid cycles per fog cell) so the hot path
  // multiplies instead of dividing.
  function rockFbmGrids(cycles, salt, octaves) {
    var grids = [], amp = 1, norm = 0, o, cols, rows;
    for (o = 0; o < octaves; o++) {
      cols = cycles * (1 << o);
      rows = Math.max(1, Math.round(cols * FOG_FH / FOG_FW));
      grids.push({ grid: rockGrid(cols, rows, salt + o * 101), cols: cols, rows: rows, amp: amp, sx: cols / FOG_FW, sy: rows / FOG_FH });
      norm += amp; amp *= 0.5;
    }
    return { grids: grids, norm: norm };
  }
  // fBm for one cell from a precomputed grid set. The octave interpolation
  // is INLINED here (no per-octave function call) and uses precomputed
  // scales (sx/sy, a multiply instead of a divide) and |0 instead of
  // Math.floor, so the per-cell cost stays low even in unoptimised contexts
  // (a vm/interpreter runs the nested-call version ~20x slower; the phone's
  // JIT is fast either way, but the game must not freeze for seconds on
  // first load). gx/gy are always >= 0 and < cols/rows, so |0 == floor.
  function rockFbmCell(f, i, j) {
    var sum = 0, o, gr, grid, w, gx, gy, ix, iy, u, v, su, sv, a, b, c, d;
    for (o = 0; o < f.grids.length; o++) {
      gr = f.grids[o];
      grid = gr.grid;
      gx = i * gr.sx;
      gy = j * gr.sy;
      w = grid.cols + 1;
      ix = gx | 0; iy = gy | 0;
      if (ix > grid.cols - 1) ix = grid.cols - 1;
      if (iy > grid.rows - 1) iy = grid.rows - 1;
      u = gx - ix; v = gy - iy;
      su = u * u * (3 - 2 * u); sv = v * v * (3 - 2 * v);
      a = grid.g[iy * w + ix]; b = grid.g[iy * w + ix + 1];
      c = grid.g[(iy + 1) * w + ix]; d = grid.g[(iy + 1) * w + ix + 1];
      sum += gr.amp * (a + (b - a) * su + (c - a) * sv + (a - b - c + d) * su * sv);
    }
    return sum / f.norm;
  }
  // Rocky browns/tans, as flat channel arrays (no per-cell array
  // allocation). The mean lands near the old flat fog colour, so the fog
  // still obscures the same amount overall — but now with real rock
  // variation: dark patches, tan highlights, cracks, speckles.
  var ROCK_R = [46, 74, 98, 130, 166];
  var ROCK_G = [30, 50, 69, 95, 128];
  var ROCK_B = [16, 28, 38, 55, 80];
  // Generate the rock texture once (deterministic — same rock every load).
  // Pure JS, no DOM/canvas: safe to run in the harness. ~880k cells.
  // The fBm grids are precomputed once and shared by the field build and by
  // the single-cell computation (so the harness can verify one cell from
  // scratch and prove the stored field matches the pure function).
  var rockGrids = null;
  function ensureRockGrids() {
    if (rockGrids) return rockGrids;
    rockGrids = {
      base: rockFbmGrids(4, 11, 3),    // large irregular rock shapes
      detail: rockFbmGrids(7, 23, 3),  // medium variation (different base freq)
      crack: rockFbmGrids(12, 37, 2)   // ridged cracks
    };
    return rockGrids;
  }
  // The rock RGB for one fog cell, computed from scratch (pure, no cache).
  // Palette lookup is inlined (no array allocation); rounding uses
  // (x+0.5)|0 and no clamp is needed (palette 46..166 x dk<=1 x s<=1.10
  // stays inside 0..255).
  function rockCellRGB(i, j) {
    var g = ensureRockGrids(), t, r, c, dk, s, x, si, f, R, G, B;
    t = 0.62 * rockFbmCell(g.base, i, j) + 0.38 * rockFbmCell(g.detail, i, j);
    if (t < 0) t = 0; else if (t > 1) t = 1;
    x = t * 4;
    si = x >= 4 ? 3 : (x | 0);
    f = x - si;
    R = ROCK_R[si] + (ROCK_R[si + 1] - ROCK_R[si]) * f;
    G = ROCK_G[si] + (ROCK_G[si + 1] - ROCK_G[si]) * f;
    B = ROCK_B[si] + (ROCK_B[si + 1] - ROCK_B[si]) * f;
    // Cracks: ridged noise, darkens along thin ridge crests.
    r = rockFbmCell(g.crack, i, j);
    c = 1 - Math.abs(2 * r - 1);
    dk = 1 - 0.35 * c * c * c;
    // Speckle: per-cell hash jitter, subtle grain.
    s = 0.90 + 0.20 * rockHash(i, j, 53);
    return [(R * dk * s + 0.5) | 0, (G * dk * s + 0.5) | 0, (B * dk * s + 0.5) | 0];
  }
  function genRock() {
    if (rockRGB) return rockRGB;
    var n = FOG_FW * FOG_FH, out = new Uint8Array(n * 3);
    var i, j, k, c;
    for (j = 0; j < FOG_FH; j++) {
      for (i = 0; i < FOG_FW; i++) {
        k = j * FOG_FW + i;
        c = rockCellRGB(i, j);
        out[k * 3] = c[0]; out[k * 3 + 1] = c[1]; out[k * 3 + 2] = c[2];
      }
    }
    rockRGB = out;
    return out;
  }
  // The rock RGB for one fog cell (pure; generates the field on first use).
  function rockAt(i, j) {
    if (!rockRGB) genRock();
    var k = j * FOG_FW + i;
    if (k < 0 || k >= fogMask.length) return null;
    return [rockRGB[k * 3], rockRGB[k * 3 + 1], rockRGB[k * 3 + 2]];
  }
  // The RGBA a cell paints as: rock colour with the mask as alpha.
  function rockRGBA(k) {
    if (!rockRGB) genRock();
    if (k < 0 || k >= fogMask.length) return [0, 0, 0, 0];
    return [rockRGB[k * 3], rockRGB[k * 3 + 1], rockRGB[k * 3 + 2], fogMask[k]];
  }
  // Write the fog mask into the display canvas: ROCK texture per cell (not
  // one flat brown) with the mask as alpha. Guarded: the harness fake
  // canvas has no putImageData, and the game must never crash on it.
  // v92 (Chris, Dec 5): only the DIRTY rectangle is copied and pushed
  // (fogDirty, from the mask edits since the last sync) — the miner's dig
  // touches a few hundred cells per step, not all 880,000. Same pixels on
  // screen, no full-canvas copy twice a second. Nothing changed (fogDirty
  // null) = nothing to sync.
  function fogMaskToCanvas() {
    if (!fogX || !fogImg) return false;
    if (!fogDirty) return true; // nothing changed since the last sync
    try {
      if (!rockRGB) genRock();
      var d = fogImg.data, i, j, k, o;
      var i0 = fogDirty.i0, i1 = fogDirty.i1, j0 = fogDirty.j0, j1 = fogDirty.j1;
      for (j = j0; j <= j1; j++) {
        for (i = i0; i <= i1; i++) {
          k = j * FOG_FW + i; o = k * 3;
          d[k * 4] = rockRGB[o]; d[k * 4 + 1] = rockRGB[o + 1]; d[k * 4 + 2] = rockRGB[o + 2];
          d[k * 4 + 3] = fogMask[k];
        }
      }
      fogX.putImageData(fogImg, 0, 0, i0, j0, i1 - i0 + 1, j1 - j0 + 1);
      fogDirty = null;
      return true;
    } catch (e) { return false; }
  }
  function initFog() {
    if (fogReady) return true;
    if (fogInitFailed) return false;
    if (typeof art === 'undefined' || !art.underFog || !art.underFog.complete || !art.underFog.naturalWidth) return false;
    try {
      fogC = document.createElement('canvas');
      fogC.width = FOG_FW; fogC.height = FOG_FH;
      fogX = fogC.getContext('2d');
      if (!fogX || typeof fogX.drawImage !== 'function' || typeof fogX.getImageData !== 'function' || typeof fogX.putImageData !== 'function') { fogInitFailed = true; return false; }
      fogX.drawImage(art.underFog, 0, 0, FOG_FW, FOG_FH);
      var id = fogX.getImageData(0, 0, FOG_FW, FOG_FH);
      fogThreshold(id.data);
      // The entrance hexagon is clear of brown fog from the start of the game.
      clearFogHexMask(ENTRANCE.x, ENTRANCE.y, HEXW);
      // Display canvas for the mask.
      try { fogImg = fogX.createImageData(FOG_FW, FOG_FH); } catch (e) { fogImg = null; }
      if (!fogImg) { try { fogImg = new ImageData(new Uint8ClampedArray(FOG_FW * FOG_FH * 4), FOG_FW, FOG_FH); } catch (e2) { fogImg = null; } }
      // v92: the first sync is a FULL sync — the whole mask is new
      // (fogThreshold), not just the entrance hex clearFogHexMask marked.
      fogDirty = { i0: 0, i1: FOG_FW - 1, j0: 0, j1: FOG_FH - 1 };
      fogMaskToCanvas();
      fogReady = true;
      // The fog-map image is only needed to initialise the fog layer; release
      // it so the phone does not hold two 56 MP decoded bitmaps.
      try { art.underFog = null; } catch (e3) {}
      return true;
    } catch (e) { fogInitFailed = true; return false; }
  }
  // Public: clear one hexagon from the fog (the miner, checkpoint 4).
  function clearFogHex(cx, cy, w) {
    if (!fogReady) return false;
    clearFogHexMask(cx, cy, w);
    fogMaskToCanvas();
    return true;
  }
  // Public (v46): progressively reveal one hexagon from a dig point — the
  // miner's slow discovery. r grows from 0 to HEXW + 20 over the discovery.
  function clearFogHexPartial(cx, cy, w, fx, fy, r) {
    if (!fogReady) return false;
    clearFogHexPartialMask(cx, cy, w, fx, fy, r);
    fogMaskToCanvas();
    return true;
  }
  function drawFog() {
    if (typeof ctx === 'undefined') return;
    if (!fogReady) { if (!initFog()) return; }
    if (!fogC) return;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(fogC, 0, 0, WORLD.w, WORLD.h);
    ctx.restore();
  }
  window.BASE_FOG = {
    draw: drawFog,
    init: initFog,
    clearHex: clearFogHex,
    clearHexPartial: clearFogHexPartial,
    get ready() { return fogReady; },
    get cell() { return FOG_FC; },
    get size() { return { w: FOG_FW, h: FOG_FH }; },
    get mask() { return fogMask; },
    get rock() { return rockRGB; },
    // Test hooks (pure logic, no canvas needed).
    _hexDist: hexDist,
    _threshold: fogThreshold,
    _clearMask: clearFogHexMask,
    _clearHexPartial: clearFogHexPartialMask,
    _genRock: genRock,
    _rockAt: rockAt,
    _rockRGBA: rockRGBA,
    _rockCell: rockCellRGB
  };
  // The item box only needs to TOUCH the entrance hexagon (Chris): any part of
  // the box overlapping or intersecting the hexagon counts — it may hang over
  // the edge. Only a box that does not touch the hexagon at all is rejected.
  // Separating-axis test: rect vs the convex hexagon (pointy left/right, flat
  // top/bottom, vertices at v1 hexVertex angles i*PI/3). Axes: the rect's x/y
  // axes plus the hexagon's edge normals. Touching exactly on an edge counts.
  function rectTouchesEntranceHex(cx, floorY, w, h) {
    var x0 = cx - w / 2, x1 = cx + w / 2, y0 = floorY - h, y1 = floorY;
    var rx = ENTRANCE.x, ry = ENTRANCE.y, r = HEXW / 2;
    var vx = [], vy = [], i, a;
    for (i = 0; i < 6; i++) { a = i * Math.PI / 3; vx.push(rx + r * Math.cos(a)); vy.push(ry + r * Math.sin(a)); }
    function separated(ax, ay) {
      var minR = Infinity, maxR = -Infinity, minH = Infinity, maxH = -Infinity, k, p;
      var corners = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]];
      for (k = 0; k < 4; k++) { p = corners[k][0] * ax + corners[k][1] * ay; if (p < minR) minR = p; if (p > maxR) maxR = p; }
      for (k = 0; k < 6; k++) { p = vx[k] * ax + vy[k] * ay; if (p < minH) minH = p; if (p > maxH) maxH = p; }
      return maxR < minH || maxH < minR;
    }
    var s3 = Math.sqrt(3) / 2;
    if (separated(1, 0)) return false;
    if (separated(0, 1)) return false;
    if (separated(s3, 0.5)) return false;
    if (separated(-s3, 0.5)) return false;
    return true;
  }
  // ---- CHECKPOINT 4: the 23-cell underground hex grid (v1 CELLS, index.html:398) ----
  // Ported as-is: axial coords c in -6..6, r in -4..4, x = c*CS,
  // y = (r + (c%2 ? 0.5 : 0))*HH, HW = 791, CS = 0.75*HW, HH = HW*sqrt(3)/2,
  // C0 = (3599, 2142.79) chamber px, the 23 closest by d = (x/1.78)^2 + y^2.
  // World coords anchor on the entrance hexagon = the home cell (0,-1):
  // chamber (3599,1452) = world (2812,5039); one chamber px = KW world.
  // (BC.toW is NOT used: the harness stubs BC without it, and the anchor
  // below is exact — the home cell lands exactly on the entrance hexagon.)
  var HEX_GRID = (function () {
    var HW = 791, CS = 0.75 * HW, HH = HW * Math.sqrt(3) / 2, cells = [];
    for (var c = -6; c <= 6; c++) for (var r = -4; r <= 4; r++) {
      var x = c * CS, y = (r + (c % 2 ? 0.5 : 0)) * HH;
      cells.push({ c: c, r: r, d: (x / 1.78) * (x / 1.78) + y * y });
    }
    cells.sort(function (a, b) { return a.d - b.d; });
    return cells.slice(0, 23).map(function (cell) {
      return {
        c: cell.c, r: cell.r, k: cell.c + ',' + cell.r,
        x: ENTRANCE.x + cell.c * CS * KW,
        y: ENTRANCE.y + (cell.r + (cell.c % 2 ? 0.5 : 0) + 1) * HH * KW
      };
    });
  })();
  // Flat-top odd-column offset neighbours of (c,r): odd columns are shifted
  // down half a row (v1's y = (r + (c%2 ? 0.5 : 0))*HH), so the neighbour
  // set depends on the column's parity. (c%2 === 0 is false for c = -1, -3...
  // as well as for odd positives, so the parity test works for negative c too.)
  function hexNeighbours(c, r) {
    if (c % 2 === 0) return [[c + 1, r], [c + 1, r - 1], [c, r - 1], [c - 1, r - 1], [c - 1, r], [c, r + 1]];
    return [[c + 1, r + 1], [c + 1, r], [c, r - 1], [c - 1, r], [c - 1, r + 1], [c, r + 1]];
  }
  function hexCellByKey(k) {
    for (var i = 0; i < HEX_GRID.length; i++) if (HEX_GRID[i].k === k) return HEX_GRID[i];
    return null;
  }
  // The exposed area: the entrance hexagon is exposed from the start; every
  // hexagon the miner clears joins it. The frontier is the fogged cells
  // TOUCHING the exposed area (Chris's corrected rule — v1's surface-tile
  // rule ported to hexagons: a random pick among the tiles touching the
  // discovered area). A cell far away that touches nothing exposed is never picked.
  var clearedCells = { '0,-1': true };
  function frontierCells() {
    var out = [];
    HEX_GRID.forEach(function (cell) {
      if (clearedCells[cell.k]) return;
      var ns = hexNeighbours(cell.c, cell.r);
      for (var i = 0; i < ns.length; i++) {
        if (clearedCells[ns[i][0] + ',' + ns[i][1]]) { out.push(cell); break; }
      }
    });
    return out;
  }
  function pickFrontierCell() {
    var f = frontierCells();
    return f.length ? f[Math.floor(Math.random() * f.length)] : null;
  }
  // CHECKPOINT 4: a placed item only needs to TOUCH a CLEARED hexagon — the
  // entrance hexagon, or any hexagon the miner has cleared. More cleared
  // hexagons = more room to build the base. (The entrance-only test below
  // is kept for the v43 checks; the ghost uses the cleared-hex test.)
  function rectTouchesHex(cx, floorY, w, h, hx, hy) {
    var x0 = cx - w / 2, x1 = cx + w / 2, y0 = floorY - h, y1 = floorY;
    var r = HEXW / 2;
    var vx = [], vy = [], i, a;
    for (i = 0; i < 6; i++) { a = i * Math.PI / 3; vx.push(hx + r * Math.cos(a)); vy.push(hy + r * Math.sin(a)); }
    function separated(ax, ay) {
      var minR = Infinity, maxR = -Infinity, minH = Infinity, maxH = -Infinity, k, p;
      var corners = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]];
      for (k = 0; k < 4; k++) { p = corners[k][0] * ax + corners[k][1] * ay; if (p < minR) minR = p; if (p > maxR) maxR = p; }
      for (k = 0; k < 6; k++) { p = vx[k] * ax + vy[k] * ay; if (p < minH) minH = p; if (p > maxH) maxH = p; }
      return maxR < minH || maxH < minR;
    }
    var s3 = Math.sqrt(3) / 2;
    if (separated(1, 0)) return false;
    if (separated(0, 1)) return false;
    if (separated(s3, 0.5)) return false;
    if (separated(-s3, 0.5)) return false;
    return true;
  }
  function rectTouchesClearedHex(cx, floorY, w, h) {
    for (var i = 0; i < HEX_GRID.length; i++) {
      var cell = HEX_GRID[i];
      if (clearedCells[cell.k] && rectTouchesHex(cx, floorY, w, h, cell.x, cell.y)) return true;
    }
    return false;
  }

  // ---- CHECKPOINT 2: the build cloud (v1 drawBuildCloud, index.html ~1061-1065) ----
  // v1's build cloud: a cover of radial-gradient blobs (BUILD_FX.COLS) that
  // grows in (GROW_S) then fades as the room reveals (REVEAL_S), plus dustAt
  // puffs at the bottom — copied verbatim, only the area is smaller. The
  // cloud COVERS the spot where the item is about to appear; the item is
  // hidden underneath and fades in (buildCover().room) as the cloud clears.
  // It runs for BUILD_SECONDS from the moment she arrives (p.t0), never
  // before. QT is the game clock (same clock the timers use).
  function dustAt(t, wx, wy, dur, k) {
    var fade = Math.min(1, t / .3, (dur - t) / .45);
    if (fade <= 0) return;
    ctx.save(); ctx.translate(wx, wy); ctx.scale(k, k);
    for (var i = 0; i < 25; i++) {
      var p = ((t * .65 + i * .137) % 1), a = i * 2.399;
      var x = Math.cos(a) * p * 120, y = -Math.sin(p * Math.PI) * 80 + (i % 4) * 7;
      var r = (20 + p * 22) * (1 - p * .3);
      ctx.globalAlpha = clamp(fade) * (.16 + .18 * (1 - p));
      ctx.fillStyle = ['#bc9869', '#c9ac7e', '#9b784c'][i % 3];
      ctx.beginPath(); ctx.ellipse(x, y, r, r * .75, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  function drawBuildCloud(p) { // p = a building placed item (building, t0 set on her arrival)
    var tt = QT - p.t0;
    if (tt < 0 || tt > BUILD_SECONDS) return;
    var c = buildCover(tt);
    var it = itemById(p.id);
    var h = it ? itemH(it) : p.w * 0.8;
    var cx = p.cx, cy = p.floorY - h / 2; // the item's centre
    var hw = p.w / 2 + 6, hh = h / 2 + 6; // the cloud covers the item box + a margin
    if (c.cover > 0.002) {
      ctx.save();
      for (var j = 0; j < 5; j++) for (var i = 0; i < 4; i++) {
        var n = j * 4 + i, ph = tt * 1.3 + n * 1.7;
        var x = cx + (-1 + 2 * (i + .5) / 4) * hw * .82 + Math.sin(ph) * 4;
        var y = cy + (-1 + 2 * (j + .5) / 5) * hh * .86 + Math.cos(ph * .8) * 4;
        var R0 = Math.max(hw, hh) * (.62 + .06 * Math.sin(ph * 1.1));
        var g = ctx.createRadialGradient(x, y, 0, x, y, R0), col = BUILD_FX.COLS[n % 3], a = c.cover;
        g.addColorStop(0, 'rgba(' + col + ',' + (.96 * a).toFixed(3) + ')');
        g.addColorStop(.55, 'rgba(' + col + ',' + (.82 * a).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(' + col + ',0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, R0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    // v1's dust puffs at the item's bottom (miniature: k sized to the item).
    dustAt(tt, cx, p.floorY - h * 0.45, BUILD_SECONDS, Math.max(p.w, 14) / 200);
  }

  // ---- CHECKPOINT 2: placement state ----
  // mode: 'idle' | 'carrying' (ghost follows the finger; a new placement or a move)
  var mode = 'idle', carryId = null, ghost = null, moveFrom = null; // moveFrom = {id, cx, floorY} while moving an existing item
  window.BASE_PLACING = false; // index.html's camera pan/zoom ignores the pointer while this is true.
  function ghostOK() {
    if (!ghost || !carryId) return false;
    var it = itemById(carryId);
    if (!it) return false;
    var h = itemH(it);
    if (isRoomItem(carryId)) { // v127: a room fills one cleared GREEN hexagon exactly; a room already there or items placed directly on it make it RED (neighbour overhang alone does not)
      var cy = ghost.floorY - h / 2, cell = ghost.cellK ? hexCellByKey(ghost.cellK) : null;
      if (!cell || Math.hypot(cell.x - ghost.cx, cell.y - cy) >= 1) return false;
      return !!clearedCells[cell.k] && !roomHexOccupied(cell, carryId);
    }
    // CHECKPOINT 4: the ghost must touch a CLEARED hexagon — the entrance,
    // or any hexagon the miner has cleared (more cleared hexagons = more room).
    // v128: never on top of the entrance elevator (shaft + hole footprint).
    return rectTouchesClearedHex(ghost.cx, ghost.floorY, it.w, h) && !overlapsPlaced(ghost.cx, ghost.floorY, it.w, h) && !rectOverlapsElevator(ghost.cx, ghost.floorY, it.w, h);
  }

  // ---- v107 (Chris, Dec 8 — Kristina's playtest): DRAG-TO-PLACE ----
  // Her first instinct was to keep her finger on the item card and drag it
  // onto the screen; tap-to-place (BUILD, then tap a spot) stays exactly
  // as it is. A drag starts on a menu card (vertical movement wins over
  // the row's horizontal scroll — the card's touch-action is pan-x), the
  // ghost follows the finger, and the release places the item exactly like
  // a tap would: same placement rules, same price. A release over an
  // invalid spot (or back over the menu) cancels: nothing placed, nothing
  // charged. ROOMS are different (Chris, Dec 8): dragging a room zooms the
  // camera out to show the available (cleared) hexagons, and the room
  // snaps to a WHOLE hexagon on drop; the camera returns to its previous
  // framing after the drop (or the cancel). The camera mechanism itself is
  // untouched — this is only the room-placement view he asked for.
  var menuDrag = null; // {id, pointerId, startX, startY, dragging, roomView} while a menu-card drag is in progress
  var suppressBuildClick = false; // a drag that ends over its card must not also fire the card's click -> startSelect (cleared on the next pointerdown)
  var menuRenderDeferred = false; // v164 (Kristina, Dec 20): while a menu-card drag is live, renderMenu() must NOT rebuild the tray — rebuilding destroys the very card the finger is touching, and on iOS the touch's implicit pointer capture dies with it, so the release was never acknowledged (any item). The menu re-renders when the drag ends (place/cancel both render).
  function nearestClearedCell(x, y) {
    var best = null, bd = Infinity;
    for (var i = 0; i < HEX_GRID.length; i++) {
      var cell = HEX_GRID[i];
      if (!clearedCells[cell.k]) continue;
      var d = (cell.x - x) * (cell.x - x) + (cell.y - y) * (cell.y - y);
      if (d < bd) { bd = d; best = cell; }
    }
    return best;
  }
  function nearestAvailableCell(x, y, forId) { // v127 (Chris, Dec 12): the nearest GREEN hexagon — cleared, no room on it, and no items placed directly on it (neighbour overhang is fine).
    var best = null, bd = Infinity;
    for (var i = 0; i < HEX_GRID.length; i++) {
      var cell = HEX_GRID[i];
      if (!clearedCells[cell.k] || roomHexOccupied(cell, forId)) continue;
      var d = (cell.x - x) * (cell.x - x) + (cell.y - y) * (cell.y - y);
      if (d < bd) { bd = d; best = cell; }
    }
    return best;
  }
  function snapGhostToCell(id, cell) {
    if (!ghost || !cell) return false;
    var it = itemById(id), h = it ? itemH(it) : 0;
    ghost.cx = cell.x;
    ghost.floorY = cell.y + h / 2; // the room box is CENTRED on the whole hexagon
    ghost.cellK = cell.k;
    return true;
  }
  function positionGhostFor(id, e) {
    if (!ghost) return;
    var w = toWorld(e);
    if (isRoomItem(id)) {
      // Snap only to the actual CLEARED hexagon under/near the finger
      // (green when available, red when a room or direct items block it). Far
      // away over fog the ghost follows the finger raw with NO hexagon
      // outline, so a shifted outline can never look like another
      // hexagon's ceiling (v111).
      var cell = nearestClearedCell(w.x, w.y);
      if (cell && Math.hypot(cell.x - w.x, cell.y - w.y) <= HEXW * 1.5) {
        snapGhostToCell(id, cell);
        return;
      }
      ghost.cx = w.x; ghost.floorY = w.y; ghost.cellK = null;
      return;
    }
    ghost.cx = w.x; ghost.floorY = w.y; ghost.cellK = null;
  }
  function readView() {
    try { return { spp: spp, lookX: lookX, lookY: lookY }; } catch (e) { return null; }
  }
  function applyView(v) {
    if (!v) return;
    try {
      if (typeof window !== 'undefined' && window.openingDemo && typeof window.openingDemo.setView === 'function') { window.openingDemo.setView(v); return; }
    } catch (e) {}
    try {
      if (v.spp != null) spp = v.spp;
      if (v.lookX != null) lookX = v.lookX;
      if (v.lookY != null) lookY = v.lookY;
      if (typeof cameraBounds === 'function') cameraBounds();
      if (typeof positionTarget === 'function') positionTarget();
    } catch (e2) {}
  }
  function fitClearedHexes() {
    // The camera framing that shows EVERY cleared hexagon (the available
    // build spots) inside the visible band — the full 720-wide canvas and
    // the top 70% of the 1280-high canvas (the build menu covers the
    // bottom ~30%). Zoom OUT only, never in.
    var hw = HEXW / 2, hh = hw * Math.sqrt(3) / 2; // flat-top hex half-width / half-height
    var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, n = 0;
    HEX_GRID.forEach(function (cell) {
      if (!clearedCells[cell.k]) return;
      n++;
      if (cell.x - hw < x0) x0 = cell.x - hw;
      if (cell.x + hw > x1) x1 = cell.x + hw;
      if (cell.y - hh < y0) y0 = cell.y - hh;
      if (cell.y + hh > y1) y1 = cell.y + hh;
    });
    if (!n) return null;
    var cur = readView();
    if (!cur) return null;
    var vw = 720 - 24, vh = 1280 * 0.7 - 24;
    var need = Math.min(vw / (x1 - x0), vh / (y1 - y0));
    var spp2 = Math.min(cur.spp, need);
    try { if (typeof MIN_SPP !== 'undefined' && spp2 < MIN_SPP) spp2 = MIN_SPP; } catch (e) {}
    var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    var panY = 0;
    try { panY = (typeof pan !== 'undefined' ? pan : 0); } catch (e2) {}
    // Centre the box in the visible band (canvas y 448 = middle of the top
    // 70%). Underground, a world point draws at canvas y 640 + (y - lookY)*spp - pan.
    return { spp: spp2, lookX: cx, lookY: cy + (640 - 448 - panY) / spp2 };
  }
  function zoomOutForRoom() {
    var cur = readView();
    if (!cur || !menuDrag) return;
    menuDrag.roomView = cur; // saved BEFORE the zoom-out, restored on drop/cancel
    var fit = fitClearedHexes();
    if (fit) applyView(fit);
  }
  function restoreRoomView(saved) {
    if (!saved) return;
    applyView(saved);
  }
  function dropOverMenu(e) {
    try {
      var m = document.querySelector('#buildMenu');
      if (m && m.classList && m.classList.contains('open')) {
        var r = m.getBoundingClientRect();
        if (r && r.width > 0 && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) return true;
      }
    } catch (err) {}
    return false;
  }
  function endMenuDrag(e, isCancel) {
    if (!menuDrag) return;
    var d = menuDrag; menuDrag = null;
    if (!d.dragging) return; // a tap: the click handler does startSelect as before
    menuRenderDeferred = false; // v164: the drag is over — place/cancel below may rebuild the tray again
    suppressBuildClick = true; // the release may also fire a click on the rebuilt card — swallow it once (cleared on the next pointerdown, or by the 0 ms timer below, so a later real tap is never eaten)
    try { setTimeout(function () { suppressBuildClick = false; }, 0); } catch (e) {}
    if (isCancel || dropOverMenu(e)) {
      restoreRoomView(d.roomView);
      cancelPlacing();
      return;
    }
    if (mode === 'carrying' && ghost) {
      positionGhostFor(d.id, e); // the release point itself (no move since the last move event)
      if (ghostOK()) {
        var id = carryId, g = { cx: ghost.cx, floorY: ghost.floorY };
        var moved = moveFrom; moveFrom = null; // the copy being moved (null for a fresh build — it keeps its uid and cost)
        window.BASE_ITEMS.place(id, g.cx, g.floorY, moved);
        restoreRoomView(d.roomView);
        cancelPlacing();
        return;
      }
    }
    restoreRoomView(d.roomView);
    cancelPlacing(); // red ghost / invalid drop: nothing placed, nothing charged
  }
  function setPlacingUI() {
    // While carrying, taps on the queen and the floor arrows must reach the room, not the buttons.
    var q = document.querySelector('#queenTarget'), f = document.querySelector('#floors');
    var on = mode !== 'idle';
    if (q) q.style.pointerEvents = on ? 'none' : '';
    if (f) f.style.pointerEvents = on ? 'none' : '';
    window.BASE_PLACING = (mode === 'carrying');
  }
  function startSelect(id) {
    // Multiples: an already-placed type can be selected again for another copy.
    if (!isVisible(id)) return; // the bed gate: hidden items cannot be built
    if (!isBuildable(id)) return; // v115: hidden trade items cannot be built until a Minor + Scout are trained
    if (typeof state !== 'undefined' && state !== 'underground' && state !== 'menu') return; // only downstairs
    // v135 (Chris, Dec 13): switching to build something else (e.g. the
    // storage room) while CARRYING a moved item must put that item back
    // first — overwriting moveFrom here made the carried Map vanish from
    // the floor forever, stranding the graduate assigned to it.
    if (mode === 'carrying') cancelPlacing();
    hideBubble();
    mode = 'carrying'; carryId = id; moveFrom = null;
    ghost = { cx: ENTRANCE.x, floorY: ENTRANCE.y, cellK: null };
    if (isRoomItem(id)) { // v127: start centred on a real GREEN hexagon when one exists, never offset like a ceiling outline
      var cell = nearestAvailableCell(ENTRANCE.x, ENTRANCE.y, id) || nearestClearedCell(ENTRANCE.x, ENTRANCE.y);
      if (cell) snapGhostToCell(id, cell);
    }
    setPlacingUI(); renderMenu();
  }
  function startMove(uid) {
    // Take the placed copy off the floor and carry it; cancelling puts it back where it was.
    if (mode === 'carrying') { if (moveFrom && moveFrom.uid === uid) return; cancelPlacing(); } // v135: never lose the item already being carried
    var idx = -1;
    for (var i = 0; i < placed.length; i++) if (placed[i].uid === uid) { idx = i; break; }
    if (idx < 0) return;
    var p = placed[idx];
    cancelBuild(p.uid); // a build in progress for THIS copy stops with it
    holdAntsForMove(p); // v138 (Chris): ant stops, timer pauses, item stays his — he walks to the new spot and resumes (destroy still releases + re-picks)
    if (p.id === 'garden') releaseGardenWorkers(p); // v110: weeders move to another Garden / plot while it is carried
    moveFrom = p; // keep the whole placed object, not just its spot (a moved basket keeps its eggs)
    placed.splice(idx, 1);
    // v100: picking up an item does NOT reset the brain timer — it pauses
    // while she is off the bed and resumes when she settles back on it.
    hideBubble();
    mode = 'carrying'; carryId = p.id; // the TYPE being carried (multiples: the copy itself is in moveFrom)
    ghost = { cx: p.cx, floorY: p.floorY, cellK: null };
    if (isRoomItem(p.id)) {
      var it = itemById(p.id), cy = p.floorY - (it ? itemH(it) : p.w * 0.8) / 2;
      var cell = nearestClearedCell(p.cx, cy);
      if (cell && Math.hypot(cell.x - p.cx, cell.y - cy) <= HEXW * 1.5) snapGhostToCell(p.id, cell);
    }
    setPlacingUI(); renderMenu();
  }
  function cancelPlacing() {
    if (moveFrom) {
      // Put the whole item back as it was (eggs and all); a cancelled move is
      // not a rebuild, so it is fully revealed, never building.
      moveFrom.building = false;
      placed.push(moveFrom);
      resumeAntsAfterMove(moveFrom, true); // v138: cancelled move — ant resumes there, no penalty
      if (moveFrom.id === 'garden') onGardenBuilt(moveFrom); // v110: cancelled move — weeders come back
    }
    mode = 'idle'; carryId = null; ghost = null; moveFrom = null;
    setPlacingUI(); renderMenu();
  }

  function drawPlacementOutlines() { // v129 (Chris, Dec 12): placement hexagon outlines draw in the FRONT phase, AFTER the entrance-elevator shaft redraw, so the green/red hex goes complete through the shaft — no missing piece on top. Ant depth vs the shaft is unchanged.
      // CHECKPOINT 2: the one entrance hexagon, green OUTLINE only while
      // placing or moving (v34, Chris: the green fill inside it was a haze
      // that hid the dirt — the hexagon is now an exposed clear patch, so
      // building items in it is easy to see). The other game's placing
      // colours: the outline stays green.
      if (mode !== 'idle' && (state === 'underground' || state === 'menu')) {
        // CHECKPOINT 4: the outline follows the CLEARED hexagons — the
        // entrance, plus every hexagon the miner has cleared (more cleared
        // hexagons = more room to build). Green OUTLINE only, never a fill.
        // v127 (Chris, Dec 12): while carrying a ROOM, a cleared hexagon
        // holding a room or items placed directly on it is RED. A cleared
        // hexagon with only neighbour overhang is GREEN. Outlines are
        // drawn only on actual cleared hexagons — never a ceiling outline.
        // Regular items keep the all-green outline.
        ctx.save();
        HEX_GRID.forEach(function (cell) {
          if (!clearedCells[cell.k]) return;
          var occupied = isRoomItem(carryId) && roomHexOccupied(cell, carryId);
          ctx.beginPath(); hexPath(cell.x, cell.y, HEXW); ctx.closePath();
          ctx.lineWidth = 2; ctx.strokeStyle = occupied ? 'rgba(255,70,50,.9)' : 'rgba(150,255,140,.75)'; ctx.stroke();
        });
        ctx.restore();
      }
  }

  window.BASE_ITEMS = {
    drawElevator: drawElevatorShaft, // v128: index.html redraws the shaft between the behind/front ant layers (queen included)
    draw: function (phase) { // v128: 'back' = items + ants behind the entrance elevator; 'front' = ants in front + ghost/clouds; no phase = everything in depth order (harness)
      if (typeof ctx === 'undefined') return;
      var drawBack = phase !== 'front', drawFront = phase !== 'back';
      if (drawBack) {
      drawWeedPlots(); // v110: auto-plots + growing vegetation on their hexagons
      placed.forEach(function (p) {
        if (p.hideSlot) return; // v142 room furniture already shows the equipment; rider/training loops draw the ant
        // v34: a hatching basket draws v1's cracking-egg timeline, not the plain basket.
        if (p.id === 'eggbasket' && p.egg && p.egg.state === 'hatch') { drawHatchBasket(p); return; }
        // v39 fix 2: a desk with a kid STUDYING at it is hidden — the ksDesk
        // loop (kid + wooden desk) is drawn instead (drawKid). The blue desk
        // reappears when the kid leaves / grows.
        if (p.id === 'desk' && deskOccupied(p.uid)) return;
        // CHECKPOINT 4: a trade item with an ant TRAINING at it is hidden —
        // the training loop (ant + equipment) is drawn instead (drawTrainAnt).
        if (p.id !== 'bonsai' && tradeItemTraining(p.uid)) return; // v110: bonsai stays visible while pruned
        var im = IMGS[p.id];
        // The basket shows the empty basket until she lays, then two eggs.
        if (p.id === 'eggbasket' && !p.egg) im = IBASKET_EMPTY;
        if (!im || !im.complete || !im.naturalWidth) return;
        var h = p.w * im.naturalHeight / im.naturalWidth;
        // v1: a building item is invisible until she arrives (t0 = DIG_PEND),
        // then fades in as the cloud clears (buildCover().room, the last 1.7s).
        var alpha = 1;
        if (p.building) {
          var tt = QT - p.t0;
          if (tt < 0) return;
          alpha = buildCover(tt).room;
          if (alpha <= 0) return;
        }
        if (!drawParkEquipment(p, h, alpha)) { // v127: swing/teeter equipment moves with its rider; everything else (and unridden pieces) draws the static picture
          ctx.save(); ctx.globalAlpha = alpha;
          ctx.drawImage(im, p.cx - p.w / 2, p.floorY - h, p.w, h);
          ctx.restore();
        }
        if (p.id === 'storageroom' || p.id === 'foodstorage') drawSupplyPile(p); // v101: the pile of seed balls growing in the room's centre
        if (p.id === 'garden') drawGardenVegetation(p); // v110: vegetation growing in the four boxes
      });
      drawSeedMessAndPiles(); // v155: messy pieces + leftover piles on the floor
      // CHECKPOINT 3: the kids — drawn after the placed items, y-sorted by
      // foot y. v128: split by entrance-elevator depth — ants behind the
      // shaft draw here (the shaft is redrawn over them), ants in front
      // draw after it. A rider is drawn by its play loop (drawRider).
      ANTS.slice().sort(function (a, b) { return antDrawY(a) - antDrawY(b); }).forEach(function (a) { if (antBehind(a)) drawKid(a); });
      } // end drawBack
      if (!phase) drawElevatorShaft();
      if (drawFront) {
      drawPlacementOutlines(); // v129: after the shaft redraw — outline complete through the elevator
      ANTS.slice().sort(function (a, b) { return antDrawY(a) - antDrawY(b); }).forEach(function (a) { if (!antBehind(a)) drawKid(a); });
      // CHECKPOINT 2: the carried ghost — white while it can be set down, red when it cannot.
      if (mode === 'carrying' && ghost && carryId) {
        var it = itemById(carryId);
        var im = IMGS[carryId];
        if (it && im && im.complete && im.naturalWidth) {
          var h = itemH(it), ok = ghostOK();
          ctx.save();
          ctx.globalAlpha = 0.85;
          ctx.drawImage(im, ghost.cx - it.w / 2, ghost.floorY - h, it.w, h);
          ctx.globalAlpha = 1;
          if (isRoomItem(carryId)) {
            // v111: draw the preview hexagon only when snapped to an
            // actual cleared hexagon, exactly on that hexagon. No snapped
            // hexagon = no outline (never a ceiling-like shifted outline).
            var cell = ghost.cellK ? hexCellByKey(ghost.cellK) : null;
            if (cell && clearedCells[cell.k]) {
              ctx.beginPath(); hexPath(cell.x, cell.y, HEXW); ctx.closePath();
              ctx.lineWidth = 3; ctx.strokeStyle = ok ? 'rgba(150,255,140,.95)' : 'rgba(255,70,50,.95)'; ctx.stroke();
            }
          } else {
            ctx.fillStyle = ok ? 'rgba(255,255,255,.38)' : 'rgba(255,60,40,.42)';
            ctx.fillRect(ghost.cx - it.w / 2, ghost.floorY - h, it.w, h);
            ctx.lineWidth = 2.5; ctx.strokeStyle = ok ? 'rgba(255,255,255,.9)' : 'rgba(255,60,40,.95)';
            ctx.strokeRect(ghost.cx - it.w / 2, ghost.floorY - h, it.w, h);
          }
          ctx.restore();
        }
      }
      // CHECKPOINT 2: the build clouds — one per building item, covering the
      // spot while it builds (v1 drawBuildCloud, after the items so the cloud
      // covers the item being revealed underneath it).
      placed.forEach(function (p) { if (p.building) drawBuildCloud(p); });
      } // end drawFront
    },
    isPlaced: function (id) { return placed.some(function (p) { return p.id === id; }); },
    place: function (id, cx, floorY, moved) {
      if ((!isVisible(id) || !isBuildable(id)) && !moved) return false; // the gate: a FRESH build needs the item visible AND buildable in the menu (v115: gated trade items are hidden until available) (a move re-place is always allowed). A type built once is NOT enough — the basket hides again when the fridge/cooler is erased, and a 2nd basket must not be placeable while it is hidden.
      var it = itemById(id);
      if (!it) return false;
      // CHECKPOINT 2: a placed position (from the ghost) wins; no position = the default spot (checkpoint 1).
      var pcx = (typeof cx === 'number' ? cx : it.cx), pfy = (typeof floorY === 'number' ? floorY : it.floorY);
      if (isRoomItem(id)) { // v127: no input path can put a room on a RED hexagon — it must be centred exactly on a cleared GREEN hexagon (no room, no direct items; neighbour overhang is fine). v128: roomHexOccupied also covers the entrance elevator.
        var roomCy = pfy - itemH(it) / 2, roomCell = nearestClearedCell(pcx, roomCy);
        if (!roomCell || Math.hypot(roomCell.x - pcx, roomCell.y - roomCy) >= 1 || roomHexOccupied(roomCell, id)) return false;
      } else if (rectOverlapsElevator(pcx, pfy, it.w, itemH(it))) return false; // v128 (Chris, Dec 12): no item on top of the entrance elevator — tap, drag, move and programmatic placement all refuse it here
      // Multiples (Chris, Nov 15): any number of copies of one type. The 1st
      // is FREE, then 10, 20, 30... seed money per type. A moved copy keeps
      // the uid and the cost it was built for — moving is not a new purchase.
      var cost = moved ? moved.cost : nextPrice(id);
      if (!moved && cost > 0) spendCoins(cost); // v89: a fresh build charges its price (a move is never re-charged)
      if (!moved) { everBuilt[id] = everBuiltCount(id) + 1; if (isRoomItem(id) && cost > 0) paidRoomsBuilt205++; } // v205 paid-room discount count // v162: the one-time free offer is used up by this build, even if the copy is later deleted
      var uid = moved ? moved.uid : nextUid++;
      if (moved) moveFrom = null; // the move is committed; a later cancel must not restore it again
      // v1: the item is added with t0 = DIG_PEND (not dug yet — no cloud,
      // invisible). The queen walks to the spot first; the cloud starts only
      // when she arrives; the timer starts only after the item is built.
      var newPlaced = { uid: uid, id: it.id, cx: pcx, floorY: pfy, w: it.w, building: true, t0: DIG_PEND, cost: cost, uses: moved ? (moved.uses || 0) : 0, pieces: moved ? (moved.pieces || 0) : 0, garden: moved ? moved.garden : null, egg: moved ? (moved.egg || null) : null, roomSlot: moved ? moved.roomSlot : undefined, roomUid: moved ? moved.roomUid : undefined, hideSlot: moved ? moved.hideSlot : undefined, slotTrade: moved ? moved.slotTrade : undefined, clinicPayT: moved ? moved.clinicPayT : undefined }; // v126: a moved basket keeps its eggs; v160: a moved room slot stays a slot (no salvage farm)
      if (moved) { newPlaced._heldSlots = moved._heldSlots || null; newPlaced._eggHoldAt = moved._eggHoldAt != null ? moved._eggHoldAt : null; newPlaced._queenHome = moved._queenHome || null; } // v138: held room slots / paused egg clock / queen home ride along with the move
      placed.push(newPlaced);
      if (it.id === 'garden') ensureGarden(newPlaced);
      else if (!moved) fadePlotsTouchedBy(newPlaced); // v110: building on a weeder plot fades it and moves the weeder // v39: no `used` flag — a park piece / desk is occupied while a kid is on it (slotTaken / toSchool) and FREED when he leaves; a waiting kid takes a freed one (Chris's capacity rule). The v32 "used forever" rule is gone. v97: uses = times this ITEM INSTANCE has been used (the escalation and first-use showcase are per instance, not per type — a newly-built item starts fresh at the base time). v101: pieces = seed pieces stored (storage room only, 0-100; 0 for every other item, never read).
      queenFree = true; // the QN system takes over from here; checkpoint 1 is done
      if (mode === 'carrying' && carryId === id) { // v111: a successful place ends carrying immediately, so placement outlines/ghost can never stick on screen
        mode = 'idle'; carryId = null; ghost = null; moveFrom = null;
        setPlacingUI();
      }
      // v100: placing an item does NOT reset the brain timer — it pauses
      // while she walks to build and resumes when she settles back on the bed.
      renderMenu();
      startBuild(uid, it.id, pcx, pfy);
      return true;
    },
    removeAt: function (wx, wy) {
      var p = placedItemAt(wx, wy);
      if (!p) return false;
      return removeItem(p.uid);
    },
    removeItem: removeItem,
    startSelect: startSelect,
    startMove: startMove,
    cancel: cancelPlacing,
    get mode() { return mode; },
    get moving() { return moveFrom; }, // the copy being moved (null for a fresh build) — read-only, for tests
    get placing() { return mode === 'carrying'; },
    get placed() { return placed.slice(); },
    get entrance() { return { x: ENTRANCE.x, y: ENTRANCE.y, w: HEXW }; }
  };

  // Test/debug handle for the checkpoint 2 timers (read-only state).
  window.BASE_TIMERS = {
    get brain() { return { t: BR.t, ready: BR.ready, brains: BR.brains, coins: BR.coins }; },
    get chain() { return { gateOpen: bedGate, visible: ITEMS.filter(function (it) { return isVisible(it.id); }).map(function (it) { return it.id; }) }; },
    get prices() { var out = {}; ITEMS.forEach(function (it) { out[it.id] = { count: placedCount(it.id), next: nextPrice(it.id) }; }); return out; },
    get dust() { return placed.filter(function (p) { return p.building; }).length; },
    get build() { return { active: activeBuild ? { id: activeBuild.id, cx: activeBuild.cx, floorY: activeBuild.floorY } : null, queued: buildQueue.length, meters: { food: MV.food, water: MV.water, foodDrain: METERS.food.drainPerMin, waterDrain: METERS.water.drainPerMin } }; },
    get room() {
      var out = {};
      for (var uid in roomTimers) { var rt = roomTimers[uid]; if (!out[rt.id]) out[rt.id] = { left: roomTimerLeft(uid), ready: rt.ready }; }
      return out;
    },
    get roomAll() { // v126: every fridge/cooler timer (read-only, for the harness)
      return placed.filter(function (p) { return p.id === 'fridge' || p.id === 'watercooler'; }).map(function (p) {
        var rt = roomTimers[p.uid];
        return { uid: p.uid, id: p.id, building: !!p.building, left: rt ? roomTimerLeft(p.uid) : null, ready: !!(rt && rt.ready) };
      });
    },
    get basket() {
      var p = basketPlaced();
      return p && p.egg ? { state: p.egg.state, tendsDone: p.egg.tendsDone, left: basketTimer(p) } : null;
    },
    get baskets() { // v126: every basket's egg state (read-only, for the harness)
      return basketsPlaced().map(function (p) {
        return { uid: p.uid, cx: p.cx, floorY: p.floorY, building: !!p.building,
          egg: p.egg ? { state: p.egg.state, tendsDone: p.egg.tendsDone, left: basketTimer(p),
            tendAppeared: p.egg.tendAppearedAt != null, tapped: !!p.egg.tapped } : null };
      });
    },
    get queen() { return { x: queen.x, y: queen.y, mode: QN.mode, busy: QN.busy, settled: QN.settled, home: QN.home }; },
    get kids() { // CHECKPOINT 3: the kids, generations, and the park/desk gates
      return {
        parkUnlocked: parkUnlocked, firstSlidePass: firstSlidePass, schoolUnlocked: schoolUnlocked,
        kids: ANTS.map(function (a) { return { id: a.id, m: a.m, state: a.state, x: Math.round(a.x), y: Math.round(a.y), slot: a.slot ? a.slot.piece + ':' + a.slot.k : null, rode: a.rode, schooled: a.schooled, toSchool: a.toSchool, schoolDesk: a.schoolDesk, rideDur: a.rideDur != null ? a.rideDur : null }; }),
        gens: GENS.map(function (g) { return { id: g.id, stage: g.stage, phase: g.phase, kids: g.kids.length, bx: g.bx, by: g.by, until: +g.until.toFixed(2) }; }),
        parkVisible: PARK_ITEMS.filter(function (it) { return isVisible(it.id); }).map(function (it) { return it.id; }),
        schoolVisible: SCHOOL_ITEMS.filter(function (it) { return isVisible(it.id); }).map(function (it) { return it.id; }),
        parkPrices: (function () { var out = {}; PARK_ITEMS.forEach(function (it) { out[it.id] = { count: placedCount(it.id), next: nextPrice(it.id) }; }); return out; })(),
        schoolPrices: (function () { var out = {}; SCHOOL_ITEMS.forEach(function (it) { out[it.id] = { count: placedCount(it.id), next: nextPrice(it.id) }; }); return out; })()
      };
    },
    get trade() { // CHECKPOINT 4: trade school state (read-only, for the harness)
      return {
        tradeUnlocked: tradeUnlocked,
        cleared: Object.keys(clearedCells).sort(),
        frontier: frontierCells().map(function (c) { return c.k; }),
        grid: HEX_GRID.map(function (c) { return { k: c.k, x: Math.round(c.x * 100) / 100, y: Math.round(c.y * 100) / 100 }; }),
        tradePrices: (function () { var out = {}; TRADE_ITEMS.forEach(function (it) { out[it.id] = { count: placedCount(it.id), next: nextPrice(it.id), visible: isVisible(it.id), buildable: isBuildable(it.id) }; }); return out; })(), // v115: gated trade items are hidden (visible=false) until available
        ants: ANTS.map(function (a) { return { id: a.id, job: a.job || null, state: a.state, tradeItem: a.tradeItem || null, train: a.train ? { trade: a.train.trade, t0: +a.train.t0.toFixed(2), until: +a.train.until.toFixed(2) } : null, mine: a.mine && a.mine.cell ? a.mine.cell.k : null, mineDur: a.mine ? (a.mine.dur != null ? a.mine.dur : null) : null, mineTeam: a.mine ? (a.mine.teamId || null) : null, mineSlot: a.mine ? (a.mine.slot != null ? a.mine.slot : null) : null, hidden: !!a.hidden, guard: a.guard ? { x: +a.guard.x.toFixed(1), y: +a.guard.y.toFixed(1), alpha: +a.guard.alpha.toFixed(2), rev: !!a.guard.rev, wait: +(a.guard.wait || 0).toFixed(2), path: a.guard.path.length } : null, supply: a.supply ? { seedId: a.supply.seedId, state: a.supply.state, carrying: !!a.supply.carrying, x: +a.supply.x.toFixed(1), y: +a.supply.y.toFixed(1) } : null, scout: a.scout ? { role: a.scout.role, state: a.scout.state, tile: a.scout.tile ? a.scout.tile.join(',') : null, x: +a.scout.x.toFixed(1), y: +a.scout.y.toFixed(1), carry: !!a.scout.carry, teamId: a.scout.teamId || null, slot: a.scout.slot != null ? a.scout.slot : null, teamSize: a.scout.teamSize || null } : (a.follow ? { role: 'team', state: a.follow.state, tile: a.follow.tile || null, x: +a.follow.x.toFixed(1), y: +a.follow.y.toFixed(1), carry: false, teamId: a.follow.teamId || null, slot: a.follow.slot != null ? a.follow.slot : null, teamSize: a.follow.teamSize || null } : null) }; }),
        minerSpeed: MINER_SPEED, trainS: TRAIN_S, trainCount: { miner: TRAIN_COUNT.miner, scout: TRAIN_COUNT.scout, soldier: TRAIN_COUNT.soldier, weeder: TRAIN_COUNT.weeder, accountant: TRAIN_COUNT.accountant, runner: TRAIN_COUNT.runner }, rideCount: Object.assign({}, RIDE_COUNT), studyCount: STUDY_COUNT.desk, mineDiscoverS: MINE_DISCOVER_S, firstMineS: FIRST_MINE_S, minedCount: minedCount, guardSpeed: GUARD_SPEED, guardTile: scoutTileRect(0, 0), guardMargin: GUARD_TILE_MARGIN,
        walkF: WALK_F, queenWalkBodyW: QUEEN_WALK_BODY_W, queenWalkBodyH: QUEEN_WALK_BODY_H, minerPwS: MINER_PW_S, minerBodyW: MINER_BODY_W_PX, minerBodyH: MINER_BODY_H_PX, minerFeetRow: MINER_FEET_ROW
      };
    },
    get supply() { // v101: the supply chain (read-only, for the harness)
      return {
        storageUnlocked: storageUnlocked,
        seedPieces: SEED_PIECES, roomCapacity: ROOM_CAPACITY,
        seeds: SUPPLY_SEEDS.map(function (s) { return { id: s.id, kind: s.kind, x: +s.x.toFixed(1), y: +s.y.toFixed(1), piecesLeft: s.piecesLeft, antId: s.antId, trailReady: !!s.trailReady }; }), // v137
        rooms: placed.filter(function (p) { return p.id === 'storageroom'; }).map(function (p) { return { uid: p.uid, cx: p.cx, floorY: p.floorY, building: !!p.building, pieces: p.pieces || 0 }; }),
        ants: ANTS.filter(function (a) { return a.job === 'runner'; }).map(function (a) { return { id: a.id, state: a.state, hidden: !!a.hidden, supply: a.supply ? { seedId: a.supply.seedId, state: a.supply.state, carrying: !!a.supply.carrying } : null }; })
      };
    },
    get menu101() { // v101: the reorganized build menu (read-only, for the harness)
      return {
        tabs: TABS.map(function (t) { return { id: t.id, items: tabItems(t).map(function (it) { return it.id; }), visibleItems: tabItems(t).filter(function (it) { return isVisible(it.id); }).map(function (it) { return it.id; }) }; }),
        activeTab: activeTab,
        autoShow: lastAutoShowId, // v102: the fresh item the menu last auto-opened for (null if none yet). v104: on the soother tab the auto-open does NOT scroll (the desk is found by scrolling right, guided by the arrow); other tabs still scroll the new item into view.
        clue: nextClue(),
        descs: ALL_ITEMS.map(function (it) { return { id: it.id, desc: it.desc || null }; })
      };
    },
    get weed110() { // v110: weeder/Garden state (read-only, for the harness)
      return {
        plotS: WEED_PLOT_STAGE_S, plotStageS: WEED_PLOT_STAGE_S, gardenS: GARDEN_STAGE_S, gardenStageS: GARDEN_STAGE_S, gardenMax: GARDEN_MAX,
        plotReward: Object.assign({}, WEED_PLOT_REWARD), gardenRewardPerAnt: Object.assign({}, GARDEN_REWARD_PER_ANT),
        plots: WEED_PLOTS.map(function (p) { return { id: p.id, antId: p.antId, cellK: p.cellK, x: p.x, y: p.y, stage: p.stage, t: p.t, ready: p.ready, working: p.working, dirt: p.dirt, growth: p.growth, fading: p.fading }; }),
        gardens: placed.filter(function (p) { return p.id === 'garden'; }).map(function (p) { var g = ensureGarden(p); return { uid: p.uid, cx: p.cx, floorY: p.floorY, building: !!p.building, t: g.t, ready: g.ready, growth: g.growth, workers: gardenWorkers(p.uid).length, working: gardenWorking(p.uid), reward: gardenReward(p), boxes: GARDEN_BOXES.length }; }),
        ants: ANTS.filter(function (a) { return a.job === 'weeder' || a.job === 'accountant' || a.job === 'runner'; }).map(function (a) { return { id: a.id, job: a.job, state: a.state, weed: a.weed ? Object.assign({}, a.weed) : null, accountant: a.accountant ? Object.assign({}, a.accountant) : null }; })
      };
    },
    get drain101() { // v101: the drain scaling (read-only, for the harness) — factor = 1 + 0.01 x colony size
      return { food: MV.food, water: MV.water, ants: ANTS.length, factor: 1 + 0.01 * ANTS.length, foodBase: METERS.food.drainPerMin, waterBase: METERS.water.drainPerMin };
    }
  };
  // Test handle for the timer bubbles (tap entry points, same as the canvas tap).
  window.BASE_TEST = {
    brainBubble: brainBubble,
    roomTimerBubble: roomTimerBubble,
    basketBubbles: basketBubbles,
    tapBrainBubble: tapBrainBubble,
    tapRoomTimerBubble: tapRoomTimerBubble,
    _descFor: descFor, _overlapsPlaced: overlapsPlaced, _roomContaining: roomContaining, _allItems: ALL_ITEMS, _showBubble: showBubble, // v148 explanation audit (read-only)
    tapBasketBubble: tapBasketBubble,
    get eraseMode() { return eraseMode; }, // v28: menu-bulldozer erase mode, armed or not
    get placed() { return placed.slice(); },
    // CHECKPOINT 3: the park tab / kids state (read-only, for the harness).
    get parkUnlocked() { return parkUnlocked; },
    get firstSlidePass() { return firstSlidePass; },
    get schoolUnlocked() { return schoolUnlocked; }, // v32: the school tab is open once the first slide pass is done
    // CHECKPOINT 4: trade school (read-only, for the harness).
    get tradeUnlocked() { return tradeUnlocked; },
    // v101: the scout's FREE item is the MAP easel (the chalkboard is the supply chain trainer now — the old random FREE_EASEL pick is gone).
    get freeEasel() { return 'easelmap'; },
    // v101: the supply chain + reorganized menu (read-only, for the harness).
    get storageUnlocked() { return storageUnlocked; },
    get supplySeeds() { return SUPPLY_SEEDS.map(function (s) { return { id: s.id, kind: s.kind, x: s.x, y: s.y, piecesLeft: s.piecesLeft, antId: s.antId }; }); },
    _recordSeedFound: recordSeedFound,
    _assignSupplySeed: assignSupplySeed,
    _setSupplyAnt: function (seedId, antId) { for (var i = 0; i < SUPPLY_SEEDS.length; i++) if (SUPPLY_SEEDS[i].id === seedId) { SUPPLY_SEEDS[i].antId = antId; return true; } return false; },
    _startSupply: startSupply,
    _supplyRoomWithSpace: supplyRoomWithSpace,
    _openStorage: openStorage,
    _nextPrice: nextPrice, // v106: the next-copy price of any item (read-only, for the harness)
    _everBuilt: everBuiltCount, // v162: copies of a type ever built fresh (read-only, for the harness)
    _priceForCount: priceForCount, _paidRooms205: function () { return paidRoomsBuilt205; }, _setPaidRooms205: function (n) { paidRoomsBuilt205 = n; }, _level205: { lvl: autoLvl, isAuto: isAutoAnt, credit: creditRound205, press: pressLevelArrow205, hitArrow: hitLevelArrow205 }, // v112: price ladder by copy count (read-only, for the harness)
    _isBuildable: isBuildable, _tradeGateOpen: tradeGateOpen, // v112: build-order gating (read-only, for the harness)
    _routeAround: routeAround, _segBlocked: segBlocked, _routeQueen: routeQueen, _segBlockedQueen: segBlockedQueen, _queenObstacles: queenObstacles, _antObstacles: antObstacles, // v112/v115/v125: walk-around routing, body clearance per ant size (read-only, for the harness)
    _routeUp: routeUp, _upObstacles: upObstacles, _segBlockedUp: segBlockedUp, get _moundBox() { return moundBox(); }, // v113: upstairs walk-around (read-only, for the harness)
    _easelSpec: function () { return { chalk: { w: itemById('easelchalk').w, h: itemById('easelchalk').w * 413 / 300, loopW: 300 * KS_CHALK_S, loopH: 413 * KS_CHALK_S }, map: { w: itemById('easelmap').w, h: itemById('easelmap').w * 343 / 300, loopW: 300 * KS_MAP_S, loopH: 343 * KS_MAP_S } }; }, // v112: placed easel size vs animation size
    _menuDrag: function () { return menuDrag ? { id: menuDrag.id, dragging: menuDrag.dragging, roomView: !!menuDrag.roomView } : null; }, // v107: the menu-card drag state (read-only, for the harness)
    _nearestClearedCell: nearestClearedCell, // v107: the whole-hexagon snap target for a room drag (read-only, for the harness)
    _nearestAvailableCell: nearestAvailableCell, // v127: nearest GREEN hexagon (cleared, no room, no direct items)
    _hexOccupied: function (k) { var c = hexCellByKey(k); return c ? hexOccupied(c) : false; }, // Weeder-plot occupancy (item box touching), retained for plot claiming
    _roomHexOccupied: function (k, forId) { var c = hexCellByKey(k); return c ? roomHexOccupied(c, forId) : false; }, // v127: room-placement occupancy — existing room OR direct items block
    _roomHexHasRoom: function (k) { var c = hexCellByKey(k); return c ? roomHexHasRoom(c) : false; }, // v127: hexagon already holds a room
    _roomHexDirectItems: function (k) { var c = hexCellByKey(k); return c ? roomHexDirectItems(c) : false; }, // v127: items anchored directly on the hexagon
    _hexAvailable: function (k, forId) { var c = hexCellByKey(k); return !!c && !!clearedCells[k] && !roomHexOccupied(c, forId); }, // v127: GREEN room hexagon = cleared + no room + no direct items
    _ghostShape: function () { if (!ghost || !carryId) return null; return isRoomItem(carryId) ? 'hex' : 'rect'; }, // v108: the carried ghost's shape — a room previews as a HEXAGON, other items as a rectangle (read-only, for the harness)
    _ghostOK: ghostOK, // v111: current ghost validity (read-only, for the harness)
    _escalatedDur: escalatedDur, // v111: activity escalation sequence (read-only, for the harness)
    _fitClearedHexes: fitClearedHexes, // v107: the room-drag zoom-out framing (read-only, for the harness)
    _dragGhost: function () { return ghost ? { cx: ghost.cx, floorY: ghost.floorY, cellK: ghost.cellK || null } : null; }, // v111: carried ghost + snapped cleared hexagon (read-only, for the harness)
    _pileSpec: supplyPileSpec, // v108: the seed pile's growth spec for a piece count {n, s, f} (read-only, for the harness)
    _setSeedPieces: function (id, n) { var s = supplySeedById(id); if (!s) return false; s.piecesLeft = n; return true; }, // v108: set a supply seed's pieces left (for the harness depletion test)
    _depleteSupplySeed: function (id) { var s = supplySeedById(id); if (!s) return false; depleteSupplySeed(s); return true; }, // v108: deplete a supply seed (its giant disappears from the map)
    _supplyToWander: supplyToWander, // v108: send a supply ant to walk his tile outside with no purpose (for the harness)
    _storageIdea: function () { return { unlocked: storageUnlocked, game: !!storageIdeaGame, sched: storageIdeaSched }; }, // v106: the 5-brain storage idea game (read-only, for the harness)
    _storageIdeaGame: function () { return storageIdeaGame; }, // v106: the running idea-game controller (null when none) — the harness plays a spot on it
    _startStorageIdeaGame: startStorageIdeaGame, // v106: harness scaffolding (re-runs the game for the other two spots, like cp6's startIdeaGame)
    _acceptStorageIdea: acceptStorageIdea, // v106: harness scaffolding
    _storageIdeaReset: function () { storageUnlocked = false; storageIdeaGame = null; storageIdeaSched = false; renderMenu(); }, // v106: harness scaffolding — reset the storage idea so the game can be re-run for the other spots (mirrors cp6's C6.idea.bank=false reset)
    _roomIdea: function () { return { revealed: Object.assign({}, revealedRooms), remaining: roomIdeaRemaining.slice(), done: Object.assign({}, roomIdeaDone), game: !!roomIdeaGame, pool1: roomIdeaPool(1), pool3: roomIdeaPool(3), pool7: roomIdeaPool(7), pool12: roomIdeaPool(12), pool14: roomIdeaPool(14), pool16: roomIdeaPool(16), pool18: roomIdeaPool(18) }; },
    _startRoomIdeaGame: startRoomIdeaGame, _v157:{checkFullMetersReward:checkFullMetersReward,fullPaid:function(){return fullMetersPaid;},coins:function(){return BR.coins;}}, _v171:{autoWalkTasks:function(){return autoWalkTasks;},stepAutoWalkTasks:stepAutoWalkTasks,stationSpot:stationSpot,clinicBeds:clinicBeds}, _v169:{stepRoomTimers:stepRoomTimers,stepWeedJobs:stepWeedJobs,culinaryTrained:culinaryTrained,roomTimers:function(){return roomTimers;},startRoomTimer:startRoomTimer,weedPlots:function(){return WEED_PLOTS;}}, _v160:{fadePlotsTouchedBy:fadePlotsTouchedBy,clinicFullyStaffed:clinicFullyStaffed,stepClinicPay:stepClinicPay,clinicPayT:function(uid){var p=placedByUid(uid);return p?p.clinicPayT||0:null;}}, _v140:{openRoomJobs:openRoomJobs,kitchenDur:kitchenDur,kitchenBountyMult:kitchenBountyMult,stepStarvation:stepStarvation,roomJobCount:roomJobCount,teacherFactor:teacherFactor,roomContaining:roomContaining,antObstacles:antObstacles,setMeters:function(f,w){MV.food=f;MV.water=w;},meters:function(){return {food:MV.food,water:MV.water};}}, _roomIdeaGame: function () { return roomIdeaGame; },
    _roomIdeaReset: function () { revealedRooms = {}; roomIdeaRemaining = ['kitchen', 'playground', 'school']; roomIdeaDone = {}; roomIdeaGame = null; roomIdeaSched = false; renderMenu(); },
    _revealRoom: function (id) { revealedRooms[id] = true; renderMenu(); },
    _weedBubbles: weedBubbles, _tapWeedBubble: tapWeedBubble, _assignWeeder: assignWeeder, _startWeeding: startWeeding,
    _seedMess: function () { return SEED_MESS.map(function (m) { return { x: m.x, y: m.y, claimedBy: m.claimedBy }; }); }, _addMessy: function (x, y) { SEED_MESS.push({ x: x, y: y, claimedBy: null }); }, _addPlaced: function (o) { placed.push(o); }, _removePlaced: function (uid) { var i = placed.findIndex(function (p) { return p.uid === uid; }); if (i >= 0) placed.splice(i, 1); },
    _seedPiles: function () { return SEED_PILES.map(function (x) { return { cx: x.cx, cy: x.cy, pieces: x.pieces }; }); },
    _gardenQuads: function (uid) { var p = placedByUid(uid); return p ? ensureGarden(p).quads.map(function (q) { return { stage: q.stage, t: q.t, ready: q.ready, working: q.working, dirt: q.dirt }; }) : null; },
    _ideasWon: function () { return { count: ideasWonCount155(), list: ideasWonList155().map(function (r) { return r.n; }) }; },
    _riderDrawY: riderDrawY, _swingRiderDy: SWING_RIDER_DY, _bonsaiPruneSpec: bonsaiPruneSpec, _stepWeederAnt: stepWeederAnt, // v117: swing seat offset, bonsai tending spec, weeder wander/work movement (harness)
    _parkEquipmentPose: parkEquipmentPose, _parkEquipSpec: PARK_EQUIP, get _QT() { return QT; }, // v127: swing seat/plank pose at a ride elapsed time (harness)
    _availablePlotCells: availablePlotCells, _gardenReward: gardenReward, _onGardenBuilt: onGardenBuilt,
    _setWeedPlotT: function (id, t) { var p = weedPlotById(id); if (!p) return false; p.t = t; p.working = t < WEED_PLOT_STAGE_S; p.ready = t >= WEED_PLOT_STAGE_S; if (p.stage === 0) p.dirt = Math.min(1, t / WEED_PLOT_STAGE_S); p.growth = farmGrowth(p, WEED_PLOT_STAGE_S); return true; },
    _setGardenT: function (uid, t) { var p = placedByUid(uid); if (!p || p.id !== 'garden') return false; var g = ensureGarden(p); g.t = t; g.ready = t >= GARDEN_S; g.growth = Math.min(1, 0.12 + 0.88 * t / GARDEN_S); return true; },
    _spawnGrownAnt: function () { var g = GENS[GENS.length - 1]; if (!g) { genN++; g = { id: genN, stage: 'kidschool', phase: 'done', kids: [], until: 0, growEnd: 0, bx: 0, by: 0 }; GENS.push(g); } var a = newKid(g, ENTRANCE.x, ENTRANCE.y + 20); a.m = 1; a.schooled = true; a.rode = true; return a; },
    _nextClue: nextClue,
    _showClue: showClue,
    _hideClue: hideClue,
    _tabForItem: tabForItem,
    get clueEl() { return clueEl; },
    // v51: the v1 scout (read-only, for the harness).
    get scout() {
      return {
        on: sfOn, discovered: Array.from(scoutDiscovered).sort(), scoutsHome: scoutScoutsHome,
        seedsFound: scoutSeedsFound, coinsEarned: scoutCoinsEarned, firstSeed: scoutFirstSeed,
        small: SCOUT_SMALL.map(function (s) { return { x: +s.x.toFixed(1), y: +s.y.toFixed(1), taken: s.taken }; }),
        giants: SCOUT_GIANTS.map(function (g) { return { id: g.id, kind: g.kind, x: g.x, y: g.y, gone: !!g.gone }; }), // v108: gone = depleted (100 pieces taken — it disappeared from the map)
        lead: SCOUT_LEAD ? SCOUT_LEAD.id : null
      };
    },
    get scoutMask() { return SFM; }, // the live surface-fog mask (harness seeds/clears it, like BASE_FOG.mask)
    get scoutDiscovered() { return scoutDiscovered; }, // the live discovered-tile set (harness adds tiles for the map-done test)
    finderHeld: function () { return scoutFinderHeld; },
    _pherTrails: function () { return PHER_TRAILS.map(function (t) { return { seedId: t.seedId, x: t.x, y: t.y, done: !!t.done, puffs: t.puffs.map(function (q) { return { x: +q.x.toFixed(1), y: +q.y.toFixed(1) }; }) }; }); }, // v137 // v96: the held-finder flag (v1 cp4 C4.finderHeld) — true while a scout is parked on a giant seed waiting for the player's tap
    _scoutTileRect: scoutTileRect,
    _scoutTileValid: scoutTileValid,
    _scoutStart: startScouting, // harness drives a graduate into a scout team (v128)
    _startMining: startMining, _minerTeamDur: minerTeamDur, // v128 miner teams (harness)
    _minerTeams: function () { minerTeamPrune(); return MINER_TEAMS.map(function (t) { return { id: t.id, size: t.members.length, members: t.members.map(function (a) { return a.id; }), cell: t.cell ? t.cell.k : null, phase: t.phase, dur: t.dur, digEndsAt: t.digEndsAt, remaining: t.digEndsAt != null ? +(t.digEndsAt - QT).toFixed(2) : null, fastFirst: !!t.fastFirst, fastJoin: !!t.fastJoin }; }); },
    _scoutTeams: function () { scoutTeamPrune(); return SCOUT_TEAMS.map(function (t) { return { id: t.id, size: t.members.length, members: t.members.map(function (a) { return a.id; }), leader: t.leader ? t.leader.id : null, tile: t.leader && t.leader.scout && t.leader.scout.tile ? t.leader.scout.tile.join(',') : null, leaderState: t.leader && t.leader.scout ? t.leader.scout.state : null, holdSeed: t.holdSeed ? { x: t.holdSeed.x, y: t.holdSeed.y } : null, delivering: !!t.delivering, returning: !!t.returning, mapDone: !!t.mapDone }; }); },
    _elevator: function () { return { box: Object.assign({}, ELEVATOR_BOX), baseY: ELEVATOR_BASE_Y, poly: ELEVATOR_POLY.map(function (p) { return p.slice(); }) }; },
    _rectOverlapsElevator: rectOverlapsElevator, _elevatorBehind: elevatorBehind, _moundBehind: moundBehind, _roomHexElevator: function (k) { var c = hexCellByKey(k); return c ? roomHexElevator(c) : false; },
    _scoutTileOfPt: scoutTileOfPt,
    _scoutChoices: scoutChoices,
    _scoutSelectableTile: scoutSelectableTile,
    _scoutGiantOnTile: scoutGiantOnTile,
    _scoutFogAt: scoutFogAt,
    _scoutFogCount: function (c, r) { var q = scoutTileCells(c, r), n = 0, i, j; for (j = q.j0; j < q.j1; j++) for (i = q.i0; i < q.i1; i++) if (SFM[j * SF_FW + i] > SCOUT_FOG_CLEAR) n++; return n; },
    _scoutHoleUp: function () { return { x: SCOUT_HOLE_UP.x, y: SCOUT_HOLE_UP.y }; },
    _guardRoute: guardRoute, // v52: the soldier's guard arc (v1 cp4 guardRoute), for the harness
    _guardHoleUp: function () { return { x: SCOUT_HOLE_UP.x, y: SCOUT_HOLE_UP.y }; },
    get hexGrid() { return HEX_GRID.slice(); },
    get clearedCells() { return Object.keys(clearedCells); },
    frontierCells: frontierCells,
    pickFrontierCell: pickFrontierCell,
    _hexNeighbours: hexNeighbours,
    _hexCell: hexCellByKey,
    // v107: clear one hexagon the way a finished miner dig does (finishDig)
    // — the harness uses it to set up an empty cleared hexagon for the
    // room-drag snap test (the drag must drop the room on a WHOLE hexagon).
    // Same state a real dig produces: clearedCells + the fog layer cleared.
    _clearHex: function (k) { var c = hexCellByKey(k); if (!c) return false; if (clearedCells[k]) return true; clearedCells[k] = true; minedCount++; if (window.BASE_FOG) BASE_FOG.clearHex(c.x, c.y, HEXW); return true; },
    get kids() { return ANTS.slice(); },
    get gens() { return GENS.slice(); },
    get tabs() { return TABS.map(function (t) { return t.id; }); },
    get activeTab() { return activeTab; },
    // v34: the cracking hatch (read-only, for the harness).
    get hatchTimelineLoaded() { return !!HATCH_TL; },
    get basketEgg() { var p = basketPlaced(); return p && p.egg ? { state: p.egg.state, h0: p.egg.h0, spawned: p.egg.spawned ? p.egg.spawned.slice() : null } : null; }
  };

  // ---- the build menu (always on, just the four items + the bulldozer) ----
  var style = document.createElement('style');
  style.textContent =
    '.bl-head{display:flex;justify-content:space-between;align-items:flex-end;padding:2px 6px 0;position:sticky;top:0;z-index:2;background:linear-gradient(110deg,#38271c,#583e28 48%,#302018)}' + // v51 fix 1: the header (tabs + bulldozer) is STICKY — it stays put while the cards scroll underneath it (the tray scrolls vertically on short screens, and the cards scroll sideways below it)
    '.bl-title{color:#f3e6c8;font-size:17px;font-weight:700;letter-spacing:.5px}' +
    '.bl-dozer{flex:none;border:2px solid #82562f;border-radius:12px;background:rgba(255,244,220,.14);color:#f3e6c8;font-size:22px;line-height:1;padding:6px 12px;cursor:pointer}' +
    '.bl-dozer.on{background:#a93226;border-color:#e74c3c}' +
    '.bl-dozer img{height:22px;width:auto;display:block}' + // v31: the bulldozer picture (cut from Chris's photo), same height as the old emoji so the button stays the same size
    '.bl-info{flex:none;width:34px;height:34px;border-radius:50%;border:2px solid #f3e6c8;background:rgba(255,244,220,.14);color:#f3e6c8;font-size:20px;font-weight:800;line-height:1;padding:0 0 2px;cursor:pointer;margin:0 6px 2px 0}' + // v101: the info button ("i" in a circle) beside the bulldozer — taps show the next-step clue
    '.bl-sec{margin-bottom:2px;scroll-margin-top:44px}' + // v104: the soother tab's Play/Study sections are GONE (one horizontal row now, like the hammer tab) — this rule is unused but retained, harmless, so the v103 CSS check still holds; scroll-margin-top so a scrolled-into-view section clears the sticky .bl-head (~36px)
    '.bl-secname{color:#d8c49a;font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;padding:6px 8px 2px}' +
    '.bl-clue{position:absolute;inset:0;z-index:50;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.45)}' + // v101: the next-step clue overlay — mid-screen, tap anywhere to dismiss
    '.bl-cluebox{max-width:78%;background:linear-gradient(#2b1c11,#1e130d);border:2px solid #82562f;border-radius:16px;padding:16px 18px;box-shadow:0 6px 24px #000c;text-align:center}' +
    '.bl-cluetitle{color:#f3e6c8;font-size:16px;font-weight:700;margin-bottom:8px}' +
    '.bl-cluetext{color:#ffe9b8;font-size:15px;line-height:1.4}' +
    '.bl-cluehint{color:#b39a6d;font-size:12px;margin-top:10px}' +
    '.bl-cards{display:flex;gap:10px;justify-content:flex-start;border-top:2px solid #82562f;overflow-x:auto;overflow-y:hidden;touch-action:pan-x;-webkit-overflow-scrolling:touch;scrollbar-width:thin}' + // v51 fix 1: the cards scroll SIDEWAYS (one row, never wrapped) — 7 trade cards, 4 fit, so he swipes through the rest; the header above stays fixed (sticky) and the bulldozer stays top-right
    '.bl-cards-wrap{position:relative}' + // v52 fix 2: the scroll-hint sliver anchors to this wrap (the cards row's right edge)
    '.bl-scrollhint{position:absolute;right:0;top:50%;transform:translateY(-50%);width:20px;height:38px;display:none;align-items:center;justify-content:center;pointer-events:none;z-index:3;border-radius:10px 0 0 10px;background:linear-gradient(90deg,rgba(43,28,17,0),rgba(43,28,17,.92) 45%);color:#f3e6c8;font-size:22px;font-weight:700;line-height:1;text-shadow:0 1px 2px rgba(0,0,0,.6)}' + // v52 fix 2: a small sliver + › on the RIGHT edge of the cards row — a hint ONLY (pointer-events:none, mid-row so it never covers a card's top-right BUILD button, same dark brown as the menu). Shown only while more cards sit to the right; hidden at the far right end and whenever nothing scrolls.
    '.bl-scrollhint.on{display:flex}' +
    '.bl-card{flex:0 0 calc((100% - 30px)/4);position:relative;touch-action:pan-x;-webkit-user-select:none;user-select:none;background:linear-gradient(#2b1c11,#1e130d);border:1px solid #1d100a;border-radius:14px;padding:8px 6px 8px;display:flex;flex-direction:column;align-items:center;gap:5px;box-shadow:inset 0 3px 12px #08040299}' + // v107 (Chris, Dec 8 — Kristina's playtest): the card is the drag handle — touch-action pan-x so a vertical drag off the card comes through as pointer events (a horizontal swipe still scrolls the row), and no text selection mid-drag
    '.bl-thumb{width:100%;height:104px;background-size:contain;background-repeat:no-repeat;background-position:center bottom}' +
    '.bl-name{color:#f3e6c8;font-size:14px}' +
    '.bl-price{position:absolute;top:36px;right:6px;color:#fff;font-weight:700;font-size:13px;text-shadow:0 1px 3px rgba(0,0,0,.85)}' +
    '.bl-build{position:absolute;top:6px;right:6px;scroll-margin-top:44px;border:0;border-radius:9px;background:linear-gradient(180deg,#7fb069,#4c8a3f);color:#fff;font-size:13px;font-weight:700;padding:5px 9px;cursor:pointer}' + // v103: scroll-margin-top (same reason as .bl-sec — the v102 auto-scroll targets this button on single-row tabs, and it must clear the sticky header)
    '.bl-build.bl-cant{background:linear-gradient(180deg,#e74c3c,#c0392b);cursor:not-allowed}' +
    '.bl-build:disabled{background:#5a5148;cursor:default}' +
    '.bl-cancel{background:linear-gradient(180deg,#a93226,#7e241b)}' +
    '.bl-tabs{display:flex;gap:8px;padding:0;align-items:flex-end;flex:1 1 auto;min-width:0}' +
    // folder tab: a real file-folder tab, not a button. Raised flat top with
    // a sloped right side (clip-path), in the menu's own dark brown (no paper
    // colour), a lighter top for depth, a darker bottom edge for thickness,
    // and a cast shadow under the active tab. The tab's right slope runs all
    // the way down to the menu's top edge (the folder line, .bl-cards
    // border-top), so the outline flows continuously from the tab into the
    // menu's top edge as one folder outline. The tab's flat bottom meets
    // the menu body below with no gap, so it reads as part of the folder.
    '.bl-tab{border:0;width:97px;flex:0 1 97px;min-width:0;box-sizing:border-box;padding:5px 20px 4px;margin-bottom:-1px;cursor:pointer;line-height:0;display:flex;justify-content:center;align-items:center;background:linear-gradient(180deg,#3d2c1d,#2a1c11 60%,#20140c);clip-path:polygon(0 100%,0 0,60% 0,80% 100%,100% 100%);box-shadow:inset 0 1px 0 rgba(255,214,160,.18),inset 0 -4px 0 rgba(0,0,0,.35)}' + // v30 fix 1: FIXED width so the park tab is the SAME SIZE as the crown tab — the slide picture (124x112) is narrower than the crown (255x112), so an auto-width park tab came out ~29px narrower. 97px = the crown tab's width (25px-high crown image ~57px + 40px padding). v47 fix 3: the tabs SHRINK (flex:0 1 97px; min-width:0) when all four are visible — v44's 4th (trade) tab made the head row 473px wide on a ~366px phone menu, pushing the bulldozer off the right edge (clipped by the tray). With 1-3 tabs they stay 97px; with 4 they share the space (~73px each) and the bulldozer stays put (flex:none).
    '.bl-tab img{height:25px;width:auto;display:block;clip-path:inset(0 33.2% 0 33%);transform:translateX(-14px)}' +
    '.bl-tab.bl-tab-park img{clip-path:none;transform:translateX(-13px)}' + // v32 fix 1: centre the slide in the park tab — it sat too far right. Same kind of centring as the crown's -14px: the tab's asymmetric shape puts its visual centre at 34.2px (35.2% of 97px), not the geometric 48.5px, and the slide's own ink sits 1.48px left of its image centre at display scale, so the image needs -13px to read centred.
    '.bl-tab.bl-tab-school img{clip-path:none;transform:translateX(-14px)}' + // v32 fix 2: the school tab's picture is the desk (a plain item picture, no clip). Same tab asymmetry as the crown, and the desk's ink sits only 0.29px left of its image centre at display scale, so it needs the same -14px as the crown to read centred.
    '.bl-tab.bl-tab-trade img{clip-path:none;transform:translateX(-14px)}' + // CHECKPOINT 4: the trade tab's picture is the hammer (a tight crop of Chris's photo, no clip). Same tab asymmetry as the crown/desk, and the hammer's ink is centred in its crop, so it needs the same -14px to read centred.
    '.bl-tab.bl-tab-soother img{clip-path:none;transform:translateX(-14px)}' + // v101: the soother tab's picture is the pacifier (a plain picture, no clip — same -14px centring as the desk/hammer)
    '.bl-tab.bl-tab-rooms img{clip-path:none;transform:translateX(-14px)}' + // v101: the cube tab's picture is the 3-D cube (a plain picture, no clip — same -14px centring)
    '.bl-tab.on{background:linear-gradient(180deg,#5a4128,#38271c 55%,#2e1d12);box-shadow:inset 0 1px 0 rgba(255,220,170,.35),inset 0 -4px 0 rgba(0,0,0,.4);filter:drop-shadow(0 3px 3px rgba(0,0,0,.45))}' +
    '.bvFly{position:absolute;z-index:9461;width:28px;height:auto;margin:-14px 0 0 -14px;pointer-events:none}' +
    // v1's food/water meters (index.html #bvMeters / .bm3-meter): the little
    // meters at the top of the screen, crown on top, food + water rows. They
    // flash on while the leaves/droplets fly to them, then fade (2.5s).
    '#bvMeters{--u:0.86px;position:absolute;z-index:6;top:calc(60px + env(safe-area-inset-top,0px));right:calc(84px + env(safe-area-inset-right,0px));display:flex;flex-direction:column;align-items:center;gap:4px;padding:4px 8px 6px;border-radius:12px;background:rgba(40,30,20,.62);pointer-events:none;opacity:0;transition:opacity .6s}' +
    '#bvMeters.on{opacity:1;transition:opacity .15s}' +
    '#bvMeters .crown{display:block;width:calc(34*var(--u));height:auto;clip-path:inset(0 33.2% 0 33%);margin-bottom:-2px}' +
    '.bm3-meter{width:calc(128*var(--u));height:calc(22*var(--u));display:flex;align-items:center;gap:calc(5*var(--u))}' +
    '.bm3-meter i{flex:none;width:calc(20*var(--u));height:calc(20*var(--u));background:center/contain no-repeat}' +
    '.bm3-meter .bar{flex:1;height:calc(10*var(--u));border-radius:calc(6*var(--u));background:rgba(0,0,0,.45);border:1px solid #f3cf82;overflow:hidden}' +
    '.bm3-meter .bar b{display:block;height:100%;width:0;transition:width .3s}' +
    '.bm3-meter em{flex:none;min-width:34px;text-align:right;font:800 calc(13*var(--u))/1 \'BM3 Sans\',\'DejaVu Sans\',sans-serif;color:#fff;font-style:normal;text-shadow:0 1px 2px #000}' +
    // CHECKPOINT 2: the item bubble (tap a placed item).
    '.bl-bubble{position:absolute;z-index:6;display:none;min-width:210px;max-width:min(290px,calc(100vw - 16px));max-height:calc(100dvh - 16px);overflow-y:auto;background:linear-gradient(#2b1c11,#1e130d);border:2px solid #82562f;border-radius:14px;padding:10px 12px;box-shadow:0 4px 18px #00000080;text-align:center}' +
    '.bl-bname{color:#f3e6c8;font-size:15px;font-weight:700;margin-bottom:8px}' +
    '.bl-bdesc{color:#e6d3ab;font-size:13px;line-height:1.45;margin:-4px 2px 10px}' + // v101: the item's one-line description under its name in the tap bubble
    '.bl-bq{color:#f3e6c8;font-size:14px;margin-bottom:10px}' +
    '.bl-brow{display:flex;gap:8px;justify-content:center}' +
    '.bl-brow button{border:0;border-radius:10px;padding:8px 12px;font-size:14px;font-weight:700;cursor:pointer}' +
    '.bl-bmove{background:linear-gradient(180deg,#7fb069,#4c8a3f);color:#fff}' +
    '.bl-berase{background:linear-gradient(180deg,#a93226,#7e241b);color:#fff}' +
    '.bl-berase img{height:16px;width:auto;vertical-align:-2px;margin-right:2px}' + // v33: the bulldozer picture next to "Destroy", same cut-out as the menu button
    '.bl-byes{background:linear-gradient(180deg,#7fb069,#4c8a3f);color:#fff}' +
    '.bl-bno{background:#5a5148;color:#e8dcc8}';
  document.head.appendChild(style);

  // ---- CHECKPOINT 2: the Build menu tabs ----
  // The menu holds the things to build, on tabs. The queen tab holds the four
  // queen items (leaf bed, egg basket, fridge, water cooler). Its icon is v1's
  // crown, assets/menu-ant/hat-crown-lowered.webp, copied unchanged (md5
  // 46a84515).
  // v101 (Chris, Dec 6 — THE BIG REDESIGN): the tabs are reorganized.
  // Crown (queen items) -> Soother (the babies-and-kids tab, pacifier icon;
  // ONE sideways-scrolling row — the park items first, then the desk —
  // exactly like the hammer tab, v104) -> Hammer (adult ants, the training
  // items, as now) -> Cube (the room category; its icon is a 3-D cube
  // picture, because a room is basically a cube) -> the Info button ("i"
  // in a circle, beside the bulldozer — NOT a tab: it shows a clue about
  // what to do next, mid-screen) -> Bulldozer (as now). The old park tab
  // (slide icon) and school tab (desk icon) MERGE into the soother tab.
  // v104 (Chris, Dec 7): the v101 Play/Study CATEGORIES are gone — the
  // word PLAY goes, and the Study section hid the desk below the fold in
  // the 30%-height menu (the v102 one-time auto-scroll did not solve it).
  // The hammer tab's side arrow (›) is the cue that more cards sit to
  // the right; the soother tab works the same way now.
  var CROWN_SRC = 'assets/menu-ant/hat-crown-lowered.webp';
  var SLIDE_SRC = 'assets/items/slide.png'; // CHECKPOINT 3: the park tab's picture was the slide (v101: the park tab merged into the soother tab)
  var DESK_SRC = 'assets/items/desk.png'; // CHECKPOINT 3, v32: the school tab's picture was the desk (v101: the school tab merged into the soother tab)
  var SOOTHER_SRC = 'assets/job-icons/256/job-pacifier.png?v=41'; // v101: the soother tab's picture is the pacifier (already in the base layer — the lay bubble icon, md5 2db59444)
  var CUBE_SRC = 'assets/items/cube-tab.png?v=101'; // v101: the cube tab's picture is a 3-D cube (created for v101 — a room is basically a cube)
  var HAMMER_SRC = 'assets/items/hammer-tab.png?v=44'; // CHECKPOINT 4: the trade school tab's picture is the HAMMER, cropped from Chris's photo (the blue "x3" cut out, background made transparent)
  var schoolUnlocked = false; // v32: opens when a kid completes the first slide pass (the school tab appears, with the desk on it) — v101: the Study category inside the soother tab appears instead
  var BULLDOZER_SRC = 'assets/items/bulldozer.png?v=32'; // v32 fix 4: the CARTOON bulldozer from the other game Chris likes better (side view, facing left, big front blade) — cut from his reference screenshot, button background removed, edges decontaminated. Replaces the v31 photo cut-out. Never the tractor emoji.
  var TABS = [
    { id: 'queen', icon: CROWN_SRC, items: ITEMS },
    { id: 'soother', icon: SOOTHER_SRC, items: PARK_ITEMS.concat(SCHOOL_ITEMS) }, // v104 (Chris, Dec 7): ONE sideways-scrolling row — park items first, then the desk — exactly like the hammer tab. No Play/Study headers: the word PLAY goes, and the Study section hid the desk below the fold (v102's one-time auto-scroll did not solve it). The hammer tab's side arrow (›) is the cue that more cards sit to the right.
    { id: 'trade', icon: HAMMER_SRC, items: TRADE_ITEMS },
    { id: 'rooms', icon: CUBE_SRC, items: ROOM_ITEMS }
  ];
  var activeTab = 'queen';
  function tabOf(id) { for (var i = 0; i < TABS.length; i++) if (TABS[i].id === id) return TABS[i]; return TABS[0]; }
  function tabItems(t) { // all buildable items on a tab (sections flattened)
    if (t.items) return t.items;
    var out = [];
    (t.sections || []).forEach(function (s) { out = out.concat(s.items); });
    return out;
  }
  function roomsTabVisible() { return storageUnlocked || isVisible('garden') || isBuilt('garden') || IDEA_ROOMS.some(function (id) { return revealedRooms[id]; }); } // v110: cube tab also opens for the Garden
  function tabForItem(id) { // which tab holds an item (for the v101 auto-open)
    for (var i = 0; i < TABS.length; i++) {
      var its = tabItems(TABS[i]);
      for (var j = 0; j < its.length; j++) if (its[j].id === id) return TABS[i].id;
    }
    return null;
  }
  // v101: the INFO button ("i" in a circle, beside the bulldozer). Tapping
  // it shows a clue about what the player should do next, in the middle of
  // the screen; tapping the clue box dismisses it and returns to the game.
  // The clue is context-aware — it follows the game's progression (bed ->
  // basket -> fridge -> cooler -> lay eggs -> playground -> school -> trade
  // school -> storage room -> chalkboard), so it always names the next step
  // the player has not done yet.
  function nextClue() {
    if (!isBuilt('leafbed')) return 'First, build the queen\'s bed — tap BUILD on the Leaf bed card.';
    if (!isBuilt('eggbasket')) return 'Now build the egg basket so the queen can lay her eggs.';
    if (!isBuilt('fridge')) return 'Build the fridge so the queen can eat and fill the food meter.';
    if (!isBuilt('watercooler')) return 'Build the water cooler so the queen can drink and fill the water meter.';
    if (ANTS.length === 0) return 'Tap the egg basket so the queen lays her eggs — tap the heart when it appears to tend them.';
    if (!isBuilt('slide') && !isBuilt('swingset') && !isBuilt('teetertotter') && !isBuilt('spinningcircle')) return 'Your babies need a playground — build a slide on the soother tab.';
    if (!isBuilt('desk')) return 'Let a baby ride the slide once to unlock the school desk.';
    var grown = ANTS.some(function (a) { return a.schooled; });
    if (!grown) return 'Send a kid to the desk until he grows up into an adult ant.';
    if (tradeWorkerCount('miner') === 0) return 'Train your grown ant at the globe to become a miner — he digs new hexagons to grow the colony.';
    if (tradeWorkerCount('scout') === 0) return 'Train a grown ant at the map easel to become a scout — he explores the surface and finds seeds.';
    if (storageUnlocked && !isBuilt('storageroom')) return 'You had an idea! Build a storage room on the cube tab to store seeds.'; // v106: the room comes from the 5-brain idea, not from the scout finding a seed
    if (!isBuilt('bonsai')) return 'Build the bonsai tree on the hammer tab to train a weeder — he farms food for the colony.';
    if (revealedRooms.garden && !isBuilt('garden')) return 'Build a Garden on the cube tab — up to four weeders can work its quadrants.';
    if (!isBuilt('easelchalk')) return 'Build the chalkboard on the hammer tab to train an accountant — he keeps the books.'; // v114: never name a future idea/prize
    if (!isBuilt('treadmill')) return 'Build the treadmill on the hammer tab to train a runner — he carries seed pieces home.';
    if (tradeWorkerCount('soldier') === 0) return 'Train a grown ant at the dumbbells to become a soldier — he patrols the mound and protects the colony.';
    return 'Your colony is growing — keep building, and watch the ants work. Tap any placed item to see what it does.';
  }
  var clueEl = null;
  function ensureClue() {
    if (clueEl) return clueEl;
    var game = document.querySelector('#game');
    clueEl = document.createElement('div');
    clueEl.className = 'bl-clue';
    clueEl.id = 'blClue';
    clueEl.addEventListener('click', function () { hideClue(); }); // tap the clue box (or anywhere on the overlay) dismisses it and returns to the game
    if (game) game.appendChild(clueEl);
    return clueEl;
  }
  function showClue() {
    var el = ensureClue();
    el.innerHTML = '<div class="bl-cluebox"><div class="bl-cluetitle">What do I do next?</div><div class="bl-cluetext">' + nextClue() + '</div><div class="bl-cluehint">Tap to close</div></div>';
    el.style.display = 'flex';
  }
  function hideClue() { if (clueEl) clueEl.style.display = 'none'; }

  // ---- CHECKPOINT 2: the food/water meters (v1 #bvMeters / .bm3-meter) ----
  // v1's little meters at the top of the screen (crown on top, food + water
  // rows). The leaves fly up to the right into the food meter and the
  // droplets into the water meter; each landing steps that meter up (v1
  // flyIcons / hud). They flash on while the icons fly, then fade (v1
  // flashMeters, HUD_FLASH_MS 2.5s). Only food + water here — the brain has
  // its own counter above the queen's head, and there is no money HUD.
  var metersEl = null, metT = 0;
  var HUD_FLASH_MS = 2500; // v1
  function setMeter(k, v, cap, label) {
    if (!metersEl) return;
    var rows = metersEl.querySelectorAll('.bm3-meter[data-m="' + k + '"]');
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], b = r.querySelector('b');
      if (b) b.style.width = (100 * v / cap).toFixed(1) + '%';
      var em = r.querySelector('em');
      if (em && em.textContent !== label) em.textContent = label;
    }
  }
  function hudMeters() {
    setMeter('food', MV.food, METERS.food.cap, String(Math.round(MV.food)));
    setMeter('water', MV.water, METERS.water.cap, String(Math.round(MV.water)));
  }
  function flashMeters() {
    if (!metersEl) return;
    metersEl.classList.add('on');
    clearTimeout(metT);
    metT = setTimeout(function () { metersEl.classList.remove('on'); }, HUD_FLASH_MS);
  }
  function createMeters() {
    var game = document.querySelector('#game');
    if (!game || metersEl) return;
    metersEl = document.createElement('div');
    metersEl.id = 'bvMeters';
    metersEl.setAttribute('aria-label', 'Queen meters');
    metersEl.innerHTML = '<img class="crown" alt="" draggable="false" src="' + CROWN_SRC + '">' +
      '<div class="bm3-meter" data-m="food"><i style="background-image:url(assets/icons/fi_leaf.webp)"></i><span class="bar"><b style="background:linear-gradient(90deg,#ffd27a,#e89a2c)"></b></span><em></em></div>' +
      '<div class="bm3-meter" data-m="water"><i style="background-image:url(assets/icons/icon_water_droplet.png)"></i><span class="bar"><b style="background:linear-gradient(90deg,#9fd6ff,#3f8fd8)"></b></span><em></em></div>';
    game.appendChild(metersEl);
    hudMeters();
  }
  createMeters();

  var tray = document.querySelector('#emptyTray');

  // ---- CHECKPOINT 2: the menu bulldozer arms erase mode (v28) ----
  // The menu bulldozer (top right) is NOT a no-op any more. Pressing it arms
  // erase mode: the bulldozer turns red (.bl-dozer.on) so he can tell it is
  // on. While it is on, tapping a placed item opens the SAME confirmation
  // the bubble's own bulldozer uses — "Are you sure you want to destroy it?"
  // — and only a Yes erases it (removeItem, the bubble erase's own path).
  // Pressing the bulldozer again, or tapping empty space, turns erase mode
  // off. When it is off, tapping a placed item behaves exactly as before
  // (the move/erase bubble). The bulldozer never erases anything by itself;
  // it only arms the mode. (v1's bulldozer is per-room MOVE — the room
  // panel's "Move room (bulldozer)" — there is no menu-level erase mode in
  // v1, so this reuses checkpoint 2's own bubble erase flow instead.)
  var eraseMode = false;

  function updateScrollHint() { // v52 fix 2: the sliver + › shows ONLY while the cards row can scroll further right (more cards off to the right). At the far right end, or when everything fits (4 or fewer cards), it hides. Hint only — pointer-events:none in CSS, so it can never block a BUILD button. v104: every tab is ONE card row now (the soother tab's Play/Study rows merged into a single row, like the hammer tab), so the hint shows while THAT row can scroll further right — it is the persistent cue that the desk sits to the right.
    if (!tray) return;
    var hint = tray.querySelector('.bl-scrollhint');
    if (!hint) return;
    var rows = tray.querySelectorAll('.bl-cards');
    var moreRight = false;
    for (var i = 0; i < rows.length; i++) {
      var cardsEl = rows[i];
      var canScroll = cardsEl.scrollWidth - cardsEl.clientWidth > 2;
      if (canScroll && (cardsEl.scrollWidth - cardsEl.clientWidth - cardsEl.scrollLeft) > 2) { moreRight = true; break; }
    }
    if (moreRight) hint.classList.add('on');
    else hint.classList.remove('on');
  }

  // v101: which items are visible in the build menu RIGHT NOW (for the
  // auto-open below). lastVisibleIds remembers the previous render's set.
  // v102: lastAutoShowId remembers which newly-appearing item the menu last
  // scrolled into view (exposed to the harness via menu101.autoShow).
  var lastVisibleIds = [];
  var lastAutoShowId = null;
  // v122 (Chris, Dec 12): bring a newly-appearing item's BUILD button into
  // view by scrolling ONLY the cards row sideways and the tray vertically —
  // never scrollIntoView. scrollIntoView scrolls every scrollable ancestor
  // INCLUDING the page, and on iPhone Safari that carried the whole scene
  // up when the build menu came up ("It pushes the screen up... just go on
  // top of the screen"). The menu is a pure overlay now: opening/closing it
  // cannot move the scene (fixed shell in index.html + this).
  function scrollBuildIntoView(el) {
    try {
      if (!el || !el.getBoundingClientRect) return;
      var row = null, node = el;
      while (node && node !== tray) {
        if (node.className && (' ' + node.className + ' ').indexOf(' bl-cards ') >= 0) { row = node; break; }
        node = node.parentNode;
      }
      var er = el.getBoundingClientRect();
      if (row && row.getBoundingClientRect && row.clientWidth) {
        var rr = row.getBoundingClientRect();
        row.scrollLeft = Math.max(0, (row.scrollLeft || 0) + (er.left - rr.left) - (row.clientWidth - er.width) / 2);
        er = el.getBoundingClientRect();
      }
      var scroller = null;
      try { scroller = document.getElementById('trayScroll'); } catch (e0) { scroller = null; }
      if (!scroller) scroller = tray.parentNode || tray;
      if (scroller && scroller.getBoundingClientRect) {
        var sr = scroller.getBoundingClientRect();
        if (er.top < sr.top + 44) scroller.scrollTop = Math.max(0, (scroller.scrollTop || 0) + (er.top - (sr.top + 44)));
        else if (er.bottom > sr.bottom) scroller.scrollTop = (scroller.scrollTop || 0) + (er.bottom - sr.bottom);
      }
    } catch (e) {}
  }
  var lastRenderedTab = null; // v103: the tab the menu last rendered — a tab switch resets the tray scroll (see renderMenu)
  function renderMenu() {
    if (!tray) return;
    if (menuRenderDeferred) return; // v164: never rebuild the tray under a live menu-card drag (see menuRenderDeferred)
    if (activeTab === 'soother' && !parkUnlocked) activeTab = 'queen'; // the soother tab cannot be active before the first hatch
    if (activeTab === 'trade' && !tradeUnlocked) activeTab = 'queen'; // CHECKPOINT 4: the trade tab cannot be active before the first kid grows up
    if (activeTab === 'rooms' && !roomsTabVisible()) activeTab = 'queen';
    // v101 (Chris, Dec 6): when a NEW item appears in the build menu (an
    // unlock), the tab holding it OPENS automatically so the player sees
    // it. The visible set is diffed against the previous render; the first
    // new item's tab wins. Not while the player is placing an item (the
    // manual precedents — first slide pass, first grow-up — guard the same
    // way), and the set is remembered either way so an item only ever
    // auto-opens once.
    var visNow = [];
    TABS.forEach(function (t) { tabItems(t).forEach(function (it) { if (isVisible(it.id)) visNow.push(it.id); }); });
    var fresh = visNow.filter(function (id) { return lastVisibleIds.indexOf(id) < 0; });
    // v102: the fresh item whose appearance auto-opened the tab — its
    // SECTION is scrolled into view below, so the player actually SEES it.
    // The soother tab stacks Play above Study, so a newly unlocked Study
    // section sits below the fold in the 30%-height menu and was invisible
    // until now (Chris Dec 6: the slide hit 00:00 and no desk appeared).
    var autoShowId = null;
    if (fresh.length && mode !== 'carrying') {
      var nt = tabForItem(fresh[0]);
      // v101: do NOT steal the tab while the Seed Money Bank card is on
      // screen — the bank offer (cp6, idea accepted, bank unbuilt) lives
      // in the HAMMER menu and showBankCard already opened that tab for
      // it; a later unlock (e.g. the scout's first seed opening the cube
      // tab) must not hide the bank card before the player sees it.
      var bankOffered = false;
      try { bankOffered = !!tray.querySelector('[data-cp6-build="bank"]'); } catch (e) { bankOffered = false; }
      if (nt && !(bankOffered && activeTab === 'trade')) { activeTab = nt; autoShowId = fresh[0]; }
    }
    lastVisibleIds = visNow;
    var html = '<div class="bl-head">' +
      '<div class="bl-tabs">' +
      TABS.map(function (t) {
        if (t.id === 'soother' && !parkUnlocked) return ''; // the soother tab is hidden until the first hatch (no "Locked" tab)
        if (t.id === 'trade' && !tradeUnlocked) return ''; // CHECKPOINT 4: the trade tab is hidden until the first kid grows up (no "Locked" tab)
        if (t.id === 'rooms' && !roomsTabVisible()) return ''; // cube tab hidden until storage idea or Garden offer
        return '<button type="button" class="bl-tab' + (t.id === 'soother' ? ' bl-tab-soother' : t.id === 'trade' ? ' bl-tab-trade' : t.id === 'rooms' ? ' bl-tab-rooms' : '') + (t.id === activeTab ? ' on' : '') + '" data-tab="' + t.id + '" aria-label="' + t.id + '"><img alt="" draggable="false" src="' + t.icon + '"></button>';
      }).join('') +
      '</div>' +
      '<button type="button" class="bl-info" id="blInfo" aria-label="What do I do next?">i</button>' + // v101: the info button ("i" in a circle) — shows the next-step clue; beside the bulldozer, as Chris asked
      '<button type="button" class="bl-dozer' + (eraseMode ? ' on' : '') + '" id="blDozer" aria-label="Bulldozer: remove a placed item"><img alt="" draggable="false" src="' + BULLDOZER_SRC + '"></button></div>';
    function cardHtml(it) {
      var price = nextPrice(it.id); // v112: $2/$3/$4/$5 capped ladder; rooms $10 flat
      var afford = canAfford(price); // green when he can build, red only when he cannot afford it
      var active = (mode !== 'idle' && carryId === it.id);
      // v115: every rendered card is available — not-yet-unlocked items are
      // filtered out by isVisible below and never render as "Locked".
      return '<div class="bl-card">' +
        '<div class="bl-thumb" style="background-image:url(' + it.src + ');' + (it.thumb || '') + '"></div>' +
        '<div class="bl-name">' + it.name + '</div>' +
        (price === 0 ? '' : '<div class="bl-price">$' + price + '</div>') +
        (active
          ? '<button type="button" class="bl-build bl-cancel" data-cancel="' + it.id + '">\u2715 Cancel</button>'
          : '<button type="button" class="bl-build' + (afford ? '' : ' bl-cant') + '" data-build="' + it.id + '">BUILD</button>') +
        '</div>';
    }
    // v104 (Chris, Dec 7): every tab is ONE sideways-scrolling card row — the soother tab's Play/Study sections are gone (the word PLAY goes, and the Study section hid the desk below the fold). Park items first, then the desk, in the same row; the side arrow (›) is the cue that more cards sit to the right, exactly like the hammer tab.
    var tab = tabOf(activeTab);
    html += '<div class="bl-cards-wrap"><div class="bl-cards">';
    tabItems(tab).forEach(function (it) {
      if (!isVisible(it.id)) return; // the bed gate: hidden items are not shown at all, never "Locked"
      html += cardHtml(it);
    });
    html += '</div><div class="bl-scrollhint" aria-hidden="true">\u203a</div></div>'; // v52 fix 2: the scroll hint lives OUTSIDE the scrolling row (in the wrap), so it never scrolls away and never takes a card's place
    tray.innerHTML = html;
    // v103 (Chris, Dec 6 — the BUILD buttons are blocked): the tray's
    // scroll position PERSISTS across tab switches (clamped to the new
    // content's max). The v102 auto-scroll leaves #trayScroll scrolled
    // down to show the Study section; switching back to the Crown tab
    // kept that scroll, and on Chris's phone the Crown content is taller
    // than the tray viewport (30%-of-a-Safari-reduced-viewport menu,
    // minus top padding and the safe-area bottom padding), so the cards
    // sat pushed up under the sticky .bl-head — and the BUILD buttons,
    // which sit at the TOP of each card, ended up hidden behind the
    // header. A tab switch resets the scroll to the top, so every tab
    // starts with its cards fully below the header. The v102 auto-scroll
    // below runs AFTER this reset, so it still positions the Study
    // section as intended. Same-tab re-renders do NOT reset (the player's
    // own scroll position is preserved). The scroll container is
    // #trayScroll (tray = #emptyTray inside it); the harness has no
    // #trayScroll, so it falls back to the tray itself.
    if (activeTab !== lastRenderedTab) {
      try {
        var scroller = null;
        try { scroller = document.getElementById('trayScroll'); } catch (e0) { scroller = null; }
        if (!scroller && tray.parentNode) scroller = tray.parentNode;
        if (!scroller) scroller = tray;
        scroller.scrollTop = 0;
      } catch (e) {}
    }
    lastRenderedTab = activeTab;
    updateScrollHint(); // v52 fix 2: show the hint only while more cards sit to the right (tab change / unlock re-renders, so it re-checks then too)
    var cardsEls = tray.querySelectorAll('.bl-cards');
    for (var ci = 0; ci < cardsEls.length; ci++) cardsEls[ci].addEventListener('scroll', updateScrollHint);
    if (autoShowId) { // v102: scroll the newly-appearing item into view — switching the tab alone does not show it when it sits off-screen. v104 (Chris, Dec 7): on the SOOTHER tab there is NO scroll any more — the desk sits in the same horizontal row as the park items, and the player finds it by scrolling right, guided by the side arrow (›); the v102 one-time vertical auto-scroll of the Study section is SUPERSEDED (it did not solve the problem). The tab still OPENS on the unlock (v101 point 11). On other tabs the new item's BUILD button is still scrolled into view (its row scrolls horizontally to it). v105 (Chris, Dec 8): the desk is the ONE exception on the soother tab — "the only reason I clicked on the arrow is because I knew it was there. A new player may not know." When the desk first appears (first slide pass unlocks it), the soother row scrolls horizontally so the desk card is shown on screen. Only the first time it appears — fresh-item diffing guarantees autoShowId is set once, so later tab opens do not re-scroll. Guarded: the harness fake DOM has no scrollIntoView, and a missing target is a no-op. lastAutoShowId is the harness handle (menu101.autoShow).
      lastAutoShowId = autoShowId;
      if (activeTab !== 'soother' || autoShowId === 'desk') {
        try {
          var showTarget = tray.querySelector('[data-build="' + autoShowId + '"]');
          if (showTarget) scrollBuildIntoView(showTarget);
        } catch (e) {}
      }
    }
    var dz = document.getElementById('blDozer');
    if (dz) dz.addEventListener('click', function (e) {
      e.stopPropagation();
      // v28: the menu bulldozer arms erase mode (it is no longer a no-op).
      // Red = armed: tapping a placed item asks "Are you sure you want to
      // destroy it?" first. Pressing it again turns erase mode off.
      eraseMode = !eraseMode;
      if (eraseMode) hideBubble();
      renderMenu();
    });
    var inf = document.getElementById('blInfo');
    if (inf) inf.addEventListener('click', function (e) { e.stopPropagation(); showClue(); });
    tray.querySelectorAll('[data-build]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        if (suppressBuildClick) { suppressBuildClick = false; return; } // v107: a drag that ended over the card must not also tap-build it
        var id = b.getAttribute('data-build');
        if (!canAfford(nextPrice(id))) return; // red button: not enough seed money, cannot build
        window.BASE_ITEMS.startSelect(id);
      });
    });
    // v107 (Chris, Dec 8 — Kristina's playtest): DRAG-TO-PLACE. A drag
    // starts on the card itself (the BUILD button's click still does the
    // tap flow). Vertical movement wins over the row's horizontal scroll
    // (the card's touch-action is pan-x); a horizontal swipe scrolls the
    // row instead and the drag candidate is abandoned (pointercancel).
    tray.querySelectorAll('.bl-card').forEach(function (card) {
      var b = card.querySelector('[data-build]');
      if (!b) return; // the carried item's card shows Cancel, not BUILD — it cannot start a drag
      card.addEventListener('pointerdown', function (e) {
        suppressBuildClick = false; // a stale swallow from an earlier drag must not eat a real tap (the click it guarded already fired before this pointerdown)
        if (menuDrag) return; // a drag is already in progress
        if (mode !== 'idle') return; // already carrying — a drag cannot start
        var id = b.getAttribute('data-build');
        if (!id || !canAfford(nextPrice(id))) return; // red button: same gate as the click
        menuDrag = { id: id, pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, dragging: false, roomView: null };
      });
      card.addEventListener('pointermove', function (e) {
        if (!menuDrag || menuDrag.pointerId !== e.pointerId) return;
        if (menuDrag.dragging) { positionGhostFor(menuDrag.id, e); return; } // capture failed (or the test drives the card): the ghost still follows
        var dx = e.clientX - menuDrag.startX, dy = e.clientY - menuDrag.startY;
        if (Math.abs(dy) < 10 || Math.abs(dy) < Math.abs(dx)) return; // not a vertical drag yet (a horizontal swipe scrolls the row)
        menuDrag.dragging = true;
        menuRenderDeferred = true; // v164: keep THIS card alive under the finger — startSelect's renderMenu() would destroy it and iOS would drop the touch, losing the release
        try { if (cv) cv.setPointerCapture(e.pointerId); } catch (err) {} // belt and braces: the canvas also takes the drag over where capture works; the window fallback below catches the release either way
        startSelect(menuDrag.id); // enters carrying mode, ghost at the entrance
        if (mode !== 'carrying') { menuRenderDeferred = false; menuDrag = null; renderMenu(); return; } // startSelect refused (gate) — no drag to protect
        if (isRoomItem(menuDrag.id)) zoomOutForRoom(); // rooms show the available hexagons
        positionGhostFor(menuDrag.id, e);
      });
      card.addEventListener('pointerup', function (e) { endMenuDrag(e, false); });
      card.addEventListener('pointercancel', function (e) { endMenuDrag(e, true); });
    });
    tray.querySelectorAll('[data-cancel]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        window.BASE_ITEMS.cancel();
      });
    });
    tray.querySelectorAll('[data-tab]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        activeTab = b.getAttribute('data-tab');
        renderMenu();
      });
    });
  }

  // v97 (Chris, Dec 6): the BUILD button colour is computed at renderMenu
  // time — nothing re-rendered the menu when the balance changed, so a
  // $10 item stayed red after the player earned 16 coins (the buttons
  // only went green on a tab switch, a build, or an unlock). This
  // refreshes ONLY the affordability class on the existing buttons (no
  // rebuild, no lost taps) and is called whenever the balance changes
  // (brain tap, scout seed, bank collect). The click handler already
  // re-checks canAfford at tap time, so this is display-only.
  function refreshMenuAfford() {
    if (!tray) return;
    tray.querySelectorAll('[data-build]').forEach(function (b) {
      var id = b.getAttribute('data-build');
      if (canAfford(nextPrice(id))) b.classList.remove('bl-cant'); else b.classList.add('bl-cant');
    });
  }
  window.BASE_MENU_REFRESH = refreshMenuAfford; // v97: cp6's bank collect calls this (cp6.js cannot see the local refreshMenuAfford)

  // ---- CHECKPOINT 2: the item bubble ----
  // Tap a placed item: a bubble with arrows to MOVE it inside the hexagon and a
  // bulldozer to ERASE it. The bulldozer asks "are you sure?" first.
  var bubbleEl = null, bubbleUid = null, bubbleMode = 'actions', bubbleRAF = null;
  function ensureBubble() {
    if (bubbleEl) return bubbleEl;
    var game = document.querySelector('#game');
    bubbleEl = document.createElement('div');
    bubbleEl.className = 'bl-bubble';
    bubbleEl.id = 'blBubble';
    if (game) game.appendChild(bubbleEl);
    return bubbleEl;
  }
  // v148 (Chris, Dec 19): tapping any placed item or room explains what
  // it does, in plain words with the real numbers, beside Move/Destroy.
  // Room slots get their room context (a Gym treadmill trains a Soldier,
  // not a Runner). v152: playground/school/nursery pay no money.
  // No future-idea spoilers: texts never name a room not yet revealed.
  function descFor(p) {
    if (!p) return '';
    var it = itemById(p.id), base = it && it.desc ? it.desc : '';
    if (p.roomSlot) {
      var room = placedByUid(p.roomUid), rid = room ? room.id : '';
      if (rid === 'gym') return 'Gym station. Adult ants train here to become Soldiers, who patrol upstairs around the mound.';
      if (rid === 'playground') return base;
      if (rid === 'school') return base + ' A teacher in the room cuts study time in half.';
      if (rid === 'nursery') return base;
    }
    return base;
  }
  function renderBubble() {
    var el = ensureBubble();
    if (!bubbleUid) return;
    var bp = null;
    for (var i = 0; i < placed.length; i++) if (placed[i].uid === bubbleUid) { bp = placed[i]; break; }
    if (!bp) { hideBubble(); return; }
    var it = itemById(bp.id);
    var name = it ? it.name : 'Item';
    // v101 (Chris, Dec 6): the bubble also explains what the item DOES —
    // the one-line desc from the item table (globe = trains miner, map =
    // trains scout, dumbbell = trains soldier, and one for every other
    // item). The queen (brain) menu is NOT touched by this — it stays
    // description-free, word + number only (his Dec 6, 08:39 rule).
    var desc = descFor(bp); // v148: plain explanation, with room-slot context
    if (bubbleMode === 'confirm') {
      el.innerHTML = '<div class="bl-bq">Are you sure you want to destroy it?' + (bp.roomSlot ? '' : ' You get $' + (isRoomItem(bp.id) ? 2 : 1) + '.') + '</div>' + // v160 salvage
        '<div class="bl-brow"><button type="button" class="bl-byes" data-act="yes">Yes</button>' +
        '<button type="button" class="bl-bno" data-act="no">No</button></div>';
    } else {
      el.innerHTML = '<div class="bl-bname">' + name + '</div>' +
        (desc ? '<div class="bl-bdesc">' + desc + '</div>' : '') +
        '<div class="bl-brow"><button type="button" class="bl-bmove" data-act="move">\u2194\uFE0F Move</button>' +
        '<button type="button" class="bl-berase" data-act="erase"><img alt="" draggable="false" src="' + BULLDOZER_SRC + '"> Destroy</button></div>';
    }
    el.querySelectorAll('[data-act]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var act = b.getAttribute('data-act');
        if (act === 'move') startMove(bubbleUid);
        else if (act === 'erase') { bubbleMode = 'confirm'; renderBubble(); }
        else if (act === 'yes') { var uid = bubbleUid; hideBubble(); removeItem(uid); }
        else if (act === 'no') { bubbleMode = 'actions'; renderBubble(); }
      });
    });
  }
  function positionBubble() {
    var el = bubbleEl;
    if (!el || !bubbleUid) return;
    var p = null;
    for (var i = 0; i < placed.length; i++) if (placed[i].uid === bubbleUid) { p = placed[i]; break; }
    if (!p) { hideBubble(); return; }
    var im = IMGS[p.id];
    var h = (im && im.naturalWidth) ? p.w * im.naturalHeight / im.naturalWidth : p.w * 0.8;
    // Screen position of the item's top centre (same transform as positionTarget).
    var c = worldToCanvas(p.cx, p.floorY - h);
    var panY = (typeof pan !== 'undefined' ? pan : 0);
    var sx = view.x + c.x * view.s, sy = view.y + (c.y - panY) * view.s;
    var game = document.querySelector('#game');
    var gw = game ? game.clientWidth : window.innerWidth;
    var gh = game ? game.clientHeight : window.innerHeight;
    var bw = el.offsetWidth || 200, bh = el.offsetHeight || 90;
    var left = sx - bw / 2, top = sy - bh - 10;
    if (top < 8) { // near the top: put the bubble below the item instead
      var cb = worldToCanvas(p.cx, p.floorY);
      top = view.y + (cb.y - panY) * view.s + 10;
    }
    // v202 (Chris, Dec 26): explanation box was half-hidden at the bottom
    // (Kitchen, Clinic photos). Clamp fully on screen, every room/item:
    // never below the viewport, never above it, whatever the camera does.
    left = Math.max(8, Math.min(left, gw - bw - 8));
    top = Math.max(8, Math.min(top, gh - bh - 8));
    el.style.left = left + 'px';
    el.style.top = top + 'px';
  }
  function showBubble(uid) {
    bubbleUid = uid; bubbleMode = 'actions';
    var el = ensureBubble();
    renderBubble();
    el.style.display = 'block';
    positionBubble();
    if (!bubbleRAF) {
      var loop = function () {
        if (!bubbleEl || bubbleEl.style.display === 'none') { bubbleRAF = null; return; }
        positionBubble();
        bubbleRAF = requestAnimationFrame(loop);
      };
      bubbleRAF = requestAnimationFrame(loop);
    }
  }
  // v28: erase mode — open the bubble straight on the confirmation the
  // bubble's own bulldozer uses. Yes erases it (removeItem, the bubble
  // erase's own path); No goes back to the move/erase actions.
  function showBubbleConfirm(uid) {
    showBubble(uid);
    bubbleMode = 'confirm';
    renderBubble();
  }
  function hideBubble() {
    bubbleUid = null; bubbleMode = 'actions';
    if (bubbleRAF) { cancelAnimationFrame(bubbleRAF); bubbleRAF = null; }
    if (bubbleEl) bubbleEl.style.display = 'none';
  }

  // CHECKPOINT 2 TIMERS: the brain / eat / drink / tend / spoil bubbles are
  // canvas bubbles (v1 hitBubble: nearest bubble within r*1.35 wins). They are
  // checked before the placed-item bubble, so a tap on the brain bubble above
  // her head does not open the bed's move/erase bubble.
  function hitTimerBubble(w) {
    var list = [];
    var bb = brainBubble();
    if (bb) list.push(bb);
    var rbs = roomTimerBubbles(); // v126: every ready fridge/cooler
    for (var ri = 0; ri < rbs.length; ri++) list.push(rbs[ri]);
    var tb = basketBubbles();
    for (var i = 0; i < tb.length; i++) list.push(tb[i]);
    var wb = weedBubbles();
    for (var wi = 0; wi < wb.length; wi++) list.push(wb[wi]);
    var best = null, bd = 1e18;
    for (var j = 0; j < list.length; j++) {
      var b = list[j], d = Math.hypot(w.x - b.x, w.y - b.y);
      if (d <= b.r * 1.35 && d < bd) { bd = d; best = b; }
    }
    return best;
  }

  // CHECKPOINT 2: tap BUILD and the ghost is carried straight into the one
  // entrance hexagon; drag to move the ghost, tap to set it down.
  // v164 (Kristina, Dec 20): releasing the finger after dragging the ghost
  // now PLACES it at the release spot (green ghost) — before, a drag release
  // did nothing and only a tap placed, so the position choice was never
  // acknowledged. A red-ghost release keeps the item carried (same as a red
  // tap) so the player can keep positioning; nothing is charged either way
  // until it places. Tap-to-place is unchanged.
  // In idle, a tap on a placed item opens its bubble; a tap anywhere else closes it.
  var cv = document.querySelector('#scene');
  var pd = null; // {id, x, y, moved} in eventCanvas coords
  function toWorld(e) {
    var c = eventCanvas(e);
    return canvasToWorld(c.x, c.y + (typeof pan !== 'undefined' ? pan : 0));
  }
  if (cv) {
    cv.addEventListener('pointerdown', function (e) {
      if (typeof state !== 'undefined' && state !== 'underground' && state !== 'menu') return;
      var p = eventCanvas(e);
      pd = { id: e.pointerId, x: p.x, y: p.y, moved: false };
      if (mode === 'carrying') {
        positionGhostFor(carryId, e); // v110: rooms snap to an available hexagon in tap-to-place too
        try { cv.setPointerCapture(e.pointerId); } catch (err) {}
      }
    });
    cv.addEventListener('pointermove', function (e) {
      if (menuDrag && menuDrag.dragging && e.pointerId === menuDrag.pointerId) { positionGhostFor(menuDrag.id, e); return; } // v107: a menu-card drag — the ghost follows the finger (the canvas never saw the pointerdown; the drag started on the card)
      if (!pd || pd.id !== e.pointerId) return;
      var p = eventCanvas(e);
      if (Math.hypot(p.x - pd.x, p.y - pd.y) > 8) pd.moved = true;
      if (mode === 'carrying' && pd.moved) positionGhostFor(carryId, e);
    });
    var endPlacePtr = function (e) {
      if (menuDrag && menuDrag.dragging && e.pointerId === menuDrag.pointerId) { endMenuDrag(e, e.type === 'pointercancel'); return; } // v107: a menu-card drag ends here (the pointer was captured to the canvas at drag start) — drop or cancel, same as the card's own release
      if (!pd || pd.id !== e.pointerId) return;
      var wasTap = !pd.moved; pd = null;
      if (e.type === 'pointercancel') return;
      if (typeof state !== 'undefined' && state !== 'underground' && state !== 'menu') return;
      if (mode === 'carrying') {
        positionGhostFor(carryId, e); // v164: the release point itself is the chosen position (tap or drag release alike)
        if (ghostOK()) {
          var id = carryId, g = ghost;
          var moved = moveFrom; // the copy being moved (null for a fresh build) — it keeps its uid and cost
          moveFrom = null; // placed now; cancelling must not restore it
          window.BASE_ITEMS.place(id, g.cx, g.floorY, moved);
          cancelPlacing();
        }
        // Red ghost: nothing placed, the item stays carried.
        return;
      }
      if (!wasTap) return; // idle drag = camera pan; its release must not open/close bubbles
      if (mode === 'idle') {
        // v56: no giant menu any more — the queen's tap goes straight to the
        // brain menu, so there is nothing to close here (NP5 worldTap is gone).
        var w = toWorld(e);
        var _la = hitLevelArrow205(w); if (_la) { pressLevelArrow205(_la); return; } // v205 press green arrow: jump + level
        var tb = hitTimerBubble(w);
        if (tb) {
          snd('pop'); // v173: popping a bubble the player presses
          if (tb.kind === 'brain') tapBrainBubble(tb);
          else if (tb.kind === 'eat' || tb.kind === 'drink' || tb.kind === 'eatdrink') tapRoomTimerBubble(tb); // v148: kitchen bubble tap was unhandled — tapping it did nothing
          else if (tb.kind === 'tend' || tb.kind === 'spoil' || tb.kind === 'lay') tapBasketBubble(tb);
          else if (tb.kind === 'weedplot' || tb.kind === 'gardenquad') tapWeedBubble(tb);
          return;
        }
        // v55 redesign (Chris, Nov 21): the queen is the ONLY ant with a
        // menu. Tapping a worker ant opens nothing — she is tapped through
        // #queenTarget, not the canvas (the button sits over her).
        var hit = placedItemAt(w.x, w.y);
        if (hit) {
          // v28: erase mode armed — the tap asks "Are you sure you want to
          // destroy it?" (the bubble's own confirmation) instead of opening
          // the move/erase bubble; nothing is erased without a Yes.
          if (eraseMode) showBubbleConfirm(hit.uid);
          else showBubble(hit.uid);
        } else {
          // v28: tapping empty space turns erase mode off again.
          if (eraseMode) { eraseMode = false; renderMenu(); }
          hideBubble();
        }
      }
    };
    cv.addEventListener('pointerup', endPlacePtr);
    cv.addEventListener('pointercancel', endPlacePtr);
  }
  // v164 (Kristina, Dec 20): window-level fallback for a menu-card drag.
  // The release must be acknowledged wherever the finger lifts — if iOS
  // drops the pointer capture (or the event targets the menu/another
  // element), the canvas/card handlers never see it and the drop was lost.
  // Events that DO reach the card/canvas end the drag there first
  // (menuDrag is nulled), so these no-op — never a double place.
  try {
    if (typeof window !== 'undefined' && window.addEventListener) {
      window.addEventListener('pointermove', function (e) {
        if (menuDrag && menuDrag.dragging && e.pointerId === menuDrag.pointerId) positionGhostFor(menuDrag.id, e);
      });
      window.addEventListener('pointerup', function (e) {
        if (menuDrag && menuDrag.dragging && e.pointerId === menuDrag.pointerId) endMenuDrag(e, false);
      });
      window.addEventListener('pointercancel', function (e) {
        if (menuDrag && menuDrag.dragging && e.pointerId === menuDrag.pointerId) endMenuDrag(e, true);
      });
    }
  } catch (err) {}

  // ---- v56: the BRAIN MENU, QUEEN-ONLY (ported from NP5, old-game-NP5-code) ----
  // Fix 2 — the brain menu, QUEEN-ONLY colony overview (Chris, Nov 21):
  // "I'm not doing an individual ant world anymore." The queen guides
  // everything, so SHE is the only ant with a menu. v56 (Chris, Nov 21):
  // "I get why you put the big ant menu, but that's actually not what I
  // was requesting" — the GIANT ANT MENU (#menuAnt, head/body/bottom zones,
  // glow sweep, brain icon in a bubble) is DELETED. Tapping the queen
  // (#queenTarget) goes STRAIGHT to the full-screen brain menu (.bm3).
  // The hammer button inside the brain menu still opens the build sheet
  // (BuildShortcut.go); the build menu itself still opens the usual way
  // (arrival auto-open, programmatic queenTarget click). Tapping a worker
  // ant opens NOTHING. No #bvBrainBtn, no flashing HUDs, no header on the
  // build menu.
  //
  // The six S.W.A.R.M.S. cards stay EXACTLY as they were (Chris: "the cards
  // are supposed to stay the same. It's supposed to spell the word swarms.
  // It's an acronym."): Soldier, Worker, Attack, Rally, Minor, Scout, same
  // icons, same coloured bottom strips, same two-rows-of-three layout.
  // (v62, Chris Nov 22: "Instead of strength, it will be called soldier",
  // "Instead of mine, it will be called minor", "Scout will remain scout",
  // "Work will be worker" — the initials still spell S.W.A.R.M.S., so the
  // acronym survives.) v96 (Chris, Dec 6): the DESCRIPTION lines under the
  // job words are GONE ("I don't want any of those descriptions") — the
  // cards show ONLY the job word and the number, no "Carries +5 items" /
  // "Builds faster" / "Wins in fewer hits" / "Digs faster" / "Finds more
  // items" underneath. What changed is the NUMBER
  // on each card: it is the count of ants on that task RIGHT NOW, live —
  // cards are NOT spendable, there are NO skill points any more (the old
  // "You have N skill points to add" line is gone: it has no source in this
  // design). colonyCounts() maps jobs to cards (see below).
  //
  // Inside the brain menu (Chris: "a pretty cool way to look at what's
  // inside the queen's brain"): the roster — the old top-left list of every
  // ant and what it is doing — opens from the "…" button as a "Colony"
  // panel; the ideas open from the Idea button as an "Ideas" panel. The
  // Idea button shows the count (0 in cp5 — the idea mini-game is
  // checkpoint 6 territory; tapping it shows the ideas list, it does not
  // start a mini-game). MINOR CHANGE (Chris, Nov 21): the food and water
  // meters are added to the brain menu (top row, flanking the seed-money
  // pill) — they were never there before.
  //
  // THE PICTURE (v59 — Chris sent the ORIGINAL queen brain-menu
  // screenshot, Grok's build): Albert FRONT-FACING AND LARGE in the
  // 390x334 frame — big round head facing the camera, big eyes, smile,
  // body + legs below, feet on the forest floor — with the gold crown
  // with red jewels sitting high on top of his head between the
  // antennae. Built from bm_portraitAlbert.webp (same ant, same forest
  // + wooden sign): Albert cut out and scaled 2.0x, crown-only crop of
  // hat-crown-lowered.webp at ~50% of head width. NOT the queen's idle
  // front-strip frame (v56/v57 used that — wrong) and NOT the small
  // Albert + crown (v59 v1 — too small). Backups in /tmp:
  // queen-portrait-idle-v57-backup.webp, queen-albert-small-crown-v1-backup.webp.
  //
  // ASSET GAPS (none of these exist in the workspace or on the live site):
  //  * queen-brain-portrait-v3b.webp — MISSING (see above; the composite
  //    replaces it). menuAnt.webp — NO LONGER NEEDED (giant menu deleted).
  //  * hammerIcon.svg, bm3-sans.woff, bm3-banner.woff — MISSING. The hammer
  //    button uses the game's own hammer art (assets/items/hammer-tab.png);
  //    the @font-face rules are ported verbatim and fall back to DejaVu
  //    Sans / Georgia, as the canvas text already does.
  //  * The queen's crown layers (wings-tips-behind, base-underhat-headtop)
  //    are missing too (only hat-crown-lowered.webp exists); the queen
  //    portrait already wears her crown, so no crown overlay is drawn.
  var bmRefreshT = 0; // v55: last time the open brain menu refreshed (stepFrame throttle)
  // v202 (Chris, Dec 26): every ant gets a new original name, never ANT 7, ANT 8.
  var ANT_NAMES = [
    'ALBERT','ALLEN','ANDY','ANNA','AMOS','AVA','AARON','ABBY','ABEL','ABIGAIL','ADAM','ADELE',
    'ADRIAN','AGNES','AIDEN','AILEEN','ALAN','ALANA','ALDO','ALEC','ALEX','ALFRED','ALICE','ALICIA',
    'ALINA','ALISON','ALLAN','ALMA','ALONSO','ALVIN','ALYSSA','AMANDA','AMBER','AMELIA','AMY','ANA',
    'ANDREA','ANDRE','ANDRES','ANDREW','ANGELA','ANGELICA','ANGIE','ANGUS','ANITA','ANNE','ANNETTE','ANNIE',
    'ANTHONY','ANTOINE','ANTON','ANTONIA','ANTONIO','ANTONY','ANYA','APRIL','ARCHIE','ARIANA','ARIEL','ARLENE',
    'ARMAND','ARMANDO','ARNOLD','ARON','ARTHUR','ARTURO','ASHLEY','AUBREY','AUDREY','AUGUST','AURELIA','AURORA',
    'AUSTIN','AVERY','AXEL','AYLA','AZALEA','BAILEY','BARBARA','BARNEY','BARRY','BART','BASIL','BEATRICE',
    'BEAU','BECKY','BELINDA','BELLA','BEN','BENJAMIN','BENNETT','BENNY','BERNARD','BERNICE','BERT','BERTHA',
    'BERYL','BESSIE','BETH','BETSY','BETTE','BETTINA','BETTY','BEULAH','BEVERLY','BILL','BILLIE','BILLY',
    'BLAIR','BLAKE','BLANCA','BLANCHE','BOB','BOBBIE','BOBBY','BONITA','BONNIE','BORIS','BOYD','BRAD',
    'BRADFORD','BRADLEY','BRADY','BRANDI','BRANDON','BRANDY','BRENDA','BRENDAN','BRENT','BRET','BRETT','BRIAN',
    'BRIANA','BRIANNA','BRIDGET','BRIDGETTE','BRITTANY','BROCK','BROOKE','BROOKS','BRUCE','BRUNO','BRYAN','BRYANT',
    'BRYCE','BUCK','BUD','BUDDY','BUFORD','BURL','BUSTER','BYRON','CALEB','CALVIN','CAMERON','CAMILA',
    'CAMILLE','CANDACE','CANDICE','CANDY','CARA','CARL','CARLA','CARLETON','CARLENE','CARLEY','CARLIE','CARLOS',
    'CARLOTTA','CARLTON','CARLY','CARMEL','CARMELA','CARMELLA','CARMEN','CARNATION','CAROL','CAROLE','CAROLINA','CAROLINE',
    'CAROLYN','CARRIE','CARROLL','CARSON','CARTER','CARY','CARYN','CASEY','CASIE','CASIMIR','CASSANDRA','CASSIE',
    'CATHARINE','CATHERINE','CATHLEEN','CATHY','CATINA','CATRINA','CECIL','CECILE','CECILIA','CECILY','CEDRIC','CELESTE',
    'CELIA','CELINA','CELINE','CHAD','CHADWICK','CHANA','CHANCE','CHANDA','CHANDLER','CHANDRA','CHANEL','CHANTAL',
    'CHANTEL','CHARITY','CHARLA','CHARLEEN','CHARLENE','CHARLES','CHARLEY','CHARLIE','CHARLOTTE','CHARMAINE','CHASITY','CHELSEA',
    'CHELSEY','CHER','CHEREE','CHERI','CHERIE','CHERISH','CHERLY','CHERRY','CHERYL','CHERYLE','CHESTER','CHET',
    'CHEYENNE','CHIARA','CHINA','CHING','CHIP','CHLOE','CHRIS','CHRISSY','CHRISTA','CHRISTAL','CHRISTEL','CHRISTEN',
    'CHRISTI','CHRISTIAN','CHRISTIE','CHRISTINA','CHRISTINE','CHRISTY','CHRYSTAL','CHUCK','CHUNG','CINDI','CINDY','CIRA',
    'CIRILO','CLAIR','CLAIRE','CLARA','CLARE','CLARENCE','CLARETTA','CLARIBEL','CLARICE','CLARINDA','CLARISSA','CLARITA',
    'CLARK','CLAUDE','CLAUDETTE','CLAUDIA','CLAUDIO','CLAY','CLAYTON','CLEA','CLELIA','CLEM','CLEMENCIA','CLEMENT',
    'CLEMENTE','CLEMENTINA','CLEMENTINE','CLEO','CLEOPATRA','CLEOTILDE','CLEVE','CLEVELAND','CLIFF','CLIFFORD','CLIFTON','CLINT',
    'CLINTON','CLOTILDE','CLYDE','COBY','CODI','CODY','COLE','COLEEN','COLEMAN','COLETTA','COLETTE','COLIN',
    'COLLEEN','COLLETTE','COLLIN','COLM','COLTON','COMFORT','CONCEPCION','CONCETTA','CONCHA','CONCHITA','CONNIE','CONRAD',
    'CONRADO','CONSTANCE','CONSUELO','CONTESSA','CONWAY','CORA','CORAL','CORALEE','CORALIE','CORAZON','CORDELL','CORDIE',
    'CORDULA','COREY','CORINA','CORINNE','CORNELIA','CORNELIUS','CORNELIO','CORNELL','CORNEY','CORNIE','CORONA','CORRIE',
    'CORRINA','CORRINE','CORRY','CORT','CORTNEY','CORY','CORYN','COSME','COSMO','COTY','COURTNEY','COY',
    'COYLE','CRAIG','CRAWFORD','CREOLA','CRESCENCIO','CRIS','CRISANTA','CRISPIN','CRISSY','CRISTA','CRISTAL','CRISTEN',
    'CRISTI','CRISTIAN','CRISTIE','CRISTIN','CRISTINA','CRISTOBAL','CRISTOPHER','CRISTY','CRISTYN','CRUZ','CRYSTAL','CRYSTALYN',
    'CRYSTEN','CRYSTIN','CRYSTINA','CRYSTLE','CUBA','CUBIE','CULVER','CURT','CURTIS','CUSTODIA','CUTHBERT','CY',
    'CYNDI','CYNDY','CYNTHIA','CYRIL','CYRILL','CYRUS'
  ];
  var QUEEN_ANT = { id: 'queen', queen: true, name: 'QUEEN', portrait: 'assets/brain-v3/queen-brain-portrait-v118.webp?v=118', lvl: 1, ideas: 0 };
  Object.defineProperty(QUEEN_ANT, 'ideas', { get: function () { return ideasWonCount155(); }, set: function () {}, enumerable: true, configurable: true }); // v155: counter was dead (always 0) — derive from actual wins // v118 (Chris, Dec 12): crown exactly halfway between the original floating position (+0 image px) and v116's 1/8-inch lowering (+17 image px), so +8.5 image px — exact baked crown pixels composited by code, vacated area filled from bm_portraitAlbert (aligned background plate)
  var brainById = {}; // ant id -> roster record (name + portrait only now)
  var brainNameN = 0;
  function antNameFor(ni) {
    // Pool first; beyond it, build an original name from syllables.
    // Never a number, never a name already in the colony.
    var used = {};
    for (var k in brainById) if (brainById[k] && brainById[k].name) used[brainById[k].name] = true;
    if (ANT_NAMES[ni] && !used[ANT_NAMES[ni]]) return ANT_NAMES[ni];
    var A = ['AN','ANT','AND','ANN','AL','AM','AR','AS','AT','AV','AZ','BR','CA','CE','CH','CL','CO','CR','DA','DE','DO','EL','EM','EN','ER','ES','ET','EV','FA','FE','FI','FL','FR','GA','GE','GI','GL','GR','HA','HE','HI','HO','HU','IL','IN','IR','IS','IV','JA','JE','JI','JO','JU','KA','KE','KI','KO','KR','LA','LE','LI','LO','LU','MA','ME','MI','MO','MU','NA','NE','NI','NO','NU','OL','OM','ON','OR','OS','OT','PA','PE','PI','PO','PR','QU','RA','RE','RI','RO','RU','SA','SE','SI','SO','ST','SU','TA','TE','TH','TI','TO','TR','TU','UL','UM','UN','UR','VA','VE','VI','VO','WA','WE','WI','WO','XA','XE','XI','XO','YA','YE','YI','YO','ZA','ZE','ZI','ZO'];
    var B = ['A','E','I','O','U','IA','EA','IO','AU','EI'];
    var C = ['N','M','L','R','S','T','ND','NT','NN','LL','RR','SS','TH','CK','RD','LD','NDA','NNA','LLA','RRA','SSA','TTA','NNE','LLE','RRE','SSE','TTE','NNI','LLI','RRI','SSI','TTI','NNO','LLO','RRO','SSO','TTO','NNY','LLY','RRY','SSY','TTY','BEL','CEL','DEL','FEL','GEL','HEL','JEL','KEL','LEL','MEL','NEL','PEL','REL','SEL','TEL','VEL','WEL','XEL','YEL','ZEL','BELL','CELL','DELL','FELL','GELL','HELL','JELL','KELL','LELL','MELL','NELL','PELL','RELL','SELL','TELL','VELL','WELL','XELL','YELL','ZELL','BELLA','CELLA','DELLA','FELLA','GELLA','HELLA','JELLA','KELLA','LELLA','MELLA','NELLA','PELLA','RELLA','SELLA','TELLA','VELLA','WELLA','XELLA','YELLA','ZELLA'];
    for (var t = 0; t < 100000; t++) {
      var n = ni + t;
      var cand = A[n % A.length] + B[Math.floor(n / A.length) % B.length] + C[Math.floor(n / (A.length * B.length)) % C.length];
      if (cand.length >= 3 && cand.length <= 10 && !used[cand]) return cand;
    }
    return 'ANTONIA';
  }
  function migrateAntNames202() {
    // v202: saved ANT 7 / ANT 8 ... become real names on load, in order.
    var recs = [];
    for (var k in brainById) {
      var r = brainById[k];
      if (r && /^ANT \d+$/.test(r.name || '')) recs.push(r);
    }
    recs.sort(function (x, y) { return parseInt(x.name.slice(4), 10) - parseInt(y.name.slice(4), 10); });
    recs.forEach(function (r) {
      var ni = parseInt(r.name.slice(4), 10) - 1;
      r.name = antNameFor(ni);
    });
  }
  function brainFor(a) {
    if (!a) return null;
    if (a.queen) return QUEEN_ANT;
    var rec = brainById[a.id];
    if (!rec) {
      var ni = brainNameN++;
      rec = { id: a.id, name: antNameFor(ni), portrait: 'assets/brain-v3/' + (ni % 2 ? 'bm_portraitAllen.webp' : 'bm_portraitAlbert.webp') };
      brainById[a.id] = rec;
    }
    return rec;
  }
  // ---- v55: job counts for the S.W.A.R.M.S. cards (one ant, one card).
  // Live from ANTS, refreshed while the menu is open.
  //   Minor    = ants with job 'miner' (training at the globe/microscope, or mining)
  //   Scout    = ants with job 'scout' (training at an easel, or scouting)
  //   Soldier  = ants with job 'soldier' (training in the gym, or patrolling)
  //   Weaver   = grown, schooled ants with NO trade job yet AND actually
  //              free — not in trade training (a.train) and not sitting at
  //              a school desk (a.schoolDesk). v60 (Chris, Nov 21): the
  //              three grown ants in the ?checkpoint=5 shortcut sit at
  //              desks waiting — students, not weavers — so Weaver read 3
  //              and he said it should not be there. A desk-sitter or a
  //              trainee is not available workforce; a freed ant (trade
  //              item destroyed, no desk, no train, no job) still counts.
  //              v101: a SUPPLY CHAIN ant (job 'supply') also counts on
  //              Weaver — he is a working ant, and the six S.W.A.R.M.S.
  //              slots are fixed (there is no seventh card), so the supply
  //              chain shows in the colony total here; the roster line says
  //              exactly what he is doing. (Judgment call — see REPORT-v101.)
  //   Architect = 0 and Rancher = 0 for now: Chris renamed the A/R cards
  //              on Dec 11, but those jobs have no mechanics yet. A scout
  //              carrying a giant seed counts on Scout only — he is not a soldier.
  // Kids still in the nursery / at school are not on any card — they show in
  // the roster instead.
  // v97 (Chris, Dec 6): the counts include EVERY living ant on a job —
  // the scout out exploring ('out', hidden) and the soldier guarding
  // upstairs ('gone', hidden) ARE counted. 'hidden' only means "not drawn
  // underground" (he is upstairs), not "does not exist". The old
  // 'gone'/hidden skip made the Scout and Soldier cards read 0
  // while the miner (underground, drawn) read 1 — Chris had 1 miner, 1
  // scout, 1 soldier and the menu only showed the 1 minor.
  function colonyCounts() {
    var c = { str: 0, work: 0, atk: 0, rally: 0, mine: 0, scout: 0 };
    for (var i = 0; i < ANTS.length; i++) {
      var a = ANTS[i];
      if (!a) continue;
      if (a.job === 'miner') c.mine++;
      else if (a.job === 'scout') c.scout++;
      else if (a.job === 'soldier') c.str++;
      else if (a.job === 'weeder') c.work++; // v110: Weeder counts his own ants
      else if (a.job === 'accountant') c.atk++; // v110: Accountant counts his own ants
      else if (a.job === 'runner') c.rally++; // v110: Runner counts his own ants
    }
    return c;
  }
  var RIDE_NAMES = { slide: 'the slide', swingset: 'the swing set', spinningcircle: 'the spinner', teetertotter: 'the teeter totter' };
  function antActivity(a) { // one plain line for the roster: what this ant is doing
    if (!a) return '';
    if (a.train) return a.train.trade === 'miner' ? 'Training to mine' : a.train.trade === 'scout' ? 'Training to scout' : a.train.trade === 'weeder' ? 'Pruning the bonsai tree' : a.train.trade === 'accountant' ? 'Training to keep the books' : a.train.trade === 'runner' ? 'Running on the treadmill' : 'Training to be a soldier';
    if (a.job === 'miner') return a.mine ? 'Mining' : 'Going to mine';
    if (a.job === 'scout') return a.scout ? (a.scout.carry ? 'Carrying a giant seed home' : 'Scouting') : 'Going to scout';
    if (a.job === 'soldier') return a.guard ? 'Patrolling upstairs' : 'Going to guard';
    if (a.job === 'weeder') return a.weed && a.weed.gardenUid ? 'Working in the garden' : a.weed && a.weed.plotId ? 'Farming his plot' : 'Walking the dug-out hexagons';
    if (a.job === 'accountant') return a.bank && a.bank.state === 'in' ? 'Keeping the books' : a.bank ? 'Going to keep the books' : 'Waiting to keep the books'; // v114: roster must not name the unwon bank idea
    if (a.job === 'runner') { // the runner's round trip, in plain words
      var S = a.supply;
      if (!S) return 'Going to run seeds';
      if (S.state === 'wait') return 'Waiting for a seed to be found';
      if (S.state === 'waitRoom') return 'Waiting for a new storage room';
      if (S.state === 'toSeed' || S.state === 'load') return 'Going to the seed';
      if (S.state === 'toHoleUp' || S.state === 'down') return 'Carrying a seed piece home';
      if (S.state === 'toRoom' || S.state === 'unload') return 'Storing seed pieces';
      return 'Running the supply chain';
    }
    if (a.state === 'grow') return 'Growing up';
    if (a.state === 'ride') return 'Playing on ' + (RIDE_NAMES[(a.slot && a.slot.piece)] || 'a park piece');
    if (a.toSchool) return a.state === 'idle' ? 'Studying at school' : 'Going to school';
    if (a.state === 'walk') return 'Walking';
    if (a.m > KID_SCALE && a.schooled) return 'Waiting for work';
    return 'In the nursery';
  }
  function queenActivity() {
    if (QN.mode === 'walk') return 'Walking';
    if (QN.mode === 'act') return 'Busy';
    if (QN.settled) return 'Resting on her bed';
    return 'In the entrance';
  }
  function rosterRows() { // queen first, then every ant in the colony
    var rows = [{ n: 'QUEEN', v: queenActivity() }];
    for (var i = 0; i < ANTS.length; i++) {
      var a = ANTS[i];
      if (!a) continue; // v97: same as colonyCounts — 'gone'/hidden ants are upstairs (soldier guarding, scout exploring) and still belong in the roster
      rows.push({ n: brainFor(a).name, v: antActivity(a) });
    }
    return rows;
  }
  var UI = { brain: null }; // v56: the queen's tap goes straight to the brain menu — no giant menu, no UI.ant/part

  // ---- v56 CSS: the brain menu (NP5 CSS lines 54-147, verbatim except as noted) ----
  // The giant ant menu CSS (#menuAnt, #bub, #o11n20) is DELETED in v56.
  // Noted adaptation: the .bm3-meter / .bm3-pause rules are scoped under
  // .bm3 — the base layer already has an UNSCOPED .bm3-meter for the
  // food/water meters (#bvMeters), and NP5's absolute positioning would
  // break those if it leaked out. (v56: the old #menuAnt img.ma adaptation
  // is gone with the giant menu.)
  var bm3style = document.createElement('style');
  bm3style.textContent = `
@font-face{font-family:'BM3 Sans';src:url(assets/brain-v3/bm3-sans.woff) format('woff');font-weight:700}
@font-face{font-family:'BM3 Banner';src:url(assets/brain-v3/bm3-banner.woff) format('woff');font-weight:400 900}
.bm3{--u:calc(var(--bm-w,390px)/390);--pic:296;--dy:0;position:absolute;inset:0;z-index:40;background:#1d130d;overflow:hidden;
  font-family:'BM3 Sans','DejaVu Sans',Verdana,sans-serif;font-weight:700;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.bm3[data-tall='1']{--pic:334;--dy:40}
.bm3[hidden]{display:none}
.bm3-portrait{position:absolute;left:0;top:0;width:100%;height:calc(var(--pic)*var(--u));background:center top/100% calc(334*var(--u)) no-repeat}
.bm3-portrait::after{content:'';position:absolute;left:0;right:0;bottom:0;height:calc(22*var(--u));background:linear-gradient(transparent,#1d130d)}
.bm3-name{position:absolute;left:0;right:0;top:calc(128*var(--u));transform:translateY(-50%);text-align:center;
  font:900 calc(31*var(--u))/1 'BM3 Banner',Georgia,serif;letter-spacing:calc(1.2*var(--u));
  background:linear-gradient(#fff2c4 0%,#f3cf82 45%,#d8a24c 72%,#f1c978 100%);-webkit-background-clip:text;background-clip:text;color:transparent;
  filter:drop-shadow(0 calc(1.2*var(--u)) 0 #7a4a1c) drop-shadow(0 calc(2*var(--u)) calc(2*var(--u)) rgba(0,0,0,.6));white-space:nowrap}
.bm3-btn{position:absolute;top:calc(41*var(--u));width:calc(30*var(--u));height:calc(30*var(--u));border-radius:50%;border:0;padding:0;background:rgba(58,52,48,.92);display:grid;place-items:center;cursor:pointer}
.bm3-btn svg{width:46%;height:46%}
.bm3-close{left:calc(19*var(--u))}.bm3-more{right:calc(19*var(--u))}
.bm3-lvl{position:absolute;left:50%;top:calc((300 + var(--dy))*var(--u));transform:translateX(-50%);min-width:calc(120*var(--u));height:calc(34*var(--u));box-sizing:border-box;padding:0 calc(16*var(--u));
  border-radius:calc(9*var(--u));background:linear-gradient(#f6d27a,#e0a940 55%,#c98d2c);border:calc(2*var(--u)) solid #8a5a1c;
  box-shadow:inset 0 calc(1*var(--u)) 0 rgba(255,255,255,.55),0 calc(2*var(--u)) calc(4*var(--u)) rgba(0,0,0,.5);
  display:grid;place-items:center;font:700 calc(18*var(--u))/1 'BM3 Sans',sans-serif;letter-spacing:calc(.6*var(--u));color:#4a2c0e;white-space:nowrap}
.bm3-skill{position:absolute;left:0;right:0;top:calc((349 + var(--dy))*var(--u));transform:translateY(-50%);text-align:center;white-space:nowrap;
  font:700 calc(16*var(--u))/1.25 'BM3 Sans',sans-serif;letter-spacing:calc(.3*var(--u));color:#fffd76;text-shadow:0 0 calc(2*var(--u)) rgba(255,230,90,.55);animation:bm3flash 1s steps(1,end) infinite}
.bm3-skill.zero,.bm3[data-flash=off] .bm3-skill{animation:none;color:#d9c3a0;text-shadow:none}
@keyframes bm3flash{50%{opacity:.35}}
.bm3-card{position:absolute;width:calc(114*var(--u));height:calc(100*var(--u));box-sizing:border-box;padding:calc(5*var(--u)) calc(4*var(--u)) 0;border-radius:calc(10*var(--u));overflow:hidden;
  background:#f8ecd3;border:calc(2*var(--u)) solid #c9a46a;box-shadow:0 calc(2*var(--u)) calc(4*var(--u)) rgba(0,0,0,.5);cursor:default; /* v55: cards are counts, not spendable — no pointer */
  display:flex;flex-direction:column;align-items:center;font-family:inherit;color:#3a2208;transition:transform .08s}
.bm3-card:active{transform:scale(.95)}
.bm3-top{display:flex;align-items:center;justify-content:center;gap:calc(8*var(--u));height:calc(30*var(--u));flex:none}
.bm3-card i{display:block;width:calc(40*var(--u));height:calc(30*var(--u));background:center/contain no-repeat;flex:none}
.bm3-card b{display:block;margin-top:calc(1*var(--u));font:700 calc(15*var(--u))/calc(18*var(--u)) 'BM3 Sans',sans-serif;color:#3a2208;white-space:nowrap}
.bm3-card .bm3-num{display:block;font:700 calc(26*var(--u))/calc(30*var(--u)) 'BM3 Sans',sans-serif;color:#55351e;min-width:calc(18*var(--u))}
.bm3-card em{display:block;margin-top:calc(1*var(--u));font:700 calc(13*var(--u))/calc(15*var(--u)) 'BM3 Sans',sans-serif;font-style:normal;color:#6a4626;text-align:center;max-height:calc(30*var(--u));overflow:hidden}
.bm3-card::after{content:'';position:absolute;left:0;right:0;bottom:0;height:calc(6*var(--u));background:var(--strip)}
.bm3-card.bump .bm3-num{animation:bm3bump .25s}
@keyframes bm3bump{50%{transform:scale(1.3)}}
.bm3[data-points="0"] .bm3-card{cursor:default}
.bm3-idea{position:absolute;left:calc(16*var(--u));bottom:calc(14*var(--u));width:calc(128*var(--u));height:calc(50*var(--u));box-sizing:border-box;padding:0;
  border-radius:calc(14*var(--u));background:linear-gradient(#f6d27a,#e0a940 55%,#c98d2c);border:calc(2*var(--u)) solid #8a5a1c;
  box-shadow:inset 0 calc(1*var(--u)) 0 rgba(255,255,255,.55),0 calc(3*var(--u)) calc(8*var(--u)) rgba(0,0,0,.6);
  display:flex;align-items:center;justify-content:center;gap:calc(6*var(--u));font:700 calc(22*var(--u))/1 'BM3 Sans',sans-serif;color:#4a2c0e;white-space:nowrap;cursor:pointer}
.bm3-idea img{height:calc(28*var(--u))}
.bm3-idea.tick{animation:bm3bump .35s}
.bm3-hammer{position:absolute;left:calc(154*var(--u));bottom:calc(10*var(--u));width:calc(58*var(--u));height:calc(58*var(--u));box-sizing:border-box;border-radius:50%;border:calc(3*var(--u)) solid #fff;padding:0;
  background:rgba(40,30,20,.78) center/calc(44*var(--u)) no-repeat;box-shadow:0 calc(3*var(--u)) calc(10*var(--u)) #0009;cursor:pointer}
.bm3-hammer[hidden]{display:none}
.bm3-zone{position:absolute;left:calc(226*var(--u));right:calc(10*var(--u));top:calc((584 + var(--dy)*1.2)*var(--u));bottom:calc(10*var(--u));pointer-events:none}
.bm3-spot{position:absolute;right:calc(10*var(--u));bottom:calc(10*var(--u));width:calc(164*var(--u));height:calc(150*var(--u));pointer-events:none;z-index:3}
.bm3[data-tall='1'] .bm3-spot{height:calc(214*var(--u))}
.bm3-fly{position:absolute;inset:0;background:center/contain no-repeat;opacity:0;transform:translate(calc(160*var(--u)),0) scale(.4);
  transition:transform .55s cubic-bezier(.2,1.3,.4,1),opacity .3s;filter:drop-shadow(0 0 calc(14*var(--u)) rgba(255,207,58,.85))}
.bm3-fly.in{opacity:1;transform:none}
.bm3-fly.swap{opacity:0;transition:opacity .35s}
.bm3-fly.out{opacity:0;transform:translate(var(--tx),var(--ty)) scale(.15);transition:transform .6s ease-in,opacity .6s ease-in}
.bm3-fly.gone{opacity:0;transform:scale(.6);transition:transform .5s ease-in,opacity .5s ease-in}
.bm3-fly.q{filter:drop-shadow(0 calc(3*var(--u)) calc(6*var(--u)) rgba(0,0,0,.55))}
.smRead{display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:16px;background:rgba(40,30,20,.78);border:2px solid #f3cf82;color:#f3cf82;font:700 13px/1 'BM3 Sans','AntUI Sans','DejaVu Sans',sans-serif;white-space:nowrap}.smRead b{color:#fff3d6;font-size:17px}.smRead .smCur{color:#58d64d}
.bm3 .smBrain{position:absolute;right:calc(16*var(--u));bottom:calc(14*var(--u));height:calc(30*var(--u));z-index:2}
.bm3 .bm3-meter{position:absolute;left:calc(16*var(--u));top:max(calc((568 + var(--dy))*var(--u)),calc(100% - 92*var(--u)));width:calc(128*var(--u));height:calc(22*var(--u));display:flex;align-items:center;gap:calc(5*var(--u));z-index:2;pointer-events:none}
.bm3 .bm3-meter[hidden]{display:none} .bm3 .bm3-pause{position:absolute;left:calc(16*var(--u));bottom:calc(98*var(--u));z-index:2;pointer-events:none;font:800 calc(12*var(--u))/1 'BM3 Sans','DejaVu Sans',sans-serif;color:#ffd0e6;text-shadow:0 1px 2px #000;white-space:nowrap} .bm3 .bm3-pause[hidden]{display:none}
.bm3 .bm3-meter i{flex:none;width:calc(20*var(--u));height:calc(20*var(--u));background:url(assets/brain-v3/iBrain.webp) center/contain no-repeat}
.bm3 .bm3-meter .bar{flex:1;height:calc(10*var(--u));border-radius:calc(6*var(--u));background:rgba(0,0,0,.45);border:1px solid #f3cf82;overflow:hidden}
.bm3 .bm3-meter .bar b{display:block;height:100%;width:0;background:linear-gradient(90deg,#ff9ad0,#ff5fa8);transition:width .3s}
.bm3 .bm3-meter em{flex:none;font:800 calc(13*var(--u))/1 'BM3 Sans','DejaVu Sans',sans-serif;color:#fff;font-style:normal;text-shadow:0 1px 2px #000}
.bm3-idea.ready{box-shadow:0 0 calc(12*var(--u)) #ffd84a;animation:bm3bump 1.2s infinite}
/* v55 redesign: the food + water meters (Chris, Nov 21 — they were never in
   the brain menu). Two small pills in the top row (food left, water right):
   leaf/droplet icon + mini bar + number, live from MV. v57: the position
   selectors were .bm3-fw.food / .bm3-fw.water but the HTML classes are
   bm3-food / bm3-water (the .bm3-fw element does NOT carry a 'food' class),
   so neither pill got left/right positioning — both sat at the static left
   edge overlapping, water (later in the DOM) painting on top, and both pills
   (z-index 2) covered the close X. That is exactly Chris's v56 screenshot:
   one pill cut off at the far left, no food pill, no X. Fixed selectors. */
.bm3-fw{position:absolute;top:calc(41*var(--u));height:calc(30*var(--u));display:flex;align-items:center;gap:calc(4*var(--u));padding:0 calc(6*var(--u));border-radius:calc(15*var(--u));background:rgba(40,30,20,.78);border:2px solid #f3cf82;color:#f3cf82;font:700 calc(13*var(--u))/1 'BM3 Sans','DejaVu Sans',sans-serif;white-space:nowrap;z-index:2}
.bm3-fw.bm3-food{left:calc(54*var(--u))}.bm3-fw.bm3-water{right:calc(71*var(--u))} /* v59: water moved 54u -> 71u so it never overlaps the roster button at right:19u */
.bm3-fw i{flex:none;width:calc(14*var(--u));height:calc(14*var(--u));background:center/contain no-repeat}
.bm3-fw .bar{flex:none;width:calc(22*var(--u));height:calc(8*var(--u));border-radius:calc(4*var(--u));background:rgba(0,0,0,.45);border:1px solid #f3cf82;overflow:hidden}
.bm3-fw .bar b{display:block;height:100%;width:0}
.bm3-fw.bm3-food .bar b{background:linear-gradient(90deg,#b5e048,#6da332)}
.bm3-fw.bm3-water .bar b{background:linear-gradient(90deg,#7cc4e8,#3a7fc1)}
.bm3-fw em{font-style:normal;color:#fff3d6;font-size:calc(14*var(--u))}
/* v55 redesign: the ideas panel inside the brain menu (NP5 .pwin
   "Colony" look: #1d130d body, #8a5a1c gold frame, dark header with gold
   banner title, round close X, cream #f6ead0 rows). Opens from the Idea
   button; closes back to the menu. v57: the roster no longer lives here —
   it moved to the designed #rosterBtn on the game screen (NP5). v59: Chris
   ("I only want that to be in the brain menu, not in the actual game") —
   the button + panel are back INSIDE the brain menu (children of .bm3). */
.bm3-panel{position:absolute;z-index:21;left:12px;right:12px;top:64px;bottom:16px;display:flex;flex-direction:column;background:#1d130d;color:#fff3d6;border:3px solid #8a5a1c;border-radius:16px;box-shadow:0 6px 18px #000a;overflow:hidden}
.bm3-panel[hidden]{display:none}
.bm3-panel-head{flex:none;height:46px;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 7px 0 14px;background:linear-gradient(#3a2614,#26180d);border-bottom:3px solid #8a5a1c}
.bm3-panel-title{font-family:'BM3 Banner',Georgia,serif;font-weight:900;font-size:18px;color:#f3cf82}
.bm3-panel-x{width:34px;height:34px;border-radius:50%;background:#4a3a30;border:0;color:#fff;font-size:16px;display:grid;place-items:center;padding:0;cursor:pointer}
.bm3-panel-body{overflow:auto;padding:8px;display:flex;flex-direction:column;gap:6px;-webkit-overflow-scrolling:touch}
.bm3-row{display:flex;justify-content:space-between;align-items:center;gap:10px;background:#f6ead0;color:#3a2208;border:2px solid #c9a46a;border-radius:10px;padding:7px 10px;font-size:15px;line-height:1.15}
.bm3-row b{font-size:15px;white-space:nowrap}
.bm3-row span{font-size:13px;color:#6a4626;text-align:right}
.bm3-empty{color:#d9c3a0;font-size:14px;padding:6px 4px}
/* v59: the DESIGNED roster button (NP5 #rosterBtn, verbatim look: gold
   circular button with a list icon). Chris (Nov 21): "I only want that
   to be in the brain menu, not in the actual game" — so it lives INSIDE
   the brain menu (.bm3), top row, top-RIGHT where the deleted "…"
   button was (right 19u, top 41u). The water pill moved right:54u ->
   right:71u so the two never overlap. The button is hidden whenever
   the menu is hidden (it is a child of .bm3); no JS visibility toggle.
   It opens the Colony roster (names + what each ant is doing). */
#rosterBtn{position:absolute;z-index:2;right:calc(19*var(--u));top:calc(41*var(--u));width:44px;height:44px;border-radius:50%;border:2px solid #8a5a1c;background:linear-gradient(#f6d27a,#e0a940 55%,#c98d2c);box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 3px 8px rgba(0,0,0,.6);display:grid;place-items:center;padding:0;cursor:pointer}
#rosterBtn svg{width:24px;height:24px}
/* v59: the roster panel lives inside the brain menu now (child of .bm3),
   so it uses the inside-menu panel geometry (top 64px, like the Ideas
   panel) instead of the v57 game-screen geometry (top 144px). */
#rosterWin{top:calc(64px + env(safe-area-inset-top,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:21}
`;
  document.head.appendChild(bm3style);

  // ---- Brain Menu v3 (NP5 JS lines 163-271, verbatim except the ResizeObserver
  // guard — the test harness has no ResizeObserver, and the module must not
  // throw there; real browsers have it). Assets are re-pointed below, NP5-style.
  (function (global) {
    'use strict';
    const BASE = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/[^/]*$/, '') : 'brain-menu-v3/';
    const assets = {
      portraitAlbert: BASE + 'assets/portrait-albert.webp', portraitAllen: BASE + 'assets/portrait-allen.webp',
      hammer: BASE + 'assets/hammer-icon.svg', brain: BASE + 'assets/iBrain.webp', noIdea: BASE + 'assets/no-idea.svg', workbench: BASE + 'assets/worktable-chris.png',
      strength: BASE + 'assets/icon-strength.png', work: BASE + 'assets/icon-work.png', attack: BASE + 'assets/icon-attack.png',
      rally: BASE + 'assets/icon-rally.png', mine: BASE + 'assets/icon-mine.png', scout: BASE + 'assets/icon-scout.png',
      spade: BASE + 'assets/icon-spade.png', calculator: BASE + 'assets/icon-calculator.png', runnerShoe: BASE + 'assets/icon-runner-shoe.png', // v114: job-reflecting card pictures
    };
    const TEMPLATE = {
      cardW: 114, cardH: 100,
      slots: [[10, 352], [138, 346], [266, 352], [10, 460], [138, 454], [266, 460]], // v62: up 18u — the brain meter below must clear the cards (Chris, Nov 22)
      stats: [
        { key: 'str', label: 'Soldier', art: 'strength', strip: '#8f5c25' },
        { key: 'work', label: 'Weeder', art: 'spade', strip: '#467d39' }, // v114 (Chris, Dec 12): garden spade — the picture must reflect the job (was a green gear)
        { key: 'atk', label: 'Accountant', art: 'calculator', strip: '#b9342b' }, // v114 (Chris, Dec 12): calculator (was the hammer)
        { key: 'rally', label: 'Runner', art: 'runnerShoe', strip: 'linear-gradient(90deg,#c99a3c,#edbe62 50%,#c99a3c)' },
        { key: 'mine', label: 'Miner', art: 'mine', strip: '#30609e' }, // v188 (Chris, Dec 24): MINER with a pickax, not Minor
        { key: 'scout', label: 'Scout', art: 'scout', strip: '#60489e' },
      ],
      levelText: (n) => `Level ${n}`, // v55: skillText is gone — no skill points in this design
      ideaText: (n) => `Idea ${n}`,
      TALL: 1.95,
    };
    const KEYS = TEMPLATE.stats.map((s) => s.key);
    function ensure(a) { // v55: only the queen's own fields — name, level, ideas. No st/sp.
      if (typeof a.lvl !== 'number') a.lvl = 1; if (typeof a.ideas !== 'number') a.ideas = 0; if (!a.name) a.name = 'QUEEN'; return a;
    }
    const portraitFor = (a) => a.portrait || (a.id % 2 ? assets.portraitAllen : assets.portraitAlbert);
    let R = null, cur = null, flyT = []; const listeners = [];
    const emit = (t, d) => listeners.forEach((fn) => fn(t, d));
    const $ = (s) => R.querySelector(s);
    function mount(host) {
      if (R) return API;
      R = document.createElement('div'); R.className = 'bm3'; R.hidden = true;
      R.innerHTML = `<div class="bm3-portrait"></div><div class="bm3-name"></div>
      <button class="bm3-btn bm3-close" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M5 5L19 19M19 5L5 19" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg></button>
      <div class="bm3-lvl"></div>
      ${TEMPLATE.stats.map((s, i) => {
        const [l, t] = TEMPLATE.slots[i];
        return `<button class="bm3-card" data-k="${s.key}" style="left:calc(${l}*var(--u));top:calc((${t} + var(--dy))*var(--u));--strip:${s.strip}"><span class="bm3-top"><i style="background-image:url('${assets[s.art]}')"></i><span class="bm3-num">0</span></span><b>${s.label}</b></button>`;
      }).join('')}
      <button class="bm3-idea"><img alt="" src="${assets.brain}"><span></span></button>
      <button class="bm3-hammer" aria-label="build" hidden style="background-image:url('${assets.hammer}')"></button>
      <div class="bm3-zone"></div><div class="bm3-spot"></div>
      <div class="bm3-fw bm3-food" aria-label="food"><i style="background-image:url('assets/icons/fi_leaf.webp')"></i><span class="bar"><b></b></span><em></em></div>
      <div class="bm3-fw bm3-water" aria-label="water"><i style="background-image:url('assets/icons/icon_water_droplet.png')"></i><span class="bar"><b></b></span><em></em></div>
      <div class="bm3-panel" hidden><div class="bm3-panel-head"><span class="bm3-panel-title"></span><button class="bm3-panel-x" type="button" aria-label="Close">✕</button></div><div class="bm3-panel-body"></div></div>`;
      (host || document.body).appendChild(R);
      const fit = () => { R.style.setProperty('--bm-w', R.clientWidth + 'px'); R.dataset.tall = R.clientHeight / Math.max(1, R.clientWidth) >= TEMPLATE.TALL ? '1' : '0'; };
      R._fit = fit;
      if (typeof ResizeObserver !== 'undefined') { try { new ResizeObserver(fit).observe(R); } catch (e) {} }
      const tap = (el, fn) => el.addEventListener('click', (e) => { e.stopPropagation(); fn(e); });
      // v55: the cards are counts, not buttons — no tap wiring at all.
      tap($('.bm3-close'), close);
      tap($('.bm3-idea'), () => emit('idea', { ant: cur, ideas: cur && cur.ideas }));
      tap($('.bm3-panel-x'), () => { const p = $('.bm3-panel'); if (p) p.hidden = true; });
      tap($('.bm3-hammer'), () => { emit('hammer', { ant: cur }); if (global.BuildShortcut) global.BuildShortcut.go('brain'); });
      return API;
    }
    function render() {
      if (!cur) return; const a = cur;
      $('.bm3-name').textContent = a.name; $('.bm3-portrait').style.backgroundImage = `url("${portraitFor(a)}")`;
      $('.bm3-lvl').textContent = TEMPLATE.levelText(a.lvl);
      // v55: the number on each card is the LIVE count of ants on that task
      // (colonyCounts, outer scope) — never a skill level, never spendable.
      // Labels are set here too (not just in the template): the harness fake
      // DOM drops text nodes from innerHTML, so a template-only label reads
      // empty there. Numbers are stored as strings (textContent coerces in
      // real browsers, but the fake DOM stores the raw value).
      var c = colonyCounts();
      R.querySelectorAll('.bm3-card').forEach((el) => {
        var st = null;
        for (var si = 0; si < TEMPLATE.stats.length; si++) if (TEMPLATE.stats[si].key === el.dataset.k) st = TEMPLATE.stats[si];
        if (st) el.querySelector('b').textContent = st.label;
        el.querySelector('.bm3-num').textContent = String(c[el.dataset.k]);
      });
      // (Single-class queries only: the harness fake DOM cannot do '.bm3-idea span'.)
      var ib = $('.bm3-idea'); if (ib && ib.children[1]) ib.children[1].textContent = TEMPLATE.ideaText(a.ideas);
      // v55: food + water meters (Chris — they were never in the brain menu).
      // (Single-class queries only: the harness fake DOM cannot do '.bar b'.)
      var fw = $('.bm3-food'), ww = $('.bm3-water'), fb = fw && fw.querySelector('.bar'), wb = ww && ww.querySelector('.bar');
      if (fw && fb && fb.children[0]) { fb.children[0].style.width = (100 * MV.food / METERS.food.cap).toFixed(1) + '%'; fw.querySelector('em').textContent = String(Math.round(MV.food)); }
      if (ww && wb && wb.children[0]) { wb.children[0].style.width = (100 * MV.water / METERS.water.cap).toFixed(1) + '%'; ww.querySelector('em').textContent = String(Math.round(MV.water)); }
      updateSeedPill(); updateIdeaMeter(); // outer-scope, hoisted
    }
    function open(ant, o = {}) { if (!R) mount(); cur = ensure(ant); if ('hammer' in o) setHammer(o.hammer);
      // a fresh open never shows a stale panel (v59: ALL panels — the Ideas
      // panel AND the roster panel are both .bm3-panel children of R; the
      // old code closed only the first match, so the roster stayed open)
      R.querySelectorAll('.bm3-panel').forEach(function (p) { p.hidden = true; });
      R.hidden = false; R._fit(); render(); emit('open', { ant }); return API; }
    function close() { if (!R) return; flyT.forEach(clearTimeout); flyT = []; $('.bm3-spot').innerHTML = ''; R.hidden = true; const a = cur; cur = null; emit('close', { ant: a }); }
    function setIdeas(n) { if (cur) { cur.ideas = n; render(); } }
    function setHammer(on) { $('.bm3-hammer').hidden = !on; }
    function showIdea({ result = 'idea', pic = assets.workbench, hold = 1600, phase = null } = {}) {
      const z = $('.bm3-spot'); z.innerHTML = ''; flyT.forEach(clearTimeout); flyT = [];
      const mk = (img, cls) => { const f = document.createElement('div'); f.className = 'bm3-fly ' + (cls || ''); f.style.backgroundImage = `url("${img}")`; z.appendChild(f); return f; };
      const zb = z.getBoundingClientRect(), ib = $('.bm3-idea').getBoundingClientRect();
      const aim = (f) => { f.style.setProperty('--tx', (ib.left + ib.width / 2 - (zb.left + zb.width / 2)) + 'px'); f.style.setProperty('--ty', (ib.top + ib.height / 2 - (zb.top + zb.height / 2)) + 'px'); };
      const land = () => { cur.ideas++; render(); setHammer(true); const b = $('.bm3-idea'); b.classList.remove('tick'); void b.offsetWidth; b.classList.add('tick'); emit('ideaLanded', { ant: cur, ideas: cur.ideas }); };
      if (result !== 'idea') {
        const q = mk(assets.noIdea, 'q');
        if (phase) { q.classList.add('in'); return API; }
        void q.offsetWidth; q.classList.add('in');
        flyT.push(setTimeout(() => q.classList.add('gone'), 550 + hold)); flyT.push(setTimeout(() => q.remove(), 550 + hold + 500));
        return API;
      }
      const brain = mk(assets.brain), thing = mk(pic); aim(thing);
      if (phase === 'brain') { brain.classList.add('in'); return API; }
      if (phase === 'in') { thing.classList.add('in'); brain.remove(); return API; }
      if (phase === 'out') { thing.classList.add('in', 'out'); brain.remove(); land(); return API; }
      void brain.offsetWidth; brain.classList.add('in');
      flyT.push(setTimeout(() => { brain.classList.add('swap'); thing.style.transition = 'opacity .35s'; thing.style.transform = 'none'; thing.classList.add('in'); }, 900));
      flyT.push(setTimeout(() => { thing.style.transition = ''; thing.classList.add('out'); }, 1250 + hold));
      flyT.push(setTimeout(() => { land(); z.innerHTML = ''; }, 1250 + hold + 600));
      return API;
    }
    const API = {
      mount, open, close, refresh: render, setIdeas, setHammer, showIdea,
      ensure, TEMPLATE, assets, get current() { return cur; }, get isOpen() { return !!(R && !R.hidden); }, get root() { return R; },
      on(fn) { listeners.push(fn); return () => listeners.splice(listeners.indexOf(fn), 1); }, setFlash(on) { if (R) R.dataset.flash = on ? 'on' : 'off'; }
    };
    global.BrainMenu3 = API;
  })(window);

  // ---- v55: BrainMenu3 assets, seed-money pill, ideas meter (NP5 integration, adapted) ----
  // NP5 re-points every asset to assets/brain-v3/; the hammer falls back to
  // the game's own hammer art (hammerIcon.svg is missing — see the header).
  Object.assign(BrainMenu3.assets, {
    portraitAlbert: 'assets/brain-v3/bm_portraitAlbert.webp', portraitAllen: 'assets/brain-v3/bm_portraitAllen.webp',
    hammer: 'assets/items/hammer-tab.png', noIdea: 'assets/brain-v3/noIdea.webp', brain: 'assets/brain-v3/iBrain.webp', workbench: 'assets/brain-v3/wtChris.webp',
    strength: 'assets/brain-v3/bm3_strength.webp', work: 'assets/brain-v3/bm3_work.webp', attack: 'assets/brain-v3/bm3_attack.webp',
    rally: 'assets/brain-v3/bm3_rally.webp', mine: 'assets/brain-v3/bm3_mine.webp', scout: 'assets/brain-v3/bm3_scout.webp',
    spade: 'assets/brain-v3/bm3_spade.webp?v=114', calculator: 'assets/brain-v3/bm3_calculator.webp?v=114', runnerShoe: 'assets/brain-v3/bm3_runner-shoe.webp?v=114' // v114 (Chris, Dec 12): Weeder=spade, Accountant=calculator, Runner=running shoe (was gear/hammer/flag)
  });
  BrainMenu3.mount(document.querySelector('#game'));
  (function () {
    var r = BrainMenu3.root, d = document.createElement('div');
    d.className = 'smRead smBrain'; d.setAttribute('aria-label', 'seed money'); d.innerHTML = 'seed money <b class="smCur">$</b><b class="smAmt">0</b>'; r.appendChild(d); // v62: green $ in front of the amount (Chris, Nov 22)
    ['pointerdown', 'pointerup', 'click', 'touchstart', 'touchend', 'wheel'].forEach(function (k) { r.addEventListener(k, function (e) { e.stopPropagation(); }); });
  })();
  // Ideas meter (NP5 lines 1455-1466): the brain meter, bottom-left, queen
  // only. Bar = brains collected toward the cap (BR.brains / BRAIN_CAP);
  // the Idea button is NEVER .ready in v55 — the mini-game is checkpoint 6,
  // so nothing here may imply it is available.
  var ideaMeter = document.createElement('div'); ideaMeter.className = 'bm3-meter'; ideaMeter.innerHTML = '<i></i><span class="bar"><b></b></span><em></em>'; BrainMenu3.root.appendChild(ideaMeter);
  var ideaPause = document.createElement('div'); ideaPause.className = 'bm3-pause'; ideaPause.hidden = true; BrainMenu3.root.appendChild(ideaPause);
  function updateSeedPill() {
    // v97 (Chris, Dec 6): the pill shows the SPENDABLE wallet
    // (seedBalance = BR.coins + bank money), not just BR.coins — so the
    // number the player sees is the number the BUILD buttons are gated on.
    // (Before, the pill showed BR.coins while canAfford used seedBalance;
    // with a bank built the two could differ.)
    var els = BrainMenu3.root.querySelectorAll('.smAmt');
    for (var i = 0; i < els.length; i++) els[i].textContent = String(seedBalance());
  }
  function updateIdeaMeter() {
    var q = BrainMenu3.current === QUEEN_ANT;
    ideaMeter.hidden = !q;
    if (!q) return;
    // v158: NO brain limit — show total only (was "0 / 5", implying a cap).
    // Bar = progress toward the next brain (BR.t / BRAIN_EVERY).
    ideaMeter.querySelector('b').style.width = (BR.ready ? 100 : Math.min(100, 100 * BR.t / BRAIN_EVERY)).toFixed(1) + '%';
    var em = ideaMeter.querySelector('em'), t = String(BR.brains);
    if (em.textContent !== t) em.textContent = t;
  }
  BrainMenu3.on(function (t) {
    if (t === 'open') { updateSeedPill(); updateIdeaMeter(); }
    if (t === 'close') { UI.brain = null; restoreBuildMenu(); }
    if (t === 'idea') openIdeas(); // Idea button = the ideas list, NOT the mini-game (cp6)
  });
  // ---- v55: the roster + ideas panels INSIDE the brain menu ----
  // One shared panel (.bm3-panel, NP5 .pwin "Colony" look). Rows are built
  // with createElement + textContent (never innerHTML strings), so the
  // harness fake DOM — which drops text nodes from innerHTML — reads them.
  function bmPanel(title, rows, emptyText) {
    var p = BrainMenu3.root.querySelector('.bm3-panel');
    if (!p) return;
    var t = p.querySelector('.bm3-panel-title'); if (t) t.textContent = title;
    var body = p.querySelector('.bm3-panel-body');
    while (body.children.length) body.removeChild(body.children[0]); // (no firstChild in the harness fake DOM)
    if (!rows.length) {
      var et = (emptyText === undefined ? 'Nothing here yet' : emptyText); if (et) { var e = document.createElement('div'); e.className = 'bm3-empty'; e.textContent = et; body.appendChild(e); } // v114: emptyText '' = a truly empty list, nothing in it
    } else {
      rows.forEach(function (r) {
        var row = document.createElement('div'); row.className = 'bm3-row';
        var b = document.createElement('b'); b.textContent = r.n; row.appendChild(b);
        var s = document.createElement('span'); s.textContent = r.v; row.appendChild(s);
        body.appendChild(row);
      });
    }
    p.hidden = false;
  }
  function ideasWonList155() { // v155: actual wins only — revealed rooms, storage, bank (never future ideas)
    var rows = [];
    IDEA_ROOMS.forEach(function (id) { if (revealedRooms[id]) { var it = itemById(id); rows.push({ n: it ? it.name : id, v: 'Idea accepted — build it from the cube tab' }); } });
    if (storageUnlocked) rows.push({ n: 'Storage room', v: 'Idea accepted — build it from the cube tab' });
    if (window.cp6 && window.cp6.idea && window.cp6.idea.bank) rows.push({ n: 'Seed Money Bank', v: 'Idea accepted — build it from the hammer tab' });
    return rows;
  }
  function ideasWonCount155() { return ideasWonList155().length; }
  function openRoster() { openRosterWin(); }
  function openIdeas() {
    // v114 (Chris, Dec 12): NEVER tell the player the future idea. The
    // idea is the prize of the three-brain mini-game — naming it (or the
    // brain count it comes at) before he plays spoils the win. The list
    // shows ONLY ideas already won; if none has been won yet the list is
    // EMPTY — no placeholder row, no hint, no prize name. (The old list
    // named the prize and the brain count — the spoiler in Chris's
    // Dec 12 screenshot.)
    var rows = ideasWonList155(); // v155: every idea actually won, rooms included
    bmPanel('Ideas', rows, '');
  }
  // ---- v59: the DESIGNED roster button (NP5 #rosterBtn) — INSIDE the
  // brain menu only (Chris, Nov 21: "I only want that to be in the
  // brain menu, not in the actual game"). The button + panel are
  // children of the brain menu root (BrainMenu3.root), NOT #game, so
  // they can never appear during normal play. The "…" button stays
  // deleted — one clear roster button, top-right of the menu.
  var rosterBtn = document.createElement('button');
  rosterBtn.id = 'rosterBtn'; rosterBtn.type = 'button'; rosterBtn.setAttribute('aria-label', 'Colony roster');
  rosterBtn.innerHTML = '<svg viewBox="0 0 24 24"><g fill="#4a2c0e"><circle cx="5" cy="6" r="1.9"/><circle cx="5" cy="12" r="1.9"/><circle cx="5" cy="18" r="1.9"/><rect x="9" y="4.7" width="12" height="2.6" rx="1.3"/><rect x="9" y="10.7" width="12" height="2.6" rx="1.3"/><rect x="9" y="16.7" width="12" height="2.6" rx="1.3"/></g></svg>';
  var rosterWin = document.createElement('div');
  rosterWin.id = 'rosterWin'; rosterWin.className = 'bm3-panel'; rosterWin.hidden = true;
  rosterWin.innerHTML = '<div class="bm3-panel-head"><span class="bm3-panel-title"></span><button class="bm3-panel-x" type="button" aria-label="Close">✕</button></div><div class="bm3-panel-body"></div>';
  rosterWin.querySelector('.bm3-panel-title').textContent = 'Colony';
  var gameRootEl = document.querySelector('#game');
  var bmRootEl = (typeof BrainMenu3 !== 'undefined' && BrainMenu3.root) || null;
  if (bmRootEl) { bmRootEl.appendChild(rosterBtn); bmRootEl.appendChild(rosterWin); }
  else if (gameRootEl) { gameRootEl.appendChild(rosterBtn); gameRootEl.appendChild(rosterWin); } // fallback: mount ran later (never in practice — mount is line ~4523)
  // NP5 pattern: the button + panel swallow their own gestures so a tap on
  // them never reaches the canvas below.
  ['pointerdown', 'click', 'touchstart', 'touchend', 'wheel'].forEach(function (ev) {
    rosterBtn.addEventListener(ev, function (e) { e.stopPropagation(); });
    rosterWin.addEventListener(ev, function (e) { e.stopPropagation(); });
  });
  function renderRosterWin() {
    if (!rosterWin) return;
    var body = rosterWin.querySelector('.bm3-panel-body'); if (!body) return;
    while (body.children.length) body.removeChild(body.children[0]);
    var rows = rosterRows();
    if (!rows.length) {
      var e = document.createElement('div'); e.className = 'bm3-empty'; e.textContent = 'No ants yet'; body.appendChild(e);
    } else {
      rows.forEach(function (r) {
        var row = document.createElement('div'); row.className = 'bm3-row';
        var b = document.createElement('b'); b.textContent = r.n; row.appendChild(b);
        var s = document.createElement('span'); s.textContent = r.v; row.appendChild(s);
        body.appendChild(row);
      });
    }
  }
  function openRosterWin() { renderRosterWin(); rosterWin.hidden = false; }
  function closeRosterWin() { rosterWin.hidden = true; }
  rosterBtn.addEventListener('click', function () { if (rosterWin.hidden) openRosterWin(); else closeRosterWin(); });
  rosterWin.querySelector('.bm3-panel-x').addEventListener('click', closeRosterWin);
  window.BASE_TEST.rosterBtnEl = rosterBtn; // harness handle
  var bmWasOpen = false, bmNoRestore = false, bmAutoOpened = false; // build-menu state across the brain menu (v56; v57 adds bmAutoOpened)
  // v57: index.html's begin('underground') calls this after the ARRIVAL
  // auto-open (queenTarget.click()) so the close path knows the build menu
  // opened by itself, not by the player. See closeBuildMenuForBrain.
  window.__bmNoteAutoOpen = function () { bmAutoOpened = true; };
  // v57: any trusted touch inside the build menu means the player is USING
  // it — the menu is theirs from then on, so the auto-open flag clears and
  // a later brain-menu close restores it. (Programmatic clicks do not fire
  // pointerdown, so arrival/hammer/restore clicks never clear it.)
  var bmElForAuto = document.querySelector('#buildMenu');
  if (bmElForAuto) bmElForAuto.addEventListener('pointerdown', function () { bmAutoOpened = false; }, true);
  window.BuildShortcut = { go: function () { bmNoRestore = true; bmAutoOpened = false; BrainMenu3.close(); bmNoRestore = false; openBuildMenu(); } };
  // ---- v56: the QUEEN opens the BRAIN MENU directly (Chris, Nov 21) ----
  // v55 made her tap open the GIANT ANT MENU first (head -> brain icon);
  // Chris: "that's actually not what I was requesting" — the giant menu is
  // DELETED. A trusted tap on the queen (#queenTarget) now opens the
  // full-screen brain menu straight away. The build menu sheet closes
  // while the brain menu is open (state back underground) and is restored
  // when the brain menu closes, so the two menus never overlap and the
  // player comes back to exactly where they were. The hammer in the brain
  // menu still opens the build sheet (BuildShortcut.go above) — and the
  // build menu itself still opens the usual way (arrival auto-open,
  // programmatic queenTarget click), so the build sheet stays reachable.
  function closeBuildMenuForBrain() {
    var bm = document.querySelector('#buildMenu');
    // v57: restore ONLY a menu the player actually had open. The build
    // menu auto-opens on arrival (locked cp1 behaviour: "the build menu
    // opens by itself when she gets downstairs"), so plain
    // classList.contains('open') is true even when the player never asked
    // for it — and v56 restored it on every brain-menu close, which is how
    // Chris got the build menu popping open after closing the brain menu
    // (his 11:34 screenshot). bmAutoOpened is set by begin('underground')
    // via __bmNoteAutoOpen and cleared by the first trusted touch inside
    // the menu, so "was open" now means "open AND the player used it".
    // v98 (Chris, Dec 6): the v57 gate is SUPERSEDED for the restore
    // decision — when you exit the Queen menu, the build menu MUST be
    // displayed. In a new game, tapping the queen before building the nest
    // opened the Queen menu, and closing it left the build menu missing
    // (bmWasOpen was false because the menu was only auto-opened, never
    // touched) — the player had no way to build until going upstairs and
    // back downstairs. So restoreBuildMenu no longer reads bmWasOpen;
    // bmWasOpen is still recorded here (harmless) but no longer gates.
    bmWasOpen = !!(bm && bm.classList.contains('open')) && !bmAutoOpened;
    if (bm) bm.classList.remove('open');
    if (typeof state !== 'undefined' && state === 'menu') { state = 'underground'; /* v121: pan is pinned 0 in index.html (no tray lift) and a floor change is a pure relative pan that stops — closing/restoring menus never moves the scene */ if (typeof syncFloors === 'function') syncFloors(); }
  }
  function restoreBuildMenu() {
    // v98 (Chris, Dec 6): when you exit the Queen menu, the build menu
    // is ALWAYS displayed — no bmWasOpen gate. The hammer opens the build
    // sheet itself, so bmNoRestore still skips the restore (no double open).
    if (bmNoRestore) return;
    bmWasOpen = false;
    openBuildMenu();
  }
  function openBrain(a) {
    if (!a || !a.queen) return; // v56: queen-only — only her brain menu exists
    if (window.BrainMenu3 && BrainMenu3.isOpen) return; // already open — a second tap must not reset bmWasOpen (the build-menu restore)
    closeBuildMenuForBrain();
    BrainMenu3.open(QUEEN_ANT, { hammer: false });
    updateSeedPill(); updateIdeaMeter();
    UI.brain = 'queen';
  }
  function openBuildMenu() {
    // The build menu is index.html's queenTarget click (state -> 'menu').
    // Called programmatically, so it is an UNTRUSTED click: the queenTarget
    // interceptor below lets it through and the build menu opens as on arrival.
    var q = document.querySelector('#queenTarget');
    if (q) q.click();
  }
  // ---- v56: tapping the QUEEN opens her BRAIN MENU directly ----
  // index.html's queenTarget click still opens the build menu — and the
  // arrival auto-open (begin('underground') -> queenTarget.click(), a
  // LOCKED checkpoint-1 behaviour) must keep doing exactly that. So this
  // capture listener on #game only intercepts TRUSTED taps (a real finger):
  // those open the brain menu straight away — no giant menu, no head zone,
  // no brain icon in a bubble. Programmatic clicks pass through untouched.
  var gameEl = document.querySelector('#game');
  if (gameEl) gameEl.addEventListener('click', function (e) {
    if (!e || !e.target || e.target.id !== 'queenTarget') return;
    if (!e.isTrusted) return;
    if (typeof state !== 'undefined' && state !== 'underground' && state !== 'menu') return;
    if (window.BrainMenu3 && BrainMenu3.isOpen) return;
    if (e.stopPropagation) e.stopPropagation();
    if (e.preventDefault) e.preventDefault();
    openBrain(QUEEN_ANT);
  }, true);

  // ---- v55 test handles (read-only state + tap entry points, same pattern as BASE_TEST) ----
  window.BASE_TEST.openBrain = openBrain;
  window.BASE_TEST.openRoster = openRoster;
  window.BASE_TEST.openIdeas = openIdeas;
  window.BASE_TEST.brainFor = brainFor;
  window.BASE_TEST.colonyCounts = colonyCounts;
  window.BASE_TEST.rosterRows = rosterRows;
  window.BASE_TEST._finishTrain = finishTrain;
  // v92 test hooks (Chris, Dec 5): random job selection + second-ant training + fog performance probe.
  window.BASE_TEST._tryAssignTrade = tryAssignTrade;
  window.BASE_TEST._goToTrade = goToTrade;
  window.BASE_TEST._pickTrade = pickTrade;
  window.BASE_TEST._pickParkSlot = pickParkSlot; // v97: random park pick + first-use showcase (harness)
  window.BASE_TEST._pickDesk = pickDesk; // v97: random desk pick + first-use showcase (harness)
  window.BASE_TEST._newTradeStation = newTradeStation; // v97: first-use trade station (harness)
  window.BASE_TEST._setBrain = function (o) { // v97: harness probe — set BR fields (BASE_TIMERS.brain is a read-only snapshot, so the harness cannot set coins/brains through it)
    if (!o) return;
    if (o.brains != null) BR.brains = o.brains;
    if (o.coins != null) BR.coins = o.coins;
    if (o.ready != null) BR.ready = o.ready;
    if (o.t != null) BR.t = o.t;
  };
  window.BASE_TEST._placed = placed; // v97: the LIVE placed array (BASE_ITEMS.placed is a copy via slice(), so the harness cannot push fake items through it)
  window.BASE_TEST._ants = ANTS; // v116: the LIVE ants array (harness builds Chris's desk-assignment scenario, then removes it)
  window.BASE_TEST._gens = GENS; // v116: the LIVE generations array (same scenario)
  window.BASE_TEST._hexGrid = HEX_GRID; window.BASE_TEST._clearedCells = clearedCells; window.BASE_TEST._weedPlots = WEED_PLOTS; // v117: LIVE hexagon/plot state (harness weeder-wander scenario, restored after)
  Object.defineProperty(window.BASE_TEST, '_qt', { get: function () { return QT; } }); // v116: the game clock (read-only, for the harness scenario)
  window.BASE_TEST._newGen = function (bx, by) { genN++; var g = { id: genN, stage: 'nursery', phase: 'idle', kids: [], until: 0, growEnd: 0, bx: bx, by: by }; GENS.push(g); return g; }; // v116: harness scenario scaffolding
  window.BASE_TEST._newKid = newKid; // v116: harness scenario scaffolding (real kid objects, removed after)
  window.BASE_TEST._fogMaskToCanvas = fogMaskToCanvas;
  window.BASE_TEST._countFogInHex = countFogInHex;
  window.BASE_TEST._fogDirty = function () { return fogDirty ? { i0: fogDirty.i0, i1: fogDirty.i1, j0: fogDirty.j0, j1: fogDirty.j1, cells: (fogDirty.i1 - fogDirty.i0 + 1) * (fogDirty.j1 - fogDirty.j0 + 1) } : null; };
  window.BASE_TEST._fogDims = function () { return { fw: FOG_FW, fh: FOG_FH, total: FOG_FW * FOG_FH }; };
  window.BASE_TEST.tapQueen = function () { openBrain(QUEEN_ANT); }; // harness: the trusted-tap equivalent (v56: straight to the brain menu)
  window.BASE_TEST.refreshBrainMenu = function () { if (window.BrainMenu3) BrainMenu3.refresh(); };
  Object.defineProperty(window.BASE_TEST, 'brainMenu', {
    get: function () {
      if (!window.BrainMenu3 || !BrainMenu3.isOpen) return null;
      var c = BrainMenu3.current;
      var panel = BrainMenu3.root.querySelector('.bm3-panel');
      var panelRows = null;
      if (panel && !panel.hidden) {
        panelRows = { title: (panel.querySelector('.bm3-panel-title') || {}).textContent || '', rows: Array.prototype.slice.call(panel.querySelectorAll('.bm3-row')).map(function (r) { return { n: (r.querySelector('b') || {}).textContent || '', v: (r.querySelector('span') || {}).textContent || '' }; }) };
      }
      return { name: c.name, lvl: c.lvl, ideas: c.ideas, counts: colonyCounts(), seedMoney: BR.coins, food: Math.round(MV.food), water: Math.round(MV.water), panel: panelRows };
    }
  });
  // v57: the game-screen roster panel (NP5 #rosterWin) — null while closed.
  Object.defineProperty(window.BASE_TEST, 'rosterWin', {
    get: function () {
      if (typeof rosterWin === 'undefined' || !rosterWin || rosterWin.hidden) return null;
      var body = rosterWin.querySelector('.bm3-panel-body');
      return { title: (rosterWin.querySelector('.bm3-panel-title') || {}).textContent || '', rows: Array.prototype.slice.call(body.querySelectorAll('.bm3-row')).map(function (r) { return { n: (r.querySelector('b') || {}).textContent || '', v: (r.querySelector('span') || {}).textContent || '' }; }) };
    }
  });
  Object.defineProperty(window.BASE_TEST, 'seedMoney', { get: function () { return seedBalance(); } }); // v97: the displayed seed money is the wallet (BR.coins + bank), not just BR.coins

  renderMenu();

  // TEST-ONLY ?start=downstairs / ?checkpoint=2 / ?checkpoint=3 / ?checkpoint=4 / ?checkpoint=5 / ?checkpoint=6: skip the (LOCKED) opening to the exact real arrival state.
  // ?checkpoint=2 is Chris's Checkpoint 2 test link: straight underground, menu open, ready to place.
  // ?checkpoint=3 is the same for checkpoint 3 testing.
  // ?checkpoint=4 is the same for checkpoint 4 testing, PLUS the trade-school
  // prerequisites (setupTradeTest): a grown-up ant at a desk, the trade tab open.
  // ?checkpoint=5 is the same for checkpoint 5 testing, PLUS the trade-school
  // prerequisites AND 8 brains already collected (setupCp5Test): the queen
  // rests on her bed, so the 120 s brain timer runs and the next brain bubble
  // (tap = 9 brains) brings the squirrel. No save exists, so a reload starts
  // over at 8 brains again — the squirrel replays once per session.
  // ?checkpoint=6 is the same for checkpoint 6 testing, PLUS 9 brains
  // already collected (setupCp6Test): the next brain bubble (tap = 10
  // brains) opens the idea game. The squirrel scene itself is skipped —
  // cp6 marks it done and puts the acorn on the bank hex (cp6.js,
  // ?checkpoint=6 shortcut), so the test starts with the acorn on the
  // surface and 9 brains.
  function setupTradeTest() {
    // CHECKPOINT 4 test shortcut (Chris, Nov 17): start with the
    // prerequisites already met, so checkpoint 4 can be tested WITHOUT
    // playing through checkpoints 1-3. The bed is built (the queen's home,
    // so she walks to the globe and builds it); the desks are built and
    // each is occupied by a grown ant (the drawer rule: he leaves it for
    // the next thing once it is built). Nothing here touches checkpoints 1-3.
    // v47 (Chris, Nov 18): the shortcut covers the WHOLE trade school
    // section — THREE grown ants, one per trade (miner -> scout ->
    // soldier), each waiting at his own desk, so Chris can build the globe,
    // then the easel, then the dumbbell in one test session, without laying
    // eggs or waiting for kids to grow up. The unlock order is unchanged
    // (globe -> easel -> dumbbell, each offered after the previous is
    // built); tryAssignTrade sends the first waiting ant to the first free
    // trade with no worker yet, so the ants go off in order.
    bedGate = true; // she is settled on the bed
    parkUnlocked = true; schoolUnlocked = true; firstSlidePass = true; // the park and school tabs are open already
    tradeUnlocked = true;
    queenFree = true; // v57 (Chris, Nov 21): the ?checkpoint=4/5 shortcut
    // simulates the post-placement state (bed + desks already built), so the
    // QN system must take over from load. Before this, queenFree stayed false
    // until the player's FIRST placement — and index.html's drawUnderground
    // overwrites queen.x/y to the spiral every frame while !BASE_QUEEN.free,
    // and stepFrame (the brain timer) never runs. That is why the
    // ?checkpoint=5 shortcut never started on his phone: the queen stood at
    // the spiral, no countdown showed, and his first placement used to reset
    // BR.t to 0 (v100: the timer now PAUSES instead of resetting, so a
    // placement no longer restarts the counter). Test shortcuts only;
    // normal play is untouched (queenFree still flips on first placement).
    var bed = { uid: nextUid++, id: 'leafbed', cx: 2790, floorY: 5050, w: 27.34, building: false, t0: 0, cost: 0 };
    placed.push(bed);
    QN.home = { x: 2790, y: 5050 - itemH(itemById('leafbed')) * 0.175 }; QN.homeUid = bed.uid; QN.settled = true;
    genN++;
    var g = { id: genN, stage: 'kidschool', phase: 'done', kids: [], until: 0, growEnd: 0, bx: 2835, by: 5060 };
    GENS.push(g);
    // Three desks inside the entrance hexagon (centre 2812,5039, w 136.86):
    // bottom-right, left-middle, top-right — spread out, none overlapping
    // the bed (2790,5050) or each other.
    var deskSpots = [[2835, 5060], [2770, 5020], [2840, 5000]];
    for (var di = 0; di < deskSpots.length; di++) {
      var desk = { uid: nextUid++, id: 'desk', cx: deskSpots[di][0], floorY: deskSpots[di][1], w: 12.5, building: false, t0: 0, cost: 0 };
      placed.push(desk);
      var a = newKid(g, desk.cx, desk.floorY);
      a.m = 1; a.state = 'idle'; a.schooled = true; a.rode = true; a.toSchool = false; a.schoolDesk = desk.uid;
    }
    activeTab = 'trade';
    renderMenu(); // first render: the v101 auto-open fires (everything is "fresh" on the first render) and flips the tab to the queen's, fresh[0] being the leaf bed
    activeTab = 'trade'; // v106: the shortcut starts on the trade tab — set it AFTER that first render
    renderMenu(); // second render: nothing is fresh any more, so the tab stays. Real play is untouched (this shortcut only runs with ?checkpoint=4).
  }
  function setupCp5Test() {
    // CHECKPOINT 5 test shortcut: the whole checkpoint 4 test setup (bed,
    // three grown ants at desks, trade school open) PLUS 8 brains already
    // collected, so the squirrel is one brain-bubble tap away. The brain
    // timer itself is untouched (120 s, bed-only) except that the shortcut
    // starts it at 110 s elapsed (v55: 10 s left) — she rests on the bed and
    // the bubble appears ~10 s in, exactly as in the real flow.
    setupTradeTest();
    BR.brains = 8; BR.t = 110; BR.ready = false; // v55 (Chris, Nov 21): the
    // ?checkpoint=5 test shortcut starts with only 10 s left on the 120 s
    // timer, so the bubble appears ~10 s in — he is testing specific things
    // and does not want to wait the full 2 minutes. Test shortcut ONLY; the
    // normal 120 s timer is unchanged everywhere else.
    // v54: she is ALREADY resting on the bed (the real flow settles her there
    // when the bed is built — the shortcut must match that end state, or the
    // 120 s brain timer never runs: atHome() needs her within 2 units of home
    // and nothing sends her home while idle). Without this she stands at the
    // spiral and the 9th brain never comes from just waiting.
    queen.x = QN.home.x; queen.y = QN.home.y;
  }
  function setupCp6Test() {
    // CHECKPOINT 6 test shortcut: the whole checkpoint 5 test setup (bed,
    // three grown ants at desks, trade school open) PLUS 9 brains already
    // collected, so the 10th brain bubble (10 s away, BR.t=110) opens the
    // idea game. The squirrel scene itself is skipped — cp6 marks it done
    // and puts the acorn on the bank hex (cp6.js, ?checkpoint=6 shortcut).
    setupCp5Test();
    BR.brains = 9; BR.t = 110; BR.ready = false;
    queen.x = QN.home.x; queen.y = QN.home.y;
  }
  // ===================== v198 SAVE SYSTEM (Chris, Dec 25) =====================
  // New Game / Continue on the start screen. Autosave to localStorage.
  // Graph serializer: shared/circular refs (ant.gen, gen.kids, slot.p,
  // team.leader/members, SCOUT_LEAD...) keep identity via $id/$ref.
  // Functions, DOM nodes and Images are dropped (callbacks are rebuilt by
  // the sanitize pass; transient UI/animation state restarts clean).
  // All game timers run on QT (queen clock, seconds) — QT is saved and
  // restored, so every until/arrT/t0 deadline resumes exactly.
  var SAVE_KEY = 'antColonySaveV1', SAVE_VERSION = 1;
  var saveEnabled = false, saveExactSfm = false;
  function saveEnc(v, seen, nextId) {
    if (v === null || v === undefined) return null;
    var t = typeof v;
    if (t === 'number') return isFinite(v) ? v : { $num: String(v) };
    if (t === 'string' || t === 'boolean') return v;
    if (t === 'function') return null;
    if (v.nodeType || (typeof HTMLImageElement !== 'undefined' && v instanceof HTMLImageElement)) return null;
    if (seen.has(v)) return { $ref: seen.get(v) };
    var id = nextId.n++; seen.set(v, id);
    if (v instanceof Set) return { $id: id, $set: Array.from(v).map(function (x) { return saveEnc(x, seen, nextId); }) };
    if (Array.isArray(v)) return { $id: id, $a: v.map(function (x) { return saveEnc(x, seen, nextId); }) };
    var o = { $id: id };
    for (var k in v) { if (k === 'cb') continue; var e = saveEnc(v[k], seen, nextId); if (e !== null || v[k] === null) o[k] = e; }
    return o;
  }
  function saveDec(v, byId) {
    if (v === null || typeof v !== 'object') return v;
    if (v.$num !== undefined) return v.$num === 'Infinity' ? Infinity : v.$num === '-Infinity' ? -Infinity : NaN;
    if (v.$ref !== undefined) return byId[v.$ref];
    if (v.$set) { var s = new Set(); byId[v.$id] = s; v.$set.forEach(function (x) { s.add(saveDec(x, byId)); }); return s; }
    if (v.$a) { var a = []; byId[v.$id] = a; v.$a.forEach(function (x) { a.push(saveDec(x, byId)); }); return a; }
    var o = {}; if (v.$id !== undefined) byId[v.$id] = o;
    for (var k in v) { if (k === '$id') continue; o[k] = saveDec(v[k], byId); }
    return o;
  }
  function saveRle(a) { var out = [], i = 0; while (i < a.length) { var v = a[i], n = 1; while (i + n < a.length && a[i + n] === v) n++; out.push(v, n); i += n; } return out; }
  function saveUnrle(rle, a) { if (!rle) return false; var i = 0; for (var j = 0; j + 1 < rle.length; j += 2) { var v = rle[j], n = rle[j + 1]; for (var k = 0; k < n && i < a.length; k++) a[i++] = v; } return i >= a.length; }
  function saveCollect() {
    var root = {
      bedGate: bedGate, parkUnlocked: parkUnlocked, firstSlidePass: firstSlidePass,
      tradeUnlocked: tradeUnlocked, storageUnlocked: storageUnlocked, storageIdeaSched: storageIdeaSched,
      revealedRooms: revealedRooms, roomIdeaRemaining: roomIdeaRemaining, roomIdeaDone: roomIdeaDone,
      roomIdeaSched: roomIdeaSched, fullMetersPaid: fullMetersPaid, TRAINED: TRAINED,
      placed: placed, everBuilt: everBuilt, paidRoomsBuilt205: paidRoomsBuilt205, nextUid: nextUid,
      QN: QN, QT: QT, queenFree: queenFree, runningScriptId: runningScriptId, pendingScripts: pendingScripts,
      BR: BR, roomTimers: roomTimers, basketJob: basketJob, basketQueue: basketQueue, firstPlayHatch: firstPlayHatch,
      GENS: GENS, ANTS: ANTS, genN: genN, antN: antN,
      TRAIN_COUNT: TRAIN_COUNT, RIDE_COUNT: RIDE_COUNT, STUDY_COUNT: STUDY_COUNT, minedCount: minedCount,
      MINER_TEAMS: MINER_TEAMS, minerTeamSeq: minerTeamSeq,
      scoutDiscovered: scoutDiscovered, scoutScoutsHome: scoutScoutsHome, scoutSeedsFound: scoutSeedsFound,
      scoutCoinsEarned: scoutCoinsEarned, scoutFirstSeed: scoutFirstSeed, scoutFinderHeld: scoutFinderHeld,
      SCOUT_SMALL: SCOUT_SMALL, SCOUT_LEAD: SCOUT_LEAD, SCOUT_TEAMS: SCOUT_TEAMS, scoutTeamSeq: scoutTeamSeq,
      PHER_TRAILS: PHER_TRAILS, SUPPLY_SEEDS: SUPPLY_SEEDS, SEED_MESS: SEED_MESS, SEED_PILES: SEED_PILES,
      WEED_PLOTS: WEED_PLOTS, weedPlotN: weedPlotN, starveNextDeath: starveNextDeath, MV: MV,
      buildQueue: buildQueue, activeBuild: activeBuild, clearedCells: clearedCells,
      schoolUnlocked: schoolUnlocked, activeTab: activeTab,
      queenLvl: QUEEN_ANT.lvl, brainById: brainById, brainNameN: brainNameN,
      giants: SCOUT_GIANTS.map(function (g) { return { id: g.id, gone: !!g.gone, trailStarted: !!g.trailStarted, trailLaid: !!g.trailLaid }; }),
      moveFrom: moveFrom, sfOn: sfOn,
      fogRle: fogReady ? saveRle(fogMask) : null, sfmRle: saveRle(SFM),
      idx: (typeof state !== 'undefined') ? {
        state: state, spp: spp, lookX: lookX, lookY: lookY,
        queen: { x: queen.x, y: queen.y }, emerged: !!emerged
      } : null,
      cp5: (window.cp5 && window.cp5.debug) ? {
        done: !!window.cp5.debug.C5.done, sqState: window.cp5.sq.state,
        sqHex: window.cp5.sq.hex, sqOff: window.cp5.sq.off
      } : null,
      bank: (window.cp6 && window.cp6.bank) ? {
        built: window.cp6.bank.built, acorn: window.cp6.bank.acorn, hex: window.cp6.bank.hex,
        x: window.cp6.bank.x, y: window.cp6.bank.y, t: window.cp6.bank.t,
        ready: window.cp6.bank.ready, builtT: window.cp6.bank.builtT,
        ideaBank: !!(window.cp6.idea && window.cp6.idea.bank),
        builtOnce: !!window.cp6.debug.C6.builtOnce, money: window.cp6.debug.C6.money || 0,
        insideIds: (window.cp6.debug.C6.inside || []).map(function (a) { return a && a.id; }),
        transitIds: (window.cp6.debug.C6.transit || []).map(function (a) { return a && a.id; })
      } : null,
      sound: (window.ANT_SOUND && window.ANT_SOUND.state) ? {
        musicOn: window.ANT_SOUND.state.musicOn, fieldOn: window.ANT_SOUND.state.fieldOn,
        beenUnderground: window.ANT_SOUND.state.beenUnderground, musicAutoDone: window.ANT_SOUND.state.musicAutoDone
      } : null
    };
    return { saveVersion: SAVE_VERSION, savedAt: Date.now(), root: saveEnc(root, new Map(), { n: 1 }) };
  }
  function saveSanitize() {
    // Drop in-flight walk callbacks: walking ants go idle and the normal
    // assignment logic re-picks their next job (job/assignment fields kept).
    autoWalkTasks = [];
    for (var uid in roomTimers) { if (roomTimers[uid]) { roomTimers[uid].walkTask = null; roomTimers[uid].autoAt = null; } }
    ANTS.forEach(function (a) {
      a.cb = null;
      if (a.state === 'walk') { a.state = 'idle'; a.path = []; }
      if (a.roomJob && (a.roomJob.phase === 'autoWalk' || a.roomJob.phase === 'autoWait')) {
        a.roomJob.phase = 'station'; a.roomJob.until = QT + 3; a.state = 'roomwork'; a.path = [];
      }
    });
    QN.cb = null;
    if (QN.mode === 'walk' || QN.mode === 'act') { QN.mode = 'idle'; QN.path = []; QN.busy = false; }
    basketJob = null; // queen basket trip cancels; bubble re-shows, queue kept
    mode = 'idle'; carryId = null; ghost = null; moveFrom = null; menuDrag = null; eraseMode = false;
    if (window.BASE_PLACING !== undefined) window.BASE_PLACING = false;
    storageIdeaGame = null; roomIdeaGame = null; // idea minigame restarts via sched flags
    // Rebuild fog masks from saved cell/tile sets (masks themselves are
    // ~1.4 MB of derived pixels — not stored).
    try {
      for (var k in clearedCells) { var c = hexCellByKey(k); if (c && window.BASE_FOG) BASE_FOG.clearHex(c.x, c.y, HEXW); }
    } catch (e) {}
    try {
      if (!saveExactSfm) { SFM.fill(255); scoutClearHomeTile();
      scoutDiscovered.forEach(function (kk) { var p = kk.split(','); scoutTileDone(+p[0], +p[1]); }); }
      sfDirty = true;
    } catch (e) {}
    qLastNow = 0; lastDrainNow = 0; // no time jump / meter drain for time away
  }
  function saveRestore(data) {
    if (!data || data.saveVersion !== SAVE_VERSION || !data.root) return false;
    var r = saveDec(data.root, {});
    bedGate = r.bedGate; parkUnlocked = r.parkUnlocked; firstSlidePass = r.firstSlidePass;
    tradeUnlocked = r.tradeUnlocked; storageUnlocked = r.storageUnlocked; storageIdeaSched = r.storageIdeaSched;
    revealedRooms = r.revealedRooms || {}; roomIdeaRemaining = r.roomIdeaRemaining || [];
    roomIdeaDone = r.roomIdeaDone || {}; roomIdeaSched = r.roomIdeaSched;
    fullMetersPaid = r.fullMetersPaid; TRAINED = r.TRAINED || TRAINED;
    placed = r.placed || []; everBuilt = r.everBuilt || {}; nextUid = r.nextUid || 1;
    paidRoomsBuilt205 = (r.paidRoomsBuilt205 != null) ? r.paidRoomsBuilt205 : (function () { var n = Math.max(0, (everBuilt.storageroom || 0) - 1); IDEA_ROOMS.concat(['garden']).forEach(function (id) { n += everBuilt[id] || 0; }); return n; })(); // v205 old save: rooms already paid count toward the five
    QN = r.QN || QN; QT = r.QT || 0; queenFree = !!r.queenFree;
    runningScriptId = r.runningScriptId; pendingScripts = r.pendingScripts || [];
    BR = r.BR || BR; roomTimers = r.roomTimers || {};
    basketQueue = r.basketQueue || []; firstPlayHatch = !!r.firstPlayHatch;
    GENS = r.GENS || []; ANTS = r.ANTS || []; genN = r.genN || 0; antN = r.antN || 0;
    TRAIN_COUNT = r.TRAIN_COUNT || TRAIN_COUNT; RIDE_COUNT = r.RIDE_COUNT || {};
    STUDY_COUNT = r.STUDY_COUNT || STUDY_COUNT; minedCount = r.minedCount || 0;
    MINER_TEAMS = r.MINER_TEAMS || []; minerTeamSeq = r.minerTeamSeq || 0;
    scoutDiscovered = (r.scoutDiscovered instanceof Set) ? r.scoutDiscovered : new Set(['0,0']);
    scoutScoutsHome = !!r.scoutScoutsHome; scoutSeedsFound = r.scoutSeedsFound || 0;
    scoutCoinsEarned = r.scoutCoinsEarned || 0; scoutFirstSeed = !!r.scoutFirstSeed;
    scoutFinderHeld = !!r.scoutFinderHeld; SCOUT_SMALL = r.SCOUT_SMALL || [];
    SCOUT_LEAD = r.SCOUT_LEAD || null; SCOUT_TEAMS = r.SCOUT_TEAMS || []; scoutTeamSeq = r.scoutTeamSeq || 0;
    PHER_TRAILS = r.PHER_TRAILS || []; SUPPLY_SEEDS = r.SUPPLY_SEEDS || [];
    SEED_MESS = r.SEED_MESS || []; SEED_PILES = r.SEED_PILES || [];
    WEED_PLOTS = r.WEED_PLOTS || []; weedPlotN = r.weedPlotN || 0;
    starveNextDeath = r.starveNextDeath; MV = r.MV || MV;
    buildQueue = r.buildQueue || []; activeBuild = r.activeBuild;
    clearedCells = r.clearedCells || { '0,-1': true };
    schoolUnlocked = !!r.schoolUnlocked; activeTab = r.activeTab || 'queen';
    if (r.queenLvl != null) QUEEN_ANT.lvl = r.queenLvl; // keep live ideas getter
    if (r.giants) r.giants.forEach(function (g) { for (var i = 0; i < SCOUT_GIANTS.length; i++) if (SCOUT_GIANTS[i].id === g.id) { SCOUT_GIANTS[i].gone = g.gone; SCOUT_GIANTS[i].trailStarted = g.trailStarted; SCOUT_GIANTS[i].trailLaid = g.trailLaid; } });
    if (r.moveFrom && !placed.some(function (p) { return p.uid === r.moveFrom.uid; })) placed.push(r.moveFrom); // carried item back in place, carry cancelled
    sfOn = !!r.sfOn;
    if (r.sfmRle) { saveUnrle(r.sfmRle, SFM); sfDirty = true; saveExactSfm = true; }
    if (r.fogRle) { var applyFog = function () { if (initFog()) { saveUnrle(r.fogRle, fogMask); if (fogDirty) fogDirty.fill(1); } else setTimeout(applyFog, 200); }; applyFog(); }
    brainById = r.brainById || {}; brainNameN = r.brainNameN || 0;
    migrateAntNames202(); // v202: ANT n in an old save gets a real name
    brainNameN = Math.max(brainNameN, Object.keys(brainById).length); // v203
    // v202: saved school/playground slots move onto the picture furniture
    placed.forEach(function (pp) {
      if (!pp.roomSlot) return;
      var room = placedByUid(pp.roomUid); if (!room) return;
      var cc = roomCentre(room);
      if (room.id === 'school' && pp.id === 'desk') {
        var spots202 = [[-20.0, -9.6], [19.8, -9.6], [-29.3, 15.5], [29.5, 15.5]];
        var best = null, bd = 1e18;
        spots202.forEach(function (sp) { var d = Math.hypot(room.cx + sp[0] - pp.cx, cc.y + sp[1] - pp.floorY); if (d < bd) { bd = d; best = sp; } });
        if (best) { pp.cx = room.cx + best[0]; pp.floorY = cc.y + best[1]; }
        pp.hideSlot = true;
      }
      if (room.id === 'playground') pp.hideSlot = (pp.id === 'slide' || pp.id === 'spinningcircle');
    });
    if (r.cp5 && window.cp5) {
      window.cp5.debug.C5.done = !!r.cp5.done;
      window.cp5.sq.state = (r.cp5.sqState === 'pre' || r.cp5.sqState === 'play') ? 'done' : (r.cp5.sqState || 'wait');
      window.cp5.sq.hex = r.cp5.sqHex; window.cp5.sq.off = r.cp5.sqOff;
    }
    if (r.bank && window.cp6) {
      var B = window.cp6.bank;
      B.built = r.bank.built; B.acorn = r.bank.acorn; B.hex = r.bank.hex;
      B.x = r.bank.x; B.y = r.bank.y; B.t = r.bank.t; B.ready = r.bank.ready; B.builtT = r.bank.builtT;
      if (window.cp6.idea) window.cp6.idea.bank = !!r.bank.ideaBank;
      window.cp6.debug.C6.builtOnce = !!r.bank.builtOnce;
      window.cp6.debug.C6.money = r.bank.money || 0;
      var byAntId = {}; ANTS.forEach(function (a) { byAntId[a.id] = a; });
      window.cp6.debug.C6.inside = (r.bank.insideIds || []).map(function (id) { return byAntId[id]; }).filter(Boolean);
      window.cp6.debug.C6.transit = (r.bank.transitIds || []).map(function (id) { return byAntId[id]; }).filter(Boolean);
    }
    if (r.sound && window.ANT_SOUND && window.ANT_SOUND.restore) window.ANT_SOUND.restore(r.sound);
    saveSanitize();
    // v199: idea minigame pending at save time re-triggers (trigger only fires on brain tap otherwise)
    setTimeout(function () {
      try {
        if (BR.brains === 5 && !storageUnlocked && !storageIdeaGame) { storageIdeaSched = false; startStorageIdeaGame(); }
        var ms = [1,3,7,12,14,16,18];
        for (var i = 0; i < ms.length; i++) if (BR.brains === ms[i] && !roomIdeaDone[ms[i]] && !roomIdeaGame) { roomIdeaSched = false; startRoomIdeaGame(ms[i]); }
      } catch (e) {}
    }, 900);
    try { renderMenu(); } catch (e) {}
    try { hudMeters(); } catch (e) {}
    return r.idx || true;
  }
  function savePeek() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      var d = JSON.parse(raw);
      if (!d || d.saveVersion !== SAVE_VERSION || !d.root) return null; // corrupt/newer: fail safe, offer New Game
      return d;
    } catch (e) { return null; }
  }
  function saveNow() {
    if (!saveEnabled) return false;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(saveCollect())); return true; }
    catch (e) { return false; }
  }
  window.BASE_SAVE = {
    has: function () { return !!savePeek(); },
    peek: savePeek,
    enable: function () { saveEnabled = true; },
    saveNow: saveNow,
    wipe: function () { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} },
    serialize: saveCollect,
    restoreFrom: saveRestore,
    load: function () { var d = savePeek(); return d ? saveRestore(d) : false; }
  };
  setInterval(function () { if (saveEnabled && document.visibilityState !== 'hidden') saveNow(); }, 5000);
  if (document.addEventListener) document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') saveNow(); });
  window.addEventListener('pagehide', saveNow);
  window.addEventListener('beforeunload', saveNow);

  if (URLQ.get('start') === 'downstairs' || URLQ.get('checkpoint') === '2' || URLQ.get('checkpoint') === '3' || URLQ.get('checkpoint') === '4' || URLQ.get('checkpoint') === '5' || URLQ.get('checkpoint') === '6') {
    var go = function () {
      if (typeof ready !== 'undefined' && !ready) { setTimeout(go, 40); return; }
      loadBasement();
      if (!basementReady) { setTimeout(go, 40); return; }
      emergeT0 = performance.now() - BC.EMERGE_SECONDS * 1000 - 1; emerged = true; // she already walked out in checkpoint 1; never replay on later descents
      begin('underground');
      if (URLQ.get('checkpoint') === '4') setupTradeTest(); // CHECKPOINT 4: the trade-school prerequisites, ready to test
      if (URLQ.get('checkpoint') === '5') setupCp5Test(); // CHECKPOINT 5: trade-school prerequisites + 8 brains, ready to test
      if (URLQ.get('checkpoint') === '6') setupCp6Test(); // CHECKPOINT 6: trade-school prerequisites + 9 brains, ready to test
      // Snap the camera to the real arrival view. The descending transition
      // does this in the real flow; the hook skips it, so without this the
      // camera stays at the start view and placed items sit off-screen.
      if (window.openingDemo) {
        window.openingDemo.setView({ lookX: BC.SPIRAL_W.x, lookY: BC.SPIRAL_W.y });
      }
    };
    go();
  }
})();
