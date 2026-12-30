import {eye,star as garnetStar,rose} from '../cores/crimson/crimsonSigil.js?v=1';
import {quill} from '../cores/crimson/crimsonWings.js?v=1';
import {gold,pearl,pink,amber,featherGlow,star} from '../cores/auralis/auralisLight.js?v=3';
import {drawReaction} from './weaponReactions.js?v=10';
import {drawWake,shine} from './elementFx.js?v=2';
import {drawCrimsonBlade} from '../cores/crimson/crimsonFx.js?v=5';
import {voidWeapons} from '../../data/voidWeapons.js?v=2';
import {drawFrame, frameNumber, effectFrames} from '../pixelSprites.js?v=35';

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
 const opacity=g.globalAlpha;
 let px=b.x,py=b.y,previousX=0,previousY=0;
 for(let i=0;i<trail.used;i++){
  const k=(trail.head-i+10)%10*3;
  const age=(time-trail.data[k+2])/.17;
  if(age>=1)break;
  const tx=trail.data[k]-camera.x,ty=trail.data[k+1]-camera.y;
  const f=1-age;
  g.globalAlpha=opacity*.65*f;
  if(id==='remielle'){
   line(g,px,py,tx,ty,pink,3.4*f);
   const dx=px-tx,dy=py-ty;
   const scale=Math.sin(age*Math.PI)*5/Math.max(1,Math.hypot(dx,dy));
   // Two fine strands open away from the recorded curve and rejoin.
   for(const sign of [-1,1]){
    const ox=dy*scale*sign,oy=-dx*scale*sign;
    line(g,px+ox,py+oy,tx+ox,ty+oy,sign===1?amber:pink,f);
   }
   line(g,px,py,tx,ty,pearl,f);
   // Place the stars on alternating sides of the recorded path.
   if(i%3===1){
    const a=Math.atan2(py-ty,px-tx)+(i%2?1:-1)*Math.PI/2;
    const distance=4+age*8;
    star(g,tx+distance*Math.cos(a),ty+distance*Math.sin(a),3.2*f);
   }
  }else if(id==='vengeance'){
   // Split the trail about the recorded flight path, including a turn
   // taken by the homing bonus blade. Keep the two strands connected.
   const dx=px-tx,dy=py-ty;
   const width=7*Math.sin(Math.PI*age)/Math.max(1,Math.hypot(dx,dy));
   line(g,px,py,tx,ty,'#680e29',7*f);
   const ox=width*dy,oy=-width*dx;
   line(g,px+previousX,py+previousY,tx+ox,ty+oy,'#ffeff1',2*f);
   line(g,px-previousX,py-previousY,tx-ox,ty-oy,'#ff163d',2*f);
   previousX=ox;previousY=oy;
   if(i===4)garnetStar(g,tx,ty,4*f);
  }else{
   line(g,px,py,tx,ty,color,5*f);
   line(g,px,py,tx,ty,'#fff',1.4*f);
  }
  if(i%2&&id!=='remielle'){
   const flutter=Math.sin(23*time+i*4)*age*9;
   g.fillStyle=color;
   g.fillRect(tx+flutter,ty+(id==='ember'?-age*18:flutter),2,2);
  }
  px=tx;py=ty;
 }
 g.globalAlpha=opacity;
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
  let size=r*(.84+.49*Math.sin(Math.PI*life))*(1-life**3);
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
    angle+=.74*travel;
    distance=r*(.12+.88*travel)*(.8+seed*.2);
    spin=life*(1.2+seed);
    size*=.65;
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

// Angular speed, inclination and foreshortening in the portrait and arena.
// Direction follows the artwork. Prism and Eventide stay upright.
const orbits={
 ember:     {speed:1.46,tilt:-.24,aspect:.83},
 frost:     {speed:1.02,tilt: .34,aspect:.88},
 flash:     {speed:2.02,tilt:-.56,aspect:.84},
 nature:    {speed: .93,tilt: .24,aspect:.89},
 elemental: {speed:1.26,tilt:-.16,aspect:.87},
 vengeance: {speed:1.77,tilt:-.38,aspect:.85},
 remielle:  {speed:1.08,tilt: .19,aspect:.9},
 nova:      {speed:1.12,tilt:-.28,aspect:.76}
};

// Draw the wake in the same orbital plane as the emblem. All offsets are
// clock-driven, so pausing cannot leave particles attached to the camera.
export function drawSignatureWake(g,id,color,r,minor,phase,time){
 const flicker=Math.floor(time*14);
 for(let i=0;i<9;i++){
  const a=phase-i*.105,f=1-i/9;
  const x=r*Math.cos(a),y=minor*Math.sin(a);
  g.globalAlpha=f*.8;
  if(id==='flash'){
   const zig=(i%2?1:-1)*(2+Math.sin(flicker+i));
   const next=-(i%2?1:-1)*(2+Math.sin(flicker+i+1));
   const tx=(r+next)*Math.cos(a-.105),ty=(minor+next)*Math.sin(a-.105);
   line(g,x+zig*Math.cos(a),y+zig*Math.sin(a),tx,ty,'#ffb422',2.7*f);
   line(g,x+zig*Math.cos(a),y+zig*Math.sin(a),tx,ty,'#fffdeb',1.2*f);
   if(i===3||i===6)line(g,tx,ty,tx+next*2,ty-5,'#fff291',1);
   continue;
  }
  g.lineWidth=(id==='vengeance'?4:id==='ember'?3:1.5)*f;
  g.strokeStyle=id==='nova'?(i<3?'#fffbea':'#c8b864'):color;
  g.beginPath();g.ellipse(0,0,r,minor,0,a-.11,a);g.stroke();
  if(id==='nova'){
   g.lineWidth=1;g.strokeStyle='#dfd281';
   g.beginPath();g.ellipse(0,0,r+4,minor+4,0,a-.18,a-.08);g.stroke();
   if(i%3===0)shine(g,x,y,2.8*f,'#fff9c2');
  }else if(id==='vengeance'){
   g.lineWidth=f;g.strokeStyle='#ffdad9';
   g.beginPath();g.ellipse(0,0,r+3,minor+3,0,a-.11,a);g.stroke();
   if(i===3||i===6){
    g.save();g.translate(x,y);g.rotate(a+Math.PI/2);
    const w=Math.min(10,r*.14),beat=Math.sin(time*4+i);
    quill(g,-w*2,-w*(1.1+.27*beat),w*.4,color);
    quill(g,-w*1.6,-w*.4,w*.23,rose);
    eye(g,0,0,w,.84+.16*beat);
    g.restore();
   }
  }else if(id==='ember'){
   const rise=3+Math.sin(time*5+i)*3;
   g.fillStyle=i%2?'#fff4b8':'#ff6438';
   g.fillRect(x+2*Math.cos(i*4),y-rise,1+f,1+f);
  }else if(id==='nature'&&i%3===1){
   g.fillStyle='#b4ff91';
   g.beginPath();g.ellipse(x,y,4*f,1.6*f,a+(i%2 ? .6 : -.6),0,tau);g.fill();
  }else if(id==='remielle'){
   g.lineWidth=f;
   g.strokeStyle=gold;
   g.beginPath();g.ellipse(0,0,r+4,minor+4,0,a-.11,a);g.stroke();
   if(i%3===1)star(g,x,y+3*Math.sin(time*3+i),3.5*f);
  }else if(id==='frost'&&i%3===0){
   const len=f*3;
   g.fillStyle='#d3fbff';
   g.fillRect(x-len,y,2*len+1,1);
   g.fillRect(x,y-len,1,2*len+1);
  }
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
  // Keep this choice stable if an unrelated effect expires mid-animation.
  e.detailed=this.count<=10;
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
  const size=b.frostEmpowered?46:b.lightFeather?43:37;
  g.save();
  if(b.coasting)g.globalAlpha*=Math.min(1,b.life*3);
  g.shadowBlur=0;
  if(!reduced){
   let trail=this.trails.get(b);
   if(!trail){
    trail={head:0,used:0,last:-1,data:new Float32Array(30)};
    this.trails.set(b,trail);
   }
   ribbon(g,trail,b,camera,time,weapons.get(id).color,id);
  }
  if(!reduced){
   g.save();
   g.translate(b.x,b.y);g.rotate(Math.atan2(b.vy,b.vx));
   drawWake(g,id,time,size*1.17,.84);
   g.restore();
  }
  if(id==='vengeance'){
   drawCrimsonBlade(g,b,p,this.visuals,true);
   g.restore();
   return true;
  }
  g.translate(b.x,b.y);
  g.rotate(Math.atan2(b.vy,b.vx));
  if(id==='remielle')featherGlow(g,this.visuals,size);
  else this.visuals.glow(g,id,-size*.32,0,size*1.7,size,.57);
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
    if(e.detailed)drawReaction(g,e.id,Math.min(r,68),u,e.seed);
    // Keep vertical acceleration aligned with the world.
    if(e.id!=='ember'&&e.id!=='frost'&&e.id!=='remielle')g.rotate(e.seed*.78);
    scatter(g,e,sprite.pieces,u);
   }
   g.restore();
  }
 }

 // Match equipped IDs on the selection screen and active passives during a
 // run. Equipping another core's weapon grants stats without its satellite.
 portrait(canvas,id,equippedId,drawIcon,time,reduced){
  const weapon=weapons.get(id);
  if(!weapon||weapon.id!==equippedId)return;
  const half=canvas.width/2;
  this.satellite(canvas.getContext('2d'),weapon,drawIcon,half,half,half*.75,half*.47,time,reduced);
 }

 orbit(g,p,id,drawIcon,tier=p?.evoTier||0,clearance=0){
  const weapon=weapons.get(id);
  if(!weapon||weapon.passive.effectId!==p?.voidWeaponPassive)return;
  const {time,reduced}=this.visuals;
  const normal=(id==='nova'?46:42)+Math.min(4,tier)*2;
  const radius=clearance?Math.max(normal,(clearance+14)/orbits[id].aspect):normal;
  // Pulse only when the matching weapon connects, never during link flight.
  let pulse=0;
  if(!reduced)for(let i=0;i<this.count;i++){
   const e=this.pool[i],age=e.age-e.travel;
   if(e.id===id&&age>=0&&age<.28)pulse=Math.max(pulse,1-age/.28);
  }
  this.satellite(g,weapon,drawIcon,p.x,p.y,radius,24,time,reduced,pulse);
 }

 satellite(g,weapon,drawIcon,cx,cy,radius,size,time,reduced,pulse=0){
  const id=weapon.signatureCoreId,crystal=id==='elemental';
  const {speed,tilt,aspect}=orbits[id];
  const phase=reduced?-.82-tilt:time*speed;
  const minor=radius*aspect;
  g.save();
  g.shadowBlur=0;
  g.translate(cx,cy);
  g.rotate(tilt);
  if(!reduced&&!crystal)drawSignatureWake(g,id,weapon.color,radius,minor,phase,time);
  g.translate(radius*Math.cos(phase),minor*Math.sin(phase));
  const tangent=Math.atan2(minor*Math.cos(phase),-radius*Math.sin(phase));
  g.rotate(crystal||id==='nova'||id==='vengeance'||reduced?-tilt:tangent);
  g.globalAlpha=1;
  // Prism keeps its upright cut and transparent silhouette through the orbit.
  if(!crystal)this.visuals.glow(g,id,0,0,size*1.7,size*1.4,.52);
  if(pulse){
   g.save();
   g.globalAlpha=pulse;
   const reach=size*(1.1-pulse*.48);
   this.visuals.glow(g,id,0,0,size*2.4,size*2.4,.72);
   for(let j=0;j<4;j++){
    const a=j*tau/4+1-pulse;
    shine(g,reach*Math.cos(a),reach*Math.sin(a),2.5*pulse,weapon.color);
   }
   g.restore();
  }
  g.imageSmoothingEnabled=!crystal&&id!=='remielle';
  if(!drawIcon(g,weapon.id,0,0,size)){
   // A failed atlas still leaves a distinct, core-colored glyph.
   g.textAlign='center';g.textBaseline='middle';
   g.font='bold '+Math.round(size*.72)+'px sans-serif';
   g.fillStyle=weapon.color;g.fillText(weapon.glyph,0,0);
  }
  g.restore();
 }
}
