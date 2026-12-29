import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {cores} from '../src/data/cores.js';

const source=name=>readFileSync(new URL('../src/systems/'+name+'.js',import.meta.url),'utf8');
function fragment(file,first,next){
 const text=source(file),start=text.indexOf('function '+first+'('),end=text.indexOf('function '+next+'(',start);
 assert.ok(start>=0&&end>start);
 return text.slice(start,end);
}
const script=[
 fragment('progression','cooldownFactor','performDash'),
 fragment('combat','coreSkillCooldown','useCoreSkill'),
 fragment('combat','blackSunActive','applyLumineBuildup'),
 fragment('trainingRun','trainingAction','tickTraining'),
 fragment('rendering','drawReadyMark','drawDashChargeDiamonds'),
 source('combatHud'),
 'this.view={hud,readyAt};'
].join('\n');

function element(){
 const props=new Map(),classes=new Set(),icon={};
 return {
  style:{setProperty:(key,value)=>props.set(key,value),getPropertyValue:key=>props.get(key)||''},
  classList:{toggle:(key,on)=>on?classes.add(key):classes.delete(key),remove:key=>classes.delete(key),
   contains:key=>classes.has(key)},
  querySelector:()=>icon,getContext:()=>({}),setAttribute(){},removeAttribute(){}
 };
}

function createHud(){
 const sounds=[];
 const game={
  $:()=>element(),icon:()=>'',abilityIcon:(id,index)=>id+index,matchMedia:()=>({matches:false}),
  roomCombatStats:{},player:{dashCharges:1},state:'playing',core:cores[0],combatVisuals:{time:0},
  energy:0,dashCooldown:0,natureDrones:[],ultimateCinematic:null,skillFx:[],drills:[],drill:null,sfx:key=>sounds.push(key)
 };
 runInNewContext(script,game);
 return {game,sounds,...game.view};
}
const fill=button=>Number(button.style.getPropertyValue('--fill'));
const ready=button=>button.classList.contains('ready');

test('all cores show the correct E and Q art and signal readiness once per charge',()=>{
 for(const core of cores){
  const {game,hud,sounds,readyAt}=createHud();
  game.core=core;
  game.player.natureDroneCharges=2;
  game.energy=99.9;
  game.renderAbilities();
  assert.equal(hud.skillHud.querySelector('b').innerHTML,core.id+'2<kbd>E</kbd>');
  assert.equal(hud.ultimateHud.querySelector('b').innerHTML,core.id+'3<kbd>Q</kbd>');
  assert.ok(ready(hud.skillHud));
  assert.equal(ready(hud.ultimateHud),false);
  assert.equal(hud.ultimatePct.textContent,'99%');
  game.energy=100;
  game.combatVisuals.time=5;
  game.renderAbilities();
  assert.ok(ready(hud.ultimateHud));
  assert.equal(hud.ultimatePct.textContent,'READY');
  assert.equal(fill(hud.ultimateHud),1);
  game.combatVisuals.time=6;
  game.renderAbilities();
  assert.equal(readyAt.ultimate,5);
  assert.deepEqual(sounds,['ready']);
  game.ultimateCinematic={timer:1.6};
  game.renderAbilities();
  assert.equal(readyAt.ultimate,null);
  assert.equal(hud.ultimatePct.textContent,'CASTING');
  game.ultimateCinematic=null;
  game.energy=8;
  game.renderAbilities();
  assert.equal(fill(hud.ultimateHud),.08);
  assert.equal(ready(hud.ultimateHud),false);
  game.energy=100;
  game.renderAbilities();
  assert.deepEqual(sounds,['ready','ready']);
 }
});

test('E follows cooldown reductions and dash can be used during a partial refill',()=>{
 const {game,hud,readyAt}=createHud();
 Object.assign(game.player,{extraDashChargeRank:1,cooldownReduction:2,skillLevel:2});
 game.dashCooldown=game.dashCooldownDuration()/2;
 game.player.skillCooldown=game.coreSkillCooldown()/2;
 game.renderAbilities();
 assert.equal(fill(hud.skillHud),.5);
 assert.equal(ready(hud.skillHud),false);
 assert.equal(fill(hud.dashHud),.5);
 assert.ok(ready(hud.dashHud));
 game.player.skillCooldown=0;
 game.player.dashCharges=0;
 game.combatVisuals.time=4;
 game.renderAbilities();
 assert.equal(readyAt.skill,4);
 assert.equal(hud.skillStatus.textContent,'READY');
 assert.equal(ready(hud.dashHud),false);
});

test('Nature separates usable charges from recharge progress and accounts for Seedling',()=>{
 const {game,hud}=createHud();
 game.core=cores.find(c=>c.id==='nature');
 Object.assign(game.player,{natureDroneCap:2,natureDroneCharges:0,natureDroneChargeTimer:6,natureSeedling:true});
 game.renderAbilities();
 assert.equal(ready(hud.skillHud),false);
 assert.equal(fill(hud.skillHud),.5);
 assert.equal(hud.skillStatus.textContent,'◇◇ 5.0s');
 game.player.natureDroneCharges=1;
 game.renderAbilities();
 assert.ok(ready(hud.skillHud));
 assert.equal(fill(hud.skillHud),.5);
 assert.equal(hud.skillStatus.textContent,'◆◇ 5.0s');
});

test('training locks and an active Black Sun suppress ready lights and audio',()=>{
 const {game,hud,sounds}=createHud();
 game.energy=100;
 game.drill={id:'move'};
 game.focusDrillControls();
 game.renderAbilities();
 for(const key of [hud.dashHud,hud.ultimateHud,hud.skillHud])assert.equal(ready(key),false);
 game.drill=null;
 game.focusDrillControls();
 game.core=cores.find(c=>c.id==='nova');
 game.skillFx=[{type:'aetherBlackSun',life:1}];
 game.renderAbilities();
 assert.equal(hud.ultimatePct.textContent,'ACTIVE');
 assert.equal(ready(hud.ultimateHud),false);
 assert.deepEqual(sounds,[]);
});

test('hull marks settle beside the bar and stay still with reduced motion',()=>{
 const {game}=createHud(),positions=[];
 const noop=()=>{};
 game.ctx={save:noop,restore:noop,translate:x=>positions.push(x),scale:noop,beginPath:noop,moveTo:noop,lineTo:noop,stroke:noop};
 game.reducedMotion={matches:false};
 game.drawReadyMark(100,0,-1,null,'cyan');
 game.drawReadyMark(100,0,-1,0,'cyan');
 game.reducedMotion.matches=true;
 game.drawReadyMark(100,0,-1,0,'cyan');
 game.combatVisuals.time=1;
 game.reducedMotion.matches=false;
 game.drawReadyMark(100,0,-1,0,'cyan');
 game.state='paused';
 game.drawReadyMark(100,0,1,0,'gold');
 assert.deepEqual(positions,[90,96,96]);
});
