import test from 'node:test';
import assert from 'node:assert/strict';
import {impactAngle,pushOnHit,stepImpact} from '../src/systems/impact.js';
import {advanceTitan,campaignTitan,titans} from '../src/systems/titans.js';
import {worlds} from '../src/data/worlds.js';
import {buildFleetArt,flashHull,titanFrames} from '../src/systems/enemyArt.js';

function ship(options={}){
 return {hp:90,maxHp:100,x:0,y:0,role:'chaser',...options};
}

test('hit impulses use projectile direction, frame-independent travel and mass resistance',()=>{
 const direction=impactAngle({x:25,y:0},{x:0,y:0},{vx:-21,vy:0});
 assert.equal(direction,Math.PI);
 function travel(hz,opts={},crit=false){
  const target=ship(opts);
  pushOnHit(target,direction,crit,20);
  for(let i=0;i<hz;i++)stepImpact(target,1/hz);
  assert.ok(!target.impact);
  return -target.x;
 }
 const distance=travel(60);
 assert.ok(distance>7&&distance<11);
 for(const rate of [20,30,60,120,144])assert.ok(Math.abs(distance-travel(rate))<1e-8);
 assert.ok(travel(60,{role:'tank'})<distance*.5);
 assert.ok(travel(60,{isElite:true})<distance);
 assert.ok(travel(60,{},true)>distance);
 for(const opts of [{isBoss:true},{isMiniBoss:true},{role:'boss'},{telegraph:.4},{chargeWindup:.5},{frozen:1},{hp:0}]){
  assert.equal(Math.abs(travel(60,opts)),0);
 }
});

test('a burst cannot stack pushes and the first frame of a telegraph stops displacement',()=>{
 const enemy=ship();
 pushOnHit(enemy,0,false,10);
 stepImpact(enemy,.03);
 pushOnHit(enemy,Math.PI,true,60);
 const x=enemy.x;
 enemy.chargeTime=1;
 stepImpact(enemy,.03);
 enemy.chargeTime=0;
 stepImpact(enemy,.2);
 assert.equal(enemy.x,x);
});

test('the heavy bosses keep their campaign slots, telegraph the real muzzles and survive a checkpoint',()=>{
 assert.equal(campaignTitan(0,5),null);
 assert.equal(campaignTitan(0,20),null);
 for(let world=0;world<4;world++){
  const a=campaignTitan(world,10),b=campaignTitan(world,15);
  assert.ok(a.titan&&b.titan&&a!==b);
 }
 for(const type of titans){
  for(const rage of [false,true]){
   const e=ship({...type,hp:rage?20:90,cd:0});
   const shots=[];
   advanceTitan(e,.01,200,130,null,shots,18);
   advanceTitan(e,.8,-120,0,null,shots,18);
   assert.equal(shots.length,0);
   const saved=JSON.parse(JSON.stringify(e));
   const {angles,mounts,bursts}=saved.salvo;
   assert.ok(angles.length>=(type.pattern==='wyrm'?3:6));
   for(let i=0;i<55;i++)advanceTitan(saved,1/60,-200,100,null,shots,18);
   assert.equal(shots.length,angles.length*bursts);
   assert.equal(saved.salvo,null);
   for(const [i,shot] of shots.entries()){
    const j=i%angles.length;
    assert.equal(shot.x,mounts[j].x);
    assert.equal(shot.y,mounts[j].y);
    assert.ok(Math.abs(Math.cos(angles[j])*shot.vy-Math.sin(angles[j])*shot.vx)<1e-6);
   }
  }
 }
});

test('each world enemy has its own animated strip and repeated hull flashes reuse the same mask',t=>{
 let allocations=0,draws=0;
 const g={save(){},translate(){},beginPath(){},rect(){},clip(){},scale(){},restore(){},
  fillRect(...args){assert.ok(args.every(Number.isFinite));draws++;},drawImage(){}};
 const previous=globalThis.document;
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document;});
 globalThis.document={createElement:()=>{allocations++;return {getContext:()=>g};}};
 const fleet=buildFleetArt(worlds);
 assert.equal(fleet.ships.size,28);
 assert.equal(new Set(fleet.ships.values()).size,28);
 for(const strip of fleet.ships.values())assert.equal(strip.width,strip.height*8);
 for(const type of titans){
  const strip=fleet[type.pattern];
  assert.equal(strip.width,titanFrames*strip.height);
  const before=allocations;
  for(let i=0;i<12;i++)flashHull(g,strip,i,10,20,120,.4);
  assert.equal(allocations,before+1);
 }
 assert.ok(draws>1000);
});
