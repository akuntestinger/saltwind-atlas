'use strict';
/* The atlas: fog-of-war chart; lit lanterns reveal water and become
   fast-travel points; clicking lays a gold course. */

SA.CHART_CELL = 20;
SA.chartCols = Math.ceil(SA.WORLD_W / SA.CHART_CELL);
SA.chartRows = Math.ceil(SA.WORLD_H / SA.CHART_CELL);

SA.initChartGrid = function initChartGrid() {
  var G = SA.G;
  G.charted = new Uint8Array(SA.chartCols * SA.chartRows);
  SA.revealAround(452, 1140, 430);   // home waters are known
};

SA.revealAround = function revealAround(x, y, radius) {
  var G = SA.G;
  if (!G.charted) return;
  var cell = SA.CHART_CELL;
  var minCx = Math.max(0, Math.floor((x - radius) / cell));
  var maxCx = Math.min(SA.chartCols - 1, Math.ceil((x + radius) / cell));
  var minCy = Math.max(0, Math.floor((y - radius) / cell));
  var maxCy = Math.min(SA.chartRows - 1, Math.ceil((y + radius) / cell));
  for (var cy = minCy; cy <= maxCy; cy++) {
    for (var cx = minCx; cx <= maxCx; cx++) {
      var wx = cx * cell + cell / 2, wy = cy * cell + cell / 2;
      if (SA.dist(wx, wy, x, y) < radius) G.charted[cy * SA.chartCols + cx] = 1;
    }
  }
};

SA.revealChartedWaters = function revealChartedWaters() {
  var G = SA.G;
  var focus = G.sailing ? G.skiff : G.pell;
  SA.revealAround(focus.x, focus.y, G.sailing ? 330 : 260);
};

SA.atlasPercent = function atlasPercent() {
  var G = SA.G;
  if (!G.charted) return 0;
  var count = 0;
  for (var i = 0; i < G.charted.length; i++) count += G.charted[i];
  return Math.round(count / G.charted.length * 100);
};

/* Colour of one chart cell. On the atlas, uncharted cells are fog; on the
   minimap the coast always shows but fogged water is dimmed. */
SA.chartCellColour = function chartCellColour(cx, cy, atlasStyle) {
  var cell = SA.CHART_CELL;
  var x = cx * cell + cell / 2, y = cy * cell + cell / 2;
  var charted = SA.G.charted && SA.G.charted[cy * SA.chartCols + cx];
  if (atlasStyle && !charted) {
    return ((cx + cy) % 2 === 0) ? '#cbb68d' : '#c3b28c';
  }
  var h = SA.heightAt(x, y);
  var colour;
  if (h >= SA.LAND_LEVEL + 0.13) {
    var biome = SA.biomeAt(x, y);
    colour = biome === 'salt' ? '#f1e9da'
      : biome === 'mangrove' ? '#2d6a4f'
      : biome === 'rock' ? '#8d8577' : '#7fb069';
  } else if (h >= SA.LAND_LEVEL) colour = '#f2d492';
  else if (h >= SA.BEACH_LEVEL) colour = '#5fc9bc';
  else if (SA.sandbarExposure(x, y) > 0.25) colour = '#e9cf8e';
  else if (SA.reefDepthAt(x, y) > 0.4) colour = '#2ec4b6';
  else if (h > -0.2) colour = '#1d8a9c';
  else colour = '#146b7d';
  if (!charted && !atlasStyle) colour = SA.dimColour(colour);
  return colour;
};

SA.dimColour = function dimColour(hex) {
  var r = parseInt(hex.slice(1, 3), 16);
  var g = parseInt(hex.slice(3, 5), 16);
  var b = parseInt(hex.slice(5, 7), 16);
  r = Math.round(r * 0.55 + 40); g = Math.round(g * 0.55 + 44); b = Math.round(b * 0.55 + 48);
  return 'rgb(' + r + ',' + g + ',' + b + ')';
};

SA.atlasGeometry = function atlasGeometry() {
  var margin = 34;
  var mapW = SA.viewW * 0.66 - margin;
  var mapH = SA.viewH - margin * 2 - 54;
  var scale = Math.min(mapW / SA.WORLD_W, mapH / SA.WORLD_H);
  return {
    x: margin, y: margin + 40,
    w: SA.WORLD_W * scale, h: SA.WORLD_H * scale, scale: scale
  };
};

SA.drawAtlasMap = function drawAtlasMap(ctx) {
  var G = SA.G, ui = SA.uiScale();
  ctx.save();
  ctx.fillStyle = 'rgba(7,48,60,0.72)';
  ctx.fillRect(0, 0, SA.viewW, SA.viewH);
  var geo = SA.atlasGeometry();
  /* Parchment sheet. */
  ctx.fillStyle = '#f3e5c3';
  ctx.strokeStyle = SA.PAL.woodDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(geo.x - 14, geo.y - 52, geo.w + 28, geo.h + 76, 16);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = SA.PAL.inkTeal;
  ctx.font = '800 ' + Math.round(25 * ui) + 'px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('The Saltwind Atlas — Vessra', geo.x, geo.y - 16);
  ctx.textAlign = 'right';
  ctx.font = '800 ' + Math.round(19 * ui) + 'px system-ui, sans-serif';
  ctx.fillStyle = SA.PAL.coralDark;
  ctx.fillText(SA.atlasPercent() + '% charted', geo.x + geo.w, geo.y - 16);
  /* Chart cells with fog. */
  var cell = SA.CHART_CELL;
  for (var cy = 0; cy < SA.chartRows; cy++) {
    for (var cx = 0; cx < SA.chartCols; cx++) {
      var charted = G.charted[cy * SA.chartCols + cx];
      ctx.fillStyle = charted ? SA.chartCellColour(cx, cy, true)
        : ((cx * 7 + cy * 13) % 5 === 0 ? '#c9b68d' : '#d3bf96');
      ctx.fillRect(geo.x + cx * cell * geo.scale, geo.y + cy * cell * geo.scale,
        cell * geo.scale + 0.7, cell * geo.scale + 0.7);
    }
  }
  /* Fog wisps over uncharted water. */
  ctx.fillStyle = 'rgba(243,229,195,0.5)';
  for (var i = 0; i < 26; i++) {
    var fx = geo.x + ((i * 173) % 100) / 100 * geo.w;
    var fy = geo.y + ((i * 291) % 100) / 100 * geo.h;
    var wx = (fx - geo.x) / geo.scale, wy = (fy - geo.y) / geo.scale;
    var ccx = Math.floor(wx / cell), ccy = Math.floor(wy / cell);
    if (ccx >= 0 && ccy >= 0 && ccx < SA.chartCols && ccy < SA.chartRows &&
        !G.charted[ccy * SA.chartCols + ccx]) {
      ctx.beginPath();
      ctx.ellipse(fx, fy, 44 * ui, 15 * ui, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  /* Buoy channel and gold course. */
  ctx.strokeStyle = 'rgba(228,87,46,0.75)';
  ctx.lineWidth = 2.4;
  ctx.setLineDash([1, 7]);
  ctx.lineCap = 'round';
  ctx.beginPath();
  SA.BUOYS.slice(0, 10).forEach(function (buoy, idx) {
    var px = geo.x + buoy.x * geo.scale, py = geo.y + buoy.y * geo.scale;
    if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.stroke();
  ctx.setLineDash([]);
  var focus = G.sailing ? G.skiff : G.pell;
  var target = G.waypoint || SA.currentObjective().target;
  ctx.strokeStyle = SA.PAL.routeGold;
  ctx.lineWidth = 4;
  ctx.setLineDash([2, 10]);
  ctx.lineDashOffset = -G.time * 20;
  ctx.beginPath();
  ctx.moveTo(geo.x + focus.x * geo.scale, geo.y + focus.y * geo.scale);
  ctx.lineTo(geo.x + target.x * geo.scale, geo.y + target.y * geo.scale);
  ctx.stroke();
  ctx.setLineDash([]);
  /* Lanterns: lit ones glow and are fast-travel points. */
  SA.LANTERNS.forEach(function (lantern) {
    var lx = geo.x + lantern.x * geo.scale, ly = geo.y + lantern.y * geo.scale;
    var lit = G.lanternsLit[lantern.id];
    var cellX = Math.floor(lantern.x / cell), cellY = Math.floor(lantern.y / cell);
    if (!lit && !G.charted[cellY * SA.chartCols + cellX]) return;
    if (lit) {
      var glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 30 * ui);
      glow.addColorStop(0, 'rgba(255,197,61,0.75)');
      glow.addColorStop(1, 'rgba(255,197,61,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(lx, ly, 30 * ui, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = lit ? SA.PAL.routeGold : '#8d8577';
    ctx.strokeStyle = SA.PAL.inkTeal;
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(lx, ly, 7 * ui, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff7dd';
    ctx.beginPath(); ctx.arc(lx, ly, 2.8 * ui, 0, Math.PI * 2); ctx.fill();
  });
  /* Landmark names once discovered. */
  ctx.font = '700 ' + Math.round(14.5 * ui) + 'px Georgia, serif';
  ctx.textAlign = 'center';
  SA.LANDMARKS.forEach(function (mark) {
    if (!G.discovered[mark.id]) return;
    var mx = geo.x + mark.x * geo.scale, my = geo.y + mark.y * geo.scale;
    ctx.fillStyle = 'rgba(243,229,195,0.85)';
    var tw = ctx.measureText(mark.name).width;
    ctx.fillRect(mx - tw / 2 - 5, my - 24 * ui, tw + 10, 19 * ui);
    ctx.fillStyle = SA.PAL.inkTeal;
    ctx.fillText(mark.name, mx, my - 10 * ui);
  });
  /* Pell. */
  var px2 = geo.x + focus.x * geo.scale, py2 = geo.y + focus.y * geo.scale;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = SA.PAL.inkTeal;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(px2, py2, 8 * ui, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = SA.PAL.scarfRed;
  ctx.beginPath(); ctx.arc(px2, py2, 4 * ui, 0, Math.PI * 2); ctx.fill();
  /* Compass rose in the corner of the sheet. */
  SA.drawChartCompassRose(ctx, geo.x + geo.w - 44 * ui, geo.y + 48 * ui, 34 * ui);
  ctx.restore();
  SA.drawAtlasSidePanel(ctx, geo);
};

SA.drawChartCompassRose = function drawChartCompassRose(ctx, cx, cy, r) {
  ctx.save();
  ctx.strokeStyle = SA.PAL.woodDark;
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  for (var i = 0; i < 8; i++) {
    var a = i * Math.PI / 4 - Math.PI / 2;
    var len = i % 2 === 0 ? r : r * 0.6;
    ctx.fillStyle = i === 0 ? SA.PAL.scarfRed : SA.PAL.inkTeal;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
    ctx.lineTo(cx + Math.cos(a + 0.32) * r * 0.3, cy + Math.sin(a + 0.32) * r * 0.3);
    ctx.lineTo(cx + Math.cos(a - 0.32) * r * 0.3, cy + Math.sin(a - 0.32) * r * 0.3);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = SA.PAL.inkTeal;
  ctx.font = '800 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('N', cx, cy - r - 7);
  ctx.restore();
};

SA.drawAtlasSidePanel = function drawAtlasSidePanel(ctx, geo) {
  var G = SA.G, ui = SA.uiScale();
  var x = geo.x + geo.w + 44;
  var w = SA.viewW - x - 30;
  var y = geo.y - 52;
  SA.panel(ctx, x, y, w, geo.h + 76, 16);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = SA.PAL.inkTeal;
  ctx.font = '800 ' + Math.round(21 * ui) + 'px Georgia, serif';
  ctx.fillText('The Long Dusk', x + 24 * ui, y + 42 * ui);
  ctx.font = '600 ' + Math.round(15 * ui) + 'px system-ui, sans-serif';
  ctx.fillStyle = '#274b5c';
  SA.wrapText(ctx, 'Relight the five tide lanterns and sail home before the festival.',
    x + 24 * ui, y + 68 * ui, w - 48 * ui, 20 * ui, 3);
  var objective = SA.currentObjective();
  ctx.fillStyle = SA.PAL.coralDark;
  ctx.font = '800 ' + Math.round(17 * ui) + 'px system-ui, sans-serif';
  ctx.fillText(objective.title, x + 24 * ui, y + 140 * ui);
  ctx.fillStyle = SA.PAL.inkTeal;
  ctx.font = '600 ' + Math.round(15.5 * ui) + 'px system-ui, sans-serif';
  SA.wrapText(ctx, objective.text, x + 24 * ui, y + 166 * ui, w - 48 * ui, 21 * ui, 3);
  var ly = y + 246 * ui;
  ctx.font = '800 ' + Math.round(16 * ui) + 'px system-ui, sans-serif';
  ctx.fillText('Tide lanterns', x + 24 * ui, ly);
  SA.LANTERNS.forEach(function (lantern, i) {
    var lit = G.lanternsLit[lantern.id];
    ctx.fillStyle = lit ? SA.PAL.routeGold : '#b9ac8e';
    ctx.strokeStyle = SA.PAL.inkTeal;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(x + 34 * ui, ly + 26 * ui + i * 30 * ui, 8 * ui, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = SA.PAL.inkTeal;
    ctx.font = '600 ' + Math.round(14.5 * ui) + 'px system-ui, sans-serif';
    ctx.fillText(lantern.name.replace(' lantern', '') + (lit ? ' — lit' : ' — dark'),
      x + 52 * ui, ly + 31 * ui + i * 30 * ui);
  });
  var sy = ly + 26 * ui + SA.LANTERNS.length * 30 * ui + 22 * ui;
  ctx.font = '800 ' + Math.round(16 * ui) + 'px system-ui, sans-serif';
  ctx.fillText('Glass shells ' + SA.shellCount() + ' / 12', x + 24 * ui, sy);
  ctx.font = '600 ' + Math.round(14.5 * ui) + 'px system-ui, sans-serif';
  ctx.fillStyle = '#274b5c';
  SA.wrapText(ctx, 'Click the chart to lay a gold course. Click a lit lantern to ride its light there. M or Esc to close.',
    x + 24 * ui, sy + 30 * ui, w - 48 * ui, 20 * ui, 4);
  /* Legend. */
  var gy = y + geo.h + 76 - 118 * ui;
  var legend = [
    ['#e4572e', 'channel buoys'], ['#2ec4b6', 'reef shallows'],
    ['#e9cf8e', 'sandbar (low tide)'], ['#ffc53d', 'your course']
  ];
  legend.forEach(function (item, i) {
    ctx.fillStyle = item[0];
    ctx.fillRect(x + 24 * ui, gy + i * 26 * ui - 11 * ui, 18 * ui, 12 * ui);
    ctx.fillStyle = SA.PAL.inkTeal;
    ctx.font = '600 ' + Math.round(14 * ui) + 'px system-ui, sans-serif';
    ctx.fillText(item[1], x + 52 * ui, gy + i * 26 * ui);
  });
  ctx.restore();
};

SA.atlasClick = function atlasClick(mx, my) {
  var G = SA.G;
  var geo = SA.atlasGeometry();
  if (mx < geo.x || mx > geo.x + geo.w || my < geo.y || my > geo.y + geo.h) {
    G.mode = 'play';
    return;
  }
  var wx = (mx - geo.x) / geo.scale, wy = (my - geo.y) / geo.scale;
  /* Fast travel between lit lanterns. */
  for (var i = 0; i < SA.LANTERNS.length; i++) {
    var lantern = SA.LANTERNS[i];
    if (G.lanternsLit[lantern.id] && SA.dist(wx, wy, lantern.x, lantern.y) < 90) {
      SA.fastTravelBetweenLanterns(lantern);
      return;
    }
  }
  SA.setWaypoint(wx, wy);
  G.mode = 'play';
};

SA.fastTravelBetweenLanterns = function fastTravelBetweenLanterns(lantern) {
  var G = SA.G;
  /* Arrive in open water beside the lantern, Mothwing and all. */
  var spots = [[0, 130], [130, 60], [-130, 60], [0, -140], [150, -40], [-150, -40]];
  for (var i = 0; i < spots.length; i++) {
    var x = lantern.x + spots[i][0], y = lantern.y + spots[i][1];
    if (SA.isSailable(x, y)) {
      G.skiff.x = x; G.skiff.y = y;
      G.skiff.vx = 0; G.skiff.vy = 0;
      G.pell.x = x; G.pell.y = y;
      G.sailing = true;
      G.mode = 'play';
      SA.snapCameraToPell();
      SA.burstLanternSparks(x, y);
      SA.lanternChime();
      SA.showToast('Riding the light to the ' + lantern.name + '.');
      return;
    }
  }
};
