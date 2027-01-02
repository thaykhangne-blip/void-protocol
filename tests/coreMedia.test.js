import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { voidWeapons } from '../src/data/voidWeapons.js';
import { companions } from '../src/data/companions.js';
import { PERKCODEXDATA } from '../src/data/perks.js';
import { createIconSet } from '../src/ui/icons.js';
import { auralisRose } from '../src/data/elementColors.js';
import { cores } from '../src/data/cores.js';
import { drawEmberGem } from '../src/render/cores/ember/emberGem.js';
import { coreArtForTier, paintEvolution } from '../src/render/evolutionArt.js';
import {makeEventideShards} from '../src/render/cores/aether/eventideArt.js';
import {spriteLost} from '../src/render/spriteCache.js';
import { buildCore,combatStrip,coreSpriteFrame } from '../src/render/pixelSprites.js';
import { coreCue, coreSlots, preloadCoreMedia } from '../src/render/coreMedia.js';

const urls={equipment:'equipment',perks:'perks',evolved:'evolved',signatures:'signatures',abilities:'abilities',casts:'casts',art:'art',effects:'effects',sounds:'sfx',hazards:'hazards',drones:'drones',bosses:'bosses',horizon:'horizon',worlds:'worlds',items:'items',icons:'icons'};
const dimensions={equipment:[1280,800],perks:[384,768],evolved:[512,256],signatures:[320,320],abilities:[384,384],casts:[512,512],art:[512,256],effects:[320,320],items:[384,384],icons:[288,288],hazards:[384,192],drones:[128,64],bosses:[256,128],worlds:[512,512],horizon:[640,360]};

test('original atlas cues stay isolated and Corvus uses synthesized sounds', () => {
 assert.deepEqual([...coreSlots].sort(), cores.filter(c=>c.id!=='corvus').map(c=>c.id).sort());
 assert.equal(coreSlots.length, 8);
 assert.equal(coreCue('corvus'),null);
 assert.equal(coreCue('unknown'), null);
 const cues = coreSlots.map(coreCue);
 assert.equal(cues[0].offset, 0);
 for(const [index, cue] of cues.entries()){
  assert.ok(cue.duration > 0);
  assert.ok(cue.offset + cue.duration < (cues[index+1]?.offset ?? 9.6));
 }
});

test('every core ability and evolution has a distinct tile shared with its perk entry',()=>{
 const {abilityIcon,evolutionIcon,perkIcon}=createIconSet({abilities:{naturalWidth:384}});
 const positions=new Set();
 for(const {id} of cores){
  for(let i=0;i<4;i++){
   for(const markup of [abilityIcon(id,i,'?'),evolutionIcon(id,i,'?')]){
    assert.match(markup,id==='corvus'?/pixel-corvus/:/pixel-abilities/);
    const [,x,y]=markup.match(/background-position:([\d.]+)% ([\d.]+)%/);
    assert.ok(+x<=100&&+y<=100);
    positions.add((id==='corvus'?'crow:':'atlas:')+x+','+y);
   }
  }
 }
 assert.equal(positions.size,8*cores.length);
 const codexTiles=new Set(PERKCODEXDATA.map(([title,glyph])=>perkIcon(glyph,title))
  .filter(markup=>markup.includes('pixel-abilities')));
 assert.equal(codexTiles.size,32);
 for(const id of coreSlots){
  for(let i=0;i<4;i++)assert.ok(codexTiles.has(evolutionIcon(id,i)),id+' '+i);
 }
 assert.equal(perkIcon('','Cinderheart'),evolutionIcon('ember',0));
 assert.equal(perkIcon('','CRIMSON: LAST RITES'),evolutionIcon('vengeance',3));
 assert.equal(perkIcon('','AETHER: Black Sun Aftershock'),evolutionIcon('nova',3));
 const fallback=createIconSet({});
 assert.equal(fallback.abilityIcon('nova',2,'E'),'E');
 assert.equal(fallback.evolutionIcon('nova',3,'◉'),'◉');
 assert.equal(abilityIcon('unknown',0,'?'),'?');
});

test('Aether and Auralis milestones use the shipped tiles even when live preview canvases are empty',()=>{
 const preview={ownerDocument:{createElement(){throw Error('Unexpected preview readback');}}};
 const art=new Map([['nova',{preview}],['remielle',{preview}]]);
 const {perkIcon,evolutionIcon}=createIconSet({art,abilities:{naturalWidth:384}});
 const names={
  remielle:['PRISMATIC SNARE','PRISM FLIGHT','PRISMATIC','LUMINOUS WINGS'],
  nova:['EVENT HORIZON','SINGULARITY AMPLIFIER','GRAVITATIONAL RESONANCE','BLACK SUN AFTERSHOCK']
 };
 const tiles=new Set();
 for(const [id,labels] of Object.entries(names)){
  labels.forEach((label,i)=>{
   const glyph=perkIcon('',id==='nova'?'AETHER: '+label:label);
   assert.equal(glyph,evolutionIcon(id,i));
   assert.match(glyph,/pixel-abilities.*background-position/);
   assert.doesNotMatch(glyph,/data:image/);
   tiles.add(glyph);
  });
 }
 assert.equal(tiles.size,8);
 assert.equal(perkIcon('','LUMINOUS ARMORY'),perkIcon('','LUMINOUS WINGS'));
});

test('Aether caches four live poses when the ability atlas is unavailable',()=>{
 let frames=0;
 const g=new Proxy({globalAlpha:1,drawImage:()=>frames++},{get:(obj,key)=>obj[key]??(()=>{})});
 const tile={getContext:()=>g,toDataURL:()=>'data:image/png;base64,tier'+frames};
 const preview={ownerDocument:{createElement:()=>tile},width:2048,height:128};
 const {evolutionIcon,perkIcon}=createIconSet({art:new Map([['nova',{preview}]])});
 for(let i=0;i<4;i++)assert.ok(evolutionIcon('nova',i).includes('tier'+(i+1)));
 assert.equal(perkIcon('','AETHER: BLACK SUN AFTERSHOCK'),evolutionIcon('nova',3));
 assert.equal(frames,4);
});

test('the page preloads combat sprites and audio without fetching obsolete core tiles', async () => {
 const read = path => readFile(new URL('../'+path, import.meta.url));
 const html = (await read('index.html')).toString();
 assert.doesNotMatch(html,/cores\/(?:evolved|cores)\.webp/);
 const paths={perkAtlas:'pixel/perks.webp',signatureAtlas:'cores/signatures.webp',combatAtlas:'cores/combat.webp',coreSounds:'cores/cores.mp3',
  equipmentAtlas:'pixel/equipment.webp',itemAtlas:'pixel/items.webp',iconAtlas:'pixel/icons.webp',
  titleArt:'pixel/horizon.webp',worldAtlas:'pixel/worlds.webp',abilityAtlas:'pixel/abilities.webp',castAtlas:'pixel/casts.webp',hazardAtlas:'pixel/hazards.webp',droneAtlas:'pixel/drones.webp',bossAtlas:'pixel/bosses.webp'};
 for(const [id,file] of Object.entries(paths)){
  const path='assets/'+file;
  assert.ok(html.includes('id="'+id+'" href="'+path));
  const bytes=await read(path);
  assert.ok(bytes.length>0);
  if(id!=='coreSounds')assert.equal(bytes.toString('ascii',8,12),'WEBP');
  else assert.ok(bytes.toString('ascii',0,3)==='ID3'||bytes[0]===0xff);
 }
 assert.equal((await read('assets/pixel/signal.woff')).toString('ascii',0,4),'wOFF');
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
 const draws = {upscaled:[],bodySources:[],evolved:[],signatures:[],art:[],effects:[],drones:[],bosses:[]};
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
  setAttribute(){},toDataURL(){return 'data:image/png;base64,preview';},
  getContext:()=>({
   drawImage(image,x,y,w,h){
    if(image.src)draws[image.src].push([x,y]);
    if([16,32].includes(image.width/image.height)&&w/h===image.width/image.height){
     if(h>image.height)draws.upscaled.push([image.height,h]);
     if(h===48)draws.bodySources.push(image);
    }
   },
   save(){},restore(){},beginPath(){},closePath(){},quadraticCurveTo(){},bezierCurveTo(){},moveTo(){},lineTo(){},arc(){},translate(){},rect(){},clip(){},clearRect(){},
   scale(x,y){
    // Allow mirrored wings and facets, but catch drawing half-resolution
    // geometry at double size inside a nominally 128px strip.
    if(Math.abs(x)>1||Math.abs(y)>1)draws.upscaled.push([x,y]);
   },
   globalAlpha:1,rotate(){},ellipse(){},fill(){},stroke(){},
   createImageData(width,height){return {width,height,data:new Uint8ClampedArray(width*height*4)};},
   putImageData(){},
   fillRect(){},createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return {addColorStop(){}}}
  })
 })});
 install('fetch',async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)}));
 return {mocks, draws, audio};
}

test('generated art is reused during a visit and rebuilt after leaving',async t=>{
 setup(t);
 const bank=await preloadCoreMedia(urls);
 const base=bank.art.get('ember'),evolved=bank.evolved.get('ember');
 bank.signatures.register('nova',()=>makeEventideShards(document));
 const collect=()=>[base.portrait,base.sprite,base.preview,base.body,base.mini,base.flame,
  evolved.forTier(4).body,bank.effects.get('ember').hit,bank.signatures.get('vengeance').shot,
  bank.drones,bank.bosses,bank.prismCrystal,bank.signatures.get('nova').pieces];
 const before=collect();
 collect().forEach((value,i)=>{assert.ok(value);assert.equal(value,before[i]);});
 bank.releaseArt();
 assert.equal(before[2].width,0,'release the full preview backing store immediately');
 collect().forEach((value,i)=>assert.notEqual(value,before[i]));
});

test('leaving Aether cancels its pending lens without replacing a newer lens',async t=>{
 setup(t);
 const bank=await preloadCoreMedia(urls);
 const aether=bank.art.get('nova'),requests=[];
 Object.defineProperty(globalThis,'Image',{configurable:true,value:class{
  naturalWidth=4096;
  naturalHeight=128;
  removeAttribute(key){if(key==='src')this.src='';}
  decode(){requests.push(this);return new Promise(resolve=>{this.finish=resolve;});}
 }});
 const old=aether.prepare();
 assert.equal(aether.prepare(),old);
 bank.releaseArt();
 assert.equal(requests[0].src,'');
 const fresh=aether.prepare();
 requests[0].finish();await old;
 assert.equal(aether.prepare(),fresh);
 requests[1].finish();await fresh;
 assert.equal(aether.preview,requests[1]);
 assert.equal(bank.evolved.get('nova').preview,requests[1]);
});

test('preload waits for sound, prepares portraits and filters combat strips on first use', async t => {
 const {mocks, draws, audio} = setup(t);
 let release;
 mocks.decode = ()=>new Promise(resolve=>{release=resolve;});
 const progress=[];
 const ready=preloadCoreMedia(urls,(n, name)=>progress.push([n,name]));
 await new Promise(resolve=>setImmediate(resolve));
 assert.deepEqual(progress.map(p=>p[1]).sort(),['abilities','bosses','casts','drones','effects','equipment','evolved','graphics','hazards','horizon','icons','items','perks','signatures','worlds']);
 release(audio);
 const bank=await ready;
 assert.equal(bank.sounds,audio);
 // Every base and evolved body is filtered directly from its native strip.
 assert.deepEqual(draws.upscaled,[]);
 assert.deepEqual(draws.art,[]);
 assert.deepEqual(draws.evolved,[]);
 assert.equal(draws.bodySources.length,0);
 for(const form of [bank.art,bank.evolved])for(const id of coreSlots){
  const {preview,body}=form.get(id);
  assert.equal(preview.height,128);
  assert.equal(body,form.get(id).body);
  assert.ok(draws.bodySources.includes(preview));
 }
 assert.equal(draws.bodySources.length,15);
 assert.equal(bank.evolved.get('nova'),bank.art.get('nova'),'only one Aether strip and body');
 assert.deepEqual(draws.upscaled,[]);
 assert.deepEqual(progress[15],[16,'sounds']);
 assert.equal(bank.abilities.naturalWidth,384);
 assert.equal(bank.perks.naturalHeight,768);
 assert.equal(bank.casts.naturalWidth,512);
 assert.equal(bank.hazards.naturalWidth,384);
 assert.equal(bank.hazards.naturalHeight,192);
 assert.equal(bank.drones.size,8);
 assert.equal(bank.bosses.length,8);
 assert.equal(bank.horizon.naturalWidth,640);
 assert.equal(bank.worlds.naturalHeight,512);
 for(const [index,id] of coreSlots.entries()){
  const {portrait,sprite,body,preview}=bank.art.get(id);
  assert.equal(portrait.width,128);
  const frames=id==='elemental'?16:32;
  if(index<4)assert.equal(bank.art.get(id).mini.width,24*frames);
  assert.equal(sprite.width,40);
  assert.equal(body.width,48*frames);
  assert.equal(preview.width,128*frames);
  const origin=size=>[index%4*size,Math.floor(index/4)*size];
  assert.equal(bank.evolved.get(id).body.width,48*frames);
  assert.equal(bank.bosses[index].width,64*8);
  assert.deepEqual(draws.bosses[index],origin(64));
  assert.deepEqual(draws.drones[index],origin(32));
  const {shot,hit,anchor}=bank.effects.get(id);
  assert.ok(anchor>=.75&&anchor<=.85);
  assert.equal(shot.width,48*12);
  assert.equal(hit.width,80*12);
  const [x,y]=origin(80);
  assert.equal(bank.signatures.get(id).pieces.width,80*8);
  assert.equal(bank.signatures.get(id).emblem.image.src,'signatures');
  assert.equal(bank.signatures.get(id).emblem.index,index);
  // Crimson and Auralis paint both strips and all of her signature fragments.
  // Ember and Frost still use the sheet for the signature impact.
  const cells=sheet=>sheet.filter(([sx,sy])=>sx===x&&(sy===y||sy===y+160));
  assert.deepEqual(cells(draws.signatures),['vengeance','remielle'].includes(id)?[]:['ember','frost'].includes(id)?[[x,y+160]]:[[x,y],[x,y+160]]);
  assert.deepEqual(cells(draws.effects),['ember','frost','vengeance','remielle'].includes(id)?[]:[[x,y],[x,y+160]]);
 }
});

test('a corrupt or stalled download only disables that asset',async t=>{
 const {mocks,audio}=setup(t);
 t.mock.method(console,'warn',()=>{});
 mocks.image=async src=>{if(src==='effects')throw new Error('Bad image');};
 const corrupt=await preloadCoreMedia(urls);
 assert.deepEqual([...corrupt.effects.keys()],['ember','frost','vengeance','remielle','corvus']);
 assert.equal(corrupt.effects.get('ember').shot.width,48*12);
 assert.equal(corrupt.art.size,cores.length);
 assert.equal(corrupt.sounds,audio);
 mocks.image=src=>src==='casts'?new Promise(()=>{}):Promise.resolve();
 const stalled=await preloadCoreMedia(urls,undefined,20);
 assert.equal(stalled.casts,null);
 assert.deepEqual([...stalled.art.keys()],[...coreSlots,'corvus']);
 assert.deepEqual([...stalled.evolved.keys()],[...coreSlots,'corvus']);
 assert.equal(stalled.art.get('nova').preview.width,128*32);
 assert.equal(stalled.art.get('nova').body.width,48*32);
 assert.equal(stalled.art.get('flash').preview.width,128*32);
 assert.equal(stalled.art.get('vengeance').body.width,48*32);
 assert.equal(stalled.evolved.get('vengeance').preview.width,128*32);
 assert.equal(stalled.effects.size,cores.length);
 assert.equal(stalled.sounds,audio);
 mocks.image=async()=>{};
 mocks.decode=async()=>({duration:1});
 const truncated=await preloadCoreMedia(urls);
 assert.equal(truncated.art.size,cores.length);
 assert.equal(truncated.effects.size,cores.length);
 assert.equal(truncated.sounds,null);
});

test('catalogs have artwork, locked items stay secret, and failed sheets fall back to glyphs',t=>{
 setup(t);
 const image={naturalWidth:320};
 const signatures=new Map(coreSlots.map((id,index)=>[id,{emblem:{image,index}}]));
 signatures.set('corvus',{icon:{width:128,toDataURL:()=>'data:image/png;base64,crow'}});
 const {icon,itemIcon,perkIcon}=createIconSet({items:{naturalWidth:384},icons:{naturalWidth:288},signatures});
 const fallback=createIconSet({});
 for(const [catalog,sheet] of [[voidWeapons,'pixel-items'],[companions,'pixel-icons']]){
  const seen=new Set();
  for(const item of catalog){
   const markup=itemIcon(item);
   assert.ok(markup.includes(item.id==='siren'?'pixel-siren':item.signatureCoreId==='corvus'?'pixel-funeral':item.signatureCoreId?'pixel-signatures':sheet),item.id);
   seen.add(markup);
   assert.equal(itemIcon(item,true),icon('lock'));
   assert.equal(fallback.itemIcon(item),item.glyph);
   assert.equal(fallback.itemIcon(item,true),'?');
  }
  assert.equal(seen.size,catalog.length);
 }
 for(const [title,glyph] of PERKCODEXDATA)assert.match(perkIcon(glyph,title),/pixel-icon/,title);
 assert.equal(fallback.drawIcon({},'cube',0,0,16),false);
});

test('a pickup and a shop portal use the correct centered tiles on the arena canvas',()=>{
 const icons={naturalWidth:288};
 const {drawIcon}=createIconSet({icons});
 const draws=[];
 const ctx={drawImage(...args){draws.push(args);}};
 assert.equal(drawIcon(ctx,'cube',32,48,12),true);
 assert.equal(drawIcon(ctx,'shop',56,80,32),true);
 assert.equal(drawIcon(ctx,'unknown-id',0,0,12),false);
 assert.deepEqual(draws,[[icons,96,240,48,48,26,42,12,12],[icons,96,192,48,48,40,64,32,32]]);
});

test('Eventide Array uses the same gold horizon in the loadout and orbit, separate from Side Cannons',()=>{
 const image={naturalWidth:320},items={naturalWidth:384},icons={naturalWidth:288};
 const signatures=new Map([['nova',{emblem:{image,index:7}}]]);
 const {icon,itemIcon,perkIcon,drawIcon}=createIconSet({items,icons,signatures});
 const weapon=voidWeapons.find(w=>w.id==='eventide-array');
 assert.match(itemIcon(weapon),/pixel-signatures.*100% 33\.333/);
 assert.equal(itemIcon(weapon,true),icon('lock'));
 assert.match(perkIcon('','SIDE CANNONS'),/pixel-items.*20% 20%/);
 const draws=[];
 const g={drawImage(...args){draws.push(args);}};
 assert.equal(drawIcon(g,weapon.id,0,0,24),true);
 assert.deepEqual(draws,[[image,240,80,80,80,-12,-12,24,24]]);
 const fallback=createIconSet({items,icons});
 assert.equal(fallback.itemIcon(weapon),fallback.icon('void'));
 assert.notEqual(fallback.itemIcon(weapon),fallback.perkIcon('','SIDE CANNONS'));
});

test('each weapon uses its own core tile in the menu and arena regardless of catalog order',()=>{
 const image={naturalWidth:320};
 const signatures=new Map(coreSlots.map((id,index)=>[id,{emblem:{image,index}}]).reverse());
 const {itemIcon,drawIcon}=createIconSet({signatures});
 const draws=[];
 const g={drawImage(...args){draws.push(args);}};
 for(const [i,id] of coreSlots.entries()){
  const w=voidWeapons.find(item=>item.signatureCoreId===id);
  const html=itemIcon(w);
  assert.match(html,/pixel-signatures/);
  assert.ok(html.includes(w.color));
  const [,x,y]=html.match(/background-position:([\d.]+)% ([\d.]+)%/);
  assert.ok(Math.abs(+x-100*(i%4)/3)<1e-8);
  assert.ok(Math.abs(+y-100*Math.floor(i/4)/3)<1e-8);
  assert.equal(drawIcon(g,w.id,0,0,24),true);
  assert.deepEqual(draws.pop(),[image,80*(i%4),80*Math.floor(i/4),80,80,-12,-12,24,24]);
 }
});

test('every weapon and companion has a distinct shared menu and orbit tile',async t=>{
 setup(t);
 const bank=await preloadCoreMedia(urls);
 const {itemIcon,drawIcon,icon}=createIconSet(bank);
 const slots=new Set();
 const funeral=voidWeapons.find(w=>w.id==='funeral-eclipse');
 const layout=[...voidWeapons.filter(w=>w!==funeral),...companions.filter(c=>c.id!=='siren'),funeral,companions.find(c=>c.id==='siren')];
 for(const [i,item] of layout.entries()){
  const html=itemIcon(item);
  assert.match(html,/pixel-equipment/);
  if(item.id==='blood-dividend')assert.match(html,/background-position:71\.42857[\d]*% 0%/);
  assert.equal(itemIcon(item,true),icon('lock'));
  assert.ok(!slots.has(html),item.id);
  slots.add(html);
  const ctx={drawImage(image,x,y,w,h){
   assert.equal(image,bank.equipment);
   assert.deepEqual([x,y,w,h],[i%8*160,Math.floor(i/8)*160,160,160],item.id);
  }};
  assert.equal(drawIcon(ctx,item.id,90,90,128),true);
 }
 assert.equal(slots.size,voidWeapons.length+companions.length);
 assert.doesNotMatch(icon('side-cannons'),/pixel-equipment/);
});

test('Funeral Eclipse uses the same shard on the stand and in orbit, with a generated fallback',async t=>{
 setup(t);
 const bank=await preloadCoreMedia(urls);
 const weapon=voidWeapons.find(w=>w.id==='funeral-eclipse');
 const small=document.createElement('canvas');
 const equipment={naturalWidth:1280,ownerDocument:{createElement:()=>small}};
 const items=createIconSet({equipment,signatures:bank.signatures});
 assert.match(items.itemIcon(weapon),/pixel-equipment.*background-position:71\.42857[\d]*% 100%/);
 const calls=[],g={drawImage(...args){calls.push(args);}};
 items.drawIcon(g,weapon.id,0,0,80);
 items.drawIcon(g,weapon.id,0,0,24);
 assert.deepEqual(calls,[[equipment,800,640,160,160,-40,-40,80,80],[small,200,160,40,40,-12,-12,24,24]]);
 const fallback=createIconSet({signatures:bank.signatures});
 assert.match(fallback.itemIcon(weapon),/pixel-funeral/);
 fallback.drawIcon(g,weapon.id,0,0,24);
 assert.equal(calls.at(-1)[0],bank.signatures.get('corvus').icon);
});

test('Prism Paradox falls back to the standalone crystal on cards and canvas if the equipment atlas fails', async t=>{
 const {mocks}=setup(t);
 t.mock.method(console,'warn',()=>{});
 mocks.image=async src=>{if(src==='equipment')throw Error('offline');};
 const media=await preloadCoreMedia(urls);
 const crystal=media.prismCrystal;
 assert.deepEqual([crystal.width,crystal.height],[24,24]);
 let encoded=0;
 crystal.toDataURL=()=>{encoded++;return 'data:image/png;base64,crystal';};
 const {itemIcon,drawIcon,icon}=createIconSet(media);
 const weapon=voidWeapons.find(w=>w.id==='prism-paradox');
 const html=itemIcon(weapon);
 assert.match(html,/pixel-prism.*data:image\/png;base64,crystal/);
 assert.doesNotMatch(html,/pixel-signatures|pixel-items/);
 assert.equal(itemIcon(weapon,true),icon('lock'));
 const draws=[];
 const ctx={drawImage(...args){draws.push(args);}};
 assert.equal(drawIcon(ctx,weapon.id,12,12,24),true);
 assert.deepEqual(draws,[[crystal,0,0,24,24,0,0,24,24]]);
 assert.equal(encoded,1);
});

test('every distinct exclusive perk has its own tile across the codex, choices and saved build labels',()=>{
 const {perkIcon}=createIconSet({perks:{naturalWidth:384},abilities:{naturalWidth:384}});
 const byTile=new Map();

 for(const [title,glyph] of PERKCODEXDATA){
  const markup=perkIcon(glyph,title);
  if(!title.includes(':')&&!markup.includes('pixel-abilities'))continue;
  const [,sheet,x,y]=markup.match(/pixel-(corvus|perks|abilities(?: pixel-crimson)?|talents)" style="background-position:([\d.]+)% ([\d.]+)%/)||[];
  assert.ok(sheet,title);
  assert.ok(+x<=100&&+y<=100,title);
  const tile=sheet+' '+x+' '+y;
  if(byTile.has(tile))assert.equal(byTile.get(tile),title);
  byTile.set(tile,title);
  assert.equal(perkIcon('?',title.split(': ').at(-1).toLowerCase()),markup,title);
  assert.equal(perkIcon('?',title+' 2'),markup,title);
  assert.equal(perkIcon('?','LV 5 · '+title),markup,title);
 }
 assert.equal(byTile.size,122);
 assert.equal(perkIcon('','Absolute Aegis Relic'),perkIcon('','Frost: Absolute Aegis'));
 assert.equal(perkIcon('','Singularity Focus'),perkIcon('','Aether: Black Sun Catalyst'));
 assert.equal(perkIcon('','MARKET: Core Resonance'),perkIcon('','Auralis: Core Resonance'));
 assert.equal(perkIcon('','Prism Echo','remielle'),perkIcon('','Prism Flight: Prism Echo'));
 assert.notEqual(perkIcon('','Prism Echo','nova'),perkIcon('','Prism Echo','remielle'));
 assert.equal(perkIcon('','Prism Echo','nova'),perkIcon('','Aether: Prism Echo'));
 assert.equal(createIconSet({}).perkIcon('ϟ','FLASH: LIVE WIRE'),'ϟ');
});

test('Echo shares the pink trim of Auralis in its card and orbit without recoloring other icons',()=>{
 const echo=companions.find(c=>c.id==='echo');
 assert.equal(echo.color,auralisRose);
 assert.notEqual(echo.color,cores.find(c=>c.id==='remielle').color);
 const source=[],draws=[];
 const pixels={data:new Uint8ClampedArray([64,223,255,180,255,255,255,255,0,0,0,0])};
 const tile={getContext:()=>({
  drawImage:(...args)=>source.push(args),getImageData:()=>pixels,putImageData(){}
 }),toDataURL:()=>'data:image/png;base64,pink'};
 const atlas={naturalWidth:288,ownerDocument:{createElement:()=>tile}};
 const {itemIcon,drawIcon}=createIconSet({icons:atlas});
 assert.deepEqual(source,[[atlas,144,0,48,48,0,0,48,48]]);
 assert.deepEqual([...pixels.data],[255,158,216,180,255,255,255,255,0,0,0,0]);
 assert.match(itemIcon(echo),/pixel-echo.*base64,pink/);
 assert.doesNotMatch(itemIcon(echo,true),/pixel-echo/);
 const g={drawImage:(...args)=>draws.push(args)};
 drawIcon(g,'echo',10,10,20);
 drawIcon(g,'bastion',10,10,20);
 assert.deepEqual(draws,[[tile,0,0,48,48,0,0,20,20],[atlas,96,0,48,48,0,0,20,20]]);
});

test('both Ember rings pass behind and in front of the flame on every frame',t=>{
 setup(t);
 const g=document.createElement('canvas').getContext('2d');
 for(let tier=0;tier<=4;tier++)for(let i=0;i<32;i++){
  const halves=new Set();
  let tilt,body=false;
  g.rotate=angle=>{tilt=angle;};
  g.lineTo=()=>{body=true;};
  g.ellipse=(x,y,rx,ry,rotation,start,end)=>{
   assert.equal(end-start,Math.PI);
   assert.equal(start,body?0:Math.PI);
   halves.add((body?'front':'back')+(tilt>0?'Right':'Left'));
  };
  drawEmberGem(g,i*Math.PI/16,tier>=3,tier);
  assert.deepEqual(halves,new Set(['backLeft','backRight','frontLeft','frontRight']));
 }
});

test('Ember grows the same single plume at level 5 throughout the animation',t=>{
 setup(t);
 const g=document.createElement('canvas').getContext('2d');
 function outerPlume(time,tier){
  // The first flame contour starts at its local origin. Ring trails
  // start on an ellipse and never pass through the origin.
  let root,curve,plume;
  g.translate=(x,y)=>{root=[x,y];};
  g.moveTo=(x,y)=>{curve=x===0&&y===0?[]:null;};
  g.bezierCurveTo=(...points)=>curve?.push(...points);
  g.fill=()=>{if(!plume&&curve?.length)plume={root,curve};};
  drawEmberGem(g,time,false,tier);
  assert.ok(plume);
  const {root:origin,curve:points}=plume;
  const width=Math.max(...points.filter((_,j)=>j%2===0));
  const height=-Math.min(...points.filter((_,j)=>j%2===1));
  const profile=points.map((v,j)=>Math.round(1000*v/(j%2?height:width)));
  return {origin,width,height,profile};
 }
 for(let i=0;i<32;i++){
  const time=i*Math.PI/16;
  const base=outerPlume(time,0),grown=outerPlume(time,1);
  assert.deepEqual(base.origin,grown.origin);
  assert.ok(base.height<grown.height&&base.width<grown.width);
  assert.deepEqual(base.profile,grown.profile);
 }
});

test('Ember shares each flame between combat and portraits while bounding the preview cache',t=>{
 const {draws}=setup(t);
 const cache=new Map();
 const base=buildCore(null,0,false,cache),advanced=buildCore(null,0,true,cache);
 const media={art:new Map([['ember',base]]),evolved:new Map([['ember',advanced]])};
 const bodies=new Set();
 assert.equal(cache.size,0);
 for(let tier=0;tier<=4;tier++){
  const art=coreArtForTier(media,'ember',tier);
  const body=combatStrip(art,40);
  bodies.add(body);
  assert.equal(draws.bodySources.at(-1),art.preview);
  assert.equal(combatStrip(art,80),art.preview);
  assert.equal(body.width,48*32);
  assert.equal(art.preview.width,128*32);
  // Keep portrait layout transforms separate from sprite generation.
  const frames=[];
  const g={drawImage:(sheet,x)=>frames.push([sheet,x]),save(){},restore(){},
   clearRect(){},translate(){},scale(){},beginPath(){},arc(){},fill(){}};
  const canvas={width:128,getContext:()=>g};
  paintEvolution(canvas,media,'ember',tier,.5,false);
  paintEvolution(canvas,media,'ember',tier,.5,true);
  assert.deepEqual(frames,[[art.preview,12*128],[art.preview,0]]);
  assert.ok(cache.size<=3);
 }
 assert.equal(bodies.size,5);
 assert.deepEqual(draws.upscaled,[]);
 for(let tier=0;tier<=4;tier++)assert.ok(bodies.has(coreArtForTier(media,'ember',tier).body));
});

test('Ember keeps its generated art and furnace icon without cast or equipment atlases',async t=>{
 const {mocks}=setup(t);
 t.mock.method(console,'warn',()=>{});
 mocks.image=async src=>{if(['art','evolved','casts','equipment'].includes(src))throw Error('offline');};
 const bank=await preloadCoreMedia(urls);
 const gem=bank.art.get('ember');
 assert.equal(gem.mini.width,24*32);
 assert.equal(gem.preview.width,128*32);
 assert.equal(gem.flame.width,64*16);
 assert.notEqual(gem.flame,gem.preview);
 const advanced=bank.evolved.get('ember');
 assert.equal(advanced.preview.height,128);
 advanced.sprite.toDataURL=()=>'data:image/png;base64,flame';
 const {evolutionIcon,perkIcon,icon,drawIcon}=createIconSet(bank);
 assert.match(icon('cinder-oath'),/pixel-flame/);
 const orbit=[];
 drawIcon({drawImage(img){orbit.push(img);}},'cinder-oath',10,10,24);
 assert.deepEqual(orbit,[bank.signatures.get('ember').icon]);
 const furnace=evolutionIcon('ember',2);
 assert.match(furnace,/base64,flame/);
 assert.equal(perkIcon('','PHOENIX FURNACE'),furnace);
 assert.notEqual(evolutionIcon('ember',3),furnace);
});


test('browsing the entire roster bounds large strips without discarding combat frames',async t=>{
 setup(t);
 const bank=await preloadCoreMedia(urls);
 const first=bank.art.get('remielle'),body=first.body,preview=first.preview;
 const lens=bank.art.get('nova').preview;
 for(const form of [bank.art,bank.evolved]){
  for(const id of ['flash','ember','nature','frost'])assert.equal(form.get(id).preview.height,128);
 }
 assert.notEqual(first.preview,preview);
 assert.equal(first.body,body);
 assert.equal(bank.art.get('nova').preview,lens);
 assert.equal(bank.evolved.get('nova').preview,lens);
 assert.equal(combatStrip(first,64),first.preview);
});

test('a lost combat strip falls back to the full pose and waits for its source on restore',t=>{
 const {draws}=setup(t);
 const canvas=document.createElement;
 document.createElement=()=>Object.assign(new EventTarget(),canvas());
 const art=buildCore(null,6);
 const {body,preview}=art;
 assert.equal(draws.bodySources.length,1);
 body.dispatchEvent(new Event('contextlost'));
 assert.equal(combatStrip(art,32),preview);
 preview.dispatchEvent(new Event('contextlost'));
 assert.equal(combatStrip(art,32),null);
 body.dispatchEvent(new Event('contextrestored'));
 assert.equal(draws.bodySources.length,1);
 preview.dispatchEvent(new Event('contextrestored'));
 assert.equal(combatStrip(art,32),body);
 assert.equal(draws.bodySources.length,2);
 assert.equal(draws.bodySources[1],preview);
 // Aether's roster icon depends on the portrait, which depends on the lens.
 const lens=buildCore(null,7);
 const chain=[lens.sprite,lens.portrait,lens.preview];
 for(const image of chain)image.dispatchEvent(new Event('contextlost'));
 for(const image of chain)image.dispatchEvent(new Event('contextrestored'));
 assert.ok(chain.every(image=>!spriteLost(image)));
});

test('Auralis uses the same pixel grid for the selector, evolutions and combat',t=>{
 setup(t);
 const normal=buildCore(null,6),evolved=buildCore(null,6,true);
 const media={art:new Map([['remielle',normal]]),evolved:new Map([['remielle',evolved]])};
 const draws=[];
 const paint=normal.portrait.getContext('2d');
 paint.drawImage=(...args)=>draws.push(args);
 normal.portrait.getContext=()=>paint;
 const sample=(tier,time,reduced)=>{
  draws.length=0;
  paintEvolution(normal.portrait,media,'remielle',tier,time,reduced);
  assert.equal(draws.length,1);
  const [sheet,x,y,w,h]=draws[0];
  assert.equal(sheet,tier>=3?evolved.preview:normal.preview);
  assert.deepEqual([y,w,h],[0,128,128]);
  assert.equal(x/128,coreSpriteFrame(normal.body,time,reduced));
  return x;
 };
 for(let tier=0;tier<=4;tier++){
  assert.equal(sample(tier,0,false),0);
  assert.equal(sample(tier,.5,false),12*128);
  assert.equal(sample(tier,.5,true),0);
 }
 assert.equal(normal.portrait.width,128);
 assert.equal(normal.preview.width,128*32);
 assert.equal(evolved.body.width,48*32);
 let count=0;
 normal.preview.ownerDocument={createElement:()=>({
  getContext:()=>paint,toDataURL:()=>'data:image/png;base64,pose'+(++count)
 })};
 const icons=createIconSet(media);
 const poses=[0,1,2,3].map(i=>icons.evolutionIcon('remielle',i));
 assert.equal(new Set(poses).size,4);
 assert.equal(poses[3],icons.perkIcon('','LUMINOUS ARMORY'));
 assert.equal(count,4);
});

test('Luminous Feather keeps its icon and animated flight without signature or equipment sheets',async t=>{
 const {mocks}=setup(t);
 t.mock.method(console,'warn',()=>{});
 mocks.image=async src=>{if(src==='signatures'||src==='equipment')throw Error('offline');};
 const media=await preloadCoreMedia(urls);
 assert.deepEqual([...media.signatures.keys()],['vengeance','remielle','corvus']);
 const sig=media.signatures.get('remielle');
 assert.equal(sig.shot.width,48*12);
 assert.equal(sig.anchor,61/80);
 assert.equal(sig.pieces.width,80*8);
 assert.notEqual(sig.shot,media.effects.get('remielle').shot);
 const {icon,drawIcon}=createIconSet(media);
 assert.match(icon('last-light-first-dawn'),/pixel-feather/);
 const orbit=[];
 drawIcon({drawImage(img){orbit.push(img);}},'last-light-first-dawn',0,0,24);
 assert.deepEqual(orbit,[sig.icon]);
});

for(const id of ['flash','nature'])test(id+' keeps its full animation in selection, combat and Prism summons without an atlas',t=>{
 setup(t);
 for(const evolved of [false,true]){
  const gem=buildCore(null,coreSlots.indexOf(id),evolved);
  assert.equal(gem.mini===null,evolved);
  for(const sheet of [gem.preview,gem.body,gem.mini].filter(Boolean)){
   assert.equal(sheet.width,sheet.height*32);
   for(let i=0;i<32;i++){
    const time=(i+.5)/24;
    assert.equal(coreSpriteFrame(sheet,time,false),i);
    assert.equal(coreSpriteFrame(sheet,time,true),0);
   }
   assert.equal(coreSpriteFrame(sheet,32/24,false),0);
  }
 }
});

test('Eventide uses the eighth equipment shard on the stand and in flight, with a shard fallback',t=>{
 setup(t);
 const effect=makeEventideShards(document);
 const signatures=new Map([['nova',effect]]);
 const weapon=voidWeapons.find(w=>w.id==='eventide-array');
 const small=document.createElement('canvas');
 const equipment={naturalWidth:1280,ownerDocument:{createElement:()=>small}};
 const calls=[],g={drawImage(...args){calls.push(args);}};
 const items=createIconSet({equipment,signatures});
 assert.match(items.itemIcon(weapon),/pixel-equipment.*background-position:100% 0%/);
 assert.doesNotMatch(items.itemIcon(weapon),/data:image/);
 items.drawIcon(g,weapon.id,0,0,80);
 items.drawIcon(g,weapon.id,0,0,24);
 assert.deepEqual(calls,[[equipment,1120,0,160,160,-40,-40,80,80],[small,280,0,40,40,-12,-12,24,24]]);
 assert.deepEqual([effect.pieces.width,effect.pieces.height],[640,80]);
 const fallback=createIconSet({signatures});
 assert.match(fallback.itemIcon(weapon),/pixel-eventide.*data:image/);
 fallback.drawIcon(g,weapon.id,0,0,24);
 assert.deepEqual(calls.at(-1),[effect.icon,0,0,80,80,-12,-12,24,24]);
});

for(const [id,index] of [['vengeance',coreSlots.indexOf('vengeance')],['corvus',8]]){
test('all five '+id+' forms share their 32-frame loops between combat and portraits',t=>{
 const {draws}=setup(t);
 const cache=new Map();
 const base=buildCore(null,index,false,cache),advanced=buildCore(null,index,true,cache);
 const media={art:new Map([[id,base]]),evolved:new Map([[id,advanced]])};
 const bodies=new Set();
 for(let tier=0;tier<=4;tier++){
  const art=coreArtForTier(media,id,tier);
  const body=combatStrip(art,40),sheet=combatStrip(art,72);
  assert.equal(body.width,48*32);
  assert.equal(sheet.width,128*32);
  assert.equal(draws.bodySources.at(-1),sheet);
  const g=document.createElement('canvas').getContext('2d');
  const poses=[];
  g.drawImage=(img,x)=>poses.push([img,x]);
  for(const reduced of [false,true]){
   paintEvolution({width:128,getContext:()=>g},media,id,tier,.5,reduced);
  }
  assert.deepEqual(poses,[[sheet,12*128],[sheet,0]]);
  assert.ok(cache.size<=3);
  bodies.add(body);
 }
 assert.equal(bodies.size,5);
 for(let tier=0;tier<=4;tier++)assert.ok(bodies.has(coreArtForTier(media,id,tier).body));
});
}

test('Crimson uses one small WebP for all eight ability and evolution icons',async()=>{
 const bytes=await readFile(new URL('../assets/pixel/crimson-icons.webp',import.meta.url));
 assert.equal(bytes.toString('ascii',8,12),'WEBP');
 assert.ok(bytes.length<65536);
 const {abilityIcon,evolutionIcon}=createIconSet({abilities:{naturalWidth:384},art:new Map([
  ['vengeance',{portrait:{ownerDocument:{createElement(){assert.fail('unexpected canvas')}}}}]
 ])});
 const cells=new Set();
 for(const draw of [abilityIcon,evolutionIcon]){
  for(let i=0;i<4;i++){
   const tile=draw('vengeance',i);
   assert.match(tile,/pixel-crimson/);
   assert.doesNotMatch(tile,/data:image/);
   cells.add(tile.match(/background-position:([\d.]+)%/)[1]);
  }
 }
 assert.equal(cells.size,8);
});

test('Crimson paints its eight Codex icons once and keeps Blood Dividend without optional atlases',async t=>{
 const {mocks,draws}=setup(t);
 t.mock.method(console,'warn',()=>{});
 mocks.image=async src=>{
  if(['abilities','equipment','signatures','effects'].includes(src))throw Error('offline');
 };
 const bank=await preloadCoreMedia(urls);
 let tiles=0;
 bank.art.get('vengeance').portrait.ownerDocument={createElement(){
  const tile=document.createElement('canvas');
  tile.toDataURL=()=>'data:image/png;base64,crimson'+(++tiles);
  return tile;
 }};
 const {icon,drawIcon,abilityIcon,evolutionIcon}=createIconSet(bank);
 const symbols=new Set();
 for(let i=0;i<4;i++){
  for(const paint of [abilityIcon,evolutionIcon]){
   const tile=paint('vengeance',i);
   assert.match(tile,/base64,crimson/);
   symbols.add(tile);
   assert.equal(paint('vengeance',i),tile);
  }
 }
 assert.equal(symbols.size,8);
 assert.equal(tiles,8);
 assert.equal(draws.bodySources.length,0);
 const effect=bank.signatures.get('vengeance');
 assert.match(icon('blood-dividend'),/pixel-dividend/);
 const images=[];
 drawIcon({drawImage:img=>images.push(img)},'blood-dividend',0,0,24);
 assert.deepEqual(images,[effect.icon]);
 assert.equal(effect.pieces.width,80*8);
 assert.equal(bank.effects.get('vengeance').hit.width,80*12);
 assert.notEqual(effect.shot,bank.effects.get('vengeance').shot);
});

test('a partial preload and a new evolution paint only the missing combat pose',t=>{
 setup(t);
 const previews=new Map();
 const art=buildCore(null,8,false,previews).forTier(1);
 const frames=art.warmup();
 const sheet=frames.next().value;
 const strip=previews.values().next().value;
 assert.deepEqual([...strip.filled],[0]);
 assert.equal(combatStrip(art,40,{time:.5,reduced:false}),sheet);
 assert.deepEqual([...strip.filled],[0,12]);
 assert.equal(combatStrip(art,80,{time:.5,reduced:true}),sheet);
 assert.deepEqual([...strip.filled],[0,12]);
 const body=[...frames].at(-1);
 assert.equal(strip.filled.size,32);
 assert.equal(combatStrip(art,40,{time:.5,reduced:false}),body);
 assert.equal(combatStrip(art,80,{time:.5,reduced:false}),sheet);
 assert.equal(previews.size,1);
});
