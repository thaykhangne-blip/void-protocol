// Combat events for exclusive perks. Counters live on the pilot so pausing
// and saving preserve progress. Secondary hits use tags, never fake shots.
function relicState(){
 return player.relicState??={};
}

function relicPulse(origin,radius,power,color,tag){
 ultFx.push({type:'shockwave',x:origin.x,y:origin.y,r:4,maxR:radius,life:.3,max:.3,color});
 burst(origin.x,origin.y,color,9);
 const damage=player.damage*power;
 for(const e of enemies){
  if(e.hp>0&&dist(origin,e)<=radius)applyDamage(e,damage,color,false,tag);
 }
 if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(origin,blackHole)<=radius){
  applyDamage(blackHole,damage,color,false,tag);
 }
}

function igniteFromRelic(e){
 e.burn=Math.max(e.burn||0,3);
 e.burnDps=Math.max(e.burnDps||0,8*(player.burnMult||1));
 burst(e.x,e.y,'#ff934a',5);
}

function burningFireball(e){
 if(!(e.burn>0))return;
 if(player.crownOfCinders&&e.lastHitWasCrit)e.burnStacks=Math.max(e.burnStacks||0,2);
 if(!player.kindledEngine)return;
 const state=relicState();
 state.embers=((state.embers||0)+1)%4;
 if(state.embers===0)relicPulse(e,72,.5*player.kindledEngine,'#ff9c65','KINDLED ENGINE');
}

function arrowChill(e){
 const state=relicState();
 let stacks=1;
 if(player.crystalResonance){
  state.arrows=((state.arrows||0)+1)%3;
  if(!state.arrows)stacks+=player.crystalResonance;
 }
 e.frostStacks=(e.frostStacks||0)+stacks;
 e.slow=Math.max(e.slow||0,player.frostSlowDuration||1.6);
 e.iced=true;
 if(e.frostStacks<5)return false;
 e.frostStacks=0;
 const fresh=!(e.frozen>0);
 e.frozen=Math.max(e.frozen||0,1.25);
 e.slow=Math.max(e.slow,1.25);
 if(fresh){
  if(player.rimePlating)state.rime=true;
  if(player.blueHour&&!(state.blueCd>0)){
   state.blueCd=1;
   addEnergy(2*player.blueHour);
  }
 }
 return true;
}

function freezeWard(){
 for(const e of enemies){
  if(e.hp<=0||dist(player,e)>120)continue;
  e.frozen=Math.max(e.frozen||0,2);
  e.slow=Math.max(e.slow||0,2);
  e.iced=true;
 }
 skillFx.push({type:'frostPulse',x:player.x,y:player.y,radius:120,life:.4,max:.4,color:'#98f3ff'});
}

function relicProtection(amount){
 const state=player.relicState;
 if(!state||amount<=0)return amount;
 if(core.id==='elemental'&&player.chromaticShell&&state.shell&&player.elementalEmpowerTimer>0){
  state.shell=false;
  burst(player.x,player.y,'#ff8bde',14);
  player.inv=Math.max(player.inv||0,.25);
  return 0;
 }
 if(core.id==='frost'&&player.rimePlating&&state.rime){
  state.rime=false;
  burst(player.x,player.y,'#adfaff',6);
  return amount*(1-.15*player.rimePlating);
 }
 if(core.id==='nature'&&player.pollenArmor&&state.pollen){
  state.pollen=false;
  burst(player.x,player.y,'#aaff8b',6);
  return amount*(1-.12*player.pollenArmor);
 }
 return amount;
}

function applyBladeBleed(e,stacks){
 e.bleedStacks=Math.min(3,(e.bleedStacks||0)+stacks);
 e.bleedDuration=3;
 e.bleedDps=Math.max(e.bleedDps||0,player.damage*.35);
 if(!(e.bleedTick>0))e.bleedTick=.5;
}

function tickBladeBleed(e,dt){
 e.bleedDuration=Math.max(0,e.bleedDuration-dt);
 const frenzy=player.vengeanceBloodFrenzy&&player.hp<player.maxHp*.5;
 e.bleedTick=(e.bleedTick??.5)-dt*(frenzy?2:1);
 if(e.bleedTick<=0){
  const damage=(e.bleedDps||0)*.5*Math.max(1,e.bleedStacks||1);
  if(damage>0&&e.hp>0){
   applyDamage(e,damage,'#ff304f',false,'BLEED');
   burst(e.x,e.y,'#ff304f',10);
   burst(e.x+rand(-4,4),e.y+rand(-4,4),'#ffd3dc',4);
  }
  e.bleedTick+=.5;
 }
 if(!e.bleedDuration){e.bleedStacks=0;e.bleedDps=0;}
}

function crimsonBladeHit(e){
 applyBladeBleed(e,player.redlineInstinct&&player.hp<player.maxHp*.5?2:1);
 if(player.ironOath&&e.bleedStacks===3&&!(relicState().oathCd>0)){
  relicState().oathCd=1;
  grantVengeanceShield(3*player.ironOath);
  burst(player.x,player.y,'#ff8391',4);
 }
}

function onRelicKill(e){
 if(core.id==='ember'&&player.ignitionCascade&&e.burn>0){
  const state=relicState();
  state.ignitions=((state.ignitions||0)+1)%3;
  if(!state.ignitions){
   const targets=enemies.filter(t=>t!==e&&t.hp>0&&dist(t,e)<=140);
   targets.sort((a,b)=>dist(a,e)-dist(b,e));
   for(const t of targets.slice(0,3))igniteFromRelic(t);
  }
 }
 if(core.id==='frost'&&e.frozen>0){
  if(player.frostGlacierHeart)player.frostEmergencyCooldown=Math.max(0,(player.frostEmergencyCooldown||0)-2);
  if(player.shardstorm)relicPulse(e,90,1.1,'#b9fbff','SHARDSTORM');
 }
 if(core.id==='vengeance'&&player.bloodMoon&&e.bleedDuration>0){
  for(const t of enemies){
   if(t===e||t.hp<=0||dist(e,t)>90)continue;
   applyBladeBleed(t,2);
   burst(t.x,t.y,'#ff526b',4);
  }
 }
}

function onRelicDash(x,y){
 if(core.id==='nature'&&player.natureCanopy){
  for(const d of natureDrones){
   if(d.hp<=0||d.hp>=d.maxHp)continue;
   d.hp=Math.min(d.maxHp,d.hp+d.maxHp*.2);
   burst(d.x,d.y,'#96ffe2',6);
  }
 }else if(core.id==='flash'&&player.liveWire){
  const t=nearestRelicTarget(player,170);
  if(!t)return;
  addLightningArc(player,t,'shock');
  applyDamage(t,player.damage*1.2,'#fff399',false,'LIVE WIRE');
  if(t!==blackHole)t.stunned=Math.max(t.stunned||0,.6);
 }else if(core.id==='frost'&&player.winterPulse){
  relicPulse(player,90,.6*player.winterPulse,'#91eaff','WINTER PULSE');
  for(const e of enemies){
   if(e.hp<=0||dist(player,e)>90)continue;
   if(e.slow>0)e.frozen=Math.max(e.frozen||0,1);
   e.slow=Math.max(e.slow||0,player.frostSlowDuration||1.6);
   e.iced=true;
  }
 }else if((core.id==='ember'&&player.scorchingWake)||(core.id==='vengeance'&&player.vengeanceCrimsonMomentum)){
  for(const e of enemies){
   if(e.hp<=0||pointSegmentDistance(e.x,e.y,x,y,player.x,player.y)>player.r+e.r)continue;
   if(core.id==='ember'){
    igniteFromRelic(e);
    applyDamage(e,player.damage*.65*player.scorchingWake,'#ff9245',false,'SCORCHING WAKE');
   }else if(e.bleedDuration>0){
    applyDamage(e,player.damage*1.2,'#ff536e',false,'CRIMSON MOMENTUM');
    grantVengeanceShield(5);
   }
  }
 }
}

function nearestRelicTarget(origin,range){
 let next=null;
 for(const e of enemies){
  if(e===origin||e.hp<=0||e.inactive)continue;
  const distance=dist(origin,e);
  if(distance<=range){next=e;range=distance;}
 }
 if(blackHole&&blackHole!==origin&&!blackHole.inactive&&blackHole.hp>0&&dist(blackHole,origin)<=range)next=blackHole;
 return next;
}

function echoLumox(origin){
 const target=nearestRelicTarget(origin,220)||origin;
 if(target.hp<=0)return;
 burst(target.x,target.y,'#ffb5e2',6);
 applyDamage(target,player.damage*.35*player.coreResonance,'#ffc3eb',false,'LUMOX ECHO');
}
