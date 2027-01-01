import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {runtimeFile} from './runtimeSource.js';
import {companions} from '../src/data/companions.js';
import {buildNatureSummons,drawNatureSummons} from '../src/render/cores/natureSummons.js';
import {drawCompanionAura,drawCompanionEffects} from '../src/render/entities/companionSprites.js';
import {buildPrismCrystal} from '../src/render/cores/prism/prismCrystal.js';

function surface(){
 const calls=[];
 const g=new Proxy({globalAlpha:1},{
  get(obj,key){return obj[key]??((...args)=>calls.push([key,...args]));}
 });
 const visuals={time:0,reduced:false,glow(_g,...args){calls.push(['glow',...args]);}};
 return {g,visuals,calls};
}

function capturePixels(t){
 const old=Object.getOwnPropertyDescriptor(globalThis,'document');
 t.after(()=>{
  if(old)Object.defineProperty(globalThis,'document',old);
  else delete globalThis.document;
 });
 const frames=[];
 const g={
  save(){},restore(){},
  translate(x,y){frames.push({x,y,pixels:new Map()});},
  fillRect(x,y,w,h){
   assert.match(this.fillStyle,/^#[0-9a-f]{6}$/i);
   assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<24&&y>=0&&y<24);
   assert.ok(x+w<=24&&y+h<=24);
   for(let row=y;row<y+h;row++){
    for(let col=x;col<x+w;col++)frames.at(-1).pixels.set(24*row+col,this.fillStyle);
   }
  }
 };
 globalThis.document={createElement:()=>({getContext:()=>g})};
 return {frames,g};
}

test('Prism has a single centered, narrow cut with an unbroken band of color',t=>{
 const {frames,g}=capturePixels(t);
 g.translate(0,0);
 const crystal=buildPrismCrystal();
 assert.equal(crystal.width,24);
 const pixels=frames[0].pixels;
 let widest=0;
 for(let y=0;y<23;y++){
  const xs=[...pixels.keys()].filter(i=>Math.floor(i/24)===y).map(i=>i%24);
  const left=Math.min(...xs),right=Math.max(...xs);
  assert.equal(left+right,23);
  assert.equal(right-left+1,xs.length);
  widest=Math.max(widest,xs.length);
 }
 assert.equal(widest,10);
 assert.ok(new Set(pixels.values()).size>=12);
});

test('Nature bakes two distinct roles into separate strips with centered, moving leaves',t=>{
 const {frames}=capturePixels(t);
 const sheet=buildNatureSummons();
 assert.deepEqual([sheet.width,sheet.height],[96,48]);
 assert.equal(frames.length,8);
 for(const [i,{x,y,pixels}] of frames.entries()){
  assert.equal(x,(i%4)*24);
  assert.equal(y,i<4?0:24);
  assert.equal(pixels.get(11*24+11),'#fffef1');
  assert.equal([...pixels.values()].includes('#ffb142'),i>=4);
 }
 for(const first of [0,4]){
  assert.notDeepEqual(frames[first+1].pixels,frames[first+3].pixels);
 }
});

test('Nature draws only live summons, follows role promotion and preserves state under buffs',()=>{
 const {g,visuals,calls}=surface();
 const sheet={},player={x:30,y:25,natureUltBuffTimer:2};
 const drones=[
  {type:'support',x:12,y:12,hp:42,maxHp:42,empowerTimer:1},
  {type:'dps',x:45,y:40,hp:17,maxHp:34},
  {type:'dps',x:9,y:51,hp:0,maxHp:34}
 ];
 const before=structuredClone(drones);
 function draw(t){
  calls.length=0;visuals.time=t;
  drawNatureSummons(g,sheet,drones,player,visuals);
  assert.equal(calls.filter(c=>c[0]==='save').length,calls.filter(c=>c[0]==='restore').length);
  return calls.filter(c=>c[0]==='drawImage').map(c=>c.slice(2,4));
 }
 assert.deepEqual(draw(0),[[0,0],[0,24]]);
 assert.deepEqual(draw(.2),[[24,0],[24,24]]);
 assert.deepEqual(drones,before);
 drones[1].type='support';
 visuals.reduced=true;
 assert.deepEqual(draw(2),[[0,0],[0,0]]);
 const still=calls.slice();
 draw(4);
 assert.deepEqual(calls,still);
});

test('companion orbits keep their artwork and effects without drawing nameplates',()=>{
 for(const companion of companions){
  const {g,visuals,calls}=surface();
  const layers=[];
  const game={
   state:'playing',core:{id:'ember'},player:{x:0,y:0},saveData:{companionSystemUnlocked:true,equippedCompanionId:companion.id},
   drill:null,getCompanion:id=>companions.find(c=>c.id===id),performance:{now:()=>500},
   reducedMotion:{matches:false},combatVisuals:visuals,coreMedia:{equipment:true},
   companionCombatState:{},companionSprites:{},skillFx:[],enemies:[],blackHole:null,
   drawCompanionAura:()=>layers.push('aura'),drawIcon:(_,id)=>layers.push(id),
   drawCompanionEffects:()=>layers.push('effects')
  };
  runInNewContext(runtimeFile('combat/companions'),game);
  game.drawCompanionCombat(g);
  assert.deepEqual(layers,['aura',companion.id,'effects']);
  assert.ok(!calls.some(([op])=>op==='fillText'||op==='strokeText'));
  assert.equal(calls.filter(c=>c[0]==='save').length,calls.filter(c=>c[0]==='restore').length);
 }
});

test('each companion uses its own cached halo, reacts to live casts and respects reduced motion',()=>{
 const types={solace:'SolaceHeal',ruin:'RuinVolley',bastion:'BastionWave',echo:'EchoPulse',siren:'SirenSignal'};
 const silhouettes=new Set();
 for(const [id,type] of Object.entries(types)){
  const {g,visuals,calls}=surface();
  function draw(time,life){
   visuals.time=time;
   calls.length=0;
   drawCompanionAura(g,visuals,id,20,15,{}, {},[{type:'companion'+type,life,max:1}]);
   const halo=calls.find(c=>c[0]==='glow');
   assert.equal(halo[1],id);
   assert.equal(calls.filter(c=>c[0]==='save').length,calls.filter(c=>c[0]==='restore').length);
   return halo.at(-1);
  }
  const idle=draw(.5,0);
  silhouettes.add(calls.map(c=>c[0]).join(','));
  assert.ok(draw(.5,1)>idle);
  visuals.reduced=true;
  draw(.5,1);
  const still=calls.slice();
  draw(2,0);
  assert.deepEqual(calls,still);
 }
 assert.equal(silhouettes.size,5);
});

test('Echo uses the same pink on the aura arcs and both sonic attacks',()=>{
 const {g,visuals}=surface();
 const colors=[];
 Object.defineProperty(g,'fillStyle',{set:color=>colors.push(color)});
 drawCompanionAura(g,visuals,'echo',0,0,{},{},[]);
 assert.equal(g.strokeStyle,'#ff9ed8');
 const art={tiles:{wave:0},sheet:{}};
 for(const type of ['companionEchoPulse','companionEchoBurst']){
  colors.length=0;
  const fx={type,x:0,y:0,radius:100,life:.6,max:1};
  drawCompanionEffects(g,art,'echo',{},{projectiles:[]},[fx],[],null,1000,false);
  assert.deepEqual(new Set(colors),new Set(['#ff9ed8','#fff0f9']));
 }
});
