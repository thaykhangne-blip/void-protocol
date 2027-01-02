import {finishDash} from './evolutionMarks.js?v=1';
import {lumineColor,spectrumColor} from '../../data/elementColors.js?v=2';
// Lightweight geometry shared by casts, projectiles and weapon reactions.
// All coordinates are local to the live impact, beam or pilot.
import {drawCorvusRift,scaleShard} from '../cores/corvusArt.js?v=11';

const {cos,sin,PI}=Math;
const turn=2*PI;
const ivory='#fffdeb';
export const spectrum=['#ff8a48','#ffe655','#7fffa2','#84f5ff'];
const tints={
 corvus:'#c794ff',
 ember:'#ff892e',frost:'#92edff',flash:'#ffe258',flashBlue:'#86dcff',nature:'#6cff97',
 elemental:spectrumColor,vengeance:'#ff2955',remielle:lumineColor,nova:'#ffe996'
};

export function shine(g,x,y,r,tint){
 if(r<.45)return;
 x=Math.round(x);y=Math.round(y);
 const w=Math.ceil(r);
 g.fillStyle=tint;
 g.fillRect(x-w,y,2*w+1,1);
 g.fillRect(x,y-w-1,1,2*w+3);
 g.fillStyle=ivory;
 g.fillRect(x-1,y-1,3,3);
}

// Stroke a diffused edge, then a crisp hairline along the same path.
export function filament(g,color,width=1,light=ivory){
 g.lineWidth=width*4;
 g.strokeStyle=color+'38';
 g.stroke();
 g.lineWidth=width;
 g.strokeStyle=light;
 g.stroke();
}

export function crystal(g,x,y,angle,len,w,color='#68ccff'){
 const c=cos(angle),s=sin(angle);
 const ax=x-c*len*.43,ay=y-s*len*.43,bx=x+c*len*.57,by=y+s*len*.57;
 g.beginPath();g.moveTo(ax,ay);g.lineTo(x-s*w,y+c*w);g.lineTo(bx,by);
 g.fillStyle=color;g.fill();
 g.beginPath();g.moveTo(ax,ay);g.lineTo(x+s*w,y-c*w);g.lineTo(bx,by);
 g.fillStyle='#e9ffff';g.fill();
}

// Tapered leaf or feather with an offset central vein.
export function plume(g,x,y,angle,len,width,tint){
 const c=cos(angle),s=sin(angle),tx=x+c*len,ty=y+s*len;
 const mx=x+.47*len*c,my=y+.47*len*s;
 g.beginPath();g.moveTo(x,y);
 g.quadraticCurveTo(mx+s*width*.78,my-c*width*.78,tx,ty);
 g.quadraticCurveTo(mx-s*width*1.54,my+c*width*1.54,x,y);
 g.fillStyle=tint;g.fill();
 g.beginPath();g.moveTo(x,y);
 g.quadraticCurveTo(mx-s*width*.4,my+c*width*.4,tx,ty);
 g.strokeStyle=ivory;g.lineWidth=.8;g.stroke();
}

// Refract the wake on either side of the head. The far end is dimmer
// and moves farther from the trajectory than the newly emitted pixels.
export function drawWake(g,id,t,length,power=1){
 const color=tints[id];
 if(!color||length<1)return;
 const alpha=g.globalAlpha,light=alpha*power;
 const span=Math.min(1.5,length/45);
 for(let i=0;i<6;i++){
  const side=i%2?1:-1;
  const u=(i*.381966+t*1.8)%1;
  const x=-length*(.28+.84*u),wave=sin(PI*u);
  const y=side*(2+(3+6*u)*wave)*span;
  g.globalAlpha=light*wave;
  switch(id){
   case 'corvus':
    scaleShard(g,x,y,.45*side,10,2.4,i%3===0);break;
   case 'ember':
    g.fillStyle=i%3?'#ff8a38':'#ffefaa';
    g.fillRect(x,y-11*u*u,2+3*wave,1+wave);break;
   case 'frost':
    crystal(g,x,y,.45*side,3+6*wave,1.45);break;
   case 'elemental':
    crystal(g,x,y,side*u*2,6,1.6,spectrum[i%4]);break;
   case 'vengeance':
    g.fillStyle=i%2?color:'#ffacb8';
    g.fillRect(x,y+9*u*u,2+3*wave,2);break;
   case 'remielle':
    if(i%2)shine(g,x,y,2.2*wave,color);
    else plume(g,x,y,PI-.42*side,8*wave,2.3,color);
    break;
   case 'nature':
    plume(g,x,y,PI+side*.64,7*wave,2.7,color);break;
   default:
    g.fillStyle=i%2?color:ivory;
    g.fillRect(x,y,2+wave*4,1.4);
  }
 }
 g.globalAlpha=alpha;
}

// Local x runs between the beam endpoints. Fade the bends to zero at both
// ends so branches remain attached to their hits even on very short links.
export function drawConduit(g,id,x,y,tx,ty,fade,time){
 const length=Math.hypot(tx-x,ty-y);
 if(!tints[id]||length<12)return;
 g.save();g.translate(x,y);g.rotate(Math.atan2(ty-y,tx-x));
 g.shadowBlur=0;
 const alpha=g.globalAlpha*Math.min(1,fade*2);
 const head=1-fade*fade;
 const tint=tints[id];
 if(id==='nature'){
  const count=Math.min(12,Math.ceil(length/27));
  for(let side=-1;side<=1;side+=2){
   g.beginPath();g.moveTo(0,0);
   for(let i=0;i<count;i++){
    const u=(i+.5)/count;
    const h=side*(i%2?1:-1)*(12+5*sin(time*8+i))*sin(u*PI);
    g.quadraticCurveTo(length*u,h,length*(i+1)/count,0);
   }
   g.globalAlpha=alpha*.78;
   filament(g,'#3de178',1.25,side===1?'#6effae':'#d6ff90');
   for(let i=0;i<count;i+=2){
    const u=(i+(side===1?.31:.82))/count;
    if(u>head+.17)break;
    const size=Math.min(1,(head+.17-u)*8)*sin(PI*u);
    plume(g,u*length,side*4,side*(.84+i*.13),15*size,5*size,tint);
   }
  }
 }else if(id==='nova'){
  // Tiny edge-on accretion disks move down the two dark channels.
  for(let i=0;i<4;i++){
   const u=(head+i*.25)%1,r=sin(u*PI)*(5+7*fade);
   if(r<.5)continue;
   g.globalAlpha=alpha*sin(PI*u)*.82;
   g.beginPath();g.ellipse(length*u,0,r*.35,r,-.35,0,turn);
   filament(g,'#efae4d',1,'#ffefb0');
  }
 }else if(id==='flash'||id==='flashBlue'){
  const n=Math.min(18,Math.ceil(length/14));
  g.globalAlpha=alpha*.8;
  g.beginPath();g.moveTo(0,0);
  for(let i=1;i<n;i++){
   const u=i/n,h=sin(PI*u)*sin(i*13.67+time*29)*12;
   const px=u*length;
   g.lineTo(px,h);
   if(i%4===2){
    g.lineTo(px+3,h*2);g.lineTo(px+8,h*1.8);g.lineTo(px+10,h*2.5);
    g.moveTo(px,h);
   }
  }
  g.lineTo(length,0);
  if(id==='flashBlue')filament(g,'#57b7ff',1,'#d6f7ff');
  else filament(g,'#ffbb36',1,'#fff3a4');
 }else if(id==='remielle'){
  for(let i=0;i<7;i++){
   const u=(head+i/7)%1;
   g.globalAlpha=alpha*sin(u*PI);
   shine(g,length*u,9*sin(u*turn+time*8),3.4,tint);
  }
 }
 g.restore();
}

// Only directional wakes rotate with the pilot's heading.
export function drawDash(g,id,trail,v,tier=0){
 const fade=Math.max(0,trail.life/trail.max);
 if(!fade)return;
 g.save();
 g.translate(trail.x,trail.y);
 g.shadowBlur=0;
 if(id==='corvus'||id==='siren'){
  drawCorvusRift(g,fade,v,trail.phase,id);
  if(id==='corvus')finishDash(g,id,tier,fade,v,trail.phase);
  g.restore();
  return;
 }
 const length=v.reduced?35:135-28*fade;
 const tint=tints[id]||trail.color;
 g.rotate(Math.atan2(trail.dy,trail.dx));
 const alpha=g.globalAlpha,opacity=alpha*fade;
 if(v.reduced){
  g.fillStyle=tint;g.globalAlpha=opacity*.46;
  g.fillRect(-length,-1,length,2);
 }else{
  v.glow(g,id,-length*.4,0,length*1.36,29,.56*fade);
  const phase=v.time*12+(trail.phase||0);
  for(let i=0;i<3;i++){
   g.globalAlpha=opacity*(i?.52:.88);
   const offset=(i-1)*9;
   const h=offset+12*sin(phase+i*2);
   g.beginPath();g.moveTo(0,0);
   g.bezierCurveTo(-length*.25,h,-length*.63,offset-h,-length,offset);
   filament(g,tint,1.2,id==='elemental'?spectrum[i]:i===1?ivory:tint);
  }
  g.globalAlpha=opacity;
  drawWake(g,id,v.time,length*.86);
 }
 g.globalAlpha=alpha;
 finishDash(g,id,tier,fade,v,trail.phase);
 g.restore();
}

// A small response to movement, firing and dash. Keep the bright details
// outside the sprite so its face remains readable with several buffs active.
export function drawCoreLight(g,id,r,t,speed,energy){
 const color=tints[id];
 if(!color)return;
 const active=Math.min(1,speed*.68+energy);
 g.save();
 const opacity=g.globalAlpha*(.36+.56*active);
 const count=id==='frost'?6:id==='elemental'?4:3;
 for(let i=0;i<count;i++){
  const phase=i*turn/count;
  const pulse=.5+.5*sin(t*3+phase);
  const a=phase+(id==='frost'?-.32*t-PI/2:t*.86);
  const distance=r*(1.11+.14*pulse+.27*active);
  const x=distance*cos(a),y=distance*sin(a);
  g.globalAlpha=opacity*(.42+.58*pulse);
  switch(id){
   case 'corvus':
    scaleShard(g,x,y,a+.3,6+5*active,2,i===1);
    break;
   case 'ember':
    g.fillStyle=i===1?ivory:color;
    g.fillRect(x,y-5*pulse,1.45,1+2.4*pulse);
    break;
   case 'frost':
    crystal(g,x,y,a,3+3*active,1.3,color);
    break;
   case 'flash':
    g.beginPath();g.moveTo(x,y);
    g.lineTo(x+4*sin(a),y-5*cos(a));g.lineTo(x+3*cos(a),y+3*sin(a));
    g.lineTo(x+8*sin(a),y-8*cos(a));
    g.lineWidth=1;g.strokeStyle=color;g.stroke();
    break;
   case 'nature':
    plume(g,x,y,a-1.28,5+active*3,2.5,color);
    break;
   case 'elemental':
    crystal(g,x,y,phase+t*1.7,5,2,spectrum[i]);
    break;
   case 'vengeance':
    g.beginPath();g.arc(0,0,distance,a-.43,a);
    g.lineWidth=1.35;g.strokeStyle=color;g.stroke();
    g.fillStyle='#ff99b2';g.fillRect(x-1,y-1,2,2);
    break;
   case 'remielle':
    shine(g,x,y,1.5+active*1.7,i%2?color:'#ffe1ab');
    break;
   case 'nova':
    g.beginPath();g.ellipse(0,0,distance,distance*.31,-.136,a-.62,a);
    g.strokeStyle=color;g.lineWidth=1.13;g.stroke();
  }
 }
 g.restore();
}
