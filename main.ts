// MANGO DRIFT GRAND PRIX entrypoint (Node 22, standard library only).
//
// The game itself is the static site in game/: a top-down fruit-kart
// racer with 6 tracks, 8 fruit karts, drift boosts, item boxes
// (banana peel, chili turbo, leaf shield, mango star), 7 AI rivals,
// a live minimap, lap counter and podium. It plays offline in a
// desktop browser with no build step and no network request.
//
// This program hands the entry in: it copies game/ and screenshots/
// beside this file into the output directory (MAKEFUN_OUTPUT_DIR
// locally, /output in the grader) and writes dossier.json there using
// the vendored make.fun library, under the scorer's own caps.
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

// The scorer's caps: dossier text budget, at most 4 screenshots of
// 256 KiB, and the game tree limits the grader enforces.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`MANGO DRIFT GRAND PRIX dossier written to ${join(out, 'dossier.json')} (${dossier.length} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused${err.limit ? ` (${err.limit})` : ''}: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
