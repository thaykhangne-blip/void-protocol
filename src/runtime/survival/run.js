// Runtime bridge for the endless arena. A run is committed only on deploy,
// so backing out of core selection never discards an existing checkpoint.
let survival=null,survivalData,saveAt=0,survivalSaved=true;
try{survivalData=readSurvival(localStorage.getItem(survivalKey));}
catch{survivalData=readSurvival(null);survivalSaved=false;}

function storeSurvival(data){
 survivalData=data;
 if(developerMode)return true;
 try{
  localStorage.setItem(survivalKey,JSON.stringify(data));
  survivalSaved=true;
 }catch{survivalSaved=false;}
 return survivalSaved;
}

// Write the receipt in the same save as the balance. Replaying a checkpoint
// after a reload or an interrupted save can only pay the difference.
function bankSurvivalFragments(){
 const total=survivalFragments(survival);
 if(!total)return true;
 const receipt=saveData.lastSurvivalAward;
 const paid=receipt?.id===survival.rewardId?receipt.total:0;
 if(total<=paid)return true;
 saveData.coreCurrency=(saveData.coreCurrency||0)+total-paid;
 saveData.lastSurvivalAward={id:survival.rewardId,total};
 if(persist())return true;
 saveData.coreCurrency-=total-paid;
 saveData.lastSurvivalAward=receipt;
 return false;
}

function saveSurvival(){
 if(!survival||!core||!player||player.hp<=0||state==='dead')return false;
 saveAt=roomTime+12;
 try{
  const payload=packArena({
   width:W,height:H,camera,run:survival,player,build,level,xp,xpNext,levelUpsPending,coreEvolutionQueue,
   shards,energy,kills,ultLevel,roomTime,spawnTimer,shootCd,dash,dashCooldown,enemies,enemyShots,
   bullets,lasers,xpDrops,elementalSummons,skillMissiles,skillFx,ultFx,featherTraps,remielleFeathersSpawnedThisRoom,
   environmentHazards,hazardSpawnTimer,hazardHitCooldown,companionCombatState,roomCombatStats,
   ultimateCinematic,clock:performance.now()
  });
  const stored=storeSurvival({...survivalData,checkpoint:{version:1,coreId:core.id,tier:evolutionTier(core.id,player),level,time:roomTime,
   score:survivalScore(survival,roomTime),payload}});
  survivalSaved=stored&&bankSurvivalFragments();
  return survivalSaved;
 }catch{survivalSaved=false;return false;}
}

function startSurvival(resume=false){
 let arena=null;
 if(resume){
  try{
   const check=survivalData.checkpoint;
   arena=unpackArena(check.payload);
   if(!cores.some(c=>c.id===check.coreId))throw Error('Unknown core');
  }catch{showSurvivalMenu('Unable to load this run. Your records are still available.');return;}
 }
 survival=arena?.run||newSurvival();
 // A checkpoint from before fragment awards gets one stable receipt key.
 if(!survival.rewardId)survival.rewardId='legacy-'+arena.clock+'-'+arena.roomTime;
 currentWorld=3;
 start(resume);
 if(!arena){
  xpNext=survivalXPRequired(level);
  return;
 }
 core=cores.find(c=>c.id===survivalData.checkpoint.coreId);
 element=nativeElementForCore(core.id);
 // The saved player already has the loadout and temporary modifiers applied.
 player=Object.assign(newPlayer(),arena.player,{core,element});
 restoreCoreArmor(player,core);
 natureDrones=player.natureDrones||[];
 Object.assign(camera,arena.camera);
 ({build,level,xp,xpNext,levelUpsPending,coreEvolutionQueue,shards,energy,kills,ultLevel,
  roomTime,spawnTimer,shootCd,dash,dashCooldown,enemies,enemyShots,bullets,lasers,xpDrops,
  elementalSummons,skillMissiles,skillFx,ultFx,featherTraps,remielleFeathersSpawnedThisRoom,
  environmentHazards,hazardSpawnTimer,hazardHitCooldown,companionCombatState,roomCombatStats,
  ultimateCinematic}=arena);
 syncCoreRelics(player,build);
 restoreAscension();
 if(!player.weaponScalingV2&&player.voidWeaponStatBonusesApplied){
   player.damage-=player.voidWeaponDamageBonus||0;
   player.weaponScalingV2=true;
 }
 // Runs from before the boss clock may already have a Warden or a pending arrival.
 if(!Number.isFinite(survival.nextBoss)){
  survival.bossDeck=[];
  survival.nextBoss=survival.bossPending?roomTime:Math.max(45,roomTime+10);
  delete survival.bossPending;
  for(const e of enemies)if(e.isMiniBoss)Object.assign(e,{isBoss:true,pattern:'fan',art:7});
 }
 // Carry the fraction earned on an older XP bar into the new table once.
 const required=survivalXPRequired(level);
 if(xpNext!==required){
  xp=xpNext>0?Math.min(required-1,Math.round(xp*required/xpNext)):0;
  xpNext=required;
 }
 elementalSummons=activePrismSummons(elementalSummons,core.id,ultLevel);
 // Earlier saves predate DEF and used the unboosted attack curve.
 // Upgrade once, preserving missing HP and the ratio of Aether's ATK debuff.
 for(const e of enemies){
  const sample=pressure(e.scaledAt??roomTime);
  e.scaledAt??=roomTime;
  if(e.armor==null)scaleSurvivalAttack(e,sample.damage/sample.baseDamage);
  e.armor=enemyArmor(e,sample.armor);
 }
 resumeSurvivalMarks(arena.clock);
 // Portal-era runs stopped the event clock after a single encounter.
 // Keep any live objective, purchases and fleet, then restart the rotation.
 if(survival.routed||player.routeFork||player.route){
  survival.deck=['shop'];
  survival.nextEvent=Math.max(firstMarketAt,roomTime+7);
  if(player.routeFork){
   // A saved fork already paid its route bonus, but not the wave reward.
   player.inv=Math.max(player.inv||0,1.25);
   advanceSurvivalWave();
  }
  delete player.routeFork;
  delete player.route;
  delete player.lastMarketStock;
  delete survival.routed;
  delete survival.routeClock;
 }
 locateSurvivalEvent();
 reflowRoom(arena.width,arena.height);
 saveAt=roomTime+12;
 combatStatsDirty=true;
 state='playing';
 $('phase').textContent='SURVIVAL';
 updateUI();last=performance.now();
 if(coreEvolutionQueue.length)showCoreEvolution();
 else if(levelUpsPending)showLevelUp();
 else hideModal();
}

// Rebase wall-clock debuffs so time outside the game doesn't consume them.
function resumeSurvivalMarks(clock){
 const now=performance.now();
 for(const e of enemies)for(const key of ['companionDeathMarkUntil','echoMarkUntil','flashUltVulnerabilityUntil']){
  if(e[key])e[key]=now+Math.max(0,e[key]-clock);
 }
}

function leaveSurvival(){
 station=null;
 endUltimateCinematic();
 returnBuildPanelHome();
 pausedPageNodes=null;pendingCoreSkill=false;
 survival=null;movement.clear(true);
 currentWorld=Math.max(0,Math.min(worlds.length-1,saveData.lastWorld||0));
 clearRoomProjectiles();
 enemies=[];portals=[];objectiveNodes=[];blackHole=null;
 natureDrones=[];elementalSummons=[];xpDrops=[];
 player=core=null;
 showSurvivalMenu();
}

function finishSurvival(){
 if(state==='dead')return;
 state='dead';movement.clear(true);sfx('defeat');
 const result={coreId:core.id,time:roomTime,wave:survival.wave,kills,level,
  score:survivalScore(survival,roomTime),combo:survival.bestCombo,bosses:survival.bosses,fragments:survivalFragments(survival)};
 const record=result.score>survivalData.bestScore;
 const paid=bankSurvivalFragments();
 storeSurvival(recordSurvival(survivalData,result));
 survivalSaved=survivalSaved&&paid;
 showSurvivalResult(result,record);
}

function spawnSurvivalPack(count,threat,boss=false){
 const wave=survival.wave;
 // Later packs increasingly cut across a moving pilot's path. Keep the
 // same approach distance and random spread, including during Frenzy.
 const intercept=!boss&&(movement.x||movement.y)&&Math.random()<threat.interceptChance;
 const direction=intercept?Math.atan2(movement.y,movement.x)+rand(-.72,.72):Math.random()*Math.PI*2;
 for(let i=0;i<count&&enemies.length<fleetSlots(blackHole);i++){
  // Packs alternate flanks. Larger screens should not buy extra seconds
  // of safety, so use a fixed approach distance with a brief warp shimmer.
  const a=direction+i*2.4+rand(-.18,.18);
  const distance=rand(340,430);
  const pool=worlds[Math.floor(Math.random()*Math.min(4,wave))].enemies;
  const roles=pool.filter(s=>({chaser:1,runner:1,shooter:2,tank:3,hunter:3,rammer:4,artillery:5,warden:6}[s.role]||1)<=wave);
  const spec=pick(boss?roles:patrolPool(roles,enemies,wave,'wave'));
  const chief=boss?nextBoss(survival,enemies):null;
  const elite=!boss&&threat.eliteChance>0&&Math.random()<threat.eliteChance;
  const evolutionScale=player.ascension>=15?1+Math.min(boss?.16:.08,Math.max(0,wave-4)*.015):1;
  const hp=Math.round(evolutionScale*threat.hp*(boss?threat.wardenHull*(chief.titan?1.28:1):spec.hp*(elite?2.3:1)));
  const e={...spec,id:'horde-'+Math.random().toString(36).slice(2),
   x:player.x+Math.cos(a)*distance,y:player.y+Math.sin(a)*distance,
   role:boss?'miniboss':spec.role,type:spec.type,
   r:boss?34:elite?15:spec.role==='tank'?13:10,color:elite?'#ffd168':spec.color,
   ...chief,isBoss:boss,
   hp,maxHp:hp,scaledAt:roomTime,isMiniBoss:boss,isElite:elite,cd:rand(1.1,1.9),
   speed:threat.speed*(chief?.titan ? .74 : boss ? .86 : spec.speed),
   damage:threat.damage*(boss?1.35:spec.damage)*(elite?1.3:1),
   slow:0,burn:0,frozen:0,frostStacks:0,telegraph:0,shieldHp:0,shieldMax:0,
   shieldPulse:rand(1,2),chargeTime:0,chargeWindup:0,chargeVx:0,chargeVy:0};
  if(e.role==='mimic'){e.inactive=true;e.baitTime=8;}
  e.armor=enemyArmor(e,threat.armor);
  enemies.push(e);
  if(boss){
   (survival.cinematics??=[]).push({...chief,defeated:false});
   sfx('portal');
  }
  burst(e.x,e.y,e.color,boss?26:5);
 }
}

function locateSurvivalEvent(){
 const event=survival.event;
 // Use the existing sector camera, radar, and resize path for beacons.
 objectiveNodes=event&&['shop','relay','cache','circuit','ring'].includes(event.kind)?[event]:[];
}

function openEncounter(){
 const kind=nextEncounter(survival);
 const event=encounterRules(kind,survival.wave);
 const point=kind==='ring'?player:eventPoint(player,W,H,rand(0,Math.PI*2));
 event.x=point.x;
 event.y=point.y;
 if(kind==='shop'){
  const picks=randomPerks(levelPerks(),core.id==='corvus'?3:2);
  event.stock=picks.map((perk,i)=>({title:perk.title,cost:25+10*i+3*(survival.wave-1),sold:false}));
  if(core.id!=='corvus')event.stock.push({repair:true,title:'HP REPAIR',cost:15,sold:false});
 }
 survival.event=event;
 survival.notice=null;
 locateSurvivalEvent();
 sfx('portal');
}

function canBuyRepair(){
 if(core.id==='corvus')return false;
 if(!player.vengeanceBloodConversion)return player.hp<player.maxHp;
 return (player.vengeanceShieldHp||0)+(player.vengeanceHealingShield||0)<1.5*player.maxHp;
}

function fieldMarketAlternatives(stock,perks){
 return perks.filter(perk=>!stock.some(item=>item.title===perk.title)&&perkAvailable(perk));
}

function rerollSurvivalMarket(){
 const event=survival?.event;
 if(state!=='playing'||!canTrade(event,player,ultimateCinematic))return;
 const slots=event.stock.filter(item=>!item.repair&&!item.sold);
 if(!slots.length)return;
 const picks=randomPerks(fieldMarketAlternatives(event.stock,levelPerks()),slots.length);
 if(!picks.length)return;
 // Keep prices, purchases and the repair slot fixed for this visit.
 event.stock=event.stock.map(item=>{
  if(item.repair||item.sold||!picks.length)return item;
  return {...item,title:picks.pop().title};
 });
 sfx('ui');updateUI();saveSurvival();
}

function buySurvivalItem(index){
 const event=survival?.event;
 if(state!=='playing'||!canTrade(event,player,ultimateCinematic))return;
 const item=event.stock[index];
 if(!item||item.sold||shards<item.cost)return;
 if(item.repair){
  if(!canBuyRepair())return;
  restoreHull(Math.ceil(player.maxHp*.3));
 }else{
  const perk=levelPerks().find(o=>o.title===item.title);
  if(!perk||!perkAvailable(perk))return;
  const before=build.length;
  perk.action();
  if(build.length===before)build.push(perk.title);
 }
 item.sold=true;
 shards-=item.cost;
 sfx('level');updateUI();
 saveSurvival();
}

function secureEncounter(event){
 const {kind}=event;
 const points={relay:450,cache:200,circuit:400,bounty:500,gauntlet:750,storm:300,ring:350}[kind]+(event.tier??0)*75;
 survival.events++;
 saveAt=0;
 survival.eventScore+=points;
 survival.notice={text:eventNames[kind]+' · +'+points+' PTS',until:roomTime+2.4};
 addShards(kind==='relay'?45:30);
 addEnergy(kind==='relay'?35:15);
 if(kind==='relay')restoreHull(Math.ceil(player.maxHp*.25));
 if(kind==='cache')for(const orb of xpDrops){orb.x=player.x;orb.y=player.y;}
 burst(player.x,player.y,'#84ffd4',28);
 sfx('level');
}

function tickEncounter(dt){
 const event=survival.event;
 if(!event)return;
 const outcome=updateEvent(event,dt,dist(player,event)<=event.r);
 if(outcome==='advance'){
  burst(event.x,event.y,'#89aaff',16);
  Object.assign(event,eventPoint(player,W,H,rand(0,Math.PI*2)));
  sfx('portal');
  return;
 }
 if(outcome==='active'){
  if(event.kind==='storm'||event.kind==='gauntlet'||event.kind==='ring'){
   advanceHazard(event,player,movement,dt,()=>{
    damagePlayer(pressure(roomTime).baseDamage*1.15,false);
    burst(player.x,player.y,'#ff8166',12);
   });
  }
  return;
 }
 if(outcome==='secured')secureEncounter(event);
 survival.event=null;
 survival.nextEvent=roomTime+rand(7,11)-(event.tier??0);
 locateSurvivalEvent();
}

function scaleSurvivalAttack(e,factor){
 if(Number.isFinite(e.damage))e.damage*=factor;
 if(Number.isFinite(e.aetherBaseDamage))e.aetherBaseDamage*=factor;
}

function advanceSurvivalWave(){
 const wave=waveAt(roomTime);
 if(wave>survival.wave){
  survival.wave=wave;
  // A full screen of early enemies cannot freeze the difficulty curve.
  const now=pressure(roomTime);
  for(const e of enemies){
   // A fresh spawn just before the wave changes has already received
   // most of this increase. Older checkpoints lack the sample time.
   const before=pressure(e.scaledAt??Math.max(0,roomTime-waveSeconds));
   e.scaledAt=roomTime;
   e.speed*=now.speed/before.speed;
   scaleSurvivalAttack(e,now.damage/before.damage);
   // HP is locked at spawn so crossing a wave never heals a wounded enemy.
   e.armor=enemyArmor(e,now.armor);
  }
  if(player.repairMatrix)restoreHull(8*Math.min(3,player.repairMatrix));
  addShards(12);
  saveAt=0;
  spawnTimer=0;
 }
}

function tickSurvival(dt){
 advanceSurvivalWave();
 if(!survival.event&&roomTime>=survival.nextEvent)openEncounter();
 tickEncounter(dt);
 if(state==='dead')return;
 spawnTimer-=dt;
 const due=roomTime>=survival.nextBoss;
 if(spawnTimer>0&&!due)return;
 const slots=fleetSlots(blackHole);
 let active=0;
 for(const enemy of enemies)if(enemy.isMiniBoss&&enemy.hp>0)active++;
 // From the fourth arrival onward a surviving boss can have company.
 // A delayed arrival cannot build up a queue of back-to-back spawns.
 if(due&&active<(roomTime>=210?2:1)&&enemies.length<slots){
  spawnSurvivalPack(1,pressure(roomTime),true);
  active++;
  survival.nextBoss=roomTime+bossInterval(roomTime);
 }
 if(spawnTimer>0)return;
 const threat=pressure(roomTime);
 const kind=survival.event?.kind;
 const hunt=kind==='bounty'||kind==='gauntlet';
 const surge=kind==='rush'?6:hunt?3:0;
 // Reserve the second slot before the first wave can reach the sector limit.
 const capacity=Math.min(threat.cap+surge,slots-(2-active));
 const free=capacity-enemies.length;
 if(free>0)spawnSurvivalPack(Math.min(free,threat.batch),threat);
 spawnTimer=threat.interval*(kind==='rush'?.45:hunt?.65:1);
}

function checkpointSurvivalOnHide(){
 if(survival&&core&&player&&state!=='dead')saveSurvival();
}
window.addEventListener('pagehide',checkpointSurvivalOnHide);
