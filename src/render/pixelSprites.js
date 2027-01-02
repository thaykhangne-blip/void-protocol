import {championMask,corona,guardVisor} from './entities/patrolArt.js?v=2';
import {drawCorvusFrame,drawFuneralIcon,riftShard,scaleShard,drawCorvusImpact} from './cores/corvusArt.js?v=11';
import {drawDividendIcon,drawDividendPiece,drawReaverShot,drawGarnetHit} from './cores/crimson/crimsonShards.js?v=2';
import {paintSprite,spriteLost} from './spriteCache.js';
import {drawFeatherShot,drawFeatherIcon,drawFeatherPiece} from './cores/auralis/luminousFeather.js?v=13';
import {drawAuralisFrame,drawLumineShot,drawLumineHit} from './cores/auralis/auralisCore.js?v=14';
import {drawFrostFrame,drawFrostArrow,drawFrostHit} from './cores/frostArt.js?v=2';
import {drawEmberGem} from './cores/ember/emberGem.js?v=5';
import {drawFlameFrame,drawEmberShot,drawEmberHit} from './cores/ember/emberArt.js?v=2';
import {drawPrismFrame} from './cores/prism/prismArt.js?v=3';
import {drawCrimsonFrame} from './cores/crimson/crimsonArt.js?v=7';
import {drawNatureFrame} from './cores/natureArt.js?v=2';
import {drawFlashFrame} from './cores/flash/flashArt.js?v=3';
import {paintAetherStrip} from './cores/aether/aetherArt.js?v=9';

// Cache horizontal strips so combat can select frames by source rectangle.
export const frames = 8;
const turn = Math.PI*2;
const colors = ['#ff7628','#65edff','#ffdf38','#73f251','#899aff','#ff304b','#fff1f7','#ede3a0'];

function surface(width,height){
 const c=document.createElement('canvas');
 c.width=width;
 c.height=height;
 c.setAttribute('aria-hidden','true');
 c.getContext('2d').imageSmoothingEnabled=false;
 return c;
}

function pixel(g,x,y,color,r=1){
 g.fillStyle=color;
 g.fillRect(Math.round(x),Math.round(y),r,r);
}

function spark(g,x,y,color,s){
 g.fillStyle=color;
 g.fillRect(x,y-s,1,2*s+1);
 g.fillRect(x-s,y,2*s+1,1);
 pixel(g,x,y,'#fff');
}

function strip(size,paint,count=frames){
 return paintSprite(surface(size*count,size),g=>{
  for(let i=0;i<count;i++){
   g.save();
   g.translate(size*i,0);
   g.beginPath();
   g.rect(0,0,size,size);
   g.clip();
   paint(g,i,turn*i/count);
   g.restore();
  }
 });
}

export function frameNumber(time,rate,reduced=false,count=frames){
 return reduced ? 0 : Math.floor(time*rate)%count;
}

export function drawFrame(ctx,sheet,frame,x,y,w,h=w){
 const side=sheet.height;
 ctx.drawImage(sheet,side*frame,0,side,side,x,y,w,h);
}

function tile(image,i,columns=4){
 const s=image.naturalWidth/columns;
 return paintSprite(surface(s,s),g=>{
  g.drawImage(image,i%columns*s,Math.floor(i/columns)*s,s,s,0,0,s,s);
 });
}

// Each core paints its own 128px animation. Keep the full detail in
// the selector, and filter once for the much smaller rotating combat bodies.
export const coreFrames=16;
const smoothFrames=32;

// The pilot, portrait and Prism mini share a clock. The longer strips
// play at 24 fps and the original 16-frame loops still last one second.
export function coreSpriteFrame(sheet,time,reduced){
 const count=sheet.width/sheet.height||coreFrames;
 return frameNumber(time,count===smoothFrames?24:16,reduced,count);
}

export const effectFrames=12;

function shine(g,x,y,color,length){
 if(length<.6)return;
 const radius=Math.round(length);
 g.save();
 g.globalAlpha*=Math.min(1,length/2);
 x=Math.round(x);y=Math.round(y);
 g.fillStyle=color;
 g.fillRect(x,y-radius,1,radius*2+1);
 g.fillRect(x-radius,y,radius*2+1,1);
 g.fillStyle='#fff';
 if(radius>=4)g.fillRect(x-1,y-1,3,3);
 else g.fillRect(x,y,1,1);
 g.restore();
}

// Recreate downsampled copies from their source after a graphics reset.
// A factory lets temporary full-size projectile strips be garbage collected.
function minify(source,side,count=1){
 return paintSprite(surface(side*count,side),(g,sheet)=>{
  g.imageSmoothingEnabled=true;
  g.imageSmoothingQuality='medium';
  g.drawImage(sheet,0,0,side*count,side);
 },source);
}

// Keep the prefiltered strip at small sizes. On high-density displays or
// at higher evolution tiers the full strip avoids magnifying a 48px copy.
export function combatStrip(art,pixelDiameter,visuals){
 if(!art)return null;
 // A new evolution or an interrupted preload can still be missing poses.
 // Paint just the pose drawBody will sample until the small copy is ready.
 if(visuals&&art.complete===false){
  const pose=art.pose(visuals.time,visuals.reduced);
  return spriteLost(pose)?null:pose;
 }
 const primary=pixelDiameter>48?art.preview:art.body;
 if(!spriteLost(primary))return primary;
 const alternate=pixelDiameter>48?art.body:art.preview;
 return spriteLost(alternate)?null:alternate;
}

// Retain the small combat copies. Only the most recent three full-size
// strips are needed while browsing. Aether also supplies a persistent lens
// to Black Sun and has a more expensive projection, so keep it for the active screen.
export function buildCore(_image,index,evolved=false,previews=new Map()){
 const painter=[drawEmberGem,drawFrostFrame,drawFlashFrame,drawNatureFrame,drawPrismFrame,drawCrimsonFrame,drawAuralisFrame,null,drawCorvusFrame][index];
 const count=index===4?coreFrames:smoothFrames;
 // Keep the recipe for each core. A screen owns its actual canvases.
 let lens,portrait,sprite,flame,loading;
 function projection(){
  return lens??=paintSprite(surface(128*count,128),g=>paintAetherStrip(g,count));
 }
 // Each form gets its own loop, created only on first use. All stages
 // share the same three-strip budget as the rest of the roster.
 function animation(tier){
  // Paint only the frames a menu actually shows. Combat asks for a
  // complete strip before filtering it down to a smaller copy.
  function preview(frame){
   if(index===7)return projection();
   let strip=previews.get(preview);
   if(!strip){
    const sheet=surface(128*count,128);
    const filled=new Set();
    function paint(i){
     if(filled.has(i))return;
     const g=sheet.getContext('2d');
     g.save();
     g.translate(128*i,0);
     g.beginPath();
     g.rect(0,0,128,128);
     g.clip();
     painter(g,turn*i/count,evolved,tier);
     g.restore();
     filled.add(i);
    }
    strip={sheet,paint,filled};
    paintSprite(sheet,()=>{
     const previous=[...filled];
     filled.clear();
     previous.forEach(paint);
    });
    if(previews.size>=3)previews.delete(previews.keys().next().value);
    previews.set(preview,strip);
   }
   if(frame!==undefined)strip.paint(frame);
   else if(strip.filled.size<count){
    for(let i=0;i<count;i++)strip.paint(i);
   }
   return strip.sheet;
  }
  let body,mini;
  return {
   // Sector loading can yield between poses. Drawing uses the same cache
   // if the loading deadline expires before the strip is finished.
   get complete(){return index===7||previews.get(preview)?.filled.size===count;},
   *warmup(){
    if(index===7)return; // Aether decodes a ready-made strip instead.
    for(let i=0;i<count;i++)yield preview(i);
    yield this.body;
   },
   pose(time,reduced){
    const frame=frameNumber(time,count===smoothFrames?24:16,reduced,count);
    return preview(frame);
   },
   get preview(){return preview();},
   get body(){return body??=minify(preview,48,count);},
   get mini(){return !evolved&&index<4?(mini??=minify(preview,24,count)):null;}
  };
 }
 function still(){
  return portrait??=paintSprite(surface(128,128),g=>{
   if(index===7)drawFrame(g,projection(),0,0,0,128);
   else{g.save();painter(g,0,evolved);g.restore();}
  },index===7?projection:undefined);
 }
 let primary=animation();
 const forms=index===0||index===5||index===8?new Map():null;
 const art={
  get portrait(){return still();},
  get sprite(){return sprite??=minify(still,40);},
  get flame(){
   if(index!==0||evolved)return null;
   return flame??=strip(64,(g,i,t)=>{
    g.scale(.5,.5);
    drawFlameFrame(g,t);
   },coreFrames);
  },
  get complete(){return primary.complete;},
  warmup(){return primary.warmup();},
  pose(time,reduced){return primary.pose(time,reduced);},
  get preview(){return primary.preview;},
  get body(){return primary.body;},
  get mini(){return primary.mini;},
  release(){
   // A single core may have supplied several different evolution strips.
   // Drop the scaled copies and any context-restoration closures together.
   loading?.image.removeAttribute('src');
   loading=lens=portrait=sprite=flame=null;
   primary=animation();
   forms?.clear();
  }
 };
 if(index===7){
  // Decoding the pre-rendered lens avoids a synchronous ray trace on
  // each visit. A late decode cannot replace art on a different screen.
  art.prepare=()=>{
   if(lens)return;
   if(loading)return loading.ready;
   const image=new Image();
   image.src=new URL('../../assets/cores/aether-strip.png',import.meta.url).href;
   const job=loading={image};
   job.ready=image.decode().then(()=>{
    if(job===loading&&!lens&&image.naturalWidth===128*count&&image.naturalHeight===128)lens=image;
   }).catch(()=>{}).finally(()=>{if(job===loading)loading=null;});
   return job.ready;
  };
 }
 if(forms){
  art.forTier=tier=>{
   if(tier===(evolved?3:0))return art;
   if(!forms.has(tier))forms.set(tier,animation(tier));
   return forms.get(tier);
  };
 }
 return art;
}

// Centers of the bright leading facets in the eight 80px projectile tiles.
// Movement bends only the wakes. The leading point stays on the hit position.
const heads=[66,66,65,67,64,65,61,66];
// Separate each impact into eight transparent sectors at load time. Combat
// animates them independently around the contact point, without per-frame clips.
function splitImpact(impact){
 return strip(80,(g,i,angle)=>{
  g.beginPath();
  g.moveTo(40,40);
  g.arc(40,40,58,angle-turn/16,angle+turn/16);
  g.clip();
  g.drawImage(impact,0,0);
 },8);
}

// Recolor each Flash strip once. Preserve every frame, alpha edge and highlight.
function blueLightning(sheet){
 return paintSprite(surface(sheet.width,sheet.height),(g,source)=>{
  g.drawImage(source,0,0);
  const frame=g.getImageData(0,0,source.width,source.height),rgba=frame.data;
  for(let i=0;i<rgba.length;i+=4){
   const red=rgba[i],green=rgba[i+1],blue=rgba[i+2];
   rgba[i]=blue+(red-blue)*.34;
   rgba[i+1]=green*.7+red*.3;
   rgba[i+2]=red;
  }
  g.putImageData(frame,0,0);
 },()=>sheet);
}

export function buildEffects(image,index,signature=false){
 if(index===8){
  const shot=strip(48,(g,i,t)=>riftShard(g,30,24,28,t),effectFrames);
  if(signature)return {shot,anchor:.8,icon:paintSprite(surface(128,128),drawFuneralIcon),
   pieces:strip(80,(g,i)=>scaleShard(g,40,35,i*Math.PI/4,26,5,i%2===0),8)};
  return {shot,anchor:.8,hit:strip(80,(g,i)=>drawCorvusImpact(g,i/(effectFrames-1)),effectFrames)};
 }
 if(index===5){
  const shot=minify(()=>strip(80,(g,i,t)=>drawReaverShot(g,t,signature),effectFrames),48,effectFrames);
  const anchor=heads[index]/80;
  if(signature)return {shot,anchor,icon:paintSprite(surface(128,128),drawDividendIcon),pieces:strip(80,drawDividendPiece,8)};
  return {shot,anchor,hit:strip(80,(g,i)=>drawGarnetHit(g,i/(effectFrames-1)),effectFrames)};
 }
 if(index===6&&signature){
  const shot=minify(()=>strip(80,(g,i,t)=>drawFeatherShot(g,t),effectFrames),48,effectFrames);
  const icon=paintSprite(surface(80,80),drawFeatherIcon);
  return {shot,anchor:heads[index]/80,icon,pieces:strip(80,drawFeatherPiece,8)};
 }
 if(index===0||index===1||index===6){
  const paintShot=index===0?drawEmberShot:index===1?drawFrostArrow:drawLumineShot;
  const paintHit=index===0?drawEmberHit:index===1?drawFrostHit:drawLumineHit;
  const shot=minify(()=>strip(80,(g,i,t)=>paintShot(g,t,signature),effectFrames),48,effectFrames);
  const anchor=heads[index]/80;
  if(signature){
   if(index===1)return {shot,anchor,pieces:splitImpact(tile(image,index+8))};
   // The orbiting Cinder Oath uses the same leading flame as its volley.
   const icon=paintSprite(surface(48,48),g=>drawFrame(g,shot,0,0,0,48),()=>shot);
   return {shot,anchor,icon,pieces:splitImpact(tile(image,8))};
  }
  const hit=strip(80,(g,i)=>paintHit(g,i/(effectFrames-1)),effectFrames);
  return {shot,hit,anchor};
 }
 const projectile=tile(image,index),impact=tile(image,index+8);
 const color=colors[index],head=heads[index];
 const wake=()=>strip(80,(g,i,t)=>{
  const hinge=head-12;
  for(let x=0;x<hinge;x+=3){
   const bend=(hinge-x)/hinge;
   const dy=Math.round(bend*4*Math.sin(t+x*.11));
   const width=Math.min(3,hinge-x);
   g.drawImage(projectile,x,0,width,80,x,dy,width,80);
  }
  g.drawImage(projectile,hinge,0,80-hinge,80,hinge,0,80-hinge,80);
  for(let n=0;n<3;n++){
   const u=(i/effectFrames+n/3)%1;
   const y=40+(n%2?-1:1)*(4+u*8+Math.cos(t+n)*3);
   shine(g,head-u*51,y,color,2*Math.sin(u*Math.PI));
  }
  if(index===7)shine(g,head+7*Math.cos(t),40+7*Math.sin(t),color,2.3);
  else shine(g,head,40,'#fffade',1.7+1.6*Math.sin(t));
 },effectFrames);
 if(signature)return {shot:minify(wake,48,effectFrames),pieces:splitImpact(impact),anchor:head/80};
 const hit=strip(80,(g,i)=>{
  const u=i/(effectFrames-1);
  // Open quickly and let individual fragments outlive the bright center.
  const size=2*Math.round(7+33*(1-(1-u)**3));
  const offset=40-size/2;
  g.imageSmoothingEnabled=true;
  g.drawImage(impact,offset,offset,size,size);
  if(i<4&&index!==7)shine(g,40,40,'#fff6cb',8-i);
  if(i>=3){
   const edge=(u-.2)*53;
   const fade=g.createRadialGradient(40,40,0,40,40,edge+6);
   fade.addColorStop(0,'#000');
   fade.addColorStop(Math.max(0,(edge-6)/(edge+6)),'#000');
   fade.addColorStop(1,'transparent');
   g.globalCompositeOperation='destination-out';
   g.fillStyle=fade;
   g.fillRect(0,0,80,80);
   g.globalCompositeOperation='source-over';
  }
  for(let n=0;n<7;n++){
   const a=n*turn/7+index*.45+u*(index===5?.72:.18);
   const r=7+(31-n%3*3)*Math.sqrt(u);
   shine(g,40+Math.cos(a)*r,40+Math.sin(a)*r,color,(1.5+n%3*.5)*Math.sin((.8*u+.075*(n%3))*Math.PI));
  }
 },effectFrames);
 const shot=minify(wake,48,effectFrames),anchor=head/80;
 if(index!==2)return {shot,hit,anchor};
 let blue;
 return {shot,hit,anchor,get blue(){
  return blue??={shot:blueLightning(shot),hit:blueLightning(hit),anchor};
 }};
}

export const droneRoles=['chaser','runner','shooter','tank','hunter','artillery','rammer','warden'];
export function buildDrones(image){
 return new Map(droneRoles.map((role,k)=>{
  const base=tile(image,k);
  const body=strip(32,(g,i,t)=>{
   // Cycle engine exhaust and articulate the outer armor independently.
   const lift=Math.round(Math.sin(t)*(k===4?3:1));
   for(const x of [9,21]){
    const len=2+(i+x)%4;
    g.fillStyle='#ff4459';g.fillRect(x,22,2,len+2);
    g.fillStyle='#ffdc81';g.fillRect(x,22,1,len);
   }
   g.drawImage(base,0,0,8,32,0,lift,8,32);
   g.drawImage(base,8,0,16,32,8,0,16,32);
   g.drawImage(base,24,0,8,32,24,lift,8,32);
   g.save();g.translate(16,16);guardVisor(g,k,t);g.restore();
  });
  return [role,body];
 }));
}

// Top row contains champions, bottom row contains the same worlds' final bosses.
// Keep the head and hit center fixed. Wings lift progressively toward the tips.
export function buildBosses(image){
 const lights=['#ffbc54','#8cffff','#c2ff67','#ff8efe'];
 return Array.from({length:8},(_,index)=>{
  const base=tile(image,index),final=index>=4,accent=lights[index%4];
  return strip(64,(g,i,t)=>{
   for(let x=0;x<64;x+=2){
    const distance=Math.max(0,Math.abs(x-31)-11)/20;
    const lift=Math.round(distance*(final?5:3)*Math.sin(t-distance*.75));
    g.drawImage(base,x,0,2,64,x,lift,2,64);
   }
   g.save();g.translate(32,32);
   if(final)corona(g,index-4,t);
   else championMask(g,index,t);
   g.restore();
   if(final){
    // Each eye has a pulsing pupil and counter-orbiting motes.
    spark(g,32,31,accent,2+Math.round(Math.sin(t)));
    for(const side of [-1,1]){
     pixel(g,31+side*5*Math.cos(t),31+side*5*Math.sin(t),accent,2);
    }
   }else{
    for(const side of [-1,1]){
     const age=(i+(side===1?4:0))%8;
     const x=31+side*(24+Math.round(Math.sin(t)*3));
     spark(g,x,44-age*4,accent,age<3?2:1);
    }
   }
  });
 });
}

// Draw the well at low resolution. Far arcs pass behind the disk and the
// nearer stream crosses in front, leaving the collision center clearly visible.
export function buildWell(accent){
 return strip(64,(g,i,t)=>{
  function disk(front){
   for(let layer=0;layer<3;layer++){
    const rx=21+layer*4,ry=5+layer*1.5;
    for(let p=0;p<106;p++){
     const a=p*turn/106, x=rx*Math.cos(a),y=ry*Math.sin(a);
     if((y>=0)!==front)continue;
     const glint=(p+106-i*2+layer*5)%27;
     if(glint>22&&layer===2)continue;
     const color=glint<4?'#fff9d5':layer===2?'#7460c0':accent;
     pixel(g,31+x,31+y-x*.25,color,layer===1?2:1);
    }
   }
  }
  disk(false);
  for(let y=-14;y<=14;y++){
   const w=Math.round(Math.sqrt(196-y*y));
   g.fillStyle='#06041a';
   g.fillRect(32-w,32+y,w*2+1,1);
  }
  for(let p=0;p<140;p++){
   const a=turn*p/140;
   const x=14*Math.cos(a),y=14*Math.sin(a);
   pixel(g,31+x,31+y,Math.sin(a*3+t)>.2?'#fffada':accent,2);
   if((p+i*3)%35<18)pixel(g,32+x*1.22,32+y*1.22,accent);
  }
  disk(true);
 });
}
