'use strict';
/* Vessra, placed by hand: Brinehome south-west, lighthouse east, arch
   and Sisters beyond, Gullspit mid-sea, salt cliffs north, mangrove
   north-east, Reef Teeth south-east. One unit is about a metre. */

SA.WORLD_W = 2200;
SA.WORLD_H = 1600;

SA.PAL = {
  deepWater: '#10546c', midWater: '#177083', shallow: '#2ec4b6',
  foam: '#f4fbf7', sand: '#f2d492', wetSand: '#e3bc72',
  grass: '#7fb069', grassDark: '#5d9153', mangrove: '#2d6a4f',
  mangroveDark: '#1e4d38', saltCliff: '#f1e9da', saltBand: '#d9c7a7',
  coral: '#e4572e', coralDark: '#c2431f', cream: '#fff3d6',
  scarfRed: '#d90429', shadowPlum: '#3a2e4f', routeGold: '#ffc53d',
  inkTeal: '#07303c', wood: '#8a5a33', woodDark: '#68401f',
  copperDome: '#3f9d8a', rock: '#8d8577', rockDark: '#6b6355'
};

/* Island blobs: centre, radii, peak height, biome kind. The heightfield
   sums these, so shores curve like real coasts instead of circles. */
SA.ISLANDS = [
  { x: 420,  y: 1180, rx: 300, ry: 245, peak: 1.00, kind: 'grass' },    // Brinehome
  { x: 340,  y: 1010, rx: 155, ry: 115, peak: 0.55, kind: 'grass' },    // windmill hill
  { x: 1230, y: 860,  rx: 112, ry: 86,  peak: 0.92, kind: 'grass' },    // lighthouse islet
  { x: 1352, y: 712,  rx: 58,  ry: 44,  peak: 0.85, kind: 'rock' },     // arch south foot
  { x: 1488, y: 648,  rx: 58,  ry: 44,  peak: 0.85, kind: 'rock' },     // arch north foot
  { x: 1520, y: 545,  rx: 62,  ry: 47,  peak: 0.90, kind: 'rock' },     // sister one
  { x: 1640, y: 612,  rx: 72,  ry: 54,  peak: 0.95, kind: 'rock' },     // sister two
  { x: 1438, y: 655,  rx: 54,  ry: 42,  peak: 0.85, kind: 'rock' },     // sister three
  { x: 820,  y: 300,  rx: 445, ry: 218, peak: 1.12, kind: 'salt' },     // Salt Cathedral
  { x: 640,  y: 398,  rx: 150, ry: 95,  peak: 0.60, kind: 'salt' },     // observatory shore
  { x: 1850, y: 500,  rx: 368, ry: 288, peak: 0.96, kind: 'mangrove' }, // Mangrove Hollow
  { x: 1562, y: 728,  rx: 92,  ry: 72,  peak: 0.70, kind: 'mangrove' }, // conch point
  { x: 1620, y: 1062, rx: 66,  ry: 50,  peak: 0.85, kind: 'grass' },    // Bell Reef islet
  { x: 1648, y: 1188, rx: 82,  ry: 60,  peak: 0.80, kind: 'grass' },    // reef islet west
  { x: 1932, y: 1352, rx: 98,  ry: 72,  peak: 0.85, kind: 'grass' },    // reef islet east
  { x: 1792, y: 1136, rx: 46,  ry: 36,  peak: 0.70, kind: 'rock' },     // reef tooth
  { x: 300,  y: 262,  rx: 125, ry: 74,  peak: 0.80, kind: 'grass' },    // far north-west isle
  { x: 2020, y: 168,  rx: 150, ry: 80,  peak: 0.85, kind: 'mangrove' }, // far north-east isle
  { x: 1052, y: 1330, rx: 70,  ry: 50,  peak: 0.75, kind: 'grass' }     // south islet
];

/* Gullspit: a long sandbar that only stands clear of the water at low tide. */
SA.SANDBAR = { x: 752, y: 652, rx: 272, ry: 58 };

/* Shallow reef water: bright turquoise, slow and risky to sail, quick to wade. */
SA.REEFS = [
  { x: 1822, y: 1272, rx: 435, ry: 272 },   // the Reef Teeth
  { x: 1620, y: 1062, rx: 185, ry: 145 },   // around Bell Reef
  { x: 1420, y: 682,  rx: 150, ry: 105 },   // arch strait edges
  { x: 1622, y: 788,  rx: 205, ry: 122 },   // mangrove shallows
  { x: 1230, y: 860,  rx: 168, ry: 128 }    // lighthouse shoal
];

SA.LANDMARKS = [
  { id: 'brinehome',   name: 'Brinehome',              x: 452,  y: 1128, icon: 'harbour' },
  { id: 'windmill',    name: 'Windmill of Tides',      x: 398,  y: 1008, icon: 'windmill' },
  { id: 'lighthouse',  name: 'The Listening Lighthouse', x: 1230, y: 848, icon: 'lighthouse' },
  { id: 'arch',        name: "Widow's Arch",           x: 1420, y: 678,  icon: 'arch' },
  { id: 'sisters',     name: 'The Three Sisters',      x: 1540, y: 590,  icon: 'spires' },
  { id: 'gullspit',    name: 'Gullspit',               x: 752,  y: 652,  icon: 'sandbar' },
  { id: 'observatory', name: 'Sunken Observatory',     x: 648,  y: 392,  icon: 'dome' },
  { id: 'greatlantern', name: 'The Great Lantern',     x: 952,  y: 214,  icon: 'lantern' },
  { id: 'conch',       name: 'The Great Conch',        x: 1562, y: 716,  icon: 'conch' },
  { id: 'chapel',      name: 'Mangrove Chapel',        x: 1872, y: 452,  icon: 'chapel' },
  { id: 'bellreef',    name: 'Bell Reef',              x: 1620, y: 1052, icon: 'bell' },
  { id: 'reefteeth',   name: 'The Reef Teeth',         x: 1840, y: 1266, icon: 'reef' }
];

/* The five tide lanterns Pell must relight. */
SA.LANTERNS = [
  { id: 'lighthouse', name: 'Listening Lighthouse lantern', x: 1230, y: 884, quest: 1 },
  { id: 'bellreef',   name: 'Bell Reef lantern',            x: 1620, y: 1046, quest: 3 },
  { id: 'arch',       name: "Widow's Arch lantern",         x: 1352, y: 700, quest: 3 },
  { id: 'conch',      name: 'Great Conch lantern',          x: 1562, y: 712, quest: 3 },
  { id: 'great',      name: 'The Great Lantern',            x: 952,  y: 226, quest: 6 }
];

SA.HARBORS = [
  { name: 'Brinehome dock', x: 715, y: 1148 },
  { name: 'Lighthouse landing', x: 1162, y: 908 },
  { name: 'Mangrove chapel jetty', x: 1768, y: 560 }
];

/* Orange-and-white buoys mark the safe channel: dock, lighthouse, arch,
   conch, chapel — and a branch south to Bell Reef. */
SA.BUOYS = [
  { x: 842, y: 1162 }, { x: 952, y: 1088 }, { x: 1062, y: 1006 }, { x: 1148, y: 948 },
  { x: 1306, y: 782 }, { x: 1392, y: 724 }, { x: 1472, y: 700 }, { x: 1548, y: 668 },
  { x: 1652, y: 612 }, { x: 1740, y: 572 },
  { x: 1330, y: 962 }, { x: 1442, y: 1002 }, { x: 1540, y: 1030 }
];

SA.HOUSES = [
  { x: 352, y: 1118, w: 86, h: 62, roof: '#e4572e', flip: 1 },
  { x: 458, y: 1076, w: 78, h: 56, roof: '#c2431f', flip: -1 },
  { x: 296, y: 1214, w: 82, h: 60, roof: '#e4572e', flip: 1 },
  { x: 524, y: 1204, w: 74, h: 54, roof: '#d96c33', flip: -1 },
  { x: 404, y: 1286, w: 88, h: 62, roof: '#c2431f', flip: 1 },
  { x: 562, y: 1112, w: 68, h: 50, roof: '#e4572e', flip: 1 },
  { x: 1706, y: 606, w: 66, h: 48, roof: '#8a5a33', flip: -1 },
  { x: 1972, y: 626, w: 70, h: 50, roof: '#8a5a33', flip: 1 },
  { x: 1052, y: 1326, w: 62, h: 46, roof: '#d96c33', flip: 1 }
];

/* Twelve glass shells hidden on shores and landmarks. */
SA.GLASS_SHELLS = [
  { x: 612, y: 1278 }, { x: 348, y: 946 }, { x: 1296, y: 916 }, { x: 752, y: 640 },
  { x: 1358, y: 742 }, { x: 1568, y: 756 }, { x: 1628, y: 1096 }, { x: 726, y: 486 },
  { x: 952, y: 268 }, { x: 1932, y: 1396 }, { x: 300, y: 262 }, { x: 2020, y: 196 }
];

/* Three star-chart fragments around the Sunken Observatory. */
SA.STAR_FRAGMENTS = [
  { x: 596, y: 348 }, { x: 706, y: 432 }, { x: 558, y: 446 }
];

SA.BELL_SPOT = { x: 752, y: 648 };          // the sunken tide bell on Gullspit
SA.FISHER_BOAT = { x: 1852, y: 1268 };      // Bram, aground on the Teeth
SA.DEEP_WATER_MARK = { x: 1520, y: 1368 };  // where a towed boat floats free
SA.DOCK_POINT = { x: 715, y: 1148 };        // home: the Brinehome dock

/* Deterministic seeded random so every run grows the same Vessra. */
SA.seededRandom = function seededRandom(seed) {
  var s = seed >>> 0;
  return function nextRandom() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

SA.clamp = function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); };
SA.lerp = function lerp(a, b, t) { return a + (b - a) * t; };
SA.dist = function dist(ax, ay, bx, by) {
  var dx = bx - ax, dy = by - ay;
  return Math.sqrt(dx * dx + dy * dy);
};
SA.angleLerp = function angleLerp(a, b, t) {
  var d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
};
