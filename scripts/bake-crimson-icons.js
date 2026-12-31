// Optional art build, like bake-scenery.js. Requires @napi-rs/canvas@0.1.100.
// Keep the four abilities and four evolution poses in coreTile column order.
import {createRequire} from 'node:module';
import {writeFile} from 'node:fs/promises';
import {drawCrimsonFrame} from '../src/render/cores/crimson/crimsonArt.js';
import {drawCrimsonEmblem} from '../src/render/cores/crimson/crimsonShards.js';

const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas');
const size=96;
const row=createCanvas(size*8,size),ctx=row.getContext('2d');
ctx.imageSmoothingQuality='high';
for(let column=0;column<8;column++){
  const tile=createCanvas(128,128),g=tile.getContext('2d');
  if(column<4)drawCrimsonEmblem(g,column);
  else drawCrimsonFrame(g,0,column>=6,column-3);
  ctx.drawImage(tile,column*size,0,size,size);
}
await writeFile(new URL('../assets/pixel/crimson-icons.webp',import.meta.url),await row.encode('webp',94));
