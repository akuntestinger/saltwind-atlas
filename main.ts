// Saltwind Atlas — hand-in program (Node 22, standard library only).
//
// The game is the static site in game/ (game/index.html plus classic
// scripts in game/src/, no build step, no network). This program copies
// game/ and screenshots/ beside it into the output directory — /output in
// the grader, MAKEFUN_OUTPUT_DIR anywhere else — and writes dossier.json
// there with the vendored make.fun library, under the scorer's caps.
// Both runs write the same bytes: the copy is verbatim and the dossier is
// a pure function of the copied files.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps: 160 KiB of dossier text, at most four screenshots of
// 256 KiB, and game/ within 993 entries, 48 MiB and 1000-byte paths.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('Saltwind Atlas handed in: game/, screenshots/ and dossier.json written to ' + out);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('Saltwind Atlas refused by the dossier caps: ' + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
