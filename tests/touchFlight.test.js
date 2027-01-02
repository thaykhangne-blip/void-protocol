import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {createMovement,flyToPortal} from '../src/systems/controls.js';
import {arenaSize} from '../src/systems/framePolicy.js';
import {runtimeFile} from './runtimeSource.js';

test('stick thrust has a dead zone, scales to cruise and preserves a full dash heading',()=>{
 const input=createMovement();
 input.touchAt(8,20,0,{x:0,y:0});
 input.stickAt(9,.08,.03);
 assert.equal(input.touch,null);
 assert.deepEqual([input.x,input.y],[0,0]);
 input.stickAt(9,.3,.4);
 assert.ok(Math.hypot(input.x,input.y)>.3&&Math.hypot(input.x,input.y)<.5);
 assert.deepEqual([input.headingX,input.headingY],[.6,.8]);
 input.stickAt(9,3,4);
 assert.deepEqual([input.x,input.y],[.6,.8]);
 input.releaseStick(9);
 assert.deepEqual([input.x,input.y,input.headingX,input.headingY],[0,0,.6,.8]);
 input.key('KeyA',true);
 assert.equal(input.stickAt(9,0,1),false);
 assert.deepEqual([input.x,input.y],[-1,0]);
});

test('stick takes over a plotted course and steers into open portals and station exits',()=>{
 for(const station of [false,true]){
  const input=createMovement(),pilot={x:120,y:210,r:8,speed:200};
  const gate={x:300,y:210,r:38,opening:1};
  input.course={x:80,y:100};
  input.stickAt(7,.5,0);
  assert.equal(input.course,null);
  let reached;
  for(let i=0;i<150&&!reached;i++)reached=flyToPortal(pilot,input,[gate],540,420,.02,false,'ember',station);
  assert.equal(reached,gate);
  assert.equal(input.headingX,1);
  input.releaseStick();
  assert.equal(input.flight.vx,0);
 }
});

// Run the shipped event handlers against independent, captured pointer IDs.
function surface(){
 const listeners=new Map(),captured=new Set(),classes=new Set();
 return {
  style:{},focus(){},
  addEventListener(name,fn){listeners.set(name,fn);},
  classList:{add:key=>classes.add(key),remove:key=>classes.delete(key),contains:key=>classes.has(key)},
  setPointerCapture:id=>captured.add(id),releasePointerCapture:id=>captured.delete(id),
  hasPointerCapture:id=>captured.has(id),
  dispatch(type,event){listeners.get(type)(event);},
  click(target,detail){listeners.get('click')({target,detail});},
  send(type,pointerId=1,clientX=0,clientY=0,pointerType='touch'){
   listeners.get(type)({pointerId,clientX,clientY,pointerType,button:0,buttons:1,preventDefault(){}});
  }
 };
}

function game(width=390,height=844){
 const win=surface(),doc=surface(),c=surface(),pad=surface(),thumb=surface(),button=surface();
 const world=arenaSize(width,height);
 const size=height>width?108:120;
 const rect={left:14,top:height-size-12,width:size,height:size};
 pad.querySelector=()=>thumb;
 pad.getBoundingClientRect=()=>rect;
 c.parentElement=surface();
 c.getBoundingClientRect=()=>({left:0,top:0,width,height});
 const context={
  window:win,document:doc,MutationObserver:class{observe(){}},$:()=>surface(),
  hud:{flightStick:pad},c,W:world.width,H:world.height,audio:{activate(){},update(){}},
  state:'playing',core:{id:'ember'},player:{x:200,y:200,speed:240},saveData:{attackMode:'auto'},
  trainingAction:()=>true,blackSunActive:()=>false,ultimateCinematic:null,station:null,survival:null,
  roamingSector:()=>false,dash:0,roomType:'horde',hoveredPortal:null
 };
 runInNewContext(runtimeFile('ui/input')+'\n'+runtimeFile('loop/movement'),context);
 const input=context.movement=createMovement(context.parkFlightStick);
 context.setupInputHandlers();
 const steer=(x,y,id=1,event='pointerdown')=>pad.send(event,id,rect.left+size/2+x*size/3,rect.top+size/2+y*size/3);
 return {context,win,doc,pad,thumb,button,input,steer,c};
}

test('right-click menus are suppressed in the game and left-click still fires in Manual mode',()=>{
 const {context,c,doc,input}=game(1280,720);
 function menuBlocked(target){
  let blocked=false;
  doc.dispatch('contextmenu',{target,button:2,preventDefault(){blocked=true;}});
  return blocked;
 }
 assert.equal(menuBlocked(c),true);
 assert.equal(menuBlocked({tagName:'BUTTON'}),true);
 assert.equal(menuBlocked({tagName:'INPUT'}),false);
 assert.equal(menuBlocked({tagName:'TEXTAREA'}),false);
 assert.equal(menuBlocked({isContentEditable:true}),false);
 context.saveData.attackMode='lmb';
 c.dispatch('pointerdown',{pointerType:'mouse',button:2,pointerId:1,clientX:640,clientY:360});
 assert.equal(input.takeAim(),null);
 c.send('pointerdown',1,640,360,'mouse');
 assert.deepEqual(input.takeAim(),{x:context.W/2,y:context.H/2});
});

test('mouse HUD clicks return focus to flight while keyboard activation keeps focus',()=>{
 const {context,c}=game(1280,720);
 const button={closest:selector=>selector.includes('#radarToggle')};
 let focused=0;
 c.focus=()=>focused++;
 context.touchFlight=()=>false;
 c.parentElement.click(button,1);
 assert.equal(focused,1);
 c.parentElement.click(button,0);
 context.touchFlight=()=>true;
 c.parentElement.click(button,1);
 assert.equal(focused,1);
});

for(const [w,h] of [[320,568],[568,320],[390,844],[844,390]]){
 test('two-thumb steering and actions at '+w+' × '+h,()=>{
  const {context,button,pad,input,thumb,steer,c}=game(w,h);
  let actions=0;
  context.bindFlightAction(button,()=>actions++);
  steer(1,0);
  assert.ok(pad.hasPointerCapture(1));
  assert.equal(thumb.style.transform,'translate(100%,0%)');
  assert.ok(context.updatePilotMovement(.03)>0);
  assert.ok(context.player.x>200);
  steer(-1,0,2);
  c.send('pointerdown',3,w/2,h/2);
  assert.equal(input.touch,null);
  pad.send('pointerup',2);
  button.send('pointerdown',4);
  button.onclick({detail:1,pointerType:'touch'});
  assert.equal(actions,1);
  assert.equal(input.x,1);
  steer(0,-3,1,'pointermove');
  assert.equal(input.y,-1);
  assert.equal(thumb.style.transform,'translate(0%,-100%)');
  pad.send('pointerup');
  assert.equal(input.stickId,null);
  assert.equal(thumb.style.transform,'');
  assert.equal(context.updatePilotMovement(.02),0);
  button.onclick({detail:0});
  button.send('pointerdown',5,0,0,'mouse');
  button.onclick({detail:1});
  assert.equal(actions,3);
 });
}

test('aiming on the canvas is independent of the steering thumb in manual mode',()=>{
 const {input,context,c,steer,pad}=game(844,390);
 context.saveData.attackMode='lmb';
 steer(0,1);
 c.send('pointerdown',3,422,195);
 assert.deepEqual(input.takeAim(),{x:context.W/2,y:context.H/2});
 c.send('pointermove',3,211,195);
 c.send('pointerdown',4,800,150);
 assert.deepEqual(input.takeAim(),{x:context.W/4,y:context.H/2});
 c.send('pointerup',3);
 assert.equal(input.takeAim(),null);
 assert.equal(input.cursor,null);
 assert.equal(input.y,1);
 pad.send('pointerup');
 context.saveData.attackMode='auto';
 c.send('pointerdown',6,422,195);
 assert.equal(input.touch.id,6);
 c.send('pointercancel',6);
 assert.equal(input.touch,null);
});

test('rotation, interruptions and keyboard takeover park the thumb and discard stale moves',()=>{
 const {input,context,pad,steer,win,doc,thumb}=game();
 for(const [target,event] of [[pad,'pointercancel'],[pad,'lostpointercapture'],[win,'resize'],[win,'blur'],[doc,'visibilitychange']]){
  doc.hidden=true;
  steer(1,0);
  context.updatePilotMovement(.03);
  target.send(event);
  steer(0,-1,1,'pointermove');
  assert.deepEqual([input.x,input.y,input.flight.vx,input.stickId],[0,0,0,null]);
  assert.equal(pad.hasPointerCapture(1),false);
  assert.equal(thumb.style.transform,'');
 }
 steer(0,1);
 input.key('KeyA',true);
 pad.send('pointerup');
 assert.deepEqual([input.x,input.y],[-1,0]);
});
