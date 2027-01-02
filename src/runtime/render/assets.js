// Reusable offscreen sprite cache. Static, expensive canvas primitives are
// rasterized once and then blitted during the frame loop.
const renderSpriteCache = new Map();
const enemyBodySpriteCache = new Map();
function getRenderSprite(key, width, height, drawSprite) {
  const cacheKey=key+'@'+width+'x'+height;
  let sprite=renderSpriteCache.get(cacheKey);
  if(sprite)return sprite;
  const canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.ceil(width));
  canvas.height=Math.max(1,Math.ceil(height));
  const spriteCtx=canvas.getContext('2d');
  if(!spriteCtx)return null;
  paintSprite(canvas,g=>drawSprite(g,canvas.width,canvas.height));
  renderSpriteCache.set(cacheKey,canvas);
  return canvas;
}
const wellSprites=new Map();
function wellSprite(w){
  if(!wellSprites.has(w.id))wellSprites.set(w.id,buildWell(w.accent));
  return wellSprites.get(w.id);
}

// Generate only this pilot's combat art. Reuse the normal sprite recipes so
// a timed-out load can finish on demand without duplicating any frames.
function* flightSprites(id,tier){
  const art=coreArtForTier(coreMedia,id,tier);
  if(reducedMotion.matches&&art)yield art.pose(0,true);
  else if(art?.warmup)yield* art.warmup();
  yield coreMedia.effects.get(id);
  if(saveData.equippedVoidWeapons?.[id])yield coreMedia.signatures.get(id);
  if(id==='ember')yield coreMedia.art?.get(id)?.flame;
  if(currentWorld===-1)yield coreMedia.drones;
}

async function warmFlightArt(id,tier,current){
  const pilot=coreMedia.art?.get(id);
  if(pilot?.prepare)await pilot.prepare();
  if(!current())return;
  let start=performance.now();
  const steps=flightSprites(id,tier);
  while(!steps.next().done){
    if(performance.now()-start<6)continue;
    // Use a task boundary so input, painting and the load deadline can run.
    if(window.scheduler?.yield)await window.scheduler.yield();
    else await new Promise(resolve=>setTimeout(resolve,0));
    if(!current())return;
    start=performance.now();
  }
}
