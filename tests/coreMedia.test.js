import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { cores } from '../src/data/cores.js';
import { coreCue, coreSlots, preloadCoreMedia } from '../src/systems/coreMedia.js';

const urls={art:'art',effects:'effects',sounds:'sfx',drones:'drones',bosses:'bosses',horizon:'horizon',worlds:'worlds'};
const dimensions={art:[256,128],effects:[192,192],drones:[128,64],bosses:[256,128],worlds:[256,256],horizon:[640,360]};

test('each playable core has its own atlas tile and isolated cue', () => {
 assert.deepEqual([...coreSlots].sort(), cores.map(c=>c.id).sort());
 assert.equal(coreSlots.length, 8);
 assert.equal(coreCue('unknown'), null);
 const cues = coreSlots.map(coreCue);
 assert.equal(cues[0].offset, 0);
 for(const [index, cue] of cues.entries()){
  assert.ok(cue.duration > 0);
  assert.ok(cue.offset + cue.duration < (cues[index+1]?.offset ?? 9.6));
 }
});

test('the static page preloads the core art, combat sprites and audio', async () => {
 const read = path => readFile(new URL('../'+path, import.meta.url));
 const html = (await read('index.html')).toString();
 const paths={coreAtlas:'cores/cores.webp',combatAtlas:'cores/combat.webp',coreSounds:'cores/cores.mp3',
  titleArt:'pixel/horizon.webp',worldAtlas:'pixel/worlds.webp',droneAtlas:'pixel/drones.webp',bossAtlas:'pixel/bosses.webp'};
 for(const [id,file] of Object.entries(paths)){
  const path='assets/'+file;
  assert.ok(html.includes('id="'+id+'" href="'+path));
  const bytes=await read(path);
  assert.ok(bytes.length>0);
  if(id!=='coreSounds')assert.equal(bytes.toString('ascii',8,12),'WEBP');
  else assert.ok(bytes.toString('ascii',0,3)==='ID3'||bytes[0]===0xff);
 }
 assert.equal((await read('assets/pixel/relay.woff')).toString('ascii',0,4),'wOFF');
});

function setup(t){
 const old = new Map();
 function install(name, value){
  old.set(name, Object.getOwnPropertyDescriptor(globalThis, name));
  Object.defineProperty(globalThis, name, {value, configurable:true});
 }
 t.after(()=>{
  for(const [name, descriptor] of old){
   if(descriptor)Object.defineProperty(globalThis, name, descriptor);
   else delete globalThis[name];
  }
 });
 const draws = {art:[],effects:[],drones:[],bosses:[]};
 const audio = {duration:9.6};
 const mocks = {decode:async()=>audio, image:async()=>{}};
 install('window', {OfflineAudioContext:class {decodeAudioData(){return mocks.decode();}}});
 install('Image', class {
  get naturalWidth(){return dimensions[this.src][0];}
  get naturalHeight(){return dimensions[this.src][1];}
  decode(){return mocks.image(this.src);}
  removeAttribute(){}
 });
 install('document', {createElement:()=>({
  setAttribute(){},
  getContext:()=>({
   drawImage(image,x,y){if(image.src)draws[image.src].push([x,y]);},
   save(){},restore(){},beginPath(){},translate(){},rect(){},clip(){},clearRect(){},
   fillRect(){}
  })
 })});
 install('fetch',async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)}));
 return {mocks, draws, audio};
}

test('preload waits for sound and caches every portrait, body, projectile and impact', async t => {
 const {mocks, draws, audio} = setup(t);
 let release;
 mocks.decode = ()=>new Promise(resolve=>{release=resolve;});
 const progress=[];
 const ready=preloadCoreMedia(urls,(n, name)=>progress.push([n,name]));
 await new Promise(resolve=>setImmediate(resolve));
 assert.deepEqual(progress.map(p=>p[1]).sort(),['bosses','drones','effects','graphics','horizon','worlds']);
 release(audio);
 const bank=await ready;
 assert.equal(bank.sounds,audio);
 assert.deepEqual(progress[6],[7,'sounds']);
 assert.equal(bank.drones.size,8);
 assert.equal(bank.bosses.length,8);
 assert.equal(bank.horizon.naturalWidth,640);
 assert.equal(bank.worlds.naturalHeight,256);
 for(const [index,id] of coreSlots.entries()){
  const {portrait,sprite,body}=bank.art.get(id);
  assert.equal(portrait.width,64);
  assert.equal(sprite.width,64);
  assert.equal(body.width,64*8);
  const origin=size=>[index%4*size,Math.floor(index/4)*size];
  assert.deepEqual(draws.art[index],origin(64));
  assert.equal(bank.bosses[index].width,64*8);
  assert.deepEqual(draws.bosses[index],origin(64));
  assert.deepEqual(draws.drones[index],origin(32));
  const {shot,hit}=bank.effects.get(id);
  assert.equal(shot.width,48*8);
  assert.equal(hit.width,48*8);
  const [x,y]=origin(48);
  assert.deepEqual(draws.effects.slice(index*2,index*2+2),[[x,y],[x,y+96]]);
 }
});

test('a corrupt or stalled download only disables that asset',async t=>{
 const {mocks,audio}=setup(t);
 t.mock.method(console,'warn',()=>{});
 mocks.image=async src=>{if(src==='effects')throw new Error('Bad image');};
 const corrupt=await preloadCoreMedia(urls);
 assert.equal(corrupt.effects,null);
 assert.equal(corrupt.art.size,8);
 assert.equal(corrupt.sounds,audio);
 mocks.image=src=>src==='art'?new Promise(()=>{}):Promise.resolve();
 const stalled=await preloadCoreMedia(urls,undefined,20);
 assert.equal(stalled.art,null);
 assert.equal(stalled.effects.size,8);
 assert.equal(stalled.sounds,audio);
 mocks.image=async()=>{};
 mocks.decode=async()=>({duration:1});
 const truncated=await preloadCoreMedia(urls);
 assert.equal(truncated.art.size,8);
 assert.equal(truncated.effects.size,8);
 assert.equal(truncated.sounds,null);
});
