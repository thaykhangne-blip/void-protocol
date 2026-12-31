// A number moves and fades for many frames. Rasterize it once per change
// in value, not once per frame. Never retain the hit object or its target.
const capacity=96;

function paint(g,text,color,crit,x,y,scale=1){
 g.textAlign='center';
 g.textBaseline='middle';
 g.font=crit?'18px Relay,monospace':'13px Relay,monospace';
 g.lineWidth=crit?3:2;
 g.strokeStyle='#070914';
 g.strokeText(text,x,y);
 g.fillStyle=color;
 g.shadowColor=color;
 g.shadowBlur=crit?8*scale:0;
 g.fillText(text,x,y);
}

export function createDamageLabels(doc){
 const cache=new Map();
 function rasterize(key,text,color,crit,scale){
  // Reuse the oldest backing store when a long run reaches the limit.
  let entry;
  if(cache.size===capacity){
   const oldest=cache.keys().next().value;
   entry=cache.get(oldest);
   cache.delete(oldest);
  }else{
   const canvas=doc.createElement('canvas');
   entry={canvas,g:canvas.getContext('2d')};
   canvas.addEventListener?.('contextrestored',()=>{entry.valid=false;});
  }
  const {canvas,g}=entry;
  if(!g)return null;
  g.font=crit?'18px Relay,monospace':'13px Relay,monospace';
  const width=Math.ceil(g.measureText(text).width/2)*2+(crit?32:8);
  const height=crit?52:24;
  if(canvas.width!==width*scale)canvas.width=width*scale;
  if(canvas.height!==height*scale)canvas.height=height*scale;
  g.setTransform(scale,0,0,scale,0,0);
  g.clearRect(0,0,width,height);
  g.shadowBlur=0;
  paint(g,text,color,crit,width/2,height/2,scale);
  entry.valid=true;
  cache.set(key,entry);
  return entry;
 }
 return (g,labels,w,h,pixelRatio,simple=false)=>{
  if(!labels.length)return;
  const scale=pixelRatio>1?2:1;
  const loading=doc.fonts?.status==='loading';
  g.save();
  g.imageSmoothingEnabled=pixelRatio!==scale;
  for(const {x,y,text,color,crit,life,max,target,tag} of labels){
   if(simple&&!crit&&(target||tag==='BURN'))continue;
   if(life<=0||y<-26||y>h+26)continue;
   g.globalAlpha=Math.min(1,life/max);
   const key=scale+'|'+(crit?1:0)+'|'+color+'|'+text;
   let entry=cache.get(key);
   if(entry&&!entry.valid){cache.delete(key);entry=null;}
   if(!entry&&!loading)entry=rasterize(key,text,color,crit,scale);
   if(!entry||entry.g.isContextLost?.()){
    g.save();
    paint(g,text,color,crit,x,y);
    g.restore();
    continue;
   }
   const {canvas}=entry;
   const width=canvas.width/scale,height=canvas.height/scale;
   if(x+width/2<0||x-width/2>w)continue;
   g.drawImage(canvas,x-width/2,y-height/2,width,height);
  }
  g.restore();
 };
}
