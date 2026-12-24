'use strict';
/* Saltwind Atlas: Pell sails Mothwing around Vessra, relighting the
   tide lanterns before the Long Dusk. Boot and fixed-step loop. */
var SA = window.SA = window.SA || {};

SA.newGameState = function newGameState() {
  return {
    mode: 'title',            // title | play | atlas | pause | win
    time: 0,                  // seconds since this run began
    dayT: 0.32,               // 0..1 day cycle; 0.32 is golden morning
    pell: { x: 735, y: 1142, vx: 0, vy: 0, face: 1, walkPhase: 0, moving: false,
            swimming: false, jumpT: 0, lanternOn: true, aimAngle: -0.6 },
    skiff: { x: 800, y: 1198, vx: 0, vy: 0, heading: -0.7, sailTrim: 0,
             anchored: true, heel: 0, shake: 0, bigSail: false, towing: false },
    sailing: false,
    camera: { x: 900, y: 1050, zoomIndex: 0, peekX: 0, peekY: 0 },
    questStage: 0,            // 0..7, see quest-chain.js
    lanternsLit: {},          // lantern id -> true
    shellsFound: {},          // shell index -> true
    fragmentsFound: 0,
    hasBell: false, bellDelivered: false, fisherRescued: false,
    waypoint: null,           // player-set course marker {x,y} or null
    dialogue: null,           // active dialogue box or null
    prompt: '',               // contextual E prompt text
    toast: '', toastT: 0,     // short centre-screen message
    charted: null,            // fog-of-war grid, built by full-chart-map-screen.js
    discovered: {},           // landmark id -> true once seen up close
    wake: [], footprints: [], particles: [], gulls: [],
    windAngle: -2.25,         // radians; direction the wind blows toward
    tidePhase: 0.8,           // radians; drives the tide cycle
    audioStarted: false, muted: false,
    startedAt: 0, finishedIn: 0,
    shotMode: 0
  };
};

SA.G = SA.newGameState();
SA.canvas = null;
SA.ctx = null;
SA.viewW = 1280;
SA.viewH = 800;

SA.startGame = function startGame() {
  SA.canvas = document.getElementById('sea-chart-canvas');
  SA.ctx = SA.canvas.getContext('2d');
  SA.buildHeightfield();
  SA.prerenderTerrain();
  SA.initChartGrid();
  SA.bindInput();
  SA.resizeCanvas();
  window.addEventListener('resize', SA.resizeCanvas);
  var shot = SA.readShotParameter();
  if (shot > 0) {
    SA.loadShotState(shot);
  } else {
    SA.loadProgress();
    SA.snapCameraToPell();
  }
  SA.lastFrameMs = performance.now();
  SA.accumulator = 0;
  requestAnimationFrame(SA.frameLoop);
};

SA.resizeCanvas = function resizeCanvas() {
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  SA.viewW = window.innerWidth;
  SA.viewH = window.innerHeight;
  SA.canvas.width = Math.round(SA.viewW * dpr);
  SA.canvas.height = Math.round(SA.viewH * dpr);
  SA.dpr = dpr;
};

SA.frameLoop = function frameLoop(nowMs) {
  requestAnimationFrame(SA.frameLoop);
  var dt = Math.min((nowMs - SA.lastFrameMs) / 1000, 0.1);
  SA.lastFrameMs = nowMs;
  SA.accumulator += dt;
  var step = 1 / 60;
  var guard = 0;
  while (SA.accumulator >= step && guard < 5) {
    SA.fixedStepUpdate(step);
    SA.accumulator -= step;
    guard++;
  }
  if (SA.accumulator > step) SA.accumulator = 0;
  SA.renderFrame();
};

SA.fixedStepUpdate = function fixedStepUpdate(dt) {
  var G = SA.G;
  if (G.mode === 'pause' || G.mode === 'win') return;
  G.time += dt;
  if (G.shotMode > 0) {
    /* A staged photograph: water, gulls and foam live; actors hold still. */
    SA.updateParticlesAndGulls(dt);
    SA.updatePrompt();
    return;
  }
  SA.updateTideAndWind(dt);
  if (G.mode === 'play') {
    G.dayT = (G.dayT + dt / 420) % 1;   // a full day in seven minutes
    if (G.dialogue) {
      /* the world waits while Pell talks */
    } else if (G.sailing) {
      SA.updateMothwingSailing(dt);
    } else {
      SA.updatePellOnFoot(dt);
    }
    SA.updateQuestWatchers(dt);
    SA.revealChartedWaters();
    SA.checkLandmarkDiscovery();
  }
  SA.followCameraWithLookahead(dt);
  SA.updateParticlesAndGulls(dt);
  if (G.toastT > 0) G.toastT -= dt;
  SA.updatePrompt();
};

SA.renderFrame = function renderFrame() {
  var ctx = SA.ctx, G = SA.G;
  ctx.setTransform(SA.dpr, 0, 0, SA.dpr, 0, 0);
  SA.drawOceanAndIslands(ctx);
  SA.drawRouteLineAndBuoys(ctx);
  SA.drawObjectiveBeam(ctx);
  SA.drawWorldObjectsSortedByDepth(ctx);
  SA.drawParticlesAndGulls(ctx);
  SA.drawDuskOverlayAndLanternGlow(ctx);
  if (G.mode === 'atlas') {
    SA.drawAtlasMap(ctx);
  } else {
    SA.drawQuestCard(ctx);
    SA.drawCompassRibbon(ctx);
    SA.drawMinimap(ctx);
    SA.drawWindRoseAndTideGauge(ctx);
    SA.drawContextPrompt(ctx);
    SA.drawDialogueBox(ctx);
    SA.drawToast(ctx);
  }
  if (G.mode === 'title') SA.drawTitleScreen(ctx);
  if (G.mode === 'pause') SA.drawPauseHelp(ctx);
  if (G.mode === 'win') SA.drawWinScreen(ctx);
};

SA.beginVoyage = function beginVoyage() {
  var G = SA.G;
  if (G.mode !== 'title') return;
  G.mode = 'play';
  G.startedAt = G.time;
  SA.startAmbientAudio();
  SA.showToast('Talk to Saro on the dock — press E');
};

SA.restartVoyage = function restartVoyage() {
  var shot = SA.G.shotMode;
  SA.G = SA.newGameState();
  SA.G.shotMode = shot;
  SA.initChartGrid();
  SA.G.mode = 'play';
  SA.G.startedAt = 0;
  SA.snapCameraToPell();
  SA.clearProgress();
  SA.showToast('A fresh chart, a fair wind.');
};

SA.showToast = function showToast(text) {
  SA.G.toast = text;
  SA.G.toastT = 3.6;
};

document.addEventListener('DOMContentLoaded', SA.startGame);
