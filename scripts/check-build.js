import {SourceTextModule} from 'node:vm';
import {pathToFileURL, fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {assemble, filesIn, read, root} from './assemble.js';

// Check in memory so CI cannot silently repair stale deployable files.
for (const [file, expected] of Object.entries(await assemble())) {
  if (await read(file) !== expected) {
    throw new Error(file + ' is stale. Run npm run build and commit both generated files.');
  }
}

// Link the actual browser graph without executing game startup or DOM code.
// Preserve version queries as module identities while reading from disk.
const graph = new Map();
async function load(url) {
  if (graph.has(url.href)) return graph.get(url.href);
  const source = await read(fileURLToPath(url));
  const mod = new SourceTextModule(source, {identifier: url.href});
  graph.set(url.href, mod);
  return mod;
}
const game = await load(pathToFileURL(resolve(root, 'src/game.js')));
await game.link((specifier, parent) => load(new URL(specifier, parent.identifier)));

const reachable = new Set([...graph.keys()].map(url => fileURLToPath(url)));
for (const dir of ['src', 'scripts', 'tests']) {
  for (const file of await filesIn(dir, '.js')) {
    if (reachable.has(resolve(root, file))) continue;
    new SourceTextModule(await read(file), {identifier: file});
  }
}
console.log('Checked generated files and linked ' + reachable.size + ' browser modules.');
