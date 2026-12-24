'use strict';
/* One heightfield drives walking, sailing, minimap, atlas and the
   pre-rendered ground, so the chart always matches the coast. */

SA.LAND_LEVEL = 0.40;    // height at which ground stands clear of the sea
SA.BEACH_LEVEL = 0.30;   // wet sand and wading shallows

SA.buildHeightfield = function buildHeightfield() {
  var rand = SA.seededRandom(20261224);
  SA.noiseGrid = [];
  for (var i = 0; i < 64 * 48; i++) SA.noiseGrid.push(rand());
  SA.placeTreesAndRocks();
};

SA.valueNoise = function valueNoise(x, y) {
  var gx = x / 130, gy = y / 130;
  var ix = Math.floor(gx), iy = Math.floor(gy);
  var fx = gx - ix, fy = gy - iy;
  var sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  function cell(cx, cy) {
    cx = ((cx % 64) + 64) % 64; cy = ((cy % 48) + 48) % 48;
    return SA.noiseGrid[cy * 64 + cx];
  }
  return SA.lerp(
    SA.lerp(cell(ix, iy), cell(ix + 1, iy), sx),
    SA.lerp(cell(ix, iy + 1), cell(ix + 1, iy + 1), sx), sy);
};

SA.heightAt = function heightAt(x, y) {
  var h = -0.30;   // open sea floor
  for (var i = 0; i < SA.ISLANDS.length; i++) {
    var isl = SA.ISLANDS[i];
    var dx = (x - isl.x) / isl.rx, dy = (y - isl.y) / isl.ry;
    var d2 = dx * dx + dy * dy;
    if (d2 < 1) {
      /* A plateau falloff: broad flat island tops, steep shores. */
      var fall = Math.pow(1 - d2, 0.65);
      h += isl.peak * 1.35 * fall;
    }
  }
  h += (SA.valueNoise(x, y) - 0.5) * 0.10;
  return h;
};

SA.biomeAt = function biomeAt(x, y) {
  var best = null, bestScore = -1;
  for (var i = 0; i < SA.ISLANDS.length; i++) {
    var isl = SA.ISLANDS[i];
    var dx = (x - isl.x) / isl.rx, dy = (y - isl.y) / isl.ry;
    var score = isl.peak * (1 - (dx * dx + dy * dy));
    if (score > bestScore) { bestScore = score; best = isl; }
  }
  return best ? best.kind : 'grass';
};

SA.sandbarExposure = function sandbarExposure(x, y) {
  var b = SA.SANDBAR;
  var dx = (x - b.x) / b.rx, dy = (y - b.y) / b.ry;
  var d2 = dx * dx + dy * dy;
  if (d2 >= 1) return 0;
  return 1 - Math.sqrt(d2);   // 1 at the crest, 0 at the edge
};

/* What is underfoot right now, tide included. */
SA.terrainAt = function terrainAt(x, y) {
  if (SA.onBrinehomePier(x, y)) return 'pier';
  var exposure = SA.sandbarExposure(x, y);
  if (exposure > 0) {
    var tide = SA.tideHeight();
    if (exposure > 0.70 + tide * 0.34) return 'sandbar';
    if (exposure > 0.36 + tide * 0.34) return 'shallows';
  }
  var h = SA.heightAt(x, y);
  if (h >= SA.LAND_LEVEL + 0.16) return SA.biomeAt(x, y);
  if (h >= SA.LAND_LEVEL) return 'sand';
  if (h >= SA.BEACH_LEVEL) return 'shallows';
  if (SA.reefDepthAt(x, y) > 0.25) return 'reef';
  return 'deep';
};

SA.onBrinehomePier = function onBrinehomePier(x, y) {
  return x > 636 && x < 786 && y > 1132 && y < 1166;
};

SA.isWalkable = function isWalkable(x, y) {
  var t = SA.terrainAt(x, y);
  return t !== 'deep' && t !== 'reef';
};

SA.isSailable = function isSailable(x, y) {
  return SA.heightAt(x, y) < SA.LAND_LEVEL + 0.02 && !SA.onBrinehomePier(x, y);
};

SA.reefDepthAt = function reefDepthAt(x, y) {
  var depth = 0;
  for (var i = 0; i < SA.REEFS.length; i++) {
    var r = SA.REEFS[i];
    var dx = (x - r.x) / r.rx, dy = (y - r.y) / r.ry;
    var d2 = dx * dx + dy * dy;
    if (d2 < 1) depth = Math.max(depth, 1 - Math.sqrt(d2));
  }
  var h = SA.heightAt(x, y);
  if (h > SA.BEACH_LEVEL - 0.06 && h < SA.LAND_LEVEL) depth = Math.max(depth, 0.55);
  return depth;
};

SA.placeTreesAndRocks = function placeTreesAndRocks() {
  var rand = SA.seededRandom(77123);
  SA.trees = [];
  SA.rocks = [];
  var tries = 0;
  while (SA.trees.length < 340 && tries < 6000) {
    tries++;
    var x = 60 + rand() * (SA.WORLD_W - 120);
    var y = 60 + rand() * (SA.WORLD_H - 120);
    var t = SA.terrainAt(x, y);
    if (t !== 'grass' && t !== 'mangrove') continue;
    if (SA.heightAt(x, y) < SA.LAND_LEVEL + 0.22) continue;
    var clear = true;
    for (var i = 0; i < SA.HOUSES.length; i++) {
      if (SA.dist(x, y, SA.HOUSES[i].x, SA.HOUSES[i].y) < 78) clear = false;
    }
    if (SA.dist(x, y, 452, 1140) < 120) clear = false;   // village green
    if (!clear) continue;
    SA.trees.push({ x: x, y: y, s: 0.75 + rand() * 0.65, kind: t, seed: rand() });
  }
  tries = 0;
  while (SA.rocks.length < 70 && tries < 3000) {
    tries++;
    var rx = 60 + rand() * (SA.WORLD_W - 120);
    var ry = 60 + rand() * (SA.WORLD_H - 120);
    var rt = SA.terrainAt(rx, ry);
    if (rt === 'sand' || rt === 'shallows' || rt === 'rock' || rt === 'salt') {
      SA.rocks.push({ x: rx, y: ry, s: 0.6 + rand() * 1.1, seed: rand() });
    }
  }
};

/* Pre-render the whole archipelago once at one pixel per world unit.
   The camera blits the visible slice each frame, squashed by the oblique
   projection, so the ground costs almost nothing per frame. */
SA.prerenderTerrain = function prerenderTerrain() {
  var c = document.createElement('canvas');
  c.width = SA.WORLD_W; c.height = SA.WORLD_H;
  var g = c.getContext('2d');
  var P = SA.PAL;
  var img = g.createImageData(SA.WORLD_W, SA.WORLD_H);
  var data = img.data;
  var colours = {
    deep: [16, 84, 108], mid: [23, 112, 131], reef: [46, 196, 182],
    shallow: [53, 184, 166], sand: [242, 212, 146], wetSand: [227, 188, 114],
    grass: [127, 176, 105], grassDark: [93, 145, 83],
    mangrove: [45, 106, 79], mangroveDark: [30, 77, 56],
    salt: [243, 236, 222], saltBand: [226, 203, 166], rock: [141, 133, 119]
  };
  for (var y = 0; y < SA.WORLD_H; y += 2) {
    for (var x = 0; x < SA.WORLD_W; x += 2) {
      var h = SA.heightAt(x, y);
      var n = SA.valueNoise(x * 2.7, y * 2.7);
      var col;
      if (h >= SA.LAND_LEVEL) {
        var biome = SA.biomeAt(x, y);
        if (h < SA.LAND_LEVEL + 0.13) col = colours.sand;
        else if (biome === 'salt') col = (Math.floor(h * 6 + n) % 2 === 0) ? colours.salt : colours.saltBand;
        else if (biome === 'mangrove') col = n > 0.52 ? colours.mangrove : colours.mangroveDark;
        else if (biome === 'rock') col = colours.rock;
        else col = n > 0.55 ? colours.grass : colours.grassDark;
        if (h < SA.LAND_LEVEL + 0.05) col = colours.wetSand;
      } else if (h >= SA.BEACH_LEVEL) {
        col = colours.shallow;
      } else {
        var reef = SA.reefDepthAt(x, y);
        if (reef > 0.45) col = colours.reef;
        else if (reef > 0.18) col = colours.shallow;
        else if (h > -0.18) col = colours.mid;
        else col = colours.deep;
        if (n > 0.93 && reef <= 0.18) col = colours.mid;   // faint current sheen
      }
      for (var oy = 0; oy < 2; oy++) {
        for (var ox = 0; ox < 2; ox++) {
          var idx = ((y + oy) * SA.WORLD_W + (x + ox)) * 4;
          data[idx] = col[0]; data[idx + 1] = col[1]; data[idx + 2] = col[2]; data[idx + 3] = 255;
        }
      }
    }
  }
  g.putImageData(img, 0, 0);

  /* Dirt paths: dock to village to windmill, landing to lighthouse,
     jetty to chapel, observatory shore to the Great Lantern. */
  g.strokeStyle = 'rgba(214,178,116,0.9)';
  g.lineCap = 'round'; g.lineJoin = 'round';
  var paths = [
    [[700, 1148], [580, 1140], [470, 1146], [420, 1090], [386, 1040], [398, 1014]],
    [[470, 1146], [430, 1220], [404, 1280]],
    [[1168, 906], [1200, 892], [1226, 886]],
    [[1772, 558], [1820, 508], [1866, 466]],
    [[656, 430], [760, 340], [880, 262], [946, 230]],
    [[1562, 742], [1640, 690], [1730, 624]]
  ];
  for (var p = 0; p < paths.length; p++) {
    g.lineWidth = 15;
    g.beginPath();
    g.moveTo(paths[p][0][0], paths[p][0][1]);
    for (var q = 1; q < paths[p].length; q++) g.lineTo(paths[p][q][0], paths[p][q][1]);
    g.stroke();
  }
  /* Village green and market square. */
  g.fillStyle = 'rgba(242,212,146,0.55)';
  g.beginPath(); g.ellipse(478, 1152, 92, 52, 0, 0, Math.PI * 2); g.fill();

  /* Speckle: sand grains, grass tufts, reef coral heads. */
  var rand = SA.seededRandom(4451);
  for (var s = 0; s < 5600; s++) {
    var sx = rand() * SA.WORLD_W, sy = rand() * SA.WORLD_H;
    var t = SA.terrainAt(sx, sy);
    if (t === 'sand' || t === 'sandbar' || t === 'salt') g.fillStyle = 'rgba(190,150,84,0.5)';
    else if (t === 'grass') g.fillStyle = 'rgba(70,120,60,0.55)';
    else if (t === 'reef') g.fillStyle = 'rgba(228,87,46,0.3)';
    else if (t === 'mangrove') g.fillStyle = 'rgba(20,60,42,0.6)';
    else continue;
    g.beginPath(); g.arc(sx, sy, 1.6 + rand() * 2.6, 0, Math.PI * 2); g.fill();
  }
  SA.terrainCanvas = c;

  /* Shoreline points for animated foam. */
  SA.shorePoints = [];
  for (var fy = 8; fy < SA.WORLD_H; fy += 13) {
    for (var fx = 8; fx < SA.WORLD_W; fx += 13) {
      var fh = SA.heightAt(fx, fy);
      if (fh > SA.BEACH_LEVEL - 0.05 && fh < SA.LAND_LEVEL + 0.03) {
        SA.shorePoints.push({ x: fx, y: fy, phase: SA.valueNoise(fx, fy) * 6.28 });
      }
    }
  }
};
