import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { readPatchNotes } from './patchNotes.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFile(resolve(root, path), 'utf8');

const bootstrapPath = 'src/game-bootstrap.js';
const outputPath = 'src/game.js';
const placeholder = '// The module fragments below are concatenated here by the build script.';
const bootstrap = await read(bootstrapPath);
const placeholderIndex = bootstrap.indexOf(placeholder);
if (placeholderIndex < 0) throw new Error(`Build placeholder missing in ${bootstrapPath}`);

const prefix = bootstrap.slice(0, placeholderIndex).trimEnd();
const { version } = JSON.parse(await read('package.json'));
const notes = readPatchNotes(await read('CHANGELOG.md'));
const runtimePrelude = `const GAME_VERSION=${JSON.stringify(version)};`;

const fragments = [
  'src/systems/coreRelics.js',
  'src/systems/combat.js',
  'src/systems/companionRuntime.js',
  'src/systems/trainingRun.js',
  'src/systems/survivalRun.js',
  'src/ui/survivalMenu.js',
  'src/systems/campaign.js',
  'src/systems/routeRun.js',
  'src/systems/stationRun.js',
  'src/ui/loadout.js',
  'src/systems/progression.js',
  'src/ui/menus.js',
  'src/systems/rendering.js',
  'src/systems/input.js',
  'src/systems/tooltips.js',
  'src/systems/combatHud.js',
  'src/systems/gameLoop.js',
  'src/systems/runtime.js',
];
const sections = await Promise.all(fragments.map(read));
const output = [
  '// GENERATED FILE. Edit src/game-bootstrap.js and the files in src/systems/ or src/ui/ instead.',
  prefix,
  runtimePrelude,
  `const PATCH_NOTES = ${JSON.stringify(notes, null, 2)};`,
  ...sections,
  '',
].join('\n\n') + '\n})();\n';

await writeFile(resolve(root, outputPath), output, 'utf8');
console.log(`Built ${outputPath} from ${bootstrapPath} and ${fragments.length} source fragments.`);
