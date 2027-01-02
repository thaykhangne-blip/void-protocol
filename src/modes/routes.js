import {eventNames} from './survival.js?v=11';

const missions={
 singularity:['SINGULARITY HUNT','void','Destroy the Singularity'],
 horde:['HOSTILE SWARM','rapid'],ambush:['AMBUSH','missiles'],
 survival:['LAST STAND','clock'],defense:['SHIP DEFENSE','shield'],
 cargo:['CARGO RUN','cube'],escort:['SHIP ESCORT','wing','Protect the ship for 5 stops'],
 multiObjective:['BEACON CONTROL','target'],
 lockdown:['KEY HUNT','lock','Find 3 keys in the maze'],
 challenge:['ELITE CONTRACT','skull'],
 storm:[eventNames.storm,'fire'],ring:[eventNames.ring,'magnet']
};
const stations={
 shop:['VOID MARKET','shop','Buy perks and repairs','#ffcf75'],
 heal:['REPAIR GATE','repair','Restore 40% of Max HP','#74ffbf'],
 upgrade:['RELIC LAB','star','Choose a free perk','#9aaaff'],
 forge:['VOID FORGE','forge','Upgrade your perks','#ffa77e'],
 exchange:['PERK EXCHANGE','exchange','Trade a perk','#c49eff'],
 event:['ANOMALY','unknown','Choose Void Shards or energy','#ff98d7']
};
const campaignPools=[
 ['horde','survival','cargo','defense','singularity'],
 ['defense','storm','horde','cargo','ambush','survival','singularity'],
 ['escort','ring','multiObjective','ambush','storm','defense','cargo'],
 ['multiObjective','lockdown','escort','storm','challenge','ring','ambush'],
 ['lockdown','challenge','multiObjective','ring','escort','storm','cargo','defense']
];
export const threatNames=['LOW','GUARDED','ELEVATED','HIGH','EXTREME'];
export const routeTier=step=>Math.min(4,Math.floor((step-1)/4));

// The chart and the live arena use the same targets, even on a resumed run.
export function campaignRules(kind,step,world){
 const tier=routeTier(step);
 const rules={tier,target:8+step+2*world,duration:18+4*tier,deliveries:3+tier};
 if(kind==='ambush')rules.target+=4;
 if(kind==='defense')rules.duration+=4;
 if(kind==='multiObjective'){rules.target=3;rules.duration=3;}
 if(kind==='challenge'){
  rules.target=5+2*tier+world;
  rules.modifier={name:'OVERCHARGED',enemyHp:1+.08*tier,enemyDamage:1+.06*tier,bonusShards:50+5*step};
 }
 return rules;
}

function describe(kind,step,world){
 const rules=campaignRules(kind,step,world);
 const {target,duration}=rules;
 switch(kind){
  case 'horde':return 'Defeat '+target+' enemies';
  case 'ambush':return 'Defeat '+target+' flanking enemies';
  case 'challenge':return 'Defeat '+target+' shielded elites';
  case 'multiObjective':return `Capture ${target} beacons · ${duration}s each`;
  case 'cargo':return 'Deliver '+rules.deliveries+' shipments';
  case 'defense':return 'Guard the ship for '+duration+'s';
  case 'survival':return 'Survive for '+duration+'s';
  case 'storm':return 'Dodge impacts for '+duration+'s';
  case 'ring':return 'Stay in the ring for '+duration+'s';
  default:return missions[kind][2];
 }
}

function stop(service){
 const [label,icon,benefit,color]=stations[service];
 return {service,label,icon,benefit,color};
}

export function routeChoices({step,world=0,previous,boss,hasPerks=true,canForge=()=>true,canRepair=true}){
 const recovery=canRepair?'heal':'event';
 if(boss){
  const mission=step===20?'finalboss':'miniboss';
  return ['shop',recovery].map((service,lane)=>({
   lane,mission,...stop(service),destination:boss,desc:step===20?'Defeat the final boss':'Defeat the miniboss and destroy the Singularity'
  }));
 }
 const tier=routeTier(step);
 // A route changes the next junction. Stations follow a separate rotation so
 // a pilot can plan for the next market regardless of their combat choices.
 const pool=campaignPools[tier];
 const offset=step-2+(previous?.lane??0)*2+world;
 const choices=pool.slice(offset%pool.length).concat(pool.slice(0,offset%pool.length))
  .filter(name=>name!==previous?.mission);
 const index=step-2-Math.floor((step-1)/5);
 let service=['shop',recovery,'forge','event','exchange','upgrade'][index%6];
 if((service==='forge'&&(!hasPerks||!canForge()))||(service==='exchange'&&!hasPerks))service='upgrade';
 return choices.slice(0,3).map((mission,lane)=>{
  const [destination,icon]=missions[mission],risk=lane===2;
  const desc=describe(mission,step,world);
  const contract=mission==='challenge'?campaignRules(mission,step,world).modifier.bonusShards:0;
  const bonus=[10+5*tier,0,30+10*tier][lane];
  const gate={mission,lane,destination,desc,bonus,contract,risk};
  if(lane===1)return {...gate,...stop(service)};
  return {...gate,label:destination,icon,color:risk?'#ff8579':'#72edff',
   benefit:risk?'25% faster spawns':'Standard spawns'};
 });
}
