'use strict';
/* The people of Vessra. Five named souls give the tasks a face: Saro who
   keeps the dock, Wren who collects shells, Toma at the lighthouse, Ilya
   at the mangrove chapel, and Bram aground on the Reef Teeth. */

SA.NPCS = [
  { id: 'saro', name: 'Saro', role: 'keeper of the dock', x: 655, y: 1136,
    coat: '#146b7d', hat: '#f2d492', face: 1 },
  { id: 'wren', name: 'Wren', role: 'shell collector, age nine', x: 486, y: 1176,
    coat: '#e4572e', hat: '#fff3d6', face: -1 },
  { id: 'toma', name: 'Toma', role: 'lighthouse keeper', x: 1286, y: 902,
    coat: '#3a2e4f', hat: '#d90429', face: -1 },
  { id: 'ilya', name: 'Ilya', role: 'keeper of the bell chapel', x: 1846, y: 498,
    coat: '#2d6a4f', hat: '#f1e9da', face: 1 },
  { id: 'bram', name: 'Bram', role: 'fisher, currently aground', x: 1852, y: 1268,
    coat: '#d96c33', hat: '#146b7d', face: -1 }
];

SA.dialogueChoices = function dialogueChoices(npc) {
  var G = SA.G;
  if (npc.id === 'saro') {
    if (G.questStage === 0) return [
      { who: 'Saro', text: 'Pell! The Long Dusk festival is tonight and every tide lantern in Vessra has gone dark.' },
      { who: 'Saro', text: 'Take this oil and my blank atlas. Light the Listening Lighthouse first — follow the orange buoys east.' },
      { who: 'Pell', text: 'And chart whatever I sail through. I know. Wind, tide, and a red scarf.' },
      { who: 'Saro', text: 'Press E by Mothwing to board. A and D steer her; mind the wind rose, bottom left.' },
      { who: 'Saro', text: 'Go on then. Chart the tide — light the way home.' }
    ];
    if (G.questStage === 7) return [
      { who: 'Saro', text: 'Look at that light over the water. You did it, chart-maker.' }
    ];
    return [
      { who: 'Saro', text: 'Wind veers all day, Pell. A route that fights you now may carry you home later.' },
      { who: 'Saro', text: 'And Gullspit only stands clear near low tide. The gauge never lies.' }
    ];
  }
  if (npc.id === 'wren') return [
    { who: 'Wren', text: 'I found a glass shell that hums! There are twelve, everyone says so.' },
    { who: 'Wren', text: 'One glints inside the Great Conch. One by the observatory. You will never find them all.' },
    { who: 'Pell', text: 'Watch me, Wren.' }
  ];
  if (npc.id === 'toma') {
    if (!G.lanternsLit.lighthouse) return [
      { who: 'Toma', text: 'Oil at last! The lamp room is up the path — light her and the shoal shows itself.' },
      { who: 'Toma', text: 'I listen to ships I cannot see. Tonight I would rather see them.' }
    ];
    return [
      { who: 'Toma', text: 'She sings again. From here the arch strait current runs south — ride it, do not fight it.' }
    ];
  }
  if (npc.id === 'ilya') {
    if (G.hasBell && !G.bellDelivered) return [
      { who: 'Ilya', text: 'The tide bell! Green as a bottle and twice as musical. Hang it with me, Pell.' },
      { who: 'Ilya', text: 'Now three flames remain: Bell Reef, Widow\u2019s Arch, the Great Conch. Any order the wind allows.' }
    ];
    if (G.questStage < 2) return [
      { who: 'Ilya', text: 'Our bell went down with a sandbar years ago, somewhere on Gullspit.' },
      { who: 'Ilya', text: 'When the tide is low the whole bar stands clear. Dig where the gulls gather.' }
    ];
    return [
      { who: 'Ilya', text: 'The mangrove river runs out to sea. Coming in, sail against it or walk the bank path.' }
    ];
  }
  return [{ who: npc.name, text: 'Fair winds, Pell.' }];
};

SA.talkToNpc = function talkToNpc(npc) {
  var G = SA.G;
  G.dialogue = { npc: npc, lines: SA.dialogueChoices(npc), index: 0 };
};

SA.advanceDialogue = function advanceDialogue() {
  var G = SA.G;
  if (!G.dialogue) return;
  G.dialogue.index++;
  if (G.dialogue.index >= G.dialogue.lines.length) {
    var npcId = G.dialogue.npc.id;
    G.dialogue = null;
    if (npcId === 'saro' && G.questStage === 0) {
      SA.advanceQuest();
      SA.showToast('Oil and atlas aboard. Board Mothwing — press E beside her.');
    }
    if (npcId === 'ilya' && G.hasBell && !G.bellDelivered) {
      G.hasBell = false;
      G.bellDelivered = true;
      SA.ringBellReef();
      if (G.questStage === 2) SA.advanceQuest();
      SA.showToast('The bell hangs again. Three flames, any order.');
      SA.saveProgress();
    }
  }
};
