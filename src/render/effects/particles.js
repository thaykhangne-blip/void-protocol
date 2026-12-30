// Reusable particle batches. Reused between frames to avoid per-frame bucket allocations.
const particleDrawBuckets=new Map();
const particleGlyphs=[];
export function drawParticleBatches(target,items){
 for(const bucket of particleDrawBuckets.values())bucket.length=0;
 particleGlyphs.length=0;
 for(let i=0;i<items.length;i++){
  const p=items[i],alpha=Math.max(0,Math.min(1,p.life/Math.max(.001,p.max)));
  if(alpha<=0)continue;
  if(p.glyph){particleGlyphs.push(p);continue;}
  const opacity=Math.max(1,Math.min(8,Math.round(alpha*8))),key=(p.color||'#ffffff')+'|'+opacity;
  let bucket=particleDrawBuckets.get(key);
  if(!bucket){bucket=[];particleDrawBuckets.set(key,bucket);}
  bucket.push(p);
 }
 for(const [key,bucket] of particleDrawBuckets){
  if(!bucket.length)continue;
  const split=key.lastIndexOf('|'),color=key.slice(0,split),opacity=Number(key.slice(split+1))/8;
  target.globalAlpha=opacity;target.fillStyle=color;target.beginPath();
  for(let i=0;i<bucket.length;i++){const p=bucket[i],size=Math.max(2,Math.round(p.size||2));target.rect(Math.round(p.x),Math.round(p.y),size,size);}
  target.fill();
 }
 target.globalAlpha=1;
 for(let i=0;i<particleGlyphs.length;i++){
  const p=particleGlyphs[i];target.save();
  target.globalAlpha=Math.max(0,p.life/Math.max(.001,p.max));
  target.font='bold '+(p.glyph==='+'?'20px':'17px')+' monospace';
  target.textAlign='center';target.textBaseline='middle';
  target.shadowColor=p.color||'#72ff9b';target.shadowBlur=p.glyph==='+'?13:10;
  target.fillStyle=p.color||'#72ff9b';target.fillText(p.glyph,p.x,p.y);target.restore();
 }
 target.globalAlpha=1;
}
