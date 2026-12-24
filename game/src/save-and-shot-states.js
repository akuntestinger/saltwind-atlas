'use strict';
/* Progress saving, and the four staged ?shot=1..4 states: dockside
   cover, half-charted atlas, Reef Teeth run, dusk salt-flat crossing. */

SA.saveProgress = function saveProgress() {
  var G = SA.G;
  if (G.shotMode > 0) return;
  try {
    window.localStorage.setItem('saltwind-atlas-save', JSON.stringify({
      questStage: G.questStage,
      lanternsLit: G.lanternsLit,
      shellsFound: G.shellsFound,
      fragmentsFound: G.fragmentsFound,
      frag0: !!G.frag0, frag1: !!G.frag1, frag2: !!G.frag2,
      hasBell: G.hasBell, bellDelivered: G.bellDelivered,
      fisherRescued: G.fisherRescued, bigSail: G.skiff.bigSail,
      discovered: G.discovered,
      charted: G.charted ? Array.from(G.charted) : null
    }));
  } catch (err) { /* private mode: sail on without saving */ }
};

SA.loadProgress = function loadProgress() {
  var G = SA.G;
  try {
    var raw = window.localStorage.getItem('saltwind-atlas-save');
    if (!raw) return;
    var saved = JSON.parse(raw);
    if (!saved || typeof saved.questStage !== 'number' || saved.questStage === 0) return;
    G.questStage = saved.questStage;
    G.lanternsLit = saved.lanternsLit || {};
    G.shellsFound = saved.shellsFound || {};
    G.fragmentsFound = saved.fragmentsFound || 0;
    G.frag0 = saved.frag0; G.frag1 = saved.frag1; G.frag2 = saved.frag2;
    G.hasBell = !!saved.hasBell;
    G.bellDelivered = !!saved.bellDelivered;
    G.fisherRescued = !!saved.fisherRescued;
    G.skiff.bigSail = !!saved.bigSail;
    G.discovered = saved.discovered || {};
    if (saved.charted && saved.charted.length === G.charted.length) {
      G.charted = Uint8Array.from(saved.charted);
    }
    /* Never reload into a stage already finished out of order. */
    SA.reconcileQuestStage();
  } catch (err) { /* a torn chart is no chart; start fresh */ }
};

SA.clearProgress = function clearProgress() {
  try {
    window.localStorage.removeItem('saltwind-atlas-save');
  } catch (err) { /* nothing to clear */ }
};

SA.readShotParameter = function readShotParameter() {
  var match = /[?&]shot=([1-4])/.exec(window.location.search || '');
  return match ? parseInt(match[1], 10) : 0;
};

SA.loadShotState = function loadShotState(n) {
  var G = SA.G;
  G.shotMode = n;
  G.mode = 'play';
  G.time = 14;
  if (n === 1) SA.shotCoverDockside();
  else if (n === 2) SA.shotAtlasHalfCharted();
  else if (n === 3) SA.shotSailingTheTeeth();
  else SA.shotDuskObservatory();
  SA.updatePrompt();
};

/* Shot 1 — cover: Pell and Mothwing on the dock, gold course east to
   the lighthouse, arch and Sisters beyond, windmill behind. */
SA.shotCoverDockside = function shotCoverDockside() {
  var G = SA.G;
  G.questStage = 1;
  G.dayT = 0.30;
  G.windAngle = -0.78;               // wind blowing toward the north-east
  G.tidePhase = 0.75;                // high water, Gullspit a distant spit
  G.pell.x = 720; G.pell.y = 1140; G.pell.face = 1;
  G.pell.aimAngle = -0.5;
  G.skiff.x = 812; G.skiff.y = 1202; G.skiff.heading = -0.72;
  G.skiff.sailTrim = 0.72;
  G.sailing = false;
  G.waypoint = null;                 // course line runs to the objective
  G.discovered = { brinehome: true, windmill: true, lighthouse: true };
  SA.revealAround(700, 1120, 520);
  SA.revealAround(1000, 1000, 380);
  G.camera.zoomIndex = 0;
  G.camera.x = 938; G.camera.y = 1015;
  G.gulls = [
    { x: 980, y: 900, vx: 40, phase: 1.2 },
    { x: 1120, y: 820, vx: 36, phase: 3.9 },
    { x: 860, y: 960, vx: 44, phase: 5.1 }
  ];
};

/* Shot 2 — the atlas mid-voyage: two lanterns lit, the north still fog,
   a gold course laid for the Great Conch. */
SA.shotAtlasHalfCharted = function shotAtlasHalfCharted() {
  var G = SA.G;
  G.questStage = 3;
  G.dayT = 0.46;
  G.windAngle = 0.4;
  G.tidePhase = 0.6;
  G.lanternsLit = { lighthouse: true, bellreef: true };
  G.bellDelivered = true;
  G.shellsFound = { 0: true, 2: true, 6: true, 3: true };
  G.sailing = true;
  G.skiff.x = 1362; G.skiff.y = 768; G.skiff.heading = -0.5;
  G.skiff.sailTrim = 0.9;
  G.pell.x = 1362; G.pell.y = 768;
  G.waypoint = { x: 1562, y: 712 };
  G.discovered = {
    brinehome: true, windmill: true, lighthouse: true, arch: true,
    gullspit: true, bellreef: true, reefteeth: true, sisters: true
  };
  SA.revealAround(452, 1140, 405);
  SA.revealAround(1230, 860, 365);
  SA.revealAround(1620, 1062, 365);
  SA.revealAround(1420, 682, 300);
  SA.revealAround(752, 652, 290);
  SA.revealAround(1850, 1270, 265);
  G.mode = 'atlas';
  G.camera.x = 1362; G.camera.y = 768;
};

/* Shot 3 — running across the Reef Teeth, Bram aground ahead. */
SA.shotSailingTheTeeth = function shotSailingTheTeeth() {
  var G = SA.G;
  G.questStage = 4;
  G.dayT = 0.48;
  G.windAngle = 0.16;                // a following wind, blowing east
  G.tidePhase = 0.9;
  G.lanternsLit = { lighthouse: true, bellreef: true, arch: true };
  G.bellDelivered = true;
  G.shellsFound = { 0: true, 2: true, 6: true, 3: true, 4: true };
  G.sailing = true;
  G.skiff.x = 1472; G.skiff.y = 1242;
  G.skiff.heading = 0.12;
  G.skiff.vx = 194; G.skiff.vy = 24;
  G.skiff.sailTrim = 1;
  G.skiff.heel = 0.8;
  G.pell.x = 1456; G.pell.y = 1239; G.pell.face = 1;
  G.waypoint = null;
  G.discovered = { bellreef: true, reefteeth: true, lighthouse: true, arch: true };
  SA.revealAround(1620, 1062, 460);
  SA.revealAround(1820, 1270, 420);
  /* A curving wake from the turn she has just made. */
  G.wake = [];
  for (var i = 0; i < 20; i++) {
    var t = i / 19;
    G.wake.push({
      x: 1472 - 34 - t * 250,
      y: 1242 + Math.sin(t * 2.3) * 52 * t,
      vx: 0, vy: 0, t: t * 2.2, life: 2.6, spread: 2.7
    });
  }
  G.camera.zoomIndex = 1;
  G.camera.x = 1546; G.camera.y = 1205;
  G.gulls = [
    { x: 1600, y: 1010, vx: 38, phase: 0.7 },
    { x: 1900, y: 1120, vx: 42, phase: 2.8 }
  ];
};

/* Shot 4 — dusk salt flat: chart whole, Pell between observatory and
   Great Lantern, gold course ahead of her footprints. */
SA.shotDuskObservatory = function shotDuskObservatory() {
  var G = SA.G;
  G.questStage = 6;
  G.dayT = 0.76;                     // the Long Dusk itself
  G.windAngle = 2.6;
  G.tidePhase = -Math.PI / 2;        // dead low water
  G.lanternsLit = { lighthouse: true, bellreef: true, arch: true, conch: true };
  G.bellDelivered = true;
  G.fisherRescued = true;
  G.skiff.bigSail = true;
  G.fragmentsFound = 3;
  G.frag0 = G.frag1 = G.frag2 = true;
  G.shellsFound = { 0: true, 2: true, 6: true, 3: true, 4: true, 5: true };
  G.sailing = false;
  G.pell.x = 800; G.pell.y = 340; G.pell.face = 1;
  G.pell.lanternOn = true;
  G.pell.aimAngle = -0.64;           // toward the Great Lantern
  G.skiff.x = 688; G.skiff.y = 592; G.skiff.heading = 2.7;
  G.skiff.sailTrim = 0.3;
  G.waypoint = null;                 // course line runs to the objective
  G.discovered = { observatory: true, gullspit: true, arch: true, greatlantern: true };
  SA.revealAround(800, 340, 560);
  SA.revealAround(700, 460, 360);
  /* Footprints from the observatory shore to where she stands. */
  G.footprints = [];
  for (var i = 0; i < 16; i++) {
    var t = i / 15;
    G.footprints.push({
      x: 692 + t * 104 + (i % 2 ? 7 : -7), y: 432 - t * 88, t: (15 - i) * 0.22
    });
  }
  G.camera.zoomIndex = 0;
  G.camera.x = 810; G.camera.y = 330;
  G.gulls = [{ x: 980, y: 430, vx: 34, phase: 4.4 }, { x: 560, y: 300, vx: 38, phase: 1.9 }];
};
