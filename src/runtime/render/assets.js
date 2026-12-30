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
// Hostile rounds keep the shooter's tint. The bright rim marks the hit radius
// and its dark outline stays legible over explosions of the same color.
let hostileRim;
const wellSprites=new Map();
function prewarmRenderAssets(){
  for(const w of [tutorialWorld,...worlds])wellSprites.set(w.id,buildWell(w.accent));
  hostileRim=getRenderSprite('hostile-round',12,12,g=>{
    // Single-pixel light and dark rings frame the underlying enemy tint.
    for(let y=0;y<12;y++)for(let x=0;x<12;x++){
      const d=Math.hypot(x-5.5,y-5.5);
      if(d>5.5||(d<3.1&&d>1.1))continue;
      g.fillStyle=d>4.25?'#190f24':'#fff7d2';
      g.fillRect(x,y,1,1);
    }
  });

}
