import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {runtimeFile} from './runtimeSource.js';
import { isCodexState, arenaSize, canvasSize, mazeCellSize, reflowArena, shouldSimulate, shouldPaint, uiZoom } from '../src/systems/framePolicy.js';

test('standard displays use native pixels and small HiDPI displays get up to 2x', () => {
 assert.deepEqual(canvasSize(1280, 720, 1), { width: 1280, height: 720 });
 assert.deepEqual(canvasSize(390, 844, 3), { width: 780, height: 1688 });
 assert.deepEqual(canvasSize(800, 600, 1.25), { width: 1000, height: 750 });
});

test('the graphics budget also bounds native 4K and ultrawide buffers', () => {
 const { width, height } = canvasSize(1920, 1080, 2);
 assert.ok(width >= 1920 && height >= 1080 && width * height < 4_200_000);
 assert.ok(Math.abs(width / height - 16 / 9) < .002);
 for(const [w,h] of [[3840,2160],[2160,3840],[5120,1440],[7680,4320]]){
  const size=canvasSize(w,h,1);
  assert.ok(size.width*size.height<=4_194_304);
  assert.ok(Math.abs((size.width/size.height)/(w/h)-1)<.002);
  assert.deepEqual(canvasSize(w,h,2),size);
 }
});

test('active rooms and transitions advance and paint even with reduced motion', () => {
 for (const state of ['playing','portalDepart','portal','portalTransition','roomTransition','collapse','levelupIntro']) {
  const active = shouldSimulate(state, null, null);
  assert.equal(active, true, state);
  assert.equal(shouldPaint(state, 1, false, active, true), true, state);
 }
 assert.equal(shouldSimulate('shop', {phase:'in'}, null), true);
});

test('suspended screens never tick combat and repaint upon invalidation only', () => {
 for (const state of ['paused','settings','shop','levelup','evolution','coreselect','dead']) {
  assert.equal(shouldSimulate(state, null, null), false, state);
  assert.equal(shouldPaint(state, 10000, false, false, false), false, state);
  assert.equal(shouldPaint(state, 0, true, false, true), true, state);
 }
 assert.equal(shouldSimulate('paused', {phase:'in'}, {timer:1}), false);
 assert.equal(shouldSimulate('settings', null, {timer:1}), false);
 assert.equal(shouldSimulate('worldloading', {phase:'in'}, {timer:1}), false);
});

test('decorative menu animations are paced separately from gameplay', () => {
 for (const [state, interval] of [['start', 1000 / 30], ['worldselect', 50], ['worldloading', 50], ['cutscene', 50]]) {
  assert.equal(shouldSimulate(state, null, null), false);
  assert.equal(shouldPaint(state, 16, false, false, false), false);
  assert.equal(shouldPaint(state, interval, false, false, false), true);
  assert.equal(shouldPaint(state, 500, false, false, true), false);
  assert.equal(shouldPaint(state, 0, true, false, true), true);
 }
});

test('world scaling preserves proportions and fits a playable maze across rotations and 4K',()=>{
 for(const [w,h] of [[320,568],[844,390],[768,1024],[1366,768],[3440,1440],[3840,2160]]){
  const {width,height}=arenaSize(w,h);
  assert.ok(Math.abs((width/height)/(w/h)-1)<.002);
  const cell=mazeCellSize(width,height,15,9);
  assert.ok(15*cell<=width-48&&9*cell<=height-110&&cell>24);
  const zoom=uiZoom(w,h,1.5);
  assert.ok(w/zoom>=320&&h/zoom>=320);
 }
 assert.deepEqual(arenaSize(1280,720),{width:1280,height:720});
 assert.deepEqual(arenaSize(3840,2160),arenaSize(1920,1080));
 assert.equal(uiZoom(1280,720,1.2),1.2);
 assert.ok(uiZoom(3840,2160,1)>1);
});

test('resize moves shared positions and travel endpoints once and preserves speed and time',()=>{
 const target={x:100,y:150,vx:2,vy:-4,life:2};
 const path={startX:640,startY:360,targetX:200,targetY:30};
 const lightning={pts:[target,{x:256,y:300}]};
 reflowArena(1280,720,640,1440,[[target,path],[target,lightning]]);
 assert.deepEqual(target,{x:50,y:300,vx:2,vy:-4,life:2});
 assert.deepEqual(path,{startX:320,startY:720,targetX:100,targetY:60});
 assert.deepEqual(lightning.pts[1],{x:128,y:600});
});

test('shrinking a maze preserves collected keys and keeps the largest core clear of walls',()=>{
 const key={x:376,y:228,collected:true};
 const maze={ox:310,oy:162,cell:44,cols:15,rows:9,keys:[key],start:{x:376,y:228},
  walls:[{x:310,y:206,w:44,h:44}]};
 const pilot={x:367,y:228,r:11};
 reflowArena(1280,720,540,960,[[pilot,key]],maze,pilot);
 assert.equal(key.collected,true);
 assert.equal(key.x,maze.start.x);
 assert.equal(key.y,maze.start.y);
 const wall=maze.walls[0];
 assert.ok(pilot.x-wall.x-wall.w>pilot.r+1);
 assert.equal(wall.w,wall.h);
 assert.equal(maze.cell,32);
});

test('the opaque Codex never repaints the hidden horizon or resumes combat',()=>{
 const calls=[],horizon={};
 const env={isCodexState,coreMedia:{horizon},saveData:{},c:{style:{}},arenaCursor:()=>'default',
  innerWidth:1366,innerHeight:768,W:1366,H:768,paintChart:null,
  ctx:{fillRect(){calls.push('fill')},drawImage(img){calls.push(img)}},
  scenery:{draw(){assert.fail('Codex should not load sector scenery')}}};
 runInNewContext(runtimeFile('render/title')+'\n'+runtimeFile('render/scene'),env);
 for(const state of ['codex','voidweapon-codex','companion-codex','storyarchive']){
  env.state=state;
  assert.equal(shouldSimulate(state,{phase:'in'},{timer:1}),false);
  assert.equal(shouldPaint(state,1000,false,false,false),false);
  env.draw();
  assert.deepEqual(calls,[]);
 }
 env.state='training-menu';
 env.draw();
 assert.deepEqual(calls.splice(0),['fill',horizon]);
 env.coreMedia.horizon=null;
 env.draw();
 assert.deepEqual(calls,['fill']);
 assert.equal(isCodexState('cutscene'),false);
});
