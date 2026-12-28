// All animation runs on the combat clock. No new random samples, target
// choices or projectile data are needed for the elemental colour and motion.
import {coreFrames,drawFrame,frameNumber} from './pixelSprites.js?v=9';
const tau=2*Math.PI;
const facets=[
 {id:'ember',name:'FIRE',shade:'#b42345',color:'#ff653d',lit:'#ffe394'},
 {id:'flash',name:'LIGHTNING',shade:'#ad5718',color:'#ffcb29',lit:'#ffffbe'},
 {id:'nature',name:'NATURE',shade:'#087560',color:'#3aef91',lit:'#d5ff9f'},
 {id:'frost',name:'FROST',shade:'#2648ce',color:'#42cbff',lit:'#c4ffff'}
];
const byCore=new Map(facets.map(f=>[f.id,f]));
const byElement=new Map(facets.map(f=>[f.name,f]));
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>1-(1-clamp(x))**3;
const milk='#fffdf7';

function star(g,x,y,r,color){
 x=Math.round(x);y=Math.round(y);r=Math.round(r);
 g.fillStyle=color;g.fillRect(x-r,y,r*2+1,1);g.fillRect(x,y-r,1,2*r+1);
 g.fillStyle=milk;g.fillRect(x,y,1,1);
}

function sliver(g,x,y,w,h,angle,color,lit){
 g.save();g.translate(x,y);g.rotate(angle);
 g.fillStyle=color;g.beginPath();g.moveTo(-w,0);g.lineTo(0,-h);g.lineTo(w,0);g.lineTo(0,h);g.fill();
 g.fillStyle=lit;g.beginPath();g.moveTo(-w,0);g.lineTo(0,-h);g.lineTo(w,0);g.fill();
 g.restore();
}

function arc(g,r,start,end,color,width){
 g.strokeStyle=color;g.lineWidth=width;
 g.beginPath();g.arc(0,0,r,start,end);g.stroke();
}

// The visible corner travels from left to right as the crystal turns.
// The meeting point of the three faces stays on the projectile.
function cube(g,f,r,t){
 const split=Math.sin(t)*r*.58,top=2-r*.37;
 g.save();g.rotate(.16*Math.sin(2*t));
 g.lineWidth=.8;g.strokeStyle=f.lit;
 for(let i=-1;i<=1;i+=2){
  g.beginPath();g.moveTo(split,top);g.lineTo(i*r,-r*.44);
  g.lineTo(i*r,r*.54);g.lineTo(split,r);g.lineTo(split,top);
  g.fillStyle=i===1?f.shade:f.color;g.fill();g.stroke();
 }
 g.beginPath();g.moveTo(split,top);g.lineTo(-r,-r*.44);
 g.lineTo(-split,-r);g.lineTo(r,-r*.44);g.lineTo(split,top);
 g.fillStyle=f.lit;g.fill();g.strokeStyle=milk;g.stroke();
 star(g,split,top,1, milk);
 g.restore();
}

export function drawPrismShot(g,b,p,v,bonus=0){
 const f=byElement.get(b.prismElement||b.el)||facets[3];
 const t=v.reduced?0:v.time,angle=Math.atan2(b.vy,b.vx);
 const hot=p?.elementalEmpowerTimer>0;
 const radius=(b.fromSideCannon?4.2:5.6)*(1+Math.min(.25,bonus));
 const span=radius*(hot?8:6);
 g.save();g.shadowBlur=0;
 g.translate(b.x,b.y);g.rotate(angle);
 v.glow(g,f.id,-span*.25,0,span*1.7,24,hot?.9:.65);
 // Two refracted trails split away from the centre line when E is active.
 if(!v.reduced)for(let j=-1;j<=1;j++){
  const offset=j*radius*(hot?1.7:.84);
  g.beginPath();g.moveTo(0,j*2);
  const y=offset+Math.sin(t*16+j)*2;
  g.quadraticCurveTo(-span*.42,y,-span,offset*.26);
  g.quadraticCurveTo(-span*.4,y-1,0,j*2-2);
  g.fillStyle=j?f.color+'b0':f.lit;g.fill();
  const d=(t*2+(j+1)/3)%1;
  const x=-span*(.14+d),dy=(j===0?1:j)*(3+d*5)+Math.cos(9*t+j)*2;
  if(f.id==='flash'){
   g.strokeStyle=f.lit;g.lineWidth=.9;g.beginPath();g.moveTo(x,dy);g.lineTo(x+6,dy-3);
   g.lineTo(x+4,dy);g.lineTo(x+10,dy-2);g.stroke();
  }else if(f.id==='frost')star(g,x,dy,2-d,f.lit);
  else if(f.id==='nature')sliver(g,x,dy,4-2*d,1.65,t*4+j,f.color,f.lit);
  else{
   g.fillStyle=f.color;g.fillRect(x,dy,3,2);
   g.fillStyle=f.lit;g.fillRect(x+2,dy,2,1);
  }
 }
 g.rotate(-angle);
 if(hot)for(let i=0;i<2;i++){
  const a=i*Math.PI+t*7;
  sliver(g,Math.cos(a)*radius*1.65,Math.sin(a)*radius*1.65,3,1.5,a+1.57,f.color,milk);
 }
 cube(g,f,radius,t*8+angle);
 g.restore();
}

export function drawPrismImpact(g,e,v){
 const u=e.age/e.life;
 const f=byElement.get(e.element);
 const span=e.size*.48;
 for(let i=0;i<6;i++){
  const shard=f||facets[i%4],a=e.angle+i*tau/6;
  const d=span*(i%2?.73:1)*(v.reduced?.44:ease(u));
  sliver(g,d*Math.cos(a),d*Math.sin(a),1+(1-u)*5,1.6,a,shard.color,shard.lit);
 }
 star(g,0,0,Math.max(0,(1-u*2)*6),milk);
}

// A four-part aperture sweeps open on E. The inner prisms stay on for
// the actual empowerment timer, including when returning from a checkpoint.
function convergence(g,p,v,u,t,scale){
 const timer=p.elementalEmpowerTimer||0;
 if(v.reduced&&timer<=0)return;
 if(timer<=0&&u>=1)return;
 const flare=u<1&&!v.reduced?Math.sin(u*Math.PI):0;
 g.save();
 if(timer>0)g.globalAlpha*=clamp(timer*3);
 v.glow(g,'elemental',0,0,96,96,.24+flare*.44);
 for(let i=0;i<4;i++){
  const f=facets[i],a=i*tau/4-.785+t*1.52+flare*1.12;
  const r=23+Math.min(4,p.evoTier||0)*1.6+flare*43*scale;
  g.save();g.rotate(a);
  arc(g,r,-.91,0,f.color+'55',3);
  arc(g,r,-.83,.01,f.color,1.1);
  v.glow(g,f.id,r,0,24,26,.62);
  const w=5+flare*8;
  sliver(g,r,0,w,2.6+flare*2,t*.8,f.color,f.lit);
  if(flare>.05){
   star(g,r,0,3,f.lit);
   sliver(g,r*.72,0,8*flare,1.5,0,f.color,milk);
  }
  g.restore();
 }
 g.restore();
}

// Charge forms a four-colour compass that folds to a point. The release
// traces the damage radius at the cast position as the player moves away.
export function drawPrismCast(g,p,v,cinematic,e,q,scale,s,stamp){
 const t=v.reduced?0:v.time;
 convergence(g,p,v,e,t,scale);
 if(v.reduced){
  if(cinematic||q<1||e<1)stamp(g,s,false,0,-48,36,0,cinematic?.75:.6*(1-Math.min(e,q)));
  return;
 }
 if(e<1&&!cinematic)stamp(g,s,false,0,0,58+32*ease(e),-e*1.2,.35*(1-e));
 if(!cinematic&&q>=1)return;
 const charge=!!cinematic;
 const u=charge?clamp(1-cinematic.timer/cinematic.duration):q;
 const open=charge?ease(u*3):1;
 const fade=charge?open:clamp((1-u)*1.65);
 const r=charge?scale*(36+94*open)*(1-.87*ease((u-.75)*4)):18+(v.ultimateCast.range-18)*ease(u*1.45);
 const turn=charge?u*2.24:2.24+ease(u)*.93;
 g.save();
 if(!charge)g.translate(v.ultimateCast.x-p.x,v.ultimateCast.y-p.y);
 g.globalAlpha*=fade;
 v.glow(g,'elemental',0,0,220*scale,220*scale,charge?.35+u*.35:1-u);
 for(let i=0;i<4;i++){
  const f=facets[i];
  g.save();
  g.rotate(tau*i/4+turn);
  // A split rim broken at each cardinal point keeps incoming fire visible.
  arc(g,r,-.74,.74,f.color+'40',4);
  arc(g,r,-.74,.74,f.color,1.1);
  arc(g,r*.958,-.66,.17,f.lit,.8);
  const x=r*.71;
  if(charge){
   g.fillStyle=f.color+'19';g.strokeStyle=f.color+'c0';g.lineWidth=1;
   g.beginPath();g.moveTo(10,0);g.lineTo(x*.56,-x*.36);g.lineTo(r,0);
   g.lineTo(x*.56,x*.36);g.lineTo(10,0);g.fill();g.stroke();
   sliver(g,r*.78,0,r*.31,r*.062,0,f.color,f.lit);
   v.glow(g,f.id,r*.85,0,96,60,.64);
   stamp(g,s,true,r*.7,0,30,Math.PI*.5,.27);
  }else{
   for(let side=-1;side<=1;side+=2){
    const a=side*(.17+u*.5);
    stamp(g,s,true,r*.82*Math.cos(a),r*.82*Math.sin(a),26*(1-u),a+.8,.45);
   }
  }
  for(let j=0;j<7;j++){
   const a=(j-3)*.21;
   const progress=(u*1.6+((i+3*j)%7)/7)%1;
   const d=charge?r*(1.65-progress):r*(1-progress*.32);
   const len=Math.sin(progress*Math.PI);
   sliver(g,Math.cos(a)*d,Math.sin(a)*d,len*(charge?9:16),1.8*len,a,f.color,f.lit);
   if(j%3===0)star(g,r*Math.cos(a),r*Math.sin(a),2+j%2,f.lit);
  }
  g.restore();
 }
 g.restore();
}

const marks={ember:['   *  ','  **  ',' *** *','******','**##**',' *##* '],
 frost:['*  *  *',' * * * ','  *#*  ','**###**','  *#*  ',' * * * ','*  *  *'],
 nature:['    **','  ****',' **#**',' *#** ',' ***  ','*     '],
 flash:['   ***','  *** ',' ***  ','******','  *** ',' **   ','*     ']};

// Draw the actual animated player strips, filtered to 24px at preload.
// Summons never inherit the player's dash, tilt or evolution effects.
export function drawPrismAllies(g,allies,p,art,v){
 const t=v.reduced?0:v.time;
 for(const d of allies){
  const f=byCore.get(d.coreId);
  if(!f||!(d.lifeTimer>0))continue;
  const sprite=art?.get(d.coreId)?.mini;
  const dx=d.x-p.x,dy=d.y-p.y;
  const a=Math.atan2(dy,dx),r=Math.hypot(dx,dy);
  const born=v.reduced?1:ease((12-d.lifeTimer)*4);
  g.save();g.shadowBlur=0;
  g.globalAlpha*=clamp(d.lifeTimer*3);
  if(!v.reduced){
   g.save();g.translate(p.x,p.y);
   for(let i=0;i<4;i++)arc(g,r,a-.64+i*.12,a-.51+i*.12,f.color+(i===0?'21':i===1?'49':i===2?'71':'ae'),1.2);
   if(born<1){
    g.globalAlpha*=1-born;
    g.rotate(a);sliver(g,r*.5,0,r*.5,2.5,0,f.color,milk);
   }
   g.restore();
  }
  g.translate(Math.round(d.x),Math.round(d.y));
  v.glow(g,d.coreId,0,0,41,41,.38+(1-born)*.52);
  g.imageSmoothingEnabled=false;
  if(sprite){
   const frame=frameNumber(t,16,v.reduced,coreFrames);
   drawFrame(g,sprite,frame,-12,-12,24);
  }else{
   const pixels=marks[d.coreId];
   for(let y=0;y<pixels.length;y++)for(let x=0;x<pixels[y].length;x++){
    if(pixels[y][x]===' ')continue;
    g.fillStyle=pixels[y][x]==='#'?milk:f.color;
    g.fillRect(x*2-6,y*2-6,2,2);
   }
  }
  if(born<1)star(g,0,-4,7*(1-born),f.lit);
  g.restore();
 }
}
