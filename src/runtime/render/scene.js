function drawAbilityLayer(ctx){
  if(player&&core&&(state==='playing'||state==='collapse')){
    drawAbilities(ctx,abilitySprites,core.id,player,combatVisuals,ultimateCinematic,skillFx,W,H,featherTraps);
    if(core.id==='remielle'&&ultimateCinematic)drawFinaleCharge(ctx,crystalSprites,player,ultimateCinematic,combatVisuals,W,H);
  }
  if(featherTraps.length)drawLightCrystals(ctx,crystalSprites,featherTraps,blackHole,combatVisuals,W,H);
  // Skip the direct-to-arena fallback and the full-screen cinematic dimmer.
  if(ctx.canvas!==c&&player&&core&&!ultimateCinematic)finishCast(ctx,core.id,player,combatVisuals);
}

function draw(){
  const overPortal=state==='portal'&&!!hoveredPortal;
  const cursor=state==='station'?(station.hover?'pointer':'crosshair'):arenaCursor(state,overPortal,saveData.attackMode==='lmb');
  if(c.style.cursor!==cursor)c.style.cursor=cursor;
  // A menu change must not load sector scenery or draw a previous run.
  if(isCodexState(state))return;
  if(state==='training-menu'||state==='credits'||state==='voidShop'||state==='voidWeaponDelivery'||
    state==='weapon-inventory'||state==='companion-inventory'||(state==='settings'&&settingsReturn==='start')){
    drawMenuCinematicBackground(true);
    return;
  }
  if(state==='worldselect')ctx.clearRect(0,0,W,H);
  if(state==='start'||state==='patchNotes'||state==='survivalMenu'||(state==='worldselect'&&hoveredWorldPreview===null)){drawMenuCinematicBackground();return;}
  if(state==='worldloading'){
    const w=world();
    ctx.fillStyle='#050711';
    ctx.fillRect(0,0,W,H);
    ctx.save();
    ctx.globalAlpha=.14;
    ctx.fillStyle=w.secondary;
    ctx.fillRect(0,0,W,H);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha=.22;
    drawCinematicWorldBackdrop(w);
    ctx.restore();
    for(const s of stars){
      ctx.globalAlpha=s.a*(.75+.25*Math.sin(performance.now()/800+s.p));
      ctx.fillStyle=s.s===1?'#a9c4ee':w.accent;
      ctx.fillRect(Math.floor(s.x),Math.floor(s.y),s.s,s.s)
    }
    ctx.globalAlpha=1;
    return;
  }
  if(state==='worldselect'){
    paintChart(hoveredWorldPreview,sunTexture(),performance.now()*.001,reducedMotion.matches,uiScale);
    return;
  }
  if(graphicsScreen==='flight')prepareFlightGraphics();
  if(station&&(state==='station'||portalTransition?.route?.exit||state==='paused'&&pausedFrom==='station')){
    renderStation();
    return;
  }
  const briefing=state==='cutscene';
  const wc=briefing?(worlds[narrative.worldIndex]||world()):world();
  const viewX=briefing?0:camera.x,viewY=briefing?0:camera.y;
  const skyTime=reducedMotion.matches?0:briefing?performance.now()*.001:combatVisuals.time;
  // Every loaded sky has an opaque, overscanned first layer. Only clear
  // the arena ourselves while the atlas is loading or unavailable.
  if(!scenery.draw(ctx,W,H,survival&&graphicsScreen==='flight'?'survival':wc.id,viewX,viewY,skyTime,reducedMotion.matches)){
    ctx.fillStyle='#050916';
    ctx.fillRect(0,0,W,H);
  }
  drawFlightSky(wc,viewX,viewY,skyTime);
  ctx.save();
  ctx.globalAlpha=wc===terminus ? (briefing ? .68 : .46) : wc.id>=0&&!survival ? (briefing ? .72 : .46) : .34;
  if(!reducedMotion.matches)ctx.translate(-Math.sin(viewX*.00065)*W*.037,-Math.sin(viewY*.00065)*H*.037);
  drawCinematicWorldBackdrop(wc);
  ctx.restore();
  // A transmission shows only its world backdrop, including replays outside a run.
  if(state==='cutscene'||state==='coreselect')return;
  // Keep the cast behind enemies, projectiles and the player's hitbox.
  if(player&&core&&(state==='playing'||state==='collapse')){
    if(drill)drawTraining();
    if(survival||roomObjective.hazard)drawSurvivalEvent(ctx,survival?survival.event:roomObjective.hazard,player,W,H,combatVisuals);
    const extent=abilityExtent(core.id,player,combatVisuals,ultimateCinematic,skillFx);
    if(extent)combatPixels.include(player.x,player.y,extent);
  }
  if(featherTraps.length)combatPixels.include(0,0,Infinity);
  combatPixels.draw(ctx,W,H,drawAbilityLayer);
  drawObjectives(wc);
  if(blackHole?.isFinalBoss&&blackHole.salvo&&blackHole.hp>0&&!blackHole.inactive){
    drawBossWarning(ctx,blackHole,combatVisuals);
    drawSalvoCharge(ctx,blackHole,combatVisuals);
  }
  fleetArt.retainBosses(enemies);
  const deluded=drawEnemyFleet();
  drawProjectiles();
  drawCombatEffects();
  // Keep the order timer visible above rifts and hits, even on a paused frame.
  if(deluded)drawDelusionTags(ctx,deluded,enemies,W);
  drawRouteGates();
  const visualRadius=drawPilot();
  drawForeground(visualRadius);
  drawFieldDelivery();
}
