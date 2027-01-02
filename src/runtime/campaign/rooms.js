function makeRoomPlan(){
  if(currentWorld===-1)return Array(trainingSession.total+1).fill('training');
  const plan=Array(world().rooms+1).fill(null);
  plan[1]='singularity';
  for(const n of [5,10,15])plan[n]='miniboss';
  plan[world().rooms]='finalboss';
  return plan;
}

function restorePhaseFlowStats(){
  if(!player)return;
  if(player.phaseFlowBaseRate!==null&&player.phaseFlowBaseRate!==undefined)player.fireRate=player.phaseFlowBaseRate;
  player.phaseFlowCritBonus=0;
  player.phaseFlowBaseCrit=null;
  player.phaseFlowBaseRate=null;
  player.phaseFlowBaseSpeed=null;
  player.skillShield=0;
  player.skillShieldHp=0;
  player.skillShieldMax=0;
}

function clearAuralisRoomEffects(){
  if(core?.id!=='remielle'||!player)return;
  restorePhaseFlowStats();
  player.skillActive=0;
  player.phaseFlowTick=0;
  skillFx=skillFx.filter(fx=>fx.type!=='lightLance');
  updateUI();
}

function roomTypeName(){
  return ({
    singularity:'SINGULARITY HUNT',
    miniboss:'MINIBOSS',
    finalboss:'FINAL BOSS',
    horde:'HOSTILE SWARM',
    defense:'SHIP DEFENSE',
    cargo:'CARGO RUN',
    survival:'LAST STAND',
    ambush:'AMBUSH',
    escort:'SHIP ESCORT',
    multiObjective:'BEACON CONTROL',
    lockdown:'KEY HUNT',
    challenge:'ELITE CONTRACT',
    storm:'STARFALL',
    ring:'CONTAINMENT'
  })[roomType]||'COMBAT'
}

function clearFlashRoomEffects(){
  if(player){player.flashFieldTimer=0;player.flashFieldTick=0;player.flashLinkTimer=0;player.flashLinkTargets=[];}
  for(const e of enemies){e.flashLinkedUntil=0;e.flashLinkGroup=[];e.stunned=0;}
  lightningArcs=[];
  skillFx=skillFx.filter(fx=>fx.type!=='flashLinkPulse');
}

function clearNatureRoomEffects(){
  skillFx=skillFx.filter(fx=>!['natureVine','natureRay','vineLeaf','vineImpact','natureHeal','natureMuzzle','natureDroneVine','natureOverdrive','natureOverdrivePulse'].includes(fx.type));
  bullets=bullets.filter(b=>!b.natureDroneShot&&!b.natureDroneVine);
  damageTexts=damageTexts.filter(d=>!String(d.text||'').includes('HP'));
}

function completeObjectiveRoom(){
  if(state!=='playing'||objectiveClearing)return;
  if(roomType==='challenge'&&challengeModifier){
    addShards(challengeModifier.bonusShards);
    notify(`CONTRACT CLEARED · +${challengeModifier.bonusShards} BONUS VOID SHARDS`);
  }
  objectiveClearing=true;
  clearFxType=roomType;
  clearAuralisRoomEffects();
  clearFlashRoomEffects();
  clearNatureRoomEffects();
  state='collapse';
  sfx('clear');
  collapseTimer=1.15;
  collapseAge=0;
  pendingPortalReveal=false;
  enemies=[];
  enemyShots=[];
  bullets=[];
  lasers=[];
  addEnergy(15);
  blackHole={x:W/2,y:H/2,r:8,baseR:8,hp:Infinity,maxHp:Infinity,spin:0,elite:false,isFinalBoss:false,isObjectiveClear:true,inactive:true,fire:Infinity,gravityTick:Infinity,age:0,kills:0,dangerRadius:0};
  notify('OBJECTIVE COMPLETE · +15 ENERGY');
  for(let i=0;i<32;i++)burst(W/2+rand(-50,50),H/2+rand(-40,40),pick(['#72f6ff','#83ffc5','#ffe38a']),2)
}

function failDefense(){
  if(state==='dead')return;
  state='dead';
  sfx('defeat');
  saveData.bestRooms[currentWorld]=Math.max(saveData.bestRooms[currentWorld]||0,cleared);
  persist();
  showModal('ESCORT DESTROYED','SHIP LOST',roomType==='escort'?'Protect the ship until it reaches the last waypoint.':'Protect the ship until time runs out.',[{glyph:'↻',title:'NEW RUN',desc:'Choose a core and start over.',action:()=>{run++;start()}}])
}

function clearRoomProjectiles(){
  bullets.length=0;
  lasers.length=0;
  enemyShots.length=0;
  skillMissiles.length=0;
  lightningArcs.length=0;
  particles.length=0;
  damageTexts.length=0;
  skillFx=[];
  ultFx=[];
  featherTraps=[];
}

function enterRoom(){
  camera.x=camera.y=0;
  movement.clear();
  combatVisuals.reset();
  signatures.reset();
  // Fly into the next room from the chosen lane.
  if(player){
    const entry=player.portalEntryEdge?{edge:player.portalEntryEdge}:randomCoreEdge(),pad=(player.r||12)+10;
    player.portalEntryEdge=null;
    player.roomEntry={
      elapsed:0,
      duration:.72,
      startX:entry.edge==='left'?-pad:entry.edge==='right'?W+pad:entry.edge==='top'?W/2:entry.edge==='bottom'?W/2:entry.x,
      startY:entry.edge==='top'?-pad:entry.edge==='bottom'?H+pad:entry.edge==='left'||entry.edge==='right'?H/2:entry.y,
      targetX:W/2,
      targetY:H/2
    };
    player.x=player.roomEntry.startX;
    player.y=player.roomEntry.startY;
  }
  // Room transitions must always release Aether's Black Sun auto-attack lock from the previous room.
  shootCd=0;
  if(player){player.voidWeaponOnPrimaryAttack=null;player.aetherBeamQueue=[];}
  let recovered;
  if(currentWorld>=0&&room===10){
    const evidence=corporateMemos.find(entry=>entry.worldIndex===currentWorld&&entry.unlockRoom===10);
    if(evidence&&!saveData.storyProgress.recoveredFiles.includes(evidence.id)){
      saveData.storyProgress.recoveredFiles.push(evidence.id);
      persist();
      recovered=evidence.id;
    }
  }
  companionCombatState.projectiles=[];
  roomCombatStats={damageDealt:0,healingReceived:0,damageReceived:0,companionDamageDealt:0,companionHealing:0,companionShieldAbsorbed:0,companionDamagePrevented:0,companionExecutions:0,companionBarrierGranted:0};
  combatStatsDirty=true;
  clearRoomProjectiles();
  clearFlashRoomEffects();
  clearAuralisRoomEffects();
  clearNatureRoomEffects();
  featherTraps=[];
  remielleFeathersSpawnedThisRoom=0;
  skillFx=[];
  ultFx=[];
  if(player){
    if(player.frostBaseFireRate!=null){player.fireRate=player.frostBaseFireRate;delete player.frostBaseFireRate;player.frostEmpowerTimer=0;}
    if(player.phaseFlowBaseRate!==null&&player.phaseFlowBaseRate!==undefined)restorePhaseFlowStats();
    if((player.natureUltBuffTimer||0)>0){player.damage/=player.natureUltDamageMult||1;player.fireRate/=player.natureUltRateMult||1;}
    player.natureUltBuffTimer=0;
    player.natureOverdrive=0;
    player.natureUltDamageMult=1;
    player.natureUltRateMult=1;
    player.natureUltHealMult=1;
    player.frostStormTimer=0;
    player.frostStormTick=0;
    player.frostStormPower=1;
    player.flashFieldTimer=0;
    player.flashFieldTick=0;
    player.flashFieldPower=1;
    player.voidflareDotTimer=0;
    player.voidflareDotDps=0;
    player.voidflareDotTick=0;
    player.ultHaste=0;
    if(core?.id==='vengeance'&&(player.bloodlettingMaxHpPenalty||0)>0){
      player.maxHp+=player.bloodlettingMaxHpPenalty;
      player.bloodlettingMaxHpPenalty=0;
      player.bloodlettingTimer=0;
      player.hp=Math.min(player.hp,player.maxHp);
    }
    player.vengeanceUltTimer=0;
    player.vengeanceShieldHp=0;
    player.vengeanceShieldCap=0;
    player.vengeanceShieldDuration=0;
    player.skillActive=0;
    if(core?.id==='corvus'){
      player.sovereign=player.veilWindow=player.counterFlash=player.siphonTime=player.reapCooldown=player.wingTime=player.murderTime=0;
      player.swingHeals=[];
      player.drainReady=1;
      player.nextDrainFx=0;
    }
    player.skillShield=0;
    player.skillShieldHp=0;
    player.skillShieldMax=0;
    player.inv=0;
    player.bound=0;
    player.frozen=0;
    player.slow=0;
    player.burn=0;
    player.burnDps=0;
    player.burnTick=0;
    player.natureBind=0;
    player.natureOverdriveBind=0;
    player.flashFieldTimer=0;
    player.flashLinkTimer=0;
    player.flashLinkTargets=[];
  }
  stageXpEarned=0;
  stageXpCap=Math.max(36,Math.round(xpRequired(level)*1.25));
  portals=[];
  clearRoomProjectiles();
  enemies=[];
  roomTime=0;
  spawnTimer=.8;
  objectiveClearing=false,pendingCoreSkill=false,clearFxType='singularity';
  roomKills=0;
  defenseShip=null;
  cargoRoute=null;
  escortRoute=null;
  objectiveNodes=[];
  keyNodes=[];
  challengeModifier=null;
  const miniBossRoom=currentWorld!==-1&&[5,10,15].includes(room),finalBossRoom=currentWorld!==-1&&room===20;
  roomType=miniBossRoom?'miniboss':finalBossRoom?'finalboss':(roomPlan[room]||'singularity');
  const coreActive=['singularity','miniboss','finalboss'].includes(roomType);
  const rules=campaignRules(roomType,room,currentWorld);
  roomObjective={type:roomType,kills:0,target:rules.target,duration:rules.duration,progress:0,bonus:0};
  if(['storm','ring'].includes(roomType)){
    roomObjective.hazard={
      ...encounterRules(roomType,1+rules.tier*3),
      x:W/2,
      y:H/2,
      duration:rules.duration,
      left:rules.duration
    };
  }
  const lateStageCoreFactor=currentWorld===-1||room<10?1:1.25+(room-10)*.075+Math.pow((room-10)/10,2)*.25;
  const coreHp=Math.round((finalBossRoom?1850+currentWorld*420:135+room*17)*(1+(level-1)*.078)*(1+currentWorld*.18+Math.pow(currentWorld,2)*.012)*(1+room*.022+Math.pow(room,1.2)*.003+Math.pow(room/20,2)*.08)*(currentWorld===-1?1:finalBossRoom?2.4:miniBossRoom?2.0:(2.5+currentWorld*.75)*(room>=10?1.35:1))*lateStageCoreFactor);
  if(coreActive){
    const progression=1+Math.max(0,level-1)*.035+Math.max(0,cleared)*.012;
    blackHole={
      x:rand(170,W-170),
      y:rand(120,H-120),
      r:finalBossRoom?43:19,
      baseR:finalBossRoom?43:19,
      hp:Math.round(coreHp*(finalBossRoom?progression*1.18:progression)),
      maxHp:Math.round(coreHp*(finalBossRoom?progression*1.18:progression)),
      spin:0,
      elite:finalBossRoom||miniBossRoom,
      isFinalBoss:finalBossRoom,
      attackTint:world().accent,
      fire:finalBossRoom?.95:miniBossRoom?1.15:1.6,
      gravityTick:finalBossRoom?.9:1.2,
      age:0,
      kills:0,
      dangerRadius:finalBossRoom?220:miniBossRoom?190:172,
      shieldHp:0,
      shieldMax:0,
      shieldRecasts:0,
      shieldCooldown:rand(10,14),
      singularityShieldTimer:rand(8,12),
      singularityShieldActive:0,
      halfHpMinionsSpawned:false,
      minionTimer:2.8,
      bossPhase:1,
      breakVulnerable:0,
      breakRecover:0,
      breakMaxHp:Math.round(coreHp*(.18+currentWorld*.025)),
      breakHp:Math.round(coreHp*(.18+currentWorld*.025)),
      debuffTimer:5,
      variant:(room===5?0:room===10?1:2)
    };
    blackHole.armor=singularityArmor(blackHole);
  }else{
    blackHole={x:-1000,y:-1000,r:1,baseR:1,hp:Infinity,maxHp:Infinity,spin:0,elite:false,isFinalBoss:false,inactive:true,fire:Infinity,gravityTick:Infinity,age:0,kills:0,dangerRadius:0};
  }
  if(blackHole?.isFinalBoss&&player.ascension>=15){
    blackHole.hp=blackHole.maxHp=Math.round(blackHole.maxHp*(player.ascension>=20?1.15:1.08));
  }
  if(hardModeActive()&&blackHole&&!blackHole.inactive&&Number.isFinite(blackHole.hp)){
    blackHole.hp=Math.round(blackHole.hp*1.65);
    blackHole.maxHp=blackHole.hp;
    blackHole.dangerRadius*=1.12;
    blackHole.fire=Math.max(.55,(blackHole.fire||1)*.82);
    blackHole.gravityTick=Math.max(.55,(blackHole.gravityTick||1)*.82);
  }
  if(roomType==='defense'||roomType==='escort')defenseShip={x:W*.5,y:H*.5,r:22,hp:currentWorld===-1?900:roomType==='escort'?560:420,maxHp:currentWorld===-1?900:roomType==='escort'?560:420};
  if(hardModeActive()&&defenseShip){defenseShip.hp=Math.round(defenseShip.hp*1.35);defenseShip.maxHp=defenseShip.hp;}
  if(roomType==='escort'){
    escortRoute={points:[{x:W*.18,y:H*.25},{x:W*.82,y:H*.25},{x:W*.82,y:H*.75},{x:W*.18,y:H*.75},{x:W*.5,y:H*.5}],index:0,speed:Math.max(34,Math.min(W,H)*.13)};
    roomObjective.duration=currentWorld===-1?22:42;
  }
  if(roomType==='cargo')cargoRoute=createCargoRoute(0,rules.deliveries);
  if(roomType==='multiObjective'){
    objectiveNodes=Array.from({length:roomObjective.target},(_,i)=>({x:W*(.22+i*.28),y:H*(i===1?.72:.30),r:25,progress:0,captured:false,label:['A','B','C'][i],color:['#72f6ff','#ffe38a','#c29aff'][i]}));
  }
  if(roomType==='lockdown'){keyMaze=createKeyMaze();keyNodes=keyMaze.keys;roomObjective.target=3;}
  if(roomType==='challenge'){
    challengeModifier=rules.modifier;
    roomObjective.bonus=challengeModifier.bonusShards;
  }
  player.x=W/2;
  player.y=H/2;
  if(player.roomEntry){player.x=player.roomEntry.startX;player.y=player.roomEntry.startY;}
  if(roomType==='lockdown'&&keyMaze){
    if(player.roomEntry){
      player.roomEntry.targetX=keyMaze.start.x;
      player.roomEntry.targetY=keyMaze.start.y;
    }else{player.x=keyMaze.start.x;player.y=keyMaze.start.y;}
  }
  if(finalBossRoom&&currentWorld===terminus.id)positionHollowSun(blackHole,W,H,player.roomEntry);
  player.inv=1.5;
  if(miniBossRoom)spawnMiniBoss();
  if(!survival&&currentWorld>=0&&player.signalJob?.step===room)deploySignalPatrol();
  // The first playable frame follows the entrance fade. Queue the insert
  // with the objective so a checkpoint can resume on either side of it.
  if(miniBossRoom||finalBossRoom)roomObjective.arrival=finalBossRoom?world().boss:campaignBossName(room);
  if(recovered)roomObjective.recovered=recovered;
  if(miniBossRoom||finalBossRoom)sfx('boss_incoming');
  if(finalBossRoom)notify(`FINAL BOSS · ${world().boss}`);
  else if(miniBossRoom)notify('DEFEAT THE MINIBOSS AND DESTROY THE SINGULARITY');
  else if(roomType==='singularity')notify('DESTROY THE SINGULARITY');
  else if(roomType==='horde'||roomType==='ambush')notify(`${roomTypeName()} · DEFEAT ${roomObjective.target} ENEMIES`);
  else if(roomType==='defense')notify(`DEFEND THE SHIP FOR ${roomObjective.duration}s`);
  else if(roomType==='cargo')notify(`DELIVER ${cargoRoute.total} SHIPMENTS`);
  else if(roomObjective.hazard)notify(roomTypeName()+' · '+roomObjective.duration+'s');
  else if(roomType==='survival')notify(`SURVIVE FOR ${roomObjective.duration}s`);
  else if(roomType==='escort')notify(`ESCORT THE SHIP TO ALL ${escortRoute.points.length} WAYPOINTS`);
  else if(roomType==='multiObjective')notify(`CAPTURE ${roomObjective.target} BEACONS · ${roomObjective.duration}s EACH`);
  else if(roomType==='lockdown')notify('FIND 3 KEYS');
  else if(roomType==='challenge')notify(`ELITE CONTRACT · ${challengeModifier.name} · DEFEAT ${roomObjective.target} ENEMIES · +${challengeModifier.bonusShards} VOID SHARDS`);
  $('phase').textContent=`S${currentWorld+1} · RUN ${String(run).padStart(2,'0')} · ${String(room).padStart(2,'0')}/${world().rooms}`;
}

function createKeyMaze(){
  const cols=15,rows=9,cell=mazeCellSize(W,H,cols,rows),ox=Math.round((W-cols*cell)/2),oy=Math.round((H-rows*cell)/2);
  const grid=Array.from({length:rows},()=>Array(cols).fill(1)),stack=[[1,1]];
  grid[1][1]=0;
  while(stack.length){
    const [x,y]=stack[stack.length-1],dirs=[[0,-2],[2,0],[0,2],[-2,0]].sort(()=>Math.random()-.5),next=dirs.map(([dx,dy])=>[x+dx,y+dy,dx,dy]).find(([nx,ny])=>nx>0&&ny>0&&nx<cols-1&&ny<rows-1&&grid[ny][nx]===1);
    if(!next){stack.pop();continue;}
    const [nx,ny,dx,dy]=next;
    grid[y+dy/2][x+dx/2]=0;
    grid[ny][nx]=0;
    stack.push([nx,ny]);
  }
  const walls=[];
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)if(grid[y][x])walls.push({x:ox+x*cell,y:oy+y*cell,w:cell,h:cell});
  const start={x:ox+cell*1.5,y:oy+cell*1.5};
  const queue=[[1,1,0]],seen=new Set(['1,1']),reachable=[];
  while(queue.length){
    const [x,y,d]=queue.shift();
    if(grid[y]?.[x]===0)reachable.push({x,y,d});
    for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){
      const nx=x+dx,ny=y+dy,k=nx+','+ny;
      if(nx>0&&ny>0&&nx<cols-1&&ny<rows-1&&grid[ny][nx]===0&&!seen.has(k)){seen.add(k);queue.push([nx,ny,d+1]);}
    }
  }
  reachable.sort((a,b)=>b.d-a.d);
  const picks=[reachable[Math.floor(reachable.length*.18)],reachable[Math.floor(reachable.length*.52)],reachable[0]].filter(Boolean);
  const keys=picks.map((p,i)=>({x:ox+(p.x+.5)*cell,y:oy+(p.y+.5)*cell,r:10,collected:false,index:i+1}));
  return {cols,rows,cell,ox,oy,walls,start,keys};
}

function mazeBlocked(x,y,r){
  if(roomType!=='lockdown'||!keyMaze)return false;
  for(const wall of keyMaze.walls){
    const nx=Math.max(wall.x,Math.min(x,wall.x+wall.w)),ny=Math.max(wall.y,Math.min(y,wall.y+wall.h));
    if((x-nx)**2+(y-ny)**2<(r+1)*(r+1))return true;
  }
  return false;
}
