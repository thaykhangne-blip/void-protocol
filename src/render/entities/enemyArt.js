import {drone,specialistHull} from './patrolArt.js?v=2';
import {specialists} from '../../modes/patrols.js?v=1';
import {paintSprite} from '../spriteCache.js';
import {ink,joint,steel,edge,silver,white,poly,box,mirror,bolt,core} from './hullPixels.js';
import {grandFrame} from '../../modes/titans.js?v=5';
import {grandHulls} from './titanArt.js?v=6';

// Pixel-scale hulls are assembled once at load. Each joint is drawn at its
// animated position, so small silhouettes and their highlights stay crisp.
const tau=2*Math.PI;
function canvas(w,h){
 const c=document.createElement('canvas');
 c.width=w;c.height=h;
 c.getContext('2d').imageSmoothingEnabled=false;
 return c;
}

function paintFrame(image,i,frames,paint){
 const side=image.height,g=image.getContext('2d');
 g.save();g.translate(side*i,0);
 g.beginPath();g.rect(0,0,side,side);g.clip();
 g.translate(side/2,side/2);
 paint(g,tau*i/frames);
 g.restore();
}

function sheet(side,frames,paint){
 const image=canvas(side*frames,side);
 return paintSprite(image,()=>{
  for(let i=0;i<frames;i++)paintFrame(image,i,frames,paint);
 });
}

const coal='#431831',red='#9e2831',flame='#ff5426',gold='#ffb83c',sun='#fff38a';
const blue='#164679',teal='#0ea7b3',ice='#65efff';
const hinge='#343c58',rim='#f3f6ed';

// Each wing has a shoulder, an elbow and three spars. The outer joint
// lags the inner joint on the upstroke, stretching the plasma sails.
function wing(g,t){
 const s=Math.sin(t),bend=Math.sin(t-.75);
 const ex=37+Math.round(5*s),ey=-34-Math.round(13*s);
 const x=72+Math.round(4*bend),y=-46-Math.round(17*bend);
 const tip=y+48+Math.round(7*s);
 poly(g,ink,11,-12,ex,ey-6,x+2,y-3,x-3,tip,50,tip-8,40,tip+6,18,19);
 poly(g,coal,12,-9,ex,ey,x,y+2,x-5,tip-3,49,tip-11,39,tip+2,19,16);
 for(let i=0;i<3;i++){
  const endX=x-5-i*14,endY=tip+(i===1?-11:i===2?4:-3);
  poly(g,red,ex,ey,endX+3,endY,endX-9,endY-6);
  poly(g,flame,ex+1,ey+2,endX+1,endY-2,endX-6,endY-10);
  poly(g,gold,ex,ey+1,endX-2,endY-8,endX-6,endY-13);
  // Broken cinders follow the membrane as the hand flexes.
  for(let j=1;j<=3;j++){
   const f=.22*j;
   const sx=ex+(endX-ex)*f,sy=ey+(endY-ey)*f;
   box(g,red,sx-4,sy,3,2);box(g,j===2?sun:gold,sx-5,sy+1,1,3);
  }
  poly(g,ink,ex-1,ey+1,endX+2,endY-5,endX,endY+7,endX-5,endY-5);
  poly(g,steel,ex,ey,endX+1,endY-5,endX,endY+4,endX-2,endY-6);
  poly(g,edge,ex,ey,endX+2,endY-6,endX,endY-1);
 }
 poly(g,ink,ex-10,ey+1,ex-3,ey-9,x+4,y-5,x-6,y+10,ex+5,ey+5);
 poly(g,steel,ex-4,ey-3,ex-2,ey-7,x+1,y-3,x-7,y+6,ex+3,ey+3);
 poly(g,silver,ex-3,ey-4,ex-2,ey-7,x+1,y-3,x-10,y+1);
 poly(g,flame,ex+7,ey-1,x-6,y+4,ex+5,ey+3);
 poly(g,ink,ex-5,ey-2,ex+1,ey-23,ex+4,ey-3);
 poly(g,edge,ex-2,ey-5,ex+1,ey-21,ex+1,ey-4);
 poly(g,ink,7,-11,ex-3,ey-7,ex+7,ey+4,18,6);
 poly(g,steel,9,-10,ex-3,ey-4,ex+4,ey+3,18,2);
 poly(g,silver,11,-10,ex-3,ey-5,ex-1,ey-2,16,-6);
 poly(g,red,15,-6,ex-2,ey+1,ex,ey+4,17,0);
 bolt(g,ex,ey,6,gold);
 for(let i=0;i<3;i++)box(g,white,ex-8-i*4,ey+4+i*4,2,2);
}

function wyvern(g,t){
 const breathe=Math.round(2*Math.sin(t)),snap=Math.round(4*(.5-.5*Math.cos(t)));
 // A tapered chain, with a traveling bend rather than a single pivot.
 for(let i=10;i>=0;i--){
  const x=Math.round((6+i*1.5)*Math.sin(t-i*.28)),y=18+i*5;
  const r=10-Math.floor(i*.65);
  if(i===10){
   poly(g,ink,x-6,y-1,x+4,y-5,x+8,y+8,x,y+5,x-5,y+10);
   poly(g,flame,x-4,y,x+3,y-3,x+6,y+6,x,y+3,x-4,y+8);
   box(g,sun,x,y,2,4);
  }
  poly(g,ink,x-r,y-3,x+r,y-3,x+r,y+3,x,y+7,x-r,y+3);
  poly(g,hinge,x-r+1,y-3,x+r-1,y-3,x+r-1,y+2,x,y+5,x-r+1,y+2);
  box(g,edge,x-r+1,y,2*r-2,1);box(g,flame,x-1,y+2,3,2);
 }
 mirror(g,()=>{
  wing(g,t);
  // Rib plates and paired grasping talons.
  poly(g,ink,0,-19,24,-14,29,6,16,32,0,40);
  poly(g,red,0,-17,22,-12,25,6,13,29,0,37);
  for(let i=0;i<5;i++){
   const x=26-i*3,y=3+i*6;
   poly(g,ink,2,y+4,x,y-5,x-1,y+3,4,y+11);
   poly(g,steel,4,y+4,x-1,y-4,x-3,y+1,6,y+8);
   poly(g,silver,4,y+4,x-1,y-4,x-4,y,7,y+6);
   box(g,flame,x-7,y+4,3,2);
  }
  g.save();g.translate(0,breathe);
  poly(g,ink,19,0,31,-1,43,12,34,27,23,19);
  poly(g,hinge,21,2,30,1,40,12,34,24,25,18);
  poly(g,edge,25,1,31,0,41,12,35,9);
  bolt(g,32,12,6,flame);
  for(let i=0;i<3;i++){
   const x=25+6*i,y=17+(i===1?3:0);
   poly(g,ink,x,y,x+7,y,x+7,y+10,x-4,y+17,x,y+7);
   poly(g,edge,x+1,y+1,x+6,y+1,x+5,y+9,x-2,y+15,x+2,y+6);
   poly(g,white,x+4,y+2,x+6,y+1,x+5,y+8,x-2,y+15);
  }
  g.restore();
 });
 core(g,0,23,9,red,flame);
 g.save();g.translate(0,breathe);
 mirror(g,()=>{
  // Horns, temple armor and vents.
  poly(g,ink,6,-17,11,-34,22,-43,29,-60,29,-34,18,-13);
  poly(g,steel,8,-18,12,-33,23,-43,28,-57,26,-34,16,-14);
  poly(g,silver,8,-18,12,-32,23,-43,28,-57,24,-39,17,-31);
  poly(g,flame,13,-21,24,-37,17,-21);
  for(let i=0;i<3;i++){
   const x=15+i*4,y=-28-i*5;
   poly(g,joint,x-1,y-5,x+6,y-2,x+5,y+1,x,y-2);
   box(g,gold,x+3,y-2,2);
  }
  for(let i=0;i<3;i++){
   const y=-29+11*i;
   poly(g,ink,14,y+4,33,y-5,29,y+8,18,y+18);
   poly(g,red,16,y+5,31,y-3,27,y+7,18,y+15);
   poly(g,flame,18,y+6,30,y-2,26,y+5,18,y+10);
   poly(g,edge,17,y+5,31,y-4,29,y,19,y+6);
  }
  poly(g,ink,0,-40,9,-27,20,-23,25,-10,20,7,11,19,0,21);
  poly(g,hinge,0,-35,9,-24,19,-21,23,-10,18,6,9,15,0,19);
  poly(g,steel,0,-36,8,-24,17,-21,4,-5,0,-7);
  poly(g,silver,0,-36,5,-25,3,-14,0,-10);
  poly(g,red,0,-30,3,-22,0,-11);
  poly(g,ink,2,-5,22,-17,17,-1,8,4);
  poly(g,flame,4,-4,20,-14,15,-3,7,0);
  poly(g,sun,5,-4,17,-10,12,-4,7,-2);
  poly(g,white,6,-4,13,-7,9,-4);
  poly(g,coal,12,-10,14,-11,12,-3,10,-4);
  box(g,white,13,-9,2);
  poly(g,gold,0,-27,2,-21,0,-16);
  poly(g,silver,3,-7,13,-20,23,-20,15,-14);
  poly(g,rim,8,-13,14,-20,22,-20,15,-17);
  poly(g,edge,11,4,20,-2,18,7,9,15);
  box(g,flame,15,4,2,2);
 });
 // Lower jaw pulls away from a molten throat.
 const jaw=17+snap;
 mirror(g,()=>{
  poly(g,ink,0,4,14,6,11,jaw,6,jaw+3,0,jaw+3);
  poly(g,red,0,6,11,8,7,jaw-1,0,jaw+1);
  poly(g,flame,0,9,7,9,5,jaw-3,0,jaw-1);
  poly(g,silver,0,jaw,10,jaw-4,7,jaw+1,0,jaw+2);
  poly(g,white,7,7,12,6,8,16);
  poly(g,rim,5,jaw-1,7,jaw-2,5,jaw-6);
  poly(g,ink,0,-6,7,0,10,7,5,10,0,9);
  poly(g,steel,0,-5,5,0,8,6,3,8,0,7);
  poly(g,silver,0,-5,3,0,6,4,0,3);
  box(g,coal,3,4,3,2);box(g,gold,3,4,1,2);
 });
 box(g,sun,-2,11,4,2+snap);
 g.restore();
}

function leviathan(g,t){
 const lift=Math.round(3*Math.sin(t));
 mirror(g,()=>{
  // Walking legs follow one another from back to front.
  for(let i=0;i<4;i++){
   const a=t-i*1.7,kx=41-i*4+Math.round(Math.cos(a)*4),ky=-8+11*i;
   const foot=ky+18+Math.round(Math.sin(a)*7);
   poly(g,ink,10,ky,kx,ky-10,kx+9,ky,kx+7,foot,kx-5,foot+7,kx,ky+3,13,ky+14);
   poly(g,steel,11,ky+1,kx,ky-8,kx+7,ky,kx+5,foot-1,kx-3,foot+5,kx+2,ky+2,14,ky+11);
   poly(g,edge,15,ky+3,kx,ky-8,kx+6,ky,kx,ky-3,15,ky+8);
   poly(g,ice,kx+7,ky,kx+6,foot-2,kx-3,foot+5,kx+4,foot-4);
   bolt(g,kx,ky,4,ice);
  }
  // Twin vertical mortar stacks.
  for(let i=0;i<2;i++){
   const x=10+i*13,y=-53+11*i+lift;
   box(g,ink,x-6,y,13,39);box(g,steel,x-4,y+2,9,34);
   box(g,edge,x-4,y+2,3,26);box(g,teal,x,y+2,3,15);
   for(let k=0;k<3;k++){
    box(g,joint,x-6,y+3+k*6,13,4);box(g,ice,x-3,y+4+k*6,7);
   }
   box(g,white,x-4,y,9,2);
  }
  // Shoulder hydraulics and split scissor jaws.
  g.save();g.translate(1,-lift);
  poly(g,ink,19,-15,48,-30,65,-18,63,11,41,22,21,3);
  poly(g,steel,20,-12,48,-28,63,-17,61,9,41,19,23,2);
  poly(g,blue,28,-11,48,-23,57,-14,44,13);
  poly(g,ice,28,-13,48,-24,55,-18,46,-20);
  bolt(g,46,-7,9,ice);
  const gap=5+Math.round(5*Math.sin(t+.5));
  poly(g,ink,51,-9,63,-11,76,6,73,29,56+gap,45,57+gap,23,46,10);
  poly(g,blue,53,-7,62,-8,74,8,71,28,58+gap,41,59+gap,23,48,10);
  poly(g,teal,58,-4,61,-7,73,7,70,27,59+gap,40,67,22);
  poly(g,silver,60,-5,62,-7,73,7,71,23,69,11);
  poly(g,ice,65,15,70,17,60+gap,36);
  for(let i=0;i<3;i++){
   const y=10+i*6,x=60+Math.round(gap*i/3);
   poly(g,ink,x+3,y,x-5,y+4,x+4,y+3);
   poly(g,silver,x+2,y,x-4,y+3,x+2,y+2);
  }
  poly(g,ink,38,5,56,2,57-gap,23,54-gap,39,38,25);
  poly(g,blue,40,6,54,4,55-gap,22,53-gap,34,40,24);
  poly(g,ice,43,7,51,9,52-gap,28,43,18);
  bolt(g,54,8,8,ice);
  g.restore();
  // Sloping carapace, side guns and luminous gills.
  poly(g,ink,0,-38,19,-32,37,-18,31,17,16,32,0,39);
  poly(g,blue,0,-36,18,-29,34,-17,28,16,15,30,0,36);
  poly(g,teal,0,-34,14,-27,27,-21,14,-14,0,-19);
  poly(g,silver,0,-34,15,-28,28,-21,17,-23,0,-30);
  poly(g,steel,14,-14,34,-18,27,12,16,23);
  poly(g,ink,1,-23,13,-26,20,-32,16,-21,5,-18);
  poly(g,ice,4,-22,16,-26,12,-22,6,-20);
  for(let k=0;k<4;k++){
   const y=-10+6*k;
   poly(g,ink,14,y,30-k,y-5,28-k,y+1,13,y+6);
   poly(g,ice,17,y+1,29-k,y-3,27-k,y,16,y+3);
  }
  poly(g,ink,0,13,22,6,17,25,0,35);
  poly(g,steel,0,16,20,9,15,24,0,31);
  poly(g,silver,0,17,19,10,13,19,0,24);
  box(g,ice,2,24,3,4);box(g,teal,6,22,2,4);
 });
 core(g,0,-1,20,ink,hinge);
 core(g,0,-1,16,steel,blue);
 core(g,0,-1,13,ink,teal);
 core(g,0,-1,10,teal,ice);
 box(g,ink,-3,-9,6,16);box(g,ice,-1,-6,2,10);box(g,white,0,-4,1,6);
 mirror(g,()=>{
  // A pair of traveling lids gives the lens a predatory squint.
  const y=-9+lift;
  poly(g,ink,0,y,17,-14,11,y+2,0,y+3);
  poly(g,teal,0,y,17,-14,8,y,0,y+1);
  poly(g,silver,0,10,15,6,12,10,0,14);
 });
 box(g,white,-6,-5,3,3);
 for(let i=0;i<12;i++){
  const a=t+i*tau/12;
  box(g,ice,17*Math.cos(a)-1,17*Math.sin(a)-2,2,2);
 }
}

export const titanFrames=20;

export function buildFleetArt(worlds,schedule){
 // Small hulls are per-flight and built on first sight. A campaign room
 // never needs the 28 other sectors' strips, or patrols it didn't spawn.
 const painters=new Map(),strips=new Map();
 for(const world of worlds)for(const enemy of world.enemies){
  painters.set(enemy.type,(g,t)=>drone(g,enemy.role,world.id,t));
 }
 for(const spec of specialists)painters.set(spec.type,(g,t)=>specialistHull(g,spec.role,t));
 const ships={
  size:painters.size,
  get(type){
   let strip=strips.get(type);
   if(!strip&&painters.has(type)){
    strip=sheet(32,8,painters.get(type));
    strips.set(type,strip);
   }
   return strip;
  },
  *values(){for(const type of painters.keys())yield this.get(type);}
 };
 const fleet={ships};
 // Only an encountered boss needs its large strip. Start with one valid
 // pose, then finish the animation a frame at a time while idle.
 const queue=[],resident=new Map();
 let scheduled=false;
 function scheduleBake(){
  if(scheduled||!queue.length)return;
  scheduled=true;
  schedule(bake);
 }
 function bake(){
  scheduled=false;
  const job=queue[0];
  if(!job)return; // The encounter ended before the callback ran.
  paintFrame(job.strip,job.frame++,titanFrames,job.paint);
  if(job.frame===titanFrames){
   releaseHull(job.current);
   job.current=job.strip;
   queue.shift();
  }
  scheduleBake();
 }
 function boss(name,side,paint){
  Object.defineProperty(fleet,name,{enumerable:true,get(){
   const existing=resident.get(name);
   if(existing)return existing.current;
   const current=sheet(side,schedule?1:titanFrames,paint);
   const job={current,paint,frame:1};
   resident.set(name,job);
   if(schedule){
    const strip=job.strip=canvas(side*titanFrames,side);
    paintSprite(strip,()=>{
     for(let i=0;i<job.frame;i++)paintFrame(strip,i,titanFrames,paint);
    });
    queue.push(job);
    scheduleBake();
   }
   return current;
  }});
 }
 // Survival can cycle through every titan. Keep all concurrent encounters,
 // including offscreen bosses, but never finish baking a departed one.
 Object.defineProperty(fleet,'retainBosses',{value(enemies){
  if(!resident.size)return;
  for(const [name,job] of resident){
   if(enemies.some(e=>e.pattern===name))continue;
   resident.delete(name);
   const index=queue.indexOf(job);
   if(index!==-1)queue.splice(index,1);
   releaseHull(job.current);
   if(job.strip&&job.strip!==job.current)releaseHull(job.strip);
  }
 }});
 boss('wyrm',160,wyvern);
 boss('crab',160,leviathan);
 for(const [name,paint] of Object.entries(grandHulls))boss(name,grandFrame,paint);
 return fleet;
}

// Reuse the original firing sockets and animation. Grade a strip only
// when its sentinel is first encountered, preserving transparency.
const paleStrips=new WeakMap();
export function paleHull(strip){
 if(paleStrips.has(strip))return paleStrips.get(strip);
 const out=canvas(strip.width,strip.height),g=out.getContext('2d');
 g.drawImage(strip,0,0);
 gradePale(g,out.width,out.height);
 paleStrips.set(strip,out);
 return out;
}

function gradePale(g,w,h){
 const pixels=g.getImageData(0,0,w,h),data=pixels.data;
 for(let i=0;i<data.length;i+=4){
  if(!data[i+3])continue;
  const light=(data[i]*.3+data[i+1]*.5+data[i+2]*.2);
  data[i]=light*1.18;
  data[i+1]=light*1.06;
  data[i+2]=light*.54+Math.max(0,light-184);
 }
 g.putImageData(pixels,0,0);
}

// Lazily generate a matching white silhouette only for hulls that take a hit.
const masks=new WeakMap();
// Free the backing stores immediately, including any tint and hit masks.
function releaseHull(image){
 const pale=paleStrips.get(image);
 if(pale){
  paleStrips.delete(image);
  releaseHull(pale);
 }
 const entry=masks.get(image);
 if(entry){
  entry.mask.width=0;
  masks.delete(image);
 }
 image.width=0;
}

export function flashHull(ctx,image,frame,x,y,size,alpha){
 if(!alpha)return;
 // A hit only needs the current pose, even for 20-frame titan sheets.
 const side=image.height;
 let entry=masks.get(image);
 if(!entry){
  const mask=canvas(side,side);
  entry={mask,frame:-1};
  mask.addEventListener?.('contextrestored',()=>{entry.frame=-1;});
  masks.set(image,entry);
 }
 if(entry.frame!==frame){
  const g=entry.mask.getContext('2d');
  g.globalCompositeOperation='copy';
  g.drawImage(image,side*frame,0,side,side,0,0,side,side);
  g.globalCompositeOperation='source-in';
  box(g,'#fff9dc',0,0,side,side);
  entry.frame=frame;
 }
 ctx.save();ctx.globalAlpha*=alpha;
 ctx.drawImage(entry.mask,x,y,size,size);
 ctx.restore();
}

// Paint just the selected pose for the Codex. Opening a guide never allocates
// the flight atlas or starts background work on unrelated titan frames.
export function paintFieldUnit(canvas,item,pose,media){
 const boss=item.titan&&(grandHulls[item.pattern]||{wyrm:wyvern,crab:leviathan}[item.pattern]);
 const side=boss?(grandHulls[item.pattern]?grandFrame:160):item.art!=null?64:32;
 if(canvas.width!==side){canvas.width=canvas.height=side;}
 const g=canvas.getContext('2d'),t=tau*pose/(boss?20:8);
 g.clearRect(0,0,side,side);g.save();g.translate(side/2,side/2);
 if(boss)boss(g,t);
 else if(item.art!=null&&media.bosses){
  g.drawImage(media.bosses[item.art],(pose%8)*64,0,64,64,-32,-32,64,64);
 }else if(item.signal||item.sun){
  const light=item.color;
  if(item.sun){
   for(let i=0;i<12;i++){
    const a=i*tau/12+t/6;
    box(g,i%2?light:white,Math.cos(a)*13-1,Math.sin(a)*13-1,2,2);
   }
   core(g,0,0,11,'#974b24',light);core(g,0,0,8,ink,ink);
   box(g,ink,-6,-4,12,8);
   box(g,light,-2,-15,4,7);box(g,light,-2,8,4,7);
  }else if(item.id==='fridge'){
   box(g,ink,-10,-14,20,28);box(g,'#2e6881',-9,-13,18,26);
   box(g,'#bce7ef',-8,-12,15,9);box(g,ink,-9,-3,17,2);
   box(g,light,-8,0,15,12);box(g,edge,-6,1,2,7);
   box(g,ink,0,3,5,4);box(g,'#ff72b0',1,4,3,1);
   box(g,'#ff455e',-5,-3,pose%8<3?6:2,1);
  }else if(item.id==='payroll'){
   for(const s of [-1,1]){
    const x=5*s,y=s*Math.round(3*Math.cos(t));
    box(g,ink,x-7,y-9,14,18);box(g,light,x-6,y-8,12,16);
    box(g,'#43357b',x-5,y-7,10,14);box(g,light,x-3,y-4,6,2);
    box(g,white,x-1,y-5,2,10);box(g,light,x-3,y+3,6,2);
   }
  }else if(item.id==='parcel'){
   box(g,ink,-13,-10,26,21);box(g,'#ad4676',-12,-9,24,19);
   box(g,light,-11,-8,22,6);box(g,'#57274f',-12,-2,24,2);
   box(g,'#fcce91',-2,-9,4,19);box(g,white,3,2,6,4);
   box(g,white,-2,-13+Math.round(Math.cos(t)),4,2);
  }else if(item.id==='survey'){
   box(g,ink,-10,-12,20,25);box(g,light,-9,-11,18,23);
   box(g,'#23446e',-8,-10,16,20);box(g,white,-5,-13,10,4);
   for(let i=0;i<3;i++){box(g,i<=pose%4?'#fff584':edge,-6,-6+5*i,3,3);box(g,light,-1,-5+5*i,7,1);}
  }else{
   const rise=Math.round(Math.sin(t));
   mirror(g,()=>{
    for(let i=1;i<=3;i++){
     const x=i*4,y=-6+2*i+rise;
     if(i===3&&pose%8<2)continue;
     box(g,edge,x-1,y,3,12-2*i);
     box(g,light,x-1,y-1,2,10-2*i);
    }
   });
   core(g,0,0,4,ink,light);
   box(g,light,-2,4,4,6);box(g,white,-5,10,10,2);
   box(g,light,-7,12,14,2);
  }
 }else if(item.local)drone(g,item.role,item.sector,t);
 else specialistHull(g,item.role,t);
 g.restore();
 if(item.pale)gradePale(g,side,side);
}
