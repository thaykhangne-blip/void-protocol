import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {runtimeFile} from './runtimeSource.js';
import {rankUp} from '../src/systems/coreRanks.js';
import {buyDeliveries} from '../src/systems/deliveries.js';
import {loadProfile} from '../src/systems/profile.js';
import {evolutionStep} from '../src/data/ascension.js';
import {cores} from '../src/data/cores.js';

test('targeted shard bonuses persist and rank costs are per core',()=>{
  let profile=loadProfile(()=>JSON.stringify({coreCurrency:30000,shardTarget:'frost'}));
  assert.equal(rankUp(profile,'frost'),null);
  assert.equal(buyDeliveries({...profile,coreCurrency:0},1),null);
  for(let i=0;i<5;i++)profile=buyDeliveries(profile,10,false,()=>.8).saveData;
  assert.deepEqual(profile.coreShards,{frost:500});
  assert.equal(rankUp(profile,'ember'),null);
  for(const [i,cost] of [50,100,150,200].entries()){
    const before=profile;
    const upgraded=rankUp(profile,'frost');
    profile=loadProfile(()=>JSON.stringify(upgraded));
    assert.equal(profile.coreRanks.frost,i+1);
    assert.equal(before.coreShards.frost-profile.coreShards.frost,cost);
  }
  assert.equal(profile.coreShards.frost,0);
  assert.equal(rankUp({...profile,coreShards:{frost:500}},'frost'),null);
});

test('legacy and malformed profiles start at zero with a valid target',()=>{
  const profile=loadProfile(()=>JSON.stringify({coreRanks:{ember:5,frost:-1},coreShards:{nova:-1},shardTarget:'bad'}));
  assert.deepEqual(profile.coreRanks,{});
  assert.deepEqual(profile.coreShards,{});
  assert.equal(profile.shardTarget,cores[0].id);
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
