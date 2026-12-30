// Only index this frame's colors. Prism can produce thousands of distinct
// color/opacity pairs over a run. Reuse the storage, not the old keys.
const buckets=[];
const indices=new Map();
const particleGlyphs=[];
export function drawParticleBatches(target,items,width=Infinity,height=Infinity){
 if(!items.length){target.globalAlpha=1;return;}
 let count=0;
 for(const p of items){
  if(p.life<=0)continue;
  const margin=p.glyph?36:Math.max(2,p.size||2);
  if(p.x < -margin||p.x>width+margin||p.y < -margin||p.y>height+margin)continue;
  if(p.glyph){particleGlyphs.push(p);continue;}
  const color=p.color||'#ffffff';
  const opacity=Math.max(1,Math.min(8,Math.round(p.life/Math.max(.001,p.max)*8)));
  const key=color+'|'+opacity;
  let group=indices.get(key);
  if(!group){
   group=buckets[count]??={items:[]};
   count++;
   group.color=color;
   group.alpha=opacity/8;
   indices.set(key,group);
  }
  group.items.push(p);
 }
 indices.clear();
 for(let i=0;i<count;i++){
  const {items:bucket,color,alpha}=buckets[i];
  target.globalAlpha=alpha;target.fillStyle=color;target.beginPath();
  for(let i=0;i<bucket.length;i++){const p=bucket[i],size=Math.max(2,Math.round(p.size||2));target.rect(Math.round(p.x),Math.round(p.y),size,size);}
  target.fill();
  bucket.length=0;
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
 particleGlyphs.length=0;
 target.globalAlpha=1;
}
