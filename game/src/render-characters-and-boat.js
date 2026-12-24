'use strict';
/* Pell, Mothwing, the neighbours, Bram's boat, shells and fragments —
   everything standing on the world, drawn sorted by depth. */

SA.drawWorldObjectsSortedByDepth = function drawWorldObjectsSortedByDepth(ctx) {
  var G = SA.G, scale = SA.cameraScale();
  var rect = SA.visibleWorldRect(240);
  var drawables = [];
  function add(y, fn) { drawables.push({ y: y, fn: fn }); }
  function onScreen(x, y) {
    return x > rect.left && x < rect.right && y > rect.top && y < rect.bottom;
  }

  SA.trees.forEach(function (tree) {
    if (!onScreen(tree.x, tree.y)) return;
    add(tree.y, function () {
      SA.drawTree(ctx, SA.worldToScreen(tree.x, tree.y), scale, tree);
    });
  });
  SA.rocks.forEach(function (rock) {
    if (!onScreen(rock.x, rock.y)) return;
    add(rock.y, function () {
      SA.drawRock(ctx, SA.worldToScreen(rock.x, rock.y), scale, rock);
    });
  });
  SA.HOUSES.forEach(function (house) {
    if (!onScreen(house.x, house.y)) return;
    add(house.y, function () {
      var s = SA.worldToScreen(house.x, house.y);
      SA.drawHouseShape(ctx, s.x, s.y, house.w * scale, house.h * scale, house.roof, house.flip);
    });
  });
  /* Market stalls on the Brinehome green. */
  [[438, 1188], [516, 1168]].forEach(function (stall) {
    if (!onScreen(stall[0], stall[1])) return;
    add(stall[1], function () { SA.drawMarketStall(ctx, stall[0], stall[1], scale); });
  });

  var landmarks = [
    { x: 398, y: 1008, draw: SA.drawWindmillOfTides },
    { x: 1230, y: 862, draw: SA.drawListeningLighthouse },
    { x: 1420, y: 700, draw: SA.drawWidowsArch },
    { x: 1540, y: 612, draw: SA.drawThreeSisters },
    { x: 648, y: 416, draw: SA.drawSunkenObservatory },
    { x: 1562, y: 734, draw: SA.drawGreatConch },
    { x: 1620, y: 1072, draw: SA.drawBellReef },
    { x: 952, y: 238, draw: SA.drawGreatLantern },
    { x: 1872, y: 472, draw: SA.drawMangroveChapel }
  ];
  landmarks.forEach(function (mark) {
    if (!onScreen(mark.x, mark.y)) return;
    add(mark.y, function () {
      mark.draw(ctx, SA.worldToScreen(mark.x, mark.y), scale);
      SA.pendingNameplates.push({ x: mark.x, y: mark.y });
    });
  });
  /* Lantern posts for the three flames. */
  SA.LANTERNS.forEach(function (lantern) {
    if (lantern.id === 'lighthouse' || lantern.id === 'great' || lantern.id === 'bellreef') return;
    if (!onScreen(lantern.x, lantern.y)) return;
    add(lantern.y, function () {
      var s = SA.worldToScreen(lantern.x, lantern.y);
      SA.drawLanternPost(ctx, s.x, s.y, scale, G.lanternsLit[lantern.id]);
    });
  });

  SA.NPCS.forEach(function (npc) {
    if (npc.id === 'bram') return;
    if (!onScreen(npc.x, npc.y)) return;
    add(npc.y, function () { SA.drawNpc(ctx, npc, scale); });
  });
  /* Bram and his boat, wherever the tow has left them. */
  add(SA.fisherBoatPos.y, function () { SA.drawFisherBoat(ctx, scale); });

  SA.GLASS_SHELLS.forEach(function (shell, i) {
    if (G.shellsFound[i] || !onScreen(shell.x, shell.y)) return;
    add(shell.y, function () { SA.drawGlassShell(ctx, shell, scale); });
  });
  SA.STAR_FRAGMENTS.forEach(function (frag, i) {
    if (G['frag' + i] || !onScreen(frag.x, frag.y)) return;
    add(frag.y, function () { SA.drawStarFragment(ctx, frag, scale); });
  });

  add(G.skiff.y, function () { SA.drawMothwing(ctx, scale); });
  if (!G.sailing) {
    add(G.pell.y, function () { SA.drawPell(ctx, scale); });
  }
  SA.drawWakeAndFootprints(ctx, scale);

  SA.pendingNameplates = [];
  SA.pendingLabels = [];
  drawables.sort(function (a, b) { return a.y - b.y; });
  drawables.forEach(function (d) { d.fn(); });
  /* Nameplates last, above all props, so nothing eats a name. */
  SA.pendingNameplates.forEach(function (plate) {
    SA.drawLandmarkNameplate(ctx, plate.x, plate.y, scale);
  });
  SA.pendingLabels.forEach(function (label) {
    SA.drawClampedNameplate(ctx, label.x, label.y, label.text);
  });
};

/* Name pill clamped inside the viewport; far offscreen, not drawn. */
SA.drawClampedNameplate = function drawClampedNameplate(ctx, cx, topY, text) {
  if (cx < -70 || cx > SA.viewW + 70 || topY < -40 || topY > SA.viewH) return;
  ctx.save();
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  var w = ctx.measureText(text).width + 18;
  cx = SA.clamp(cx, w / 2 + 6, SA.viewW - w / 2 - 6);
  topY = SA.clamp(topY, 6, SA.viewH - 27);
  ctx.fillStyle = 'rgba(255,243,214,0.92)';
  ctx.strokeStyle = 'rgba(7,48,60,0.65)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, topY, w, 21, 7);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = SA.PAL.inkTeal;
  ctx.fillText(text, cx, topY + 15);
  ctx.restore();
};

SA.drawLandmarkNameplate = function drawLandmarkNameplate(ctx, x, y, scale) {
  var G = SA.G;
  var mark = null;
  SA.LANDMARKS.forEach(function (m) {
    if (Math.abs(m.x - x) < 90 && Math.abs(m.y - y) < 90) mark = m;
  });
  if (!mark || !G.discovered[mark.id]) return;
  var anchor = SA.worldToScreen(x, y);
  if (anchor.x < -90 || anchor.x > SA.viewW + 90 || anchor.y < -60 || anchor.y > SA.viewH + 40) return;
  if (SA.dist(G.pell.x, G.pell.y, x, y) > 440) return;
  var s = SA.worldToScreen(x, y);
  ctx.save();
  ctx.font = '700 ' + Math.round(15 * Math.max(scale, 0.85)) + 'px system-ui, sans-serif';
  ctx.textAlign = 'center';
  var w = ctx.measureText(mark.name).width + 18;
  ctx.fillStyle = 'rgba(255,243,214,0.88)';
  ctx.strokeStyle = 'rgba(7,48,60,0.7)';
  ctx.lineWidth = 1.6;
  var ny = SA.clamp(s.y + 22 * scale, 19, SA.viewH - 17);
  var cx = SA.clamp(s.x, w / 2 + 6, SA.viewW - w / 2 - 6);
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, ny - 13, w, 24, 8);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = SA.PAL.inkTeal;
  ctx.fillText(mark.name, cx, ny + 4);
  ctx.restore();
};

SA.drawMarketStall = function drawMarketStall(ctx, x, y, scale) {
  var s = SA.worldToScreen(x, y);
  var w = 62 * scale, h = 40 * scale;
  SA.shadowEllipse(ctx, s.x, s.y + 3, w * 0.6, 8 * scale);
  ctx.fillStyle = SA.PAL.wood;
  ctx.fillRect(s.x - w / 2, s.y - h * 0.55, w, h * 0.55);
  ctx.fillStyle = '#d96c33';
  [-0.32, -0.1, 0.12, 0.34].forEach(function (off) {
    ctx.beginPath();
    ctx.arc(s.x + off * w, s.y - h * 0.62, 7 * scale, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.strokeStyle = SA.PAL.woodDark;
  ctx.lineWidth = 4 * scale;
  ctx.beginPath();
  ctx.moveTo(s.x - w / 2, s.y); ctx.lineTo(s.x - w / 2, s.y - h);
  ctx.moveTo(s.x + w / 2, s.y); ctx.lineTo(s.x + w / 2, s.y - h);
  ctx.stroke();
  for (var i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? SA.PAL.cream : SA.PAL.coral;
    ctx.beginPath();
    ctx.moveTo(s.x - w * 0.62 + i * w * 0.25, s.y - h);
    ctx.lineTo(s.x - w * 0.62 + (i + 1) * w * 0.25, s.y - h);
    ctx.lineTo(s.x - w * 0.5 + (i + 1) * w * 0.2, s.y - h - 22 * scale);
    ctx.lineTo(s.x - w * 0.5 + i * w * 0.2, s.y - h - 22 * scale);
    ctx.closePath(); ctx.fill();
  }
};

/* Pell: straw hat, teal coat, map scrolls, brass lantern, and the long
   red scarf that reads at thumbnail size. */
SA.drawPell = function drawPell(ctx, scale) {
  var G = SA.G, p = G.pell;
  var s = SA.worldToScreen(p.x, p.y);
  SA.drawPellFigure(ctx, s.x, s.y, scale * 1.12, {
    face: p.face, walkPhase: p.walkPhase, moving: p.moving,
    swimming: p.swimming, jumpT: p.jumpT, lantern: p.lanternOn,
    aimAngle: p.aimAngle, seated: false
  });
};

SA.drawPellFigure = function drawPellFigure(ctx, x, y, scale, opts) {
  var P = SA.PAL, G = SA.G;
  var u = scale;                       // one world unit in pixels
  var bob = opts.moving && !opts.swimming ? Math.abs(Math.sin(opts.walkPhase)) * 3.4 * u : 0;
  var jump = opts.jumpT > 0 ? Math.sin(opts.jumpT * Math.PI) * 16 * u : 0;
  var baseY = y - bob - jump;
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(opts.face, 1);
  if (!opts.swimming) SA.shadowEllipse(ctx, 0, bob + jump + 3 * u, 17 * u, 5.5 * u);
  if (opts.swimming) {
    ctx.strokeStyle = 'rgba(244,251,247,0.85)';
    ctx.lineWidth = 2.6 * u;
    ctx.beginPath();
    ctx.ellipse(0, 4 * u, 21 * u, 7 * u, 0, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }
  var legSwing = opts.moving && !opts.seated ? Math.sin(opts.walkPhase) * 10 * u : 0;
  if (!opts.swimming && !opts.seated) {
    ctx.strokeStyle = '#274b5c';
    ctx.lineWidth = 8.5 * u;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4 * u, -22 * u); ctx.lineTo(-4 * u + legSwing, -1 * u);
    ctx.moveTo(5 * u, -22 * u); ctx.lineTo(5 * u - legSwing, -1 * u);
    ctx.stroke();
    ctx.fillStyle = P.woodDark;
    ctx.beginPath(); ctx.ellipse(-4 * u + legSwing + 3 * u, -1 * u, 6 * u, 3.4 * u, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(5 * u - legSwing + 3 * u, -1 * u, 6 * u, 3.4 * u, 0, 0, Math.PI * 2); ctx.fill();
  }
  var coatTop = opts.seated ? -34 * u : -46 * u;
  var coatBottom = opts.swimming ? -8 * u : (opts.seated ? -12 * u : -20 * u);
  /* Map-scroll backpack. */
  ctx.fillStyle = P.cream;
  ctx.save();
  ctx.translate(-13 * u, coatTop + 12 * u);
  ctx.rotate(0.5);
  ctx.fillRect(-4 * u, -15 * u, 8 * u, 30 * u);
  ctx.strokeStyle = 'rgba(7,48,60,0.55)';
  ctx.lineWidth = 1.6 * u;
  ctx.strokeRect(-4 * u, -15 * u, 8 * u, 30 * u);
  ctx.restore();
  /* Teal coat with a cream sash. */
  ctx.fillStyle = '#146b7d';
  ctx.beginPath();
  ctx.moveTo(-11 * u, coatBottom);
  ctx.lineTo(-9 * u, coatTop);
  ctx.quadraticCurveTo(0, coatTop - 5 * u, 10 * u, coatTop);
  ctx.lineTo(12 * u, coatBottom);
  ctx.quadraticCurveTo(0, coatBottom + 5 * u, -11 * u, coatBottom);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(7,48,60,0.65)';
  ctx.lineWidth = 2 * u;
  ctx.stroke();
  ctx.fillStyle = P.cream;
  ctx.save();
  ctx.translate(0, (coatTop + coatBottom) / 2);
  ctx.rotate(0.62);
  ctx.fillRect(-13 * u, -3.4 * u, 26 * u, 6.8 * u);
  ctx.restore();
  /* Arm and brass hand lantern, leaning toward the aim. */
  var armSwing = opts.moving && !opts.seated ? Math.sin(opts.walkPhase) * 6 * u : 0;
  ctx.strokeStyle = '#146b7d';
  ctx.lineWidth = 7.5 * u;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(8 * u, coatTop + 6 * u);
  ctx.lineTo(17 * u, coatTop + 20 * u + armSwing * 0.4);
  ctx.stroke();
  if (opts.lantern) {
    var lx = 19 * u, ly = coatTop + 30 * u + armSwing * 0.4;
    ctx.fillStyle = P.inkTeal;
    ctx.fillRect(lx - 6 * u, ly - 8 * u, 12 * u, 15 * u);
    ctx.fillStyle = SA.isDuskOrNight() || G.shotMode === 4 ? P.routeGold : '#ffe9a8';
    ctx.fillRect(lx - 4 * u, ly - 5.5 * u, 8 * u, 10 * u);
  }
  /* Head, straw hat, and the red scarf streaming behind. */
  var headY = coatTop - 11 * u;
  var scarfWave = Math.sin(G.time * 6 + (opts.moving ? opts.walkPhase : 0)) * 4 * u;
  ctx.fillStyle = P.scarfRed;
  ctx.beginPath();
  ctx.moveTo(-4 * u, headY + 9 * u);
  ctx.quadraticCurveTo(-24 * u, headY + 6 * u + scarfWave, -38 * u, headY + 16 * u + scarfWave * 1.6);
  ctx.quadraticCurveTo(-22 * u, headY + 20 * u + scarfWave, -3 * u, headY + 16 * u);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(1 * u, headY, 10.5 * u, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5c3a21';
  ctx.beginPath(); ctx.arc(5.5 * u, headY - 1 * u, 1.7 * u, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.scarfRed;
  ctx.fillRect(-8 * u, headY + 6 * u, 17 * u, 7 * u);
  ctx.fillStyle = '#e8c97a';
  ctx.beginPath(); ctx.ellipse(0, headY - 8 * u, 17 * u, 5 * u, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, headY - 9 * u, 9.5 * u, Math.PI, 0); ctx.fill();
  ctx.fillStyle = P.coral;
  ctx.fillRect(-9.5 * u, headY - 12 * u, 19 * u, 4 * u);
  ctx.restore();
};

SA.drawNpc = function drawNpc(ctx, npc, scale) {
  var s = SA.worldToScreen(npc.x, npc.y);
  var u = scale;
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.scale(npc.face, 1);
  SA.shadowEllipse(ctx, 0, 3 * u, 15 * u, 5 * u);
  ctx.strokeStyle = '#3c4a52';
  ctx.lineWidth = 8 * u;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4 * u, -20 * u); ctx.lineTo(-4 * u, -1 * u);
  ctx.moveTo(5 * u, -20 * u); ctx.lineTo(5 * u, -1 * u);
  ctx.stroke();
  ctx.fillStyle = npc.coat;
  ctx.beginPath();
  ctx.moveTo(-11 * u, -18 * u);
  ctx.lineTo(-9 * u, -44 * u);
  ctx.quadraticCurveTo(0, -49 * u, 10 * u, -44 * u);
  ctx.lineTo(12 * u, -18 * u);
  ctx.quadraticCurveTo(0, -13 * u, -11 * u, -18 * u);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(7,48,60,0.6)';
  ctx.lineWidth = 2 * u;
  ctx.stroke();
  ctx.fillStyle = '#eebd94';
  ctx.beginPath(); ctx.arc(1 * u, -54 * u, 10 * u, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = npc.hat;
  ctx.beginPath(); ctx.ellipse(0, -61 * u, 15 * u, 4.6 * u, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -62 * u, 8.6 * u, Math.PI, 0); ctx.fill();
  ctx.restore();
  /* Name tag, queued to draw above the world, clamped on screen. */
  if (SA.dist(SA.G.pell.x, SA.G.pell.y, npc.x, npc.y) < 420) {
    (SA.pendingLabels = SA.pendingLabels || []).push(
      { x: s.x, y: s.y - 92 * u, text: npc.name });
  }
};

/* Mothwing: cream hull, coral-striped sail, Pell in the stern. */
SA.drawMothwing = function drawMothwing(ctx, scale) {
  var G = SA.G, s = G.skiff, P = SA.PAL;
  var pos = SA.worldToScreen(s.x, s.y);
  var shakeX = s.shake > 0 ? (Math.random() - 0.5) * 4 * s.shake : 0;
  var bob = Math.sin(G.time * 2.2) * 2.2 * scale;
  ctx.save();
  ctx.translate(pos.x + shakeX, pos.y + bob);
  var flip = Math.cos(s.heading) >= 0 ? 1 : -1;
  var pitch = Math.sin(s.heading) * 0.16;
  ctx.scale(flip, 1);
  ctx.rotate(pitch * flip);
  var u = scale;
  var hullL = 104 * u, hullW = 30 * u;
  /* Reflection and bow wave. */
  ctx.fillStyle = 'rgba(11,59,74,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 16 * u, hullL * 0.52, 10 * u, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(244,251,247,0.8)';
  ctx.lineWidth = 2.6 * u;
  ctx.beginPath();
  ctx.ellipse(0, 12 * u, hullL * 0.56, 12 * u, 0, 0.1, Math.PI - 0.1);
  ctx.stroke();
  /* Sail first, so the hull overlaps its foot. */
  var mastX = 6 * u, mastTop = -118 * u;
  var sailOut = 0.25 + s.sailTrim * 0.75;
  var belly = (10 + s.heel * 22) * u * sailOut;
  if (G.sailing || s.sailTrim > 0.05 || G.shotMode > 0) {
    var clewX = mastX - 62 * u * sailOut, clewY = -26 * u;
    ctx.fillStyle = P.cream;
    ctx.beginPath();
    ctx.moveTo(mastX, mastTop + 6 * u);
    ctx.quadraticCurveTo(mastX - 30 * u + belly, -72 * u, clewX, clewY);
    ctx.lineTo(mastX, -22 * u);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(7,48,60,0.55)';
    ctx.lineWidth = 2 * u;
    ctx.stroke();
    /* Coral stripe across the sail. */
    ctx.save();
    ctx.clip();
    ctx.fillStyle = P.coral;
    ctx.beginPath();
    ctx.moveTo(mastX - 70 * u, -58 * u);
    ctx.lineTo(mastX + 4 * u, -74 * u);
    ctx.lineTo(mastX + 4 * u, -52 * u);
    ctx.lineTo(mastX - 70 * u, -36 * u);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    /* Jib. */
    ctx.fillStyle = '#ffeec9';
    ctx.beginPath();
    ctx.moveTo(mastX, mastTop + 14 * u);
    ctx.quadraticCurveTo(mastX + 30 * u + belly * 0.4, -60 * u, mastX + 44 * u, -20 * u);
    ctx.lineTo(mastX, -20 * u);
    ctx.closePath(); ctx.fill();
    ctx.stroke();
  }
  /* Mast, boom, pennant. */
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 4.6 * u;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(mastX, -14 * u); ctx.lineTo(mastX, mastTop);
  ctx.moveTo(mastX, -22 * u); ctx.lineTo(mastX - 64 * u * sailOut, -24 * u);
  ctx.stroke();
  var flagWave = Math.sin(G.time * 7) * 3 * u;
  ctx.fillStyle = P.scarfRed;
  ctx.beginPath();
  ctx.moveTo(mastX, mastTop);
  ctx.quadraticCurveTo(mastX + 14 * u, mastTop + 3 * u + flagWave, mastX + 26 * u, mastTop + 6 * u + flagWave);
  ctx.quadraticCurveTo(mastX + 13 * u, mastTop + 9 * u, mastX, mastTop + 11 * u);
  ctx.closePath(); ctx.fill();
  /* Hull: cream planking, coral sheer stripe, teal bottom. */
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.moveTo(-hullL / 2, -16 * u);
  ctx.quadraticCurveTo(-hullL * 0.32, 12 * u, 0, 15 * u);
  ctx.quadraticCurveTo(hullL * 0.36, 12 * u, hullL / 2, -20 * u);
  ctx.quadraticCurveTo(hullL * 0.3, -26 * u, 0, -24 * u);
  ctx.quadraticCurveTo(-hullL * 0.34, -24 * u, -hullL / 2, -16 * u);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = P.inkTeal;
  ctx.lineWidth = 2.6 * u;
  ctx.stroke();
  ctx.fillStyle = P.coral;
  ctx.beginPath();
  ctx.moveTo(-hullL / 2 + 3 * u, -15 * u);
  ctx.quadraticCurveTo(0, -25 * u, hullL / 2 - 3 * u, -19 * u);
  ctx.lineTo(hullL / 2 - 8 * u, -11 * u);
  ctx.quadraticCurveTo(0, -17 * u, -hullL / 2 + 8 * u, -8 * u);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.wood;
  ctx.fillRect(-26 * u, -22 * u, 52 * u, 6 * u);
  /* Crates and the oil cask aboard. */
  ctx.fillStyle = '#a9743f';
  ctx.fillRect(16 * u, -32 * u, 17 * u, 14 * u);
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 1.8 * u;
  ctx.strokeRect(16 * u, -32 * u, 17 * u, 14 * u);
  ctx.restore();

  /* Pell in the stern sheets, always visible under sail. */
  if (G.sailing) {
    var stern = SA.worldToScreen(
      s.x - Math.cos(s.heading) * 26, s.y - Math.sin(s.heading) * 26);
    SA.drawPellFigure(ctx, stern.x, stern.y - 8 * scale + bob, scale * 0.92, {
      face: flip, walkPhase: 0, moving: false, swimming: false,
      jumpT: 0, lantern: false, aimAngle: s.heading, seated: true
    });
  }
  /* Towline to Bram. */
  if (s.towing) {
    var boat = SA.worldToScreen(SA.fisherBoatPos.x, SA.fisherBoatPos.y);
    ctx.save();
    ctx.strokeStyle = 'rgba(255,243,214,0.9)';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    ctx.quadraticCurveTo((pos.x + boat.x) / 2, (pos.y + boat.y) / 2 + 14, boat.x, boat.y);
    ctx.stroke();
    ctx.restore();
  }
};

SA.drawFisherBoat = function drawFisherBoat(ctx, scale) {
  var boat = SA.fisherBoatPos, P = SA.PAL;
  var s = SA.worldToScreen(boat.x, boat.y);
  if (s.x < -160 || s.x > SA.viewW + 160 || s.y < -160 || s.y > SA.viewH + 160) return;
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.scale(Math.cos(boat.heading) >= 0 ? 1 : -1, 1);
  ctx.rotate(0.1);
  var u = scale;
  ctx.fillStyle = 'rgba(11,59,74,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 14 * u, 52 * u, 9 * u, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d96c33';
  ctx.beginPath();
  ctx.moveTo(-48 * u, -14 * u);
  ctx.quadraticCurveTo(-28 * u, 12 * u, 0, 14 * u);
  ctx.quadraticCurveTo(32 * u, 12 * u, 48 * u, -17 * u);
  ctx.quadraticCurveTo(20 * u, -23 * u, -20 * u, -22 * u);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = P.inkTeal;
  ctx.lineWidth = 2.4 * u;
  ctx.stroke();
  /* A torn sail and fishing nets. */
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 4 * u;
  ctx.beginPath(); ctx.moveTo(2 * u, -16 * u); ctx.lineTo(2 * u, -86 * u); ctx.stroke();
  ctx.fillStyle = 'rgba(255,243,214,0.85)';
  ctx.beginPath();
  ctx.moveTo(2 * u, -84 * u);
  ctx.lineTo(-34 * u, -30 * u);
  ctx.lineTo(2 * u, -26 * u);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(7,48,60,0.5)';
  ctx.lineWidth = 1.6 * u;
  for (var i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-44 * u + i * 8 * u, -8 * u);
    ctx.lineTo(-30 * u + i * 8 * u, 8 * u);
    ctx.stroke();
  }
  ctx.restore();
  /* Bram himself, waving from the stern. */
  var wave = Math.sin(SA.G.time * 5) * 0.4;
  ctx.save();
  ctx.translate(s.x - 20 * scale, s.y - 14 * scale);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#d96c33';
  ctx.fillRect(-9, -34, 18, 24);
  ctx.fillStyle = '#eebd94';
  ctx.beginPath(); ctx.arc(0, -42, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#146b7d';
  ctx.beginPath(); ctx.ellipse(0, -48, 13, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d96c33';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(8, -30);
  ctx.lineTo(8 + Math.cos(-1.1 + wave) * 18, -30 + Math.sin(-1.1 + wave) * 18);
  ctx.stroke();
  ctx.restore();
  if (SA.dist(SA.G.pell.x, SA.G.pell.y, boat.x, boat.y) < 560 && !SA.G.fisherRescued) {
    (SA.pendingLabels = SA.pendingLabels || []).push(
      { x: s.x, y: s.y - 134 * scale, text: 'Bram — aground!' });
  }
};

SA.drawGlassShell = function drawGlassShell(ctx, shell, scale) {
  var s = SA.worldToScreen(shell.x, shell.y);
  var glint = 0.6 + 0.4 * Math.sin(SA.G.time * 3.4 + shell.x);
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.fillStyle = 'rgba(160,230,220,0.95)';
  ctx.beginPath();
  ctx.arc(0, -6 * scale, 9 * scale, Math.PI, 0);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(7,48,60,0.6)';
  ctx.lineWidth = 1.8 * scale;
  for (var i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 4 * scale, -6 * scale);
    ctx.lineTo(i * 2.4 * scale, -14 * scale);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,' + glint.toFixed(2) + ')';
  ctx.beginPath();
  ctx.arc(10 * scale, -18 * scale, 3.2 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

SA.drawStarFragment = function drawStarFragment(ctx, frag, scale) {
  var s = SA.worldToScreen(frag.x, frag.y);
  var bobY = Math.sin(SA.G.time * 2.6 + frag.x) * 4 * scale;
  ctx.save();
  ctx.translate(s.x, s.y - 16 * scale + bobY);
  ctx.rotate(Math.sin(SA.G.time * 1.4 + frag.y) * 0.18);
  ctx.fillStyle = '#f7ead0';
  ctx.strokeStyle = SA.PAL.copperDome;
  ctx.lineWidth = 2.4 * scale;
  ctx.beginPath();
  ctx.moveTo(-15 * scale, -11 * scale);
  ctx.lineTo(13 * scale, -14 * scale);
  ctx.lineTo(16 * scale, 10 * scale);
  ctx.lineTo(-12 * scale, 13 * scale);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = SA.PAL.routeGold;
  [[-6, -4], [4, 2], [8, -7], [-1, 7]].forEach(function (star) {
    ctx.beginPath();
    ctx.arc(star[0] * scale, star[1] * scale, 2.6 * scale, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
};

SA.drawWakeAndFootprints = function drawWakeAndFootprints(ctx, scale) {
  var G = SA.G;
  ctx.save();
  G.wake.forEach(function (w) {
    var s = SA.worldToScreen(w.x, w.y);
    var fade = 1 - w.t / w.life;
    ctx.fillStyle = 'rgba(244,251,247,' + (0.10 * fade).toFixed(3) + ')';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, (7 + w.t * 15 * w.spread) * scale,
      (3 + w.t * 5.5 * w.spread) * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(244,251,247,' + (0.22 * fade).toFixed(3) + ')';
    ctx.lineWidth = 2.2 * scale;
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, (7 + w.t * 15 * w.spread) * scale,
      (3 + w.t * 5.5 * w.spread) * scale, 0, 0.45, Math.PI - 0.45);
    ctx.stroke();
  });
  G.footprints.forEach(function (f) {
    f.t += 0.016;
    var s = SA.worldToScreen(f.x, f.y);
    ctx.fillStyle = 'rgba(104,64,31,' + Math.max(0, 0.4 - f.t * 0.05).toFixed(3) + ')';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, 4.4 * scale, 2.6 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
};
