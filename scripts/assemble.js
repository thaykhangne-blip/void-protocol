import {readFile, readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {runtime, styles} from './layout.js';
import {readPatchNotes} from './patchNotes.js';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const read = path => readFile(resolve(root, path), 'utf8');

export async function filesIn(dir, extension) {
  const entries = await readdir(resolve(root, dir), {recursive: true});
  return entries.filter(file => file.endsWith(extension))
    .map(file => dir + '/' + file.replaceAll('\\', '/')).sort();
}

// Refuse accidental omissions or duplicate initialization. The manifest
// controls evaluation order even if a directory listing changes.
export function validateLayout(paths, actual) {
  const seen = new Set();
  const available = new Set(actual);
  for (const path of paths) {
    if (seen.has(path)) throw new Error('Duplicate entry in scripts/layout.js: ' + path);
    if (!available.has(path)) throw new Error('Missing source file: ' + path);
    seen.add(path);
  }
  for (const file of available) {
    if (!seen.has(file)) throw new Error('Add ' + file + ' to scripts/layout.js');
  }
}

async function assembleFiles(dir, names, extension) {
  const paths = names.map(name => dir + '/' + name + extension);
  validateLayout(paths, await filesIn(dir, extension));
  return Promise.all(paths.map(read));
}

export async function assemble() {
  const [bootstrap, pkg, log, sections, rules] = await Promise.all([
    read('src/game-bootstrap.js'), read('package.json'), read('CHANGELOG.md'),
    assembleFiles('src/runtime', Object.values(runtime).flat(), '.js'),
    assembleFiles('src/styles', styles, '.css')
  ]);
  const markers = bootstrap.split('// @runtime');
  if (markers.length !== 2) throw new Error('Expected one // @runtime marker in src/game-bootstrap.js');
  const game = [
    '// GENERATED FILE. Edit src/game-bootstrap.js and src/runtime/, then run npm run build.',
    markers[0].trimEnd(),
    'const GAME_VERSION=' + JSON.stringify(JSON.parse(pkg).version) + ';',
    'const PATCH_NOTES = ' + JSON.stringify(readPatchNotes(log), null, 2) + ';',
    ...sections,
    markers[1].trim()
  ].join('\n\n') + '\n';
  const css = [
    '/* GENERATED FILE. Edit src/styles/ and run npm run build. */',
    ...rules.map((rule, i) => '/* src/styles/' + styles[i] + '.css */\n' + rule)
  ].join('\n');
  return {'src/game.js': game, 'src/styles.css': css};
}
