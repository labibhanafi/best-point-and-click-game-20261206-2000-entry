// The Glasshouse at Dusk — the handover program (Node 22, standard library only).
// The game itself is this directory's game/ folder: plain static files a desktop
// browser plays offline. This program hands it in: it copies game/ and screenshots/
// to /output and writes /output/dossier.json, the summary the judge reads, using the
// vendored make.fun library (vendor/makefun-game.ts, unchanged from the kit).
//
// Serve the game locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { lstatSync, readdirSync, readFileSync } from 'node:fs';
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

// The scorer's own caps: only text_max_bytes shapes the dossier's bytes; the rest
// refuse an entry the scorer would refuse anyway (too many or too-large screenshots,
// too many game files, an over-long path), so a local run surfaces them early.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; list every one and exit nonzero.
  for (const line of refusalReport(out, caps)) console.error(line);
  process.exitCode = 1;
}

// ---- refusal report ----------------------------------------------------------
// Walks the output the way the scorer's caps read it and names each file that
// breaks one: screenshot count and sizes (with the JPEG/PNG signature checked),
// game file count and total bytes, and any game path longer than the cap.

function refusalReport(root: string, limits: DossierCaps): string[] {
  const found: string[] = [];
  const shotsDir = join(root, 'screenshots');
  if (existsSync(shotsDir)) {
    const shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.'));
    if (shots.length > limits.screenshots.max) {
      found.push(`dossier cap: screenshots has ${shots.length} files, over the cap of ${limits.screenshots.max}`);
    }
    for (const name of shots) {
      const path = join(shotsDir, name);
      const bytes = readFileSync(path);
      if (bytes.length > limits.screenshots.max_bytes) {
        found.push(`dossier cap: screenshots/${name} is ${bytes.length} bytes, over the cap of ${limits.screenshots.max_bytes}`);
      }
      const isPng = bytes.length > 3 && bytes[0] === 0x89 && bytes[1] === 0x50;
      const isJpeg = bytes.length > 2 && bytes[0] === 0xff && bytes[1] === 0xd8;
      if (!isPng && !isJpeg) found.push(`dossier: screenshots/${name} is not a whole PNG or JPEG`);
    }
  }
  const gameDir = join(root, 'game');
  let files = 0;
  let totalBytes = 0;
  const walk = (dir: string, shown: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      const shownPath = `${shown}/${entry.name}`;
      if (Buffer.byteLength(shownPath) > limits.game_path_max_bytes) {
        found.push(`dossier cap: ${shownPath} path is over the cap of ${limits.game_path_max_bytes} bytes`);
      }
      if (entry.isDirectory()) walk(path, shownPath);
      else {
        files += 1;
        totalBytes += lstatSync(path).size;
      }
    }
  };
  if (existsSync(gameDir)) walk(gameDir, 'game');
  if (files > limits.game_max_files) {
    found.push(`dossier cap: game has ${files} files, over the cap of ${limits.game_max_files}`);
  }
  if (totalBytes > limits.game_max_bytes) {
    found.push(`dossier cap: game is ${totalBytes} bytes, over the cap of ${limits.game_max_bytes}`);
  }
  if (found.length === 0) found.push('dossier: refused for a reason this report does not cover');
  return found;
}
