import {createOrbitalScenery} from '../src/systems/orbitalScenery.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {approachPoint, fleetSlots, followAxis, hostileLimit, panGroup, restoreFleet, wrapSector} from '../src/systems/sector.js';
import {mapPosition,drawHazard,drawHorizonRings,drawPlanetWeather,drawAtmosphere} from '../src/systems/sectorArt.js';
import {reflowArena} from '../src/systems/framePolicy.js';
import {buildCompanionSprites,drawCompanionEffects} from '../src/systems/companionSprites.js';

test('ships and a separately tracked boss share one cap, including on older saves',()=>{
 const well={hp:1};
 assert.equal(hostileLimit,24);
 assert.equal(fleetSlots(null),24);
 assert.equal(fleetSlots({hp:Infinity,inactive:true}),24);
 assert.equal(fleetSlots({hp:0}),24);
 assert.equal(fleetSlots(well),23);
 const boss={isMiniBoss:true};
 const old=[...Array.from({length:32},(_,id)=>({id})),boss];
 const fleet=restoreFleet(old,well);
 assert.equal(fleet.length,23);
 assert.ok(fleet.includes(boss));
 assert.equal(old.length,33);
 assert.equal(restoreFleet(fleet,well),fleet);
});

test('patrols spawn offscreen including in the direction of travel',()=>{
 for(const [x,y] of [[0,0],[0,1],[0,-1],[1,0],[-1,0],[-1,1]]){
  for(const roll of [0,.26,.51,.76,.99]){
   const p=approachPoint(840,440,{x,y},()=>roll);
   assert.ok(p.x<0||p.x>840||p.y<0||p.y>440);
   if(roll===0&&(x||y))assert.ok((p.x-420)*x+(p.y-220)*y>0);
  }
 }
});

test('camera pans thousands of units without moving the objective in world space',()=>{
 const pilot={x:400,y:200},anchor={x:640,y:220};
 let scroll=0;
 for(const direction of [1,-1]){
  for(let i=0;i<1300;i++){
   pilot.x+=direction*5;
   const dx=followAxis(pilot.x,800,1/60);
   scroll+=dx;
   panGroup([pilot,anchor],dx,0);
   assert.ok(Math.abs(anchor.x+scroll-640)<1e-7);
   assert.ok(Math.abs(pilot.x-400)<100);
  }
  if(direction>0)assert.ok(scroll>6200);
 }
 assert.ok(Math.abs(pilot.x+scroll-400)<1e-7);
 assert.equal(wrapSector(-97,96),95);
});

test('camera shift and rotation preserve telegraphs, crystal paths and chained beams exactly once',()=>{
 const target={x:2,y:3,aimX:10,aimY:4,chargeX:3,chargeY:9};
 const bolt={x:0,y:0,vx:8,vy:2,target};
 const trap={x:20,y:10,originX:15,originY:1,destinationX:23,destinationY:7};
 const arc={pts:[{x:1,y:3},{x:2,y:3}]};
 const beam={x1:2,y1:5,x2:6,y2:9};
 const group=[target,bolt,trap,arc,beam];
 panGroup(group,3,-2);
 assert.deepEqual([bolt.x,bolt.y,bolt.vx,bolt.vy],[-3,2,8,2]);
 assert.deepEqual(arc.pts,[{x:-2,y:5},{x:-1,y:5}]);
 assert.deepEqual(beam,{x1:-1,y1:7,x2:3,y2:11});
 reflowArena(100,200,200,100,[group]);
 assert.deepEqual(target,{x:-2,y:2.5,aimX:14,aimY:3,chargeX:0,chargeY:5.5});
 assert.deepEqual(trap,{x:34,y:6,originX:24,originY:1.5,destinationX:40,destinationY:4.5});
});

test('radar clips distant patrols but pins objectives to the right bearing',()=>{
 assert.deepEqual(mapPosition(100,40,.1,false),{x:10,y:4,edge:false});
 assert.equal(mapPosition(-2000,1000,.1,false),null);
 assert.deepEqual(mapPosition(-2000,1000,.1,true),{x:-53,y:26,edge:true});
});

test('hazards select a sprite for each world and comets face their velocity',()=>{
 const images=[],angles=[];
 const g={save(){},restore(){},translate(){},drawImage(...args){images.push(args);},rotate(a){angles.push(a);}};
 for(let i=0;i<4;i++){
  for(const kind of ['debris','comet']){
   drawHazard(g,{}, {kind,r:16,x:30,y:10,vx:0,vy:-4,angle:1},i,1,true);
   assert.deepEqual(images.at(-1).slice(1,5),kind==='comet'?[i*96,72,96,72]:[i*96+12,0,72,72]);
   assert.equal(angles.at(-1),kind==='comet'?-Math.PI/2:0);
  }
 }
});

test('all companion actions draw cached sprites independently of the core atlas',t=>{
 const old=globalThis.document;
 t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document;});
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){}})})};
 const art=buildCompanionSprites();
 const draws=[];
 const g={save(){},restore(){},translate(){},rotate(){},fillRect(){},
  drawImage(image,sx){assert.equal(image,art.sheet);assert.ok(Number.isFinite(sx));draws.push(sx);}};
 const actions={solace:['SolaceHeal','Sanctuary'],ruin:['RuinVolley','Rupture','Judgment'],
  bastion:['BarrierHit','BastionWave'],echo:['EchoPulse','EchoBurst']};
 const pilot={x:10,y:15,r:10};
 for(const [id,names] of Object.entries(actions))for(const name of names)for(const reduced of [false,true]){
  const fx={type:'companion'+name,x:20,y:40,radius:35,life:.25,max:.5};
  draws.length=0;
  drawCompanionEffects(g,art,id,pilot,{projectiles:[]},[fx],[],null,500,reduced);
  assert.ok(draws.length>0,name);
 }
});

test('title rings and each planet have independent, deterministic animated layers',()=>{
 function trace(fn,t){
  const marks=[];
  let depth=0;
  const g={globalAlpha:1,save(){depth++;},restore(){depth--;},beginPath(){},
   translate(){},rotate(){},rect(){},arc(){},stroke(){},clip(){},moveTo(){},
   lineTo(...args){marks.push(args);},ellipse(...args){marks.push(args);},fillRect(...args){marks.push(args);}};
  fn(g,t);
  assert.ok(marks.length>0&&marks.flat().every(Number.isFinite));
  assert.equal(depth,0);
  return marks;
 }
 const planets=new Set();
 for(const id of [0,1,2,3]){
  const draw=(g,t)=>drawPlanetWeather(g,id,t);
  const frame=trace(draw,1);
  assert.deepEqual(trace(draw,1),frame);
  assert.notDeepEqual(trace(draw,1.4),frame);
  planets.add(JSON.stringify(frame));
  const sky=(g,t)=>drawAtmosphere(g,900,500,id,-123456,987654,t);
  assert.notDeepEqual(trace(sky,1),trace(sky,2));
  assert.ok(trace(sky,1).every(([x,y])=>x>=0&&x<900&&y>=0&&y<500));
 }
 assert.equal(planets.size,4);
 assert.notDeepEqual(trace(drawHorizonRings,.1),trace(drawHorizonRings,.9));
});

test('each flight reuses its two sky layers, covers the viewport and respects reduced motion',t=>{
 const old=globalThis.document;
 t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document;});
 let count=0,depth=0;
 const colors=new Set(),layouts=[];
 const painter={
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
  putImageData(image){
   const pixel=image.data.slice(0,4);
   assert.equal(pixel[3],255);
   colors.add(pixel.join());
  },
  save(){depth++;},restore(){depth--;},fillRect(){},translate(){},rotate(){},scale(){},
  arc(){},beginPath(){},moveTo(){},lineTo(){},bezierCurveTo(){},closePath(){},fill(){},stroke(){}
 };
 globalThis.document={createElement(){return {key:++count,getContext:()=>painter};}};
 const draw=createOrbitalScenery();
 for(const id of [-1,0,1,2,3,4]){
  const w=id%2?480:320,h=id%2?320:480;
  function sample(x,y,time,reduced){
   const pos=[];
   draw({...painter,drawImage(image,left,top,width,height){
    assert.ok(left<=0&&top<=0&&left+width>=w&&top+height>=h);
    pos.push([image.key,left,top]);
   }},w,h,id,x,y,time,reduced);
   assert.equal(pos.length,2);
   assert.equal(depth,0);
   return pos;
  }
  const before=count;
  const still=sample(0,0,0,true);
  assert.deepEqual(still,sample(555,-2301,3,true));
  const moving=sample(555,-2301,3,false);
  assert.notDeepEqual(still,moving);
  assert.equal(count,before+2);
  layouts.push(moving[0][0]);
 }
 assert.equal(colors.size,6);
 assert.equal(new Set(layouts).size,6);
});
