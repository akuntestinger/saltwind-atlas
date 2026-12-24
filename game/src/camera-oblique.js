'use strict';
/* The oblique camera: north is always up so the minimap never lies, the
   world's Y axis is compressed to 0.78 so buildings and landmarks stand
   with height, and the view leans into the direction of travel so the
   next landmark is always pulling Pell forward. */

SA.Y_SQUASH = 0.78;
SA.ZOOM_SCALES = [0.98, 1.38, 1.9];   // strait view, harbour view, village view

SA.cameraScale = function cameraScale() {
  return SA.ZOOM_SCALES[SA.G.camera.zoomIndex];
};

SA.cycleZoom = function cycleZoom(dir) {
  var cam = SA.G.camera;
  cam.zoomIndex = SA.clamp(cam.zoomIndex + dir, 0, SA.ZOOM_SCALES.length - 1);
};

SA.worldToScreen = function worldToScreen(x, y) {
  var cam = SA.G.camera, scale = SA.cameraScale();
  return {
    x: (x - cam.x) * scale + SA.viewW / 2,
    y: (y - cam.y) * scale * SA.Y_SQUASH + SA.viewH / 2
  };
};

SA.screenToWorld = function screenToWorld(sx, sy) {
  var cam = SA.G.camera, scale = SA.cameraScale();
  return {
    x: (sx - SA.viewW / 2) / scale + cam.x,
    y: (sy - SA.viewH / 2) / (scale * SA.Y_SQUASH) + cam.y
  };
};

SA.visibleWorldRect = function visibleWorldRect(margin) {
  var scale = SA.cameraScale();
  var hw = SA.viewW / 2 / scale + (margin || 0);
  var hh = SA.viewH / 2 / (scale * SA.Y_SQUASH) + (margin || 0);
  return {
    left: SA.G.camera.x - hw, right: SA.G.camera.x + hw,
    top: SA.G.camera.y - hh, bottom: SA.G.camera.y + hh
  };
};

SA.snapCameraToPell = function snapCameraToPell() {
  var G = SA.G;
  G.camera.x = G.pell.x + 120;
  G.camera.y = G.pell.y - 40;
};

SA.followCameraWithLookahead = function followCameraWithLookahead(dt) {
  var G = SA.G, cam = G.camera;
  if (G.shotMode > 0) return;
  var focus = G.sailing ? G.skiff : G.pell;
  var vx = G.sailing ? G.skiff.vx : G.pell.vx;
  var vy = G.sailing ? G.skiff.vy : G.pell.vy;
  var mouseLeanX = (SA.mouse.x - SA.viewW / 2) * 0.055;
  var mouseLeanY = (SA.mouse.y - SA.viewH / 2) * 0.045;
  var tx = focus.x + vx * 0.55 + mouseLeanX + cam.peekX;
  var ty = focus.y + vy * 0.55 + mouseLeanY + cam.peekY;
  var blend = 1 - Math.pow(0.0015, dt);
  cam.x = SA.lerp(cam.x, tx, blend);
  cam.y = SA.lerp(cam.y, ty, blend);
  var rect = SA.visibleWorldRect(0);
  var hw = (rect.right - rect.left) / 2, hh = (rect.bottom - rect.top) / 2;
  cam.x = SA.clamp(cam.x, hw - 260, SA.WORLD_W - hw + 260);
  cam.y = SA.clamp(cam.y, hh - 220, SA.WORLD_H - hh + 220);
};
