'use strict';
/* Quest card, compass ribbon, round minimap, wind rose and tide gauge. */

SA.uiScale = function uiScale() {
  return SA.clamp(SA.viewW / 1280, 0.72, 1.12);
};

SA.panel = function panel(ctx, x, y, w, h, radius) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,243,214,0.97)';
  ctx.strokeStyle = SA.PAL.inkTeal;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius || 14);
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(20,107,125,0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(x + 5, y + 5, w - 10, h - 10, (radius || 14) - 4);
  ctx.stroke();
  ctx.restore();
};

SA.drawQuestCard = function drawQuestCard(ctx) {
  var G = SA.G, ui = SA.uiScale();
  if (G.mode === 'title') return;
  var objective = SA.currentObjective();
  var focus = G.sailing ? G.skiff : G.pell;
  var metres = Math.round(SA.dist(focus.x, focus.y, objective.target.x, objective.target.y));
  var bearing = Math.atan2(objective.target.y - focus.y, objective.target.x - focus.x);
  var arrows = ['→', '↘', '↓', '↙', '←', '↖', '↑', '↗'];
  var arrow = arrows[Math.round(((bearing % (Math.PI * 2)) + Math.PI * 2) / (Math.PI / 4)) % 8];
  var x = 18 * ui, y = 18 * ui, w = 384 * ui, h = 104 * ui;
  SA.panel(ctx, x, y, w, h, 14 * ui);
  ctx.save();
  ctx.fillStyle = SA.PAL.coral;
  ctx.beginPath(); ctx.arc(x + 26 * ui, y + 28 * ui, 13 * ui, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = SA.PAL.cream;
  ctx.font = '800 ' + Math.round(17 * ui) + 'px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', x + 26 * ui, y + 34 * ui);
  ctx.textAlign = 'left';
  ctx.fillStyle = SA.PAL.inkTeal;
  ctx.font = '800 ' + Math.round(19 * ui) + 'px system-ui, sans-serif';
  ctx.fillText(objective.title, x + 50 * ui, y + 34 * ui);
  ctx.font = '600 ' + Math.round(15.5 * ui) + 'px system-ui, sans-serif';
  ctx.fillStyle = '#274b5c';
  SA.wrapText(ctx, objective.text, x + 24 * ui, y + 60 * ui, w - 48 * ui, 19 * ui, 2);
  ctx.textAlign = 'right';
  ctx.fillStyle = SA.PAL.coralDark;
  ctx.font = '800 ' + Math.round(21 * ui) + 'px system-ui, sans-serif';
  ctx.fillText(metres + ' m ' + arrow, x + w - 20 * ui, y + h - 14 * ui);
  ctx.restore();
};

SA.wrapText = function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  var words = text.split(' ');
  var line = '', lines = 0;
  for (var i = 0; i < words.length; i++) {
    var trial = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      lines++;
      if (lines >= maxLines) return;
      line = words[i];
    } else line = trial;
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineHeight);
};

SA.drawCompassRibbon = function drawCompassRibbon(ctx) {
  var G = SA.G, ui = SA.uiScale();
  var w = 440 * ui, h = 40 * ui;
  var x = SA.viewW / 2 - w / 2, y = 16 * ui;
  SA.panel(ctx, x, y, w, h, 20 * ui);
  var focus = G.sailing ? G.skiff : G.pell;
  var heading = G.sailing ? G.skiff.heading
    : (G.pell.moving ? Math.atan2(G.pell.vy, G.pell.vx) : -Math.PI / 2);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x + 4, y + 4, w - 8, h - 8, 16 * ui);
  ctx.clip();
  var points = [
    { a: -Math.PI / 2, label: 'N' }, { a: -Math.PI / 4, label: 'NE' },
    { a: 0, label: 'E' }, { a: Math.PI / 4, label: 'SE' },
    { a: Math.PI / 2, label: 'S' }, { a: 3 * Math.PI / 4, label: 'SW' },
    { a: Math.PI, label: 'W' }, { a: -3 * Math.PI / 4, label: 'NW' }
  ];
  ctx.textAlign = 'center';
  points.forEach(function (pt) {
    var diff = pt.a - heading;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    if (Math.abs(diff) > 1.25) return;
    var px = SA.viewW / 2 + diff / 1.25 * (w / 2 - 26 * ui);
    ctx.fillStyle = pt.label === 'N' ? SA.PAL.scarfRed : SA.PAL.inkTeal;
    ctx.font = '800 ' + Math.round((pt.label.length === 1 ? 19 : 14) * ui) + 'px system-ui, sans-serif';
    ctx.fillText(pt.label, px, y + 27 * ui);
  });
  /* Discovered landmarks and the objective tick along the ribbon. */
  SA.LANDMARKS.forEach(function (mark) {
    if (!G.discovered[mark.id]) return;
    var a = Math.atan2(mark.y - focus.y, mark.x - focus.x);
    var diff = a - heading;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    if (Math.abs(diff) > 1.25) return;
    var px = SA.viewW / 2 + diff / 1.25 * (w / 2 - 26 * ui);
    ctx.fillStyle = SA.PAL.copperDome;
    ctx.beginPath();
    ctx.moveTo(px, y + 7 * ui); ctx.lineTo(px + 5 * ui, y + 14 * ui);
    ctx.lineTo(px - 5 * ui, y + 14 * ui);
    ctx.closePath(); ctx.fill();
  });
  var target = SA.currentObjective().target;
  var ta = Math.atan2(target.y - focus.y, target.x - focus.x);
  var tdiff = ta - heading;
  while (tdiff > Math.PI) tdiff -= Math.PI * 2;
  while (tdiff < -Math.PI) tdiff += Math.PI * 2;
  if (Math.abs(tdiff) <= 1.25) {
    var tx = SA.viewW / 2 + tdiff / 1.25 * (w / 2 - 26 * ui);
    ctx.fillStyle = SA.PAL.routeGold;
    ctx.strokeStyle = SA.PAL.inkTeal;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(tx, y + 33 * ui, 5.5 * ui, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
  ctx.save();
  ctx.fillStyle = SA.PAL.coral;
  ctx.beginPath();
  ctx.moveTo(SA.viewW / 2 - 7 * ui, y - 2);
  ctx.lineTo(SA.viewW / 2 + 7 * ui, y - 2);
  ctx.lineTo(SA.viewW / 2, y + 8 * ui);
  ctx.closePath(); ctx.fill();
  ctx.restore();
};

SA.minimapGeometry = function minimapGeometry() {
  var ui = SA.uiScale();
  var r = 96 * ui;
  return { cx: SA.viewW - r - 22 * ui, cy: SA.viewH - r - 34 * ui, r: r };
};

SA.drawMinimap = function drawMinimap(ctx) {
  var G = SA.G, ui = SA.uiScale();
  var geo = SA.minimapGeometry();
  var focus = G.sailing ? G.skiff : G.pell;
  var range = 780;                       // world units from centre to rim
  var scale = geo.r / range;
  ctx.save();
  ctx.beginPath(); ctx.arc(geo.cx, geo.cy, geo.r + 7 * ui, 0, Math.PI * 2);
  ctx.fillStyle = SA.PAL.inkTeal; ctx.fill();
  ctx.beginPath(); ctx.arc(geo.cx, geo.cy, geo.r + 3 * ui, 0, Math.PI * 2);
  ctx.fillStyle = SA.PAL.routeGold; ctx.fill();
  ctx.beginPath(); ctx.arc(geo.cx, geo.cy, geo.r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = SA.PAL.deepWater;
  ctx.fillRect(geo.cx - geo.r, geo.cy - geo.r, geo.r * 2, geo.r * 2);
  /* Terrain cells from the same heightfield as the world. */
  var cell = SA.CHART_CELL;
  var minCx = Math.max(0, Math.floor((focus.x - range) / cell));
  var maxCx = Math.min(SA.chartCols - 1, Math.ceil((focus.x + range) / cell));
  var minCy = Math.max(0, Math.floor((focus.y - range) / cell));
  var maxCy = Math.min(SA.chartRows - 1, Math.ceil((focus.y + range) / cell));
  for (var cy = minCy; cy <= maxCy; cy++) {
    for (var cx = minCx; cx <= maxCx; cx++) {
      var wx = cx * cell + cell / 2, wy = cy * cell + cell / 2;
      var px = geo.cx + (wx - focus.x) * scale;
      var py = geo.cy + (wy - focus.y) * scale;
      if (Math.abs(px - geo.cx) > geo.r || Math.abs(py - geo.cy) > geo.r) continue;
      ctx.fillStyle = SA.chartCellColour(cx, cy, false);
      ctx.fillRect(px - cell * scale / 2 - 0.6, py - cell * scale / 2 - 0.6,
        cell * scale + 1.2, cell * scale + 1.2);
    }
  }
  /* Gold course line, objective, lanterns, Pell. */
  var target = G.waypoint || SA.currentObjective().target;
  var tx = geo.cx + (target.x - focus.x) * scale;
  var ty = geo.cy + (target.y - focus.y) * scale;
  ctx.strokeStyle = SA.PAL.routeGold;
  ctx.lineWidth = 3.4 * ui;
  ctx.setLineDash([2, 8]);
  ctx.lineCap = 'round';
  ctx.lineDashOffset = -G.time * 18;
  ctx.beginPath(); ctx.moveTo(geo.cx, geo.cy); ctx.lineTo(tx, ty); ctx.stroke();
  ctx.setLineDash([]);
  SA.LANTERNS.forEach(function (lantern) {
    var lx = geo.cx + (lantern.x - focus.x) * scale;
    var ly = geo.cy + (lantern.y - focus.y) * scale;
    if (SA.dist(lx, ly, geo.cx, geo.cy) > geo.r - 8) return;
    ctx.fillStyle = G.lanternsLit[lantern.id] ? SA.PAL.routeGold : 'rgba(255,243,214,0.75)';
    ctx.strokeStyle = SA.PAL.inkTeal;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(lx, ly, 5.4 * ui, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  });
  if (SA.dist(tx, ty, geo.cx, geo.cy) < geo.r - 6) {
    ctx.fillStyle = SA.PAL.coral;
    ctx.beginPath();
    ctx.moveTo(tx, ty - 12 * ui); ctx.lineTo(tx + 11 * ui, ty - 7 * ui); ctx.lineTo(tx, ty - 2 * ui);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = SA.PAL.inkTeal; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx, ty - 13 * ui); ctx.stroke();
  }
  /* Pell's arrow, red scarf dot at its heart. */
  var heading = G.sailing ? G.skiff.heading
    : (G.pell.moving ? Math.atan2(G.pell.vy, G.pell.vx) : -Math.PI / 2);
  ctx.save();
  ctx.translate(geo.cx, geo.cy);
  ctx.rotate(heading);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = SA.PAL.inkTeal;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(13 * ui, 0); ctx.lineTo(-8 * ui, -8 * ui); ctx.lineTo(-4 * ui, 0); ctx.lineTo(-8 * ui, 8 * ui);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = SA.PAL.scarfRed;
  ctx.beginPath(); ctx.arc(0, 0, 3.6 * ui, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.restore();
  /* North letter and charted percentage. */
  ctx.save();
  ctx.fillStyle = SA.PAL.cream;
  ctx.strokeStyle = SA.PAL.inkTeal;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(geo.cx, geo.cy - geo.r - 2 * ui, 13 * ui, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = SA.PAL.scarfRed;
  ctx.font = '800 ' + Math.round(15 * ui) + 'px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('N', geo.cx, geo.cy - geo.r + 3 * ui);
  ctx.fillStyle = 'rgba(255,243,214,0.92)';
  ctx.font = '700 ' + Math.round(13.5 * ui) + 'px system-ui, sans-serif';
  ctx.fillText('Atlas ' + SA.atlasPercent() + '% charted', geo.cx, geo.cy + geo.r + 22 * ui);
  ctx.restore();
};

SA.drawWindRoseAndTideGauge = function drawWindRoseAndTideGauge(ctx) {
  var G = SA.G, ui = SA.uiScale();
  var x = 18 * ui, y = SA.viewH - 142 * ui, w = 332 * ui, h = 124 * ui;
  SA.panel(ctx, x, y, w, h, 14 * ui);
  /* Wind rose. */
  var cx = x + 52 * ui, cy = y + 52 * ui, r = 38 * ui;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#dff2ee'; ctx.fill();
  ctx.strokeStyle = SA.PAL.inkTeal; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = SA.PAL.inkTeal;
  ctx.font = '800 ' + Math.round(12 * ui) + 'px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('N', cx, cy - r + 13 * ui);
  ctx.fillText('S', cx, cy + r - 4 * ui);
  ctx.fillText('W', cx - r + 10 * ui, cy + 4 * ui);
  ctx.fillText('E', cx + r - 10 * ui, cy + 4 * ui);
  var wind = SA.windDirection();
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(wind);
  ctx.fillStyle = SA.PAL.coral;
  ctx.beginPath();
  ctx.moveTo(r - 6 * ui, 0); ctx.lineTo(-6 * ui, -8 * ui); ctx.lineTo(-1 * ui, 0); ctx.lineTo(-6 * ui, 8 * ui);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = SA.PAL.scarfRed;
  ctx.beginPath(); ctx.arc(cx, cy, 3.6 * ui, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = SA.PAL.inkTeal;
  ctx.font = '800 ' + Math.round(16.5 * ui) + 'px system-ui, sans-serif';
  ctx.fillText('Wind → ' + SA.compassName(wind), x + 104 * ui, y + 34 * ui);
  /* Tide gauge: a little wave tank. */
  var tide = SA.tideHeight();
  ctx.font = '700 ' + Math.round(14.5 * ui) + 'px system-ui, sans-serif';
  ctx.fillStyle = '#274b5c';
  ctx.fillText(SA.tideLabel(), x + 104 * ui, y + 58 * ui);
  var tankX = x + 104 * ui, tankY = y + 68 * ui, tankW = 188 * ui, tankH = 16 * ui;
  ctx.strokeStyle = SA.PAL.inkTeal; ctx.lineWidth = 1.8;
  ctx.strokeRect(tankX, tankY, tankW, tankH);
  ctx.fillStyle = SA.PAL.midWater;
  var fillH = (tide * 0.5 + 0.5) * tankH;
  ctx.fillRect(tankX + 1.5, tankY + tankH - fillH, tankW - 3, fillH - 1);
  ctx.fillStyle = SA.PAL.sand;
  ctx.fillRect(tankX + tankW * 0.62, tankY + tankH - 5 * ui, tankW * 0.3, 4 * ui);
  /* Speed or shells along the bottom. */
  ctx.fillStyle = SA.PAL.inkTeal;
  ctx.font = '800 ' + Math.round(15.5 * ui) + 'px system-ui, sans-serif';
  var left = G.sailing
    ? SA.skiffSpeedKnots().toFixed(1) + ' kn' +
      (SA.runAgroundOnReef() ? ' · ON THE REEF' : ' · under sail')
    : 'Lanterns ' + SA.lanternsLitCount() + '/5 lit';
  ctx.fillText(left, x + 24 * ui, y + h - 14 * ui);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#2a7f76';
  ctx.fillText('Glass shells ' + SA.shellCount() + '/12', x + w - 20 * ui, y + h - 14 * ui);
  ctx.restore();
};

SA.drawContextPrompt = function drawContextPrompt(ctx) {
  var G = SA.G, ui = SA.uiScale();
  if (!G.prompt || G.mode !== 'play' || G.dialogue) return;
  ctx.save();
  ctx.font = '800 ' + Math.round(19 * ui) + 'px system-ui, sans-serif';
  var w = ctx.measureText(G.prompt).width + 44 * ui;
  var x = SA.viewW / 2 - w / 2, y = SA.viewH - 96 * ui;
  ctx.fillStyle = 'rgba(7,48,60,0.88)';
  ctx.strokeStyle = SA.PAL.routeGold;
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.roundRect(x, y, w, 42 * ui, 21 * ui); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(G.prompt, SA.viewW / 2, y + 28 * ui);
  ctx.restore();
};

SA.drawToast = function drawToast(ctx) {
  var G = SA.G, ui = SA.uiScale();
  if (!G.toast || G.toastT <= 0 || G.mode !== 'play') return;
  ctx.save();
  ctx.globalAlpha = SA.clamp(G.toastT / 0.8, 0, 1);
  ctx.font = '700 ' + Math.round(17.5 * ui) + 'px system-ui, sans-serif';
  var w = Math.min(ctx.measureText(G.toast).width + 48 * ui, SA.viewW - 60);
  var x = SA.viewW / 2 - w / 2, y = 74 * ui;
  ctx.fillStyle = 'rgba(255,243,214,0.94)';
  ctx.strokeStyle = SA.PAL.inkTeal;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, 40 * ui, 12 * ui); ctx.fill(); ctx.stroke();
  ctx.fillStyle = SA.PAL.inkTeal;
  ctx.textAlign = 'center';
  ctx.fillText(G.toast, SA.viewW / 2, y + 26 * ui);
  ctx.restore();
};

SA.drawDialogueBox = function drawDialogueBox(ctx) {
  var G = SA.G, ui = SA.uiScale();
  if (!G.dialogue) return;
  var line = G.dialogue.lines[G.dialogue.index];
  var w = Math.min(760 * ui, SA.viewW - 80);
  var x = SA.viewW / 2 - w / 2, y = SA.viewH - 168 * ui, h = 118 * ui;
  SA.panel(ctx, x, y, w, h, 16 * ui);
  ctx.save();
  ctx.fillStyle = SA.PAL.coral;
  ctx.beginPath(); ctx.roundRect(x + 18 * ui, y - 16 * ui, 150 * ui, 34 * ui, 10 * ui); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 ' + Math.round(17 * ui) + 'px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(line.who, x + 34 * ui, y + 7 * ui);
  ctx.fillStyle = SA.PAL.inkTeal;
  ctx.font = '600 ' + Math.round(19 * ui) + 'px system-ui, sans-serif';
  SA.wrapText(ctx, line.text, x + 28 * ui, y + 48 * ui, w - 56 * ui, 25 * ui, 2);
  ctx.fillStyle = '#7a6a4a';
  ctx.font = '700 ' + Math.round(14 * ui) + 'px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('E — continue ▸', x + w - 24 * ui, y + h - 16 * ui);
  ctx.restore();
};
