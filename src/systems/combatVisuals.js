import {drawFrame, frameNumber, frames} from './pixelSprites.js';

// Visual-only state. No simulation, save data or game RNG depends on this clock.
export function arenaCursor(state, overPortal){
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
  case 'vengeance':return t*1.6;
  case 'frost':return -t*.32;
  case 'flash':return .07*Math.sin(t*6.4);
  case 'nature':return .13*Math.sin(t*2.4);
  case 'elemental':return .15*Math.sin(t*1.7);
  case 'remielle':return .06*Math.sin(t*3.2);
  case 'nova':return .2*Math.sin(t*1.8);
  default:return .08*Math.sin(t*3.6);
 }
}

export class CombatVisuals {
 constructor(effects){
  this.effects=effects;
  this.pool=Array.from({length:maxImpacts},()=>({}));
  this.reset();
 }

 reset(){
  this.time=0;
  this.lastX=this.lastY=null;
  this.bank=this.speed=this.kick=0;
  this.count=this.serial=0;
  this.recent=new WeakMap();
 }

 advance(dt,player,reduced){
  this.reduced=reduced;
  if(!player||dt<=0)return;
  this.time+=dt;
  if(this.lastX!==null){
   const dx=player.x-this.lastX, dy=player.y-this.lastY;
   const follow=1-Math.exp(-dt*11);
   this.bank+=(clamp(dx/(dt*190))-this.bank)*follow;
   this.speed+=(Math.min(1,Math.hypot(dx,dy)/(dt*190))-this.speed)*follow;
  }
  this.lastX=player.x;
  this.lastY=player.y;
  this.kick*=Math.exp(-dt*9);
  for(let i=this.count-1;i>=0;i--){
   const e=this.pool[i];
   e.age+=dt;
   if(e.age>=e.life){
    this.pool[i]=this.pool[--this.count];
    this.pool[this.count]=e;
   }
  }
 }

 hit(id,target,critical){
  if(!this.effects||!target||this.count>=maxImpacts)return;
  // Multi-hit beams and damage over time can resolve several times per frame.
  if(this.time-(this.recent.get(target)??-1)<.1)return;
  this.recent.set(target,this.time);
  const radius=Math.max(9,Math.min(22,target.r||10));
  this.emit(id,target.x,target.y,radius*(critical?4.7:3.6),critical ? .3 : .23,false);
 }

 cast(id,player,ultimate=false){
  this.kick=ultimate?1.8:1.2;
  this.emit(id,player.x,player.y,ultimate?162:98,ultimate ? .54 : .38,true);
 }

 emit(id,x,y,size,life,cast){
  const image=this.effects?.get(id)?.hit;
  if(!image||!Number.isFinite(x)||!Number.isFinite(y))return;
  // Keep a cast visible even if a large volley filled the pool.
  const e=this.pool[this.count<maxImpacts?this.count++:0];
  e.image=image;
  e.x=x;
  e.y=y;
  e.age=0;
  e.life=life;
  e.size=size;
  e.cast=cast;
  e.angle=(this.serial++%12)*tau/12;
 }

 drawHits(ctx){
  if(!this.count)return;
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  ctx.shadowBlur=0;
  for(let i=0;i<this.count;i++){
   const e=this.pool[i], u=e.age/e.life;
   const size=e.size*(this.reduced ? .64 : 1);
   ctx.save();
   ctx.translate(e.x,e.y);
   ctx.globalAlpha=(1-u*u)*(this.reduced ? .38 : e.cast ? .73 : .96);
   if(!this.reduced)ctx.rotate(e.angle+u*(e.cast ? .78 : .32));
   drawFrame(ctx,e.image,this.reduced ? 3 : Math.min(frames-1,Math.floor(u*frames)),-size/2,-size/2,size);
   ctx.restore();
  }
  ctx.restore();
 }

 drawBody(ctx,sprite,core,radius,dashing){
  ctx.save();
  ctx.shadowBlur=0;
  ctx.imageSmoothingEnabled=false;
  const t=this.time;
  if(!this.reduced){
   const energy=this.kick+(dashing ? .64 : 0);
   const flutter=core.id==='flash'?7:core.id==='ember'?5:3;
   const strength=.5+.5*Math.sin(t*flutter);
   const halo=this.effects?.get(core.id)?.hit;
   if(halo){
    const extent=radius*(1.44+.24*strength+energy*.45);
    ctx.save();
    ctx.rotate(t*(core.id==='vengeance'?-.88:.42));
    ctx.globalAlpha*=.23+.11*strength+.2*energy;
    drawFrame(ctx,halo,4,-extent,-extent,extent*2);
    ctx.restore();
   }
   // The sparks trace a tilted ellipse behind the core.
   ctx.fillStyle=core.color;
   for(let i=0;i<3;i++){
    const phase=t*(2.5+this.speed)+i*tau/3;
    const x=radius*1.18*Math.cos(phase), y=radius*.78*Math.sin(phase)-x*.33;
    const r=.95+.32*Math.sin(phase);
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
   }
   ctx.rotate(angleFor(core.id,t)+.23*this.bank);
   radius*=1+.036*(strength-.5)+.095*energy;
  }
  drawFrame(ctx,sprite,frameNumber(t,12,this.reduced),-radius,-radius,radius*2);
  ctx.restore();
 }

 // Place the bright leading edge at the projectile's real position. The
 // longer side of each transparent tile trails behind the velocity vector.
 drawShot(ctx,id,x,y,dx,dy,width,opacity=1){
  const sprite=this.effects?.get(id)?.shot;
  if(!sprite)return false;
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(Math.atan2(dy,dx));
  ctx.imageSmoothingEnabled=false;
  ctx.shadowBlur=0;
  ctx.globalAlpha*=opacity;
  const shimmer=this.reduced ? 1 : 1+.055*Math.sin(this.time*19+x*.017);
  const h=width*shimmer;
  drawFrame(ctx,sprite,frameNumber(this.time,20,this.reduced),-width*.76,-h*.5,width,h);
  ctx.restore();
  return true;
 }

 projectile(ctx,b,cubeSizeBonus=0){
  const id=projectileCore(b);
  if(!id)return false;
  const size=id==='vengeance'?Math.max(19,b.r*3.2):18+b.r*2.5;
  if(id!=='elemental')return this.drawShot(ctx,id,b.x,b.y,b.vx,b.vy,size);
  // Prism shots share a tail, but the crystal tip identifies each rolled element.
  const scale=1+Math.min(.25,cubeSizeBonus);
  if(!this.drawShot(ctx,id,b.x,b.y,b.vx,b.vy,size*scale))return false;
  const r=b.r*scale*.8;
  ctx.save();
  ctx.translate(b.x,b.y);
  ctx.rotate(Math.PI/4);
  ctx.fillStyle=b.color;
  ctx.fillRect(-r,-r,r*2,r*2);
  ctx.strokeStyle='#fff';
  ctx.lineWidth=.9;
  ctx.strokeRect(-r,-r,r*2,r*2);
  ctx.restore();
  return true;
 }

 // A traveling flare follows each instantaneous beam, vine or arc.
 streak(ctx,id,x,y,tx,ty,fade){
  if(this.reduced||!this.effects||fade<=0)return;
  const dx=tx-x, dy=ty-y;
  const u=1-fade*fade;
  this.drawShot(ctx,id,x+dx*u,y+dy*u,dx,dy,Math.min(64,Math.hypot(dx,dy)*.6),Math.min(1,fade*2));
 }
}
