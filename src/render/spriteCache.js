// A restored 2D canvas has the same dimensions but its pixels are gone.
// Repaint only the affected surface, without touching the live run.
const waiting=new WeakMap();
export function spriteLost(image){
 return waiting.has(image);
}

function pending(image){
 if(!waiting.has(image))waiting.set(image,new Set());
 return waiting.get(image);
}

export function paintSprite(image,paint,source){
 const g=image.getContext('2d');
 function draw(){
  const sheet=source?.();
  // A combat copy may be restored before its full-resolution source.
  // Wait for the pixels, even if the source is itself waiting on a lens.
  if(spriteLost(sheet)){
   pending(image);
   waiting.get(sheet).add(draw);
   return;
  }
  g.imageSmoothingEnabled=false;
  paint(g,sheet);
  const dependents=waiting.get(image);
  waiting.delete(image);
  if(dependents)for(const repaint of dependents)repaint();
 }
 image.addEventListener?.('contextlost',()=>pending(image));
 image.addEventListener?.('contextrestored',draw);
 draw();
 return image;
}
