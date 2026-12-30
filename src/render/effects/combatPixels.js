// A path is antialiased even with image smoothing switched off. Rasterize
// combat art at one cell per two arena units, then enlarge those cells with
// nearest-neighbor sampling. All passes reuse one surface.
export function createCombatPixels(doc){
 let surface,brush;
 let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;

 function include(x,y,r){
  left=Math.min(left,x-r);right=Math.max(right,x+r);
  top=Math.min(top,y-r);bottom=Math.max(bottom,y+r);
 }

 function draw(target,width,height,paint,detail){
  // Round out to whole cells. Never stretch an odd-sized viewport to fit
  // the grid or offset the pattern as an effect moves near the edge.
  const x=Math.floor(Math.max(0,left)/2),y=Math.floor(Math.max(0,top)/2);
  const w=Math.ceil(Math.min(width,right)/2)-x;
  const h=Math.ceil(Math.min(height,bottom)/2)-y;
  left=top=Infinity;right=bottom=-Infinity;
  if(w<=0||h<=0)return;

  if(!surface){
   surface=doc.createElement('canvas');
   brush=surface.getContext('2d');
  }
  if(!brush||brush.isContextLost?.()){
   target.save();
   paint(target,detail);
   target.restore();
   return;
  }
  const cols=Math.ceil(width/2),rows=Math.ceil(height/2);
  if(surface.width!==cols)surface.width=cols;
  if(surface.height!==rows)surface.height=rows;
  brush.save();
  brush.clearRect(x,y,w,h);
  brush.scale(.5,.5);
  brush.imageSmoothingEnabled=false;
  paint(brush,detail);
  brush.restore();

  target.save();
  target.imageSmoothingEnabled=false;
  target.shadowBlur=0;
  target.drawImage(surface,x,y,w,h,x*2,y*2,w*2,h*2);
  target.restore();
 }
 return {include,draw};
}
