import test from 'node:test';
import assert from 'node:assert/strict';
import {impactAngle,pushOnHit,stepImpact,shotContact,incomingShot} from '../src/systems/impact.js';
import {drawTitanShot,drawTitanCharge,drawTitanPlate} from '../src/render/entities/titanArt.js';
import {advanceTitan,campaignTitan,titans} from '../src/modes/titans.js';
import {worlds} from '../src/data/worlds.js';
import {specialists} from '../src/modes/patrols.js';
import {paintFieldUnit,buildFleetArt,flashHull,paleHull,titanFrames} from '../src/render/entities/enemyArt.js';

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
 for(let world=0;world<worlds.length;world++){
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
 let allocations=0,draws=0,latest;
 const g={save(){},translate(){},beginPath(){},rect(){},clip(){},scale(){},restore(){},
  fillRect(...args){assert.ok(args.every(Number.isFinite));draws++;},drawImage(){}};
 const previous=globalThis.document;
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document;});
 globalThis.document={createElement:()=>{allocations++;return latest={getContext:()=>g};}};
 const pending=[];
 const fleet=buildFleetArt(worlds,work=>pending.push(work));
 // Loading a sector alone does not start any large boss animation.
 assert.equal(pending.length,0);
 assert.equal(allocations,0,'flight setup does not bake unused sectors');
 const first=worlds[0].enemies[0].type;
 assert.equal(fleet.ships.get('Training Drone'),undefined);
 const hull=fleet.ships.get(first);
 assert.equal(hull,fleet.ships.get(first));
 assert.equal(allocations,1,'one reusable strip for the first encounter');
 const large=titans;
 for(const type of large)assert.equal(fleet[type.pattern].width,fleet[type.pattern].height);
 while(pending.length){
  assert.equal(pending.length,1);
  pending.shift()();
  for(const type of large){
   const strip=fleet[type.pattern];
   assert.ok([1,titanFrames].includes(strip.width/strip.height));
  }
 }
 assert.equal(fleet.ships.size,40);
 assert.equal(new Set(fleet.ships.values()).size,40);
 for(const strip of fleet.ships.values())assert.equal(strip.width,strip.height*8);
 for(const type of titans){
  const strip=fleet[type.pattern];
  assert.equal(strip.width,titanFrames*strip.height);
  const before=allocations;
  for(let i=0;i<12;i++)flashHull(g,strip,i,10,20,120,.4);
  assert.equal(allocations,before+1);
  assert.equal(latest.width,strip.height,'only one frame is retained for hit flashes');
 }
 assert.ok(draws>1000);
});

test('all six titans are reachable and the four larger bodies have unique rage volleys',()=>{
 const roster=new Set();
 for(let world=0;world<worlds.length;world++)for(const room of [10,15])roster.add(campaignTitan(world,room).pattern);
 assert.deepEqual(roster,new Set(titans.map(t=>t.pattern)));
 const patterns={serpent:[6,8,2],seraph:[6,10,1],monarch:[7,11,1],oracle:[12,15,1]};
 for(const type of titans.filter(t=>t.span)){
  const [normal,rage,bursts]=patterns[type.pattern];
  assert.ok(type.span>=240&&type.r<50);
  for(const hp of [100,50]){
   const e=ship({...type,cd:0,hp,x:230,y:180}),shots=[];
   advanceTitan(e,.01,420,250,null,shots,10);
   const {angles,mounts,warning}=e.salvo;
   assert.equal(angles.length,hp===100?normal:rage);
   assert.equal(e.salvo.bursts,bursts);
   assert.ok(warning>=1);
   if(type.pattern==='monarch')assert.equal(new Set(angles).size,1);
   if(type.pattern==='seraph')for(const [i,m] of mounts.slice(0,6).entries()){
    assert.equal(angles[i],Math.atan2(70-m.y,190-m.x));
   }
   const ink=[],lights=[];
   const g=new Proxy({},{get:(obj,k)=>obj[k]??((...args)=>ink.push([k,...args]))});
   const v={glow:(g,id,...args)=>{assert.ok(id);lights.push(args);}};
   drawTitanPlate(g,e,300);
   drawTitanCharge(g,e,v);
   assert.ok(lights.length>=1);
   advanceTitan(e,warning+.01,0,0,null,shots,10);
   for(const shot of shots)drawTitanShot(g,shot,v);
   assert.equal(lights.length,shots.length+new Set(mounts.map(m=>m.x+','+m.y)).size);
   assert.ok(ink.flat().every(value=>typeof value!=='number'||Number.isFinite(value)));
   assert.equal(ink.filter(([op])=>op==='save').length,ink.filter(([op])=>op==='restore').length);
  }
 }
});

test('fast hostile shots hit the first body on their path and threats only light up on approach',()=>{
 const shot={x:0,y:90,vx:500,vy:0,r:3};
 const player={x:100,y:90,r:8},convoy={x:131,y:90,r:22},drone={x:45,y:90,hp:2};
 assert.equal(shotContact(shot,.3,player,[drone],convoy),drone);
 drone.hp=0;
 assert.equal(shotContact(shot,.3,player,[drone],convoy),player);
 const hole={x:50,y:90,r:20};
 assert.equal(shotContact(shot,.3,player,[],convoy,hole),hole);
 const muzzle={...shot,x:hole.x+hole.r};
 assert.equal(shotContact(muzzle,1/240,player,[],null,hole),null);
 assert.equal(shotContact(muzzle,.1,player,[],null,hole),player);
 assert.equal(shotContact({...muzzle,vx:-500},1/240,player,[],null,hole),hole);
 assert.equal(shotContact(shot,.12,player),null);
 assert.ok(incomingShot(shot,player));
 assert.equal(incomingShot({...shot,vy:160},player),false);
 assert.equal(incomingShot({...shot,x:103},player),false);
 assert.equal(incomingShot({...shot,vx:0},player),false);
 assert.equal(shotContact({...shot,y:102},.3,player),null);
});


test('the Codex and flight draw the same animated patrols inside the 32 pixel tile',t=>{
 // Record the integer spans in local coordinates before browser clipping.
 // No canvas dependency is required for the eight poses of every hull.
 function surface(){
  const poses=[],stack=[];
  let x=0,y=0,sx=1,sy=1,frame=0,origin=0;
  const g={
   save(){stack.push([x,y,sx,sy]);},
   restore(){[x,y,sx,sy]=stack.pop();},
   translate(dx,dy){x+=sx*dx;y+=sy*dy;},
   scale(a,b){sx*=a;sy*=b;},
   beginPath(){},clip(){},clearRect(){},
   rect(){origin=x;frame=origin/32;},
   fillRect(dx,dy,w,h){
    if(!w||!h)return;
    const left=x+sx*dx+(sx<0?-w:0)-origin,top=y+sy*dy+(sy<0?-h:0);
    assert.ok(left>=0&&top>=0&&left+w<=32&&top+h<=32);
    (poses[frame]??=[]).push([this.fillStyle,left,top,w,h]);
   }
  };
  return {poses,getContext:()=>g};
 }
 const previous=globalThis.document;
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document;});
 globalThis.document={createElement:surface};
 const fleet=buildFleetArt(worlds);
 const roster=worlds.flatMap(w=>w.enemies.map(e=>({...e,local:true,sector:w.id}))).concat(specialists);
 const stills=new Set();
 for(const enemy of roster){
  const {poses}=fleet.ships.get(enemy.type);
  assert.equal(poses.length,8);
  assert.ok(new Set(poses.map(p=>JSON.stringify(p))).size>=4,enemy.type);
  stills.add(JSON.stringify(poses[0]));
  for(let i=0;i<8;i++){
   const card=surface();
   paintFieldUnit(card,enemy,i,{});
   assert.deepEqual(card.poses[0],poses[i],enemy.type);
  }
 }
 assert.equal(stills.size,roster.length);
});

test('departed titans free pending, completed, tinted and flash sheets without evicting live bosses',t=>{
 const previous=globalThis.document;
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document;});
 const pending=[],canvases=[];
 const g={save(){},translate(){},beginPath(){},rect(){},clip(){},scale(){},restore(){},
  fillRect(){},drawImage(){},getImageData:()=>({data:[]}),putImageData(){}};
 globalThis.document={createElement(){
  const image={getContext:()=>g};
  canvases.push(image);
  return image;
 }};
 const fleet=buildFleetArt([],fn=>pending.push(fn));
 const first=fleet.wyrm,partial=canvases.at(-1),second=fleet.crab;
 pending.shift()();
 fleet.retainBosses([{pattern:'crab',x:-1000}]);
 assert.equal(first.width,0);
 assert.equal(partial.width,0);
 assert.equal(fleet.crab,second);
 while(pending.length)pending.shift()();
 const full=fleet.crab;
 assert.equal(second.width,0);
 assert.equal(full.width,titanFrames*full.height);
 const pale=paleHull(full);
 flashHull(g,pale,1,0,0,20,1);
 const mask=canvases.at(-1);
 const returned=fleet.wyrm;
 fleet.retainBosses([{pattern:'wyrm'},{pattern:'crab'}]);
 assert.equal(fleet.crab,full);
 assert.equal(fleet.wyrm,returned);
 fleet.retainBosses([]);
 assert.ok([full,pale,mask,returned].every(image=>image.width===0));
 assert.equal(pending.length,1);
 // The next encounter can start before the old idle callback runs.
 const fresh=fleet.crab;
 assert.notEqual(fresh,full);
 assert.equal(pending.length,1);
 fleet.retainBosses([]);
 pending.shift()();
 assert.equal(pending.length,0);
 assert.ok(canvases.every(image=>image.width===0));
});
