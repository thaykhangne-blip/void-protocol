// Save the branch and the pilot's position. The portal coordinates are
// projected from the same side of the arena after reflow or reload.
const arenaLabel=c.getAttribute('aria-label');

function advanceRoomClock(dt){
  roomTime+=dt;
  if(roomObjective.hazard)tickRoomHazard(dt);
}

function openRouteFork(signal=null){
  if(survival||player.routeFork)return;
  const step=room+1;
  const boss=step===world().rooms?world().boss:
  [5,10,15].includes(step)?campaignBossName(step):null;
  const gates=routeChoices({
    step,
    world:currentWorld,
    previous:player.route??{mission:roomType},
    boss,
    hasPerks:build.length>0,
    canRepair:core.id!=='corvus',
    canForge:()=>forgeOptions().length>0
  });
  player.routeFork={step,gates,boss,side:player.y>=H/2?-1:1};
  if(signal)player.routeFork.signal=signal;
  if(player.route?.bonus)addShards(player.route.bonus);
  restoreRouteFork();
  saveRunCheckpoint();
}

function restoreRouteFork(){
  const fork=player.routeFork;
  movement.clear(true);
  last=performance.now();
  if(fork.signal){answerSignal(fork);return;}
  if(fork.choice!=null){
    if(fork.gates[fork.choice].service)visitRouteStop(fork);
    else finishPortalRoom();
    return;
  }
  state='portal';
  portals=fork.gates.map(gate=>({...gate,type:'route'}));
  fork.side??=player.y>=H/2?-1:1;
  layoutRoutes(portals,W,H,fork.side);
  blackHole=null;
  selectedPortal=hoveredPortal=null;
  c.setAttribute('aria-label','Fly into a portal with WASD or the joystick, or tap a portal. '+portals.map((g,i)=>
  (i+1)+' from left. '+g.label+'. '+g.benefit+'. '+(g.service?g.destination+'. ':'')+g.desc).join('. '));
  hideModal();
  updateUI();
}

function updatePortalFlight(dt){
  const entered=flyToPortal(player,movement,portals,W,H,dt,reducedMotion.matches,core?.id);
  if(entered){beginPortalTransition(entered);return;}
  selectedPortal=movement.course?.gate||hoveredPortal||null;
  if(!selectedPortal){
    let nearest=Infinity;
    for(const gate of portals){
      const distance=Math.hypot(gate.x-player.x,gate.y-player.y);
      if(distance<gate.r*2.7&&distance<nearest){nearest=distance;selectedPortal=gate;}
    }
  }
}

function updateRouteTransition(dt){
  const tr=portalTransition;
  tr.elapsed+=dt;
  const t=Math.min(1,tr.elapsed/tr.travelDuration),ease=t*t*(3-2*t);
  const pilot=tr.route.exit?station.pilot:player;
  pilot.x=tr.startX+(tr.route.x-tr.startX)*ease;
  pilot.y=tr.startY+(tr.route.y-tr.startY)*ease;
  if(tr.elapsed<tr.duration)return;
  portalTransition=null;
  if(drill){portals=[];finishTraining();return;}
  const fork=player.routeFork;
  if(tr.route.exit)station=null;
  else fork.choice=tr.route.lane;
  c.setAttribute('aria-label',arenaLabel);
  selectedPortal=hoveredPortal=null;
  portals=[];
  if(tr.route.service){
    if(tr.route.service==='shop')shopVisits++;
    visitRouteStop(fork);
    saveRunCheckpoint();
  }else{
    finishPortalRoom();
    // Flight already faded to black. Start the next room without flashing
    // the empty sector between the portal and the room fade.
    if(roomTransition)roomTransition.elapsed=roomTransition.fadeOut;
  }
}

function commitRoute(){
  const fork=player.routeFork;
  if(fork.bay?.stock)player.lastMarketStock=fork.bay.stock;
  player.route=fork.gates[fork.choice];
  delete player.routeFork;
  player.portalEntryEdge=['left','top','right'][fork.choice];
  roomPlan[fork.step]=player.route.mission;
}

function tickRoomHazard(dt){
  const event=roomObjective.hazard;
  event.left=Math.max(0,event.duration-roomTime);
  if(!event.left){completeObjectiveRoom();return;}
  advanceHazard(event,player,movement,dt,()=>{
    damagePlayer((8+room*.65+currentWorld*2)*(hardModeActive()?1.35:1),false);
    burst(player.x,player.y,'#ff8166',12);
  });
}
