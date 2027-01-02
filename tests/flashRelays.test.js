import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {fireFlashAutoAttack} from '../src/abilities/autoAttacks/flash.js';
import {runtimeFile} from './runtimeSource.js';

const source=['targeting','ascendedHits','ascendedFields','skillTimers','skillFields','milestones']
  .map(name=>runtimeFile('combat/'+name)).join('\n');

function arena(positions,stats={}){
  const hits=[],arcs=[];
  const game={
    player:{x:0,y:0,damage:100,ascension:5,...stats},core:{id:'flash',color:'#ffe875'},
    enemies:positions.map(x=>({x,y:0,hp:10000})),blackHole:null,skillFx:[],ultLevel:1,performance,
    dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),pick:list=>list[0],
    sfx(){},burst(){},addEnergy(){},tickPerkTimers(){},clampVengeanceShields(){},updateSkillMissiles(){},
    compactEffectsByLife(list){for(let i=list.length-1;i>=0;i--)if(list[i].life<=0)list.splice(i,1);},
    applyDamage(t,amount,color,crit,tag){
      hits.push({t,amount,tag});
      t.hp-=amount;
      game.ascendedHit(t,tag);
      return amount;
    }
  };
  runInNewContext(source,game);
  game.addLightningArc=(a,b)=>arcs.push([a,b]);
  const shoot=()=>{
    hits.length=arcs.length=0;
    fireFlashAutoAttack(game,{target:game.enemies[0]});
  };
  const dash=()=>{
    game.flashDash(0,0);
    return game.skillFx.findLast(f=>f.type==='conductor');
  };
  return {game,hits,arcs,shoot,dash};
}

for(const jumps of [3,5])test('Flash keeps all '+jumps+' regular jumps and gets two free relays per dash',()=>{
  const {game,shoot,dash,hits,arcs}=arena([10,30,50,70,90,110,130],{flashChainBonus:jumps-3});
  const node=dash();
  assert.equal(node.life,6);
  game.updateCoreSkill(4.5);
  for(const charges of [1,0]){
    shoot();
    assert.equal(node.charges,charges);
    assert.equal(hits.filter(h=>h.tag==='CHAIN LIGHTNING').length,jumps);
    assert.equal(hits.at(-1).tag,'RELAY');
    assert.equal(hits.at(-1).amount,95);
    assert.equal(new Set(hits.map(h=>h.t)).size,jumps+2);
    assert.equal(arcs.at(-2)[1],node);
    assert.equal(arcs.at(-1)[0],node);
  }
  shoot();
  assert.equal(hits.length,jumps+1);
  assert.ok(node.used);
  assert.ok(!arcs.some(arc=>arc.includes(node)));
});

test('Thunderlord uses one charge per bolt, keeps older charges and retires the oldest of three',()=>{
  const {game,shoot,dash,hits}=arena([10,20,30,40,50,60,70,80],{ascension:15,path:'Thunderlord'});
  const a=dash();
  shoot();
  assert.deepEqual(hits.filter(h=>h.tag==='RELAY').map(h=>h.amount),[145,145]);
  const b=dash();
  assert.equal(a.charges,1);
  shoot();
  assert.equal(new Set(hits.map(h=>h.t)).size,8);
  const c=dash();
  assert.deepEqual([a.charges,b.charges,c.charges],[0,1,2]);
  shoot();
  assert.deepEqual([a.charges,b.charges,c.charges],[0,0,1]);
  dash();
  assert.equal(a.life,0);
  assert.equal(game.skillFx.filter(f=>f.life>0&&f.type==='conductor').length,3);
});

test('A lone target can receive a relay, but a failed link, echo or expired node spends nothing',()=>{
  const {game,shoot,dash,hits}=arena([10]);
  const node=dash();
  game.enemies[0].hp=1;
  shoot();
  assert.equal(node.charges,2);
  game.enemies[0].hp=10000;
  game.omegaEcho=true;
  shoot();
  assert.equal(node.charges,2);
  game.omegaEcho=false;
  shoot();
  assert.deepEqual(hits.map(h=>h.tag),['LIGHTNING','RELAY']);
  game.updateCoreSkill(6);
  shoot();
  assert.equal(hits.length,1);
  assert.ok(!game.skillFx.includes(node));
});

test('Live Current uses its own conductor and Stormrunner still redirects the next dash',()=>{
  const {game,shoot,dash,hits}=arena([10],{path:'Stormrunner',ascension:15});
  Object.assign(game,{drill:null,dashCooldown:3,dashEffect(){},equippedExclusives:()=>new Set([1,2]),
    dashForms:{flash:{tiers:[{key:'E',at:1,enhance:2}]}}});
  const node=dash();
  game.castExclusive('E');
  assert.deepEqual(hits.map(h=>h.tag),['DISCHARGE','RELAY']);
  assert.equal(node.charges,2);
  assert.equal(game.player.charge,100);
  shoot();
  assert.deepEqual(hits.map(h=>h.tag),['LIGHTNING','RELAY']);
  assert.deepEqual(hits.map(h=>h.amount),[140,95]);
  assert.equal(game.player.charge,0);
  assert.equal(node.charges,1);
  assert.equal(game.dashCooldown,1);
  dash();
  assert.equal(node.life,0);
  assert.equal(hits.at(-1).tag,'REDIRECT');
});

test('Thunderfield jumps twice from the last impact and never hits a target twice in one strike',()=>{
  const {game,hits,arcs,dash}=arena([0,125,250,375],{flashFieldTimer:10});
  const node=dash();
  const [a,b,c]=game.enemies;
  game.enemies.unshift({...a,hp:0},{...a,inactive:true},{...a,delusion:2});
  game.updateCoreSkill(.01);
  assert.deepEqual(hits.map(h=>h.t),[a,b,c]);
  assert.deepEqual(arcs.slice(1),[[a,b],[b,c]]);
  assert.deepEqual(hits.map(h=>h.amount),[84,84*.48,84*.48]);
  assert.equal(node.charges,2);
  game.updateCoreSkill(.3);
  assert.equal(hits.length,3);
  game.enemies=[a,b];
  game.updateCoreSkill(.33);
  assert.deepEqual(hits.slice(3).map(h=>h.t),[a,b]);
});

test('Thunderfield can jump to a live Singularity and stops if the next link is out of reach',()=>{
  const {game,hits}=arena([0,125,430],{flashFieldTimer:10});
  game.blackHole={x:250,y:0,hp:1000};
  game.updateCoreSkill(.01);
  assert.deepEqual(hits.map(h=>h.t.x),[0,125,250]);
  game.blackHole.inactive=true;
  game.updateCoreSkill(.63);
  assert.deepEqual(hits.slice(3).map(h=>h.t.x),[0,125]);
});

test('A relay bridges separated packs without taking a jump or firing twice in a bolt',()=>{
  const {game,hits,dash,shoot}=arena([-160,80,120,160,200],{arcFlash:1});
  let energy=0;
  game.addEnergy=amount=>energy+=amount;
  const node=dash();
  shoot();
  assert.deepEqual(hits.map(h=>h.tag),['LIGHTNING','RELAY','CHAIN LIGHTNING','CHAIN LIGHTNING','CHAIN LIGHTNING']);
  assert.equal(new Set(hits.map(h=>h.t)).size,5);
  assert.equal(node.charges,1);
  assert.equal(energy,4);
  assert.ok(hits[1].t.flashUltVulnerabilityUntil>performance.now());
});
