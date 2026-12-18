// MOONPAWN entry program (Node 22, standard library only): burn a card
// for moonlight, redeem it with interest — or the captain collects it
// from your pawn ledger into her own face-up hand. 240 card forms
// (60 designs x 4 grades), 20 captains who declare NEXT / THEN intent,
// 36 moons, 54 relics, 30 night rules. The game is this directory's
// game/ folder: plain static DOM files a desktop browser loads
// offline, no library, no network request.
//
// This program hands it in: it copies game/ and screenshots/ from
// beside this file to /output and writes /output/dossier.json, the
// summary the judge reads, with the vendored make.fun library. The
// first screenshot by name is the cover: moon 21, your MYTHIC ace
// costs 4 and you hold 3 moonlight, a pawned dragon is collected next
// turn — pawn another card, redeem, or lose it to Vespera.
//
// Serve locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const ENTRY_NAME = 'MOONPAWN: burn a card for moonlight, redeem it with interest';
const DEPTH_NUMBERS = { cardForms: 240, captains: 20, moons: 36, relics: 54, nightRules: 30 };
void ENTRY_NAME;
void DEPTH_NUMBERS;

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: Math.min(4, DOSSIER_MAX_IMAGES), max_bytes: Math.min(262144, DOSSIER_MAX_BYTES) },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  console.error(`main.ts: no dossier.json written: ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
}
