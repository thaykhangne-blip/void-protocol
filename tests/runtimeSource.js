import {readFileSync} from 'node:fs';
import {runtime} from '../scripts/layout.js';

// VM fixtures use the same source sequence as the game.
export function runtimeFile(name) {
  return readFileSync(new URL('../src/runtime/' + name + '.js', import.meta.url), 'utf8');
}

export function runtimeSource(group) {
  return runtime[group].map(runtimeFile).join('\n\n');
}
