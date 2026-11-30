// Ember Clash — the hand-in program (Node 22, standard library only).
// It copies this repository's game/ and screenshots/ to /output and writes
// /output/dossier.json with the kit's vendored library, so the sealed
// scorer can check the game and the judge can read it. Outside the
// grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the dossier's bytes;
// the rest refuse an entry the scorer would refuse, so the program fails
// locally where the scorer would fail it in grading.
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
  const shots = existsSync(join(out, 'screenshots'))
    ? readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.')).length
    : 0;
  console.log(`main.ts: wrote ${out}/dossier.json (${dossier.length} bytes) with ${shots} screenshot(s)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  console.error(listProblems(out));
  process.exitCode = 1;
}

// A short local report of what buildDossier would refuse, so a failed run
// says plainly which file or cap is at fault instead of one terse line.
function listProblems(dir: string): string {
  const lines: string[] = [];
  const gameDir = join(dir, 'game');
  const countTree = (path: string): { files: number; bytes: number } => {
    let files = 0;
    let bytes = 0;
    for (const e of readdirSync(path, { withFileTypes: true })) {
      const p = join(path, e.name);
      if (e.isDirectory()) {
        const sub = countTree(p);
        files += sub.files + 1;
        bytes += sub.bytes;
      } else if (e.isFile()) {
        files += 1;
        bytes += statSync(p).size;
      } else {
        lines.push(`  game/${p.slice(gameDir.length + 1)} is not a plain file`);
      }
    }
    return { files, bytes };
  };
  try {
    const t = countTree(gameDir);
    if (t.files > 993) lines.push(`  game/ holds ${t.files} files and directories (max 993)`);
    if (t.bytes > 50331648) lines.push(`  game/ is ${t.bytes} bytes (max 50331648)`);
    if (!existsSync(join(gameDir, 'index.html'))) lines.push('  game/index.html is missing');
  } catch {
    lines.push('  game/ cannot be read');
  }
  const shotsDir = join(dir, 'screenshots');
  try {
    const shots = readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort();
    if (shots.length === 0) lines.push('  screenshots/ holds no image');
    if (shots.length > 4) lines.push(`  screenshots/ holds ${shots.length} files (max 4)`);
    for (const name of shots) {
      const size = statSync(join(shotsDir, name)).size;
      if (size > 262144) lines.push(`  screenshots/${name} is ${size} bytes (max 262144)`);
    }
  } catch {
    lines.push('  screenshots/ cannot be read');
  }
  return lines.length > 0 ? lines.join('\n') : '  (no further problems found locally)';
}
