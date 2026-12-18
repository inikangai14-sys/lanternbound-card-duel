// Lanternbound hand-in program (Node 22, standard library only).
// Copies this repository's game/ and screenshots/ beside the dossier the
// vendored make.fun library builds from them, into /output (or
// MAKEFUN_OUTPUT_DIR outside the grader). Deterministic: same files in,
// same bytes out, whichever directory the program is started from.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}
const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, dossierCaps));
  console.log('Lanternbound dossier written to', join(outputDir, 'dossier.json'));
} catch (error) {
  console.error('Lanternbound dossier refused:', error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
