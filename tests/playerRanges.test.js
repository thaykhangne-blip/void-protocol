import test from 'node:test';
import assert from 'node:assert/strict';
import {filesIn,read} from '../scripts/assemble.js';

test('Player descriptions use in-world ranges and the Singularity calls out its visible ring',async()=>{
  const files=[...await filesIn('src/data','.js'),'src/modes/training.js','src/systems/dashForms.js',
    'src/ui/coreStatuses.js','src/runtime/progression/perkDraft.js','src/runtime/ui/market.js',
    'README.md','CHANGELOG.md'];
  for(const path of files){
    assert.doesNotMatch(await read(path),/(?:\d|\}|['"\x60])\s*(?:px|pixels?)\b/i,path);
  }
  const objectives=await read('src/runtime/render/objectives.js');
  assert.match(objectives,/STAY OUTSIDE THE RING/);
  assert.doesNotMatch(objectives,/dangerRadius[^\n]*['"]\s*px\b/i);
});
