import {voidWeapons} from '../data/voidWeapons.js';
import {drawFrame, frameNumber, effectFrames} from './pixelSprites.js?v=4';

const weapons=new Map(voidWeapons.filter(w=>w.signatureCoreId).map(w=>[w.signatureCoreId,w]));
const spectrum=['#ff6075','#ffa53e','#fff988','#8aff8d','#54efff','#65a4ff','#b385ff','#ff87d4'];
const tau=Math.PI*2,limit=32;
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=u=>1-(1-u)**3;

function line(g,x,y,tx,ty,color,width){
 g.beginPath();
 g.moveTo(x,y);
 g.lineTo(tx,ty);
 g.strokeStyle=color;
 g.lineWidth=width;
 g.stroke();
}

function shot(g,sprite,time,size,reduced){
 const frame=frameNumber(time,24,reduced,effectFrames);
 drawFrame(g,sprite.shot,frame,-size*sprite.anchor,-size*.5,size);
}

// Ribbon samples stay in sector coordinates even while the camera follows the core.
function ribbon(g,trail,b,camera,time,color,id){
 const x=b.x+camera.x,y=b.y+camera.y;
 if(time-trail.last>=.012){
  trail.last=time;
  trail.head=(trail.head+1)%10;
  trail.used=Math.min(10,trail.used+1);
  const k=trail.head*3;
  trail.data[k]=x;
  trail.data[k+1]=y;
  trail.data[k+2]=time;
 }
 let px=b.x,py=b.y;
 for(let i=0;i<trail.used;i++){
  const k=(trail.head-i+10)%10*3;
  const age=(time-trail.data[k+2])/.17;
  if(age>=1)break;
  const tx=trail.data[k]-camera.x,ty=trail.data[k+1]-camera.y;
  const f=1-age;
  g.globalAlpha=.65*f;
  line(g,px,py,tx,ty,color,5*f);
  line(g,px,py,tx,ty,'#fff',1.4*f);
  if(i%2){
   const flutter=Math.sin(23*time+i*4)*age*9;
   g.fillStyle=color;
   g.fillRect(tx+flutter,ty+(id==='ember'?-age*18:flutter),2,2);
  }
  px=tx;py=ty;
 }
 g.globalAlpha=1;
}

// Draw a moving front and a retreating tail between the actual damage positions.
// Both ends of a lightning segment are pinned, including during a camera pan.
function link(g,e,sprite,time,reduced){
 const dx=e.x-e.originX,dy=e.y-e.originY,d=Math.hypot(dx,dy);
 if(d<1)return;
 const prism=e.id==='elemental',duration=e.travel;
 const front=reduced?1:clamp(e.age/duration);
 const tail=reduced?0:clamp((e.age-duration)/.19);
 if(tail>=1)return;
 g.save();
 g.translate(e.originX,e.originY);
 g.rotate(Math.atan2(dy,dx));
 g.globalAlpha=(1-tail)*(reduced?.32:.9);
 if(prism){
  for(let k=-2;k<=2;k++){
   const y=k*3*Math.sin(Math.PI*front);
   g.strokeStyle=spectrum[(e.seed+k+8)%8];
   g.lineWidth=1.5;
   g.beginPath();
   g.moveTo(d*tail,0);
   g.quadraticCurveTo(d*(front+tail)/2,k*8,d*front,y);
   g.stroke();
  }
 }else{
  const n=Math.ceil(d/13),flicker=reduced?0:Math.floor(time*34);
  const start=Math.floor(tail*n),end=Math.ceil(front*n);
  g.beginPath();
  g.moveTo(d*tail,0);
  for(let k=start+1;k<end;k++){
   const y=Math.sin(k*87.1+flicker*53+e.seed)*Math.min(9,d*.13);
   const x=k*d/n;
   g.lineTo(x,y);
   if(!reduced&&k%3===1){
    g.lineTo(x+5,y*2);
    g.lineTo(x+2,y*2.6);
    g.lineTo(x+14,y*3);
    g.moveTo(x,y);
   }
  }
  g.lineTo(d*front,0);
  g.strokeStyle='#ffac22';g.lineWidth=3.4;g.stroke();
  g.strokeStyle='#fffde0';g.lineWidth=1.3;g.stroke();
 }
 if(!reduced&&front<1){
  g.translate(d*front,0);
  shot(g,sprite,time,prism?24:38,false);
 }
 g.restore();
}

// Each sector of the original impact art is an independent emitter. Origin,
// direction, spin, speed and lifetime depend on the weapon and the sector.
function scatter(g,e,pieces,u){
 const id=e.id,r=e.radius,color=weapons.get(id).color;
 for(let i=0;i<8;i++){
  const a=i*tau/8,seed=(i*5+e.seed)%8/8,side=i%2?-1:1;
  const life=clamp((u-seed*.095)/(1-seed*.31));
  if(life<=0||life>=1)continue;
  const travel=ease(life),stride=r*(.66+seed*.44);
  let distance=travel*stride,angle=a,spin=0,gravity=0;
  let size=r*(1.05+.58*Math.sin(Math.PI*life))*(1-life**3);
  g.save();
  g.globalAlpha=1-life**3;
  switch(id){
   case 'ember':
    angle+=.9*life;
    gravity=-r*life*life;
    spin=life*1.6;
    break;
   case 'frost':
    gravity=r*1.25*life**2;
    spin=side*life*(2+seed*3);
    break;
   case 'flash':
    angle+=Math.sin(21*life+i)*.16;
    spin=side*.45*life;
    break;
   case 'nature':{
    const bend=side*travel*.78;
    angle+=bend;
    spin=bend*1.7;
    g.beginPath();
    g.moveTo(0,0);
    g.quadraticCurveTo(Math.cos(a)*distance,Math.sin(a)*distance,Math.cos(angle)*distance,Math.sin(angle)*distance);
    g.lineWidth=2*(1-life);g.strokeStyle='#78ee66';g.stroke();
    break;
   }
   case 'elemental':
    angle+=.42*life;
    spin=side*life*2;
    break;
   case 'vengeance':
    angle+=travel*3.5;
    spin=travel*3.5;
    distance*=.8;
    if(i%2===0){
     g.strokeStyle=i%4?'#ff174e':'#ff9ba3';g.lineWidth=3*(1-life);
     g.beginPath();g.arc(0,0,distance,angle-1.2*travel,angle);g.stroke();
    }
    break;
   case 'remielle':
    angle+=Math.sin(life*7+i)*.42;
    spin=side*life*.9;
    gravity=r*(life*life-.6*life);
    break;
   case 'nova':
    angle+=1.7*life;
    distance=r*(.14+.86*travel)*(.81+seed*.22);
    spin=life*2;
    break;
  }
  const x=Math.cos(angle)*distance,y=Math.sin(angle)*distance+gravity;
  if(id!=='nature'&&id!=='vengeance'){
   const tail=(.15+.23*seed)*(1-life);
   line(g,x,y,x*(1-tail),(y-gravity)*(1-tail)+gravity,id==='elemental'?spectrum[i]:color,1+seed);
  }
  g.translate(x,y);
  g.rotate(spin);
  // The art has a hollow center. Rotate each fragment about its own mass.
  drawFrame(g,pieces,i,-size*(.5+.32*Math.cos(a)),-size*(.5+.32*Math.sin(a)),size);
  g.fillStyle='#fff8d7';
  g.fillRect(-1,-1,2*(1-life),2*(1-life));
  g.restore();
 }
}

export class SignatureFx{
 constructor(media,visuals){
  this.media=media;
  this.visuals=visuals;
  this.pool=[];
  this.reset();
 }

 resetTrails(){
  this.trails=new WeakMap();
 }

 reset(){
  this.count=0;
  this.serial=0;
  this.resetTrails();
  this.recent=new WeakMap();
 }

 enabled(p,id){
  const w=weapons.get(id);
  return !!w&&w.passive.effectId===p?.voidWeaponPassive&&!!this.media?.has(id);
 }

 advance(dt){
  for(let i=this.count-1;i>=0;i--){
   const e=this.pool[i];
   e.age+=dt;
   if(e.age>=e.life){
    this.pool[i]=this.pool[--this.count];
    this.pool[this.count]=e;
   }
  }
 }

 emit(id,target,radius,from=null,delay=0){
  if(!this.media?.has(id)||this.count>=limit)return;
  const e=this.pool[this.count] ??= {};
  this.count++;
  e.id=id;e.seed=this.serial++%8;
  e.x=target.x;e.y=target.y;
  e.originX=from?.x;e.originY=from?.y;
  e.link=!!from;e.radius=radius;
  e.age=this.visuals.reduced?0:-delay;
  e.travel=!from||this.visuals.reduced ? 0 : id==='flash' ? .065 : .14;
  e.life=e.travel+(this.visuals.reduced ? .18 : id==='nature'||id==='nova' ? .68 : .46);
 }

 hit(p,id,target,tag){
  if(!this.enabled(p,id))return false;
  // Thunderclap and Prism schedule contact at the end of a link, below.
  if(tag==='OVERLOAD CIRCUIT'||tag==='OVERLOAD CIRCUIT · CHAIN'||tag==='PRISMATIC DETONATION')return true;
  const proc=id==='ember'&&tag==='INFERNAL BARRAGE'||
   id==='frost'&&tag==='GLACIAL SHATTER'||
   id==='nature'&&tag==='PREDATORY BLOOM'||
   id==='vengeance'&&tag==='CRIMSON REAVER'&&p.hp!==p.maxHp*.5||
   id==='remielle'&&(tag==='LUMOX'||tag==='DAWN FEATHER'||tag==='DAWN FEATHER CRIT')||
   id==='nova'&&tag==='EVENTIDE ARRAY · AETHER';
  if(!proc)return false;
  if(this.visuals.time-(this.recent.get(target)??-1)<.085)return true;
  this.recent.set(target,this.visuals.time);
  const power=id==='vengeance'?Math.abs(2*p.hp/p.maxHp-1):0;
  const radius=tag==='LUMOX'?54:tag.startsWith('DAWN')?24:34+power*14+(p.voidWeaponRank||1);
  this.emit(id,target,radius);
  return true;
 }

 projectile(g,p,id,b,camera){
  if(!this.enabled(p,id))return false;
  if(!(id==='ember'&&b.fromVoidWeapon||id==='frost'&&b.type==='ice'||
       id==='nature'&&b.voidWeaponSeed||id==='remielle'&&b.lightFeather||
       id==='vengeance'&&b.vengeanceBlade))return false;
  const {time,reduced}=this.visuals;
  const size=b.vengeanceBonusProjectile?22:b.vengeanceBlade||b.frostEmpowered?46:b.lightFeather?32:37;
  g.save();
  g.shadowBlur=0;
  if(!reduced){
   let trail=this.trails.get(b);
   if(!trail){
    trail={head:0,used:0,last:-1,data:new Float32Array(30)};
    this.trails.set(b,trail);
   }
   ribbon(g,trail,b,camera,time,weapons.get(id).color,id);
  }
  g.translate(b.x,b.y);
  g.rotate(Math.atan2(b.vy,b.vx));
  this.visuals.glow(g,id,-size*.32,0,size*1.7,size,.57);
  shot(g,this.media.get(id),time,size,reduced);
  g.restore();
  return true;
 }

 draw(g){
  const {time,reduced}=this.visuals;
  for(let i=0;i<this.count;i++){
   const e=this.pool[i];
   if(e.age<0)continue;
   const sprite=this.media.get(e.id);
   if(e.link)link(g,e,sprite,time,reduced||!e.travel);
   if(e.age<e.travel)continue;
   const u=(e.age-e.travel)/(e.life-e.travel),r=e.radius;
   g.save();
   g.translate(e.x,e.y);
   g.shadowBlur=0;
   this.visuals.glow(g,e.id,0,0,2.9*r,2.9*r,.82*(1-u)**2);
   if(reduced){
    g.globalAlpha=.54;
    for(let k=0;k<8;k++)drawFrame(g,sprite.pieces,k,-r*.45,-r*.45,r*.9);
   }else{
    // Keep vertical acceleration aligned with the world.
    if(e.id!=='ember'&&e.id!=='frost'&&e.id!=='remielle')g.rotate(e.seed*.78);
    scatter(g,e,sprite.pieces,u);
   }
   g.restore();
  }
 }

 // Eventide follows the simulation's well lifetime. Infall accelerates as
 // material approaches the throat, then the very same center erupts.
 well(g,fx){
  const {reduced}=this.visuals;
  if(!this.media?.has('nova')||reduced)return;
  const t=fx.max-fx.life,r=fx.radius;
  const collapse=clamp(1-fx.life/.3),open=ease(clamp(t*6))*(1-collapse**2);
  g.save();
  g.translate(fx.x,fx.y);
  g.rotate(-.32);
  g.scale(open,open*.61);
  for(let i=0;i<22;i++){
   const u=(t*(.86+i%4*.1)+i*.618)%1;
   const a=i*2.4+t*1.5+u*u*4.5,rad=r*(1-.88*u);
   g.globalAlpha=Math.sin(u*Math.PI);
   g.lineWidth=1+i%3*.55;
   g.strokeStyle=i%3?'#fff0a6':'#c99448';
   g.beginPath();g.arc(0,0,rad,a-.08-u*u*.63,a);g.stroke();
   g.fillStyle=i%2?'#fff8c4':'#08070c';
   g.fillRect(rad*Math.cos(a)-2,rad*Math.sin(a)-2,4,4);
  }
  g.restore();
 }

 // The selector and arena share the same satellite, inclination and wake.
 // Keep the art upright while its center follows the projected ellipse.
 eventideOrbit(g,drawIcon,cx,cy,radius,size,time,reduced){
  const phase=reduced?-.82:time*1.12;
  const tilt=-.28,minor=radius*.76;
  const x=radius*Math.cos(phase),y=minor*Math.sin(phase);
  g.save();
  g.translate(cx,cy);
  g.rotate(tilt);
  g.shadowBlur=0;
  if(!reduced){
   for(let i=0;i<9;i++){
    const a=phase-i*.105;
    g.globalAlpha=.7*(1-i/9);
    g.lineWidth=1.5-i*.11;
    g.strokeStyle=i<3?'#fffbea':'#edc16a';
    g.beginPath();
    g.ellipse(0,0,radius,minor,0,a-.11,a);
    g.stroke();
   }
  }
  g.translate(x,y);
  g.rotate(-tilt);
  g.globalAlpha=1;
  this.visuals.glow(g,'nova',0,0,size*1.7,size*1.4,.52);
  // Gold rim around an opaque shadow remains legible over bright planets.
  g.fillStyle='#04040a';
  g.beginPath();
  g.arc(0,0,size*.183,0,tau);
  g.fill();
  g.imageSmoothingEnabled=true;
  if(!drawIcon(g,'eventide-array',0,0,size)){
   g.strokeStyle='#fff0a6';
   g.lineWidth=1.5;
   g.stroke();
   g.beginPath();
   g.ellipse(0,0,size*.44,size*.1,-.32,0,tau);
   g.stroke();
  }
  g.restore();
 }

 orbit(g,p,id,drawIcon){
  if(id==='nova'&&p?.voidWeaponPassive==='eventide-array'){
   // The larger evolved core needs clearance at the back of the orbit.
   const radius=46+Math.min(4,p.evoTier||0)*2;
   this.eventideOrbit(g,drawIcon,p.x,p.y,radius,24,this.visuals.time,this.visuals.reduced);
   return;
  }
  if(!this.enabled(p,id))return;
  const {time,reduced}=this.visuals;
  const a=reduced ? .55 : time*1.55,weapon=weapons.get(id);
  const x=p.x+Math.cos(a)*35,y=p.y+Math.sin(a)*19;
  this.visuals.glow(g,id,x,y,32,32,.62);
  g.save();
  g.imageSmoothingEnabled=false;
  if(!drawIcon(g,weapon.id,x,y,17)){
   g.translate(x,y);
   shot(g,this.media.get(id),time,20,reduced);
  }
  g.restore();
 }
}
