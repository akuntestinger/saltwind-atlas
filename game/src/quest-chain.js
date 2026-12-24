'use strict';
/* The task chain that relights Vessra before the Long Dusk. The world
   is open from the first minute; the quest card suggests the next step. */

SA.QUESTS = [
  { title: 'Oil for the Listening Light',
    objective: 'Talk to Saro, keeper of the Brinehome dock',
    target: function () { return { x: 655, y: 1136 }; } },
  { title: 'Oil for the Listening Light',
    objective: 'Sail east and light the Listening Lighthouse',
    target: function () { return { x: 1230, y: 884 }; } },
  { title: 'The Bell That Sank',
    objective: function () {
      return SA.G.hasBell
        ? 'Carry the tide bell to the Mangrove Chapel'
        : 'Dig the sunken tide bell out of Gullspit at low tide';
    },
    target: function () {
      return SA.G.hasBell ? { x: 1872, y: 466 } : SA.BELL_SPOT;
    } },
  { title: 'Three Flames, Any Order',
    objective: function () {
      var left = SA.unlitFlames().map(function (l) { return l.name.replace(' lantern', ''); });
      return 'Light the tide lanterns: ' + left.join(' · ');
    },
    target: function () {
      var left = SA.unlitFlames();
      if (!left.length) return SA.DOCK_POINT;
      var p = SA.G.pell, best = left[0], bd = 1e18;
      left.forEach(function (l) {
        var d = SA.dist(p.x, p.y, l.x, l.y);
        if (d < bd) { bd = d; best = l; }
      });
      return best;
    } },
  { title: 'A Fisher on the Teeth',
    objective: function () {
      return SA.G.skiff.towing
        ? 'Tow Bram west into deep water, off the reef'
        : 'Bram is aground on the Teeth — sail close, make fast';
    },
    target: function () {
      return SA.G.skiff.towing ? SA.DEEP_WATER_MARK : SA.fisherBoatPos;
    } },
  { title: 'Star Charts of the Observatory',
    objective: function () {
      return 'Gather star-chart fragments at the Sunken Observatory (' +
        SA.G.fragmentsFound + '/3)';
    },
    target: function () { return { x: 648, y: 410 }; } },
  { title: 'Light the Way Home',
    objective: 'Carry the three flames to the Great Lantern',
    target: function () { return { x: 952, y: 226 }; } },
  { title: 'Light the Way Home',
    objective: 'Sail home to Brinehome for the Long Dusk festival',
    target: function () { return SA.DOCK_POINT; } }
];

SA.currentObjective = function currentObjective() {
  var q = SA.QUESTS[SA.clamp(SA.G.questStage, 0, SA.QUESTS.length - 1)];
  return {
    title: q.title,
    text: typeof q.objective === 'function' ? q.objective() : q.objective,
    target: q.target()
  };
};

SA.unlitFlames = function unlitFlames() {
  return SA.LANTERNS.filter(function (l) {
    return l.quest === 3 && !SA.G.lanternsLit[l.id];
  });
};

/* A task can be finished before its stage arrives (fragments early,
   flames out of order). Pickup events alone would then never fire again
   and softlock the chain, so each stage recognises completion after
   the fact as well. */
SA.questStageAlreadyDone = function questStageAlreadyDone(stage) {
  var G = SA.G;
  return [!!G.lanternsLit.lighthouse, !!G.lanternsLit.lighthouse,
    !!G.bellDelivered, SA.unlitFlames().length === 0, !!G.fisherRescued,
    G.fragmentsFound >= 3, !!G.lanternsLit.great][stage] || false;
};

/* Advance past stages already done, cascading. Called on every stage
   change and from the watchers, so no arrival path can strand Pell. */
SA.reconcileQuestStage = function reconcileQuestStage() {
  var G = SA.G, moved = false;
  while (G.questStage < SA.QUESTS.length - 1 &&
         SA.questStageAlreadyDone(G.questStage)) {
    G.questStage++; moved = true;
  }
  if (moved) {
    if (G.mode === 'play' && G.shotMode === 0) {
      SA.showToast('That work was already done. Next: ' +
        SA.currentObjective().text);
    }
    SA.saveProgress();
  }
  return moved;
};

SA.advanceQuest = function advanceQuest() {
  if (SA.G.questStage < SA.QUESTS.length - 1) SA.G.questStage++;
  SA.reconcileQuestStage();
  SA.saveProgress();
};

SA.lightTideLantern = function lightTideLantern(lantern) {
  var G = SA.G;
  if (G.lanternsLit[lantern.id]) return;
  if (lantern.id === 'great' && SA.unlitFlames().length > 0) {
    SA.showToast('The Great Lantern needs all three tide flames first.');
    return;
  }
  G.lanternsLit[lantern.id] = true;
  SA.lanternChime();
  SA.burstLanternSparks(lantern.x, lantern.y);
  SA.revealAround(lantern.x, lantern.y, 330);
  SA.showToast(lantern.name + ' is lit. Its light charts the waters around it.');
  if (lantern.id === 'lighthouse' && G.questStage <= 1) G.questStage = 2;
  if (lantern.quest === 3 && G.questStage === 3 && SA.unlitFlames().length === 0) {
    SA.advanceQuest();
    SA.showToast('Three flames burning. Now — a fisher is aground on the Teeth.');
  }
  if (lantern.id === 'great' && G.questStage === 6) {
    SA.advanceQuest();
    SA.showToast('The Great Lantern blazes over Vessra. Sail home, Pell.');
  }
  SA.reconcileQuestStage();
  SA.saveProgress();
};

/* Watchers that notice arrivals and pickups wherever Pell roams. */
SA.updateQuestWatchers = function updateQuestWatchers(dt) {
  var G = SA.G, p = G.pell;
  /* Glass shells. */
  SA.GLASS_SHELLS.forEach(function (shell, i) {
    if (!G.shellsFound[i] && SA.dist(p.x, p.y, shell.x, shell.y) < 42) {
      G.shellsFound[i] = true;
      SA.shellChime();
      SA.showToast('Glass shell found (' + SA.shellCount() + '/12) — it hums with the tide.');
      SA.saveProgress();
    }
  });
  /* Star-chart fragments. */
  SA.STAR_FRAGMENTS.forEach(function (frag, i) {
    if (!G['frag' + i] && SA.dist(p.x, p.y, frag.x, frag.y) < 46) {
      G['frag' + i] = true;
      G.fragmentsFound++;
      SA.shellChime();
      SA.showToast('Star-chart fragment (' + G.fragmentsFound + '/3) — the old sky, inked in copper.');
      if (G.fragmentsFound >= 3 && G.questStage === 5) {
        SA.advanceQuest();
        SA.showToast('The chart is whole. Carry the flames to the Great Lantern.');
      }
      SA.saveProgress();
    }
  });
  /* Check conditions, not only pickup events (see above). */
  SA.reconcileQuestStage();
  /* Coming home with the Great Lantern lit ends the voyage. */
  if (G.questStage === 7 && SA.dist(p.x, p.y, SA.DOCK_POINT.x, SA.DOCK_POINT.y) < 120) {
    G.mode = 'win';
    G.finishedIn = G.time - G.startedAt;
    SA.festivalChime();
    SA.clearProgress();
  }
};

SA.shellCount = function shellCount() {
  return Object.keys(SA.G.shellsFound).length;
};

SA.lanternsLitCount = function lanternsLitCount() {
  return Object.keys(SA.G.lanternsLit).length;
};

/* What pressing E would do right now, in priority order. */
SA.nearestInteraction = function nearestInteraction() {
  var G = SA.G, p = G.pell;
  if (G.dialogue) return { kind: 'dialogue', label: 'E — Continue' };
  if (G.sailing) {
    if (G.questStage === 4 && !G.fisherRescued && !G.skiff.towing &&
        SA.dist(G.skiff.x, G.skiff.y, SA.fisherBoatPos.x, SA.fisherBoatPos.y) < 120) {
      return { kind: 'tow', label: 'E — Make fast and tow Bram' };
    }
    return { kind: 'ashore', label: 'E — Step ashore' };
  }
  for (var i = 0; i < SA.NPCS.length; i++) {
    var npc = SA.NPCS[i];
    if (npc.id === 'bram') continue;
    if (SA.dist(p.x, p.y, npc.x, npc.y) < 60) {
      return { kind: 'talk', npc: npc, label: 'E — Talk to ' + npc.name };
    }
  }
  for (var j = 0; j < SA.LANTERNS.length; j++) {
    var lantern = SA.LANTERNS[j];
    if (!G.lanternsLit[lantern.id] && SA.dist(p.x, p.y, lantern.x, lantern.y) < 86) {
      return { kind: 'lantern', lantern: lantern, label: 'E — Light the ' + lantern.name };
    }
  }
  if (!G.hasBell && !G.bellDelivered && SA.dist(p.x, p.y, SA.BELL_SPOT.x, SA.BELL_SPOT.y) < 70) {
    return { kind: 'bell', label: 'E — Dig the tide bell out of the sand' };
  }
  if (SA.dist(p.x, p.y, 1562, 724) < 70 && !G.conchEntered) {
    return { kind: 'conch', label: 'E — Step inside the Great Conch' };
  }
  if (SA.dist(p.x, p.y, G.skiff.x, G.skiff.y) < 132) {
    return { kind: 'board', label: 'E — Board Mothwing' };
  }
  return null;
};

SA.performInteraction = function performInteraction() {
  var G = SA.G;
  var act = SA.nearestInteraction();
  if (!act) return;
  if (act.kind === 'dialogue') SA.advanceDialogue();
  else if (act.kind === 'talk') SA.talkToNpc(act.npc);
  else if (act.kind === 'lantern') SA.lightTideLantern(act.lantern);
  else if (act.kind === 'board') SA.boardMothwing();
  else if (act.kind === 'ashore') SA.stepAshore();
  else if (act.kind === 'tow') {
    G.skiff.towing = true;
    SA.showToast('Towline made fast. Sail slow and west, off the Teeth.');
  } else if (act.kind === 'bell') {
    G.hasBell = true;
    SA.ringBellReef();
    SA.showToast('The tide bell, green with weed and still ringing faintly.');
    SA.saveProgress();
  } else if (act.kind === 'conch') {
    G.conchEntered = true;
    SA.showToast('Inside the conch the sea sounds like a held breath. Something glints…');
    if (!G.shellsFound[5]) { G.shellsFound[5] = true; SA.shellChime(); }
    SA.saveProgress();
  }
};

SA.updatePrompt = function updatePrompt() {
  var G = SA.G;
  if (G.mode !== 'play') { G.prompt = ''; return; }
  var act = SA.nearestInteraction();
  G.prompt = act ? act.label : '';
};

SA.checkLandmarkDiscovery = function checkLandmarkDiscovery() {
  var G = SA.G, p = G.pell;
  SA.LANDMARKS.forEach(function (mark) {
    if (!G.discovered[mark.id] && SA.dist(p.x, p.y, mark.x, mark.y) < 330) {
      G.discovered[mark.id] = true;
      if (G.time > 4) SA.showToast('Charted: ' + mark.name);
    }
  });
};
