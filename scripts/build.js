import {writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {assemble, root} from './assemble.js';

for (const [path, text] of Object.entries(await assemble())) {
  await writeFile(resolve(root, path), text, 'utf8');
  console.log('Built ' + path);
}
