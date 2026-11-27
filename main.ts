// Gobble Dash — the entrypoint for make.fun's turkey-run-game-01.
// Node 22, standard library only. The grader runs this program twice;
// both runs must write the same bytes, so it does nothing but copy
// files and build the dossier: no clock, no randomness, no network.
//
// What it hands in:
//   game/        the playable turkey escape game, plain static files
//   screenshots/ 4 real renders of the game running in a browser
//   dossier.json the judge's view of the game, built by the kit's
//                vendored library from exactly those files.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// The repository root is the folder this file lives in.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's own caps, so a bad hand-in fails here first, loudly,
// instead of passing this program and failing on the server.
const DOSSIER_TEXT_MAX_BYTES = 163840;
const SCREENSHOTS_MAX = 4;
const SCREENSHOT_MAX_BYTES = 262144;
const GAME_MAX_FILES = 993;
const GAME_MAX_BYTES = 50331648;
const GAME_PATH_MAX_BYTES = 1000;

function handIn() {
  mkdirSync(outDir, { recursive: true });

  // The whole game, exactly as it ships in the repository.
  cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });

  // The screenshots, in name order; the first is the cover.
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  const shotsDir = join(repoRoot, 'screenshots');
  if (existsSync(shotsDir)) {
    cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });
  }

  // The dossier is derived from the files just copied, so the two runs
  // the grader makes can only ever agree with each other.
  const dossier = buildDossier(outDir, {
    text_max_bytes: DOSSIER_TEXT_MAX_BYTES,
    screenshots: { max: SCREENSHOTS_MAX, max_bytes: SCREENSHOT_MAX_BYTES },
    game_max_files: GAME_MAX_FILES,
    game_max_bytes: GAME_MAX_BYTES,
    game_path_max_bytes: GAME_PATH_MAX_BYTES,
  });
  writeFileSync(join(outDir, 'dossier.json'), dossier);
}

handIn();
