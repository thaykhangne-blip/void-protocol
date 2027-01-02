import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {runtimeFile} from './runtimeSource.js';
import {isCodexState} from '../src/systems/framePolicy.js';

function screens(overrides={}){
 const calls=[];
 const record=name=>()=>calls.push(name);
 const context={
  document:new EventTarget(),reducedMotion:new EventTarget(),titleRings:null,weather:null,...overrides,
  $:()=>null,isCodexState,scenery:{release:record('sky')},coreMedia:{releaseArt:record('art')},
  combatVisuals:{reset:record('combat'),glows:{clear:record('lights')}},
  signatures:{reset:record('signatures')},releaseSun:record('sun'),
  enemyBodySpriteCache:new Map(),wellSprites:new Map(),renderSpriteCache:new Map()
 };
 runInNewContext(runtimeFile('render/screens')+`
  this.trackFleet=cancel=>{fleetArt={}; cancelFleetWork=cancel;};
  this.fleet=()=>fleetArt;
 `,context);
 function open(state,settingsReturn){
  calls.length=0;
  Object.assign(context,{state,settingsReturn});
  context.syncScreenGraphics();
  return calls;
 }
 return {context,open};
}

test('a Codex visit keeps one screen across all sections and releases on exit',()=>{
 const {context,open}=screens();
 let host={};
 context.$=key=>key==='guidePortrait'?host:null;
 open('codex');
 host={};
 assert.deepEqual(open('codex'),[]);
 host=null;
 for(const tab of ['codex','voidweapon-codex','companion-codex','storyarchive','codex']){
  assert.deepEqual(open(tab),[]);
 }
 assert.ok(open('start').includes('art'));
 host={};
 open('training-menu');
 assert.ok(open('worldloading').includes('art'));
});

test('guide swaps only the active decoded portrait and releases it on hide, motion change or exit',async()=>{
 const {context,open}=screens(),images=[],jobs=new Map();
 const host={dataset:{core:'corvus',tier:'0'},isConnected:true,replaceChildren(image){this.child=image;}};
 Object.assign(context,{
  $:()=>host,
  setTimeout(fn){jobs.set(fn,fn);return fn;},clearTimeout(fn){jobs.delete(fn);},
  Image:class{
   constructor(){this.naturalWidth=this.naturalHeight=128;images.push(this);}
   remove(){if(host.child===this)host.child=null;}
   removeAttribute(key){delete this[key];}
  }
 });
 const load=()=>{
  assert.equal(jobs.size,1);
  const fn=jobs.keys().next().value;
  jobs.delete(fn);fn();
  return images.at(-1);
 };
 for(let i=0;i<5;i++){
  open('codex');
  host.dataset.tier='2';
  context.refreshGuidePortrait();
  const first=load();
  assert.equal(first.src,'assets/codex/portraits/corvus-2.webp?v=4');
  let finish;
  first.decode=()=>new Promise(resolve=>finish=resolve);
  const pending=first.onload();
  host.dataset.tier='3';
  context.refreshGuidePortrait();
  finish();await pending;
  assert.ok(!host.child);
  assert.equal(first.src,undefined);
  const next=load();
  assert.equal(next.src,'assets/codex/portraits/corvus-3.webp?v=4');
  await next.onload();
  assert.equal(host.child,next);
  context.document.hidden=true;
  context.document.dispatchEvent(new Event('visibilitychange'));
  assert.ok(!host.child);
  context.document.hidden=false;
  context.document.dispatchEvent(new Event('visibilitychange'));
  const broken=load();
  broken.decode=()=>Promise.reject(new Error('bad image'));
  await broken.onload();
  assert.ok(!host.child);
  context.reducedMotion.matches=true;
  context.reducedMotion.dispatchEvent(new Event('change'));
  assert.equal(jobs.size,0);
  context.reducedMotion.matches=false;
  context.reducedMotion.dispatchEvent(new Event('change'));
  const last=load();
  await last.onload();
  open('start');
  assert.equal(last.src,undefined);
  assert.ok(!host.child);
  assert.equal(jobs.size,0);
 }
});

test('offscreen portraits cancel work and stale intersections cannot start a new loop',()=>{
 let observe,scheduled=0;
 const {context,open}=screens({
  IntersectionObserver:class{
   constructor(fn){observe=(target,isIntersecting)=>fn([{target,isIntersecting}]);}
   disconnect(){}
   observe(){}
  },
  setTimeout(){scheduled++;return 1;},clearTimeout(){scheduled--;}
 });
 const first={dataset:{core:'ember',tier:'0'}};
 let host=first;
 context.$=()=>host;
 open('codex');
 assert.equal(scheduled,0);
 observe(first,true);
 assert.equal(scheduled,1);
 observe(first,false);
 assert.equal(scheduled,0);
 host={dataset:{core:'nova',tier:'0'}};
 open('codex');
 observe(first,true);
 assert.equal(scheduled,0);
 observe(host,true);
 assert.equal(scheduled,1);
 open('start');
 observe(host,true);
 assert.equal(scheduled,0);
});

test('overlays preserve the arena, exiting cancels its drawing work exactly once',()=>{
 const {context,open}=screens();
 open('playing');
 let cancellations=0;
 context.trackFleet(()=>cancellations++);
 const fleet=context.fleet();
 const caches=[context.wellSprites,context.enemyBodySpriteCache,context.renderSpriteCache];
 for(const cache of caches)cache.set('test',{});
 for(const overlay of ['paused','settings','paused','playing','levelup','evolution','station']){
  assert.deepEqual(open(overlay,'paused'),[]);
  assert.equal(context.fleet(),fleet);
  assert.ok(caches.every(cache=>cache.size===1));
 }
 assert.equal(cancellations,0);
 assert.ok(open('worldselect').includes('combat'));
 assert.equal(cancellations,1);
 assert.equal(context.fleet(),null);
 assert.ok(caches.every(cache=>!cache.size));
 assert.deepEqual(open('worldselect'),[]);
 open('start');
 assert.equal(cancellations,1);
});

test('a sector hands off to its destination, then inventory and menu transitions release the art',()=>{
 const {open}=screens();
 open('worldselect');
 assert.ok(open('worldloading').includes('sky'));
 assert.ok(!open('coreselect').includes('sky'));
 for(const screen of ['weapon-inventory','coreselect','companion-inventory','coreselect','worldloading']){
  assert.ok(open(screen).includes('art'),screen);
 }
 assert.ok(!open('cutscene').includes('art'));
 assert.deepEqual(open('playing'),[]);
 assert.ok(open('start').includes('sky'));
 assert.ok(open('settings','start').includes('art'));
 assert.ok(open('start').includes('art'));
 assert.ok(open('codex').includes('art'));
});

function sectorLoader(){
 const events=[],timers=new Map(),pending=[];
 const panel={},status={};
 let now=0;
 const context={
  state:'start',loadingSector:null,syncScreenGraphics(){},$:id=>id==='modal'?panel:status,
  reducedMotion:{matches:false},currentWorld:0,saveData:{equippedVoidWeapons:{ember:'oath'}},
  scenery:{preload:async()=>{}},performance:{now:()=>now},
  setTimeout:(fn,ms)=>{timers.set(ms,fn);return ms;},clearTimeout:ms=>timers.delete(ms),
  window:{scheduler:{yield:()=>new Promise(resume=>pending.push(resume))}},
  coreArtForTier(media,id,tier){
   return {
    *warmup(){for(let i=0;i<2;i++){events.push([id,tier,i]);now+=7;yield;}},
    pose(time,reduced){events.push([id,tier,time,reduced]);}
   };
  },
  coreMedia:{
   effects:{get:id=>events.push(['effect',id])},
   signatures:{get:id=>events.push(['signature',id])}
  }
 };
 runInNewContext(runtimeFile('render/assets')+'\n'+runtimeFile('ui/worldSelect'),context);
 const launch=(id,tier)=>context.loadSectorGraphics(0,'sector',()=>events.push(['enter',id]),id,tier);
 const resume=async()=>{pending.shift()();await new Promise(resolve=>setImmediate(resolve));};
 return {launch,resume,events,timers,panel,context};
}

test('loading spreads only the selected form and equipped effects across tasks',async()=>{
 const {launch,resume,events,timers,panel}=sectorLoader();
 launch('ember',4);
 assert.deepEqual(events,[['ember',4,0]]);
 assert.ok(panel.inert);
 await resume();
 assert.deepEqual(events.at(-1),['ember',4,1]);
 await resume();
 assert.deepEqual(events.slice(2),[['effect','ember'],['signature','ember'],['enter','ember']]);
 assert.equal(timers.size,0);
 assert.equal(panel.inert,false);
});

test('replacement and deadline both stop queued poses without re-entering a sector',async()=>{
 const {launch,resume,events,timers,panel}=sectorLoader();
 launch('ember',3);
 launch('corvus',2);
 await resume();
 assert.equal(panel.inert,true);
 timers.get(650)();
 await resume();
 assert.deepEqual(events,[['ember',3,0],['corvus',2,0],['enter','corvus']]);
 assert.equal(panel.inert,false);
 assert.equal(timers.size,0);
});

test('reduced motion only prepares the still pose and a map visit skips combat art',async()=>{
 const {launch,events,context}=sectorLoader();
 context.reducedMotion.matches=true;
 launch();
 await new Promise(resolve=>setImmediate(resolve));
 launch('corvus');
 await new Promise(resolve=>setImmediate(resolve));
 assert.deepEqual(events,[['enter',undefined],['corvus',0,0,true],['effect','corvus'],['enter','corvus']]);
});
