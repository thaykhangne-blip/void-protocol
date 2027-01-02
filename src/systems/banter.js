import {exchanges,perkExchanges,procedureCalls} from '../data/banter.js?v=3';

// This clock advances only in flight. No timers, dialogue state, save data or
// combat objects are written by the radio. A new pilot starts a clean session.
export function createRunBanter(random=Math.random){
 const bags=new Map();
 function draw(pool){
  let bag=bags.get(pool);
  if(!bag){bag={left:[],last:null};bags.set(pool,bag);}
  if(!bag.left.length){
   bag.left=pool.slice();
   // Leave the last pair at the end, outside the first draw of a new bag.
   if(bag.last)bag.left.push(...bag.left.splice(bag.left.indexOf(bag.last),1));
  }
  const count=bag.left.length-(bag.left.length===pool.length&&bag.last?1:0);
  const [pair]=bag.left.splice(Math.floor(random()*count),1);
  bag.last=pair;
  return pair;
 }

 let pilot,call,bossPilot,collapsedBoss,pendingPerk,low,charged,lastPerk,buildSize,tier,totalKills;
 let clock=0,quietUntil=0,lowUntil=0,perkUntil=0,streak=0,streakEnd=0;
 function reset(player,build,kills,ready){
  pilot=player;
  call=collapsedBoss=pendingPerk=null;
  if(bossPilot!==player)bossPilot=null;
  low=false;
  charged=ready;
  buildSize=build.length;
  lastPerk=build.at(-1);
  totalKills=kills;
  tier=player?.evoTier||0;
  clock=quietUntil=lowUntil=perkUntil=streak=streakEnd=0;
 }
 let sector;
 function start(kind,pool=exchanges[kind]){
  if(sector===0||sector===1)pool=procedureCalls[kind]||pool;
  const pair=draw(pool);
  call={kind,pair,index:0,line:pair[0],elapsed:0};
  if(kind==='low')lowUntil=clock+18;
  if(kind==='perk')perkUntil=clock+14;
  quietUntil=clock+12;
 }
 function tick(dt,{player,build,kills,ready,state,enabled,blocked,finalBoss,sector:world}){
  sector=world;
  if(!enabled||!player||player.hp<=0||state==='dead'){
   pilot=bossPilot=collapsedBoss=call=pendingPerk=null;
   return null;
  }
  if(player!==pilot)reset(player,build,kills,ready);
  const collapse=state==='collapse';
  if(blocked||(!collapse&&state!=='playing')){
   // Do not carry half a joke into a new room or a scripted conversation.
   if(['cutscene','portal','station','roomTransition'].includes(state))call=pendingPerk=null;
   return null;
  }
  clock+=dt;
  if(call){
   call.elapsed+=dt;
   const duration=call.kind==='boss'&&collapse?1.16:Math.max(1.85,.9+call.line.text.length*.048);
   if(call.elapsed>=duration){
    if(call.index===1)call=null;
    else{call.line=call.pair[++call.index];call.elapsed=0;}
   }
  }

  // Boss deaths can coincide with a draft. Deliver the exchange once control
  // returns. A sector boss has only the collapse animation before its outro.
  if(bossPilot===player||(collapse&&finalBoss&&finalBoss!==collapsedBoss)){
   bossPilot=null;
   if(collapse)collapsedBoss=finalBoss;
   start('boss');
  }
  if(collapse){
   if(call?.kind!=='boss')call=null;
   return call;
  }

  const hp=player.hp/player.maxHp;
  const danger=!low&&hp<=.25,healed=low&&hp>=.55;
  if(danger)low=true;
  if(healed)low=false;

  // All perk sources update the build, including same-size trades. Use the
  // last entry so a batch of drafts only earns one reaction on return.
  const latest=build.at(-1);
  const perk=(build.length>buildSize||build.length===buildSize&&latest!==lastPerk)
   &&typeof latest==='string'&&!/^(LV |PATH · )/.test(latest);
  const evolved=(player.evoTier||0)>tier;
  const full=ready&&!charged;
  const first=totalKills===0&&kills>0;
  if(kills>totalKills){
   if(clock>=streakEnd){streak=0;streakEnd=clock+4;}
   streak+=kills-totalKills;
  }
  const spree=streak>=6;
  if(spree)streak=0;
  lastPerk=latest;
  buildSize=build.length;
  tier=player.evoTier||0;
  charged=ready;
  totalKills=kills;

  // Hold at most one recent choice behind a higher-priority call.
  if(perk&&!evolved&&clock>=perkUntil)pendingPerk={name:latest,expires:clock+6};
  if(pendingPerk&&clock>pendingPerk.expires)pendingPerk=null;
  if(danger&&clock>=lowUntil)start('low');
  else if(healed&&(!call||call.kind==='low'))start('recovery');
  else if(!call){
   if(evolved)start('evolution');
   else if(pendingPerk){
    start('perk',perkExchanges[pendingPerk.name.toUpperCase()]);
    pendingPerk=null;
   }else if(clock>=quietUntil){
    if(first)start('first');
    else if(spree)start('streak');
    else if(full)start('ready');
   }
  }
  return call;
 }
 return {tick,bossDefeated(player){bossPilot=player;}};
}
