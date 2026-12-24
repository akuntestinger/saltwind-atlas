'use strict';
/* Keyboard and mouse: WASD or arrows to walk and steer, Shift to sprint or
   spread full canvas, E to talk, board and light lanterns, click to lay a
   gold course line, wheel to zoom, M for the atlas, Esc for help. */

SA.keys = { up: false, down: false, left: false, right: false,
            sprint: false, anchor: false };
SA.mouse = { x: 640, y: 400, down: false, rightDown: false, dragX: 0, dragY: 0 };

SA.bindInput = function bindInput() {
  var canvas = SA.canvas;
  window.addEventListener('keydown', SA.onKeyDown);
  window.addEventListener('keyup', SA.onKeyUp);
  canvas.addEventListener('mousemove', function (ev) {
    SA.mouse.x = ev.clientX; SA.mouse.y = ev.clientY;
    if (SA.mouse.rightDown) {
      SA.G.camera.peekX = SA.clamp((SA.mouse.dragX - ev.clientX) * 1.4, -260, 260);
      SA.G.camera.peekY = SA.clamp((SA.mouse.dragY - ev.clientY) * 1.4, -200, 200);
    }
  });
  canvas.addEventListener('mousedown', function (ev) {
    SA.startAmbientAudio();
    if (ev.button === 2) {
      SA.mouse.rightDown = true;
      SA.mouse.dragX = ev.clientX; SA.mouse.dragY = ev.clientY;
      return;
    }
    SA.mouse.down = true;
    SA.onMouseClick(ev.clientX, ev.clientY);
  });
  window.addEventListener('mouseup', function (ev) {
    if (ev.button === 2) {
      SA.mouse.rightDown = false;
      SA.G.camera.peekX = 0; SA.G.camera.peekY = 0;
    }
    SA.mouse.down = false;
  });
  canvas.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
  canvas.addEventListener('wheel', function (ev) {
    ev.preventDefault();
    SA.cycleZoom(ev.deltaY > 0 ? 1 : -1);
  }, { passive: false });
};

SA.onMouseClick = function onMouseClick(mx, my) {
  var G = SA.G;
  if (G.mode === 'title') { SA.beginVoyage(); return; }
  if (G.mode === 'win') { SA.restartVoyage(); return; }
  if (G.mode === 'atlas') { SA.atlasClick(mx, my); return; }
  if (G.mode !== 'play') return;
  if (G.dialogue) { SA.advanceDialogue(); return; }
  /* Clicking the minimap lays a course; clicking the world does too. */
  var mini = SA.minimapGeometry();
  var dx = mx - mini.cx, dy = my - mini.cy;
  if (dx * dx + dy * dy < mini.r * mini.r) {
    var scale = mini.r / 780;
    SA.setWaypoint(G.pell.x + dx / scale, G.pell.y + dy / scale);
    return;
  }
  var world = SA.screenToWorld(mx, my);
  SA.setWaypoint(world.x, world.y);
};

SA.setWaypoint = function setWaypoint(x, y) {
  SA.G.waypoint = {
    x: SA.clamp(x, 30, SA.WORLD_W - 30),
    y: SA.clamp(y, 30, SA.WORLD_H - 30)
  };
  SA.showToast('Course laid — follow the gold dashes. Q clears it.');
};

SA.onKeyDown = function onKeyDown(ev) {
  var G = SA.G, code = ev.code;
  SA.startAmbientAudio();
  if (code === 'KeyW' || code === 'ArrowUp') SA.keys.up = true;
  if (code === 'KeyS' || code === 'ArrowDown') SA.keys.down = true;
  if (code === 'KeyA' || code === 'ArrowLeft') SA.keys.left = true;
  if (code === 'KeyD' || code === 'ArrowRight') SA.keys.right = true;
  if (code === 'ShiftLeft' || code === 'ShiftRight') SA.keys.sprint = true;
  if (code === 'Space') { SA.keys.anchor = true; ev.preventDefault(); }
  if (ev.repeat) return;

  if (G.mode === 'title' && (code === 'Enter' || code === 'Space')) {
    SA.beginVoyage(); return;
  }
  if (G.mode === 'win' && (code === 'KeyR' || code === 'Enter')) {
    SA.restartVoyage(); return;
  }
  if (code === 'Escape') {
    if (G.mode === 'play') G.mode = 'pause';
    else if (G.mode === 'pause') G.mode = 'play';
    else if (G.mode === 'atlas') G.mode = 'play';
    return;
  }
  if (code === 'KeyM' || code === 'Tab') {
    ev.preventDefault();
    if (G.mode === 'play') G.mode = 'atlas';
    else if (G.mode === 'atlas') G.mode = 'play';
    return;
  }
  if (G.mode === 'pause' && code === 'KeyR') { SA.restartVoyage(); return; }
  if (G.mode !== 'play') return;
  if (code === 'KeyE' || code === 'Enter') SA.performInteraction();
  if (code === 'Space' && !G.sailing && !G.dialogue) SA.pellHop();
  if (code === 'KeyF') G.pell.lanternOn = !G.pell.lanternOn;
  if (code === 'KeyQ') { G.waypoint = null; SA.showToast('Course cleared.'); }
  if (code === 'KeyV') {
    G.muted = !G.muted;
    SA.showToast(G.muted ? 'Sound off.' : 'Sound on.');
  }
};

SA.onKeyUp = function onKeyUp(ev) {
  var code = ev.code;
  if (code === 'KeyW' || code === 'ArrowUp') SA.keys.up = false;
  if (code === 'KeyS' || code === 'ArrowDown') SA.keys.down = false;
  if (code === 'KeyA' || code === 'ArrowLeft') SA.keys.left = false;
  if (code === 'KeyD' || code === 'ArrowRight') SA.keys.right = false;
  if (code === 'ShiftLeft' || code === 'ShiftRight') SA.keys.sprint = false;
  if (code === 'Space') SA.keys.anchor = false;
};
