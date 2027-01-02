// A run owns one set of graphics. Pause, upgrades and in-run settings
// overlay that same arena, so resuming them never rebuilds it.
const menuScreens=new Set(['start','patchNotes','credits','survivalMenu','voidShop','voidWeaponDelivery',
  'training-menu','worldselect','worldloading','coreselect','weapon-inventory','companion-inventory']);
let graphicsScreen=null,loadingSector=null,guidePortrait=null;
const portraitObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(entry.target!==guidePortrait)continue;
    guidePortrait.offscreen=!entry.isIntersecting;
    refreshGuidePortrait();
  }
}):null;
// Keep the static form visible until the selected loop has decoded. There
// is no live sprite atlas or full-frame canvas repaint on these pages.
let guideJob=null;
function refreshGuidePortrait(){
  const host=guidePortrait,id=host?.dataset?.core;
  const url=id&&!host.offscreen&&!document.hidden&&!reducedMotion.matches
    ?'assets/codex/portraits/'+id+'-'+host.dataset.tier+'.webp'+(id==='corvus'?'?v=4':''):null;
  if(guideJob){
    if(guideJob.host===host&&guideJob.url===url)return;
    const {timer,image}=guideJob;
    guideJob=null;
    clearTimeout(timer);
    if(image){
      image.onload=image.onerror=null;
      image.remove();
      image.removeAttribute('src');
    }
  }
  if(!url)return;
  // Skip forms crossed while paging with the keyboard or scrolling.
  const job=guideJob={host,url};
  job.timer=setTimeout(()=>{
    if(guideJob!==job||!host.isConnected)return;
    const image=job.image=new Image();
    image.alt='';
    image.decoding='async';
    image.onload=async()=>{
      try{await image.decode?.();}catch{return;}
      if(job===guideJob&&host.isConnected&&image.naturalWidth===128&&image.naturalHeight===128){
        host.replaceChildren(image);
      }
    };
    image.src=url;
  },100);
}

let fleetArt,abilitySprites,crystalSprites,companionSprites,natureSummonSprites;
let combatPixels,drawRend,drawDamageLabels,cancelFleetWork;

function currentGraphicsScreen(){
  if(isCodexState(state))return 'codex';
  if(menuScreens.has(state))return state;
  if(state==='settings'&&settingsReturn==='start')return 'settings';
  if(state==='cutscene'&&graphicsScreen!=='flight'&&graphicsScreen!=='worldloading')return 'story';
  return 'flight';
}

function syncScreenGraphics(){
  const host=state==='codex'||state==='training-menu'?$('guidePortrait'):null;
  const next=currentGraphicsScreen();
  if(host!==guidePortrait){
    portraitObserver?.disconnect();
    if(host&&!guidePortrait){
      document.addEventListener('visibilitychange',refreshGuidePortrait);
      reducedMotion.addEventListener?.('change',refreshGuidePortrait);
    }else if(!host){
      document.removeEventListener('visibilitychange',refreshGuidePortrait);
      reducedMotion.removeEventListener?.('change',refreshGuidePortrait);
    }
    guidePortrait=host;
    if(host&&portraitObserver){
      host.offscreen=true;
      portraitObserver.observe(host);
    }
    refreshGuidePortrait();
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
    fleetArt?.retainBosses?.([]);
    combatVisuals.reset();
    signatures.reset();
    cancelFleetWork=null;
    fleetArt=abilitySprites=crystalSprites=companionSprites=natureSummonSprites=null;
    combatPixels=drawRend=drawDamageLabels=null;
    enemyBodySpriteCache.clear();
    wellSprites.clear();
    pausedPageNodes=null;
  }
  combatVisuals.glows.clear();
  if(titleRings)titleRings.canvas.width=0;
  if(weather)weather.canvas.width=0;
  titleRings=weather=null;
  for(const sprite of renderSpriteCache.values())sprite.width=0;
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
  if(currentWorld>=0&&!survival)wellSprite(world());
}
