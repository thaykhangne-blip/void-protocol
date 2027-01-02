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
 const power=charged?1.4:1;
 const arcKind=charged?'charged':undefined;
 addLightningArc(player,primary,arcKind);
 const dealt=applyDamage(primary,player.damage*power,'#ffe875',true,'LIGHTNING');
 if(!first)return;
 const primaryWasCrit=!!first.lastHitWasCrit;
 if(player.voltageSpike&&first!==blackHole){
  const state=player.relicState??={};
  state.bolts=((state.bolts||0)+1)%4;
  if(!state.bolts)first.stunned=Math.max(first.stunned||0,.45*player.voltageSpike);
 }
 burst(first.x,first.y,'#fff4a8',6);
 const hit=new Set([first]);
 const regularJumps=Math.min(5,3+(player.flashChainBonus||0)+(primaryWasCrit?(player.flashCritChainTargets||0):0));
 const chainCount=regularJumps+(charged?2:0);
 const chainDamage=player.damage*.72*(player.flashChainPower||1);
 const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));
 const surge=player.voidWeaponPassive==='thunderclap-protocol'?[.20,.25,.30,.35,.40][rank-1]:0;
 const onJump=next=>{
  next.flashUltVulnerabilityUntil=performance.now()+6000;
  if(next!==blackHole)burst(next.x,next.y,'#fff4a8',5);
  hit.add(next);
  if(player.arcFlash)addEnergy(player.arcFlash);
  if(player.capacitorSurge&&primaryWasCrit&&next!==blackHole)next.stunned=Math.max(next.stunned||0,.5);
 };
 let from=first;
 let relay=player.ascension>=5&&!context.omegaEcho&&dealt>0&&context.relayBolt;
 for(let n=0;n<chainCount;){
  let next=null,range=200;
  for(const e of enemies){
   if(e.hp<=0||e.inactive||e.delusion>0||hit.has(e)||!withinCoreRange(player,e))continue;
   const distance=dist(e,from);
   if(distance<=range&&(!next||distance<range)){next=e;range=distance;}
  }
  if(objective&&objective.hp>0&&!hit.has(objective)){
   const distance=dist(objective,from);
   if(distance<range||(!next&&distance===range))next=objective;
  }
  // A relay can bridge a gap. Keep any unused jumps on the far side.
  if(!next&&relay){
   const landing=relay(first,{from,hit,onJump});
   relay=null;
   if(landing!==from){from=landing;continue;}
  }
  if(!next)break;
  addLightningArc(from,next,arcKind,n+1);
  const damage=chainDamage*power*(primaryWasCrit?1+(player.flashCritChainBonus||0):1)*(1+Math.min(3,n+1)*surge);
  applyDamage(next,damage,'#ffe875',true,next===blackHole?'CHAIN LIGHTNING · SINGULAR CORE':'CHAIN LIGHTNING');
  onJump(next);
  from=next;
  n++;
 }
 // Even at the jump cap the bolt can still use its free relay.
 if(relay)relay(first,{from,hit,onJump});
 if(player.ricochet>0)triggerRicochetChain(from,from===first?player.damage:chainDamage,'#ffe875','LIGHTNING RICOCHET',hit);
 if(player.sideCannons){
  const count=Math.min(4,2*player.sideCannons);
  const sides=enemies.filter(e=>e.hp>0&&!e.inactive&&!(e.delusion>0)&&e!==first&&withinCoreRange(player,e)).sort((a,b)=>dist(a,player)-dist(b,player));
  for(let i=0;i<count&&i<sides.length;i++){
   const side=(i-(count-1)/2)*2,near=sides[i];
   addLightningArc({x:player.x+side*10,y:player.y},near);
   applyDamage(near,player.damage*.35,'#ffe875',true,'SIDE ARC');
  }
 }
}
