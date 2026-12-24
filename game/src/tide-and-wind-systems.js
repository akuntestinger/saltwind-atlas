'use strict';
/* The two systems that make route choice matter. The wind veers slowly
   around the compass, so the same crossing is a gift one hour and a tacking
   puzzle the next. The tide rises and falls every ninety seconds, drowning
   and revealing the Gullspit sandbar and the reef shortcuts. Currents run
   through Widow's Arch strait and out of the mangrove river. */

SA.updateTideAndWind = function updateTideAndWind(dt) {
  var G = SA.G;
  G.tidePhase += dt * (Math.PI * 2 / 90);
  /* Wind veers a full turn in about six minutes, with a lazy wobble. */
  G.windAngle += dt * (Math.PI * 2 / 360) + Math.sin(G.time * 0.11) * dt * 0.02;
};

SA.tideHeight = function tideHeight() {
  return Math.sin(SA.G.tidePhase);   // -1 low water, +1 high water
};

SA.tideLabel = function tideLabel() {
  var tide = SA.tideHeight();
  var falling = Math.cos(SA.G.tidePhase) < 0;
  var phase = SA.G.tidePhase % (Math.PI * 2);
  var toLow = falling ? (Math.PI * 1.5 - phase + Math.PI * 2) % (Math.PI * 2)
                      : (Math.PI * 1.5 - phase + Math.PI * 2) % (Math.PI * 2);
  var secs = Math.round(toLow / (Math.PI * 2) * 90);
  if (tide < -0.55) return 'Low tide — Gullspit clear';
  if (tide > 0.55) return 'High tide — bars drowned';
  return (falling ? 'Ebbing · low in ' : 'Flooding · low in ') +
    Math.floor(secs / 60) + ':' + ('0' + (secs % 60)).slice(-2);
};

SA.windDirection = function windDirection() {
  return SA.G.windAngle;   // direction the wind blows toward, radians
};

SA.compassName = function compassName(angle) {
  var names = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'];
  var idx = Math.round(((angle % (Math.PI * 2)) + Math.PI * 2) / (Math.PI / 4)) % 8;
  return names[idx];
};

/* How much drive the sail gets on a heading: a run before the wind is
   fastest, a reach is nearly as good, pointing into the wind barely moves
   and the sailor must tack in zigzags. */
SA.sailPowerForHeading = function sailPowerForHeading(heading) {
  var diff = heading - SA.windDirection();
  var cos = Math.cos(diff);
  var power = 0.14 + 0.86 * Math.pow((cos + 1) / 2, 0.65);
  return power;
};

SA.isPointingIntoWind = function isPointingIntoWind(heading) {
  return Math.cos(heading - SA.windDirection()) < -0.82;
};

/* Steady currents: south through the arch strait, south-west out of the
   mangrove river mouth, a gentle set along the reef channel. */
SA.currentAt = function currentAt(x, y) {
  var cx = 0, cy = 0;
  var archD = SA.dist(x, y, 1420, 682);
  if (archD < 190) {
    var archF = (1 - archD / 190) * 46;
    cx += -0.25 * archF; cy += archF;
  }
  var riverD = SA.dist(x, y, 1680, 640);
  if (riverD < 210) {
    var riverF = (1 - riverD / 210) * 34;
    cx += -0.8 * riverF; cy += 0.6 * riverF;
  }
  var reefD = SA.dist(x, y, 1660, 1280);
  if (reefD < 260) {
    var reefF = (1 - reefD / 260) * 18;
    cx += reefF; cy += 0.2 * reefF;
  }
  return { x: cx, y: cy };
};

SA.daylightFactor = function daylightFactor() {
  /* 1 at noon, 0 in the deep of night; dawn and dusk in between. */
  var t = SA.G.dayT;
  var sun = Math.sin((t - 0.22) / 0.56 * Math.PI);   // peaks at t=0.5
  return SA.clamp(sun * 1.35 + 0.25, 0, 1);
};

SA.isDuskOrNight = function isDuskOrNight() {
  return SA.daylightFactor() < 0.55;
};
