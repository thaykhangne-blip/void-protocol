// A run owns one set of graphics. Pause, upgrades and in-run settings
// overlay that same arena, so resuming them never rebuilds it.
const menuScreens=new Set(['start','patchNotes','credits','survivalMenu','voidShop','voidWeaponDelivery',
  'training-menu','worldselect','worldloading','coreselect','weapon-inventory','companion-inventory']);
let graphicsScreen=null,loadingSector=null,guidePortrait=null;
const portraitObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(entry.target!==guidePortrait)continue;
    guidePortrait.offscreen=!entry.isIntersecting;
    if(entry.isIntersecting)portraitFrame=-1;
  }
}):null;
let fleetArt,abilitySprites,crystalSprites,companionSprites,natureSummonSprites;
let combatPixels,drawRend,drawDamageLabels,cancelFleetWork;

function currentGraphicsScreen(){
  if(isCodexState(state)||menuScreens.has(state))return state;
  if(state==='settings'&&settingsReturn==='start')return 'settings';
  if(state==='cutscene'&&graphicsScreen!=='flight'&&graphicsScreen!=='worldloading')return 'story';
  return 'flight';
}

function syncScreenGraphics(){
  const host=state==='codex'||state==='training-menu'?$('guidePortrait'):null;
  const next=host?'portrait':currentGraphicsScreen();
  if(host!==guidePortrait){
    portraitObserver?.disconnect();
    guidePortrait=host;
    if(host)portraitObserver?.observe(host);
  }
  if(next===graphicsScreen)return;
  const previous=graphicsScreen;
  graphicsScreen=next;
  canvasDirty=true;
  portraitFrame=-1;
  // An entry request belongs to its destination. Late decodes must not
  // replace newer art, even if the player visits the same sector twice.
  if(previous!=='worldloading'||!['flight','coreselect','story'].includes(next)){
    scenery.release();
    coreMedia.releaseArt();
  }
  if(previous==='worldloading')loadingSector?.cancel();
  if(previous==='worldselect')paintChart=null;
  if(previous==='flight'){
    cancelFleetWork?.();
    combatVisuals.reset();
    signatures.reset();
    cancelFleetWork=null;
    fleetArt=abilitySprites=crystalSprites=companionSprites=natureSummonSprites=null;
    combatPixels=drawRend=drawDamageLabels=hostileRim=null;
    enemyBodySpriteCache.clear();
    wellSprites.clear();
    pausedPageNodes=null;
  }
  combatVisuals.glows.clear();
  titleRings=weather=null;
  renderSpriteCache.clear();
  releaseSun();
}

function prepareFlightGraphics(){
  if(fleetArt)return;
  combatPixels=createCombatPixels(document);
  drawRend=createRendLabels(document);
  drawDamageLabels=createDamageLabels(document);
  // Enemy animation work is serialized. Cancel its one queued callback
  // when leaving the arena so it cannot retain the fleet or keep painting.
  fleetArt=buildFleetArt(worlds,paint=>{
    if(window.requestIdleCallback){
      const id=window.requestIdleCallback(paint,{timeout:250});
      cancelFleetWork=()=>window.cancelIdleCallback(id);
    }else{
      const id=setTimeout(paint,32);
      cancelFleetWork=()=>clearTimeout(id);
    }
  });
  abilitySprites=buildAbilitySprites(cores,coreMedia.casts,
    core?.id==='nova'?coreMedia.art?.get('nova')?.preview:null,
    core?.id==='ember'?coreMedia.art?.get('ember')?.flame:null);
  crystalSprites=core?.id==='remielle'?buildCrystalSprites():null;
  natureSummonSprites=core?.id==='nature'?buildNatureSummons():null;
  companionSprites=buildCompanionSprites();
  prewarmRenderAssets();
}
