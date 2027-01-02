import {titans} from './titans.js?v=5';

// Survival has its own clock and local save. Nothing in this module advances
// the campaign's room plan, story, delivery counters or world unlocks.
export const survivalKey='void_orb_survival_v1';
export const waveSeconds=30;
export const shopSeconds=18;
export const firstMarketAt=22;
export const waveAt=seconds=>1+Math.floor(seconds/waveSeconds);
export const clockText=seconds=>String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(Math.floor(seconds%60)).padStart(2,'0');
export const survivalScore=(run,seconds)=>Math.floor(seconds)*10+run.killScore+run.eventScore;
// Only earned milestones count. An unfinished wave and expired objectives pay nothing.
export function survivalFragments(run){
 return Math.max(0,run.wave-1)+2*(run.events||0)+5*(run.bosses||0);
}

export const eventNames={
 shop:'VOID MARKET',relay:'RESCUE BEACON',cache:'SALVAGE DROP',rush:'FRENZY',
 circuit:'SIGNAL RUN',bounty:'BOUNTY',storm:'STARFALL',ring:'CONTAINMENT',gauntlet:'METEOR HUNT'
};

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
 return {rewardId:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),wave:1,killScore:0,eventScore:0,combo:0,comboUntil:0,bestCombo:0,
  events:0,bosses:0,nextEvent:firstMarketAt,event:null,deck:['shop'],nextBoss:45,arrivals:0,bossDeck:[],notice:null};
}

// Keep wave one intact. Half of the extra growth arrives at three
// minutes. Hull and ATK continue climbing while DEF approaches 30%.
export function pressure(seconds){
 const minutes=seconds/60;
 const cleared=waveAt(seconds)-1;
 const late=Math.max(0,minutes-1);
 const growth=cleared/(cleared+6);
 const hull=7+minutes*3.15+minutes**2*.85+late**2*1.65+late**3*.55;
 const baseDamage=9+minutes*2.25+minutes**2*.23+late**2*.64;
 return {
  cap:Math.min(24,11+Math.floor(seconds/7)),
  batch:Math.min(6,2+Math.floor(seconds/32)),
  interval:Math.max(.65,2.35/(1+minutes*.45+late*.14)),
  hp:hull*(1+.5*growth),
  armor:30*growth,
  speed:Math.min(196,68+minutes*19),
  baseDamage, // Starfall and Containment keep their original hazard damage.
  damage:baseDamage*(1+.30*growth),
  eliteChance:cleared===0?0:Math.min(.46,.02+cleared*.042),
  interceptChance:Math.min(.80,cleared*.115),
  wardenHull:20+Math.min(10,Math.floor(cleared/2)*2)
 };
}

export function survivalVolley(wave){
 const progress=Math.min(1,(wave-1)/11);
 return {
  speed:1+progress*.62,
  tempo:1+progress*.58,
  shots:wave>=9?9:wave>=5?7:5
 };
}

const bosses=[
 {type:'DREAD WARDEN',pattern:'fan',art:7,color:'#ff94ec'},
 {type:'SOLAR TYRANT',pattern:'nova',art:4,color:'#ffbf61'},
 {type:'RIFT REAPER',pattern:'fork',art:5,color:'#91faff'}
];

// The next interval starts on arrival, even if an older boss delayed it.
export function bossInterval(seconds){
 return seconds>=300?30:seconds>=165?45:60;
}

export function nextBoss(run,enemies,random=Math.random){
 // Alternate new heavy hulls and the existing three-boss rotation.
 const arrival=run.arrivals??0;
 run.arrivals=arrival+1;
 if(arrival%2===0){
  const start=arrival/2%titans.length;
  for(let offset=0;offset<titans.length;offset++){
   const candidate=titans[(start+offset)%titans.length];
   if(!enemies.some(e=>e.hp>0&&e.pattern===candidate.pattern))return candidate;
  }
  return titans[start];
 }
 if(!run.bossDeck.length)run.bossDeck=bosses.map((_,i)=>i);
 const available=run.bossDeck.filter(i=>i!==run.lastBoss&&!enemies.some(e=>e.pattern===bosses[i].pattern));
 // If the last unused boss is still alive from the previous rotation,
 // keep it in the bag and substitute a different pattern this time.
 const choices=available.length?available:bosses.map((_,i)=>i)
  .filter(i=>i!==run.lastBoss&&!enemies.some(e=>e.pattern===bosses[i].pattern));
 const index=choices[Math.floor(random()*choices.length)];
 if(available.length)run.bossDeck.splice(run.bossDeck.indexOf(index),1);
 run.lastBoss=index;
 return bosses[index];
}

// Lock every lane before firing. The warning and collision paths use
// the exact same angles, including if a checkpoint interrupts the wind-up.
export function advanceBoss(e,dt,volley,aim,shots,damage=e.damage){
 const enraged=e.hp<=e.maxHp*.5;
 if(!e.salvo){
  e.cd-=dt*volley.tempo*(enraged?1.3:1);
  if(e.cd>0)return;
  const count=volley.shots+(enraged?2:0),angles=[];
  if(e.pattern==='nova'){
   for(let i=0;i<count*2;i++)angles.push(aim+Math.PI*i/count);
  }else if(e.pattern==='fork'){
   for(const side of [-1,1])for(let i=0;i<Math.ceil(count/2);i++){
    angles.push(aim+side*(.22+i*.15));
   }
   if(enraged)angles.push(aim);
  }else{
   for(let i=0;i<count;i++)angles.push(aim+(i-(count-1)/2)*.22);
  }
  e.salvo={left:.72,angles};
  return;
 }
 e.salvo.left-=dt;
 if(e.salvo.left>0)return;
 const speed=(e.pattern==='fork'?214:178)*volley.speed;
 for(const angle of e.salvo.angles){
  const dx=Math.cos(angle),dy=Math.sin(angle);
  shots.push({x:e.x+dx*e.r,y:e.y+dy*e.r,vx:dx*speed,vy:dy*speed,
   r:4,life:3,color:e.color,attack:e.pattern,launchLife:3,damage});
 }
 e.salvo=null;
 // Alternate a short follow-up and a full recovery below half HP.
 e.followUp=enraged&&!e.followUp;
 e.cd=e.followUp?.32:.81;
}

export function creditKill(run,seconds,enemy){
 run.combo=seconds<run.comboUntil?run.combo+1:1;
 run.bestCombo=Math.max(run.combo,run.bestCombo);
 run.comboUntil=seconds+4;
 if(enemy.isMiniBoss)run.bosses++;
 if(run.event?.kind==='bounty'||run.event?.kind==='gauntlet')run.event.count++;
 const base=enemy.isMiniBoss?500:enemy.isElite?90:25;
 const frenzy=run.event?.kind==='rush'?2:1;
 run.killScore+=Math.round(base*(1+Math.min(10,run.combo-1)*.1)*frenzy);
}

// Every bag opens with a new objective. Space out markets so a pilot
// always sees two or three encounters between visits after the first shop.
export function nextEncounter(run,random=Math.random){
 if(!run.deck.length){
  const pool=['circuit','bounty','storm','ring'];
  const draw=()=>pool.splice(Math.floor(random()*pool.length),1)[0];
  run.deck.push(draw());
  pool.push('relay','cache','rush');
  if(run.wave>=7)pool.push('gauntlet');
  while(pool.length){
   run.deck.push(draw());
   if(pool.length===5||pool.length===3||pool.length===0)run.deck.push('shop');
  }
 }
 return run.deck.shift();
}

export function encounterRules(kind,wave){
 const tier=Math.min(4,Math.floor((wave-1)/3));
 const duration={
  shop:shopSeconds-tier,cache:14-tier*1.5,relay:19-tier,
  rush:14+tier,circuit:19-tier,bounty:18-tier,gauntlet:22-tier,storm:12+tier,ring:12+tier
 }[kind];
 const event={kind,tier,duration,left:duration,held:0,count:0,r:40};
 switch(kind){
  case 'shop':event.r=106;break;
  case 'relay':event.r=82-6*tier;event.goal=4+tier*.5;break;
  case 'circuit':event.goal=3+Math.floor(tier/2);event.r=46-3*tier;break;
  case 'bounty':event.goal=8+tier*3;break;
  case 'gauntlet':event.goal=7+tier*3;event.strikes=[];event.pulse=1.5;break;
  case 'storm':event.strikes=[];event.pulse=1.5;break;
  case 'ring':event.r=210;event.pulse=3;break;
  case 'rush':event.haste=1.2+tier*.05;break;
 }
 return event;
}

// Warning circles remain fixed to the sector as the camera moves. All the
// impacts in a single salvo resolve together, dealing at most one hit.
export function advanceHazard(event,player,motion,dt,impact){
 const {tier}=event;
 event.pulse-=dt;
 if(event.kind==='ring'){
  const finalRadius=124-tier*13;
  event.r=finalRadius+(210-finalRadius)*event.left/event.duration;
  if(event.pulse<=0){
   event.pulse=3-tier*.24;
   if(Math.hypot(player.x-event.x,player.y-event.y)>event.r)impact();
  }
  return;
 }
 let hit=false;
 for(const strike of event.strikes){
  const armed=strike.left>0;
  strike.left-=dt;
  if(armed&&strike.left<=0&&Math.hypot(player.x-strike.x,player.y-strike.y)<=strike.r)hit=true;
 }
 if(hit)impact();
 if(event.strikes[0]?.left<=-.15)event.strikes.length=0;
 if(event.pulse>0||event.left<=1)return;
 const count=1+Math.floor(tier/2),angle=Math.atan2(motion.y,motion.x);
 for(let i=0;i<count;i++){
  const a=angle+(i===2?Math.PI/2:0),offset=i===0?0:105;
  event.strikes.push({x:player.x+Math.cos(a)*offset,y:player.y+Math.sin(a)*offset,r:50+tier*4,left:1});
 }
 event.pulse=2.35-tier*.29;
}

export function eventPoint(player,width,height,angle){
 const distance=Math.min(340,Math.min(width,height)*.39);
 return {x:player.x+Math.cos(angle)*distance,y:player.y+Math.sin(angle)*distance};
}

export function updateEvent(event,dt,inside){
 event.left=Math.max(0,event.left-dt);
 // The last kill can be credited immediately before the next clock tick.
 if((event.kind==='bounty'||event.kind==='gauntlet')&&event.count>=event.goal)return 'secured';
 if(!event.left)return event.kind==='storm'||event.kind==='ring'?'secured':'expired';
 if(event.kind==='circuit'&&inside)return ++event.count>=event.goal?'secured':'advance';
 if(event.kind==='cache'&&inside)return 'secured';
 if(event.kind==='relay'){
  const goal=event.goal??4;
  event.held=Math.max(0,Math.min(goal,event.held+dt*(inside?1:-.5)));
  if(event.held>=goal)return 'secured';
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
     (['storm','gauntlet'].includes(arena.run.event.kind)&&!Array.isArray(arena.run.event.strikes))||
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
