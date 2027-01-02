import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {runtimeFile,runtimeSource} from './runtimeSource.js';
import {getPrimaryAttackTarget as selectPrimaryAttackTarget} from '../src/abilities/targeting.js';
import {companions,COMPANION_BY_ID} from '../src/data/companions.js';
import {createCompanionCombatState,getCompanion,normalizeCompanionSave,getOwnedCompanions,equipCompanion} from '../src/systems/companions.js';
import {buyDeliveries,chartCourse,deliveryPreview} from '../src/systems/deliveries.js';
import {loadProfile} from '../src/systems/profile.js';
import {packArena,unpackArena} from '../src/modes/survival.js';
import {coreStatuses,statusPanel} from '../src/ui/coreStatuses.js';
import {drawDelusionTags} from '../src/render/entities/companionSprites.js';
import {drawDash} from '../src/render/effects/elementFx.js';
import {createIconSet} from '../src/ui/icons.js';

const siren=COMPANION_BY_ID.siren;
function ship(id,x,y,role='tank',extra={}){
 return {id,x,y,role,r:10,hp:1000,maxHp:1000,damage:20,speed:80,cd:4,frozen:0,...extra};
}
function battle(...enemies){
 const noop=()=>{};
 const game={W:960,H:540,enemies,enemyShots:[],skillFx:[],companionCombatState:createCompanionCombatState(),
  getCompanion,createCompanionCombatState,performance:{now:()=>0},sfx:noop,drill:null,survival:null,state:'playing',
  player:{x:240,y:240,hp:100,r:10},core:{id:'ember'},roomType:'singularity',room:2,level:1,roomTime:3,
  saveData:{companionSystemUnlocked:true,equippedCompanionId:'siren'},defenseShip:null,challengeModifier:null,
  blackHole:null,dist:(a,b)=>Math.hypot(b.x-a.x,b.y-a.y),hardModeActive:()=>false,enemyMoveFactor:()=>1,
  tickVoidBurst:noop,resolveDefeatedEnemies:noop,enemyContactDamage:()=>assert.fail('Deluded ship hit the pilot'),
  aetherRendAttackMultiplier:()=>1,selectPrimaryAttackTarget,enemyDefense:()=>0,getCompanionDamageAmplification:()=>1,
  roomCombatStats:{damageDealt:0,companionDamageDealt:0},trackDamage:noop,generalHitBonus:()=>1,
  signatures:{hit:()=>true},ascendedHit:noop};
 runInNewContext([runtimeSource('companionRuntime'),runtimeFile('combat/feedback'),runtimeFile('loop/enemies'),
  runtimeFile('loop/singularity'),runtimeFile('combat/targeting'),runtimeFile('combat/damage')].join('\n'),game);
 game.floatDamage=game.addLightningArc=noop;
 game.enemies=[];game.updateCompanionCombat(0);game.enemies=enemies;
 return game;
}

test('False Orders selects ranged elites, replaces their attacks and expires on the simulation clock',()=>{
 const ally=ship('ally',300,240),gun=ship('gun',241,240,'shooter',{isElite:true,cd:0});
 const g=battle(ally,gun);
 g.enemyShots.push({sourceId:gun.id,life:1});
 g.updateCompanionCombat(2.5);
 assert.equal(gun.delusion,2);
 assert.equal(g.enemyShots[0].life,0);
 g.updateEnemyFleet(.15);
 assert.equal(g.companionCombatState.projectiles.length,1);
 g.updateCompanionCombat(.2);
 assert.equal(ally.hp,970);
 assert.equal(ally.paranoiaStacks,1);
 assert.equal(ally.sirenPower,.95);
 assert.equal(g.companionCombatState.projectiles.length,0);
 g.updateCompanionCombat(1.8);
 assert.equal(gun.delusion,0);
});

test('Delusion protects a turned elite from player hits, burn and Flash links until expiry',()=>{
 const gun=ship('gun',270,240,'shooter',{isElite:true,huntMark:true,shieldHp:40,burn:3,burnDps:20,burnFx:5,flashLinkedUntil:3});
 const other=ship('other',350,240,'tank',{flashLinkGroup:['gun']});
 const g=battle(gun,other);
 g.updateCompanionCombat(2.5);
 assert.equal(g.getPrimaryAttackTarget(),other);
 assert.equal(g.getPrimaryAttackTarget({x:270,y:240}),other);
 // A shot fired before conversion passes through without spending pierce.
 runInNewContext(runtimeFile('loop/playerShots'),g);
 g.lasers=[];
 const bullet={x:260,y:240,vx:100,vy:0,damage:40,life:1,r:3,pierce:0};
 g.bullets=[bullet];
 g.updatePlayerShots(.1,{inactive:true});
 assert.equal(bullet.x,gun.x);
 assert.equal(g.bullets[0],bullet);
 assert.equal(bullet.hitEnemies,undefined);
 for(const tag of ['AETHER','CROW DIVE','BLEED','PULSE REACTOR','DRONE']){
  assert.equal(g.applyDamage(gun,100,'',true,tag,true),0);
 }
 assert.equal(gun.aetherRendStacks,undefined);
 assert.equal(gun.shieldHp,40);
 assert.equal(g.roomCombatStats.damageDealt,0);
 g.tickEnemyBurn(gun,1);
 assert.equal(gun.burn,2);
 g.core.id='flash';g.player.flashLinkTimer=3;
 g.applyDamage(other,100,'',false,'CHAIN');
 assert.equal(other.hp,900);
 assert.equal(gun.hp,1000);
 assert.equal(g.roomCombatStats.damageDealt,100);
 g.updateCompanionCombat(2);
 assert.equal(g.getPrimaryAttackTarget(),gun);
 g.applyDamage(gun,60,'',false,'CHAIN');
 assert.equal(gun.shieldHp,0);
 assert.equal(gun.hp,980);
 g.tickEnemyBurn(gun,.5);
 assert.equal(gun.hp,970);
});

test('rift and passive conversions keep taking fleet damage, and the last ship cannot be locked out',()=>{
 const a=ship('a',250,240),b=ship('b',260,240);
 const g=battle(a,b);
 for(let i=0;i<3;i++)g.sirenHit(a,1);
 g.deludeShip(b,3,true);
 assert.equal(a.delusion,3);
 assert.equal(g.getPrimaryAttackTarget(),null);
 for(const e of [a,b])assert.equal(g.applyDamage(e,100,'',false,'AREA'),0);
 g.updateEnemyFleet(.2);
 // Three Paranoia stacks on A reduce its strike. B has one before returning fire.
 assert.equal(b.hp,1000-30*.85);
 assert.equal(a.hp,997-30*.95);
 g.enemies=[a];
 g.updateCompanionCombat(3);
 assert.equal(a.delusion,0);
 assert.equal(g.getPrimaryAttackTarget(),a);
 g.applyDamage(a,50,'',false,'AREA');
 assert.equal(a.hp,947-30*.95);
});

test('a turned attacker spares drones, escorts and the player, including a latched Leech',()=>{
 const leech=ship('leech',241,240,'leech',{attached:true}),target=ship('t',254,240);
 const g=battle(leech,target);
 g.roomType='escort';g.defenseShip={x:241,y:240,hp:60,r:12};
 g.core.id='nature';g.natureDrones=[{hp:12,id:1,x:240,y:240}];
 g.deludeShip(leech,4);
 target.frozen=1;
 g.updateEnemyFleet(.15);
 assert.equal(leech.attached,false);
 assert.equal(target.hp,1000-30*1.04); // One active Nature drone.
 assert.equal(g.defenseShip.hp,60);
 assert.equal(g.natureDrones[0].hp,12);
});

test('Mass Hysteria converts once per 10s, caps ATK loss, and respects the three-ship limit',()=>{
 const fleet=Array.from({length:5},(_,i)=>ship(i+1,440+i*15,140));
 const g=battle(...fleet);
 const hit=e=>{for(let i=0;i<3;i++)g.sirenHit(e,1);};
 for(const e of fleet)hit(e);
 assert.equal(g.sirenSlots(),3);
 const target=fleet[0];
 assert.equal(target.delusion,3);
 g.tickSirenTarget(target,3,siren);
 hit(target);
 assert.equal(target.delusion,0);
 assert.equal(target.sirenPower,.85);
 g.tickSirenTarget(target,7,siren);
 assert.equal(target.sirenPower,1);
 hit(target);
 assert.equal(target.delusion,3);
 const rows=coreStatuses({core:g.core,player:g.player,enemies:g.enemies});
 const html=statusPanel(g.core,rows);
 assert.match(html,/Paranoia/);assert.match(html,/Delusion/);
 assert.doesNotMatch(html,/\bships?\b/i);
});

test('paired rifts move at most eight hostiles toward a distant pack and wait for Perfect Counter',()=>{
 const nearby=Array.from({length:9},(_,i)=>ship(i+1,270+i*10,240));
 const far=[ship('a',670,235),ship('b',677,230),ship('c',682,245)];
 const boss=ship('boss',280,245,'miniboss',{isMiniBoss:true});
 const g=battle(...nearby,boss,...far,ship('lone',650,450));
 g.core.id='corvus';g.player.veilWindow=.3;
 g.updateCompanionCombat(.1);
 assert.equal(g.skillFx.length,0);
 g.player.veilWindow=0;
 g.updateCompanionCombat(.1);
 assert.equal(g.skillFx.filter(f=>f.type==='companionSirenRift').length,2);
 assert.equal(g.skillFx.filter(f=>f.type==='companionSirenTransit').length,8);
 assert.equal(g.companionCombatState.signatureCooldown,16);
 for(const e of nearby.slice(0,8)){
  assert.ok(g.dist(e,far[0])<60);
  assert.equal(e.delusion,3);
 }
 assert.equal(g.sirenSlots(),0);
 assert.equal(nearby[8].delusion,undefined);
 assert.equal(boss.x,280);assert.equal(boss.delusion,undefined);
 g.updateCompanionCombat(3);
 assert.equal(g.skillFx.filter(f=>f.type==='companionSirenRift').length,2);
 assert.ok(nearby.every(e=>!e.riftOrder));
});

test('the third hostile triggers a rift before the simultaneous basic and a safe fallback works on small arenas',()=>{
 const g=battle(ship('a',200,240),ship('b',180,240));
 g.W=440;g.H=320;
 g.updateCompanionCombat(2.4);
 assert.equal(g.companionCombatState.signatureCooldown,0);
 g.enemies.push(ship('c',150,225));
 g.updateCompanionCombat(.11);
 for(const e of g.enemies){
  assert.ok(e.riftOrder&&e.x>=e.r&&e.x<g.W-e.r&&e.y>=e.r&&e.y<g.H-e.r);
  assert.ok(g.dist(e,g.player)>140);
 }
});

test('bosses take extra damage instead of turning, even with escorts, then lose the mark on expiry',()=>{
 for(const flags of [{isBoss:true},{isMiniBoss:true},{isFinalBoss:true},{titan:true}]){
  const boss=ship('captain',600,240,'tank',flags),escort=ship('gun',330,240,'shooter');
  const g=battle(boss,escort);
  g.updateCompanionCombat(2.5);
  assert.equal(boss.delusion,undefined);
  assert.equal(boss.falseSignal,4);
  const status=coreStatuses(g).find(row=>row.id==='falseSignal');
  assert.equal(status.timer,'4s');
  assert.match(status.description,/12% more damage/);
  g.applyDamage(boss,100,'',false,'AREA');
  assert.equal(boss.hp,888);
  g.updateCompanionCombat(2.5);
  assert.equal(escort.delusion,4);
  g.updateCompanionCombat(1.5);
  assert.equal(boss.falseSignal,0);
  assert.ok(!coreStatuses(g).some(row=>row.id==='falseSignal'));
  g.applyDamage(boss,100,'',false,'AREA');
  assert.equal(boss.hp,788);
 }
});

test('bosses resist conversion, take Paranoia and receive at most eight returned shots',()=>{
 const boss=ship('captain',590,240,'miniboss',{isMiniBoss:true,isBoss:true});
 const g=battle(boss);
 g.updateCompanionCombat(2.5);
 assert.equal(boss.sirenPower,1);
 for(let i=0;i<3;i++)g.sirenHit(boss,1);
 assert.equal(boss.delusion,undefined);
 assert.equal(boss.sirenPower,.85);
 const shot={x:286,y:240,vx:-100,vy:0,sourceId:boss.id,life:3,damage:10};
 g.enemyShots.push({...shot,homing:true},{...shot,vx:100},...Array.from({length:10},()=>({...shot})));
 g.updateCompanionCombat(.01);
 assert.equal(g.enemyShots.filter(b=>b.life>0).length,4);
 assert.equal(g.companionCombatState.projectiles.length,8);
 g.updateCompanionCombat(1);
 assert.ok(Math.abs(boss.hp-(1000-83*1.12))<1e-8);
 assert.equal(boss.paranoiaStacks,3);
 g.saveData.equippedCompanionId=null;
 g.updateCompanionCombat(.1);
 assert.equal(boss.sirenPower,1);
});

test('a Singularity stays in place, fires normal volleys and can receive its shots back',()=>{
 const g=battle();
 const sun=g.blackHole=ship('well',680,240,'singularity',{salvo:{left:.01,angles:[Math.PI]}});
 g.updateCompanionCombat(2.5);
 g.stepSectorVolley(sun,.02);
 const b=g.enemyShots[0];
 assert.equal(b.damage,12*(1+g.room*.02));
 b.x=300;
 g.updateCompanionCombat(.02);
 assert.equal(b.life,0);
 g.updateCompanionCombat(1);
 assert.equal(sun.hp,1000-b.damage*1.12);
 assert.equal(sun.x,680);assert.equal(sun.delusion,undefined);
});

test('Survival restores active orders and reattaches a turned projectile to its target',()=>{
 const gun=ship('gun',400,240,'shooter'),ally=ship('target',490,240);
 const g=battle(gun,ally);
 g.updateCompanionCombat(2.5);g.updateEnemyFleet(.2);
 const fields=['build','coreEvolutionQueue','bullets','lasers','xpDrops','elementalSummons','skillMissiles','ultFx','featherTraps','environmentHazards'];
 const payload=packArena({...Object.fromEntries(fields.map(k=>[k,[]])),player:g.player,run:{deck:[]},
  roomTime:4,camera:{x:0,y:0},enemies:g.enemies,enemyShots:g.enemyShots,skillFx:g.skillFx,
  roomCombatStats:{},companionCombatState:g.companionCombatState});
 const restored=unpackArena(payload);
 assert.equal(restored.enemies[0].delusion,4);
 assert.equal(restored.companionCombatState.projectiles[0].target,restored.enemies[1]);
});

test('Siren shares the Corvus rift animation at every phase, with a cyan palette and reduced-motion support',()=>{
 function sample(id,life,reduced){
  const ops=[],colors=new Set();
  const ctx=new Proxy({globalAlpha:1},{get:(o,k)=>o[k]??((...args)=>ops.push([k,...args])),
   set(o,k,v){if(k==='fillStyle')colors.add(v);o[k]=v;return true;}});
  drawDash(ctx,id,{x:15,y:12,phase:0,life,max:1},{reduced,time:.3,
   glow(g,key,...args){assert.equal(key,id);ops.push(['glow',...args]);}});
  assert.ok(colors.has(id==='siren'?'#70ffff':'#ff87ff'));
  return ops;
 }
 for(const reduced of [false,true])for(const fade of [.97,.6,.1]){
  assert.deepEqual(sample('siren',fade,reduced),sample('corvus',fade,reduced));
 }
});

test('Siren drops naturally, can be charted and appears in the companion Codex only after recruitment',()=>{
 const initial=loadProfile(()=>null);
 const rolled=buyDeliveries(initial,1,true,(()=>{const q=[.03,.999];return ()=>q.shift();})());
 assert.equal(rolled.rewards[0].companionId,'siren');
 initial.deliveryCourse=chartCourse(null,'siren');
 assert.ok(deliveryPreview(initial).some(c=>c.id==='siren'));
 const modal={},ui={companions,saveData:initial,normalizeCompanionSave,getOwnedCompanions,
  sfx(){},$:id=>id==='modal'?modal:{classList:{remove(){}}},
  itemIcon:createIconSet({equipment:{naturalWidth:1280}}).itemIcon,
  elementLabel:s=>s,highlightEffectNumbers:s=>s};
 runInNewContext(runtimeFile('ui/codex'),ui);
 ui.addUnifiedCodexTabs=()=>{};
 ui.showCompanionCodex();
 assert.doesNotMatch(modal.innerHTML,/False Orders/);
 const won=buyDeliveries(initial,1,true,()=>0);
 ui.saveData=equipCompanion({...won.saveData,companionSystemUnlocked:true},'siren').saveData;
 ui.showCompanionCodex();
 for(const move of [siren.basicAttack,siren.passive,siren.signature])assert.ok(modal.innerHTML.includes(move.description));
 assert.match(modal.innerHTML,/Currently equipped/);
 assert.match(modal.innerHTML,/pixel-equipment.*85\.71428[\d]*% 100%/);
});

test('Delusion timers follow the simulation clock, including the final fraction and elite duration',()=>{
 const elite=ship('elite',88,120,'tank',{isElite:true}),normal=ship('normal',240,140);
 const g=battle(elite,normal);
 for(const e of [elite,normal])g.deludeShip(e,siren.basicAttack.duration);
 const tags=[],ctx=new Proxy({fillText(text,x,y){tags.push({text,x,y,color:this.fillStyle});}},
  {get:(o,k)=>o[k]??(()=>{})});
 const draw=()=>{
  tags.length=0;
  drawDelusionTags(ctx,g.enemies,g.enemies,540);
  return tags.map(tag=>tag.text);
 };
 assert.deepEqual(draw(),['2.0s','4.0s']);
 assert.ok(tags[0].y<elite.y-elite.r-8);
 assert.deepEqual(draw(),['2.0s','4.0s']);
 for(const e of g.enemies)g.tickSirenTarget(e,1.96,siren);
 elite.x+=20;
 assert.deepEqual(draw(),['0.1s','2.1s']);
 assert.notEqual(tags[0].color,tags[1].color);
 assert.equal(tags[0].x-tags[1].x,elite.x-normal.x);
});

test('a packed eight-ship rift keeps separate, visible countdowns near the center and screen edges',()=>{
 for(const [cx,cy] of [[270,230],[8,18],[532,18]]){
  const fleet=Array.from({length:8},(_,i)=>ship(i,cx+i,cy,'tank',{delusion:3,riftOrder:true}));
  const before=structuredClone(fleet),labels=[];
  const ctx=new Proxy({fillText(text,x,y){labels.push({text,x,y});}},{get:(o,k)=>o[k]??(()=>{})});
  drawDelusionTags(ctx,fleet,fleet,540);
  assert.equal(labels.length,8);
  for(const [i,{text,x,y}] of labels.entries()){
   assert.equal(text,'3.0s');
   assert.ok(x>=29&&x<=525&&y>=8&&y<cy);
   assert.ok(labels.slice(0,i).every(other=>Math.abs(other.x-x)>=44||Math.abs(other.y-y)>=16));
  }
  assert.deepEqual(fleet,before);
 }
});
