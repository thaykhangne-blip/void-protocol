import {patrolPool} from '../src/modes/patrols.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {runtimeFile} from './runtimeSource.js';
import {cores} from '../src/data/cores.js';
import {worlds} from '../src/data/worlds.js';
import {enemyArmor,enemyDefense,restoreCoreArmor,singularityArmor} from '../src/systems/armor.js';

test('every Core gets base DEF plus upgrades once on launch, legacy resume and subsequent saves',()=>{
 const idle=()=>{};
 const game={W:800,H:600,BASE_ATK:10,combatVisuals:{reset:idle},nativeElementForCore:idle,
  newPerks:[],coreRelics:[],getVoidWeaponBonuses:idle,applyVoidWeaponStats:idle,
  saveData:{coreUpgrades:{armor:2}},syncCoreRelics:idle,restoreCoreArmor};
 runInNewContext(runtimeFile('progression/player')+'\n'+runtimeFile('campaign/checkpoints'),game);
 const bases={ember:10,frost:18,flash:4,nature:12,elemental:8,vengeance:30,remielle:6,corvus:14,nova:5};
 for(const c of cores){
  game.player=game.newPlayer();
  game.applyCoreDefaults(c);
  assert.equal(game.player.baseArmor,bases[c.id],c.name);
  assert.equal(game.player.armor,bases[c.id]+4,c.name);
  const oldBase=({vengeance:30,frost:18})[c.id]||0;
  game.restoreRunPlayer({armor:oldBase+12,hp:7},[]);
  assert.equal(game.player.armor,bases[c.id]+12,c.name);
  game.restoreRunPlayer(JSON.parse(JSON.stringify(game.player)),[]);
  assert.equal(game.player.armor,bases[c.id]+12,c.name);
  assert.equal(game.player.hp,7);
 }
});

test('all five sectors spawn armored fleets, with tougher elites and role-specific DEF',()=>{
 const game={patrolPool,enemyArmor,blackHole:null,fleetSlots:()=>40,saveData:{},room:20,level:1,
  rand:lo=>lo,hardModeActive:()=>false,challengeModifier:null};
 runInNewContext(runtimeFile('campaign/spawning'),game);
 const values={runner:1,chaser:2,shooter:3,hunter:4,artillery:5,rammer:6,warden:10,tank:12};
 for(const w of worlds){
  game.world=()=>w;
  game.currentWorld=w.id;
  for(const spec of w.enemies){
   game.pick=()=>spec;
   for(const elite of [false,true]){
    game.roomType=elite?'challenge':'horde';
    game.enemies=[];
    game.spawnEnemy({x:0,y:0});
    const [e]=game.enemies;
    assert.equal(e.armor,values[spec.role]+(elite?3:0),spec.type);
    assert.equal(enemyDefense(e),e.armor);
    assert.ok(enemyArmor(e,15)>e.armor);
    assert.equal(enemyArmor(e,40),30);
   }
  }
 }
 assert.equal(enemyArmor({guardianMinion:true}),8);
 assert.equal(singularityArmor({}),5);
 assert.equal(singularityArmor({elite:true}),7);
 assert.equal(singularityArmor({isFinalBoss:true}),14);
});
