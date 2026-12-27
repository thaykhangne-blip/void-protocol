import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { cores } from '../src/data/cores.js';
import { coreCue, coreSlots, preloadCoreMedia } from '../src/systems/coreMedia.js';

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
 for(const [id, name] of [['coreAtlas','cores.webp'],['combatAtlas','combat.webp'],['coreSounds','cores.mp3']]){
  const path = 'assets/cores/'+name;
  assert.ok(html.includes('id="'+id+'" href="'+path+'"'));
  const bytes = await read(path);
  assert.ok(bytes.length > 0);
  if(id!=='coreSounds')assert.equal(bytes.toString('ascii',8,12), 'WEBP');
  else assert.ok(bytes.toString('ascii',0,3)==='ID3'||bytes[0]===0xff);
 }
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
 const draws = {art:[],effects:[]};
 const audio = {duration:9.6};
 const mocks = {decode:async()=>audio, image:async()=>{}};
 install('window', {OfflineAudioContext:class {decodeAudioData(){return mocks.decode();}}});
 install('Image', class {
  naturalWidth=1152;
  get naturalHeight(){return this.src==='effects'?1152:576;}
  decode(){return mocks.image(this.src);}
  removeAttribute(){}
 });
 install('document', {createElement:()=>({
  setAttribute(){},
  getContext:()=>({
   drawImage:(image,x,y)=>draws[image.src].push([x,y]),
   createRadialGradient:()=>({addColorStop(){}}),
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
 const ready=preloadCoreMedia('art','sfx','effects',(n, name)=>progress.push([n,name]));
 await new Promise(resolve=>setImmediate(resolve));
 assert.deepEqual(progress,[[1,'graphics'],[2,'effects']]);
 release(audio);
 const bank=await ready;
 assert.equal(bank.sounds,audio);
 assert.deepEqual(progress[2],[3,'sounds']);
 for(const [index,id] of coreSlots.entries()){
  const {portrait,sprite} = bank.art.get(id);
  assert.equal(portrait.width,288);
  assert.equal(sprite.width,64);
  const origin=[index%4 * 288, Math.floor(index/4) * 288];
  assert.deepEqual(draws.art.slice(index*2,index*2+2), [origin,origin]);
  const {shot,hit}=bank.effects.get(id);
  assert.equal(shot.width,64);
  assert.equal(hit.width,128);
  assert.deepEqual(draws.effects.slice(index*2,index*2+2), [origin,[origin[0],origin[1]+576]]);
 }
});

test('a corrupt or stalled download only disables that asset',async t=>{
 const {mocks,audio}=setup(t);
 t.mock.method(console,'warn',()=>{});
 mocks.image=async src=>{if(src==='effects')throw new Error('Bad image');};
 const corrupt=await preloadCoreMedia('art','sfx','effects');
 assert.equal(corrupt.effects,null);
 assert.equal(corrupt.art.size,8);
 assert.equal(corrupt.sounds,audio);
 mocks.image=src=>src==='art'?new Promise(()=>{}):Promise.resolve();
 const stalled=await preloadCoreMedia('art','sfx','effects',undefined,20);
 assert.equal(stalled.art,null);
 assert.equal(stalled.effects.size,8);
 assert.equal(stalled.sounds,audio);
 mocks.image=async()=>{};
 mocks.decode=async()=>({duration:1});
 const truncated=await preloadCoreMedia('art','sfx','effects');
 assert.equal(truncated.art.size,8);
 assert.equal(truncated.effects.size,8);
 assert.equal(truncated.sounds,null);
});
