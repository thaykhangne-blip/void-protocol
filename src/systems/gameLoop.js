// GAME LOOP MODULE
// Source fragment consumed by scripts/build.js. Do not import directly.
// update() and frame() share the runtime lexical closure by design.

function updateAetherBeamQueue(dt){
 if(state!=='playing'||core?.id!=='nova'||!player?.aetherBeamQueue?.length)return;
 const ray=nextAetherBeam(player,dt,combatVisuals.time,getPrimaryAttackTarget,movement.fire?.held?movement.fire:null);
 if(!ray)return;
 const {x,y,ux,uy,length,damage}=ray;
 sfx('aether_beam');
 skillFx.push({type:'aetherTwinBeam',x1:x,y1:y,x2:x+ux*length,y2:y+uy*length,life:.22,max:.22,color:'#ffe7a0'});
 // Every beam pierces once per enemy. A hit by one emitter never consumes
 // the next emitter's hit, even if both choose the same enemy.
 for(const t of [...enemies,blackHole]){
  if(!inAetherBeam(ray,t))continue;
  applyDamage(t,damage,'#ffe7a0',true,'AETHER TWIN BEAM');
  if(t!==blackHole&&!t.isMiniBoss&&!t.isFinalBoss&&!t.isBoss&&!['boss','miniboss','warden'].includes(t.role)){
   const knock=Math.min(38,14+damage*.025),d=Math.hypot(t.x-x,t.y-y)||1;
   t.x+=(t.x-x)/d*knock;t.y+=(t.y-y)/d*knock;
   t.stunned=Math.max(t.stunned||0,.5);
  }
  burst(t.x,t.y,'#ffe7a0',5);
 }
}

function advanceLightningArcs(dt){
 for(const arc of lightningArcs)arc.life-=dt;
 compactEffectsByLife(lightningArcs);
}

// A shatter or burning explosion can kill an enemy earlier in the array.
// Resolve those kills before cleanup so their XP and triggers aren't lost.
function resolveDefeatedEnemies(){
 let repeat;
 do{
  repeat=false;
  for(const e of enemies){
   if(!(e.hp<=0)||e.dead)continue;
   e.dead=true;
   killEnemy(e);
   repeat=true;
  }
 }while(repeat);
 enemies=enemies.filter(e=>e.hp>0);
}

function update(dt){

 if(ultimateCinematic){
  // A basic attack or E fired just before Q must finish during the charge.
  if(core?.id==='flash')advanceLightningArcs(dt);
  ultimateCinematic.timer-=dt;
  if(ultimateCinematic.timer<=0){
   endUltimateCinematic();
   resolveUltimateCast();
  }
  return;
 }
 // Keep short presentation-only effects alive while gameplay is paused for the level-up reveal.
 if(state==='levelupIntro'){
  for(const star of stars){star.y+=((star.s===1?24:46)+(star.p%2)*7)*dt;star.x-=(((star.s===1?24:46)+(star.p%2)*7)*.13)*dt;if(star.y>H+2){star.y=-2;star.x=Math.random()*W;}if(star.x<-2)star.x=W+2;}
  for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;p.life-=dt;}
  compactEffectsByLife(particles);
  for(const fx of skillFx){fx.life-=dt;}
  compactEffectsByLife(skillFx);
  return;
 }
 // Drift the starfield while the Explorer is in flight. Nearby/brighter stars move faster to create depth.
 if(player&&!reducedMotion.matches&&['playing','portal','collapse','portalTransition','roomTransition'].includes(state)){
  for(const star of stars){
   const speed=state==='playing'?(star.s===1?2:5):(star.s===1?24:46)+(star.p%2)*7;
   star.y+=speed*dt;
   star.x-=speed*.13*dt;
   if(star.y>H+2){star.y=-2;star.x=Math.random()*W;}
   if(star.x<-2)star.x=W+2;
  }
 }
 if(blackHole)updateElementalEffects(blackHole,dt);
 if(player)player.eventideHealTimer=2.5;
 if(elementalSummons.length&&player&&state==='playing'){for(const d of elementalSummons){d.lifeTimer=Math.max(0,(d.lifeTimer??12)-dt);d.buffTimer=Math.max(0,(d.buffTimer||0)-dt);if(d.lifeTimer<=0)continue;d.angle=(d.angle||0)+dt*.8;const orbit=38+(d.slot||0)*5,targetX=player.x+Math.cos(d.angle)*orbit,targetY=player.y+Math.sin(d.angle)*orbit;d.x+=(targetX-d.x)*Math.min(1,dt*5);d.y+=(targetY-d.y)*Math.min(1,dt*5);d.attackTimer-=dt;if(d.attackTimer<=0){const target=getPriorityTarget(d,CORE_TARGET_RANGE)||getPriorityTarget(d,Infinity);if(target){const angle=Math.atan2(target.y-d.y,target.x-d.x),rate=d.buffTimer>0?d.fireRateMult:1,baseDamage=player.damage*.42*(d.damageMult||1);d.attackTimer=Math.max(.12,1/((player.fireRate||1)*rate));if(d.coreId==='flash'){let from=d;const hit=new Set();for(let n=0;n<3;n++){const preferred=n===0&&target&&withinCoreRange(d,target)&&!hit.has(target)?target:null;const next=preferred||(enemies.filter(e=>e.hp>0&&!hit.has(e)&&withinCoreRange(d,e)&&dist(from,e)<RICOCHET_LINK_RANGE).sort((a,b)=>dist(from,a)-dist(from,b))[0]||(!hit.has(blackHole)&&blackHole&&!blackHole.inactive&&blackHole.hp>0&&withinCoreRange(d,blackHole)&&dist(from,blackHole)<RICOCHET_LINK_RANGE?blackHole:null));if(!next)break;addLightningArc(from,next);applyDamage(next,baseDamage*(n===0?1:.58),'#ffe875',true,'MINI-CORE CHAIN LIGHTNING');if(next!==blackHole)burst(next.x,next.y,'#fff4a8',5);hit.add(next);from=next;}}else if(d.coreId==='nature'){const vineTarget=getPriorityTarget(d,CORE_TARGET_RANGE)||((blackHole&&!blackHole.inactive&&blackHole.hp>0&&withinCoreRange(d,blackHole))?blackHole:null);if(vineTarget){skillFx.push({type:'natureVine',x:d.x,y:d.y,tx:vineTarget.x,ty:vineTarget.y,life:.24,max:.24,radius:8,color:'#70e58a'});applyDamage(vineTarget,baseDamage,'#70e58a',true,'MINI-CORE VINE STRIKE');if(vineTarget!==blackHole){vineTarget.bound=Math.max(vineTarget.bound||0,2);vineTarget.vineBound=Math.max(vineTarget.vineBound||0,2);}burst(vineTarget.x,vineTarget.y,'#aaffb2',6);}}else if(d.coreId==='frost'||d.coreId==='ember'){const isFrost=d.coreId==='frost',color=isFrost?'#5bdcff':'#ff743d';bullets.push({x:d.x,y:d.y,vx:Math.cos(angle)*(isFrost?360:330),vy:Math.sin(angle)*(isFrost?360:330),r:isFrost?4:4.5,damage:baseDamage,color,el:isFrost?'FROST':'FIRE',type:isFrost?'ice':'fire',life:2.2,rangeLeft:760,pierce:0,hitEnemies:[],elementalSummon:true,sourceCore:d.coreId});}}}}elementalSummons=elementalSummons.filter(d=>d.lifeTimer>0);}
 if(roomTransition){
  const transition=roomTransition;transition.elapsed+=dt;
  if(transition.phase==='out'&&transition.elapsed>=transition.fadeOut){
   transition.phase='in';transition.elapsed=0;transition.callback?.();
  }else if(transition.phase==='in'&&transition.elapsed>=transition.fadeIn){roomTransition=null;}
  return;
 }
 if(state==='portalTransition'&&portalTransition&&player){
  const transition=portalTransition;
  transition.elapsed=Math.min(transition.duration,transition.elapsed+dt);
  for(const portal of portals){portal.pulse=(portal.pulse||0)+dt;portal.age=(portal.age||0)+dt;}
  const travel=Math.max(0,Math.min(1,transition.elapsed/transition.travelDuration)),ease=travel*travel*(3-2*travel);
  if(!transition.coreEnteredPortal&&transition.elapsed>=transition.travelDuration){const edges=['top','bottom','left','right'],edge=edges[Math.floor(Math.random()*edges.length)],pad=(player.r||12)+24;player.portalEntryEdge=edge;player.x=edge==='left'?-pad:edge==='right'?W+pad:W/2;player.y=edge==='top'?-pad:edge==='bottom'?H+pad:H/2;player.portalArrival=null;player.portalDeparture=null;transition.coreEnteredPortal=true;}else if(!transition.coreEnteredPortal){player.x=transition.startX+(transition.x-transition.startX)*ease;player.y=transition.startY+(transition.y-transition.startY)*ease;}
  if(transition.elapsed>=transition.duration){
   transition.hold+=dt;
   if(transition.hold>=.12){const destination=transition.type,portalData=transition.portalData;portalTransition=null;enterPortal(destination,portalData);last=performance.now();}
  }
  return;
 }
 updateDamageTexts(dt);if(state==='playing')updateCompanionCombat(dt);if(player?.dashMomentumTimer>0)player.dashMomentumTimer=Math.max(0,player.dashMomentumTimer-dt);if(player?.voidWeaponBloodTimer>0)player.voidWeaponBloodTimer=Math.max(0,player.voidWeaponBloodTimer-dt);if(player&&core&&state==='playing'&&(player.pulseAura||0)>0){const pulseRank=Math.min(8,Math.ceil(player.pulseAura/24));player.pulseTimer=(player.pulseTimer||0)-dt;if(player.pulseTimer<=0){player.pulseTimer=2.25;const radius=80+pulseRank*10,pulseDamage=player.damage*(.38+(pulseRank-1)*.10),pulseColor=core.color||'#72f6ff';skillFx.push({type:'pulseReactor',x:player.x,y:player.y,life:.48,max:.48,radius,color:pulseColor});burst(player.x,player.y,pulseColor,Math.min(18,7+pulseRank));for(const target of enemies){if(target.hp>0&&dist(player,target)<=radius+(target.r||0)){applyDamage(target,pulseDamage,pulseColor,true,'PULSE REACTOR');burst(target.x,target.y,pulseColor,3);}}if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(player,blackHole)<=radius+(blackHole.r||0)){applyDamage(blackHole,pulseDamage,pulseColor,true,'PULSE REACTOR');burst(blackHole.x,blackHole.y,pulseColor,5);}}}
// Nature Core: persistent companion AI. Drones orbit the player, support healing/buffs, and fire visible thorn bolts.
if(core?.id==='nature'&&player&&state==='playing'){
 player.natureDroneChargeTimer=Math.max(0,(player.natureDroneChargeTimer||0)-dt*(player.natureSeedling?1.2:1));
 const natureChargeCap=Math.min(2,player.natureDroneCap||2);if(player.natureDroneChargeTimer<=0&&(player.natureDroneCharges||0)<natureChargeCap){player.natureDroneCharges=(player.natureDroneCharges||0)+1;player.natureDroneChargeTimer=player.natureDroneCharges<natureChargeCap?12:0;}
 natureDrones=natureDrones.filter(d=>d.hp>0);player.natureDrones=natureDrones;
 natureDrones.forEach((d,i)=>{d.empowerTimer=Math.max(0,(d.empowerTimer||0)-dt);d.empowered=(d.empowerTimer||0)>0;d.angle=(d.angle||0)+dt*(d.type==='support'?.9:1.3);const tx=player.x+Math.cos(d.angle+i*Math.PI)*42,ty=player.y+Math.sin(d.angle+i*Math.PI)*30;d.x+=(tx-d.x)*Math.min(1,dt*4);d.y+=(ty-d.y)*Math.min(1,dt*4);d.attackTimer=(d.attackTimer||0)-dt;d.healTimer=(d.healTimer||0)-dt;
 if(d.type==='support'){if(d.healTimer<=0){if(player.pollenArmor)relicState().pollen=true;d.healTimer=Math.max(.25,1.5-(player.natureSupportRateUpgrade||0)*.15-(player.natureUltBuffTimer>0?.45:0));energy=Math.min(100,energy+1);const healAmount=(player.natureOverdrive>0?5:3)*(d.empowered?1.25:1)*(player.natureUltBuffTimer>0?(player.natureUltHealMult||1):1);const healUnit=(unit,x,y,radius=10)=>{const before=unit.hp;unit.hp=Math.min(unit.maxHp,unit.hp+healAmount);const restored=unit.hp-before;if(restored>0){damageTexts.push({x:x+rand(-4,4),y:y-radius-10,vx:rand(-5,5),vy:-34,life:1.05,max:1.05,text:'+'+Math.round(restored)+' HP',color:'#70e58a',crit:false});burst(x,y-radius*.25,'#70e58a',3);}return restored;};healUnit(player,player.x,player.y,player.r);for(const ally of natureDrones){healUnit(ally,ally.x,ally.y,9);skillFx.push({type:'natureHeal',x:ally.x,y:ally.y,life:.55,max:.55,radius:18,color:'#70e58a'});}player.natureAttackBuff=Math.max(player.natureAttackBuff||0,2.5);skillFx.push({type:'natureHeal',x:player.x,y:player.y,life:.55,max:.55,radius:25,color:'#70e58a'});}}
 else if(d.attackTimer<=0){const inRange=e=>e&&e.hp>0&&!e.inactive&&withinCoreRange(player,e)&&dist(d,e)<=CORE_TARGET_RANGE;const priorityTargets=enemies.filter(e=>inRange(e)&&(e.isMiniBoss||e.isBoss||e.role==='boss'||e.role==='miniboss'));const singularityTarget=blackHole&&inRange(blackHole)?blackHole:null;const objectiveTargets=[...priorityTargets,...(singularityTarget?[singularityTarget]:[])];const regularTargets=enemies.filter(e=>inRange(e)&&!priorityTargets.includes(e));const target=objectiveTargets.sort((a,b)=>dist(d,a)-dist(d,b))[0]||regularTargets.sort((a,b)=>dist(d,a)-dist(d,b))[0];if(target){d.attackTimer=Math.max(.22,1.05-(player.natureDpsRateUpgrade||0)*.12-(player.natureUltBuffTimer>0?.25:0));energy=Math.min(100,energy+1);const worldtreeBonus=player.natureWorldtreeProtocol?1+.20*Math.min(4,player.natureWorldtreeProtocol):1;bullets.push({x:d.x,y:d.y,vx:(target.x-d.x)/Math.max(1,dist(d,target))*420,vy:(target.y-d.y)/Math.max(1,dist(d,target))*420,damage:player.damage*(d.empowered?1.25:1)*(player.natureUltBuffTimer>0?1.30:1)*(player.natureOverdrive>0?1.20:.95)*(1+(player.natureDpsDamageUpgrade||0)*.16)*worldtreeBonus,r:4.5,life:1.8,rangeLeft:CORE_TARGET_RANGE,color:'#70e58a',natureDroneShot:true,natureDroneVine:true,owner:'natureDrone'});skillFx.push({type:'natureMuzzle',x:d.x,y:d.y,life:.24,max:.24,radius:14,color:'#b5ffc0'});}}
 });
 if(player.natureOverdrive>0)player.natureOverdrive=Math.max(0,player.natureOverdrive-dt);if(player.natureUltBuffTimer>0){player.natureUltBuffTimer=Math.max(0,player.natureUltBuffTimer-dt);if(player.natureUltBuffTimer===0){player.damage/=player.natureUltDamageMult||1;player.fireRate/=player.natureUltRateMult||1;player.natureUltDamageMult=1;player.natureUltRateMult=1;player.natureUltHealMult=1;}}
}
if(player?.voidWeaponPassive==='verdant-covenant'&&core?.id==='nature'&&state==='playing'){
 const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));
 const cadence=[5,4,4,3,3][rank-1];
 const activeDrones=natureDrones.filter(d=>d.hp>0);
 if(!(player.voidWeaponPassiveTimer>0))player.voidWeaponPassiveTimer=cadence;
 player.voidWeaponPassiveTimer-=dt;
 if(player.voidWeaponPassiveTimer<=0){
  player.voidWeaponPassiveTimer=cadence;
  for(const drone of activeDrones){
   const target=enemies.filter(e=>e.hp>0&&withinCoreRange(player,e)&&dist(drone,e)<=CORE_TARGET_RANGE).sort((a,b)=>dist(drone,a)-dist(drone,b))[0]||(!blackHole?.inactive&&blackHole&&blackHole.hp>0&&withinCoreRange(player,blackHole)&&dist(drone,blackHole)<=CORE_TARGET_RANGE?blackHole:null);
   if(!target)continue;
   skillMissiles.push({x:drone.x,y:drone.y,vx:0,vy:0,speed:340,damage:player.damage*([.80,1,1.20,1.40,1.60][rank-1]),life:4,targetId:target.id??null,targetCore:target===blackHole,color:'#70e58a',r:4,voidWeaponSeed:true,voidWeaponSeedSplash:activeDrones.length>=3});
   skillFx.push({type:'natureMuzzle',x:drone.x,y:drone.y,life:.22,max:.22,radius:12,color:'#b5ffc0'});
  }
 }
}
advanceLightningArcs(dt);
if(state==='collapse'){collapseAge+=dt;collapseTimer-=dt;if(blackHole){blackHole.spin+=dt*5;blackHole.r=Math.max(1,blackHole.r*(1-dt*.85));}for(const orb of xpDrops){orb.pulse+=dt*8;const dx=player.x-orb.x,dy=player.y-orb.y,d=Math.hypot(dx,dy)||1;const speed=360+Math.min(620,d*1.5);orb.x+=dx/d*speed*dt;orb.y+=dy/d*speed*dt;if(d<player.r+orb.r+8){sfx('xp');gainXP(orb.value);orb.life=0;burst(player.x,player.y,'#ff79b8',4)}}compactEffectsByLife(xpDrops);for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;p.life-=dt}compactEffectsByLife(particles);if(collapseTimer<=0&&(xpDrops.length===0||(currentWorld>=0&&[5,10,15,20].includes(room)))){environmentHazards=[];hazardSpawnTimer=3.5;hazardHitCooldown=0;const defeatedFinalBoss=!!blackHole?.isFinalBoss;let newlyAwardedMilestoneReward=null;if(currentWorld>=0&&[5,10,15,20].includes(room)){const milestoneReward=resolveVoidWeaponMilestoneReward(saveData,currentWorld,room);if(milestoneReward.awarded){saveData=milestoneReward.saveData;newlyAwardedMilestoneReward=milestoneReward.reward||null;persist();}}blackHole=null;const pendingDelivery=newlyAwardedMilestoneReward||(saveData.pendingVoidWeaponRewards||[]).find(item=>Number(item.worldId)===Number(currentWorld)&&Number(item.roomNumber)===Number(room));const continueAfterCollapse=()=>{if(levelUpsPending>0||coreEvolutionQueue.length){state='playing';pendingWorldComplete=defeatedFinalBoss;pendingPortalReveal=!defeatedFinalBoss;if(coreEvolutionQueue.length)showCoreEvolution();else showLevelUp()}else if(defeatedFinalBoss){completeWorld()}else showPortals()};if(pendingDelivery){pendingPortalReveal=false;pendingWorldComplete=false;showVoidWeaponDelivery(pendingDelivery,continueAfterCollapse)}else continueAfterCollapse()}return}if(state==='portalDepart'){if(player?.portalDeparture){const a=player.portalDeparture;a.elapsed+=dt;const t=Math.min(1,a.elapsed/a.duration),e=t*t*(3-2*t);player.x=a.startX+(a.targetX-a.startX)*e;player.y=a.startY+(a.targetY-a.startY)*e;if(t>=1){const edge=a.arrivalEdge,pad=(player.r||12)*2;player.portalArrival={elapsed:0,duration:.72,startX:edge==='left'?-pad:edge==='right'?W+pad:W/2,startY:edge==='top'?-pad:edge==='bottom'?H+pad:H/2,targetX:W/2,targetY:H/2};player.portalDeparture=null;state='portal';}}return}if(state==='portal'){if(portals.length===0&&$('overlay')?.classList.contains('hidden')&&!portalTransition&&!roomTransition){showPortals();return;}if(player?.portalArrival){const a=player.portalArrival;a.elapsed+=dt;const t=Math.min(1,a.elapsed/a.duration),e=t*t*(3-2*t);player.x=a.startX+(a.targetX-a.startX)*e;player.y=a.startY+(a.targetY-a.startY)*e;if(t>=1){player.x=a.targetX;player.y=a.targetY;player.portalArrival=null;}}environmentHazards=[];hazardSpawnTimer=3.5;hazardHitCooldown=0;for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;p.life-=dt}compactEffectsByLife(particles);for(const portal of portals){portal.pulse=(portal.pulse||0)+dt;portal.age=(portal.age||0)+dt}return}if(state!=='playing')return;if(player?.roomEntry){const a=player.roomEntry;a.elapsed+=dt;const t=Math.min(1,a.elapsed/a.duration),e=t*t*(3-2*t);player.x=a.startX+(a.targetX-a.startX)*e;player.y=a.startY+(a.targetY-a.startY)*e;if(t>=1){player.x=a.targetX;player.y=a.targetY;player.roomEntry=null;}else{return;}}roomTime+=dt;if(((['defense','survival'].includes(roomType)&&((roomType==='defense')?defenseShip:true)))){if(roomTime>=roomObjective.duration){completeObjectiveRoom();return;}if(state!=='playing')return;}if(roomType==='escort'&&defenseShip&&escortRoute){const target=escortRoute.points[escortRoute.index];if(target){const dx=target.x-defenseShip.x,dy=target.y-defenseShip.y,d=Math.hypot(dx,dy)||1,step=Math.min(d,escortRoute.speed*dt);defenseShip.x+=dx/d*step;defenseShip.y+=dy/d*step;if(d<5){escortRoute.index++;if(escortRoute.index>=escortRoute.points.length){completeObjectiveRoom();return;}notify(`ESCORT WAYPOINT ${escortRoute.index+1}/${escortRoute.points.length} SECURED`);}}}if(roomType==='multiObjective'&&objectiveNodes.length){for(const node of objectiveNodes){if(node.captured)continue;const contested=enemies.some(e=>e.hp>0&&dist(e,node)<58);if(!contested&&dist(player,node)<68){node.progress=Math.min(9,node.progress+dt);if(node.progress>=9){node.captured=true;roomObjective.kills=(roomObjective.kills||0)+1;addEnergy(5);burst(node.x,node.y,node.color,18);notify(`BEACON ${node.label} CAPTURED · ${roomObjective.kills}/3`);}}else node.progress=Math.max(0,node.progress-dt*.5);}if(objectiveNodes.every(n=>n.captured)){completeObjectiveRoom();return;}}if(roomType==='lockdown'&&keyNodes.length){for(const key of keyNodes){if(!key.collected&&dist(player,key)<key.r+player.r+4){key.collected=true;roomObjective.kills=(roomObjective.kills||0)+1;addEnergy(4);burst(key.x,key.y,'#ffe38a',12);notify(`ACCESS KEY ${key.index}/3 RECOVERED`);}}if(keyNodes.every(k=>k.collected)){completeObjectiveRoom();return;}}if(roomType==='cargo'&&cargoRoute){if(!cargoRoute.picked&&Math.hypot(player.x-cargoRoute.from.x,player.y-cargoRoute.from.y)<32){cargoRoute.picked=true;notify(`CARGO ${cargoRoute.delivered+1}/${cargoRoute.total} SECURED · DELIVER TO SHIP ${cargoRoute.toLabel}`);}if(cargoRoute.picked&&Math.hypot(player.x-cargoRoute.to.x,player.y-cargoRoute.to.y)<34){cargoRoute.delivered++;if(cargoRoute.delivered>=cargoRoute.total){completeObjectiveRoom();return;}const delivered=cargoRoute.delivered,total=cargoRoute.total;cargoRoute=createCargoRoute(delivered,total);notify(`DELIVERY ${cargoRoute.delivered}/${cargoRoute.total} COMPLETE · PICK UP AT SHIP ${cargoRoute.fromLabel}`);}}updateCoreSkill(dt);if(core?.id==='remielle'){featherTraps=featherTraps.filter(feather=>feather&&typeof feather==='object');for(const feather of featherTraps){if(feather.fromUltimate&&(feather.launchElapsed||0)<(feather.launchDuration||.38)){feather.launchElapsed=(feather.launchElapsed||0)+dt;const launchT=Math.min(1,feather.launchElapsed/(feather.launchDuration||.38)),launchEase=1-Math.pow(1-launchT,3);feather.x=feather.originX+(feather.destinationX-feather.originX)*launchEase;feather.y=feather.originY+(feather.destinationY-feather.originY)*launchEase;if(launchT>=1){feather.x=feather.destinationX;feather.y=feather.destinationY;burst(feather.x,feather.y,'#ffd8f0',5);sfx('finale_land');}}else feather.age=(feather.age||0)+dt;if(feather.crystalZone&&!feather.homing&&feather.launchElapsed>=(feather.launchDuration||.38)){feather.zoneAge=(feather.zoneAge||0)+dt;feather.zoneTick=(feather.zoneTick??.5)-dt;feather.waveTimer=(feather.waveTimer??.72)-dt;feather.waveRings=feather.waveRings||[];if(feather.waveTimer<=0){feather.waveTimer+=.72;feather.waveRings.push({radius:10,life:.48,maxLife:.48,hitIds:[]});}for(const wave of feather.waveRings){wave.radius+=220*dt;wave.life-=dt;for(const e of enemies){if(e.hp>0&&!wave.hitIds.includes(e.id)&&Math.abs(dist(feather,e)-wave.radius)<=Math.max(9,e.r*.45)){wave.hitIds.push(e.id);applyDamage(e,feather.damage*.12,'#ff9ed8',false,'LIGHT CRYSTAL WAVE');e.lightCrystalWaveDotTimer=Math.max(e.lightCrystalWaveDotTimer||0,1.5);e.lightCrystalWaveDotDps=Math.max(e.lightCrystalWaveDotDps||0,feather.damage*.12);e.lightCrystalWaveDotTick=.5;burst(e.x,e.y,'#ffd8f0',3);}}if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&!wave.hitCore&&Math.abs(dist(feather,blackHole)-wave.radius)<=Math.max(9,blackHole.r*.45)){wave.hitCore=true;applyDamage(blackHole,feather.damage*.12,'#ff9ed8',false,'LIGHT CRYSTAL WAVE');}}feather.waveRings=feather.waveRings.filter(w=>w.life>0);if(feather.zoneTick<=0){feather.zoneTick+=.5;for(const e of enemies){if(e.hp>0&&dist(feather,e)<=feather.zoneRadius+e.r){applyDamage(e,feather.damage*.22,'#ff9ed8',false,'LIGHT CRYSTAL');burst(e.x,e.y,'#ffd8f0',2);}}if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(feather,blackHole)<=feather.zoneRadius+blackHole.r)applyDamage(blackHole,feather.damage*.22,'#ff9ed8',false,'LIGHT CRYSTAL');}
 if(feather.zoneAge>=3){
  feather.homing=true;
  feather.crystalZone=false;
  feather.targetedOnCast=false;
 }
}else if(!feather.homing&&feather.age>=3)feather.homing=true;

if(feather.homing&&!feather.hit){
 const target=advanceCrystalFlight(feather,dt,enemies,blackHole,getPriorityTarget);
 if(target){
  applyDamage(target,feather.damage,'#ff9ed8',false,'HOMING FEATHER');
  applyLumineBuildup(target,1);
  burst(target.x,target.y,'#ffd8f0',7);
  sfx('crystal_strike',(target.x-player.x)/CORE_TARGET_RANGE);
  feather.hit=true;
  feather.life=0;
 }
}else if(!feather.homing&&!feather.crystalZone&&feather.age<3)feather.life=8-feather.age;
}
featherTraps=featherTraps.filter(f=>!f.hit&&f.life>0);
}else featherTraps=[];
if((player.autoMissiles||0)>0){player.autoMissileTimer=(player.autoMissileTimer??4)-dt;if(player.autoMissileTimer<=0){const rank=player.autoMissiles;player.autoMissileTimer=(rank===1?5:rank===2?3.8:2.8)*cooldownFactor();const target=getPriorityTarget(player,Infinity);if(target){skillMissiles.push({x:player.x,y:player.y,vx:0,vy:0,speed:300+rank*25,damage:player.damage*(.7+rank*.12),life:4.5,targetId:target.id??'core',targetCore:target===blackHole,color:'#d2a0ff',r:4,autoSalvo:true});burst(player.x,player.y,'#d2a0ff',5);}}}if(player.pulseAura){player.pulseTimer=(player.pulseTimer||0)-dt;if(player.pulseTimer<=0){player.pulseTimer=2.25;const radius=player.pulseAura;burst(player.x,player.y,core?.color||'#c29aff',14);ultFx.push({x:player.x,y:player.y,r:radius,life:.28,max:.28,color:core?.color||'#c29aff'});for(const e of enemies){updateElementalEffects(e,dt);if(e.hp>0&&dist(player,e)<radius)applyDamage(e,player.damage*.38,core?.color||'#c29aff',false,'PULSE');}if(blackHole&&dist(player,blackHole)<radius+blackHole.r)applyDamage(blackHole,player.damage*.25,core?.color||'#c29aff',false,'PULSE');}}if(player.lightField>0){player.lightFieldTimer=(player.lightFieldTimer||0)-dt;if(player.lightFieldTimer<=0){player.lightFieldTimer=.30;const rank=player.lightField,radius=82+rank*20,dot=player.damage*(.24+rank*.09);for(const e of enemies){if(e.hp>0&&dist(player,e)<=radius+e.r)applyDamage(e,dot,'#fff0a8',false,'LIGHT FIELD');}if(Math.random()<.65)burst(player.x+rand(-radius*.65,radius*.65),player.y+rand(-radius*.65,radius*.65),'#fff0a8',1);}}if(core?.id==='vengeance'){if((player.bloodlettingTimer||0)>0){player.bloodlettingTimer=Math.max(0,player.bloodlettingTimer-dt);if(player.bloodlettingTimer===0){player.skillActive=0;notify('CRIMSON SURGE ENDED');updateUI();}}if((player.vengeanceShieldDuration||0)>0){player.vengeanceShieldDuration=Math.max(0,player.vengeanceShieldDuration-dt);if(player.vengeanceShieldDuration===0){player.vengeanceShieldHp=0;player.vengeanceShieldCap=0;notify('VENGEANCE SHIELD EXPIRED');updateUI();}}if((player.vengeanceUltTimer||0)>0){player.vengeanceUltTimer=Math.max(0,player.vengeanceUltTimer-dt);player.vengeanceShieldRegenTimer=(player.vengeanceShieldRegenTimer||1)-dt;if(player.vengeanceShieldRegenTimer<=0){player.vengeanceShieldRegenTimer+=1;const regen=grantVengeanceShield(player.maxHp*.05*1.30);player.vengeanceShieldCap=player.vengeanceShieldHp;burst(player.x+rand(-player.r,player.r),player.y+rand(-player.r,player.r),'#ff526b',3);updateUI();}if(player.vengeanceUltTimer===0){notify('SANGUINE RAMPAGE ENDED');updateUI();}}}if(player.inv>0)player.inv-=dt;if(player.contactInv>0)player.contactInv=Math.max(0,player.contactInv-dt);if(dash>0){dash-=dt;const trail=dashTrails[dashTrails.length-1];if(trail?.active){trail.x=player.x;trail.y=player.y;trail.life=.22;if(dash<=0)trail.active=false;}}for(const trail of dashTrails)if(!trail.active)trail.life-=dt;compactEffectsByLife(dashTrails);if(dashCooldown>0)dashCooldown=Math.max(0,dashCooldown-dt);if(player&&dashCooldown<=0&&(player.dashCharges||0)<dashChargeCapacity()){player.dashCharges=(player.dashCharges||0)+1;if(player.dashCharges<dashChargeCapacity())dashCooldown=dashCooldownDuration();}if(shootCd>0)shootCd-=dt;if(shootCd<=0&&trainingAction("attack"))shoot();if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0){$('toast').classList.remove('show');toastPriority=0}}if(player.ultHaste>0)player.ultHaste=Math.max(0,player.ultHaste-dt);for(const fx of ultFx)fx.life-=dt;compactEffectsByLife(ultFx);
const haste=core?.id==='remielle'&&(player.skillActive||0)>0?1.25:1;
let step=player.speed*haste*(dash>0?2.8:1)*dt;
if(movement.touch)step=Math.min(step,movement.updateTouch(player));
if(movement.x||movement.y){
 const nx=player.x+movement.x*step,ny=player.y+movement.y*step;
 if(!mazeBlocked(nx,player.y,player.r))player.x=nx;
 if(!mazeBlocked(player.x,ny,player.r))player.y=ny;
}
if(roamingSector()){
 followCore(dt);
 // Return outpaced patrols ahead of the pilot. No kills, loot, healing or
 // new identities. Guardians and ships assaulting an objective stay put.
 if(!defenseShip){
  const margin=Math.min(W,H)*.65;
  for(const e of enemies){
   if(e.hp<=0||(!survival&&e.isMiniBoss)||e.guardianMinion)continue;
   if(e.x < -margin||e.x>W+margin||e.y < -margin||e.y>H+margin){
    Object.assign(e,enemyApproach());
    e.telegraph=e.chargeTime=e.chargeWindup=0;
    if(e.salvo)e.salvo=null;
    if(e.impact)e.impact=null;
    e.cd=Math.max(.65,e.cd||0);
   }
  }
 }
}else{
 player.x=Math.max(12,Math.min(W-12,player.x));
 player.y=Math.max(12,Math.min(H-12,player.y));
}
updateAetherBeamQueue(dt);
// Environmental hazards are indestructible and become more frequent in later worlds; cargo routes are especially exposed.
const hazardTier=Math.max(0,currentWorld)+Math.max(0,Math.floor((room-1)/4));
if(hazardHitCooldown>0)hazardHitCooldown=Math.max(0,hazardHitCooldown-dt);
if(!drill&&!survival&&hazardTier>=1){hazardSpawnTimer-=dt;const hazardInterval=Math.max(1.25,4.6-hazardTier*.42-(roomType==='cargo'?1.05:0));if(hazardSpawnTimer<=0){hazardSpawnTimer=rand(hazardInterval*.72,hazardInterval*1.28);const edge=Math.floor(Math.random()*4),margin=28;let hx,hy;if(edge===0){hx=rand(0,W);hy=-margin}else if(edge===1){hx=W+margin;hy=rand(0,H)}else if(edge===2){hx=rand(0,W);hy=H+margin}else{hx=-margin;hy=rand(0,H)}const tx=rand(W*.12,W*.88),ty=rand(H*.12,H*.88),angle=Math.atan2(ty-hy,tx-hx)+rand(-.28,.28),speed=105+hazardTier*11+rand(0,40);environmentHazards.push({x:hx,y:hy,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,r:rand(9,15)+Math.min(5,hazardTier),kind:Math.random()<.52?'comet':'debris',spin:rand(-3,3),angle:rand(0,Math.PI*2),life:10,color:Math.random()<.5?'#ff9b73':'#9eb8d6'});}}
for(const h of environmentHazards){h.x+=h.vx*dt;h.y+=h.vy*dt;h.angle+=h.spin*dt;h.life-=dt;if(hazardHitCooldown<=0&&Math.hypot(player.x-h.x,player.y-h.y)<player.r+h.r+2){const rawDamage=Math.max(10,Math.round(player.maxHp*(roomType==='cargo'?.19:.15)));hazardHitCooldown=.85;damagePlayer(rawDamage);burst(h.x,h.y,'#ffb17a',9);notify(`ENVIRONMENTAL IMPACT · ${rawDamage} DAMAGE`);if(player.hp<=0)break;}}
environmentHazards=environmentHazards.filter(h=>h.life>0&&h.x>-70&&h.x<W+70&&h.y>-70&&h.y<H+70);
if(Math.random()<.8)coreTrail();
for(const orb of xpDrops){
 orb.pulse+=dt*5;orb.life-=dt;
 attractXP(orb,player,dist(player,orb),dt);
 if(dist(player,orb)<player.r+orb.r+4){
  gainXP(orb.value);orb.life=0;burst(orb.x,orb.y,'#ff79b8',4);
  if(state==='levelup'||state==='levelupIntro')break;
 }
}
compactEffectsByLife(xpDrops);
// Gravity well pulls the player and projectiles toward its centre.
let bh=blackHole;if(!bh||typeof bh!=='object')return;bh.age=(bh.age||0)+dt;if((roomType==='miniboss'||bh.isFinalBoss)&&!bh.inactive){bh.minionTimer=(bh.minionTimer??3)-dt;if(bh.minionTimer<=0&&enemies.filter(e=>e.hp>0&&!e.isMiniBoss).length<Math.min(26,8+currentWorld*2+Math.floor(level/3))){if(bh.isFinalBoss&&bh.bossPhase===2){const batch=Math.min(Math.floor(rand(5,8)),Math.max(0,26-enemies.filter(e=>e.hp>0&&!e.isMiniBoss).length));for(let i=0;i<batch;i++)spawnBossMinion('boss');bh.minionTimer=6.5;}else{bh.minionTimer=bh.isFinalBoss?2.8:Math.max(3.4,5.2-room*.035);spawnBossMinion(bh.isFinalBoss?'boss':'mini');}}if(bh.isFinalBoss){if((bh.bossPhase||1)===1&&bh.hp<=bh.maxHp*.52){bh.bossPhase=2;if(!bh.shieldTriggered){bh.shieldTriggered=true;bh.shieldMax=Math.round(bh.maxHp*.38);bh.shieldHp=bh.shieldMax;bh.shieldPulse=0;burst(bh.x,bh.y,'#ff79c6',42);skillFx.push({type:'bossShieldPulse',x:bh.x,y:bh.y,life:.9,max:.9,radius:88,color:'#ff79c6'});sfx('ultimate');notify('FINAL BOSS · PHASE II · AEGIS SHIELD ACTIVE');}bh.breakVulnerable=0;bh.breakRecover=0;bh.breakStun=0;bh.breakHp=bh.breakMaxHp;bh.debuffTimer=2;burst(bh.x,bh.y,'#ff79c6',38);sfx('ultimate');notify('FINAL BOSS · PHASE II · BREAK THE CORE');}if(bh.bossPhase===2){if((bh.breakStun||0)>0){bh.breakStun=Math.max(0,bh.breakStun-dt);bh.stunned=bh.breakStun;if(bh.breakStun===0){bh.breakHp=bh.breakMaxHp;bh.stunned=0;notify('BOSS GUARD RESTORED · BREAK BAR RECHARGED');}}else{bh.breakHp=Math.max(0,bh.breakHp??bh.breakMaxHp);}}bh.debuffTimer=(bh.debuffTimer??5)-dt;if(bh.debuffTimer<=0){bh.debuffTimer=bh.isFinalBoss?6:7;if(bh.isFinalBoss)applyWorldBossDebuff(bh);}}}if(roomType==='singularity'&&!bh.inactive&&bh.hp>0){if(!bh.halfHpMinionsSpawned&&bh.hp<=bh.maxHp*.5){bh.halfHpMinionsSpawned=true;const batch=Math.min(4,Math.max(0,16-enemies.filter(e=>e.hp>0&&!e.isMiniBoss).length));for(let i=0;i<batch;i++)spawnBossMinion('mini');burst(bh.x,bh.y,'#ffffff',24);skillFx.push({type:'bossShieldPulse',x:bh.x,y:bh.y,life:.75,max:.75,radius:82,color:'#ffffff'});sfx('portal');notify('SINGULARITY BREACH · CORE WARDENS DEPLOYED');}if((bh.singularityShieldActive||0)>0){bh.singularityShieldActive=Math.max(0,bh.singularityShieldActive-dt);if(bh.singularityShieldActive===0){bh.shieldHp=0;bh.shieldMax=0;notify('SINGULARITY AEGIS · SHIELD COLLAPSED');}}else{bh.singularityShieldTimer=(bh.singularityShieldTimer??rand(8,12))-dt;if(bh.singularityShieldTimer<=0){bh.shieldMax=Math.round(bh.maxHp*.24);bh.shieldHp=bh.shieldMax;bh.singularityShieldActive=4.5;bh.singularityShieldTimer=rand(13,17);bh.shieldPulse=0;burst(bh.x,bh.y,'#ffffff',28);skillFx.push({type:'bossShieldPulse',x:bh.x,y:bh.y,life:.8,max:.8,radius:90,color:'#ffffff'});sfx('ultimate');notify('SINGULARITY AEGIS · SHIELD ACTIVE');}}}if(bh.shieldHp>0&&bh.hp>0){bh.shieldPulse=(bh.shieldPulse||0)+dt*5;}if(bh.shieldTriggered&&(bh.shieldHp||0)<=0&&bh.hp>0&&(bh.isFinalBoss||roomType==='miniboss')){bh.shieldCooldown=(bh.shieldCooldown??rand(10,14))-dt;if(bh.shieldCooldown<=0&&(bh.shieldRecasts||0)<2){bh.shieldRecasts=(bh.shieldRecasts||0)+1;bh.shieldMax=Math.round(bh.maxHp*(bh.isFinalBoss?(bh.shieldRecasts===1?.22:.16):(bh.shieldRecasts===1?.28:.20)));bh.shieldHp=bh.shieldMax;bh.shieldPulse=0;bh.shieldCooldown=rand(12,17);burst(bh.x,bh.y,bh.isFinalBoss?'#ff79c6':'#a8f6ff',30);skillFx.push({type:'bossShieldPulse',x:bh.x,y:bh.y,life:.85,max:.85,radius:bh.isFinalBoss?102:78,color:bh.isFinalBoss?'#ff79c6':'#a8f6ff'});sfx('ultimate');notify(bh.isFinalBoss?'FINAL BOSS AEGIS · SHIELD REACTIVATED':'SINGULARITY AEGIS · SHIELD REACTIVATED');}}if(bh.lumineTimer>0){bh.lumineTimer=Math.max(0,bh.lumineTimer-dt);if(bh.lumineTimer===0)bh.lumineStacks=0;}if(bh.isFinalBoss){const ba=Math.atan2(player.y-bh.y,player.x-bh.x);bh.x+=Math.cos(ba)*18*dt;bh.y+=Math.sin(ba)*18*dt;}const killGrowth=1+Math.min(1.35,(bh.kills||0)*.09);const growthTime=Math.min(150,bh.age*killGrowth);bh.r=Math.min(bh.baseR+(bh.elite?24:19),bh.baseR+growthTime*(bh.elite?.16:.13));bh.dangerRadius=Math.min(bh.elite?252:232,(bh.elite?190:172)+growthTime*(bh.elite?.40:.36));let dx=bh.x-player.x,dy=bh.y-player.y,d=Math.hypot(dx,dy)||1;const gravityRange=255+Math.min(45,growthTime*.3);if(d<gravityRange){let force=(1-d/gravityRange)*(bh.elite?145:120);player.x+=dx/d*force*dt;player.y+=dy/d*force*dt;}if(d<bh.dangerRadius){bh.gravityTick-=dt;if(bh.gravityTick<=0){bh.gravityTick=bh.isFinalBoss?.8:bh.elite?1.05:1.4;damagePlayer((bh.isFinalBoss?21:bh.elite?16:10)*aetherRendAttackMultiplier(bh));burst(player.x,player.y,bh.elite?'#ff72bd':'#bb85ff',8);notify(bh.elite?'ELITE GRAVITY SURGE':'GRAVITY PULSE');}}if(d<bh.r+player.r+4&&(player.contactInv||0)<=0){player.contactInv=1.5;damagePlayer((bh.isFinalBoss?36:22+room*1.2+(level-1)*1.5)*aetherRendAttackMultiplier(bh));}if((roomType==='miniboss')&&bh.hp>0&&!bh.shieldTriggered&&bh.hp<=bh.maxHp*.30){bh.shieldTriggered=true;bh.shieldMax=Math.round(bh.maxHp*.50);bh.shieldHp=bh.shieldMax;burst(bh.x,bh.y,'#a8f6ff',30);sfx('ultimate');notify('MINIBOSS AEGIS · 50% HP SHIELD');}bh.spin+=dt;bh.fire-=dt;if(bh.fire<=0&&roomTime>1.5){bh.fire=bh.isFinalBoss?.95:bh.elite?1.05:1.65;let a=Math.atan2(player.y-bh.y,player.x-bh.x);for(let j=0;j<(bh.isFinalBoss?9:bh.elite?5:3);j++){let aa=a+(j-((bh.isFinalBoss?9:bh.elite?5:3)-1)/2)*(bh.isFinalBoss?.18:.22);enemyShots.push({x:bh.x+Math.cos(aa)*bh.r,y:bh.y+Math.sin(aa)*bh.r,vx:Math.cos(aa)*(bh.isFinalBoss?205:bh.elite?190:150),vy:Math.sin(aa)*(bh.isFinalBoss?205:bh.elite?190:150),r:bh.isFinalBoss?5:4,life:3,damage:(12*(1+room*.02+(level-1)*.025))*aetherRendAttackMultiplier(bh),color:bh.isFinalBoss?'#ff79c6':bh.elite?'#ff72bd':'#bb85ff'})}}
if(survival){tickSurvival(dt);if(state==='dead')return;}
else{
// Distance travelled advances the spawn clock, while stationary pilots still face waves.
spawnTimer-=dt+(roamingSector()&&(movement.x||movement.y)?step/540:0);
const hostileCap=drill?0:Math.min(fleetSlots(blackHole),4+Math.floor(room/2.5)+Math.floor(currentWorld/1)+(room>=10?2:0)+(roomType==='escort'?7:0)+(roomType==='multiObjective'?9:0)+(roomType==='challenge'?4:0));const hordeStillNeedsKills=!['horde','ambush'].includes(roomType)||roomObjective.kills<roomObjective.target;const roomStillNeedsCore=roomType!=='miniboss'||blackHole.hp>0;if(roomType!=='finalboss'&&roomStillNeedsCore&&spawnTimer<=0&&hordeStillNeedsKills&&enemies.length<hostileCap){spawnEnemy();spawnTimer=Math.max(.18,(1.6-room*.035)*(roomType==='escort'?.48:roomType==='multiObjective'?.42:roomType==='challenge'?.62:1)*(currentWorld!==-1&&room>=10?Math.max(.65,.85-.02*(room-10)):1)*(roomType==='survival'?Math.max(.48,1-roomTime/roomObjective.duration*.52):roomType==='challenge'?Math.max(.58,1-(roomObjective.kills||0)/Math.max(1,roomObjective.target)*.28):1))}
}
for(const beam of lasers){beam.life-=dt;beam.tickTimer-=dt;while(beam.ticks>0&&beam.tickTimer<=0){const x2=beam.x+beam.vx*beam.length,y2=beam.y+beam.vy*beam.length;const beamHits=enemies.filter(e=>e.hp>0&&e!==beam.fromEnemy&&pointSegmentDistance(e.x,e.y,beam.x,beam.y,x2,y2)<=e.r+beam.hitRadius).sort((a,b)=>((a.x-beam.x)*beam.vx+(a.y-beam.y)*beam.vy)-((b.x-beam.x)*beam.vx+(b.y-beam.y)*beam.vy));player.novaLaserCritBonus=core?.id==='nova'?beamHits.length*.12:0;let pierceIndex=0;for(const e of beamHits){if(e.hp>0){const rank=Math.max(1,Math.min(5,player?.voidWeaponRank||1));const lineBonus=player?.voidWeaponPassive==='eventide-array'&&!beam.isSideCannon?(beam.voidWeaponEnhanced?1+4*([.12,.15,.18,.21,.24][rank-1]):1+Math.min(4,pierceIndex)*([.12,.15,.18,.21,.24][rank-1])):1;applyDamage(e,beam.damage*lineBonus,beam.color,true,beam.voidWeaponEnhanced?'EVENTIDE ARRAY · AETHER':'AETHER',false,beam);pierceIndex++;if(!beam.ricochetChecked&&(beam.ricochetsLeft??(player.ricochet||0))>0){beam.ricochetChecked=true;const next=enemies.filter(o=>o!==e&&o.hp>0&&withinCoreRange(player,o)&&dist(e,o)<=RICOCHET_LINK_RANGE).sort((a,b)=>dist(e,a)-dist(e,b))[0];if(next){const ra=Math.atan2(next.y-e.y,next.x-e.x),vx=Math.cos(ra),vy=Math.sin(ra),length=dist(e,next)+next.r+8;lasers.push({x:e.x,y:e.y,angle:ra,vx,vy,length,damage:beam.damage*.65,color:beam.color,life:.13,maxLife:.13,ticks:1,tickTimer:0,hitRadius:beam.hitRadius,ricochetsLeft:(beam.ricochetsLeft??(player.ricochet||0))-1,ricochetChecked:false,isRicochet:true,fromEnemy:e});burst(e.x,e.y,beam.color,4)}}if(player.laserVulnerability)e.novaVuln=Math.max(e.novaVuln||0,1.5);if(player.chainLightning||core?.id==='flash')triggerChainAttack(e,beam.damage);if(element?.name==='VOID')applyDamage(e,2,element.color,true,'VOID');}}if(!bh.inactive&&pointSegmentDistance(bh.x,bh.y,beam.x,beam.y,x2,y2)<=bh.r+beam.hitRadius)applyDamage(bh,beam.damage,beam.color,true,'AETHER');player.novaLaserCritBonus=0;beam.ticks--;beam.tickTimer+=.065;} }compactEffectsByLife(lasers);
if(bullets.length){
const projectileCollisionCellSize=128,projectileCollisionGrid=new Map();let maxProjectileRadius=0;for(const projectile of bullets){if(Number.isFinite(projectile.r))maxProjectileRadius=Math.max(maxProjectileRadius,projectile.r);}for(const enemy of enemies){if(enemy.hp<=0)continue;const reach=(enemy.r||0)+maxProjectileRadius,minX=Math.floor((enemy.x-reach)/projectileCollisionCellSize),maxX=Math.floor((enemy.x+reach)/projectileCollisionCellSize),minY=Math.floor((enemy.y-reach)/projectileCollisionCellSize),maxY=Math.floor((enemy.y+reach)/projectileCollisionCellSize);for(let gx=minX;gx<=maxX;gx++){for(let gy=minY;gy<=maxY;gy++){const key=gx+','+gy;let bucket=projectileCollisionGrid.get(key);if(!bucket){bucket=[];projectileCollisionGrid.set(key,bucket);}bucket.push(enemy);}}}
for(let b of bullets){
 const barrage=b.fromVoidWeapon&&b.type==='voidWeaponFireball';
 let travel=dt;
 if(barrage)travel=guideCinderFireball(b,dt,enemies,bh);
 else if(b.vengeanceBonusProjectile||(player?.homingProjectiles||0)>0){if(!Object.prototype.hasOwnProperty.call(b,'homingTargetLocked')){b.homingTargetLocked=true;b.homingTarget=getPriorityTarget(player,CORE_TARGET_RANGE,b.hitEnemies||[])||null;b.homingTargetLost=false;}const homingTarget=b.homingTarget;if(homingTarget&&!b.homingTargetLost){if(homingTarget.hp<=0||homingTarget.inactive){b.homingTargetLost=true;b.homingTarget=null;}else{const speed=Math.hypot(b.vx,b.vy)||player.shotSpeed||300,currentAngle=Math.atan2(b.vy,b.vx),targetAngle=Math.atan2(homingTarget.y-b.y,homingTarget.x-b.x),delta=Math.atan2(Math.sin(targetAngle-currentAngle),Math.cos(targetAngle-currentAngle)),turn=Math.max(-5.5*dt,Math.min(5.5*dt,delta)),angle=currentAngle+turn;b.vx=Math.cos(angle)*speed;b.vy=Math.sin(angle)*speed;}}}
 if(Number.isFinite(b.rangeLeft)){
  if(b.rangeLeft<=0){b.life=0;continue;}
  const speed=Math.hypot(b.vx,b.vy)||1;
  travel=Math.min(travel,b.rangeLeft/speed);
  b.rangeLeft=Math.max(0,b.rangeLeft-speed*travel);
 }
 b.x+=b.vx*travel;
 b.y+=b.vy*travel;
 b.life-=dt;
 // A bystander cannot intercept a locked fireball or claim a lost lock.
 if(barrage&&!b.homingTarget)continue;
 const bulletCellKey=Math.floor(b.x/projectileCollisionCellSize)+','+Math.floor(b.y/projectileCollisionCellSize);
 const collisionCandidates=projectileCollisionGrid.get(bulletCellKey)||[];
 for(let e of collisionCandidates){
  if(barrage&&e!==b.homingTarget)continue;
  if(e.hp>0&&!(b.hitEnemies||[]).includes(e)&&dist(b,e)<e.r+b.r){
   (b.hitEnemies||(b.hitEnemies=[])).push(e);
   if(player?.homingProjectiles&&b.pierce>0)b.homingTarget=null;
   if(core?.id==='elemental'&&b.prismElement){const boosted=(player.elementalEmpowerTimer||0)>0;applyElementalStrike(e,b.prismElement,b.damage,boosted,'ELEMENTAL AUTO ATTACK',b);applyElementalAutoSplash(e,b.prismElement,b.damage*(player?.elementalDamageMult||1)*(boosted?1.12:1)*(b.prismElement==='AETHER'?1.08:1));}else{if(b.fromVoidWeapon){applyDamage(e,b.damage,b.color,true,'INFERNAL BARRAGE',false,b);e.burn=Math.max(e.burn||0,2.6);e.burnDps=Math.max(e.burnDps||0,Math.max(8,(player.damage||10)*.45)*(player.burnMult||1));e.burnFx=0;e.burnTick=0;e.burnPending=0;const splashRadius=62;for(const nearby of enemies){if(nearby!==e&&nearby.hp>0&&dist(e,nearby)<=splashRadius){applyDamage(nearby,b.damage*.45,'#ff9c65',false,'INFERNAL BARRAGE SPLASH');nearby.burn=Math.max(nearby.burn||0,2);nearby.burnDps=Math.max(nearby.burnDps||0,(player.damage||10)*.24);nearby.burnFx=0;}}burst(e.x,e.y,'#ff5a36',9);}else{if(b.type==='aether')player.novaLaserCritBonus=(b.aetherPierceCount||0)*.12;applyDamage(e,b.damage,b.color,true,b.type==='aether'?'AETHER':b.vengeanceBlade?'CRIMSON REAVER':'',(!!b.forceCrit||(core?.id==='frost'&&(player?.frostEmpowerTimer||0)>0)),b);if(core?.id==='ember'&&b.type==='fire'&&!b.fromVoidWeapon)burningFireball(e);if(b.frostEmpowered){skillFx.push({type:'frostEmpoweredBurst',x:e.x,y:e.y,life:.32,max:.32,radius:34});for(const nearby of enemies){if(nearby!==e&&nearby.hp>0&&dist(e,nearby)<=(nearby.r||8)+68){applyDamage(nearby,b.damage*.65,'#baf6ff',false,'CRYSTAL SPLINTER',true);nearby.slow=Math.max(nearby.slow||0,1.4);nearby.frostStacks=Math.min(5,(nearby.frostStacks||0)+1);}}}if(b.type==='aether'){player.novaLaserCritBonus=0;b.aetherPierceCount=(b.aetherPierceCount||0)+1;if(player.laserVulnerability)e.novaVuln=Math.max(e.novaVuln||0,1.5);}}if(b.vengeanceBlade){crimsonBladeHit(e);if(!b.vengeanceBonusProjectile){player.vengeanceAutoHitCount=(player.vengeanceAutoHitCount||0)+1;if(player.vengeanceAutoHitCount>=2){player.vengeanceAutoHitCount=0;const bonusTarget=enemies.filter(o=>o.hp>0&&withinCoreRange(player,o)).sort((a,c)=>dist(player,a)-dist(player,c))[0]||(!blackHole?.inactive&&blackHole&&blackHole.hp>0&&withinCoreRange(player,blackHole)?blackHole:null);if(bonusTarget){const bonusAngle=Math.atan2(bonusTarget.y-player.y,bonusTarget.x-player.x),bonusCount=(player.bloodlettingTimer||0)>0?3:1;for(let shot=0;shot<bonusCount;shot++){const spread=bonusCount===1?0:(shot-(bonusCount-1)/2)*.13,angle=bonusAngle+spread,sideSign=bonusCount===1?((player.vengeanceSideShot=(player.vengeanceSideShot||0)+1)%2===0?-1:1):(shot%2===0?-1:1),sideOffset=sideSign*(player.r+10),originX=player.x+Math.cos(bonusAngle+Math.PI/2)*sideOffset+Math.cos(angle)*3,originY=player.y+Math.sin(bonusAngle+Math.PI/2)*sideOffset+Math.sin(angle)*3;bullets.push({x:originX,y:originY,vx:Math.cos(angle)*player.shotSpeed*.9,vy:Math.sin(angle)*player.shotSpeed*.9,r:2.5,life:2,rangeLeft:CORE_TARGET_RANGE*1.5,damage:player.damage,color:'#ff304f',type:'crimson',pierce:1,hitEnemies:[],vengeanceBlade:true,vengeanceBonusProjectile:true,homingTarget:bonusTarget,homingTargetLocked:true,homingTargetLost:false});}}}}burst(e.x,e.y,'#ff304f',10);burst(e.x+rand(-4,4),e.y+rand(-4,4),'#ffd3dc',4);const impact={type:'vengeanceCrescentImpact',x:e.x,y:e.y,angle:Math.atan2(b.vy,b.vx),life:.30,max:.30,radius:Math.max(24,e.r*1.9),color:'#ff304f'};
 skillFx.push(impact);
 for(const nearby of enemies){if(nearby!==e&&nearby.hp>0&&dist(e,nearby)<=76&&!(b.hitEnemies||[]).includes(nearby)){(b.hitEnemies||(b.hitEnemies=[])).push(nearby);(impact.cleaves??=[]).push({dx:nearby.x-e.x,dy:nearby.y-e.y});applyDamage(nearby,b.damage*.62,'#ff526b',true,'CRIMSON REAVER CLEAVE');burst(nearby.x,nearby.y,'#ff526b',5);}}}if(b.elementalSummon&&b.sourceCore==='ember'){e.burn=Math.max(e.burn||0,3);e.burnDps=Math.max(e.burnDps||0,b.damage*.22);burst(e.x,e.y,'#ff4b2e',5);}if(b.elementalSummon&&b.sourceCore==='frost'){e.frostStacks=(e.frostStacks||0)+1;e.slow=Math.max(e.slow||0,1.8);if(e.frostStacks>=5){e.frostStacks=0;e.frozen=Math.max(e.frozen||0,1.15);applyDamage(e,b.damage*.55,'#baf6ff',true,'MINI-CORE SHATTER');burst(e.x,e.y,'#e8fdff',9);}else burst(e.x,e.y,'#8cecff',4);}}if(b.natureDroneVine){e.vineBound=Math.max(e.vineBound||0,2);skillFx.push({type:'natureVine',x:b.x,y:b.y,tx:e.x,ty:e.y,life:.22,max:.22});skillFx.push({type:'vineImpact',x:e.x,y:e.y,life:.28,max:.28,radius:e.r+10});burst(e.x,e.y,'#70e58a',5);}if((b.ricochetsLeft??(player.ricochet||0))>0){const remainingBounces=(b.ricochetsLeft??(player.ricochet||0))-1;const next=enemies.filter(o=>o!==e&&o.hp>0&&!(b.hitEnemies||[]).includes(o)&&withinCoreRange(player,o)&&dist(e,o)<=RICOCHET_LINK_RANGE).sort((a,c)=>dist(e,a)-dist(e,c))[0];if(next){const ra=Math.atan2(next.y-e.y,next.x-e.x);bullets.push({x:e.x,y:e.y,vx:Math.cos(ra)*Math.max(250,player.shotSpeed*1.25),vy:Math.sin(ra)*Math.max(250,player.shotSpeed*1.25),r:b.r,damage:b.damage*.65,color:b.color,type:b.type,life:1.25,rangeLeft:Math.min(RICOCHET_LINK_RANGE,dist(e,next)+next.r+8),pierce:0,hitEnemies:[e],ricochetsLeft:remainingBounces,isRicochet:true,homingTarget:player?.homingProjectiles?next:null,homingTargetLocked:!!player?.homingProjectiles,homingTargetLost:false});burst(e.x,e.y,b.color,4)}}if((b.pierce||0)>0)b.pierce--;else b.life=0;if(core?.id==='ember'||element?.name==='FIRE'){e.burn=Math.max(e.burn||0,core?.id==='ember'?2.4:2.1);e.burnDps=Math.max(e.burnDps||0,(core?.id==='ember'?8:10)*(player.burnMult||1));e.burnFx=0;e.burnTick=0;e.burnPending=0;} if(element?.name==='FROST'||core?.id==='frost'){if(core?.id==='frost'&&player?.voidWeaponPassive==='stillpoint'&&(e.frozen||0)>0&&!b.fromVoidWeapon){const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));const shatterDamage=player.damage*([1,1.25,1.5,1.75,2][rank-1]);applyDamage(e,shatterDamage,'#e8fdff',false,'GLACIAL SHATTER');skillFx.push({type:'frostPulse',x:e.x,y:e.y,life:.32,max:.32,radius:(e.r||10)+35,color:'#8cecff'});burst(e.x,e.y,'#e8fdff',12);const chill=[1,1,2,2,3][rank-1];for(const nearby of enemies){if(nearby.hp>0&&dist(e,nearby)<=(e.r||10)+45){nearby.frostStacks=(nearby.frostStacks||0)+chill;nearby.slow=Math.max(nearby.slow||0,1.5);if(nearby.frostStacks>=5){nearby.frostStacks=0;nearby.frozen=Math.max(nearby.frozen||0,1.25);}}}if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(e,blackHole)<=(e.r||10)+45){blackHole.frostStacks=(blackHole.frostStacks||0)+chill;blackHole.slow=Math.max(blackHole.slow||0,1.5);}}if(arrowChill(e)){notify('FROZEN · '+e.type.toUpperCase());burst(e.x,e.y,'#c9f8ff',10)}else burst(e.x,e.y,'#8cecff',5);}skillFx.push({type:'autoAttackImpact',x:e.x,y:e.y,life:.22,max:.22,radius:Math.max(10,(e.r||8)+5),color:b.color||'#8cecff'});burst(e.x,e.y,b.color||'#8cecff',5);if(core?.id==='remielle')applyLumineBuildup(e);if(player.chainLightning||core?.id==='flash')triggerChainAttack(e,b.damage);if(element?.name==='VOID'){applyDamage(e,2,element.color,true,'VOID');}burst(b.x,b.y,b.color,3);break}}
 if((!barrage||b.homingTarget===bh)&&!bh.inactive&&dist(b,bh)<bh.r+b.r+2){if(core?.id==='elemental'&&b.prismElement){const boosted=(player.elementalEmpowerTimer||0)>0;applyElementalStrike(bh,b.prismElement,b.damage,boosted,'ELEMENTAL AUTO ATTACK',b);applyElementalAutoSplash(bh,b.prismElement,b.damage*(player?.elementalDamageMult||1)*(boosted?1.12:1)*(b.prismElement==='AETHER'?1.08:1));}else applyDamage(bh,b.damage,b.color,true,b.fromVoidWeapon?'INFERNAL BARRAGE':b.vengeanceBlade?'CRIMSON REAVER':'');if(b.vengeanceBlade){if(!b.vengeanceBonusProjectile){player.vengeanceAutoHitCount=(player.vengeanceAutoHitCount||0)+1;if(player.vengeanceAutoHitCount>=2){player.vengeanceAutoHitCount=0;const bonusTarget=enemies.filter(o=>o.hp>0&&withinCoreRange(player,o)).sort((a,c)=>dist(player,a)-dist(player,c))[0]||(!blackHole?.inactive&&blackHole&&blackHole.hp>0&&withinCoreRange(player,blackHole)?blackHole:null);if(bonusTarget){const bonusAngle=Math.atan2(bonusTarget.y-player.y,bonusTarget.x-player.x),bonusCount=(player.bloodlettingTimer||0)>0?3:1;for(let shot=0;shot<bonusCount;shot++){const spread=bonusCount===1?0:(shot-(bonusCount-1)/2)*.13,angle=bonusAngle+spread,sideSign=bonusCount===1?((player.vengeanceSideShot=(player.vengeanceSideShot||0)+1)%2===0?-1:1):(shot%2===0?-1:1),sideOffset=sideSign*(player.r+10),originX=player.x+Math.cos(bonusAngle+Math.PI/2)*sideOffset+Math.cos(angle)*3,originY=player.y+Math.sin(bonusAngle+Math.PI/2)*sideOffset+Math.sin(angle)*3;bullets.push({x:originX,y:originY,vx:Math.cos(angle)*player.shotSpeed*.9,vy:Math.sin(angle)*player.shotSpeed*.9,r:2.5,life:2,rangeLeft:CORE_TARGET_RANGE*1.5,damage:player.damage,color:'#ff304f',type:'crimson',pierce:1,hitEnemies:[],vengeanceBlade:true,vengeanceBonusProjectile:true,homingTarget:bonusTarget,homingTargetLocked:true,homingTargetLost:false});}}}}burst(bh.x,bh.y,'#ff304f',12);burst(bh.x+rand(-5,5),bh.y+rand(-5,5),'#ffd3dc',4);skillFx.push({type:'vengeanceCrescentImpact',x:bh.x,y:bh.y,angle:Math.atan2(b.vy,b.vx),life:.30,max:.30,radius:Math.max(28,bh.r*.7),color:'#ff304f'});}if(b.elementalSummon&&b.sourceCore==='ember'){bh.burn=Math.max(bh.burn||0,3);bh.burnDps=Math.max(bh.burnDps||0,b.damage*.22);burst(bh.x,bh.y,'#ff4b2e',5);}if(b.elementalSummon&&b.sourceCore==='frost'){bh.frostStacks=(bh.frostStacks||0)+1;bh.slow=Math.max(bh.slow||0,1.8);if(bh.frostStacks>=5){bh.frostStacks=0;bh.frozen=Math.max(bh.frozen||0,1.15);applyDamage(bh,b.damage*.55,'#baf6ff',true,'MINI-CORE SHATTER');burst(bh.x,bh.y,'#e8fdff',9);}else burst(bh.x,bh.y,'#8cecff',4);}skillFx.push({type:'autoAttackImpact',x:bh.x,y:bh.y,life:.22,max:.22,radius:Math.max(14,(bh.r||12)*.45),color:b.color||'#8cecff'});burst(bh.x,bh.y,b.color||'#8cecff',6);if(core?.id==='remielle')applyLumineBuildup(bh);b.life=0;burst(b.x,b.y,b.color,3)}}for(const b of bullets){if((b.life<=0||b.x<-10||b.x>W+10||b.y<-10||b.y>H+10)&&!b.despawnFx){b.despawnFx=true;skillFx.push({type:'autoProjectileFade',x:b.x,y:b.y,angle:Math.atan2(b.vy,b.vx),life:.22,max:.22,color:b.color||'#8cecff',shape:b.type||'default'});}}bullets=bullets.filter(b=>b.life>0&&b.x>-10&&b.x<W+10&&b.y>-10&&b.y<H+10);

}
const volley=survival?survivalVolley(survival.wave):null;
const fireStep=dt*(volley?.tempo??1);
const shotSpeed=volley?.speed??1;
// Wardens only need the grid on a shield pulse.
const wardenAuraCellSize=112;
const wardenAuraGrid=enemies.some(e=>e.role==='warden'&&e.hp>0&&e.shieldPulse<=dt)?new Map():null;
if(wardenAuraGrid)for(const enemy of enemies){if(enemy.hp<=0)continue;const gx=Math.floor(enemy.x/wardenAuraCellSize),gy=Math.floor(enemy.y/wardenAuraCellSize),key=gx+','+gy;let bucket=wardenAuraGrid.get(key);if(!bucket){bucket=[];wardenAuraGrid.set(key,bucket);}bucket.push(enemy);}
for(let e of enemies){
 if(e.impact)stepImpact(e,dt);
 if(e.rooted>0)e.rooted=Math.max(0,e.rooted-dt);if(e.hp<=0)continue;if(e.isMiniBoss&&!survival){e.minionTimer=(e.minionTimer??2.2)-dt;if(e.minionTimer<=0){e.minionTimer=4.2;if(enemies.filter(m=>m.hp>0&&m.guardianMinion).length<8){spawnBossMinion('mini');burst(e.x,e.y,e.color||'#a8f6ff',12);skillFx.push({type:'bossSummonPulse',x:e.x,y:e.y,life:.55,max:.55,radius:42,color:e.color||'#a8f6ff'});sfx('portal');notify('MINI-BOSS · CORE WARDENS SUMMONED');}}if(!e.shieldTriggered&&e.hp<=e.maxHp*.55){e.shieldTriggered=true;e.shieldMax=Math.round(e.maxHp*.40);e.shieldHp=e.shieldMax;e.shieldPulse=0;burst(e.x,e.y,'#a8f6ff',32);skillFx.push({type:'bossShieldPulse',x:e.x,y:e.y,life:.8,max:.8,radius:62,color:e.color||'#a8f6ff'});sfx('ultimate');notify('MINI-BOSS AEGIS · 40% SHIELD ACTIVE');}if(e.shieldTriggered&&(e.shieldHp||0)<=0&&e.hp>0){e.shieldCooldown=(e.shieldCooldown??rand(8,12))-dt;if(e.shieldCooldown<=0&&e.shieldRecasts<2){e.shieldRecasts=(e.shieldRecasts||0)+1;e.shieldMax=Math.round(e.maxHp*(e.shieldRecasts===1?.24:.18));e.shieldHp=e.shieldMax;e.shieldPulse=0;e.shieldCooldown=rand(9,13);burst(e.x,e.y,e.color||'#a8f6ff',24);skillFx.push({type:'bossShieldPulse',x:e.x,y:e.y,life:.75,max:.75,radius:68,color:e.color||'#a8f6ff'});sfx('ultimate');notify(`MINI-BOSS AEGIS · ${Math.round(e.shieldMax/e.maxHp*100)}% SHIELD REACTIVATED`);}}if((e.shieldHp||0)>0)e.shieldPulse=(e.shieldPulse||0)+dt*5;}if(e.novaVuln>0)e.novaVuln=Math.max(0,e.novaVuln-dt);if(e.lumineTimer>0){e.lumineTimer=Math.max(0,e.lumineTimer-dt);if(e.lumineTimer===0)e.lumineStacks=0;}if(e.voidflareDotTimer>0){e.voidflareDotTimer=Math.max(0,e.voidflareDotTimer-dt);e.voidflareDotTick=(e.voidflareDotTick||0)+dt;if(e.voidflareDotTick>=.5){const ticks=Math.floor(e.voidflareDotTick/.5);e.voidflareDotTick-=ticks*.5;const dot=(e.voidflareDotDps||0)*.5*ticks; if(dot>0){applyDamage(e,dot,'#ff9ed8',false,'VOID BURST');burst(e.x+rand(-e.r,e.r),e.y+rand(-e.r,e.r),'#ffd8f0',1);}}}if((e.lightCrystalWaveDotTimer||0)>0){e.lightCrystalWaveDotTimer=Math.max(0,e.lightCrystalWaveDotTimer-dt);e.lightCrystalWaveDotTick=(e.lightCrystalWaveDotTick??.5)-dt;if(e.lightCrystalWaveDotTick<=0){e.lightCrystalWaveDotTick+=.5;applyDamage(e,(e.lightCrystalWaveDotDps||0)*.5,'#ffb9e9',false,'CRYSTAL WAVE DOT');}}if(e.bleedDuration>0)tickBladeBleed(e,dt);if(e.burn>0){e.burn-=dt;const dot=(e.burnDps||8)*dt*Math.max(1,e.burnStacks||1)*enemyDamageFactor(e);if(e.burn<=0)e.burnStacks=0;e.hp-=dot;e.burnPending=(e.burnPending||0)+dot;e.burnTick=(e.burnTick||0)-dt;if(e.burnTick<=0){floatDamage(e.x,e.y,e.burnPending,'#ff9c65',false,'BURN');e.burnPending=0;e.burnTick=.28;}e.burnFx=(e.burnFx||0)-dt;if(e.burnFx<=0){e.burnFx=.12;burst(e.x+rand(-e.r,e.r),e.y+rand(-e.r,e.r),'#ff6b32',2);if(Math.random()<.65)burst(e.x+rand(-e.r,e.r),e.y-e.r,'#ffc45c',1)}}if(e.vineBound>0)e.vineBound=Math.max(0,e.vineBound-dt);if(e.slow>0)e.slow=Math.max(0,e.slow-dt);if(e.frozen>0)e.frozen=Math.max(0,e.frozen-dt);if(e.stunned>0)e.stunned=Math.max(0,e.stunned-dt);const liveNatureDrones=core?.id==='nature'?natureDrones.filter(d=>d.hp>0):[];if(e.natureTargetDroneId===undefined&&liveNatureDrones.length&&Math.random()<.48)e.natureTargetDroneId=liveNatureDrones[Math.floor(Math.random()*liveNatureDrones.length)].id;let enemyTarget=['defense','escort'].includes(roomType)&&defenseShip?defenseShip:player;if(core?.id==='nature'&&liveNatureDrones.length&&e.natureTargetDroneId!==undefined){const chosen=liveNatureDrones.find(d=>d.id===e.natureTargetDroneId);if(chosen)enemyTarget=chosen;else{e.natureTargetDroneId=undefined;}}const targetX=enemyTarget.x,targetY=enemyTarget.y;let ex=targetX-e.x,ey=targetY-e.y,el=Math.hypot(ex,ey)||1;if(hardModeActive()&&!e.isMiniBoss&&!e.isFinalBoss&&e.role!=='warden'){if((e.hardShieldActive||0)>0){e.hardShieldActive=Math.max(0,e.hardShieldActive-dt);if(e.hardShieldActive===0){e.shieldHp=0;e.shieldMax=0;e.hardShieldTimer=e.hardShieldCycle||rand(11,15);}}else{e.hardShieldTimer=(e.hardShieldTimer??rand(5,9))-dt;if(e.hardShieldTimer<=0){e.hardShieldMax=Math.round(e.maxHp*.22);e.shieldMax=Math.max(e.shieldMax||0,e.hardShieldMax);e.shieldHp=Math.max(e.shieldHp||0,e.hardShieldMax);e.hardShieldActive=2.8;e.hardShieldCycle=rand(11,15);e.shieldPulse=0;burst(e.x,e.y,'#ffe38a',9);skillFx.push({type:'bossShieldPulse',x:e.x,y:e.y,life:.55,max:.55,radius:34,color:'#ffe38a'});}}}const moveFactor=(e.frozen>0||e.stunned>0||e.vineBound>0)?0:e.slow>0?.55:survival?.event?.haste??(survival?.event?.kind==='rush'?1.2:1);
if(e.frozen<=0&&(e.stunned||0)<=0){
if((survival||e.titan)&&e.isMiniBoss){
 // Hold position while aiming so the marked lines stay reliable.
 if(!e.salvo){
  e.x+=ex/el*e.speed*moveFactor*dt;
  e.y+=ey/el*e.speed*moveFactor*dt;
 }
 if(e.titan)advanceTitan(e,dt,targetX,targetY,volley,enemyShots,survival?e.damage:14+room*.45);
 else advanceBoss(e,dt,volley,Math.atan2(ey,ex),enemyShots);
}
else if(e.role==='miniboss'){
 e.x+=ex/el*e.speed*moveFactor*dt;
 e.y+=ey/el*e.speed*moveFactor*dt;
 e.cd-=fireStep;
 if(e.cd<=0){
  e.cd=1.65;
  const aim=Math.atan2(targetY-e.y,targetX-e.x),count=5;
  for(let k=0;k<count;k++){
   const angle=aim+(k-(count-1)/2)*.22,dx=Math.cos(angle),dy=Math.sin(angle);
   enemyShots.push({x:e.x+dx*e.r,y:e.y+dy*e.r,vx:dx*165*shotSpeed,vy:dy*165*shotSpeed,
    r:4,life:3,color:e.color,damage:14+room*.45});
  }
 }
}
else if(e.role==='artillery'){if(el>235){e.x+=ex/el*e.speed*moveFactor*dt;e.y+=ey/el*e.speed*moveFactor*dt}else if(el<175){e.x-=ex/el*e.speed*moveFactor*dt;e.y-=ey/el*e.speed*moveFactor*dt}if(e.telegraph>0){e.telegraph-=dt;if(e.telegraph<=0){const aa=e.aimAngle||Math.atan2(targetY-e.y,targetX-e.x);enemyShots.push({x:e.x,y:e.y,vx:Math.cos(aa)*145*shotSpeed,vy:Math.sin(aa)*145*shotSpeed,r:5,life:4,color:e.color,damage:e.damage*1.15});e.cd=2.8;}}else{e.cd-=fireStep;if(e.cd<=0){e.aimAngle=Math.atan2(targetY-e.y,targetX-e.x);e.aimX=targetX;e.aimY=targetY;e.telegraph=.9;e.cd=3.7;}}}
else if(e.role==='rammer'){if(e.chargeWindup>0){e.chargeWindup-=dt;if(e.chargeWindup<=0)e.chargeTime=.48;}else if(e.chargeTime>0){e.chargeTime-=dt;e.x+=e.chargeVx*dt;e.y+=e.chargeVy*dt;if(e.chargeTime<=0){e.chargeVx=0;e.chargeVy=0;e.cd=1.8;}}else{e.x+=ex/el*e.speed*moveFactor*dt;e.y+=ey/el*e.speed*moveFactor*dt;e.cd-=fireStep;if(e.cd<=0){e.chargeWindup=.58;e.chargeX=targetX;e.chargeY=targetY;const ca=Math.atan2(e.chargeY-e.y,e.chargeX-e.x);const chargeSpeed=e.speed*3.25;e.chargeVx=Math.cos(ca)*chargeSpeed;e.chargeVy=Math.sin(ca)*chargeSpeed;e.cd=2.8;}}}
else if(e.role==='shooter'){if(el>175){e.x+=ex/el*e.speed*moveFactor*dt;e.y+=ey/el*e.speed*moveFactor*dt}else if(el<125){e.x-=ex/el*e.speed*moveFactor*dt;e.y-=ey/el*e.speed*moveFactor*dt}e.cd-=fireStep;if(e.cd<=0){e.cd=2.2;enemyShots.push({x:e.x,y:e.y,vx:ex/el*115*shotSpeed,vy:ey/el*115*shotSpeed,r:3,life:3,color:'#ff9d83',damage:e.damage});}}
else if(e.role==='warden'){e.x+=ex/el*e.speed*moveFactor*dt;e.y+=ey/el*e.speed*moveFactor*dt;e.shieldPulse-=dt;if(wardenAuraGrid&&e.shieldPulse<=0){e.shieldPulse=2.8;const cellX=Math.floor(e.x/wardenAuraCellSize),cellY=Math.floor(e.y/wardenAuraCellSize),auraRadiusSq=112*112;for(let gx=cellX-2;gx<=cellX+2;gx++){for(let gy=cellY-2;gy<=cellY+2;gy++){const bucket=wardenAuraGrid.get(gx+','+gy);if(!bucket)continue;for(const ally of bucket){if(ally===e||ally.hp<=0||ally.isMiniBoss)continue;const dx=ally.x-e.x,dy=ally.y-e.y;if(Math.abs(dx)>=112||Math.abs(dy)>=112||dx*dx+dy*dy>=auraRadiusSq)continue;ally.shieldMax=Math.max(ally.shieldMax||0,ally.maxHp*.18);ally.shieldHp=Math.min(ally.shieldMax,Math.max(ally.shieldHp||0,ally.maxHp*.18));}}}burst(e.x,e.y,'#b8a0ff',7);}}
else{const flank=e.role==='hunter'?Math.sin(roomTime*3+(e.x+camera.x+e.y+camera.y)*.02)*24:0;e.x+=((ex/el)*e.speed*moveFactor-(ey/el)*flank*.45)*dt;e.y+=((ey/el)*e.speed*moveFactor+(ex/el)*flank*.45)*dt;}
if(['defense','escort'].includes(roomType)&&defenseShip&&dist(e,defenseShip)<e.r+defenseShip.r){defenseShip.hp=Math.max(0,defenseShip.hp-(e.damage||18)*.42*dt*(challengeModifier?.enemyDamage||1));if(defenseShip.hp<=0){failDefense();return;}}if(dist(e,player)<e.r+player.r+2)enemyContactDamage(e)}}
resolveDefeatedEnemies();if(['horde','ambush'].includes(roomType)&&roomObjective.kills>=roomObjective.target){completeObjectiveRoom();return}
for(let b of enemyShots){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;let droneHit=false;if(core?.id==='nature'){for(const d of natureDrones){if(d.hp>0&&dist(b,d)<b.r+9){d.hp=Math.max(0,d.hp-(b.damage??10));burst(d.x,d.y,'#ff9d83',3);b.life=0;droneHit=true;break;}}}if(!droneHit&&dist(b,player)<b.r+player.r){damagePlayer((b.damage??(12*(1+room*.02+(level-1)*.025)))*(challengeModifier?.enemyDamage||1));b.life=0}if(['defense','escort'].includes(roomType)&&defenseShip&&dist(b,defenseShip)<b.r+defenseShip.r){defenseShip.hp=Math.max(0,defenseShip.hp-5);b.life=0;if(defenseShip.hp<=0){failDefense();return}}let dd=dist(b,bh);if(!bh.inactive&&dd<bh.r+b.r)b.life=0}enemyShots=enemyShots.filter(b=>b.life>0&&b.x>-20&&b.x<W+20&&b.y>-20&&b.y<H+20);
if(bh.hp<=0&&state==='playing'&&!enemies.some(e=>e.isMiniBoss&&e.hp>0)){bh.hp=0;beginCoreCollapse()}for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;p.life-=dt}compactEffectsByLife(particles);updateUI()}

let lastPaint=-Infinity,paintedState,paintedPreview;
// Only repaint the small portrait on menu frames. The paused arena stays asleep.
let portraitFrame=-1,portraitTier=0;
function frame(t){
 const dt=Math.max(0,Math.min(.033,(t-last)/1000||0));
 last=t;
 const active=shouldSimulate(state,roomTransition,ultimateCinematic);
 if(active){
  combatVisuals.advance(dt,player,reducedMotion.matches);
  signatures.advance(dt);
  update(dt);
  if(survival&&state==='playing'&&roomTime>=saveAt)saveSurvival();
  if(drill)tickTraining(dt);
 }
 if((state==='coreselect'||state==='evolution')&&coreMedia.art){
  const tick=reducedMotion.matches?0:Math.floor(t*.03);
  if(portraitFrame!==tick||canvasDirty){
   const choosing=state==='coreselect';
   const id=choosing?cores[$('modal').dataset.selectedCore]?.id:core?.id;
   const canvas=choosing?coreMedia.art.get(id)?.portrait:$('evolutionPreview');
   if(canvas?.isConnected){
    paintEvolution(canvas,coreMedia,id,choosing?portraitTier:Number(canvas.dataset.tier),t*.001,reducedMotion.matches);
    if(choosing)signatures.portrait(canvas,id,saveData.equippedVoidWeapons?.[id],drawIcon,t*.001,reducedMotion.matches);
   }
   portraitFrame=tick;
  }
 }
 const changed=canvasDirty||paintedState!==state||paintedPreview!==hoveredWorldPreview;
 if(shouldPaint(state,t-lastPaint,changed,active,reducedMotion.matches)){
  renderHud();
  draw();
  canvasDirty=false;
  paintedState=state;
  paintedPreview=hoveredWorldPreview;
  lastPaint=t;
 }
 requestAnimationFrame(frame);
}
