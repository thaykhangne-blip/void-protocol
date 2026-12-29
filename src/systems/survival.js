// Survival has its own clock and local save. Nothing in this module advances
// the campaign's room plan, story, delivery counters or world unlocks.
export const survivalKey='void_orb_survival_v1';
export const waveSeconds=30;
export const shopSeconds=18;
export const waveAt=seconds=>1+Math.floor(seconds/waveSeconds);
export const clockText=seconds=>String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(Math.floor(seconds%60)).padStart(2,'0');
export const survivalScore=(run,seconds)=>Math.floor(seconds)*10+run.killScore+run.eventScore;
export const eventNames={shop:'VOID MARKET',relay:'RESCUE BEACON',cache:'SALVAGE DROP',rush:'FRENZY'};

// Cost to leave each level. The first upgrade takes four ordinary drops.
// Once XP per kill stops growing, keep a steady increase for endless waves.
const levelCosts=[
 44,80,104,132,164,
 198,234,272,312,354,
 398,444,492,542,594,
 648,704,762,822,884
];
export function survivalXPRequired(level){
 return levelCosts[level-1]??levelCosts.at(-1)+(level-levelCosts.length)*60;
}

export function newSurvival(){
 return {wave:1,killScore:0,eventScore:0,combo:0,comboUntil:0,bestCombo:0,
  events:0,bosses:0,nextEvent:22,event:null,deck:['shop'],bossPending:false,notice:null};
}

// Spawns remain time-based even if the pilot avoids fights. Once density,
// approach speed and fire rate reach their limits, hull and damage keep rising.
export function pressure(seconds){
 const minutes=seconds/60;
 const cleared=waveAt(seconds)-1;
 // Offset the extra XP from denser packs after the opening four waves.
 const late=Math.max(0,minutes-2);
 return {
  cap:Math.min(24,11+Math.floor(seconds/11)),
  batch:Math.min(6,2+Math.floor(seconds/45)),
  interval:Math.max(.65,2.35/(1+minutes*.28)),
  hp:7+minutes*3.15+minutes**2*.85+late**2*1.7+late**3*.45,
  speed:Math.min(182,68+minutes*15),
  damage:9+minutes*2.25+minutes**2*.19+late**2*.4,
  eliteChance:cleared===0?0:Math.min(.36,.015+cleared*.026),
  interceptChance:Math.min(.65,cleared*.08),
  wardenHull:16+Math.min(8,Math.floor(cleared/3)*2)
 };
}

// Only the cooldown between attacks shortens. Artillery telegraphs and
// rammer wind-ups always retain their full dodge window.
export function survivalVolley(wave){
 const progress=Math.min(1,(wave-1)/14);
 return {
  speed:1+progress*.55,
  tempo:1+progress*.42,
  shots:wave>=9?9:wave>=6?7:5
 };
}

export function creditKill(run,seconds,enemy){
 run.combo=seconds<run.comboUntil?run.combo+1:1;
 run.bestCombo=Math.max(run.combo,run.bestCombo);
 run.comboUntil=seconds+4;
 if(enemy.isMiniBoss)run.bosses++;
 const base=enemy.isMiniBoss?500:enemy.isElite?90:25;
 const frenzy=run.event?.kind==='rush'?2:1;
 run.killScore+=Math.round(base*(1+Math.min(10,run.combo-1)*.1)*frenzy);
}

// After the opening market, a shuffled bag gives every encounter
// a turn, with a second market midway through each rotation.
export function nextEncounter(run,random=Math.random){
 if(!run.deck.length){
  const pool=['relay','cache','rush'];
  while(pool.length)run.deck.push(pool.splice(Math.floor(random()*pool.length),1)[0]);
  run.deck.splice(1,0,'shop');
  run.deck.push('shop');
 }
 return run.deck.shift();
}

export function eventPoint(player,width,height,angle){
 const distance=Math.min(340,Math.min(width,height)*.39);
 return {x:player.x+Math.cos(angle)*distance,y:player.y+Math.sin(angle)*distance};
}

export function updateEvent(event,dt,inside){
 event.left=Math.max(0,event.left-dt);
 if(!event.left)return 'expired';
 if(event.kind==='cache'&&inside)return 'secured';
 if(event.kind==='relay'){
  event.held=Math.max(0,Math.min(4,event.held+dt*(inside?1:-.5)));
  if(event.held>=4)return 'secured';
 }
 return 'active';
}

export function canTrade(event,player,charging){
 return event?.kind==='shop'&&event.left>0&&!charging&&
  Math.hypot(player.x-event.x,player.y-event.y)<=event.r;
}

export function recordSurvival(data,result){
 return {bestScore:Math.max(data.bestScore,result.score),longest:Math.max(data.longest,result.time),
  recent:[result,...data.recent].slice(0,5),checkpoint:null};
}

export function readSurvival(raw){
 const empty={bestScore:0,longest:0,recent:[],checkpoint:null};
 try{
  const data=JSON.parse(raw);
  if(!data)return empty;
  const {bestScore,longest,recent,checkpoint}=data;
  if(Number.isFinite(bestScore))empty.bestScore=Math.max(0,bestScore);
  if(Number.isFinite(longest))empty.longest=Math.max(0,longest);
  if(Array.isArray(recent))empty.recent=recent.filter(row=>row&&Number.isFinite(row.time)&&Number.isFinite(row.score)).slice(0,5);
  if(checkpoint?.version===1&&typeof checkpoint.payload==='string'&&Number.isFinite(checkpoint.time)&&
     Number.isFinite(checkpoint.score)&&Number.isFinite(checkpoint.level))empty.checkpoint=checkpoint;
 }catch{ /* A damaged Survival slot must never block startup. */ }
 return empty;
}

// Keep enemy references intact for pierce lists, homing, traps, drones and
// Black Sun. JSON alone would clone targets and erase captured-enemy sets.
export function packArena(arena){
 const indices=new Map(arena.enemies.map((enemy,i)=>[enemy,i]));
 return JSON.stringify(arena,function(key,value){
  if(this!==arena.enemies&&indices.has(value))return {$enemy:indices.get(value)};
  if(value===Infinity)return {$infinite:true};
  if(value instanceof Set)return {$set:[...value]};
  return value;
 });
}

export function unpackArena(payload){
 const arena=JSON.parse(payload);
 if(!arena?.player||!(arena.player.hp>0)||!arena.run||!Array.isArray(arena.run.deck)||
    !Number.isFinite(arena.roomTime)||!arena.camera||!arena.roomCombatStats||!arena.companionCombatState||
    !['enemies','build','coreEvolutionQueue','enemyShots','bullets','lasers','xpDrops','elementalSummons',
      'skillMissiles','skillFx','ultFx','featherTraps','environmentHazards'].every(k=>Array.isArray(arena[k]))||
    (arena.run.event&&(!Object.hasOwn(eventNames,arena.run.event.kind)||
     (arena.run.event.kind==='shop'&&!Array.isArray(arena.run.event.stock)))))throw Error('Invalid Survival save');
 function relink(value){
  if(!value||typeof value!=='object')return value;
  if(value.$infinite===true)return Infinity;
  if(Number.isInteger(value.$enemy))return arena.enemies[value.$enemy];
  if(Array.isArray(value.$set))return new Set(value.$set.map(relink));
  for(const key of Object.keys(value))value[key]=relink(value[key]);
  return value;
 }
 return relink(arena);
}
