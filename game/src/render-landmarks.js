'use strict';
/* Vessra's landmarks, each known by silhouette alone: lighthouse, arch,
   spires, copper dome, conch, bell, windmill, Great Lantern. */

SA.shadowEllipse = function shadowEllipse(ctx, x, y, rx, ry) {
  ctx.fillStyle = 'rgba(58,46,79,0.28)';
  ctx.beginPath(); ctx.ellipse(x + rx * 0.24, y + ry * 0.4, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
};

SA.drawListeningLighthouse = function drawListeningLighthouse(ctx, s, scale) {
  var G = SA.G, P = SA.PAL, lit = G.lanternsLit.lighthouse;
  var w = 34 * scale, h = 168 * scale;
  SA.shadowEllipse(ctx, s.x, s.y + 4, w * 1.15, 11 * scale);
  /* Tapered tower with coral bands. */
  var bands = 5;
  for (var i = 0; i < bands; i++) {
    var y0 = s.y - h * i / bands, y1 = s.y - h * (i + 1) / bands;
    var w0 = w * (1 - i / bands * 0.38), w1 = w * (1 - (i + 1) / bands * 0.38);
    ctx.fillStyle = i % 2 === 0 ? P.cream : P.coral;
    ctx.beginPath();
    ctx.moveTo(s.x - w0, y0); ctx.lineTo(s.x + w0, y0);
    ctx.lineTo(s.x + w1, y1); ctx.lineTo(s.x - w1, y1);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(58,46,79,0.16)';
    ctx.beginPath();
    ctx.moveTo(s.x + w0 * 0.35, y0); ctx.lineTo(s.x + w0, y0);
    ctx.lineTo(s.x + w1, y1); ctx.lineTo(s.x + w1 * 0.35, y1);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = P.inkTeal; ctx.lineWidth = 2.4 * scale;
  ctx.beginPath();
  ctx.moveTo(s.x - w, s.y); ctx.lineTo(s.x - w * 0.62, s.y - h);
  ctx.moveTo(s.x + w, s.y); ctx.lineTo(s.x + w * 0.62, s.y - h);
  ctx.stroke();
  /* Gallery, lamp room and cap. */
  var topY = s.y - h;
  ctx.fillStyle = P.inkTeal;
  ctx.fillRect(s.x - w * 0.85, topY - 8 * scale, w * 1.7, 8 * scale);
  ctx.fillStyle = lit ? P.routeGold : '#9db8bd';
  ctx.fillRect(s.x - w * 0.52, topY - 34 * scale, w * 1.04, 26 * scale);
  ctx.strokeStyle = P.inkTeal; ctx.lineWidth = 2 * scale;
  ctx.strokeRect(s.x - w * 0.52, topY - 34 * scale, w * 1.04, 26 * scale);
  ctx.fillStyle = P.coralDark;
  ctx.beginPath();
  ctx.moveTo(s.x - w * 0.78, topY - 34 * scale);
  ctx.lineTo(s.x, topY - 58 * scale);
  ctx.lineTo(s.x + w * 0.78, topY - 34 * scale);
  ctx.closePath(); ctx.fill();
  if (lit) {
    var sweep = Math.sin(G.time * 0.7) * 0.9;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var grad = ctx.createLinearGradient(s.x, topY - 21 * scale,
      s.x + Math.cos(sweep) * 340 * scale, topY - 21 * scale + Math.sin(sweep) * 90 * scale);
    grad.addColorStop(0, 'rgba(255,220,120,0.5)');
    grad.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(s.x, topY - 21 * scale);
    ctx.lineTo(s.x + Math.cos(sweep - 0.13) * 340 * scale, topY - 21 * scale + Math.sin(sweep - 0.13) * 340 * scale * 0.4);
    ctx.lineTo(s.x + Math.cos(sweep + 0.13) * 340 * scale, topY - 21 * scale + Math.sin(sweep + 0.13) * 340 * scale * 0.4);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  /* Keeper's cottage at the foot. */
  SA.drawHouseShape(ctx, s.x + 62 * scale, s.y + 10 * scale, 64 * scale, 44 * scale, P.coral, 1);
};

SA.drawWidowsArch = function drawWidowsArch(ctx, s, scale) {
  var P = SA.PAL;
  /* Drawn from the midpoint so the span is one silhouette. */
  var halfSpan = 96 * scale, rise = 118 * scale, thick = 26 * scale;
  ctx.save();
  ctx.strokeStyle = P.rockDark;
  ctx.lineWidth = thick + 7 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(s.x - halfSpan, s.y + 26 * scale);
  ctx.quadraticCurveTo(s.x, s.y - rise * 1.55, s.x + halfSpan, s.y + 8 * scale);
  ctx.stroke();
  ctx.strokeStyle = P.rock;
  ctx.lineWidth = thick;
  ctx.beginPath();
  ctx.moveTo(s.x - halfSpan, s.y + 26 * scale);
  ctx.quadraticCurveTo(s.x, s.y - rise * 1.55, s.x + halfSpan, s.y + 8 * scale);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(241,233,218,0.75)';
  ctx.lineWidth = 5 * scale;
  ctx.beginPath();
  ctx.moveTo(s.x - halfSpan * 0.92, s.y + 6 * scale);
  ctx.quadraticCurveTo(s.x, s.y - rise * 1.62, s.x + halfSpan * 0.92, s.y - 10 * scale);
  ctx.stroke();
  /* Grass tufts and a hanging lantern at the crown. */
  ctx.fillStyle = P.grass;
  [[-0.55, -0.86], [-0.1, -1.06], [0.4, -0.94]].forEach(function (off) {
    ctx.beginPath();
    ctx.ellipse(s.x + off[0] * halfSpan, s.y + off[1] * rise, 17 * scale, 8 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  var sway = Math.sin(SA.G.time * 1.3) * 5 * scale;
  ctx.strokeStyle = P.inkTeal; ctx.lineWidth = 2 * scale;
  ctx.beginPath();
  ctx.moveTo(s.x, s.y - rise * 1.28);
  ctx.lineTo(s.x + sway, s.y - rise * 1.28 + 30 * scale);
  ctx.stroke();
  ctx.fillStyle = SA.G.lanternsLit.arch ? P.routeGold : '#9db8bd';
  ctx.fillRect(s.x + sway - 7 * scale, s.y - rise * 1.28 + 30 * scale, 14 * scale, 18 * scale);
  ctx.strokeRect(s.x + sway - 7 * scale, s.y - rise * 1.28 + 30 * scale, 14 * scale, 18 * scale);
  ctx.restore();
};

SA.drawThreeSisters = function drawThreeSisters(ctx, s, scale) {
  var P = SA.PAL;
  var spires = [
    { dx: -104, h: 150, w: 34 }, { dx: 0, h: 196, w: 40 }, { dx: 108, h: 132, w: 31 }
  ];
  spires.forEach(function (spire) {
    var x = s.x + spire.dx * scale, h = spire.h * scale, w = spire.w * scale;
    SA.shadowEllipse(ctx, x, s.y + 6 * scale, w * 1.3, 9 * scale);
    ctx.fillStyle = P.rock;
    ctx.beginPath();
    ctx.moveTo(x - w, s.y + 8 * scale);
    ctx.lineTo(x - w * 0.34, s.y - h * 0.72);
    ctx.lineTo(x, s.y - h);
    ctx.lineTo(x + w * 0.4, s.y - h * 0.66);
    ctx.lineTo(x + w, s.y + 8 * scale);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.rockDark;
    ctx.beginPath();
    ctx.moveTo(x, s.y - h);
    ctx.lineTo(x + w * 0.4, s.y - h * 0.66);
    ctx.lineTo(x + w, s.y + 8 * scale);
    ctx.lineTo(x + w * 0.18, s.y + 8 * scale);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(241,233,218,0.8)';
    ctx.lineWidth = 3.4 * scale;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.62, s.y - h * 0.42);
    ctx.lineTo(x + w * 0.58, s.y - h * 0.42);
    ctx.stroke();
    ctx.fillStyle = P.grass;
    ctx.beginPath();
    ctx.ellipse(x - w * 0.2, s.y - h * 0.44, w * 0.42, 6 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  });
};

SA.drawSunkenObservatory = function drawSunkenObservatory(ctx, s, scale) {
  var P = SA.PAL;
  var r = 86 * scale;
  SA.shadowEllipse(ctx, s.x, s.y + 10 * scale, r * 1.1, 15 * scale);
  /* Stone drum, half-sunk, with arched windows. */
  ctx.fillStyle = P.saltBand;
  ctx.fillRect(s.x - r * 0.92, s.y - 52 * scale, r * 1.84, 58 * scale);
  ctx.fillStyle = 'rgba(58,46,79,0.18)';
  ctx.fillRect(s.x + r * 0.3, s.y - 52 * scale, r * 0.62, 58 * scale);
  ctx.strokeStyle = P.inkTeal; ctx.lineWidth = 2.4 * scale;
  ctx.strokeRect(s.x - r * 0.92, s.y - 52 * scale, r * 1.84, 58 * scale);
  [-0.58, -0.2, 0.2, 0.58].forEach(function (off) {
    var wx = s.x + off * r;
    ctx.fillStyle = SA.isDuskOrNight() ? P.routeGold : P.inkTeal;
    ctx.beginPath();
    ctx.moveTo(wx - 9 * scale, s.y - 6 * scale);
    ctx.lineTo(wx - 9 * scale, s.y - 30 * scale);
    ctx.arc(wx, s.y - 30 * scale, 9 * scale, Math.PI, 0);
    ctx.lineTo(wx + 9 * scale, s.y - 6 * scale);
    ctx.closePath(); ctx.fill();
  });
  /* The great copper-green dome with its telescope slit. */
  ctx.fillStyle = P.copperDome;
  ctx.beginPath();
  ctx.arc(s.x, s.y - 52 * scale, r, Math.PI, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(20,80,70,0.45)';
  ctx.beginPath();
  ctx.arc(s.x, s.y - 52 * scale, r, Math.PI * 1.55, 0);
  ctx.lineTo(s.x, s.y - 52 * scale);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(7,48,60,0.55)';
  ctx.lineWidth = 2.6 * scale;
  for (var i = 1; i < 5; i++) {
    var a = Math.PI + i * Math.PI / 5;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y - 52 * scale - r * 0.96);
    ctx.quadraticCurveTo(
      s.x + Math.cos(a) * r * 0.72, s.y - 52 * scale + Math.sin(a) * r * 0.72,
      s.x + Math.cos(a) * r, s.y - 52 * scale + Math.sin(a) * r);
    ctx.stroke();
  }
  ctx.fillStyle = P.inkTeal;
  ctx.save();
  ctx.translate(s.x + r * 0.16, s.y - 52 * scale - r * 0.82);
  ctx.rotate(-0.5);
  ctx.fillRect(-7 * scale, -30 * scale, 14 * scale, 44 * scale);
  ctx.restore();
  ctx.fillStyle = P.routeGold;
  ctx.beginPath();
  ctx.arc(s.x, s.y - 52 * scale - r - 6 * scale, 6 * scale, 0, Math.PI * 2);
  ctx.fill();
  /* Broken colonnade in the shallows. */
  [-1.35, -1.12, 1.18, 1.42].forEach(function (off, i) {
    var cx = s.x + off * r;
    var ch = (34 + (i % 2) * 22) * scale;
    ctx.fillStyle = P.saltCliff;
    ctx.fillRect(cx - 7 * scale, s.y + 8 * scale - ch, 14 * scale, ch);
    ctx.strokeStyle = 'rgba(7,48,60,0.5)';
    ctx.strokeRect(cx - 7 * scale, s.y + 8 * scale - ch, 14 * scale, ch);
  });
};

SA.drawGreatConch = function drawGreatConch(ctx, s, scale) {
  var P = SA.PAL;
  var r = 62 * scale;
  SA.shadowEllipse(ctx, s.x, s.y + 8 * scale, r * 1.15, 12 * scale);
  ctx.save();
  ctx.translate(s.x, s.y - r * 0.55);
  ctx.rotate(-0.22);
  /* Spiral shell in cream and rose. */
  var rings = [
    { r: 1.0, c: '#f7e3c8' }, { r: 0.78, c: '#f3c6a5' },
    { r: 0.57, c: '#ee9d8a' }, { r: 0.38, c: '#e4572e' }, { r: 0.2, c: '#c2431f' }
  ];
  rings.forEach(function (ring, i) {
    ctx.fillStyle = ring.c;
    ctx.beginPath();
    ctx.arc(i * r * 0.13, -i * r * 0.1, r * ring.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(122,58,32,0.55)';
    ctx.lineWidth = 2.4 * scale;
    ctx.stroke();
  });
  /* The dark mouth Pell can step into. */
  ctx.fillStyle = '#5c2e35';
  ctx.beginPath();
  ctx.ellipse(-r * 0.42, r * 0.42, r * 0.34, r * 0.46, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 5 * scale;
  ctx.beginPath();
  ctx.ellipse(-r * 0.42, r * 0.42, r * 0.36, r * 0.48, 0.5, Math.PI * 0.7, Math.PI * 1.75);
  ctx.stroke();
  ctx.restore();
};

SA.drawBellReef = function drawBellReef(ctx, s, scale) {
  var P = SA.PAL;
  SA.shadowEllipse(ctx, s.x, s.y + 8 * scale, 40 * scale, 9 * scale);
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 7 * scale;
  ctx.lineCap = 'round';
  [[-26, 34], [26, 34], [-8, 44], [10, 44]].forEach(function (leg) {
    ctx.beginPath();
    ctx.moveTo(s.x + leg[0] * scale * 0.55, s.y - 78 * scale);
    ctx.lineTo(s.x + leg[0] * scale, s.y + leg[1] * scale * 0.4);
    ctx.stroke();
  });
  ctx.fillStyle = P.wood;
  ctx.fillRect(s.x - 36 * scale, s.y - 92 * scale, 72 * scale, 10 * scale);
  /* The bronze bell, swinging a little with the swell. */
  var swing = Math.sin(SA.G.time * 1.1) * 0.09;
  ctx.save();
  ctx.translate(s.x, s.y - 84 * scale);
  ctx.rotate(swing);
  ctx.fillStyle = '#b98a3c';
  ctx.beginPath();
  ctx.moveTo(-6 * scale, 0);
  ctx.quadraticCurveTo(-24 * scale, 14 * scale, -27 * scale, 42 * scale);
  ctx.lineTo(27 * scale, 42 * scale);
  ctx.quadraticCurveTo(24 * scale, 14 * scale, 6 * scale, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a6425';
  ctx.fillRect(-29 * scale, 42 * scale, 58 * scale, 8 * scale);
  ctx.fillStyle = 'rgba(255,243,214,0.65)';
  ctx.beginPath();
  ctx.ellipse(-11 * scale, 20 * scale, 6 * scale, 15 * scale, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  SA.drawLanternPost(ctx, s.x + 46 * scale, s.y + 6 * scale, scale, SA.G.lanternsLit.bellreef);
};

SA.drawWindmillOfTides = function drawWindmillOfTides(ctx, s, scale) {
  var P = SA.PAL;
  var h = 118 * scale;
  SA.shadowEllipse(ctx, s.x, s.y + 4, 34 * scale, 9 * scale);
  ctx.fillStyle = P.cream;
  ctx.beginPath();
  ctx.moveTo(s.x - 27 * scale, s.y);
  ctx.lineTo(s.x - 17 * scale, s.y - h);
  ctx.lineTo(s.x + 17 * scale, s.y - h);
  ctx.lineTo(s.x + 27 * scale, s.y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(58,46,79,0.15)';
  ctx.beginPath();
  ctx.moveTo(s.x + 6 * scale, s.y);
  ctx.lineTo(s.x + 17 * scale, s.y - h);
  ctx.lineTo(s.x + 27 * scale, s.y);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = P.inkTeal; ctx.lineWidth = 2.2 * scale;
  ctx.beginPath();
  ctx.moveTo(s.x - 27 * scale, s.y); ctx.lineTo(s.x - 17 * scale, s.y - h);
  ctx.moveTo(s.x + 27 * scale, s.y); ctx.lineTo(s.x + 17 * scale, s.y - h);
  ctx.stroke();
  ctx.fillStyle = P.coralDark;
  ctx.beginPath();
  ctx.moveTo(s.x - 24 * scale, s.y - h);
  ctx.lineTo(s.x, s.y - h - 30 * scale);
  ctx.lineTo(s.x + 24 * scale, s.y - h);
  ctx.closePath(); ctx.fill();
  /* Sails turn with the true wind; the cap weathervanes. */
  var hubY = s.y - h - 8 * scale;
  var spin = SA.G.time * (0.5 + SA.sailPowerForHeading(SA.windDirection()) * 0.9);
  ctx.save();
  ctx.translate(s.x, hubY);
  for (var i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate(spin + i * Math.PI / 2);
    ctx.fillStyle = P.cream;
    ctx.strokeStyle = P.woodDark;
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(52 * scale, -11 * scale);
    ctx.lineTo(56 * scale, 9 * scale);
    ctx.lineTo(0, 5 * scale);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = P.coral;
    ctx.fillRect(38 * scale, -8 * scale, 15 * scale, 14 * scale);
    ctx.restore();
  }
  ctx.fillStyle = P.woodDark;
  ctx.beginPath(); ctx.arc(0, 0, 7 * scale, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
};

SA.drawGreatLantern = function drawGreatLantern(ctx, s, scale) {
  var P = SA.PAL, lit = SA.G.lanternsLit.great, u = scale;
  var top = s.y - 156 * u, foot = s.y - 81 * u, chH = foot - top;
  SA.shadowEllipse(ctx, s.x, s.y + 6, 73 * u, 12 * u);
  function poly(pts, fill) {
    ctx.beginPath();
    pts.forEach(function (pt, i) {
      ctx[i ? 'lineTo' : 'moveTo'](s.x + pt[0] * u, s.y + pt[1] * u);
    });
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    ctx.strokeStyle = 'rgba(7,48,60,0.65)'; ctx.lineWidth = 2.2 * u; ctx.stroke();
  }
  /* Stepped plinth, tapered pedestal, arched door. */
  [[-65, -16, 130], [-52, -34, 104]].forEach(function (r) {
    ctx.fillStyle = P.saltBand;
    ctx.fillRect(s.x + r[0] * u, s.y + r[1] * u, r[2] * u, 18 * u);
    ctx.strokeStyle = 'rgba(7,48,60,0.55)'; ctx.lineWidth = 2 * u;
    ctx.strokeRect(s.x + r[0] * u, s.y + r[1] * u, r[2] * u, 18 * u);
  });
  poly([[-37, -34], [-27, -81], [27, -81], [37, -34]], P.saltCliff);
  poly([[9, -34], [27, -81], [37, -34]], 'rgba(58,46,79,0.16)');
  ctx.fillStyle = P.woodDark;
  ctx.beginPath();
  ctx.moveTo(s.x - 11 * u, s.y - 34 * u); ctx.lineTo(s.x - 11 * u, s.y - 62 * u);
  ctx.arc(s.x, s.y - 62 * u, 11 * u, Math.PI, 0);
  ctx.lineTo(s.x + 11 * u, s.y - 34 * u); ctx.closePath(); ctx.fill();
  /* Chamber: hanging-lantern silhouette, dark frame, gold outline,
     faint ember in the glass until the three flames arrive. */
  function chamber() {
    ctx.beginPath();
    ctx.moveTo(s.x - 30 * u, top);
    ctx.quadraticCurveTo(s.x - 45 * u, top + chH / 2, s.x - 30 * u, foot);
    ctx.lineTo(s.x + 30 * u, foot);
    ctx.quadraticCurveTo(s.x + 45 * u, top + chH / 2, s.x + 30 * u, top);
    ctx.closePath();
  }
  var glass = ctx.createLinearGradient(s.x, top, s.x, foot);
  (lit ? ['#ffe9a8', P.routeGold, '#f59e2e'] : ['#a8bfc0', '#cbb98d', '#e0aa5e'])
    .forEach(function (c, i) { glass.addColorStop(i / 2, c); });
  chamber(); ctx.fillStyle = glass; ctx.fill();
  var fw = (lit ? 17 : 10) * u, tip = top + chH * (lit ? 0.22 : 0.34);
  ctx.fillStyle = lit ? '#fff7dd' : 'rgba(255,197,61,0.85)';
  ctx.beginPath(); ctx.moveTo(s.x, tip);
  ctx.quadraticCurveTo(s.x + fw, top + chH * 0.52, s.x, top + chH * 0.72);
  ctx.quadraticCurveTo(s.x - fw, top + chH * 0.52, s.x, tip); ctx.fill();
  ctx.save(); chamber(); ctx.clip();
  ctx.strokeStyle = P.inkTeal; ctx.lineWidth = 3.4 * u;
  [-20, 0, 20].forEach(function (off) {
    ctx.beginPath(); ctx.moveTo(s.x + off * u, top - 2 * u);
    ctx.quadraticCurveTo(s.x + off * 1.45 * u, top + chH / 2, s.x + off * u, foot + 2 * u);
    ctx.stroke();
  });
  ctx.lineWidth = 4.4 * u;
  [0.04, 0.5, 0.96].forEach(function (f) {
    ctx.beginPath();
    ctx.moveTo(s.x - 52 * u, top + chH * f); ctx.lineTo(s.x + 52 * u, top + chH * f);
    ctx.stroke();
  });
  ctx.restore();
  chamber(); ctx.strokeStyle = P.routeGold; ctx.lineWidth = 2.6 * u; ctx.stroke();
  ctx.strokeStyle = P.inkTeal; ctx.lineWidth = 2.4 * u;
  ctx.beginPath(); ctx.moveTo(s.x, foot); ctx.lineTo(s.x, foot + 12 * u); ctx.stroke();
  poly([[-8, -69], [8, -69], [0, -51]], P.coral);   // tassel
  /* Two-tier copper cap, coral trim, hanging mini lanterns, finial. */
  ctx.fillStyle = P.copperDome;
  ctx.beginPath();
  ctx.moveTo(s.x - 61 * u, top - 4 * u);
  ctx.quadraticCurveTo(s.x - 36 * u, top - 30 * u, s.x, top - 34 * u);
  ctx.quadraticCurveTo(s.x + 36 * u, top - 30 * u, s.x + 61 * u, top - 4 * u);
  ctx.quadraticCurveTo(s.x + 42 * u, top + 6 * u, s.x, top + 4 * u);
  ctx.quadraticCurveTo(s.x - 42 * u, top + 6 * u, s.x - 61 * u, top - 4 * u);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = P.inkTeal; ctx.lineWidth = 2.4 * u; ctx.stroke();
  ctx.strokeStyle = P.coral; ctx.lineWidth = 3.4 * u;
  ctx.beginPath(); ctx.moveTo(s.x - 57 * u, top - u);
  ctx.quadraticCurveTo(s.x, top + 9 * u, s.x + 57 * u, top - u); ctx.stroke();
  poly([[-27, -188], [0, -218], [27, -188]], P.coralDark);
  [-56, 56].forEach(function (off) {
    var hx = s.x + off * u;
    ctx.strokeStyle = P.inkTeal; ctx.lineWidth = 2 * u;
    ctx.beginPath(); ctx.moveTo(hx, top - 2 * u); ctx.lineTo(hx, top + 12 * u); ctx.stroke();
    ctx.fillStyle = P.inkTeal; ctx.fillRect(hx - 8 * u, top + 12 * u, 16 * u, 20 * u);
    ctx.fillStyle = lit ? P.routeGold : '#e8c97a';
    ctx.fillRect(hx - 5 * u, top + 15 * u, 10 * u, 14 * u);
  });
  ctx.strokeStyle = P.inkTeal; ctx.lineWidth = 2.6 * u;
  ctx.beginPath(); ctx.moveTo(s.x, top - 62 * u); ctx.lineTo(s.x, top - 76 * u); ctx.stroke();
  ctx.fillStyle = P.routeGold;
  ctx.beginPath(); ctx.arc(s.x, top - 82 * u, 7 * u, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
};

SA.drawMangroveChapel = function drawMangroveChapel(ctx, s, scale) {
  var P = SA.PAL;
  SA.shadowEllipse(ctx, s.x, s.y + 6, 62 * scale, 12 * scale);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(s.x - 52 * scale, s.y - 62 * scale, 104 * scale, 66 * scale);
  ctx.fillStyle = 'rgba(58,46,79,0.15)';
  ctx.fillRect(s.x + 18 * scale, s.y - 62 * scale, 34 * scale, 66 * scale);
  ctx.strokeStyle = P.inkTeal; ctx.lineWidth = 2.4 * scale;
  ctx.strokeRect(s.x - 52 * scale, s.y - 62 * scale, 104 * scale, 66 * scale);
  ctx.fillStyle = P.mangrove;
  ctx.beginPath();
  ctx.moveTo(s.x - 62 * scale, s.y - 62 * scale);
  ctx.lineTo(s.x, s.y - 108 * scale);
  ctx.lineTo(s.x + 62 * scale, s.y - 62 * scale);
  ctx.closePath(); ctx.fill();
  /* Bell tower with the returned tide bell. */
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(s.x + 34 * scale, s.y - 128 * scale, 30 * scale, 70 * scale);
  ctx.strokeRect(s.x + 34 * scale, s.y - 128 * scale, 30 * scale, 70 * scale);
  ctx.fillStyle = P.mangroveDark;
  ctx.beginPath();
  ctx.moveTo(s.x + 28 * scale, s.y - 128 * scale);
  ctx.lineTo(s.x + 49 * scale, s.y - 158 * scale);
  ctx.lineTo(s.x + 70 * scale, s.y - 128 * scale);
  ctx.closePath(); ctx.fill();
  if (SA.G.bellDelivered) {
    ctx.fillStyle = '#b98a3c';
    ctx.beginPath();
    ctx.arc(s.x + 49 * scale, s.y - 106 * scale, 11 * scale, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(s.x + 36 * scale, s.y - 106 * scale, 26 * scale, 5 * scale);
  }
  /* Arched door and round window, warm at dusk. */
  ctx.fillStyle = P.woodDark;
  ctx.beginPath();
  ctx.moveTo(s.x - 14 * scale, s.y + 4 * scale);
  ctx.lineTo(s.x - 14 * scale, s.y - 34 * scale);
  ctx.arc(s.x, s.y - 34 * scale, 14 * scale, Math.PI, 0);
  ctx.lineTo(s.x + 14 * scale, s.y + 4 * scale);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = SA.isDuskOrNight() ? P.routeGold : P.midWater;
  ctx.beginPath();
  ctx.arc(s.x, s.y - 76 * scale, 11 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = P.inkTeal;
  ctx.stroke();
};

SA.drawHouseShape = function drawHouseShape(ctx, x, y, w, h, roofColour, flip) {
  var P = SA.PAL;
  SA.shadowEllipse(ctx, x, y + 3, w * 0.62, h * 0.16);
  ctx.fillStyle = '#fff3d6';
  ctx.fillRect(x - w / 2, y - h, w, h);
  ctx.fillStyle = 'rgba(58,46,79,0.14)';
  ctx.fillRect(x + w * 0.18, y - h, w * 0.32, h);
  ctx.strokeStyle = 'rgba(7,48,60,0.6)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - w / 2, y - h, w, h);
  /* Coral gable roof with a shaded south face. */
  ctx.fillStyle = roofColour;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.62, y - h);
  ctx.lineTo(x, y - h - w * 0.42);
  ctx.lineTo(x + w * 0.62, y - h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(58,46,79,0.22)';
  ctx.beginPath();
  ctx.moveTo(x, y - h - w * 0.42);
  ctx.lineTo(x + w * 0.62, y - h);
  ctx.lineTo(x + w * 0.1, y - h);
  ctx.closePath(); ctx.fill();
  /* Door and a window that glows after dusk. */
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(x + flip * w * 0.16 - w * 0.09, y - h * 0.52, w * 0.18, h * 0.52);
  ctx.fillStyle = SA.isDuskOrNight() ? P.routeGold : '#9fd4d8';
  ctx.fillRect(x - flip * w * 0.3 - w * 0.1, y - h * 0.74, w * 0.2, h * 0.3);
  ctx.strokeStyle = 'rgba(7,48,60,0.6)';
  ctx.strokeRect(x - flip * w * 0.3 - w * 0.1, y - h * 0.74, w * 0.2, h * 0.3);
};

SA.drawLanternPost = function drawLanternPost(ctx, x, y, scale, lit) {
  var P = SA.PAL;
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 5 * scale;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 52 * scale);
  ctx.stroke();
  ctx.fillStyle = P.inkTeal;
  ctx.fillRect(x - 11 * scale, y - 76 * scale, 22 * scale, 26 * scale);
  ctx.fillStyle = lit ? P.routeGold : '#9db8bd';
  ctx.fillRect(x - 7 * scale, y - 72 * scale, 14 * scale, 18 * scale);
  if (lit) {
    ctx.fillStyle = '#fff7dd';
    ctx.beginPath(); ctx.arc(x, y - 63 * scale, 5 * scale, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = P.coralDark;
  ctx.beginPath();
  ctx.moveTo(x - 14 * scale, y - 76 * scale);
  ctx.lineTo(x, y - 90 * scale);
  ctx.lineTo(x + 14 * scale, y - 76 * scale);
  ctx.closePath(); ctx.fill();
};

SA.drawTree = function drawTree(ctx, s, scale, tree) {
  var P = SA.PAL;
  var r = 20.5 * scale * tree.s;
  SA.shadowEllipse(ctx, s.x, s.y + 2, r * 0.9, r * 0.26);
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 5 * scale * tree.s;
  ctx.beginPath();
  ctx.moveTo(s.x, s.y);
  ctx.lineTo(s.x + (tree.seed - 0.5) * 8 * scale, s.y - r * 0.9);
  ctx.stroke();
  var canopy = tree.kind === 'mangrove' ? P.mangrove : '#4e8a4a';
  var canopyLight = tree.kind === 'mangrove' ? '#3d8560' : '#68a854';
  ctx.fillStyle = canopy;
  [[0, -1.25, 1], [-0.55, -0.95, 0.72], [0.55, -0.95, 0.72]].forEach(function (blob) {
    ctx.beginPath();
    ctx.arc(s.x + blob[0] * r, s.y + blob[1] * r, r * blob[2], 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = canopyLight;
  ctx.beginPath();
  ctx.arc(s.x - r * 0.28, s.y - r * 1.42, r * 0.55, 0, Math.PI * 2);
  ctx.fill();
  if (tree.kind === 'mangrove') {
    /* Prop roots in the shallows. */
    ctx.strokeStyle = P.mangroveDark;
    ctx.lineWidth = 3 * scale;
    [-0.7, -0.3, 0.3, 0.7].forEach(function (off) {
      ctx.beginPath();
      ctx.moveTo(s.x, s.y - r * 0.4);
      ctx.lineTo(s.x + off * r, s.y + 4 * scale);
      ctx.stroke();
    });
  }
};

SA.drawRock = function drawRock(ctx, s, scale, rock) {
  var r = 15 * scale * rock.s;
  ctx.fillStyle = SA.PAL.rock;
  ctx.beginPath();
  ctx.moveTo(s.x - r, s.y);
  ctx.lineTo(s.x - r * 0.4, s.y - r * 0.8);
  ctx.lineTo(s.x + r * 0.5, s.y - r * 0.62);
  ctx.lineTo(s.x + r, s.y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = SA.PAL.rockDark;
  ctx.beginPath();
  ctx.moveTo(s.x + r * 0.5, s.y - r * 0.62);
  ctx.lineTo(s.x + r, s.y);
  ctx.lineTo(s.x + r * 0.2, s.y);
  ctx.closePath(); ctx.fill();
};
