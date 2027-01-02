import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {runtimeFile} from './runtimeSource.js';
import {rankUp} from '../src/systems/coreRanks.js';
import {buyDeliveries} from '../src/systems/deliveries.js';
import {loadProfile} from '../src/systems/profile.js';
import {evolutionStep} from '../src/data/ascension.js';
import {cores} from '../src/data/cores.js';

test('universal shard drops persist and rank costs are per core',()=>{
  let profile=loadProfile(()=>JSON.stringify({coreCurrency:30000}));
  assert.equal(rankUp(profile,'frost'),null);
  assert.equal(buyDeliveries({...profile,coreCurrency:0},1),null);
  profile=buyDeliveries({...profile,coreShards:450},10,false,()=>.999).saveData;
  assert.deepEqual(profile.coreShards,500);
  assert.equal(rankUp(profile,'ember').coreShards,450);
  for(const [i,cost] of [50,100,150,200].entries()){
    const before=profile;
    const upgraded=rankUp(profile,'frost');
    profile=loadProfile(()=>JSON.stringify(upgraded));
    assert.equal(profile.coreRanks.frost,i+1);
    assert.equal(before.coreShards-profile.coreShards,cost);
  }
  assert.equal(profile.coreShards,0);
  assert.equal(rankUp({...profile,coreShards:500},'frost'),null);
});

test('legacy and malformed profiles discard obsolete shard targets',()=>{
  const profile=loadProfile(()=>JSON.stringify({coreRanks:{ember:5,frost:-1},coreShards:{nova:-1},shardTarget:'bad'}));
  assert.deepEqual(profile.coreRanks,{});
  assert.deepEqual(profile.coreShards,0);
  assert.equal(profile.shardTarget,undefined);
  const legacy=loadProfile(()=>JSON.stringify({coreShards:{ember:35,frost:65},shardTarget:'ember'}));
  assert.equal(legacy.coreShards,100);
  const upgraded=rankUp(rankUp(legacy,'flash'),'frost');
  assert.equal(loadProfile(()=>JSON.stringify(upgraded)).coreShards,0);
});

test('starting evolutions survive resume and do not repeat at normal milestones',()=>{
  for(const core of cores)for(let rank=0;rank<=4;rank++){
    const g={core,player:{damage:10,maxHp:100,hp:100,evoTier:0},level:1,build:[],
      coreEvolutionQueue:[],energy:0,natureDrones:[],droneHull:()=>30,
      restoreHull(){},burst(){},evolutionStep};
    vm.runInNewContext(runtimeFile('progression/leveling'),g);
    g.applyStartingRank(rank);
    g.restoreAscension();
    assert.equal(g.player.ascension,rank*5);
    assert.equal(g.player.evoTier,rank);
    assert.equal(g.coreEvolutionQueue.length,rank>=2?1:0);
    assert.equal(g.energy,rank===4?100:0);
    const hp=g.player.maxHp;
    for(let n=1;n<=rank;n++)assert.equal(g.applyCoreEvolution(n*5),null);
    assert.equal(g.player.maxHp,hp);
    if(rank<4)assert.ok(g.applyCoreEvolution((rank+1)*5));
  }
});

test('selection stats match deployment for all cores and ranks with gear and upgrades',async()=>{
  const gear=await import('../src/systems/voidWeapons.js');
  const {voidWeapons}=await import('../src/data/voidWeapons.js');
  const idle=()=>{};
  const g={...gear,W:800,H:600,combatVisuals:{reset:idle},nativeElementForCore:idle,
    newPerks:[],coreRelics:[],coreEvolutionQueue:[],natureDrones:[],droneHull:()=>30,
    restoreHull:idle,burst:idle,evolutionStep};
  vm.runInNewContext(['progression/player','progression/leveling','ui/coreSelection'].map(runtimeFile).join('\n'),g);
  for(const c of cores){
    const weapon=voidWeapons.find(w=>w.signatureCoreId===c.id)||voidWeapons.find(w=>w.category==='general');
    const loadout={...loadProfile(()=>null),coreUpgrades:{atk:3,hull:2,armor:1,rate:2},
      voidWeaponInventory:{[weapon.id]:1},equippedVoidWeapons:{[c.id]:weapon.id}};
    for(let rank=0;rank<=4;rank++){
      g.player=g.newPlayer();
      g.applyCoreDefaults(c,loadout);
      g.applyStartingRank(rank);
      const previous=JSON.stringify(g.player);
      const preview=g.coreLaunchPreview(c,loadout,rank);
      for(const key of ['damage','maxHp','armor','fireRate'])assert.equal(preview[key],g.player[key],c.id+' '+key);
      assert.equal(JSON.stringify(g.player),previous);
    }
  }
});
