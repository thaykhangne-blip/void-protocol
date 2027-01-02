// A bolt can only jump to a fresh target inside both the link and core ranges.
export function fireFlashAutoAttack(context,{target:first}){
 const {player,blackHole,enemies,sfx,withinCoreRange,dist,applyDamage,triggerRicochetChain,
  burst,addLightningArc,addEnergy}=context;
 const objective=blackHole&&!blackHole.inactive&&blackHole.hp>0&&withinCoreRange(player,blackHole)?blackHole:null;
 if(!first&&!objective)return;
 sfx('shoot_flash');
 const primary=first||objective;
 // Snapshot before the hit consumes the charge. Keep the normal hit tags for perks.
 const charged=player.ascension>=5&&player.charge>=100&&!context.omegaEcho;
 const boltDamage=player.damage*(charged?1.4:1);
 const bonusJumps=charged?2:0;
 const arcKind=charged?'charged':undefined;
 const color=charged?'#86dcff':'#ffe875';
 const spark=charged?'#c6efff':'#fff4a8';
 addLightningArc(player,primary,arcKind);
 const dealt=applyDamage(primary,boltDamage,color,true,'LIGHTNING');
 if(!first)return;
 const primaryWasCrit=!!first.lastHitWasCrit;
 if(player.voltageSpike&&first!==blackHole){
  const state=player.relicState??={};
  state.bolts=((state.bolts||0)+1)%4;
  if(!state.bolts)first.stunned=Math.max(first.stunned||0,.45*player.voltageSpike);
 }
 burst(first.x,first.y,spark,6);
 const hit=new Set([first]);
 const regularJumps=Math.min(5,3+(player.flashChainBonus||0)+(primaryWasCrit?(player.flashCritChainTargets||0):0));
 const chainCount=regularJumps+bonusJumps;
 const chainDamage=boltDamage*.72*(player.flashChainPower||1);
 const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));
 const surge=player.voidWeaponPassive==='thunderclap-protocol'?[.20,.25,.30,.35,.40][rank-1]:0;
 const jumpDamage=(index,crit)=>chainDamage*(crit?1+(player.flashCritChainBonus||0):1)*(1+Math.min(3,index+1)*surge);
 const onJump=(next,visited=hit,crit=primaryWasCrit)=>{
  next.flashUltVulnerabilityUntil=performance.now()+6000;
  if(next!==blackHole)burst(next.x,next.y,spark,5);
  visited.add(next);
  if(player.arcFlash)addEnergy(player.arcFlash);
  if(player.capacitorSurge&&crit&&next!==blackHole)next.stunned=Math.max(next.stunned||0,.5);
 };
 const nextTarget=(from,visited)=>{
  let next=null,range=200;
  for(const e of enemies){
   if(e.hp<=0||e.inactive||e.delusion>0||visited.has(e)||!withinCoreRange(player,e))continue;
   const distance=dist(e,from);
   if(distance<=range&&(!next||distance<range)){next=e;range=distance;}
  }
  if(objective&&objective.hp>0&&!visited.has(objective)){
   const distance=dist(objective,from);
   if(distance<range||(!next&&distance===range))next=objective;
  }
  return next;
 };
 let from=first;
 let relay=player.ascension>=5&&!context.omegaEcho&&dealt>0&&context.relayBolt;
 for(let n=0;n<chainCount;){
  const next=nextTarget(from,hit);
  // A relay can bridge a gap. Keep any unused jumps on the far side.
  if(!next&&relay){
   const landing=relay(first,{from,hit,onJump});
   relay=null;
   if(landing!==from){from=landing;continue;}
  }
  if(!next)break;
  addLightningArc(from,next,arcKind);
  const damage=jumpDamage(n,primaryWasCrit);
  applyDamage(next,damage,color,true,next===blackHole?'CHAIN LIGHTNING · SINGULAR CORE':'CHAIN LIGHTNING');
  onJump(next);
  from=next;
  n++;
 }
 // Even at the jump cap the bolt can still use its free relay.
 if(relay)relay(first,{from,hit,onJump});
 if(player.ricochet>0)triggerRicochetChain(from,from===first?boltDamage:chainDamage,color,'LIGHTNING RICOCHET',hit,arcKind);
 if(player.sideCannons){
  const count=Math.min(4,2*player.sideCannons);
  const sides=enemies.filter(e=>e.hp>0&&!e.inactive&&!(e.delusion>0)&&e!==first&&withinCoreRange(player,e)).sort((a,b)=>dist(a,player)-dist(b,player));
  for(let i=0;i<count&&i<sides.length;i++){
   const side=(i-(count-1)/2)*2,near=sides[i];
   if(near.hp<=0)continue;
   addLightningArc({x:player.x+side*10,y:player.y},near,arcKind);
   applyDamage(near,boltDamage*.35,color,true,'SIDE ARC');
   if(!charged)continue;
   // Each side bolt inherits the charge once. Only the main bolt spends relays.
   const visited=new Set([near]),crit=!!near.lastHitWasCrit;
   let origin=near;
   for(let j=0;j<bonusJumps;j++){
    const next=nextTarget(origin,visited);
    if(!next)break;
    addLightningArc(origin,next,arcKind);
    applyDamage(next,jumpDamage(j,crit)*.35,color,true,'SIDE ARC · CHAIN');
    onJump(next,visited,crit);
    origin=next;
   }
  }
 }
}
