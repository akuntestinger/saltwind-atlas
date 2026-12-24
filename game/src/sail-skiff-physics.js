'use strict';
/* Mothwing under sail: heading and velocity are separate, so the skiff
   carries way through a turn and drifts sideways before the keel bites.
   Wind angle sets the drive, currents set the drift, reef water drags and
   shakes the hull, and towing Bram's boat slows everything down. */

SA.skiffSpeedKnots = function skiffSpeedKnots() {
  var s = SA.G.skiff;
  return Math.sqrt(s.vx * s.vx + s.vy * s.vy) / 34;
};

SA.updateMothwingSailing = function updateMothwingSailing(dt) {
  var G = SA.G, s = G.skiff, keys = SA.keys;
  var speedNow = Math.sqrt(s.vx * s.vx + s.vy * s.vy);
  /* Rudder: A/D or arrows turn; a fast boat turns wide, a slow one barely. */
  var turnInput = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  var turnRate = 1.55 * SA.clamp(speedNow / 150, 0.25, 1);
  if (keys.sprint) turnRate *= 0.62;          // full sail, wide turns
  s.heading += turnInput * turnRate * dt;
  /* Sail trim: W lets the sheet out, S hauls it in; Shift is full canvas. */
  if (keys.up) s.sailTrim = SA.clamp(s.sailTrim + dt * 0.9, 0, 1);
  if (keys.down) s.sailTrim = SA.clamp(s.sailTrim - dt * 1.2, 0, 1);
  if (keys.sprint) s.sailTrim = SA.clamp(s.sailTrim + dt * 1.6, 0, 1);
  if (keys.anchor) s.sailTrim = SA.clamp(s.sailTrim - dt * 2.2, 0, 1);
  s.anchored = s.sailTrim < 0.03 && speedNow < 12;

  var power = SA.sailPowerForHeading(s.heading);
  var maxSpeed = (s.bigSail ? 292 : 238) * power * s.sailTrim;
  if (s.towing) maxSpeed *= 0.52;
  var reef = SA.reefDepthAt(s.x, s.y);
  var terrain = SA.terrainAt(s.x, s.y);
  var aground = (terrain === 'sandbar' || terrain === 'shallows') && reef > 0.3;
  if (reef > 0.45) maxSpeed *= 1 - (reef - 0.45) * 0.9;
  if (aground) {
    maxSpeed *= 0.35;
    s.shake = Math.min(1, s.shake + dt * 3);
    if (speedNow > 60 && Math.random() < dt * 2) SA.playReefScrape();
  } else {
    s.shake = Math.max(0, s.shake - dt * 2);
  }

  var driveX = Math.cos(s.heading) * maxSpeed;
  var driveY = Math.sin(s.heading) * maxSpeed;
  var grip = 1 - Math.pow(0.02, dt);          // keel bite: drift decays
  s.vx = SA.lerp(s.vx, driveX, grip * 0.55);
  s.vy = SA.lerp(s.vy, driveY, grip * 0.55);
  if (keys.anchor) { s.vx *= Math.pow(0.12, dt); s.vy *= Math.pow(0.12, dt); }
  var current = SA.currentAt(s.x, s.y);
  var nx = s.x + (s.vx + current.x) * dt;
  var ny = s.y + (s.vy + current.y) * dt;
  if (SA.isSailable(nx, s.y)) s.x = nx; else { s.vx *= 0.35; s.shake = Math.min(1, s.shake + 0.5); }
  if (SA.isSailable(s.x, ny)) s.y = ny; else { s.vy *= 0.35; s.shake = Math.min(1, s.shake + 0.5); }
  s.x = SA.clamp(s.x, 40, SA.WORLD_W - 40);
  s.y = SA.clamp(s.y, 40, SA.WORLD_H - 40);
  s.heel = SA.lerp(s.heel, SA.clamp(power * s.sailTrim, 0, 1) * (turnInput * 0.3 + 0.7), dt * 2);

  /* Pell rides in the stern sheets, visible, scarf flying. */
  G.pell.x = s.x - Math.cos(s.heading) * 16;
  G.pell.y = s.y - Math.sin(s.heading) * 16;
  G.pell.face = Math.cos(s.heading) >= 0 ? 1 : -1;
  G.pell.swimming = false;

  SA.tackingAgainstWind(dt);
  SA.towStrandedFisher(dt);
  SA.spawnWakeFoam(dt);
};

SA.tackingAgainstWind = function tackingAgainstWind(dt) {
  var s = SA.G.skiff;
  if (SA.isPointingIntoWind(s.heading) && s.sailTrim > 0.25) {
    if (!SA.G.toast || SA.G.toastT <= 0) {
      SA.showToast('In irons — the sail flaps. Turn away, then zigzag upwind.');
    }
    s.shake = Math.max(s.shake, 0.25);
  }
};

SA.runAgroundOnReef = function runAgroundOnReef() {
  return SA.reefDepthAt(SA.G.skiff.x, SA.G.skiff.y) > 0.62;
};

/* Bram's boat follows on a towline once Pell has made fast to it. */
SA.fisherBoatPos = { x: 1852, y: 1268, heading: 2.6 };
SA.towStrandedFisher = function towStrandedFisher(dt) {
  var G = SA.G, s = G.skiff, boat = SA.fisherBoatPos;
  if (G.fisherRescued) return;
  if (s.towing) {
    var tx = s.x - Math.cos(s.heading) * 88;
    var ty = s.y - Math.sin(s.heading) * 88;
    boat.x = SA.lerp(boat.x, tx, 1 - Math.pow(0.05, dt));
    boat.y = SA.lerp(boat.y, ty, 1 - Math.pow(0.05, dt));
    boat.heading = SA.angleLerp(boat.heading,
      Math.atan2(s.y - boat.y, s.x - boat.x), dt * 1.6);
    if (SA.dist(boat.x, boat.y, SA.DEEP_WATER_MARK.x, SA.DEEP_WATER_MARK.y) < 130 &&
        SA.reefDepthAt(boat.x, boat.y) < 0.3) {
      s.towing = false;
      G.fisherRescued = true;
      s.bigSail = true;
      SA.lanternChime();
      SA.showToast('Bram floats free! He bends on a bigger sail for Mothwing.');
      if (G.questStage === 4) SA.advanceQuest();
      SA.saveProgress();
    }
  }
};

SA.spawnWakeFoam = function spawnWakeFoam(dt) {
  var G = SA.G, s = G.skiff;
  var speed = Math.sqrt(s.vx * s.vx + s.vy * s.vy);
  if (speed > 26) {
    G.wake.push({
      x: s.x - Math.cos(s.heading) * 34, y: s.y - Math.sin(s.heading) * 34,
      vx: -s.vx * 0.12, vy: -s.vy * 0.12, t: 0, life: 2.6, spread: speed / 60
    });
    if (G.wake.length > 220) G.wake.shift();
  }
  for (var i = G.wake.length - 1; i >= 0; i--) {
    var w = G.wake[i];
    w.t += dt; w.x += w.vx * dt; w.y += w.vy * dt;
    if (w.t > w.life) G.wake.splice(i, 1);
  }
};

SA.boardMothwing = function boardMothwing() {
  var G = SA.G;
  G.sailing = true;
  G.skiff.anchored = false;
  if (G.skiff.sailTrim < 0.55) G.skiff.sailTrim = 0.55;
  SA.showToast('A/D steer · W/S trim the sail · Shift full canvas · Space anchor');
};

SA.stepAshore = function stepAshore() {
  var G = SA.G, s = G.skiff;
  /* Find the nearest dry-ish footing around the skiff. */
  var best = null, bestScore = -1e9;
  for (var a = 0; a < Math.PI * 2; a += Math.PI / 10) {
    for (var r = 34; r <= 96; r += 16) {
      var x = s.x + Math.cos(a) * r, y = s.y + Math.sin(a) * r;
      var score = SA.heightAt(x, y) * 100 - r;
      if (SA.onBrinehomePier(x, y)) score += 400;
      if (score > bestScore) { bestScore = score; best = { x: x, y: y }; }
    }
  }
  G.pell.x = best.x; G.pell.y = best.y;
  G.pell.vx = 0; G.pell.vy = 0;
  G.sailing = false;
  s.sailTrim = 0;
  s.anchored = true;
};
