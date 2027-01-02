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
function prewarmRenderAssets(){
  const w=world();
  wellSprites.set(w.id,buildWell(w.accent));
}
