import test from 'node:test';
import assert from 'node:assert/strict';
import {drawCorvusCast,drawCorvusEffect} from '../src/render/cores/corvusFx.js';
import {drawCorvusFrame,drawCorvusCrest,drawCorvusPose} from '../src/render/cores/corvusArt.js';
import {syncCoreRelics,normalizeRelicLabel} from '../src/data/perks.js';
import {evolutionStep} from '../src/data/ascension.js';

test('Corvus keeps the old checkpoint path and perk ranks under the serpent labels',()=>{
 const player={path:'Raven Matriarch'};
 const build=['CORVUS: PINION','Market: CORVUS: CARRION CALL 1','CORVUS: AFTERFLIGHT'];
 syncCoreRelics(player,build);
 assert.deepEqual(build.map(normalizeRelicLabel),['CORVUS: FANG','CORVUS: BLOOD COIL','CORVUS: SHED SKIN']);
 assert.deepEqual([player.pinion,player.carrionCall,player.afterflight],[1,1,1]);
 assert.match(evolutionStep('corvus',15,player.path)[1],/^Brood Matriarch · Keep 2 vipers/);
});

// Record drawing commands without requiring a browser or native canvas in CI.
function paint(draw){
 const path=[],stack=[];
 const g=new Proxy({globalAlpha:1,
  save(){stack.push(this.globalAlpha);},
  restore(){assert.ok(stack.length);this.globalAlpha=stack.pop();},
  createLinearGradient(){return {addColorStop(){}};},
  createRadialGradient(){return {addColorStop(){}};}
 },{get:(o,k)=>o[k]??((...args)=>{
  for(const arg of args)if(typeof arg==='number')assert.ok(Number.isFinite(arg),k);
  if(k==='arc')assert.ok(args[2]>=0);
  path.push([k,...args.map(n=>typeof n==='number'?(Math.round(n*1000)/1000||0):n)]);
 })});
 draw(g);
 assert.equal(stack.length,0);
 assert.equal(g.globalAlpha,1);
 assert.ok(path.length);
 return path;
}

test('all five forms are distinct and the animated pose loops cleanly',()=>{
 const pose=(tier,t)=>paint(g=>{
  if(tier)drawCorvusCrest(g,tier,t/(Math.PI*1.5));
  drawCorvusFrame(g,t,tier>=3,tier);
 });
 const forms=new Set();
 for(let tier=0;tier<=4;tier++){
  const start=pose(tier,0);
  assert.deepEqual(start,pose(tier,2*Math.PI));
  assert.notDeepEqual(start,pose(tier,Math.PI/2));
  forms.add(JSON.stringify(start));
 }
 assert.equal(forms.size,5);
});

test('a full brood, counter and Nevermore stay still on the reduced-motion clock',()=>{
 const player=Object.freeze({path:'Raven Matriarch',crows:7,skillActive:1,veilWindow:.3,
  siphonTime:4,orbitTime:1,sovereign:5,orbitPhase:0,sideCannons:1});
 const pose=(time,reduced)=>paint(g=>drawCorvusCast(g,null,player,{time,reduced,glow(){}},null,1,1,1));
 assert.deepEqual(pose(0,true),pose(1,true));
 assert.notDeepEqual(pose(0,false),pose(1,false));
});

test('Nevermore leaves only a small crescent above the unaccompanied pilot',()=>{
 for(const reduced of [true,false]){
  const path=paint(g=>drawCorvusCast(g,null,{sovereign:5},{reduced,time:1},null,1,1,1));
  const offsets=path.filter(([op])=>op==='translate');
  assert.equal(offsets.length,1);
  const [,x,y]=offsets[0];
  assert.ok(x===0&&y<-48&&y>-80);
  assert.ok(path.some(([op])=>op==='bezierCurveTo'));
  assert.ok(!path.some(([op])=>op==='drawImage'||op==='scale'));
  for(const [op,...coords] of path){
   if(op!=='translate')assert.ok(coords.every(n=>Math.abs(n)<=24),op);
  }
 }
});

test('new effects accept checkpoint coordinates, including a defeated or coincident target',()=>{
 for(const reduced of [true,false])for(const life of [1,.65,.02]){
  for(const tx of [0,88])paint(g=>drawCorvusEffect(g,
   {type:'crowDive',life,max:1,x:0,y:0,tx,ty:0,wave:1},reduced));
  paint(g=>drawCorvusEffect(g,{type:'reapingArc',kind:'primary',radius:200,angle:0,
   half:Math.PI,sign:-1,third:true,life,max:1,x:0,y:0},reduced));
  paint(g=>drawCorvusPose(g,{counterFlash:.36*life},3,22,.5));
 }
});
