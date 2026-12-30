// Keep station movement independent of the pilot's campaign coordinates.
function stationInventory(fork,service){
  switch(service){
  case 'shop':
  return marketItems(fork.purchased).map(item=>{
    const rank=item.rank?.()||0;
    const maxRank=typeof item.maxRank==='function'?item.maxRank():item.maxRank;
    return {
      ...item,
      rank,
      maxRank,
      price:marketCost(item.cost,rank),
      use:item.buy,
      verb:'BUY',
      used:fork.purchased?.includes(item.id),
      maxed:rank>=maxRank
    };
  });
  case 'forge':
  return forgeOptions().map(item=>({
    ...item,
    price:item.cost,
    use:item.apply,
    verb:'UPGRADE',
    used:fork.forged?.includes(item.id)
  }));
  case 'exchange':{
    const pool=createGeneralPerks().filter(perkAvailable);
    const offer=fork.trade?pool.find(p=>p.title===fork.trade):pool.find(p=>!build.includes(p.title));
    if(!offer||fork.claimed)return [];
    fork.trade=offer.title;
    return [...new Set(build)].filter(Boolean).map(name=>({
      title:name,
      icon:'exchange',
      verb:'TRADE',
      desc:'Receive '+offer.title+'  ·  '+offer.desc,
      use:()=>{
        build.splice(build.indexOf(name),1);
        syncCoreRelics(player,build);
        grantPerk(build,offer);
      }
    }));
  }
  case 'upgrade':
  return chooseUpgrade(fork).map(p=>({...p,rank:p.rank?.(),verb:'INSTALL',use:()=>grantPerk(build,p)}));
  case 'event':
  return [
    {title:'VOID SHARDS',icon:'shards',desc:'Collect 35 Void Shards.',verb:'COLLECT',use:()=>addShards(35)},
    {title:'ULTIMATE ENERGY',icon:'lightning',desc:'Gain 55 ultimate energy.',verb:'CHARGE',use:()=>addEnergy(55)}
  ];
  case 'heal':
  return [
    {
      title:'REPAIR ARRAY',
      icon:'repair',
      desc:'Restore 40% of maximum hull.',
      verb:'REPAIR',
      use:()=>restoreHull(Math.ceil(player.maxHp*.4))
    }
  ];
  }
}

// Draw without replacement. Keep the last six out when there are spare
// alternatives. With a small catalog, forcing a full swap would alternate
// between two fixed sets, so allow overlap but always bring in a new offer.
function rollMarket(ids,previous=[],random=Math.random){
  const fresh=ids.filter(id=>!previous.includes(id));
  const pool=(fresh.length>6?fresh:ids).slice();
  const stock=[];
  while(stock.length<6&&pool.length){
    stock.push(pool.splice(Math.floor(random()*pool.length),1)[0]);
  }
  if(fresh.length&&stock.every(id=>previous.includes(id))){
    stock[Math.floor(random()*stock.length)]=fresh[Math.floor(random()*fresh.length)];
  }
  return stock;
}

function stockStation(s,fork,reroll=false){
  s.items=stationInventory(fork,s.gate.service);
  if(s.gate.service!=='shop')return;
  const ids=s.items.filter(it=>!it.used&&!it.maxed&&(it.id!=='repair'||canBuyRepair())).map(it=>it.id);
  // Persist IDs only. Rebuild prices, ranks and buy actions on resume.
  if(reroll||!s.bay.stock)s.bay.stock=rollMarket(ids,s.bay.stock??player.lastMarketStock);
  s.canReroll=ids.some(id=>!s.bay.stock.includes(id));
  const catalog=new Map(s.items.map(it=>[it.id,it]));
  s.items=s.bay.stock.map(id=>catalog.get(id)).filter(Boolean);
}

function visitRouteStop(fork){
  const gate=fork.gates[fork.choice];
  const bay=fork.bay??={u:.5,v:.698,page:0};
  station={
    gate,
    bay,
    pilot:{r:player.r,speed:player.speed},
    exit:{exit:true,icon:'launch',color:'#79f5fc',opening:0},
    age:0,
    feedback:null,
    hover:null
  };
  stockStation(station,fork);
  portals=[];
  selectedPortal=hoveredPortal=null;
  movement.clear(true);
  state='station';
  last=performance.now();
  layoutStation(station,W,H);
  stationAnnouncement();
  hideModal();
  updateUI();
}

function stationAnnouncement(){
  const {gate,docks,pageCount,bay,canReroll}=station;
  const names=docks.map(d=>d.title+(d.price?' '+d.price+' shards':'')).join(', ');
  c.setAttribute('aria-label',gate.label+'. Fly with WASD. Press E near a dock to interact. '+
  (canReroll?'Q or R rerolls market stock for free. ':
  pageCount>1?'Q and R rotate stock. Bay '+(bay.page+1)+' of '+pageCount+'. ':'')+
  names+'. Fly through the top portal to enter '+gate.destination+'.');
}

function cycleStation(step){
  if(state!=='station')return;
  const {bay,pageCount,canReroll}=station;
  if(canReroll)stockStation(station,player.routeFork,true);
  else if(pageCount>1)bay.page=(bay.page+step+pageCount)%pageCount;
  else return;
  station.hover=station.confirm=station.feedback=null;
  movement.course=null;
  layoutStation(station,W,H);
  stationAnnouncement();
  sfx(canReroll?'reroll':'ui');
  if(canReroll)saveRunCheckpoint();
}

function dockStatus(dock){
  if(dock.cycle)return '';
  if(player.routeFork.claimed)return 'CLAIMED';
  if(dock.used)return dock.verb==='BUY'?'SOLD':'UPGRADED';
  if(dock.maxed)return 'MAX RANK';
  if((dock.id==='repair'||dock.verb==='REPAIR')&&!canBuyRepair())return 'FULL HULL';
  if(dock.verb==='CHARGE'&&energy>=100)return 'FULL ENERGY';
  if(dock.price>shards)return 'NEED '+(dock.price-shards)+' MORE SHARDS';
  return '';
}

function interactStation(dock){
  if(state!=='station'||!dock||nearDock(station)!==dock)return;
  if(dock.cycle){cycleStation(1);return;}
  const blocked=dockStatus(dock);
  if(blocked){
    sfx('unavailable');
    station.feedback={text:blocked,until:station.age+1.25};
    return;
  }
  const fork=player.routeFork;
  if(dock.verb==='TRADE'&&station.confirm!==dock){
    station.confirm=dock;
    station.feedback=null;
    sfx('ui');
    return;
  }
  const service=station.gate.service;
  if(service==='shop'||service==='forge'){
    const list=service==='shop'?'purchased':'forged';
    (fork[list]??=[]).push(dock.id);
    shards-=dock.price;
    dock.used=true;
  }else{
    // A lab, anomaly, repair or trade can be used only once per visit.
    fork.claimed=dock.title;
  }
  dock.use();
  if(dock.used&&dock.maxRank)dock.rank++;
  station.confirm=null;
  station.feedback={
    text:service==='exchange'?'RECEIVED  '+fork.trade:
    (service==='forge'?'UPGRADED  ':service==='shop'?'PURCHASED  ':'ACTIVATED  ')+dock.title,
    until:station.age+1.6,
    dock
  };
  if(dock.id==='repair'||service==='heal')sfx('repair');
  else if(service==='shop')sfx('purchase');
  else if(service==='forge')sfx('forge');
  else if(service==='exchange')sfx('reroll');
  else sfx('objective');
  updateUI();
  saveRunCheckpoint();
}

function updateStation(dt){
  const s=station;
  s.age+=dt;
  const entered=flyToPortal(s.pilot,movement,[s.exit],W,H,dt,reducedMotion.matches,core?.id,true);
  s.bay.u=s.pilot.x/W;
  s.bay.v=s.pilot.y/H;
  const near=nearDock(s);
  if(s.confirm!==near)s.confirm=null;
  if(s.feedback?.until<=s.age)s.feedback=null;
  if(entered)beginPortalTransition(entered);
}

function aimStation(point,id,press){
  const dock=stationDockAt(station,point);
  if(press&&dock&&!dock.exit&&nearDock(station)===dock){
    interactStation(dock);
    return;
  }
  if(dock?.exit){
    movement.course={gate:dock,id};
  }else if(dock){
    // Approach the near side so the core doesn't cover the merchandise.
    const direction=dock.x<W/2?1:-1;
    const x=dock.x===W/2?dock.x:dock.x+direction*dock.r*1.86;
    movement.course={x,y:dock.y+(x===dock.x?-dock.r*1.86:0),id};
  }else movement.course={...point,y:Math.max(H*.085,Math.min(H*.79,point.y)),id};
}

function renderStation(){
  const s=station,p=s.pilot;
  const reduced=reducedMotion.matches;
  const warp=portalTransition?Math.min(1,portalTransition.elapsed/portalTransition.duration):0;
  const time=reduced?0:combatVisuals.time;
  ctx.save();
  ctx.fillStyle='#040a1a';
  ctx.fillRect(0,0,W,H);
  scenery.draw(ctx,W,H,world().id,p.x-W/2,p.y-H/2,time,reduced);
  drawSectorSky(ctx,W,H,world(),stars,p.x-W/2,p.y-H/2,time);
  drawStation(ctx,W,H,s,{
    shards,
    energy:Math.floor(energy),
    hp:Math.ceil(player.hp),
    maxHp:Math.ceil(player.maxHp),
    time,
    reduced,
    warp,
    touch:touchPrompts.matches,
    course:movement.course,
    claimed:player.routeFork.claimed
  },
  drawIcon,dockStatus);
  const tier=evolutionTier(core.id,player);
  const art=(tier>=3&&coreMedia.evolved?.get(core.id))||coreMedia.art?.get(core.id);
  const baseRadius=Math.min(25,Math.min(W,H)*.036);
  const radius=core.id==='nova'?baseRadius*aetherScale(tier):baseRadius+tier;
  const sprite=combatStrip(art,radius*2*c.width/W);
  ctx.save();
  ctx.translate(p.x,p.y);
  ctx.scale(1-warp*.92,1-warp*.92);
  if(saveData.showSignatureOrbit===true){
    ctx.save();
    ctx.translate(-player.x,-player.y);
    signatures.orbit(ctx,player,core.id,drawIcon,tier);
    ctx.restore();
  }
  drawCrest(ctx,core.id,tier,radius,time);
  if(sprite)combatVisuals.drawBody(ctx,sprite,core,radius,false);
  else{ctx.fillStyle=core.color;ctx.beginPath();ctx.arc(0,0,radius*.7,0,Math.PI*2);ctx.fill();}
  ctx.restore();
  ctx.globalAlpha=Math.max(0,1-s.age/(reduced ? .12 : .46),warp**3);
  ctx.fillStyle='#020715';
  ctx.fillRect(0,0,W,H);
  ctx.restore();
}
