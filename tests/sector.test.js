import {runtimeSource} from './runtimeSource.js';
import {chartLayout} from '../src/ui/starChart.js';
import {atlas,createOrbitalScenery,orbitalScenes,portraitSky,shardTiles} from '../src/render/world/orbitalScenery.js';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import {approachPoint, fleetSlots, followAxis, hostileLimit, panGroup, restoreFleet, wrapSector} from '../src/systems/sector.js';
import {mapPosition,drawGlobe,drawHazard,drawHorizonRings,drawPlanetWeather,drawAtmosphere} from '../src/render/world/sectorArt.js';
import {reflowArena} from '../src/systems/framePolicy.js';
import {buildCompanionSprites,drawCompanionEffects} from '../src/render/entities/companionSprites.js';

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

test('each planet has a distinct animated comet wake and a separate tumbling mineral sprite',()=>{
 const atlas={},wakes=new Set();
 function paint(kind,id,t,quiet){
  const marks=[],angles=[],images=[];
  let depth=0;
  const g={
   save(){depth++;},restore(){depth--;},rotate(a){angles.push(a);},
   translate(x,y){assert.deepEqual([x,y],[30,10]);},scale(x,y){assert.equal(x,16/18);assert.equal(y,x);},
   drawImage(image,...rect){assert.equal(image,atlas);images.push(rect);},
   moveTo(...a){marks.push(a);},lineTo(...a){marks.push(a);},quadraticCurveTo(...a){marks.push(a);},
   beginPath(){},closePath(){},fillRect(...a){marks.push(a);},fill(){},stroke(){}
  };
  const h=Object.freeze({kind,r:16,x:30,y:10,vx:0,vy:-4,angle:1,spin:-1.8});
  drawHazard(g,atlas,h,id,t,quiet);
  assert.equal(depth,0);
  const comet=kind==='comet';
  assert.deepEqual(images,[[id*96,comet?96:0,96,96,-21,-21,42,42]]);
  // The tail turns with the velocity. The mineral rotates independently.
  assert.deepEqual(angles,comet?[-Math.PI/2,quiet?0:h.angle]:[quiet?0:h.angle]);
  assert.ok(marks.flat().every(Number.isFinite));
  return marks;
 }
 for(let i=0;i<4;i++){
  const flecks=paint('debris',i,1,false);
  assert.notDeepEqual(flecks,paint('debris',i,1.4,false));
  assert.ok(flecks.every(([x,y])=>Math.hypot(x,y)<24));
  assert.deepEqual(paint('debris',i,12,true),[]);
  const frame=paint('comet',i,1,false);
  assert.ok(frame.length);
  wakes.add(JSON.stringify(frame));
  assert.notDeepEqual(frame,paint('comet',i,1.22,false));
  assert.deepEqual(paint('comet',i,1,true),paint('comet',i,7,true));
 }
 assert.equal(wakes.size,4);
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

function images(t){
 const previous=globalThis.Image,requests=[];
 globalThis.Image=class{
  naturalWidth=atlas.width;
  naturalHeight=atlas.height;
  removeAttribute(name){if(name==='src')this.src='';}
  decode(){
   requests.push(this);
   return new Promise((res,rej)=>{this.finish=res;this.fail=rej;});
  }
 };
 t.after(()=>{if(previous)globalThis.Image=previous;else delete globalThis.Image;});
 return requests;
}

function traceScenery(sky,id,w,h,x=0,y=0,time=0,reduced=false){
 const layers=[],marks=[];
 let depth=0;
 const covered=sky.draw({save(){depth++;},restore(){depth--;},
  drawImage(image,...args){layers.push({image,source:args.slice(0,4),dest:args.slice(4)});},
  fillRect(...rect){marks.push([this.globalAlpha,...rect]);}
 },w,h,id,x,y,time,reduced);
 assert.equal(depth,0);
 assert.equal(covered,layers.length>0,'only a drawn sky can replace the opaque backdrop fill');
 return {layers,marks};
}

test('seven independent WebP atlases load on demand and preserve parallax and reduced motion',async t=>{
 const requests=images(t);
 const sky=createOrbitalScenery();
 assert.equal(requests.length,0);
 const urls=new Set();
 for(const id of [-1,0,1,2,3,4,'survival']){
  const ready=sky.preload(id);
  assert.equal(sky.preload(id),ready);
  const image=requests.at(-1);
  urls.add(image.src);
  const bytes=readFileSync(new URL(image.src));
  assert.ok(new URL(image.src).pathname.endsWith('/'+orbitalScenes[id].name+'.webp'));
  assert.equal(bytes.toString('ascii',0,4),'RIFF');
  assert.equal(bytes.readUInt32LE(4)+8,bytes.length);
  assert.equal(bytes.toString('ascii',8,16),'WEBPVP8X');
  assert.ok(bytes[20]&16,'foreground layers need transparency');
  assert.equal(bytes.readUIntLE(24,3)+1,atlas.width);
  assert.equal(bytes.readUIntLE(27,3)+1,atlas.height);
  image.finish();
  await ready;
  for(const [w,h] of [[900,540],[540,1170],[1920,480],[512,2048]]){
   const trace=(...args)=>traceScenery(sky,id,w,h,...args);
   const still=trace(0,0,0,true);
   assert.deepEqual(still,trace(780,-780,15,true));
   const start=trace(),moved=trace(785,-785,1);
   for(const {image:sheet,source:[x,y,sw,sh]} of moved.layers){
    assert.equal(sheet,image);
    assert.ok(x>=0&&y>=0&&sw>0&&sh>0&&x+sw<=atlas.width&&y+sh<=atlas.height);
   }
   const [far]=moved.layers.map(l=>l.dest);
   assert.ok(far[0]<=0&&far[1]<=0&&far[0]+far[2]>=w&&far[1]+far[3]>=h);
   if(Number.isInteger(id)&&id>=0){
    // Campaign routes are in open space. No station, horizon strip or flashing signal.
    assert.deepEqual(moved.layers[0].source,h>w?portraitSky:[0,0,atlas.width,atlas.skyHeight]);
    const rocks=moved.layers.slice(1);
    assert.ok(rocks.length>=shardTiles.length);
    const tiles=new Set();
    for(const {source:[x,y,n,m],dest:[,,dw,dh]} of rocks){
     assert.equal(n,m);
     assert.equal(dw,dh);
     assert.ok(shardTiles.some(([tx,ty,size])=>x===tx&&y===ty&&n===size));
     tiles.add([x,y].join(','));
    }
    assert.equal(tiles.size,shardTiles.length);
    assert.ok(moved.marks.every(([,x,y,w,h])=>w<=3&&h===1));
    assert.notDeepEqual(start.layers,trace(0,0,6).layers);
    const pan=trace(785,0,0);
    const shift=i=>pan.layers[i].dest[0]-start.layers[i].dest[0];
    assert.ok(shift(0)<0&&shift(1)<shift(0));
    continue;
   }
   assert.equal(moved.layers.length,3);
   const [,station,city]=moved.layers.map(l=>l.dest);
   assert.ok(city[0]<=0&&city[0]+city[2]>=w&&city[1]+city[3]>=h);
   assert.ok(Math.abs(station[2]/station[3]-atlas.stationWidth/atlas.stationHeight)<.01);
   const shifts=moved.layers.map((l,i)=>l.dest[0]-start.layers[i].dest[0]);
   assert.ok(shifts[0]<0&&shifts[1]<shifts[0]);
   assert.ok(Math.abs(shifts[0]/shifts[1]-.22)<.06);
   assert.ok(Math.abs(shifts[1]-shifts[2])<=1);
   assert.notEqual(start.marks[0][0],trace(0,0,3).marks[0][0]);
  }
 }
 assert.equal(requests.length,7);
 assert.equal(urls.size,7);
});

test('replay, resize and late or failed scenery downloads cannot swap sectors or stall drawing',async t=>{
 const requests=images(t);
 let invalidated=0;
 const sky=createOrbitalScenery(()=>invalidated++);
 const paint=id=>traceScenery(sky,id,960,540).layers;
 assert.deepEqual(paint(1),[]);
 const first=sky.preload(1),second=sky.preload(2);
 requests[1].finish();await second;
 requests[0].finish();await first;
 assert.equal(invalidated,2);
 assert.equal(paint(2)[0].image,requests[1]);
 assert.equal(paint(1)[0].image,requests[0]);
 t.mock.method(console,'warn',()=>{});
 const failed=sky.preload(3);
 requests[2].fail(Error('offline'));await failed;
 for(let i=0;i<10;i++)assert.deepEqual(paint(3),[]);
 assert.equal(requests.length,3);
 const wrong=sky.preload(3);
 requests[3].naturalWidth=10;requests[3].finish();await wrong;
 assert.deepEqual(paint(3),[]);
 const retry=sky.preload(3);
 requests[4].finish();await retry;
 assert.equal(invalidated,3);
 assert.equal(paint(3)[0].image,requests[4]);
});

test('returning to a sector starts a new decode and ignores the previous visit',async t=>{
 const requests=images(t);
 let paints=0;
 const sky=createOrbitalScenery(()=>paints++);
 const first=sky.preload(4);
 sky.release();
 assert.equal(requests[0].src,'');
 const second=sky.preload(4);
 assert.notEqual(first,second);
 requests[1].finish();await second;
 requests[0].finish();await first;
 assert.equal(paints,1);
 assert.equal(traceScenery(sky,4,960,540).layers[0].image,requests[1]);
 sky.release();
 assert.equal(requests[1].src,'');
});

test('deployment starts once on decode or timeout and ignores abandoned loads',async()=>{
 const menus=runtimeSource('menus');
 const source=menus.slice(menus.indexOf('function beginSelectedWorld('),menus.indexOf('function showWorldSelect('));
 for(const kind of ['cached','slow','cancelled']){
  let finish,starts=0;
  const ready=new Promise(res=>{finish=res;});
  const timers=new Map(),modal={classList:{remove(){}}};
  const env={saveData:{},persist(){},performance:{now:()=>0},$:()=>modal,world:()=>({name:'TEST'}),
   loadingSector:null,syncScreenGraphics(){},scenery:{preload:()=>ready},run:0,start(){starts++;},setTimeout(fn,ms){timers.set(ms,fn);return ms;},
   clearTimeout(ms){timers.delete(ms);}};
  runInNewContext(source+'\nbeginSelectedWorld(1)',env);
  assert.equal(modal.inert,true);
  if(kind==='cancelled')env.state='start';
  if(kind==='slow'){
   timers.get(100)();
   assert.match(modal.innerHTML,/Loading sector/);
   timers.get(650)();
   assert.equal(starts,1);
  }
  finish();await ready;
  assert.equal(timers.size,0);
  assert.equal(modal.inert,false);
  assert.equal(starts,kind==='cancelled'?0:1);
 }
});

test('the campaign chart keeps five distinct tap targets above their labels in both orientations',()=>{
 for(const [width,height] of [[1366,536],[768,795],[390,570],[320,350],[568,198],[844,267]]){
  const points=chartLayout(width,height);
  assert.equal(points.length,5);
  for(const [i,{x,y,r}] of points.entries()){
   const hit=Math.max(22,r*1.15);
   assert.ok(x>=hit&&x+hit<=width&&y>=hit&&y+hit<height);
   assert.ok(y+1.37*r+26<=height);
   for(const other of points.slice(i+1)){
    assert.ok(Math.hypot(x-other.x,y-other.y)>hit+Math.max(22,other.r*1.15));
   }
  }
  if(height>width)assert.ok(points[0].y<points[2].y&&points[2].y<points[4].y);
  else assert.deepEqual(points.map(p=>p.x),points.map(p=>p.x).sort((a,b)=>a-b));
 }
});

test('planet atlas quadrants are distinct and the ice belt straddles its planet',()=>{
 const sheet={},draws=[],layers=[];
 const g={save(){},restore(){},translate(){},scale(){},rotate(){},beginPath(){},arc(){},fill(){},
  stroke(){layers.push('ring');},ellipse(){},drawImage(image,...rect){
   assert.equal(image,sheet);draws.push(rect.slice(0,4));layers.push('globe');
  }};
 for(let i=0;i<4;i++){
  layers.length=0;
  drawGlobe(g,sheet,i,121,87,64,'#abc');
  if(i===1){
   assert.equal(layers[0],'ring');
   assert.ok(layers.includes('globe'));
   assert.equal(layers.at(-1),'ring');
  }else assert.deepEqual(layers,['globe']);
 }
 assert.deepEqual(draws,[[0,0,256,256],[256,0,256,256],[0,256,256,256],[256,256,256,256]]);
});

test('Pale Terminus rocks tumble at the collision centre while only fast comets trail sparks',t=>{
 const old=globalThis.document;
 t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document;});
 let tiles=0;
 globalThis.document={createElement:()=>{tiles++;return {getContext:()=>({fillRect(){}})};}};
 function trace(kind,time,reduced=false){
  const h=Object.freeze({kind,x:114,y:72,vx:0,vy:-180,angle:1.25,r:15,life:4});
  const trail=[],rotations=[];
  const g={save(){},restore(){},beginPath(){},moveTo(){},closePath(){},fill(){},
   translate(x,y){assert.deepEqual([x,y],[h.x,h.y]);},
   scale(x,y){assert.deepEqual([x,y],[h.r/18,h.r/18]);},
   rotate(a){rotations.push(a);},lineTo(...p){trail.push(p);},fillRect(...p){trail.push(p);},
   drawImage(tile,x,y){assert.deepEqual([x,y],[-tile.width/2,-tile.height/2]);}};
  drawHazard(g,null,h,4,time,reduced);
  return {trail,rotations};
 }
 assert.deepEqual(trace('debris',2),{trail:[],rotations:[1.25]});
 const comet=trace('comet',2);
 assert.deepEqual(comet.rotations,[-Math.PI/2,1.25]);
 assert.ok(comet.trail.length);
 assert.notDeepEqual(comet,trace('comet',2.25));
 assert.deepEqual(trace('comet',1,true),trace('comet',4,true));
 assert.equal(tiles,1);
});
