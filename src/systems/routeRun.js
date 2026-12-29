// Only the branch data belongs in the checkpoint. Projected positions,
// menus and their callbacks are recreated when the chart is reopened.
const arenaLabel=c.getAttribute('aria-label');

function advanceRoomClock(dt){
 roomTime+=dt;
 if(survival&&roomTime>=survival.wave*waveSeconds){
  roomTime=survival.wave*waveSeconds;
  openRouteFork();
  return;
 }
 if(roomObjective.hazard)tickRoomHazard(dt);
}

function openRouteFork(){
 if(player.routeFork)return;
 const step=1+(survival?survival.wave:room);
 const boss=survival?null:step===world().rooms?world().boss:
  [5,10,15].includes(step)?campaignBossName(step):null;
 const gates=routeChoices({step,world:survival?0:currentWorld,endless:!!survival,
  previous:player.route??{mission:survival?.event?.kind||(survival?.routed?'cache':roomType)},
  boss,hasPerks:build.length>0,canForge:()=>forgeOptions().length>0});
 player.routeFork={step,gates,boss};
 if(player.route?.bonus)addShards(player.route.bonus);
 if(survival){
  survival.event=null;
  locateSurvivalEvent();
 }
 restoreRouteFork();
 saveRunCheckpoint();
}

function restoreRouteFork(){
 const fork=player.routeFork;
 movement.clear(true);
 last=performance.now();
 if(survival)survival.routeClock=last;
 if(fork.choice!=null){
  if(fork.gates[fork.choice].service)visitRouteStop(fork);
  else finishPortalRoom();
  return;
 }
 window.portalInteractionActive=false;
 state='portal';
 portals=fork.gates.map(gate=>({...gate,type:'route'}));
 layoutRoutes(portals,W,H);
 selectedPortal=portals[0];hoveredPortal=null;
 c.setAttribute('aria-label','Choose a route. '+portals.map((g,i)=>
  (i+1)+'. '+g.label+'. '+g.benefit+'. '+(g.service?g.destination+'. ':'')+g.desc).join('. '));
 hideModal();updateUI();
}

function updateRouteTransition(dt){
 const tr=portalTransition;
 tr.elapsed+=dt;
 if(tr.elapsed<tr.duration)return;
 portalTransition=null;
 const fork=player.routeFork;
 fork.choice=tr.route.lane;
 c.setAttribute('aria-label',arenaLabel);
 selectedPortal=hoveredPortal=null;
 portals=[];
 if(tr.route.service){
  if(tr.route.service==='shop')shopVisits++;
  saveRunCheckpoint();
  visitRouteStop(fork);
 }else finishPortalRoom();
}

function visitRouteStop(fork){
 const gate=fork.gates[fork.choice];
 c.setAttribute('aria-label',arenaLabel);
 portals=[];state='shop';
 window.portalInteractionActive=true;
 switch(gate.service){
  case 'shop':
   shopStock=null;
   shopPurchased=fork.purchased??=[];
   showShop();return;
  case 'forge':showVoidForge();return;
  case 'upgrade':chooseUpgrade();return;
  case 'exchange':{
   const offer=createGeneralPerks().find(p=>perkAvailable(p)&&!build.includes(p.title));
   if(offer){showPerkExchange(offer);return;}
   showModal('PERK EXCHANGE','NO NEW PERKS','All available perks are owned.',
    [{glyph:'→',title:'CONTINUE',action:finishPortalRoom}]);return;
  }
  case 'event':showAnomaly();return;
  case 'heal':
   showModal('REPAIR GATE','HULL REPAIR','Next sector · '+gate.destination,
    [{glyph:'✚',color:gate.color,title:'REPAIR AND CONTINUE',desc:'Restore 40% of maximum hull.',
     action:()=>{restoreHull(Math.ceil(player.maxHp*.4));finishPortalRoom();}}]);return;
 }
}

function commitRoute(){
 const fork=player.routeFork;
 player.route=fork.gates[fork.choice];
 delete player.routeFork;
 if(!survival){
  player.portalEntryEdge=['left','top','right'][fork.choice];
  roomPlan[fork.step]=player.route.mission;
  return;
 }
 // Keep the live arena, including wounded bosses, projectiles and combo.
 resumeSurvivalMarks(survival.routeClock);
 advanceSurvivalWave();
 survival.routed=true;
 survival.nextEvent=Infinity;
 openEncounter(player.route.mission);
 state='playing';hideModal();last=performance.now();
 updateUI();saveSurvival();
}

function tickRoomHazard(dt){
 const event=roomObjective.hazard;
 event.left=Math.max(0,event.duration-roomTime);
 if(!event.left){completeObjectiveRoom();return;}
 advanceHazard(event,player,movement,dt,()=>{
  damagePlayer((8+room*.65+currentWorld*2)*(hardModeActive()?1.35:1));
  burst(player.x,player.y,'#ff8166',12);
 });
}
