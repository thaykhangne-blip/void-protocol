import {enemyDefense} from '../src/systems/armor.js';
import {runtimeSource} from './runtimeSource.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {advanceHollowSun,positionHollowSun} from '../src/modes/hollowSun.js';
import {createBossDebuffs,createBossBuffs,bossBuffEntries,statusPanel,coreStatuses} from '../src/ui/coreStatuses.js';
import {coreDetails} from '../src/data/coreGuide.js';
import {cores} from '../src/data/cores.js';
import {createDrill,drills} from '../src/modes/training.js';

const source=runtimeSource;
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
 fragment('input','handleGameKey','keepMenuFocus'),
 source('combatHud'),
 'this.view={hud,readyAt,bossRows};'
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

function createHud(coarse=false){
 const sounds=[];
 const media=matches=>({matches,addEventListener(type,fn){this[type]=fn;}});
 const orientation=media(coarse),finePointer=media(!coarse),touchPrompts=media(coarse);
 function bossHost(){
  const host=element();
  host.querySelector=selector=>{
   const attrs=new Map();
   const part={...element(),firstElementChild:{},lastElementChild:{firstElementChild:element()},
    setAttribute:(key,value)=>attrs.set(key,value),getAttribute:key=>attrs.get(key)};
   if(selector==='.boss-debuffs'||selector==='.boss-buffs'){
    part.children=[];
    part.appendChild=node=>part.children.push(node);
    part.ownerDocument={createElement:()=>{
     const properties=new Map();
     return {dataset:{},lastElementChild:{firstElementChild:{},lastElementChild:{}},
      setAttribute:(key,value)=>properties.set(key,value),getAttribute:key=>properties.get(key),
      remove(){part.children.splice(part.children.indexOf(this),1)}};
    }};
   }
   return part;
  };
  return host;
 }
 const game={enemyDefense,coreDetails,createBossDebuffs,createBossBuffs,bossBuffEntries,
  $:id=>['bossOne','bossTwo'].includes(id)?bossHost():element(),icon:()=>'',abilityIcon:(id,index)=>id+index,matchMedia:query=>query.includes('orientation')?orientation:query==='(pointer:fine)'?finePointer:touchPrompts,
  enemies:[],blackHole:null,roomType:'singularity',roomTime:0,survival:null,performance:{now:()=>1000},
  world:()=>({boss:'ASHEN SINGULARITY'}),
  roomCombatStats:{},player:{dashCharges:1},state:'playing',core:cores[0],combatVisuals:{time:0},
  energy:0,dashCooldown:0,natureDrones:[],ultimateCinematic:null,skillFx:[],drills:[],drill:null,sfx:key=>sounds.push(key)
 };
 runInNewContext(script,game);
 game.view.hud.flightStick.parentElement=element();
 game.movement={stickId:null};
 return {game,sounds,orientation,finePointer,touchPrompts,...game.view};
}
const debuffValues=row=>effectValues(row.debuffs,'boss-debuff');
const buffValues=row=>effectValues(row.buffs,'boss-buff');
const effectValues=(host,kind)=>Object.fromEntries(host.children.map(node=>{
 assert.equal(node.className,'boss-effect '+kind);
 const digits=node.lastElementChild;
 assert.match(node.innerHTML,/<svg class="effect-glyph"/);
 assert.equal(node.getAttribute('role'),'img');
 assert.ok(node.getAttribute('aria-label'));
 return [node.dataset.effect,[digits.firstElementChild.textContent,digits.lastElementChild.textContent]];
}));
const fill=button=>Number(button.style.getPropertyValue('--fill'));
const ready=button=>button.classList.contains('ready');

test('all cores show the correct E and Q art and signal readiness once per charge',()=>{
 for(const core of cores){
  const {game,hud,sounds,readyAt}=createHud();
  game.core=core;
  game.player.natureDroneCharges=2;
  game.energy=99.9;
  game.renderAbilities();
  assert.ok(hud.skillHud.title.includes(coreDetails[core.id].skillName));
  assert.ok(hud.ultimateHud.title.includes(coreDetails[core.id].ultimateName));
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
 const {game,hud,readyAt,sounds}=createHud();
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
 assert.deepEqual(sounds,['skill_ready']);
 game.player.dashCharges=1;
 game.renderAbilities();
 game.player.dashCharges=2;
 game.renderAbilities();
 assert.deepEqual(sounds,['skill_ready','dash_ready']);
 game.player.dashCharges=0;
 game.renderAbilities();
 game.player={dashCharges:1};
 game.renderAbilities();
 assert.deepEqual(sounds,['skill_ready','dash_ready']);
});

test('Nature separates usable charges from recharge progress and accounts for Seedling',()=>{
 const {game,hud,sounds}=createHud();
 game.core=cores.find(c=>c.id==='nature');
 Object.assign(game.player,{natureDroneCap:2,natureDroneCharges:0,natureDroneChargeTimer:6,natureSeedling:true});
 game.renderAbilities();
 assert.equal(ready(hud.skillHud),false);
 assert.equal(fill(hud.skillHud),.5);
 assert.equal(hud.skillCharges.textContent,'◇◇');
 assert.equal(hud.skillStatus.textContent,'5.0s');
 game.player.natureDroneCharges=1;
 game.renderAbilities();
 assert.ok(ready(hud.skillHud));
 assert.equal(fill(hud.skillHud),.5);
 assert.equal(hud.skillCharges.textContent,'◆◇');
 assert.equal(hud.skillStatus.textContent,'5.0s');
 game.player.natureDroneCharges=2;
 game.renderAbilities();
 assert.deepEqual(sounds,['skill_ready']);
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
 assert.equal(hud.ultimatePct.textContent,'COLLAPSE');
 assert.ok(hud.ultimateHud.classList.contains('can-recast'));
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

test('miniboss HUD ignores inactive wells and wardens, and clears on death or pause',()=>{
 const {game,hud,bossRows:[row]}=createHud();
 game.blackHole={hp:350,maxHp:350,elite:true,inactive:true};
 game.enemies=[{role:'warden',hp:100,maxHp:100}];
 game.renderBossStatus();
 assert.equal(hud.bossStatus.hidden,true);
 game.roomType='miniboss';
 const boss={isMiniBoss:true,type:'CRYO WARDEN',hp:250.1,maxHp:1000,shieldHp:80,shieldMax:200};
 game.enemies.push(boss);
 game.renderBossStatus();
 assert.equal(hud.bossStatus.hidden,false);
 assert.equal(row.name.textContent,boss.type);
 assert.equal(row.hp.textContent,'251 / 1,000 HP');
 assert.equal(row.fill.style.width,'25%');
 assert.equal(row.meter.getAttribute('aria-label'),'CRYO WARDEN health');
 assert.equal(row.shield.firstElementChild.textContent,'Shield 80');
 assert.equal(row.shield.lastElementChild.firstElementChild.style.width,'40%');
 assert.deepEqual(buffValues(row),{bossShield:['80','']});
 boss.shieldHp=0;
 game.renderBossStatus();
 assert.equal(row.shield.hidden,true);
 Object.assign(game,{state:'paused',renderFieldMarket(){},movement:{clear(){}},c:{}});
 game.renderHud();
 assert.equal(hud.bossStatus.hidden,true);
 game.state='playing';
 game.renderBossStatus();
 assert.equal(hud.bossStatus.hidden,false);
 boss.hp=0;
 game.renderBossStatus();
 assert.equal(hud.bossStatus.hidden,true);
});

test('the boss bar shows effective DEF while Brand is active and restores it on expiry',()=>{
 const {game,bossRows:[row]}=createHud();
 game.roomType='finalboss';
 const well=game.blackHole={isFinalBoss:true,hp:800,maxHp:1000,armor:14,ravenBrandStacks:3,ravenBrandTime:1};
 game.renderBossStatus();
 assert.equal(row.armor.textContent,'5 DEF');
 well.ravenBrandTime=0;
 game.renderBossStatus();
 assert.equal(row.armor.textContent,'14 DEF');
});

test('a final boss shows guard, break, shield bypass and recovery independently',()=>{
 const {game,bossRows:[row]}=createHud();
 game.roomType='finalboss';
 const well=game.blackHole={isFinalBoss:true,bossPhase:1,hp:1800,maxHp:2000,breakMaxHp:500,breakHp:300};
 game.renderBossStatus();
 assert.equal(row.name.textContent,'ASHEN SINGULARITY');
 assert.equal(row.phase.textContent,'Phase 1');
 assert.equal(row.guard.hidden,true);
 Object.assign(well,{bossPhase:2,hp:900,shieldHp:500,shieldMax:1000});
 game.renderBossStatus();
 assert.equal(row.guard.hidden,false);
 assert.equal(row.guard.lastElementChild.firstElementChild.style.width,'60%');
 assert.deepEqual(buffValues(row),{resistance:['80%',''],bossShield:['500','']});
 assert.match(game.readBossBuffs()[0].description,/80%/);
 const panel=statusPanel(game.core,[],game.readBossBuffs());
 assert.match(panel,/Until broken/);
 assert.match(panel,/Until depleted/);
 Object.assign(well,{breakStun:3.4,stunned:3.4,breakHp:0});
 game.renderBossStatus();
 assert.equal(row.guard.hidden,true);
 assert.deepEqual(buffValues(row),{});
 assert.equal(game.readBossBuffs().length,0);
 assert.deepEqual(debuffValues(row),{broken:['','3.4s']});
 assert.match(row.debuffs.children[0].getAttribute('aria-label'),/Guard broken/);
 assert.equal(row.shield.firstElementChild.textContent,'Shield bypassed 500');
 Object.assign(well,{breakStun:0,stunned:0,breakHp:500});
 game.renderBossStatus();
 assert.equal(row.guard.hidden,false);
 assert.equal(row.shield.firstElementChild.textContent,'Shield 500');
 assert.deepEqual(buffValues(row),{resistance:['80%',''],bossShield:['500','']});
 assert.deepEqual(debuffValues(row),{});
});

test('the Hollow Sun shows jet states in place of a normal phase-two guard',()=>{
 const {game,hud,bossRows:[row]}=createHud();
 game.roomType='finalboss';
 game.world=()=>({boss:'THE HOLLOW SUN'});
 const sun=game.blackHole={isFinalBoss:true,hollowSun:true,bossPhase:2,hp:240,maxHp:600,breakMaxHp:200,jet:{age:.5,warning:1.55,duration:1.65}};
 game.renderBossStatus();
 assert.equal(row.guard.hidden,true);
 assert.deepEqual(buffValues(row),{jetCharge:['','1.1s']});
 sun.jet.age=2;
 sun.bossPhase=3;
 game.renderBossStatus();
 assert.deepEqual(buffValues(row),{twinJets:['','1.2s']});
 assert.equal(row.phase.textContent,'Phase 3');
 sun.inactive=true;
 game.renderBossStatus();
 assert.equal(hud.bossStatus.hidden,true);
});

test('Survival supports two bosses, a separate spawn countdown and promotion of the survivor',()=>{
 const {game,hud,bossRows:[first,second]}=createHud();
 game.survival={nextBoss:210};
 game.roomTime=206.8;
 const a={isMiniBoss:true,type:'SIEGE CRAB',hp:50,maxHp:100,burn:2.4,burnStacks:3,shieldHp:40,shieldMax:50};
 const b={isMiniBoss:true,type:'RIFT REAPER',hp:95,maxHp:100,burn:1.1,burnStacks:1,heat:3};
 game.enemies=[a];
 game.renderBossStatus();
 assert.equal(hud.bossAlert.textContent,'BOSS IN 4s');
 assert.equal(hud.bossAlert.hidden,false);
 assert.deepEqual(buffValues(first),{rage:['+30%',''],bossShield:['40','']});
 assert.deepEqual(debuffValues(first),{burn:['×3','2.4s']});
 game.enemies.push(b);
 game.renderBossStatus();
 assert.equal(hud.bossAlert.hidden,true);
 assert.equal(second.host.hidden,false);
 assert.equal(second.name.textContent,b.type);
 assert.deepEqual(debuffValues(first),{burn:['×3','2.4s']});
 assert.deepEqual(debuffValues(second),{burn:['×1','1.1s'],heat:['×3','']});
 a.hp=0;
 game.renderBossStatus();
 assert.equal(first.name.textContent,b.type);
 assert.deepEqual(buffValues(first),{});
 assert.deepEqual(debuffValues(first),{burn:['×1','1.1s'],heat:['×3','']});
 assert.deepEqual(debuffValues(second),{});
 assert.equal(first.debuffs.getAttribute('aria-label'),'RIFT REAPER debuffs');
 assert.equal(first.shield.hidden,true);
 assert.equal(second.host.hidden,true);
 game.drill={id:'attack'};
 game.renderBossStatus();
 assert.equal(hud.bossAlert.hidden,true);
 assert.equal(hud.bossStatus.hidden,true);
});

test('timed, stacked and timestamped boss effects follow their actual combat fields',()=>{
 const {game,bossRows:[row]}=createHud();
 game.roomType='miniboss';
 const boss={type:'IRON WYRM',titan:true,isMiniBoss:true,hp:40,maxHp:100,bleedDuration:1,bleedStacks:2,
  elementalEffects:{FIRE:3,FROST:0},frozen:.5,echoMarkUntil:1800,companionDeathMarkUntil:900,
  flashUltVulnerabilityUntil:2300,aetherRendStacks:6,lumineTimer:1.9,lumineStacks:3};
 game.enemies=[boss];
 game.renderBossStatus();
 assert.deepEqual(buffValues(row),{rage:['+30%','']});
 assert.deepEqual(debuffValues(row),{
  frozen:['','0.5s'],bleed:['×2','1s'],rend:['×6',''],lumine:['×3','1.9s'],
  echo:['','0.8s'],surge:['','1.3s'],fireMark:['','3s']
 });
 const rend=row.debuffs.children.find(chip=>chip.dataset.effect==='rend');
 game.performance.now=()=>2500;
 Object.assign(boss,{frozen:0,bleedDuration:0,lumineTimer:0,elementalEffects:{}});
 game.renderBossStatus();
 assert.deepEqual(debuffValues(row),{rend:['×6','']});
 assert.equal(row.debuffs.children[0],rend);
});


test('a Singularity shows its own durations and stack counts without inheriting effects from nearby mobs',()=>{
 const {game,hud,bossRows:[row,other]}=createHud();
 const well=game.blackHole={hp:200,maxHp:250,burn:1.55,burnStacks:2,bleedDuration:2.49,bleedStacks:3,
  slow:.85,rooted:3,vineBound:.5,aetherFieldSlowTimer:1.2,shieldHp:10,shieldMax:50};
 game.enemies=[{role:'warden',hp:34,maxHp:60,frozen:4,bleedDuration:3,bleedStacks:1}];
 game.renderBossStatus();
 assert.equal(row.name.textContent,'SINGULARITY');
 assert.equal(row.phase.textContent,'');
 assert.equal(row.shield.firstElementChild.textContent,'Shield 10');
 assert.equal(other.host.hidden,true);
 assert.deepEqual(debuffValues(row),{burn:['×2','1.6s'],bleed:['×3','2.5s'],slow:['','0.9s'],root:['','0.5s']});
 const burn=row.debuffs.children[0];
 Object.assign(well,{burn:.02,burnStacks:1,bleedDuration:0,vineBound:0,slow:0});
 game.renderBossStatus();
 assert.equal(row.debuffs.children[0],burn);
 assert.deepEqual(debuffValues(row),{burn:['×1','0.1s']});
 assert.match(burn.getAttribute('aria-label'),/Burn · 1 stack · 0.1s remaining/);
 well.burn=0;
 game.renderBossStatus();
 assert.deepEqual(debuffValues(row),{});
 well.hp=0;
 game.renderBossStatus();
 assert.equal(hud.bossStatus.hidden,true);
});

test('a miniboss and its Singularity have independent chips before and after the miniboss dies',()=>{
 const {game,bossRows:[first,second]}=createHud(true);
 game.roomType='miniboss';
 const boss={isMiniBoss:true,hp:25,maxHp:100,type:'CRYO WARDEN',x:2,y:6,r:2,frostStacks:3};
 game.core=cores.find(c=>c.id==='corvus');
 game.skillFx=[{type:'shadowField',life:1.2,radius:8,x:0,y:0}];
 game.enemies=[{role:'runner',hp:10,maxHp:10,heat:4},boss];
 game.blackHole={hp:75,maxHp:80,aetherRendStacks:8,lumineTimer:3.2,lumineStacks:2};
 game.renderBossStatus();
 assert.deepEqual(debuffValues(first),{chill:['×3',''],shadow:['','1.2s']});
 assert.deepEqual(debuffValues(second),{rend:['×8',''],lumine:['×2','3.2s']});
 boss.hp=0;
 game.renderBossStatus();
 assert.equal(first.name.textContent,'SINGULARITY');
 assert.deepEqual(debuffValues(first),{rend:['×8',''],lumine:['×2','3.2s']});
 assert.deepEqual(debuffValues(second),{});
 assert.equal(second.host.hidden,true);
});

test('only live boss encounters get chips, and every simultaneous timed mark stays visible',()=>{
 const {game,hud,bossRows:[row]}=createHud();
 game.roomType='horde';
 game.blackHole={hp:Infinity,maxHp:Infinity,burn:3};
 game.enemies=[{hp:45,maxHp:80,role:'tank',frozen:.8}];
 game.renderBossStatus();
 assert.equal(hud.bossStatus.hidden,true);
 game.roomType='miniboss';
 game.enemies.push({isBoss:true,dead:true,hp:300,maxHp:300,burn:2});
 game.renderBossStatus();
 assert.equal(hud.bossStatus.hidden,true);
 game.enemies.push({role:'boss',hp:200,maxHp:500,elementalEffects:{FIRE:1,FROST:2,NATURE:3,LIGHTNING:4,AETHER:5},
  exposed:.7,novaVuln:.2,reignite:.5,companionDeathMarkUntil:2200});
 game.renderBossStatus();
 assert.deepEqual(debuffValues(row),{fireMark:['','1s'],iceMark:['','2s'],leafMark:['','3s'],voltMark:['','4s'],
  aetherMark:['','5s'],exposed:['','0.7s'],vulnerable:['','0.2s'],reignite:['','0.5s'],death:['','1.2s']});
 assert.equal(new Set(row.debuffs.children.map(n=>n.innerHTML)).size,9);
});

test('Hollow Sun countdown switches icons at ignition and clears when the real sweep ends',()=>{
 const {game,bossRows:[row]}=createHud();
 game.roomType='finalboss';
 game.world=()=>({boss:'THE HOLLOW SUN'});
 const sun=game.blackHole={isFinalBoss:true,hp:600,maxHp:600};
 positionHollowSun(sun,960,600,{startX:0});
 sun.jetTimer=0;
 const pilot={x:100,y:300,r:8};
 const step=dt=>{
  advanceHollowSun(sun,pilot,dt,[],1,()=>{},()=>{});
  game.renderBossStatus();
 };
 step(.05);
 assert.deepEqual(buffValues(row),{jetCharge:['','1.5s']});
 const charging=row.buffs.children[0];
 assert.equal(game.readBossBuffs()[0].timer,'1.5s');
 step(1.5);
 assert.deepEqual(buffValues(row),{twinJets:['','1.7s']});
 const firing=row.buffs.children[0];
 assert.notEqual(firing.innerHTML,charging.innerHTML);
 step(.65);
 assert.equal(row.buffs.children[0],firing);
 assert.deepEqual(buffValues(row),{twinJets:['','1s']});
 const html=statusPanel(game.core,[],game.readBossBuffs());
 assert.match(html,/Boss buffs/);
 assert.match(html,/THE HOLLOW SUN/);
 assert.match(html,/Twin jets/);
 assert.match(html,/Two beams sweep/);
 assert.doesNotMatch(html,/No active effects|Charging jets/);
 step(1.01);
 assert.deepEqual(buffValues(row),{});
 assert.equal(game.readBossBuffs().length,0);
});

test('timed Aegis tracks live shield HP and duration independently of its recast timer',()=>{
 const {game,bossRows:[row]}=createHud(true);
 const well=game.blackHole={hp:100,maxHp:120,shieldHp:38.4,shieldMax:40,singularityShieldActive:4.5,singularityShieldTimer:12};
 game.renderBossStatus();
 const shield=row.buffs.children[0];
 assert.deepEqual(buffValues(row),{bossShield:['39','4.5s']});
 assert.match(shield.getAttribute('aria-label'),/Aegis · 39 HP · 4.5s remaining/);
 const panel=statusPanel(game.core,[],game.readBossBuffs());
 assert.match(panel,/SINGULARITY/);
 assert.match(panel,/39 HP/);
 assert.match(panel,/4.5s/);
 assert.doesNotMatch(panel,/12s/);
 well.singularityShieldActive=.02;
 well.shieldHp=1;
 game.renderBossStatus();
 assert.equal(row.buffs.children[0],shield);
 assert.deepEqual(buffValues(row),{bossShield:['1','0.1s']});
 well.shieldHp=0;
 game.renderBossStatus();
 assert.deepEqual(buffValues(row),{});
 assert.equal(game.readBossBuffs().length,0);
});

test('Rage and Rush stay attached to their own bosses, including when the second boss takes the first slot',()=>{
 const {game,bossRows:[first,second]}=createHud();
 game.survival={nextBoss:210,event:{kind:'rush',left:7.25,haste:1.35}};
 const a={isMiniBoss:true,type:'SIEGE CRAB',hp:50,maxHp:100};
 const b={isMiniBoss:true,type:'RIFT REAPER',hp:51,maxHp:100};
 game.enemies=[{type:'MOB',hp:10,maxHp:100,shieldHp:2},a,b];
 game.renderBossStatus();
 assert.deepEqual(buffValues(first),{rage:['+30%',''],rush:['+35%','7.3s']});
 assert.deepEqual(buffValues(second),{rush:['+35%','7.3s']});
 assert.equal(first.buffs.getAttribute('aria-label'),'SIEGE CRAB buffs');
 const rows=Array.from(game.readBossBuffs());
 assert.deepEqual(rows.map(r=>[r.source,r.id,r.timer]),[
  ['SIEGE CRAB','rage',''],['SIEGE CRAB','rush','7.3s'],['RIFT REAPER','rush','7.3s']
 ]);
 assert.match(rows[0].description,/50% HP/);
 assert.match(rows[1].description,/moves faster/);
 game.survival.event.left=0;
 a.hp=0;
 b.hp=50;
 game.renderBossStatus();
 assert.deepEqual(buffValues(first),{rage:['+30%','']});
 assert.deepEqual(buffValues(second),{});
 assert.equal(first.buffs.getAttribute('aria-label'),'RIFT REAPER buffs');
 assert.equal(game.readBossBuffs()[0].source,'RIFT REAPER');
 game.drill={id:'attack'};
 game.renderBossStatus();
 assert.deepEqual(buffValues(first),{});
 assert.equal(game.readBossBuffs().length,0);
});

test('touch controls keep charges separate from timers through rotation',()=>{
 const {game,hud,orientation}=createHud(true);
 game.core=cores.find(c=>c.id==='nature');
 Object.assign(game.player,{natureDroneCap:2,natureDroneCharges:1,natureDroneChargeTimer:11,extraDashChargeRank:1});
 game.dashCooldown=2;
 game.renderAbilities();
 assert.equal(hud.skillCharges.textContent,'◆◇');
 assert.equal(hud.skillStatus.textContent,'11.0s');
 assert.equal(hud.dashCharges.textContent,'◆◇');
 assert.equal(hud.dashStatus.textContent,'2.0s');
 orientation.matches=false;
 game.renderAbilities();
 assert.equal(hud.skillCharges.textContent,'◆◇');
 assert.equal(hud.skillStatus.textContent,'11.0s');
 assert.equal(hud.dashCharges.textContent,'◆◇');
 assert.equal(hud.dashStatus.textContent,'2.0s');
 orientation.matches=true;
 game.core=cores[0];
 game.renderAbilities();
 assert.equal(hud.skillCharges.textContent,'');
});

test('the radar and live stats close independently and never stack',()=>{
 const {game,hud,orientation}=createHud(true);
 game.c=element();
 for(const el of [game.c,hud.radarToggle,hud.combatStatsToggle,hud.closeStats]){
  el.addEventListener=(name,callback)=>{el[name]=callback;};
 }
 let focused=false;
 hud.combatStatsToggle.focus=()=>{focused=true;};
 game.combatStatsDirty=false;
 game.setupCombatHudHandlers();
 const enlarged=()=>hud.radar.classList.contains('expanded');
 hud.radarToggle.click();
 assert.ok(enlarged());
 hud.combatStatsToggle.click();
 assert.ok(!enlarged()&&!hud.combatStatsPanel.hidden);
 hud.closeStats.click();
 assert.ok(focused&&hud.combatStatsPanel.hidden);
 hud.combatStatsToggle.click();
 hud.radarToggle.click();
 assert.ok(enlarged()&&hud.combatStatsPanel.hidden);
 game.c.pointerdown();
 assert.ok(!enlarged());
 hud.radarToggle.click();
 orientation.change();
 assert.ok(!enlarged());
});

test('M and T switch desktop panels, Escape dismisses them and shortcuts respect focus',()=>{
 const {game,hud}=createHud();
 game.movementKey=()=>false;
 game.combatStatsDirty=false;
 const key=(code,options={})=>{
  let handled=false;
  game.handleGameKey({code,preventDefault(){handled=true;},...options});
  return handled;
 };
 const expanded=()=>hud.radar.classList.contains('expanded');
 assert.ok(!key('KeyM',{ctrlKey:true}));
 assert.ok(!key('KeyM',{target:{tagName:'INPUT'}}));
 assert.ok(key('KeyM')&&expanded());
 assert.ok(key('KeyM',{repeat:true})&&expanded());
 assert.ok(key('KeyT')&&!expanded()&&!hud.combatStatsPanel.hidden);
 assert.ok(key('KeyM')&&expanded()&&hud.combatStatsPanel.hidden);
 assert.ok(key('Escape')&&!expanded());
 assert.equal(game.state,'playing');
 game.state='paused';
 assert.ok(!key('KeyM')&&!expanded());
});

test('touch drills name the action shown on the touch button',()=>{
 const {game,hud,orientation}=createHud(true);
 game.drills=drills;
 hud.taskMeter.firstElementChild=element();
 for(const [id,label] of [['skill','Skill'],['ultimate','Ultimate']]){
  game.drill=createDrill(drills.findIndex(drill=>drill.id===id));
  orientation.matches=true;
  game.renderDrillHud();
  assert.ok(hud.roomObjective.textContent.includes('Tap '+label));
  orientation.matches=false;
  game.renderDrillHud();
  assert.equal(hud.roomObjective.textContent,game.drill.touch);
 }
});

test('a touchscreen laptop uses desktop shortcuts and no joystick while the mouse is primary',()=>{
 const {game,hud,finePointer,touchPrompts,orientation}=createHud();
 const screen=hud.flightStick.parentElement;
 game.c={tabIndex:0};
 game.navigator={maxTouchPoints:10};
 touchPrompts.matches=true;
 orientation.matches=true;
 game.syncFlightHud();
 assert.ok(hud.flightStick.hidden&&screen.classList.contains('desktop-combat'));
 assert.match(hud.dashHud.querySelector('b').innerHTML,/<kbd>SPACE<\/kbd>/);
 finePointer.matches=false;
 game.syncFlightHud();
 assert.ok(!hud.flightStick.hidden&&screen.classList.contains('touch-combat'));
 assert.ok(!screen.classList.contains('desktop-combat'));
 game.movement={stickId:7,releaseStick(){this.stickId=null;}};
 finePointer.matches=true;
 game.syncFlightHud();
 assert.equal(game.movement.stickId,null);
 assert.ok(hud.flightStick.hidden&&!screen.classList.contains('touch-combat'));
});

test('touch flight follows active game states and leaves mouse-only controls alone',()=>{
 for(const coarse of [true,false]){
  const {game,hud}=createHud(coarse);
  const noop=()=>{};
  Object.assign(game,{c:{},movement:{clear:noop},renderFieldMarket:noop,
   drawMinimap:noop,W:844,H:420,camera:{},environmentHazards:[],defenseShip:null,
   cargoRoute:null,objectiveNodes:[],keyNodes:[],currentShieldHp:()=>0,renderVitals:noop,
   renderRoomHud:noop,renderStatusHud:noop,flushCombatStats:noop});
  for(const state of ['start','playing','paused','portal','portalTransition','station','settings','playing','dead']){
   game.state=state;
   game.renderHud();
   const flying=['playing','station','portal'].includes(state);
   assert.equal(hud.flightStick.hidden,!coarse||!flying,state);
   assert.equal(hud.flightStick.parentElement.classList.contains('touch-combat'),coarse&&state==='playing',state);
   assert.equal(hud.flightStick.parentElement.classList.contains('desktop-combat'),!coarse&&state==='playing',state);
   assert.equal(hud.dashHud.style.display,state==='playing'?'grid':'none',state);
   assert.equal(hud.flightStick.classList.contains('navigating'),state==='station'||state==='portal');
  }
 }
});

test('Corvus Brand uses one shared icon, stack count and combat timer on the encounter bar and in Orbital Build',()=>{
 const {game,bossRows:[row]}=createHud();
 const target=game.blackHole={hp:50,maxHp:60,ravenBrandTime:3.45,ravenBrandStacks:3};
 game.core=cores.find(c=>c.id==='corvus');
 game.renderBossStatus();
 assert.deepEqual(debuffValues(row),{brand:['×3','3.5s']});
 const rows=coreStatuses({core:game.core,player:game.player,blackHole:target});
 const pane=statusPanel(game.core,rows);
 assert.match(pane,/Viper’s Brand/);
 assert.match(pane,/−3 DEF/);
 assert.match(pane,/<b>×3<\/b><b>3.5s<\/b>/);
 assert.ok(pane.includes(row.debuffs.children[0].innerHTML.split('</svg>')[0]+'</svg>'));
 target.ravenBrandTime=0;
 game.renderBossStatus();
 assert.deepEqual(debuffValues(row),{});
});
