'use strict';
/* Gulls, sparks, dusk overlay and lantern glow; title, pause and
   festival screens. */

SA.updateParticlesAndGulls = function updateParticlesAndGulls(dt) {
  var G = SA.G;
  if (G.gulls.length < 9 && Math.random() < dt * 0.7) {
    var focus = G.sailing ? G.skiff : G.pell;
    G.gulls.push({
      x: focus.x + (Math.random() - 0.5) * 900,
      y: focus.y - 260 - Math.random() * 200,
      vx: 34 + Math.random() * 40, phase: Math.random() * 6.28
    });
  }
  for (var i = G.gulls.length - 1; i >= 0; i--) {
    var gull = G.gulls[i];
    gull.x += gull.vx * dt;
    gull.y += Math.sin(G.time * 1.6 + gull.phase) * 14 * dt;
    if (gull.x > SA.WORLD_W + 120) G.gulls.splice(i, 1);
  }
  for (var j = G.particles.length - 1; j >= 0; j--) {
    var p = G.particles[j];
    p.t += dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vy -= 26 * dt;
    if (p.t > p.life) G.particles.splice(j, 1);
  }
  SA.spawnFoamParticles(dt);
};

SA.spawnFoamParticles = function spawnFoamParticles(dt) {
  var G = SA.G;
  if (Math.random() < dt * 9) {
    var rect = SA.visibleWorldRect(0);
    var x = rect.left + Math.random() * (rect.right - rect.left);
    var y = rect.top + Math.random() * (rect.bottom - rect.top);
    if (SA.terrainAt(x, y) === 'deep' || SA.terrainAt(x, y) === 'reef') {
      G.particles.push({
        x: x, y: y, vx: 6, vy: 2, t: 0, life: 1.8, kind: 'foam', r: 2 + Math.random() * 3
      });
    }
  }
};

SA.burstLanternSparks = function burstLanternSparks(x, y) {
  var G = SA.G;
  for (var i = 0; i < 34; i++) {
    var a = Math.random() * Math.PI * 2;
    var speed = 26 + Math.random() * 74;
    G.particles.push({
      x: x, y: y - 30, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 34,
      t: 0, life: 1.1 + Math.random() * 0.8, kind: 'spark', r: 2 + Math.random() * 3
    });
  }
};

SA.drawParticlesAndGulls = function drawParticlesAndGulls(ctx) {
  var G = SA.G, scale = SA.cameraScale();
  ctx.save();
  G.particles.forEach(function (p) {
    var s = SA.worldToScreen(p.x, p.y);
    var fade = 1 - p.t / p.life;
    if (p.kind === 'spark') {
      ctx.fillStyle = 'rgba(255,197,61,' + (0.9 * fade).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(s.x, s.y, p.r * scale, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(244,251,247,' + (0.5 * fade).toFixed(3) + ')';
      ctx.lineWidth = 1.8 * scale;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, p.r * 2.4 * scale, p.r * scale, 0, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
  });
  /* Gulls: two flapping arcs, white against the sea. */
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 2.6 * scale;
  ctx.lineCap = 'round';
  G.gulls.forEach(function (gull) {
    var s = SA.worldToScreen(gull.x, gull.y);
    if (s.x < -40 || s.x > SA.viewW + 40 || s.y < -40 || s.y > SA.viewH + 40) return;
    var flap = Math.sin(G.time * 7 + gull.phase) * 7 * scale;
    ctx.beginPath();
    ctx.moveTo(s.x - 15 * scale, s.y + flap);
    ctx.quadraticCurveTo(s.x - 6 * scale, s.y - 5 * scale, s.x, s.y);
    ctx.quadraticCurveTo(s.x + 6 * scale, s.y - 5 * scale, s.x + 15 * scale, s.y + flap);
    ctx.stroke();
  });
  ctx.restore();
};

/* Daylight, dusk and night. The overlay is warm at dusk and deep plum at
   night; lit lanterns and Pell's hand lantern punch warm holes in it. */
SA.drawDuskOverlayAndLanternGlow = function drawDuskOverlayAndLanternGlow(ctx) {
  var G = SA.G;
  var daylight = SA.daylightFactor();
  var darkness = 1 - daylight;
  if (darkness < 0.04) return;
  var duskWarmth = SA.clamp(1 - Math.abs(daylight - 0.55) * 2.2, 0, 1);
  ctx.save();
  ctx.fillStyle = 'rgba(232,110,52,' + (duskWarmth * 0.20).toFixed(3) + ')';
  ctx.fillRect(0, 0, SA.viewW, SA.viewH);
  ctx.fillStyle = 'rgba(38,30,74,' + (darkness * 0.52).toFixed(3) + ')';
  ctx.fillRect(0, 0, SA.viewW, SA.viewH);
  ctx.globalCompositeOperation = 'lighter';
  SA.LANTERNS.forEach(function (lantern) {
    if (!G.lanternsLit[lantern.id]) return;
    var s = SA.worldToScreen(lantern.x, lantern.y - 40);
    SA.lanternGlow(ctx, s.x, s.y, lantern.id === 'great' ? 300 : 170, 0.5 * darkness + 0.22);
  });
  if (!G.sailing && G.pell.lanternOn) {
    var p = SA.worldToScreen(G.pell.x, G.pell.y - 26);
    SA.lanternGlow(ctx, p.x, p.y, 190, 0.6 * darkness);
    /* A cone of light toward the mouse. */
    var aim = G.pell.aimAngle;
    var grad = ctx.createRadialGradient(p.x, p.y, 8, p.x, p.y, 260);
    grad.addColorStop(0, 'rgba(255,214,110,' + (0.36 * Math.max(0, darkness - 0.08)).toFixed(3) + ')');
    grad.addColorStop(1, 'rgba(255,214,110,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.arc(p.x, p.y, 260, aim - 0.42, aim + 0.42);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
};

SA.lanternGlow = function lanternGlow(ctx, x, y, radius, strength) {
  if (x < -radius || x > SA.viewW + radius || y < -radius || y > SA.viewH + radius) return;
  var grad = ctx.createRadialGradient(x, y, 4, x, y, radius);
  grad.addColorStop(0, 'rgba(255,214,110,' + strength.toFixed(3) + ')');
  grad.addColorStop(0.4, 'rgba(255,170,70,' + (strength * 0.4).toFixed(3) + ')');
  grad.addColorStop(1, 'rgba(255,170,70,0)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
};

SA.drawTitleScreen = function drawTitleScreen(ctx) {
  var ui = SA.uiScale();
  ctx.save();
  var grad = ctx.createLinearGradient(0, 0, 0, SA.viewH);
  grad.addColorStop(0, 'rgba(7,48,60,0.34)');
  grad.addColorStop(0.55, 'rgba(7,48,60,0.05)');
  grad.addColorStop(1, 'rgba(7,48,60,0.42)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, SA.viewW, SA.viewH);
  var w = 560 * ui, x = 44 * ui, y = 64 * ui;
  SA.panel(ctx, x, y, w, 392 * ui, 20 * ui);
  ctx.textAlign = 'left';
  ctx.fillStyle = SA.PAL.coralDark;
  ctx.font = '800 ' + Math.round(15 * ui) + 'px system-ui, sans-serif';
  ctx.fillText('AN OPEN-WORLD SAILING CHART', x + 36 * ui, y + 46 * ui);
  ctx.fillStyle = SA.PAL.inkTeal;
  ctx.font = '800 ' + Math.round(58 * ui) + 'px Georgia, serif';
  ctx.fillText('Saltwind Atlas', x + 34 * ui, y + 108 * ui);
  ctx.font = 'italic 600 ' + Math.round(20 * ui) + 'px Georgia, serif';
  ctx.fillStyle = '#274b5c';
  ctx.fillText('Chart the tide. Light the way home.', x + 36 * ui, y + 142 * ui);
  ctx.font = '600 ' + Math.round(16.5 * ui) + 'px system-ui, sans-serif';
  SA.wrapText(ctx,
    'You are Pell, tide-mapper of the Vessra archipelago. Sail the skiff ' +
    'Mothwing, walk the sandbars, and relight five tide lanterns before ' +
    'the Long Dusk festival — minding wind, tide, currents and reef.',
    x + 36 * ui, y + 182 * ui, w - 72 * ui, 24 * ui, 4);
  ctx.font = '700 ' + Math.round(15.5 * ui) + 'px system-ui, sans-serif';
  ctx.fillStyle = SA.PAL.inkTeal;
  var controls = [
    'WASD / arrows — walk · steer and trim under sail',
    'E — talk, board, light lanterns      Shift — sprint / full sail',
    'Click — lay a gold course            M — atlas      Esc — help'
  ];
  controls.forEach(function (line, i) {
    ctx.fillText(line, x + 36 * ui, y + 282 * ui + i * 27 * ui);
  });
  var pulse = 0.75 + 0.25 * Math.sin(SA.G.time * 3);
  ctx.fillStyle = 'rgba(228,87,46,' + pulse.toFixed(2) + ')';
  ctx.beginPath();
  ctx.roundRect(x + 36 * ui, y + 392 * ui - 58 * ui, 330 * ui, 44 * ui, 22 * ui);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 ' + Math.round(18 * ui) + 'px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Click or press Enter to set sail', x + 36 * ui + 165 * ui, y + 392 * ui - 30 * ui);
  ctx.restore();
};

SA.drawPauseHelp = function drawPauseHelp(ctx) {
  var ui = SA.uiScale();
  ctx.save();
  ctx.fillStyle = 'rgba(7,48,60,0.66)';
  ctx.fillRect(0, 0, SA.viewW, SA.viewH);
  var w = 620 * ui, h = 520 * ui;
  var x = SA.viewW / 2 - w / 2, y = SA.viewH / 2 - h / 2;
  SA.panel(ctx, x, y, w, h, 20 * ui);
  ctx.textAlign = 'left';
  ctx.fillStyle = SA.PAL.inkTeal;
  ctx.font = '800 ' + Math.round(32 * ui) + 'px Georgia, serif';
  ctx.fillText('Saltwind Atlas — harbour rules', x + 40 * ui, y + 58 * ui);
  ctx.font = '600 ' + Math.round(17 * ui) + 'px system-ui, sans-serif';
  var lines = [
    'WASD / arrows — walk; under sail A/D steer, W/S trim',
    'Shift — sprint on foot, full canvas under sail (wide turns)',
    'Space — anchor the skiff · hop on foot',
    'E — talk, board or step ashore, light lanterns, dig, tow',
    'Mouse — aim the hand lantern · click to lay a gold course',
    'Right-drag — peek the camera · wheel — zoom',
    'M / Tab — the atlas (click a lit lantern to ride its light)',
    'F — hand lantern on/off · Q — clear course · V — sound',
    '',
    'Wind veers all day: downwind is fast, upwind means tacking.',
    'Tide turns every ninety seconds: Gullspit and reef shortcuts',
    'stand clear at low water. Turquoise water is reef — slow,',
    'shaking, and best crossed with care or not at all.',
    '',
    'Esc — back to the water · R — start a fresh chart'
  ];
  lines.forEach(function (line, i) {
    ctx.fillText(line, x + 40 * ui, y + 104 * ui + i * 27 * ui);
  });
  ctx.restore();
};

SA.drawWinScreen = function drawWinScreen(ctx) {
  var G = SA.G, ui = SA.uiScale();
  ctx.save();
  ctx.fillStyle = 'rgba(38,30,74,0.55)';
  ctx.fillRect(0, 0, SA.viewW, SA.viewH);
  /* Festival sparks over the harbour. */
  for (var i = 0; i < 46; i++) {
    var sx = ((i * 211) % 100) / 100 * SA.viewW;
    var sy = ((i * 137 + Math.floor(G.time * 30)) % 60) / 100 * SA.viewH;
    ctx.fillStyle = ['#ffc53d', '#e4572e', '#2ec4b6', '#fff3d6'][i % 4];
    ctx.beginPath(); ctx.arc(sx, sy, 3.4 * ui, 0, Math.PI * 2); ctx.fill();
  }
  var w = 600 * ui, h = 420 * ui;
  var x = SA.viewW / 2 - w / 2, y = SA.viewH / 2 - h / 2;
  SA.panel(ctx, x, y, w, h, 22 * ui);
  ctx.textAlign = 'center';
  ctx.fillStyle = SA.PAL.coralDark;
  ctx.font = '800 ' + Math.round(16 * ui) + 'px system-ui, sans-serif';
  ctx.fillText('THE LONG DUSK FESTIVAL', SA.viewW / 2, y + 54 * ui);
  ctx.fillStyle = SA.PAL.inkTeal;
  ctx.font = '800 ' + Math.round(44 * ui) + 'px Georgia, serif';
  ctx.fillText('The way home is lit', SA.viewW / 2, y + 108 * ui);
  ctx.font = '600 ' + Math.round(18 * ui) + 'px system-ui, sans-serif';
  ctx.fillStyle = '#274b5c';
  SA.wrapText(ctx,
    'Five lanterns burn over Vessra and Pell\u2019s atlas is inked with ' +
    'every coast she crossed. Saro is already telling the story wrong.',
    x + 60 * ui, y + 150 * ui, w - 120 * ui, 26 * ui, 3);
  var minutes = Math.floor(G.finishedIn / 60);
  var seconds = Math.floor(G.finishedIn % 60);
  var stats = [
    'Atlas charted: ' + SA.atlasPercent() + '%',
    'Glass shells: ' + SA.shellCount() + ' / 12',
    'Voyage time: ' + minutes + ':' + ('0' + seconds).slice(-2)
  ];
  ctx.font = '800 ' + Math.round(20 * ui) + 'px system-ui, sans-serif';
  ctx.fillStyle = SA.PAL.inkTeal;
  stats.forEach(function (line, i) {
    ctx.fillText(line, SA.viewW / 2, y + 252 * ui + i * 34 * ui);
  });
  ctx.fillStyle = SA.PAL.coral;
  ctx.beginPath();
  ctx.roundRect(SA.viewW / 2 - 170 * ui, y + h - 74 * ui, 340 * ui, 46 * ui, 23 * ui);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 ' + Math.round(18 * ui) + 'px system-ui, sans-serif';
  ctx.fillText('Press R to sail it again', SA.viewW / 2, y + h - 45 * ui);
  ctx.restore();
};
