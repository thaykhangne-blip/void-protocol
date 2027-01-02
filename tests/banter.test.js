import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {runtimeFile} from './runtimeSource.js';
import {createRunBanter} from '../src/systems/banter.js';
import {createBanterHud} from '../src/ui/banter.js';
import {exchanges,perkExchanges} from '../src/data/banter.js';

function flight(options={}){
 const radio=createRunBanter(()=>0);
 const game={player:{hp:100,maxHp:100},state:'playing',enabled:true,
  build:[],kills:0,ready:false,...options};
 const tick=(dt=.02)=>radio.tick(dt,game);
 const advance=seconds=>{
  let call;
  for(let i=0;i<Math.round(seconds*50);i++)call=tick();
  return call;
 };
 tick();
 return {radio,game,tick,advance};
}

test('every call has two short, expressive lines from opposite sides of the cockpit',()=>{
 const moods=new Set(['calm','angry','dry','alarmed','worried','warm']);
 for(const pool of Object.values({...exchanges,...perkExchanges})){
  assert.ok(pool.length>1);
  for(const pair of pool){
   assert.equal(pair.length,2);
   assert.deepEqual(new Set(pair.map(l=>l.speaker)),new Set(['CLEANER','I.D.G.A.F.']));
   assert.ok(pair.every(l=>moods.has(l.expression)&&l.text.length<=45&&l.text.trim()));
  }
 }
});

test('critical hull interrupts optional chatter once and rearms only after recovery',()=>{
 const {game,tick,advance}=flight();
 game.kills++;
 assert.equal(tick().kind,'first');
 game.player.hp=25;
 const call=tick(),opener=call.line.speaker;
 assert.equal(call.kind,'low');
 assert.notEqual(advance(3).line.speaker,opener);
 assert.equal(advance(30),null);
 game.player.hp=31;
 tick();
 game.player.hp=19;
 assert.equal(tick(),null);
 game.player.hp=55;
 assert.equal(tick().kind,'recovery');
 game.player.hp=24;
 assert.equal(tick().kind,'low');
 game.player.hp=0;
 assert.equal(tick(),null);
});

test('a restored loadout is quiet, and new drafts and trades react only after control returns',()=>{
 const {game,tick,advance}=flight({kills:200,build:['Glass Cannon'],ready:true});
 assert.equal(tick(),null);
 game.state='levelup';
 game.build.push('Missile Salvo');
 assert.equal(tick(),null);
 game.state='playing';
 assert.deepEqual(tick().pair,perkExchanges['MISSILE SALVO'][0]);
 advance(7);
 game.build.push('Critical Payload');
 assert.equal(tick(),null);
 advance(8);
 game.build.splice(1,1);
 game.build.push('REACTIVE PLATING');
 assert.deepEqual(tick().pair,perkExchanges['REACTIVE PLATING'][0]);
 advance(16);
 game.build.push('LV 5 · Awakened');
 game.player.evoTier=1;
 assert.equal(tick().kind,'evolution');
 advance(16);
 game.build.push('PATH · Nova');
 assert.equal(tick(),null);
});

test('rapid kills and full charge trigger on the event, never continuously',()=>{
 const {game,tick,advance}=flight({kills:2});
 game.kills+=3;
 tick();
 advance(5);
 game.kills+=3;
 assert.equal(tick(),null);
 game.kills+=3;
 assert.equal(tick().kind,'streak');
 advance(14);
 game.ready=true;
 assert.equal(tick().kind,'ready');
 assert.equal(advance(50),null);
});

test('a Survival kill credits the boss without scheduling a blocking scene, even with a pending perk',()=>{
 const {game,radio,tick,advance}=flight();
 const idle=()=>{};
 const sim={...game,runBanter:radio,survivalXP:()=>0,survival:{cinematics:[]},core:{id:'ember'},drill:null,
  creditKill(run){run.credited=true;},addShards:idle,addEnergy:idle,killEnergy:()=>1,
  roomTime:90,notify:idle,sfx:idle,supernovaBurst:idle,room:5,blackHole:null,roomType:'horde',
  CORE_TARGET_RANGE:500,onRelicKill:idle,level:1,stageXpCap:0,stageXpEarned:0,rand:()=>4,
  gainXP(){sim.state='levelup';}};
 runInNewContext(runtimeFile('combat/kills'),sim);
 sim.killEnemy({x:0,y:0,isMiniBoss:true,isBoss:true});
 assert.ok(sim.survival.credited);
 assert.equal(sim.saveAt,0);
 assert.deepEqual(sim.survival.cinematics,[]);
 game.state=sim.state;
 game.kills=sim.kills;
 assert.equal(tick(),null);
 game.build.push('Chain Lightning');
 game.state='playing';
 assert.equal(tick().kind,'boss');
 assert.equal(advance(4).kind,'perk');
 assert.equal(game.state,'playing');
});

test('the sector boss fits one exchange inside the existing collapse clock',()=>{
 const {game,tick,advance}=flight();
 game.state='collapse';
 game.finalBoss={isFinalBoss:true};
 assert.equal(tick().index,0);
 assert.equal(advance(1.22).index,1);
 assert.equal(advance(1.18),null);
 assert.equal(game.state,'collapse');
});

test('boss lines exhaust the pool before repeating and survive a pause without advancing',()=>{
 const {game,radio,tick,advance}=flight();
 const seen=new Set();
 for(let i=0;i<exchanges.boss.length;i++){
  radio.bossDefeated(game.player);
  const call=tick();
  seen.add(call.pair);
  game.state='paused';
  assert.equal(advance(10),null);
  game.state='playing';
  assert.equal(tick(),call);
  assert.equal(call.index,0);
  advance(5);
 }
 assert.equal(seen.size,exchanges.boss.length);
 radio.bossDefeated(game.player);
 assert.notEqual(tick().pair,[...seen].at(-1));
});

test('a cutscene, disabled radio or pilot change cannot leak a reply into later gameplay',()=>{
 const {game,radio,tick}=flight();
 for(const change of [{state:'cutscene'},{enabled:false},{player:{hp:80,maxHp:100}}]){
  radio.bossDefeated(game.player);
  assert.ok(tick());
  Object.assign(game,change);
  assert.equal(tick(),null);
  Object.assign(game,{state:'playing',enabled:true});
  assert.equal(tick(),null);
 }
});

test('HUD reuses the portrait, animates speech, holds a still face in reduced motion and hides on completion',()=>{
 let draws=0;
 const g={clearRect(){draws++;},fillRect(){}};
 const avatar={dataset:{},querySelector:()=>({getContext:()=>g})};
 const nodes={'b':{},'span':{},'.story-speaker-avatar':avatar};
 const panel={hidden:true,dataset:{},querySelector:k=>nodes[k]};
 const render=createBanterHud(panel);
 const [a,b]=exchanges.low[0];
 render({line:a,elapsed:0},false);
 assert.equal(panel.hidden,false);
 assert.equal(nodes.b.textContent,a.speaker);
 assert.equal(nodes.span.textContent,a.text);
 render({line:a,elapsed:.02},false);
 assert.equal(draws,1);
 render({line:a,elapsed:.3},false);
 assert.equal(draws,2);
 render({line:b,elapsed:0},true);
 render({line:b,elapsed:1},true);
 assert.equal(draws,3);
 assert.equal(avatar.dataset.expression,b.expression);
 assert.equal(panel.dataset.speaker,b.speaker);
 render(null,false);
 assert.equal(panel.hidden,true);
});
