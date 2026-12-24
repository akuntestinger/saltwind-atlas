'use strict';
/* Pell on foot: eight-direction walking with a little weight, sprinting,
   wading and slow swimming, and a hand lantern that follows the mouse.
   Terrain sets the pace, so the sandbar at low tide really is a road. */

SA.footSpeedOn = function footSpeedOn(terrain) {
  switch (terrain) {
    case 'pier': return 168;
    case 'grass': return 152;
    case 'sand': case 'sandbar': return 138;
    case 'salt': return 144;
    case 'rock': return 118;
    case 'mangrove': return 112;
    case 'shallows': return 82;
    case 'reef': return 58;
    default: return 52;   // deep water: swimming
  }
};

SA.updatePellOnFoot = function updatePellOnFoot(dt) {
  var G = SA.G, p = G.pell, keys = SA.keys;
  var ix = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  var iy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
  var len = Math.sqrt(ix * ix + iy * iy);
  var terrain = SA.terrainAt(p.x, p.y);
  p.swimming = (terrain === 'deep' || terrain === 'reef');
  var speed = SA.footSpeedOn(terrain);
  if (keys.sprint && !p.swimming) speed *= 1.55;
  var tx = 0, ty = 0;
  if (len > 0) { tx = ix / len * speed; ty = iy / len * speed; }
  var blend = 1 - Math.pow(0.0001, dt);   // snappy but weighted
  p.vx = SA.lerp(p.vx, tx, blend);
  p.vy = SA.lerp(p.vy, ty, blend);
  var nx = p.x + p.vx * dt;
  var ny = p.y + p.vy * dt;
  if (!SA.blockedByBuilding(nx, p.y)) p.x = nx;
  if (!SA.blockedByBuilding(p.x, ny)) p.y = ny;
  p.x = SA.clamp(p.x, 30, SA.WORLD_W - 30);
  p.y = SA.clamp(p.y, 30, SA.WORLD_H - 30);
  var movingSpeed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
  p.moving = movingSpeed > 14;
  if (p.moving) {
    p.walkPhase += dt * movingSpeed * 0.055;
    if (Math.abs(p.vx) > 12) p.face = p.vx > 0 ? 1 : -1;
    if (!p.swimming && Math.random() < dt * 7) {
      G.footprints.push({ x: p.x, y: p.y + 4, t: 0 });
      if (G.footprints.length > 60) G.footprints.shift();
    }
  }
  if (p.jumpT > 0) p.jumpT = Math.max(0, p.jumpT - dt * 2.4);
  /* The hand lantern leans toward the mouse. */
  var mouseWorld = SA.screenToWorld(SA.mouse.x, SA.mouse.y);
  p.aimAngle = Math.atan2(mouseWorld.y - p.y, mouseWorld.x - p.x);
};

SA.blockedByBuilding = function blockedByBuilding(x, y) {
  for (var i = 0; i < SA.HOUSES.length; i++) {
    var h = SA.HOUSES[i];
    if (Math.abs(x - h.x) < h.w * 0.42 && y > h.y - h.h * 0.55 && y < h.y + 14) return true;
  }
  if (SA.dist(x, y, 1230, 848) < 30) return true;    // lighthouse tower
  if (SA.dist(x, y, 648, 392) < 52) return true;     // observatory dome
  if (SA.dist(x, y, 1872, 452) < 44) return true;    // chapel
  if (SA.dist(x, y, 398, 1008) < 26) return true;    // windmill
  return false;
};

SA.pellHop = function pellHop() {
  var p = SA.G.pell;
  if (!SA.G.sailing && p.jumpT === 0 && !p.swimming) p.jumpT = 1;
};
