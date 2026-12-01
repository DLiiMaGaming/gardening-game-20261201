// Sunpetal Garden — the make.fun entrypoint (Node 22, standard library only).
// The game is this directory's game/ folder, plain static files a desktop browser loads
// offline (game/index.html and its ES modules, no library and no network request), and
// the program hands it in. It copies game/ and screenshots/ from beside this file to
// /output and writes /output/dossier.json, the summary the judge reads, with the
// vendored make.fun library. Run it locally first:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the game locally with `node serve.ts`, then open http://localhost:8080.

import { chmodSync, cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Never remove or rename /output itself: the grader runs this program twice against the
// same output directory, and the second run must be able to overwrite the first run's
// files. Copies are left writable for exactly that reason.
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
makeWritable(join(out, 'game'));
makeWritable(join(out, 'screenshots'));

/** Walk a tree and leave every copied file writable, so a second run can overwrite it. */
function makeWritable(dir: string): void {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      makeWritable(path);
    } else if (entry.isFile()) {
      try {
        chmodSync(path, 0o644);
      } catch {
        // A file we cannot chmod is still readable; the dossier build below says so if not.
      }
    }
  }
}

// The scorer's own caps: only text_max_bytes shapes the bytes; the others refuse an entry
// the scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993
// files in game/ or 48 MiB of game files, in all, or a path under game/ over 1000 bytes).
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
  console.error(refusalReport(out, err));
  process.exitCode = 1;
}

/**
 * Every refusal buildDossier would make of the output directory, one line each:
 * a missing game/ or screenshots/, a screenshot over its cap or not a PNG/JPEG,
 * a bad screenshot name, or a game/ tree over its caps. buildDossier stops at the
 * first refusal it meets; this lists them all, so one run shows every fix.
 */
function refusalReport(dir: string, err: Error): string {
  const found: string[] = [];
  const gameDir = join(dir, 'game');
  if (!existsSync(join(gameDir, 'index.html'))) found.push('dossier: game/index.html is missing (the page a browser opens, at game/\'s root)');
  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir)) {
    found.push('dossier: screenshots/ is missing (it holds your PNG or JPEG screenshots, the first by name the cover)');
  } else {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) found.push('dossier: screenshots/ holds no image (the first by name is the cover)');
    if (shots.length > Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES)) {
      found.push(`dossier cap: screenshots/ has ${shots.length} files (max 4)`);
    }
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shots) {
      const path = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        found.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      }
      const bytes = lstatSync(path).size;
      if (bytes > DOSSIER_MAX_BYTES) found.push(`dossier cap: screenshots/${name} is ${bytes.toLocaleString('en-US')} bytes (max ${DOSSIER_MAX_BYTES.toLocaleString('en-US')})`);
      const head = readFileSync(path).subarray(0, 8);
      if (!head.equals(png) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
        found.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG`);
      }
    }
  }
  if (found.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${found.length === 1 ? '1 reason' : `${found.length} reasons`}):`,
    ...found.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join('\n');
}
