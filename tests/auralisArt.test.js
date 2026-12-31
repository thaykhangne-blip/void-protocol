import test from 'node:test';
import assert from 'node:assert/strict';
import {buildCrystalSprites,drawLightCrystals,drawFinaleCharge} from '../src/render/cores/auralis/auralisArt.js';
import {buildAbilitySprites,drawAbilities} from '../src/render/abilitySprites.js';
import {drawDaybreakGuard,drawPrismFlight} from '../src/render/cores/auralis/daybreakFx.js';

const sprites={drop:{},finale:{},tail:{}};
const player=Object.freeze({x:300,y:200});
const drop=Object.freeze({x:100,y:100,age:1.5,life:6.5,fromKillCrystal:true});
const finale=Object.freeze({...player,life:8,age:0,fromUltimate:true,crystalZone:true,
 zoneAge:1,zoneRadius:58,launchElapsed:.4,launchDuration:.38,
 originX:100,originY:100,destinationX:300,destinationY:200,
 waveRings:[{life:.25,maxLife:.48,radius:63}]});

function render(crystals,reduced=false,cast=null){
 const images=[],arcs=[],stack=[],frames=[];
 const lights=[];
 const v={reduced,glow(g,id,x,y,w,h,alpha){lights.push({id,x,y,w,h,alpha});}};
 const g={
  globalAlpha:1,imageSmoothingEnabled:true,
  save(){stack.push([this.globalAlpha,this.imageSmoothingEnabled]);},
  restore(){[this.globalAlpha,this.imageSmoothingEnabled]=stack.pop();},
  drawImage(sprite,sx,sy,w,h){
   assert.equal(this.imageSmoothingEnabled,false);
   if(sprite!==sprites.tail){
    assert.equal(sy,0);
    assert.equal(w,49);assert.equal(h,49);
    assert.equal(sx%49,0);
    assert.ok(sx>=0&&sx<12*49);
    frames.push(sx/49);
   }
   images.push(sprite);
  },
  arc(x,y,r,a,b){arcs.push({r,sweep:b-a});},
  beginPath(){},stroke(){},fillRect(){},rotate(){},translate(){},scale(){},ellipse(){}
 };
 drawLightCrystals(g,sprites,crystals,null,v,640,480);
 if(cast)drawFinaleCharge(g,sprites,player,cast,v,640,480);
 assert.equal(stack.length,0);
 assert.equal(g.globalAlpha,1);
 assert.equal(g.imageSmoothingEnabled,true);
 return {images,arcs,frames,lights};
}

test('each crystal pose has centered wings, a rose jewel and white-gold crown inside its tile',t=>{
 globalThis.document={createElement(){
  const paint={
   fillRect(x,y,w,h){
    assert.match(this.fillStyle,/^#[0-9a-f]{6}([0-9a-f]{2})?$/i);
    assert.ok([x,y,w,h].every(Number.isInteger));
    assert.ok(x>=0&&y>=0&&x+w<=canvas.width&&y+h<=canvas.height);
    const n=Math.floor(x/49);
    const pose=canvas.poses[n]??={left:49,right:0,top:49,bottom:0,colors:new Set()};
    pose.colors.add(this.fillStyle);
    pose.left=Math.min(pose.left,x%49);
    pose.right=Math.max(pose.right,x%49+w-1);
    pose.top=Math.min(pose.top,y);
    pose.bottom=Math.max(pose.bottom,y+h-1);
   }
  };
  const canvas={poses:[],getContext:()=>paint};
  return canvas;
 }};
 t.after(()=>{delete globalThis.document;});
 const {drop,finale,tail}=buildCrystalSprites();
 for(const sheet of [drop,finale]){
  assert.equal(sheet.width,49*12);
  assert.equal(sheet.poses.length,12);
  for(const pose of sheet.poses){
   assert.equal(pose.left+pose.right,48);
   assert.equal(pose.right-pose.left+1,sheet===drop?27:43);
   assert.ok(pose.top>0&&pose.bottom<48);
   assert.ok(pose.colors.has('#d57ea3')&&pose.colors.has('#fff3dc')&&pose.colors.has('#ffd17c'));
  }
 }
 assert.ok(tail.poses[0].right-tail.poses[0].left<10);
});

test('crystals animate on their own launch and flight clocks and freeze in reduced motion',()=>{
 const flying={...finale,launchElapsed:.12,age:0};
 const later={...flying,launchElapsed:.29};
 for(const c of [drop,finale,flying]){
  const poses=render([c]).frames;
  assert.deepEqual(poses,render([c]).frames);
  assert.deepEqual(render([c],true).frames,[0]);
 }
 assert.notDeepEqual(render([flying]).frames,render([later]).frames);
 assert.notDeepEqual(render([drop]).frames,render([{...drop,age:1.65}]).frames);
 const charge=timer=>render([],false,{timer,duration:1.7}).frames;
 assert.equal(new Set(charge(.9)).size,1);
 assert.notDeepEqual(charge(.9),charge(.75));
});

test('Auralis keeps the same jewel light from Q charge to flight and landing',()=>{
 const jewels=r=>r.lights.filter(light=>light.w===52&&light.h===76);
 const charged=jewels(render([],false,{timer:.85,duration:1.7}));
 assert.equal(charged.length,5);
 for(const c of [{...finale,launchElapsed:.15},{...finale,zoneAge:0},{...drop,homing:true,targetRef:player}]){
  assert.deepEqual(jewels(render([c])),[charged[0]]);
 }
 const [resting]=jewels(render([drop]));
 assert.equal(resting.id,'remielle');
 assert.ok(resting.alpha>0&&resting.alpha<charged[0].alpha);
});

test('kill drops show charge and Finale petals match the live radius and wave',()=>{
 const {images,arcs}=render([drop,finale]);
 assert.deepEqual(images,[sprites.drop,sprites.finale]);
 assert.ok(arcs.some(a=>a.sweep===Math.PI));
 assert.ok(arcs.some(a=>a.r===58));
 assert.ok(arcs.some(a=>a.r===63));
 const still=render([drop,finale],true);
 assert.deepEqual(still.images,images);
 assert.ok(still.arcs.some(a=>a.r===58));
 assert.ok(!still.arcs.some(a=>a.r===63));
});

test('five crystals converge on Q and flight trails respect reduced motion',()=>{
 const cast=render([],false,{timer:.85,duration:1.7});
 assert.deepEqual(cast.images,Array(5).fill(sprites.finale));
 const moving=[{...finale,launchElapsed:.19},{...drop,homing:true,targetRef:player}];
 assert.deepEqual(render(moving).images,[sprites.tail,sprites.finale,sprites.tail,sprites.drop]);
 assert.deepEqual(render(moving,true).images,[sprites.finale,sprites.drop]);
 assert.deepEqual(render([{...drop,x:-300}]).images,[]);
});

test('missed crystals keep their flight trail while fading instead of showing the charge ring',()=>{
 const missed={...drop,age:3.5,life:.2,homing:true,coasting:true,vx:360,vy:0,targetRef:null};
 const moving=render([missed]);
 assert.deepEqual(moving.images,[sprites.tail,sprites.drop]);
 assert.equal(moving.arcs.length,0);
 assert.deepEqual(render([missed],true).images,[sprites.drop]);
});

function wingFixture(reduced=false){
 const ops=[],paths=[],saves=[];
 const art=buildAbilitySprites([{id:'remielle',color:'#ff9ed8'}],{});
 const v={reduced,time:0,glow(){}};
 const brush=new Proxy({},{
  get(obj,key){
   if(key==='createLinearGradient')return ()=>({addColorStop(){}});
   return obj[key]??((...args)=>{
    assert.ok(args.every(Number.isFinite));
    paths.push([key,...args]);
   });
  }
 });
 const layer={getContext:()=>brush};
 let allocations=0;
 const ctx=new Proxy({
  globalAlpha:1,createLinearGradient:()=>({addColorStop(){}}),canvas:{ownerDocument:{createElement(tag){
   assert.equal(tag,'canvas');
   allocations++;
   return layer;
  }}},
  save(){saves.push(this.globalAlpha);},
  restore(){this.globalAlpha=saves.pop();}
 },{get(obj,key){return obj[key]??((...args)=>ops.push([key,...args]));}});
 function paint(charge=null,width=960,crystals=[]){
  ops.length=paths.length=0;
  drawAbilities(ctx,art,'remielle',player,v,charge,[],width,540,crystals);
  assert.equal(saves.length,0);
  assert.equal(ctx.globalAlpha,1);
  assert.ok(allocations<=1);
  return ops.filter(([k,image])=>k==='drawImage'&&image===layer).length;
 }
 return {paint,ops,paths,v};
}

test('Finale articulates the primaries, mirrors one wing and carries the raised pose through release',()=>{
 const {paint,ops,paths,v}=wingFixture();
 v.skillCast={start:0};
 v.time=.3;
 assert.equal(paint(),2,'Daybreak mirrors its own pair of wings');
 const waltz=paths.filter(([op])=>op==='bezierCurveTo');
 assert.ok(waltz.length>0);
 v.time+=.001;
 assert.equal(paint(),2);
 assert.equal(paths.length,0,'a second refresh in the same pose reuses its layer');
 v.skillCast=null;
 const charge={timer:.7,duration:1.7};
 assert.equal(paint(charge),2);
 assert.ok(ops.some(([op,x,y])=>op==='scale'&&x===-1&&y===1));
 const feathers=()=>paths.filter(([op])=>op==='bezierCurveTo');
 const rising=feathers();
 assert.ok(rising.length>30);
 assert.notDeepEqual(rising,waltz);
 assert.equal(paint(charge),2);
 assert.equal(paths.length,0,'pausing keeps the last pose');
 assert.equal(paint({...charge,timer:0}),2);
 const raised=feathers();
 assert.notDeepEqual(raised,rising);
 v.ultimateCast={start:v.time,x:267,y:205,range:360};
 assert.equal(paint(),2);
 assert.equal(paths.length,0,'the first release pose matches the end of the charge');
 assert.deepEqual(ops.find(([op])=>op==='translate'),['translate',300,200]);
 assert.ok(!ops.some(([op,x,y])=>op==='translate'&&x===-33&&y===5));
 v.time+=.42;
 assert.equal(paint(),2);
 assert.notDeepEqual(feathers(),raised);
 v.time+=1;
 assert.equal(paint(),0);
});

test('Finale keeps one cached pair of wings with the pilot until the last Finale crystal is spent',()=>{
 for(const reduced of [false,true]){
  const {paint,ops,paths,v}=wingFixture(reduced);
  v.ultimateCast={start:0,range:360};
  v.time=2;
  assert.equal(paint(null,960,[drop,finale]),2);
  assert.deepEqual(ops.find(([op])=>op==='translate'),['translate',player.x,player.y]);
  v.time=3;
  assert.equal(paint(null,960,[{...finale,crystalZone:false,homing:true}]),2);
  assert.equal(paths.length,0,'sustained wings reuse the final pose');
  assert.equal(paint(null,960,[drop,{...finale,hit:true},{...finale,life:0}]),0);
 }
});

test('Finale scales the same pose for narrow arenas and holds still with reduced motion',()=>{
 const {paint,ops,paths,v}=wingFixture(true);
 const scale=()=>ops.find(([op,x,y])=>op==='scale'&&x===y)[1];
 assert.equal(paint({timer:1.4,duration:1.7}),2);
 const wide=scale();
 assert.equal(paint({timer:.4,duration:1.7},336),2);
 assert.equal(scale(),wide*.5);
 assert.equal(paths.length,0);
 v.ultimateCast={start:0,x:300,y:200,range:380};
 v.time=.85;
 assert.equal(paint(),2);
 assert.equal(paths.length,0);
 v.ultimateCast=null;
 assert.equal(paint(),0);
});

test('the crown follows both wrist stars through the Daybreak lift and Finale downstroke',()=>{
 const {paint,ops,paths,v}=wingFixture();
 function checkCrown(wing){
  const [,cx,cy,r,a,b]=ops.find(([op])=>op==='arc');
  const x=cx+r*Math.cos(b),y=cy+r*Math.sin(b);
  assert.ok(x>0&&r>0);
  assert.ok(Math.abs(cx+r*Math.cos(a)+x)<1e-6);
  assert.ok(Math.abs(cy+r*Math.sin(a)-y)<1e-6);
  assert.ok(wing.some(([op,dx,dy])=>op==='translate'&&Math.hypot(x-dx,y-dy)<1e-6));
  return y;
 }
 v.skillCast={start:0};
 v.time=.1;
 paint();
 const low=checkCrown(paths);
 v.time=.51;
 paint();
 assert.ok(checkCrown(paths)<low);
 v.skillCast=null;
 paint({timer:0,duration:1.7});
 const high=checkCrown(paths);
 v.ultimateCast={start:v.time,x:player.x,y:player.y,range:360};
 v.time+=.62;
 paint();
 assert.ok(checkCrown(paths)>high);
});

test('reduced Daybreak holds its feather pose and clears it at the end of the cast',()=>{
 const {paint,ops,paths,v}=wingFixture(true);
 v.skillCast={start:0};
 v.time=.12;
 assert.equal(paint(),2);
 const still=ops.slice();
 assert.ok(paths.some(([op])=>op==='bezierCurveTo'));
 v.time=.42;
 paint();
 assert.deepEqual(ops,still);
 assert.equal(paths.length,0);
 v.time=.75;
 paint();
 assert.ok(!ops.some(([op])=>op==='bezierCurveTo'||op==='arc'||op==='drawImage'));
});

function daybreakTrace(draw,data,reduced=false,time=1){
 const ops=[];
 const g=new Proxy({globalAlpha:1},{
  get(target,key){
   return target[key]??((...args)=>{
    assert.ok(args.every(Number.isFinite),key);
    ops.push([key,...args]);
   });
  }
 });
 draw(g,data,{reduced,time,glow(){ops.push(['glow']);}});
 return ops;
}

test('Daybreak separates shield health from the lingering Prism Flight feathers',()=>{
 const guard={skillShield:2,skillShieldMax:40,skillShieldHp:10,skillActive:1};
 const arcs=p=>daybreakTrace(drawDaybreakGuard,p).filter(([k])=>k==='arc');
 const lights=p=>daybreakTrace(drawDaybreakGuard,p).filter(([k])=>k==='glow').length;
 assert.equal(lights(guard),5);
 assert.equal(lights({...guard,skillShieldHp:0}),2);
 assert.equal(lights({...guard,skillActive:0}),3);
 const [,rim,...orbits]=arcs(guard);
 assert.equal(rim[5]-rim[4],Math.PI/2);
 assert.equal(orbits.length,2);
 assert.deepEqual(arcs({...guard,skillShieldHp:0}),orbits);
 assert.deepEqual(arcs({...guard,skillShield:0}),orbits);
 assert.deepEqual(daybreakTrace(drawDaybreakGuard,{...guard,skillShieldHp:0,skillActive:0}),[]);
 assert.deepEqual(daybreakTrace(drawDaybreakGuard,guard,true,0),daybreakTrace(drawDaybreakGuard,guard,true,2));
});

test('Prism Flight connects the strike endpoints and keeps a single line in reduced motion',()=>{
 const fx={x:60,y:50,tx:30,ty:90,life:.1,max:.2};
 const beam=daybreakTrace(drawPrismFlight,fx,true);
 assert.deepEqual(beam.find(([k])=>k==='translate'),['translate',60,50]);
 assert.deepEqual(beam.find(([k])=>k==='rotate'),['rotate',Math.atan2(40,-30)]);
 assert.deepEqual(beam.filter(([k])=>k==='lineTo'),[['lineTo',50,0]]);
 assert.ok(!beam.some(([k])=>k==='glow'||k==='quadraticCurveTo'));
 assert.equal(daybreakTrace(drawPrismFlight,fx).filter(([k])=>k==='glow').length,3);
 assert.deepEqual(daybreakTrace(drawPrismFlight,{...fx,life:0}),[]);
 assert.deepEqual(daybreakTrace(drawPrismFlight,{...fx,tx:60,ty:50}),[]);
});
