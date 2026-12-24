'use strict';
/* Sea and shores: pre-rendered archipelago, foam, currents, Gullspit
   sandbar, gold course line and channel buoys. */

SA.drawOceanAndIslands = function drawOceanAndIslands(ctx) {
  var G = SA.G, P = SA.PAL;
  ctx.fillStyle = P.deepWater;
  ctx.fillRect(0, 0, SA.viewW, SA.viewH);
  var rect = SA.visibleWorldRect(60);
  var tl = SA.worldToScreen(rect.left, rect.top);
  var scale = SA.cameraScale();
  var srcX = SA.clamp(rect.left, 0, SA.WORLD_W);
  var srcY = SA.clamp(rect.top, 0, SA.WORLD_H);
  var srcW = SA.clamp(rect.right, 0, SA.WORLD_W) - srcX;
  var srcH = SA.clamp(rect.bottom, 0, SA.WORLD_H) - srcY;
  if (srcW > 0 && srcH > 0) {
    var dst = SA.worldToScreen(srcX, srcY);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(SA.terrainCanvas, srcX, srcY, srcW, srcH,
      dst.x, dst.y, srcW * scale, srcH * scale * SA.Y_SQUASH);
  }
  SA.drawSandbarWithTide(ctx);
  SA.drawFoamAndCurrents(ctx, rect);
  SA.drawBrinehomePier(ctx);
  void tl;
};

/* Gullspit rises and drowns with the tide; a foam edge marks the waterline. */
SA.drawSandbarWithTide = function drawSandbarWithTide(ctx) {
  var b = SA.SANDBAR, tide = SA.tideHeight();
  var exposed = SA.clamp(0.58 - tide * 0.40, 0.05, 1);
  var centre = SA.worldToScreen(b.x, b.y);
  var scale = SA.cameraScale();
  var rx = b.rx * exposed * scale, ry = b.ry * (0.35 + exposed * 0.75) * scale * SA.Y_SQUASH;
  if (rx < 8) return;
  ctx.save();
  ctx.fillStyle = 'rgba(244,251,247,0.85)';
  ctx.beginPath(); ctx.ellipse(centre.x, centre.y, rx + 7, ry + 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = SA.PAL.sand;
  ctx.beginPath(); ctx.ellipse(centre.x, centre.y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(227,188,114,0.55)';
  ctx.beginPath(); ctx.ellipse(centre.x, centre.y + ry * 0.32, rx * 0.82, ry * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  /* Speckle, grass tufts and stranded shells so the bar reads as a place. */
  var rand = SA.seededRandom(90210);
  for (var i = 0; i < 90; i++) {
    var a = rand() * Math.PI * 2, rr = Math.sqrt(rand());
    var px = centre.x + Math.cos(a) * rx * rr * 0.94;
    var py = centre.y + Math.sin(a) * ry * rr * 0.9;
    ctx.fillStyle = rand() > 0.72 ? 'rgba(93,145,83,0.8)' : 'rgba(190,150,84,0.55)';
    ctx.beginPath();
    ctx.ellipse(px, py, (2 + rand() * 4) * scale, (1.4 + rand() * 2) * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  /* The half-buried bell mound, with gulls above it. */
  var mound = SA.worldToScreen(SA.BELL_SPOT.x, SA.BELL_SPOT.y);
  if (!SA.G.bellDelivered && !SA.G.hasBell && exposed > 0.4) {
    ctx.fillStyle = '#c9a45c';
    ctx.beginPath(); ctx.ellipse(mound.x, mound.y, 20 * scale, 9 * scale, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a6a2f';
    ctx.beginPath(); ctx.arc(mound.x, mound.y - 6 * scale, 7 * scale, Math.PI, 0); ctx.fill();
  }
  ctx.restore();
};

SA.drawFoamAndCurrents = function drawFoamAndCurrents(ctx, rect) {
  var G = SA.G, scale = SA.cameraScale();
  ctx.save();
  ctx.strokeStyle = 'rgba(244,251,247,0.75)';
  ctx.lineWidth = Math.max(1.4, 2.2 * scale);
  ctx.lineCap = 'round';
  for (var i = 0; i < SA.shorePoints.length; i++) {
    var pt = SA.shorePoints[i];
    if (pt.x < rect.left || pt.x > rect.right || pt.y < rect.top || pt.y > rect.bottom) continue;
    var pulse = 0.5 + 0.5 * Math.sin(G.time * 1.7 + pt.phase);
    if (pulse < 0.35) continue;
    var s = SA.worldToScreen(pt.x, pt.y);
    var r = (5 + pulse * 7) * scale;
    ctx.globalAlpha = 0.25 + pulse * 0.5;
    ctx.beginPath();
    ctx.arc(s.x, s.y, r, pt.phase, pt.phase + 1.9);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  /* Current arrows: little chevrons drifting with the flow. */
  ctx.strokeStyle = 'rgba(244,251,247,0.55)';
  ctx.lineWidth = 2;
  var spots = [
    { x: 1420, y: 640 }, { x: 1408, y: 720 }, { x: 1436, y: 800 },
    { x: 1680, y: 620 }, { x: 1610, y: 680 }, { x: 1660, y: 1280 }, { x: 1760, y: 1300 }
  ];
  spots.forEach(function (spot, idx) {
    var cur = SA.currentAt(spot.x, spot.y);
    var ang = Math.atan2(cur.y, cur.x);
    var drift = (G.time * 26 + idx * 37) % 44;
    var s = SA.worldToScreen(spot.x + Math.cos(ang) * drift, spot.y + Math.sin(ang) * drift);
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(-7, -5); ctx.lineTo(4, 0); ctx.lineTo(-7, 5);
    ctx.stroke();
    ctx.restore();
  });
  ctx.restore();
};

SA.drawBrinehomePier = function drawBrinehomePier(ctx) {
  var scale = SA.cameraScale();
  var a = SA.worldToScreen(636, 1149);
  var b = SA.worldToScreen(788, 1149);
  if (b.x < -60 || a.x > SA.viewW + 60) return;
  ctx.save();
  ctx.fillStyle = 'rgba(58,46,79,0.30)';
  ctx.fillRect(a.x + 4, a.y + 12 * scale, b.x - a.x, 16 * scale);
  ctx.fillStyle = SA.PAL.wood;
  ctx.fillRect(a.x, a.y - 15 * scale, b.x - a.x, 30 * scale);
  ctx.strokeStyle = SA.PAL.woodDark;
  ctx.lineWidth = 2;
  for (var x = a.x; x < b.x; x += 17 * scale) {
    ctx.beginPath();
    ctx.moveTo(x, a.y - 15 * scale);
    ctx.lineTo(x, a.y + 15 * scale);
    ctx.stroke();
  }
  ctx.fillStyle = SA.PAL.woodDark;
  [648, 706, 764].forEach(function (px) {
    var post = SA.worldToScreen(px, 1168);
    ctx.fillRect(post.x - 3 * scale, post.y - 16 * scale, 6 * scale, 26 * scale);
  });
  /* Crates, barrels and coiled rope: a working dock. */
  var crate = SA.worldToScreen(668, 1128);
  ctx.fillStyle = '#a9743f';
  ctx.fillRect(crate.x - 13 * scale, crate.y - 20 * scale, 26 * scale, 20 * scale);
  ctx.strokeStyle = SA.PAL.woodDark;
  ctx.strokeRect(crate.x - 13 * scale, crate.y - 20 * scale, 26 * scale, 20 * scale);
  var barrel = SA.worldToScreen(752, 1134);
  ctx.fillStyle = '#7c4f27';
  ctx.beginPath(); ctx.ellipse(barrel.x, barrel.y - 9 * scale, 9 * scale, 11 * scale, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d9c7a7';
  ctx.lineWidth = 2.4 * scale;
  var rope = SA.worldToScreen(724, 1160);
  ctx.beginPath(); ctx.arc(rope.x, rope.y, 8 * scale, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
};

/* The gold dashed course: from Pell (or Mothwing) to the player's waypoint,
   or to the current objective when no course is laid. Buoys bob alongside. */
SA.drawRouteLineAndBuoys = function drawRouteLineAndBuoys(ctx) {
  var G = SA.G, scale = SA.cameraScale();
  var from = G.sailing ? G.skiff : G.pell;
  var target = G.waypoint || SA.currentObjective().target;
  if (G.mode === 'play' || G.mode === 'title' || G.shotMode > 0) {
    var a = SA.worldToScreen(from.x, from.y);
    var b = SA.worldToScreen(target.x, target.y);
    var distPx = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y));
    if (distPx > 46) {
      ctx.save();
      ctx.strokeStyle = 'rgba(7,48,60,0.55)';
      ctx.lineWidth = 7;
      ctx.setLineDash([2, 17]);
      ctx.lineCap = 'round';
      ctx.lineDashOffset = -G.time * 26;
      ctx.beginPath(); ctx.moveTo(a.x, a.y + 3); ctx.lineTo(b.x, b.y + 3); ctx.stroke();
      ctx.strokeStyle = SA.PAL.routeGold;
      ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.setLineDash([]);
      /* A small flag where the course ends. */
      ctx.fillStyle = SA.PAL.coral;
      ctx.beginPath();
      ctx.moveTo(b.x, b.y - 26); ctx.lineTo(b.x + 17, b.y - 19); ctx.lineTo(b.x, b.y - 12);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = SA.PAL.inkTeal; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x, b.y - 27); ctx.stroke();
      ctx.restore();
    }
  }
  /* Channel buoys. */
  SA.BUOYS.forEach(function (buoy, i) {
    var s = SA.worldToScreen(buoy.x, buoy.y);
    if (s.x < -40 || s.x > SA.viewW + 40 || s.y < -40 || s.y > SA.viewH + 40) return;
    var bob = Math.sin(G.time * 2.1 + i * 1.7) * 3 * scale;
    ctx.save();
    ctx.translate(s.x, s.y + bob);
    ctx.fillStyle = 'rgba(244,251,247,0.8)';
    ctx.beginPath(); ctx.ellipse(0, 6 * scale, 15 * scale, 5 * scale, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = SA.PAL.coral;
    ctx.beginPath();
    ctx.moveTo(-9 * scale, 6 * scale); ctx.lineTo(9 * scale, 6 * scale);
    ctx.lineTo(5 * scale, -12 * scale); ctx.lineTo(-5 * scale, -12 * scale);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = SA.PAL.cream;
    ctx.fillRect(-6.5 * scale, -4 * scale, 13 * scale, 5 * scale);
    ctx.fillStyle = SA.PAL.routeGold;
    ctx.beginPath(); ctx.arc(0, -16 * scale, 4 * scale, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });
};

/* A soft beam of light over the current objective, visible across the water. */
SA.drawObjectiveBeam = function drawObjectiveBeam(ctx) {
  var G = SA.G;
  if (G.mode !== 'play' && G.shotMode === 0) return;
  var target = SA.currentObjective().target;
  var s = SA.worldToScreen(target.x, target.y);
  if (s.x < -80 || s.x > SA.viewW + 80) return;
  var pulse = 0.75 + 0.25 * Math.sin(G.time * 2.4);
  ctx.save();
  var grad = ctx.createLinearGradient(0, s.y - 240, 0, s.y);
  grad.addColorStop(0, 'rgba(255,197,61,0)');
  grad.addColorStop(1, 'rgba(255,197,61,' + (0.24 * pulse).toFixed(3) + ')');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(s.x - 13, s.y); ctx.lineTo(s.x - 30, s.y - 240);
  ctx.lineTo(s.x + 30, s.y - 240); ctx.lineTo(s.x + 13, s.y);
  ctx.closePath(); ctx.fill();
  /* Bobbing lantern icon at the beam's heart. */
  var ly = s.y - 74 + Math.sin(G.time * 2.4) * 6;
  ctx.fillStyle = SA.PAL.inkTeal;
  ctx.fillRect(s.x - 9, ly - 13, 18, 24);
  ctx.fillStyle = SA.PAL.routeGold;
  ctx.fillRect(s.x - 6, ly - 9, 12, 16);
  ctx.fillStyle = '#fff7dd';
  ctx.beginPath(); ctx.arc(s.x, ly - 1, 4.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
};
