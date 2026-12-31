import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {runtimeFile} from './runtimeSource.js';
import {isCodexState} from '../src/systems/framePolicy.js';

function screens(){
 const calls=[];
 const record=name=>()=>calls.push(name);
 const context={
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

test('only core preview pages keep portrait art until the user leaves',()=>{
 const {context,open}=screens();
 let host={};
 context.$=key=>key==='guidePortrait'?host:null;
 open('codex');
 host={};
 assert.deepEqual(open('codex'),[]);
 host=null;
 assert.ok(open('codex').includes('art'));
 assert.deepEqual(open('codex'),[]);
 host={};
 open('training-menu');
 assert.ok(open('worldloading').includes('art'));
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
