// All attack art is in projectile-local pixels. The bright head sits on the
// collision circle. Lower-contrast feathers, sparks and wakes trail behind it.
import {box,poly,white} from './hullPixels.js';
import {paintSprite,spriteLost} from '../spriteCache.js';

const tau=Math.PI*2,ink='#100c21',size=48,origin=34,frames=5;
const themes={
 //               shadow      body       light      highlight   glow
 serpent:['#063f44','#139e76','#59ffaf','#e0ff9f','nature'],
 seraph: ['#8b1832','#ff511d','#ffb92c','#fffcba','ember'],
 wyrm:   ['#731331','#ff3023','#ff8027','#fff38d','ember'],
 crab:   ['#162557','#1384ac','#4ff3ff','#edffff','frost'],
 monarch:['#263488','#4267df','#78cbff','#e4ffff','frost'],
 oracle: ['#3e125f','#9a28c8','#ff60bb','#ffe2ee','corvus'],
 gilded: ['#51301e','#b0792a','#ffe178','#fffee1','nova'],
 sun:    ['#522821','#c88821','#ffe467','#ffffc6','nova'],
 curse:  ['#392058','#a043f9','#e791ff','#fff3ff','corvus'],
 well:   ['#571345','#b92586','#ff77bd','#ffe1f8','remielle'],
 nova:   ['#83232a','#f85b26','#ffbf47','#fff9c5','ember'],
 fork:   ['#20225f','#2676d4','#69f0ff','#dbfeff','frost'],
 fan:    ['#5c1458','#c43585','#ff86d9','#ffedf6','remielle'],
 shooter:['#5f1933','#d73c3d','#ff9865','#fff6b4','ember'],
 artillery:['#592245','#e13b5d','#ffb361','#fff4c1','ember']
};

function cut(g,kind,p,tint,frame,r){
 const [dark,base,light,hot]=p;
 const reach=[0,2,3,1,0][frame];
 // Mirror in the flight axis. The icon silhouette stays stable as internal
 // facets and the split tail animate, even in overlapping volleys.
 g.save();
 for(let side=0;side<2;side++){
  if(side)g.scale(1,-1);
  // Fade the separated filaments into the background. The last frame has
  // a shorter wake for reduced motion and frozen stills.
  if(frame<4&&kind!=='shooter'){
   const end=kind==='artillery'?18:kind==='fan'?17:25+reach;
   const split=kind==='serpent'||kind==='fork'||kind==='seraph';
   const y=split?3:0;
   poly(g,base+'55',-4,0,-10,4,-end,y,-11,1);
   box(g,light+'90',-end+frame,y,4);
   box(g,light+'68',-14-frame,2,4);
  }
  switch(kind){
   case 'serpent': // Paired fangs, hollow channel of venom
    poly(g,ink,5,0,0,5,-8,4,-4,2,-11,0);
    poly(g,dark,-3,0,-16-reach,4,-6,4,2,2);
    poly(g,base,-10-reach,3,-5,1,0,4,-5,3);
    poly(g,light,4,0,-1,4,-7,4,-2,1);
    poly(g,hot,4,0,-3,3,-1,0);
    box(g,light,-13-reach,3,3,1);
    break;
   case 'seraph': // Overlapping, gold-edged pinions
    poly(g,ink,6,0,-1,6,-10,6,-6,3,-13,0);
    poly(g,base,4,0,-2,5,-10,6,-4,2,-16-reach,0);
    poly(g,light,5,0,0,4,-9,5,-4,3,-7,1);
    poly(g,hot,5,0,-4,3,-1,1,-10,0);
    box(g,light,-12-reach,2,3);
    break;
   case 'wyrm': // A furnace coal with a broken flame tail
   case 'nova':
    poly(g,ink,5,0,2,5,-4,5,-9,2,-6,0);
    poly(g,dark,0,0,-4,4,-14,4,-9,2,-18,0);
    poly(g,base,4,0,2,4,-4,4,-12-reach,3,-7,1,-15-reach,0);
    poly(g,light,4,0,1,4,-3,3,-8-reach,1,-2,0);
    poly(g,hot,3,0,1,2,-2,2,-5,0);
    box(g,light,-14+frame,4,2);
    break;
   case 'crab': // Interlocking halves of a pressure shell
    poly(g,ink,7,0,6,4,3,7,-4,7,-8,3,-6,0);
    poly(g,base,6,0,5,3,2,6,-4,6,-7,3,-11,1);
    poly(g,dark,5,0,3,4,-3,5,-5,0);
    poly(g,light,6,0,5,4,1,6,-2,5,3,3);
    box(g,light,-4,0,7,2);box(g,hot,-1,0,2,4);
    box(g,hot,-3,0,6);box(g,base,-13-reach,2,5,1);
    break;
   case 'monarch': // Rime lance with two splinters shedding from the bevel
    poly(g,ink,6,0,-2,6,-11,4,-7,2,-15,0);
    poly(g,base,5,0,-2,5,-9,4,-4,2,-14,0);
    poly(g,light,5,0,-2,5,-5,3,-1,1,-10,0);
    poly(g,hot,5,0,-2,2,-12,0);
    box(g,light,-12-reach,3,3);
    break;
   case 'oracle':
   case 'curse': { // Petal-shaped eyelid with an animated pupil
    const lid=4+(frame===2?0:1);
    poly(g,ink,r+1,0,0,r+2,-6,4,-10,0);
    poly(g,base,r,0,0,r+1,-6,3,-14-reach,0);
    poly(g,light,r,0,0,lid,-7,0);
    poly(g,hot,r-1,0,0,lid-1,-5,0);
    poly(g,ink,2,0,0,lid,-3,0);
    box(g,light,-1,0,1,2);box(g,light,-11-reach,2,2);
    break;
   }
   case 'sun':
   case 'well':
    poly(g,ink,r+1,0,3,r+1,-3,r+1,-8,0);
    poly(g,kind==='well'?tint:base,r,0,2,r,-3,r,-13-reach,0);
    poly(g,tint,r,0,2,r,-2,r,-6,0);
    poly(g,hot,r,0,1,r-1,-4,2);
    poly(g,ink,r-2,0,1,r-2,-2,r-2,-4,0);
    box(g,tint,-10-reach,1,4);box(g,hot,-1,0,2);
    break;
   case 'fork':
    poly(g,ink,5,0,0,5,-11,5,-6,0);
    poly(g,tint,4,0,0,4,-13-reach,4,-3,0);
    poly(g,hot,4,0,0,4,-9,3,-2,1);
    poly(g,hot,4,0,-1,3,-5,1);
    break;
   case 'artillery':
    poly(g,ink,6,0,2,6,-5,5,-8,0);
    poly(g,base,5,0,2,5,-4,4,-13-reach,0);
    poly(g,tint,5,0,2,5,-4,4,-6,1);
    poly(g,dark,3,0,0,4,-3,2,-7,0);
    box(g,hot,-2,0,4,2);box(g,tint,-11-reach,2,4);
    break;
   default: // Fan and patrol darts
    poly(g,ink,r+1,0,0,r+1,-6,r,-4,0);
    poly(g,tint,r,0,0,r,-12-reach,0);
    poly(g,tint,r,0,0,r,-6,r-1,-3,0);
    poly(g,hot,r-1,0,0,r-1,-4,0);
    box(g,tint,-9-reach,1,2);
  }
 }
 g.restore();
 if(kind==='oracle'||kind==='curse')box(g,white,1,-2);
 else if(kind!=='well'&&kind!=='sun')box(g,white,0,-1,2,2);
}

function flightStrip(cache,kind,p,tint,r){
 const key=kind+p[1]+tint+r;
 let image=cache.get(key);
 if(image)return image;
 image=document.createElement('canvas');
 image.width=size*frames;image.height=20;
 paintSprite(image,g=>{
  for(let i=0;i<frames;i++){
   g.save();g.translate(i*size+origin,10);cut(g,kind,p,tint,i,r);g.restore();
  }
 });
 cache.set(key,image);
 return image;
}

function projectileKind(b){
 return b.titan||b.attack||(b.homing?'curse':b.sourceId==='singularity'?'well':b.r>=5?'artillery':'shooter');
}

// Release is attached to the first round at each socket. Reconstructing
// the brief flash from distance traveled also follows a scrolling camera.
function discharge(g,b,p,age){
 const u=age/.21,span=b.titan?16:b.attack==='shooter'?6:10;
 g.save();
 g.globalAlpha*=.87*(1-u);
 g.translate(-Math.hypot(b.vx,b.vy)*age,0);
 for(let i=0;i<6;i++){
  g.rotate(tau/6);
  const x=Math.round(span*(.23+u)),w=1+Math.round(span*.55*(1-u));
  box(g,p[2],x,-1,w,2);
  box(g,p[3],x,-1,Math.ceil(w*.55),1);
 }
 g.restore();
}

export function drawHostileShot(g,b,v){
 const kind=projectileKind(b),p=b.pale?themes.gilded:themes[kind]||themes.shooter;
 const frame=v.reduced?4:Math.floor((v.time||0)*16)%4;
 const tint=b.pale?p[2]:b.color||p[2];
 const image=v.shotArt&&flightStrip(v.shotArt,kind,p,tint,b.r);
 if(b.titan||b.r>=5){
  const halo=4*b.r+8;
  v.glow(g,p[4],b.x,b.y,halo,halo,b.titan ? .64 : .43);
 }
 g.save();
 g.translate(Math.round(b.x),Math.round(b.y));g.rotate(Math.atan2(b.vy,b.vx));
 const age=b.launchLife-b.life;
 if(!v.reduced&&age>=0&&age<.21)discharge(g,b,p,age);
 if(image&&!spriteLost(image)){
  g.imageSmoothingEnabled=false;
  g.drawImage(image,frame*size,0,size,20,-origin,-10,size,20);
 }else cut(g,kind,p,tint,frame,b.r);
 g.restore();
}

// Short shards move away from the point of contact. No new projectile,
// hit check, camera shake or random number is involved.
export function drawHostileImpact(g,fx,v){
 if(v.reduced)return;
 const u=1-fx.life/fx.max,p=fx.pale?themes.gilded:themes[fx.attack]||themes.shooter;
 const span=fx.radius*(1-(1-u)**3);
 g.save();g.translate(Math.round(fx.x),Math.round(fx.y));
 g.globalAlpha*=1-u;
 for(let i=0;i<8;i++){
  g.rotate(tau/8);
  const x=span*(i%2?.72:1);
  box(g,p[2],x,-1,Math.ceil(6*(1-u)),2);
  box(g,p[3],x,0,2);
 }
 g.restore();
}

// The lit sockets are the exact origins stored in the current salvo. Several
// lanes can share a socket (fang fans, clustered petals and the Wyrm's breath).
function gather(g,kind,p,power,time){
 const radius=4+Math.round(power*5);
 const n=kind==='oracle'?5:kind==='crab'?4:kind==='seraph'?3:6;
 for(let i=0;i<n;i++){
  g.rotate(tau/n);
  const t=(time*1.9+i*.37)%1;
  const x=radius+Math.round((1-t)*12);
  box(g,p[1],x,-1,3,2);box(g,p[3],x,-1);
  if(kind==='crab'){
   box(g,p[1],radius,-5,3,10);box(g,p[2],radius,-4,1,8);
  }else if(kind==='oracle'||kind==='seraph'){
   poly(g,p[1],2,0,radius,-4,radius+6,0,radius,4);
   poly(g,p[2],2,0,radius,-2,radius+4,0,radius,1);
  }else if(kind==='wyrm'){
   poly(g,p[1],1,0,radius,-3,radius+5,1,radius,4);
   poly(g,p[2],0,0,radius,-1,radius+3,1);
  }
 }
}

export function drawSalvoCharge(g,boss,v){
 const salvo=boss.salvo;
 if(!salvo)return;
 const {mounts,angles,left,warning=.72,fired}=salvo;
 const power=fired?1:Math.max(0,Math.min(1,1-left/warning));
 const kind=boss.pattern||'well';
 const p=boss.pale?themes.gilded:themes[kind]||themes.fan;
 const time=v.reduced?0:v.time||0;
 for(let i=0;i<angles.length;i++){
  const m=mounts?.[i],prev=mounts?.[i-1];
  if(prev&&m.x===prev.x&&m.y===prev.y)continue;
  const a=angles[i],x=boss.x+(m?m.x:Math.cos(a)*boss.r),y=boss.y+(m?m.y:Math.sin(a)*boss.r);
  const span=(m?28:10)+power*(m?34:13);
  v.glow(g,p[4],x,y,span,span,(m ? .9 : .42)*power);
  g.save();g.translate(Math.round(x),Math.round(y));
  g.rotate(a);
  if(m){
   // Recess the charge inside the armor. The closing arcs are centered on
   // the real socket and do not cover the dashed lane beyond it.
   const wide=kind==='oracle'||kind==='wyrm'||kind==='crab';
   const r=(wide?21:14)-power*(wide?8:5);
   g.save();
   g.rotate(time*(kind==='oracle'?-2:1.6));
   g.fillStyle=ink+'c9';
   g.beginPath();g.arc(0,0,r*.73,0,tau);g.fill();
   for(let j=0;j<3;j++){
    g.rotate(tau/3);
    g.beginPath();g.arc(0,0,r,0,1.35);
    g.lineWidth=3;g.strokeStyle=ink;g.stroke();
    g.lineWidth=1.5;g.strokeStyle=p[2];g.stroke();
    box(g,p[3],r-1,-1,3,2);
   }
   g.restore();
   if(kind==='monarch'){
    const h=Math.round(5+13*power);
    poly(g,p[1],4,0,-4,-5,-h,0,-4,5);
    poly(g,p[2],4,0,-4,-5,-h,0);
    box(g,p[3],-h,0,h);
   }else if(kind==='serpent'){
    for(const sign of [-1,1]){
     const y=sign*Math.round(2+6*(1-power));
     poly(g,p[1],6,0,-6,y*2,-11,y,-3,y);
     box(g,p[3],-8,y,5);
    }
   }else{
    g.rotate(time*(kind==='oracle'?-2:1.4));
    gather(g,kind,p,power,time);
   }
  }else{
   const dist=Math.round(9*(1-power));
   box(g,p[1],-dist-4,-2,4,4);
   box(g,boss.color||p[2],-dist-3,-1,3,2);
  }
  const r=Math.round((m?3:1)+power*(m?4:2));
  box(g,p[2],-r,-1,2*r,2);box(g,p[2],-1,-r,2,r*2);
  box(g,p[3],-1,-1,2,2);
  g.restore();
 }
}

// The sweep follows the direction of actual contact and ends within the
// contact grace period. No lingering danger outside the hull is implied.
function drawClash(g,e){
 const u=1-e.contactSwing/.24,r=e.r+1,tint=e.color||'#ff9458';
 g.save();g.translate(Math.round(e.x),Math.round(e.y));g.rotate(e.contactAngle);
 g.globalAlpha*=1-u*u;
 for(const side of [-1,1]){
  const y=side*r;
  if(e.role==='tank'||e.role==='rammer'){
   const x=r+Math.round(7*u);
   poly(g,tint,x+5,0,x-3,y,x-7,y,x,0);
   box(g,white,x,side*3,2,2);
  }else{
   const reach=r*(1.15+.55*Math.sin(u*Math.PI));
   poly(g,tint,r*.4,y,reach,y*.6,reach+4,-y*.2,reach-2,y*.3);
   poly(g,white,r*.7,y*.8,reach,y*.55,reach+4,-y*.2);
  }
 }
 g.restore();
}

// Specialist cues follow their existing latch, pounce and phase clocks.
function specialistCue(g,e,time){
 g.save();g.translate(Math.round(e.x),Math.round(e.y));
 if(e.attached){
  for(let i=0;i<4;i++){
   g.rotate(tau/4);
   const x=7+Math.floor(10*((time*2+i*.25)%1));
   box(g,'#ff3058',x,-1,4,2);box(g,'#ffdbab',x+2,0,2);
  }
 }else if(e.pounce>0){
  for(const sign of [-1,1]){
   const y=sign*(e.r+1),x=4+Math.round(e.pounce*16);
   poly(g,'#ff3669',y,-x,y+sign*4,2,y,8);
   box(g,white,y,-2,1,5);
  }
 }else if(e.phaseCooldown>3.1){
  for(let i=0;i<5;i++){
   const dx=Math.round(Math.sin(time*28+i*3)*12);
   box(g,i%2?'#72faff':'#dc90ff',dx-5,6*i-12,8,1);
  }
 }else if(e.husk||e.stolen){
  for(let i=0;i<4;i++){
   g.rotate(tau/4);
   const x=e.husk?10+e.incubation*8:13+Math.sin(time*6+i)*3;
   box(g,e.husk?'#c8ff6e':'#ff8cc4',x,-1,3,2);
   box(g,white,x,0);
  }
 }
 g.restore();
}

export function drawPatrolAttack(g,e,v){
 if(e.delusion>0||e.frozen>0||e.stunned>0)return;
 if(!v.reduced){
  if(e.contactSwing>0)drawClash(g,e);
  if(e.attached||e.pounce>0||e.phaseCooldown>3.1||e.husk||e.stolen)specialistCue(g,e,v.time);
 }
 const rush=e.chargeTime>0,windup=e.chargeWindup>0,aim=e.telegraph>0;
 const shooter=e.role==='shooter'&&e.cd>0&&e.cd<.34;
 const ward=e.role==='warden'&&e.shieldPulse>2.34;
 if(!rush&&!windup&&!aim&&!ward&&!shooter)return;
 const power=windup?1-e.chargeWindup/.58:aim?1-e.telegraph/.9:shooter?1-e.cd/.34:1;
 g.save();g.translate(Math.round(e.x),Math.round(e.y));
 if(ward){
  const u=Math.max(0,(2.8-e.shieldPulse)/.46);
  if(!v.reduced){
   g.globalAlpha*=.74*(1-u);
   g.strokeStyle='#cbabff';g.lineWidth=2;
   for(let i=0;i<6;i++){
    g.rotate(tau/6);g.beginPath();g.arc(0,0,Math.max(1,e.r+(112-e.r)*u),0,.78);g.stroke();
   }
  }
 }else if(windup||rush){
  g.rotate(Math.atan2(e.chargeVy,e.chargeVx));
  for(const sign of [-1,1]){
   const y=sign*e.r;
   if(rush){
    if(v.reduced)continue;
    const reach=26+Math.round(5*Math.sin(v.time*32));
    poly(g,'#ff486785',6,y,-reach,y*.65,-7,y*.38);
    box(g,'#ffb171',-18,y,18);
    box(g,white,-8,y,8);
   }else{
    const x=e.r+2+Math.round(power*9);
    poly(g,'#ff3657',x+4,0,x-4,y,x,y,x+7,0);
    box(g,white,x+2,sign*2,3);
   }
  }
 }else{
  const tint=e.color||'#ffaf60';
  const r=2+Math.round(power*4);
  g.rotate(e.aimAngle||0);
  box(g,tint,-r,-1,r*2,2);box(g,tint,-1,-r,2,r*2);
  box(g,white,-1,-1,2,2);
  if(aim){
   for(const sign of [-1,1]){
    const x=e.r+Math.round((1-power)*6);
    poly(g,tint,x+6,0,x,sign*5,x+3,sign*5,x+8,0);
   }
  }
 }
 g.restore();
}
