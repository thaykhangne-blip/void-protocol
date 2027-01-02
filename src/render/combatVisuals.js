import {finishImpact} from './effects/evolutionMarks.js?v=1';
import {featherGlow} from './cores/auralis/auralisLight.js?v=12';
import {drawCoreLight,drawWake,drawConduit} from './effects/elementFx.js?v=11';
import {drawPrismShot,drawPrismImpact} from './cores/prism/prismFx.js?v=31';
import {drawCrimsonBlade} from './cores/crimson/crimsonFx.js?v=7';
import {coreSpriteFrame, drawFrame, effectFrames, frameNumber} from './pixelSprites.js?v=51';

// Visual-only state. No simulation, save data or game RNG depends on this clock.
export function arenaCursor(state, overPortal, aiming=false){
 if(state==='playing'&&aiming)return 'crosshair';
 if(state==='playing'||state==='roomTransition'||state==='portalTransition')return 'none';
 if(state==='portal')return overPortal?'pointer':'crosshair';
 return 'auto';
}

const projectiles = new Map([
 ['fire','ember'], ['voidWeaponFireball','ember'], ['ice','frost'],
 ['prism','elemental'], ['crimson','vengeance'], ['lumine','remielle'], ['aether','nova']
]);
export function projectileCore(b){
 if(b.natureDroneShot)return 'nature';
 return projectiles.get(b.type);
}

export const maxImpacts = 32;
const clamp = x => Math.max(-1,Math.min(1,x));
const tau = 2*Math.PI;

// Rings, sparks and cast pulses are drawn around a stable collision center.
// Symmetrical cores can turn continuously. Asymmetric ones bank or rock.
function angleFor(id,t){
 switch(id){
  case 'vengeance':return .055*Math.sin(t*3.2);
  case 'frost':return .045*Math.sin(t*2.4);
  case 'flash':return .07*Math.sin(t*6.4);
  case 'nature':return .13*Math.sin(t*2.4);
  case 'elemental':return .15*Math.sin(t*1.7);
  case 'remielle':return .06*Math.sin(t*3.2);
  default:return .08*Math.sin(t*3.6);
 }
}

// One 80px halo per element. The same texture stretches into a beam or
// a projectile wake without a blur filter or a per-shot gradient allocation.
export function buildGlows(cores){
 const sources=new Map(cores.map(core=>[core.id,core]));
 sources.set('flashBlue',{id:'flashBlue',color:'#86dcff'});
 const lights=new Map();
 return {
  get(id){
   if(!lights.has(id)){
    const source=sources.get(id==='bloodHalo'?'vengeance':id);
    if(source)paintGlow(lights,source);
   }
   return lights.get(id);
  },
  clear(){
   for(const light of lights.values())light.width=0;
   lights.clear();
  }
 };
}

function paintGlow(glows,{id,color}){
  const image=document.createElement('canvas');
  image.width=image.height=80;
  const g=image.getContext('2d');
  if(!g)return;
  const tint=id==='nova'?'#dfcf7b':color;
  const light=g.createRadialGradient(40,40,0,40,40,40);
  light.addColorStop(0,'#fffbe7');
  if(id==='remielle'){
   light.addColorStop(.075,'#fffffcff');
   light.addColorStop(.28,'#fff0eae6');
   light.addColorStop(.53,'#ffc1d57a');
   light.addColorStop(1,'#f391bc00');
  }else if(id==='frost'){
   light.addColorStop(.11,'#dffaffeb');
   light.addColorStop(.32,'#89d6ff99');
   light.addColorStop(.65,'#636bff42');
   light.addColorStop(1,'#5841d000');
  }else{
   light.addColorStop(.12,tint+'ef');
   light.addColorStop(.36,tint+'80');
   light.addColorStop(.69,tint+'28');
   light.addColorStop(1,tint+'00');
  }
  g.fillStyle=light;
  g.fillRect(0,0,80,80);
  glows.set(id,image);
  if(id==='vengeance'){
   // Keep the centre clear for the player and enemies. Reuse the same
   // feathered annulus for the crown, eclipse and expanding shield pulse.
   const halo=document.createElement('canvas');
   halo.width=halo.height=256;
   const h=halo.getContext('2d');
   const ring=h.createRadialGradient(128,128,0,128,128,128);
   ring.addColorStop(0,'#ff184000');
   ring.addColorStop(.49,'#c00a3e00');
   ring.addColorStop(.66,'#fa0a431c');
   ring.addColorStop(.75,'#ff164954');
   ring.addColorStop(.79,'#ff427585');
   ring.addColorStop(.80,'#ff95aaac');
   ring.addColorStop(.82,'#ff38647c');
   ring.addColorStop(.89,'#fa23472a');
   ring.addColorStop(1,'#ef184000');
   h.fillStyle=ring;h.fillRect(0,0,256,256);
   glows.set('bloodHalo',halo);
  }
}

export class CombatVisuals {
 constructor(effects,glows){
  this.glows=glows;
  this.effects=effects;
  this.shotArt=new Map();
  this.sparks=Array.from({length:maxImpacts},()=>({}));
  this.pool=Array.from({length:maxImpacts},()=>({}));
  this.reset();
 }

 reset(){
  this.shotArt.clear();
  this.time=0;
  this.lastX=this.lastY=null;
  this.bank=this.bankRate=this.speed=this.kick=0;
  this.count=this.serial=this.sparkCount=0;
  for(const impact of this.pool)impact.image=null;
  this.skillCast=this.ultimateCast=null;
  this.shotStart=this.hullHitStart=-Infinity;
  this.shotBlue=false;
  this.recent=new WeakMap();
  this.contacts=new WeakMap();
 }

 advance(dt,player,reduced){
  this.reduced=reduced;
  if(!player||dt<=0)return;
  this.time+=dt;
  if(this.lastX!==null){
   const dx=player.x-this.lastX, dy=player.y-this.lastY;
   // Critically damped roll follows actual travel, independent of aim.
   // Camera panning is already removed from lastX and lastY.
   const cruise=player.speed||190;
   const target=clamp(dx/(dt*cruise));
   const omega=21,decay=Math.exp(-omega*dt);
   const offset=this.bank-target,slope=this.bankRate+omega*offset;
   this.bank=target+(offset+slope*dt)*decay;
   this.bankRate=(this.bankRate-omega*slope*dt)*decay;
   this.speed+=(Math.min(1,Math.hypot(dx,dy)/(dt*cruise))-this.speed)*(1-Math.exp(-dt*15));
  }
  this.lastX=player.x;
  this.lastY=player.y;
  this.kick*=Math.exp(-dt*9);
  for(let i=this.sparkCount-1;i>=0;i--){
   const spark=this.sparks[i];
   if(this.time>=spark.start+spark.life){
    this.sparks[i]=this.sparks[--this.sparkCount];
    this.sparks[this.sparkCount]=spark;
   }
  }
  for(let i=this.count-1;i>=0;i--){
   const e=this.pool[i];
   e.age+=dt;
   if(e.age>=e.life){
    this.pool[i]=this.pool[--this.count];
    this.pool[this.count]=e;
   }
  }
 }

 // Separate contact flashes from world-space debris. A destroyed ship
 // can disappear immediately without cutting its impact animation short.
 contact(target,source,critical,color,angle,blocked=false){
  if(this.reduced||!target||!source)return;
  let hit=this.contacts.get(target);
  if(hit&&this.time-hit.start<.1&&(!critical||hit.critical))return;
  if(!hit){
   hit={};
   this.contacts.set(target,hit);
  }
  hit.start=this.time;
  hit.angle=angle??Math.atan2(target.y-source.y,target.x-source.x);
  hit.critical=critical;
  hit.heavy=target.isMiniBoss||target.isBoss||target.role==='tank'||target.role==='warden';
  if(this.sparkCount===maxImpacts)return;
  const s=this.sparks[this.sparkCount++];
  const r=(target.r||10)*.75;
  s.x=target.x-Math.cos(hit.angle)*r;
  s.y=target.y-Math.sin(hit.angle)*r;
  s.color=blocked?'#98eeff':color||'#ffe9b0';
  s.angle=hit.angle;
  s.critical=critical;
  s.start=this.time;
  s.life=critical?.26:.19;
 }

 drawContact(ctx,target,drawBody){
  const hit=this.contacts.get(target);
  if(!hit||this.reduced||this.time-hit.start>=.14){
   drawBody(target,0);
   return;
  }
  const u=(this.time-hit.start)/.14,fade=1-u;
  const recoil=(hit.critical?4.5:3)*fade*fade*(hit.heavy?.36:1);
  const squash=(hit.heavy?.04:.12)*Math.cos(u*5)*fade;
  ctx.save();
  ctx.translate(target.x,target.y);
  ctx.rotate(hit.angle);
  ctx.translate(recoil,0);
  ctx.scale(1-squash,1+squash);
  ctx.rotate(-hit.angle);
  ctx.translate(-target.x,-target.y);
  drawBody(target,Math.max(0,1-u*1.8)*(hit.critical?.92:.68));
  ctx.restore();
 }

 drawSparks(ctx){
  if(this.reduced)return;
  for(let i=0;i<this.sparkCount;i++){
   const s=this.sparks[i],u=(this.time-s.start)/s.life,fade=1-u;
   ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.angle);
   ctx.shadowBlur=0;
   ctx.globalCompositeOperation='lighter';
   const size=s.critical?15:10;
   // A sharp cross collapses into two curved pressure fronts.
   ctx.globalAlpha=.96*fade*fade;
   ctx.fillStyle='#fff6d8';
   ctx.fillRect(-2,-size*fade,4,2*size*fade);
   ctx.fillRect(-size*fade,-1,2*size*fade,2);
   ctx.strokeStyle=s.color;ctx.lineWidth=1+2*fade;
   const radius=3+(1-fade*fade)*size*1.65;
   ctx.beginPath();ctx.arc(0,0,radius,1.84,4.44);ctx.stroke();
   if(s.critical){
    ctx.strokeStyle='#fff1bc';
    ctx.beginPath();ctx.arc(0,0,radius*.72,-1.36,1.36);ctx.stroke();
   }
   const n=s.critical?9:5;
   for(let j=0;j<n;j++){
    const a=1.38+3.52*j/(n-1);
    const distance=radius*(.76+(j*7%5)*.21);
    ctx.globalAlpha=fade*.92;
    ctx.fillStyle=j%2?s.color:'#fff9d9';
    ctx.rotate(a);
    ctx.fillRect(distance,-1,2+fade*(j%3+1)*2,2);
    ctx.rotate(-a);
   }
   ctx.restore();
  }
 }

 hit(id,target,critical,tag=''){
  if(!this.effects||!target||this.count>=maxImpacts)return;
  // Multi-hit beams and damage over time can resolve several times per frame.
  if(this.time-(this.recent.get(target)??-1)<.1)return;
  this.recent.set(target,this.time);
  const radius=Math.max(9,Math.min(22,target.r||10));
  this.emit(id,target.x,target.y,radius*(critical?4.7:3.6),critical ? .3 : .23,false,id==='elemental'?String(tag).split(' · ').at(-1):null);
 }

 cast(id,player,ultimate=false,range=340){
  if(ultimate)this.ultimateCast={start:this.time,range};
  else this.skillCast={start:this.time};
  this.kick=ultimate?1.8:1.2;
  const size=id==='ember'?(ultimate?64:38):id==='elemental'||id==='vengeance'?40:
    id==='corvus'&&ultimate?82:ultimate?162:98;
  this.emit(id,player.x,player.y,size,ultimate ? .54 : .38,ultimate?'ultimate':'skill');
 }

 effect(id){
  return id==='flashBlue'?this.effects?.get('flash')?.blue:this.effects?.get(id);
 }

 emit(id,x,y,size,life,cast,element=null){
  const image=this.effect(id)?.hit;
  if(!image||!Number.isFinite(x)||!Number.isFinite(y))return;
  // Keep a cast visible even if a large volley filled the pool.
  const e=this.pool[this.count<maxImpacts?this.count++:0];
  e.image=image;
  e.element=element;
  e.id=id;
  e.x=x;
  e.y=y;
  e.age=0;
  e.life=life;
  e.size=size;
  e.cast=!!cast;
  e.followCore=cast==='ultimate';
  e.angle=(this.serial++%12)*tau/12;
 }

 glow(ctx,id,x,y,w,h,alpha){
  const light=this.glows?.get(id);
  if(!light||alpha<=0||w<=0||h<=0)return;
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  ctx.globalAlpha*=alpha*(this.reduced ? .38 : 1);
  ctx.drawImage(light,x-w/2,y-h/2,w,h);
  ctx.restore();
 }

 drawHits(ctx,player,tier=0){
  if(!this.count)return;
  ctx.save();
  ctx.shadowBlur=0;
  for(let i=0;i<this.count;i++){
   const e=this.pool[i], u=e.age/e.life;
   const size=e.size*(this.reduced ? .64 : 1);
   ctx.save();
   const center=e.followCore&&player?player:e;
   ctx.translate(center.x,center.y);
   ctx.imageSmoothingEnabled=false;
   ctx.globalAlpha*=(1-u*u)*(this.reduced ? .38 : e.cast ? .79 : .96);
   const halo=size*(e.cast?1.68:1.4);
   this.glow(ctx,e.id,0,0,halo,halo,(e.id==='ember'?.39:.86)*(1-u));
   if(!this.reduced&&e.id!=='ember')ctx.rotate(e.angle+u*(e.cast ? .78 : .32));
   if(e.id==='elemental')drawPrismImpact(ctx,e,this);
   else drawFrame(ctx,e.image,this.reduced ? 3 : Math.min(effectFrames-1,Math.floor(u*effectFrames)),-size/2,-size/2,size);
   if(!e.cast)finishImpact(ctx,e.id,tier,u,size*.58,this.reduced);
   ctx.restore();
  }
  ctx.restore();
 }

 drawBody(ctx,sprite,core,radius,dashing){
  ctx.save();
  ctx.shadowBlur=0;
  // Filter the rotating, subpixel-sized body to keep thin bevels stable.
  ctx.imageSmoothingEnabled=true;
  const t=this.time;
  if(core.id==='corvus'){
   const light=this.reduced?.27:.31+.06*Math.sin(t*3)+.18*this.kick;
   this.glow(ctx,'corvus',0,0,radius*3.9,radius*3.5,light);
  }
  if(core.id==='remielle'){
   const light=this.reduced ? .28 : .32+.05*Math.sin(t*3)+Math.min(.2,this.kick*.2);
   this.glow(ctx,'remielle',0,0,3.7*radius,3.3*radius,light);
  }
  // Aether's disk and jets share one fixed axis. Its gas carries the
  // motion, so neither aim nor cast recoil should scale the shadow.
  if(!this.reduced&&core.id!=='nova'){
   const energy=this.kick+(dashing ? .64 : 0);
   drawCoreLight(ctx,core.id,radius,t,this.speed,energy);
   const flutter=core.id==='flash'?7:core.id==='ember'?5:3;
   const strength=.5+.5*Math.sin(t*flutter);
   // Leave the facets clear at rest. A cast or dash releases two short
   // arcs outside the jewel, shrinking as the impulse dissipates.
   if(core.id==='ember'){
    this.glow(ctx,'ember',0,radius*.25,radius*2.35,radius*2.7,.15+.1*strength+.14*energy);
   }else if(energy>.025){
    ctx.save();
    ctx.strokeStyle=core.color;
    ctx.lineWidth=1;
    ctx.globalAlpha*=Math.min(.78,energy*.67);
    for(let i=0;i<2;i++){
     const a=t*2+i*Math.PI;
     ctx.beginPath();
     ctx.arc(0,0,radius*(1.1+energy*.23),a,a+1.1*energy);
     ctx.stroke();
    }
    ctx.restore();
   }
   ctx.rotate(angleFor(core.id,t)+.38*this.bank);
   radius*=1+.036*(strength-.5)+.095*energy;
  }
  drawFrame(ctx,sprite,coreSpriteFrame(sprite,t,this.reduced),-radius,-radius,radius*2);
  ctx.restore();
 }

 // Place the bright leading edge at the projectile's real position. The
 // longer side of each transparent tile trails behind the velocity vector.
 drawShot(ctx,id,x,y,dx,dy,width,opacity=1){
  const effect=this.effect(id);
  if(!effect?.shot)return false;
  const sprite=effect.shot;
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(Math.atan2(dy,dx));
  ctx.imageSmoothingEnabled=false;
  ctx.shadowBlur=0;
  ctx.globalAlpha*=opacity;
  const shimmer=this.reduced ? 1 : 1+.055*Math.sin(this.time*19+x*.017);
  const h=width*shimmer;
  if(id==='ember')this.glow(ctx,id,-width*.13,0,width*1.44,h*.64,.52);
  else if(id==='remielle')featherGlow(ctx,this,width);
  else this.glow(ctx,id,-width*.16,0,width*1.65,h*.88,.84);
  drawFrame(ctx,sprite,frameNumber(this.time,24,this.reduced,effectFrames),-width*effect.anchor,-h*.5,width,h);
  ctx.restore();
  return true;
 }

 projectile(ctx,b,cubeSizeBonus=0,player){
  const id=projectileCore(b);
  if(!id)return false;
  if(!this.reduced&&this.effects?.has(id)&&!b.elementalSummon){
   ctx.save();
   ctx.shadowBlur=0;
   ctx.translate(b.x,b.y);
   ctx.rotate(Math.atan2(b.vy,b.vx));
   drawWake(ctx,id,this.time,41,(b.frostEmpowered||b.vengeanceBonusProjectile)?.92:.67);
   ctx.restore();
  }
  if(id==='vengeance'){
   drawCrimsonBlade(ctx,b,player,this);
   return true;
  }
  const size=b.elementalSummon?27:32+b.r*3;
  if(id!=='elemental')return this.drawShot(ctx,id,b.x,b.y,b.vx,b.vy,size);
  drawPrismShot(ctx,b,player,this,cubeSizeBonus);
  return true;
 }

 // Tile the animated wake along continuous weapons. Keep a bright tip
 // at the advancing front. Short lightning links share the same sheet.
 beam(ctx,id,x,y,tx,ty,fade,wide=false){
  const effect=this.effect(id);
  if(!effect?.shot||fade<=0)return false;
  const dx=tx-x,dy=ty-y,length=Math.hypot(dx,dy);
  if(length<1)return false;
  const sheet=effect.shot;
  const frame=frameNumber(this.time,24,this.reduced,effectFrames);
  const side=sheet.height,span=Math.min(66,length);
  const blue=id==='flashBlue';
  const width=wide?(blue?60:48):(id==='flash'||blue)?32:40;
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(Math.atan2(dy,dx));
  ctx.imageSmoothingEnabled=false;
  ctx.globalAlpha*=Math.min(1,fade*2);
  this.glow(ctx,id,length*.5,0,length*1.48,width,.67);
  ctx.fillStyle=id==='nature'?'#6dfdac':id==='remielle'?'#f6c1dd':id==='flash'?'#ffe27c':blue?'#86dcff':'#e9dc93';
  ctx.fillRect(0,-1,length,2);
  ctx.fillStyle=blue?'#edfbff':'#fffbea';
  ctx.fillRect(0,0,length,1);
  // Portion behind the head contains the elemental strands and flecks.
  const sourceWidth=Math.floor(side*effect.anchor)-4;
  const n=Math.min(24,Math.ceil(length/span)),tile=length/n;
  for(let i=0;i<n;i++){
   ctx.drawImage(sheet,side*frame,0,sourceWidth,side,tile*i,-width/2,tile+1,width);
  }
  if(id==='nova'){
   // A dark channel between luminous rails, with a moving burst of matter.
   ctx.fillStyle='#0c0a05';
   ctx.fillRect(0,-1,length,2);
   ctx.fillStyle='#fff6bc';
   ctx.fillRect(0,-2,length,1);
   ctx.fillRect(0,1,length,1);
   if(!this.reduced){
    const head=length*(1-fade*fade);
    this.glow(ctx,id,head,0,Math.min(132,length),24,.92);
   }
  }
  ctx.restore();
  return true;
 }

 // A traveling flare follows each instantaneous beam, vine or arc.
 streak(ctx,id,x,y,tx,ty,fade){
  if(this.reduced||!this.effects||fade<=0)return;
  const dx=tx-x, dy=ty-y;
  const u=1-fade*fade;
  drawConduit(ctx,id,x,y,tx,ty,fade,this.time);
  this.drawShot(ctx,id,x+dx*u,y+dy*u,dx,dy,Math.min(64,Math.hypot(dx,dy)*.6),Math.min(1,fade*2));
 }
}
