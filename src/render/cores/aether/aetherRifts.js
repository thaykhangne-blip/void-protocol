import {paintSprite} from '../../spriteCache.js';

const tau=Math.PI*2,side=64,frames=16;
const ivory='#fffde0',light='#fff5a8',gold='#c8b864',ink='#060609';
const clamp=x=>Math.min(1,Math.max(0,x));

// Bake the foreshortened mouths once. Two streams shear in opposite
// directions around a black opening. Shots and Event Horizon share the strip.
export function makeRifts(doc){
 if(!doc)return;
 const sheet=doc.createElement('canvas');
 sheet.width=side*frames;sheet.height=side+28;
 return paintSprite(sheet,g=>{
  const pixels=g.createImageData(sheet.width,side),data=pixels.data;
  for(let y=0;y<side;y++)for(let x=0;x<side;x++){
   const v=y-31.5,u=(x-31.5+v*.15)/.58;
   const d=Math.hypot(u,v),a=Math.atan2(v,u);
   if(d>31)continue;
   const halo=Math.exp(-Math.abs(d-18)*.18);
   for(let i=0;i<frames;i++){
    const phase=tau*i/frames;
    const flare=Math.cos(2*a-phase+1.1);
    const arm=Math.sin(3*a+phase-(d-17)*.55);
    const dust=Math.sin(6*a-2*phase+d*.55);
    const band=d-19-1.25*arm;
    let k=halo*(.38+.17*flare),alpha=d<18?1:halo*.93;
    if(d>12&&d<17&&dust>.48)k+=.21;
    if(d>=15&&d<17.5)k+=.81+.26*flare;
    if(Math.abs(band)<1.6)k+=.48+.29*arm;
    if(Math.abs(d-23+2*arm)<.9&&arm>-.7||Math.abs(d-27)<.7&&dust>.1){
     k+=.64+.25*flare;alpha=1;
    }
    const n=4*(y*sheet.width+i*side+x);
    data[n]=3+262*k;data[n+1]=3+238*k;
    data[n+2]=7+117*k+Math.max(0,k-.93)*161;
    data[n+3]=255*Math.max(alpha,Math.min(1,k*1.6));
   }
  }
  g.putImageData(pixels,0,0);
  // Bake the rim highlights and lance bevels into the same small strip.
  // Position, angle, travel and muzzle width still follow the live shot.
  g.save();
  for(let i=0;i<frames;i++){
   const a=i*tau/frames;
   for(const sign of [-1,1]){
    const y=Math.sin(a)*side*.29*sign;
    spark(g,i*side+32+Math.cos(a)*side*.17*sign-y*.15,32+y,4);
   }
  }
  g.translate(0,side+14);
  flashArt(g);spearArt(g,112);
  g.restore();
 });
}

function spark(g,x,y,r){
 const a=Math.round(x),b=Math.round(y);
 g.fillStyle=gold;g.fillRect(a-r,b,r*2+1,1);g.fillRect(a,b-r,1,r*2+1);
 g.fillStyle=ivory;g.fillRect(a-1,b-1,3,3);
}

// Local +x is the firing direction. Keep the throat fixed while the
// filaments turn and the rim slips behind the emerging spear.
function mouth(g,sheet,r,t){
 if(r<=0)return;
 if(sheet){
  const frame=Math.floor(t*20)%frames;
  g.drawImage(sheet,frame*side,0,side,side,-r,-r,2*r,2*r);
 }else{
  g.beginPath();g.ellipse(0,0,r*.31,r*.56,.15,0,tau);
  g.fillStyle=ink;g.fill();g.lineWidth=2;g.strokeStyle=light;g.stroke();
 }
}

function facet(g,color,x,y,tip,w){
 g.fillStyle=color;g.beginPath();
 g.moveTo(x,y);g.lineTo(x+8,y-w);g.lineTo(tip,y);
 g.lineTo(x+8,y+w);g.closePath();g.fill();
}

function flashArt(g){
  facet(g,'#fff7a85c',0,0,105,12);
  facet(g,light,0,0,82,6);
  facet(g,ivory,0,0,68,4);
}

function spearArt(g,x){
  facet(g,light,x,0,x+96,9);
  facet(g,ink,x+1,0,x+87,7.5);
  facet(g,'#b1a05a',x+7,-2,x+59,3);
  facet(g,ivory,x+14,0,x+80,1.6);
  facet(g,ivory,x+4,0,x+18,4);
}

export function drawPortalBeam(g,sheet,fx,reduced,tier=0){
 const dx=fx.x2-fx.x1,dy=fx.y2-fx.y1,len=Math.hypot(dx,dy);
 // The beam extinguishes before the next shot. Its portal briefly
 // lingers so the second shot can open across from the first.
 const age=Math.max(0,fx.max-fx.life);
 if(reduced&&age>.22)return;
 const t=reduced?0:age;
 const gate=reduced?1:(.74+.26*clamp(t*30))*(1-clamp((t-.2)/.32)**2);
 const power=reduced?.84:clamp(1.43-t*6);
 g.save();
 g.translate(fx.x1,fx.y1);g.rotate(Math.atan2(dy,dx));
 g.shadowBlur=0;g.imageSmoothingEnabled=false;
 g.globalAlpha*=reduced?1:clamp(fx.life*5);
 const r=gate*(fx.extra?30:36);
 mouth(g,sheet,r,t*2.25);
 if(!reduced){
  g.save();
  const opacity=g.globalAlpha;
  for(let i=0;i<9;i++){
   const f=(t*2+i*.618)%1,a=i*2.4+t*3.6+f*f;
   const d=r*(1.28-f*.69);
   g.globalAlpha=opacity*Math.sin(Math.PI*f);
   g.fillStyle=i%2?light:gold;
   g.fillRect(Math.round(Math.cos(a)*d*.75),Math.round(Math.sin(a)*d),1+i%2,2);
  }
  g.restore();
 }
 if(power>0){
  // The hit is instantaneous. The leading light spans the entire ray
  // from frame one, with a moving, black-faceted lance inside the flash.
  g.globalAlpha*=power;
  const w=1+power*2.5;
  g.fillStyle='#f3d96629';g.fillRect(0,-w-3,len,2*w+6);
  g.fillStyle=ink;g.fillRect(0,-w,len,w*2);
  g.fillStyle=gold;g.fillRect(0,-w,len,1);g.fillRect(0,w-1,len,1);
  g.fillStyle=ivory;g.fillRect(0,-1.25*power,len,2.5*power);
  if(tier){
   // The violet rims split into golden rails. The gates breathe in
   // sequence along the lance while its origin and endpoint stay fixed.
   g.save();
   g.globalAlpha*=.72+.065*tier;
   for(let side=-1;side<=1;side+=2){
    g.fillStyle='#cfabff';g.fillRect(0,side*(w+1)-1,len,2);
    if(tier>=3){
     g.fillStyle=light;g.fillRect(0,side*(w+6)-1,len,2);
    }
   }
   if(tier>=2){
    const count=tier===4?5:3;
    for(let i=1;i<=count;i++){
     const x=len*i/(count+1),h=w+3*tier+(reduced?0:2*Math.sin(t*25-i));
     g.beginPath();g.ellipse(x,0,h*.43,h,-.26,0,tau);
     g.strokeStyle=tier===4?ivory:light;g.lineWidth=2.5;g.stroke();
     if(tier===4){
      spark(g,x+h*.26,h*.96,4);spark(g,x-h*.26,-h*.96,4);
     }
    }
   }
   g.restore();
  }
  const x=clamp((t-.024)*5.6)**1.75*(len-96);
  if(sheet){
   g.drawImage(sheet,0,64,112,28,0,-14*power,112,28*power);
   g.drawImage(sheet,112,64,100,28,x,-14,100,28);
  }else{
   g.save();g.scale(1,power);flashArt(g);g.restore();
   spearArt(g,x);
  }
  if(!reduced){
   for(let i=0;i<12;i++){
    const k=(i*.618+t*5.1)%1;
    g.globalAlpha=power*(1-k);
    g.fillStyle=i%3?light:ivory;
    g.fillRect(Math.round(k*k*len),Math.round((i%2?1:-1)*(7+i%6)*(1-k)),3+i%5*3,1+i%2);
   }
  }
  g.globalAlpha=power;
  spark(g,1,0,11);spark(g,x+11,0,7);
 }
 g.restore();
}

// A parabolic stream, sampled from the same curve for both its dim
// channel and the bright knots that accelerate towards the shadow.
function feed(g,span,bend,t){
 g.save();
 g.beginPath();
 g.moveTo(0,0);
 g.quadraticCurveTo(span*.5,2*bend,span,0);
 g.strokeStyle=ink;g.lineWidth=3;g.globalAlpha=.58;g.stroke();
 g.strokeStyle=light;g.lineWidth=1;g.globalAlpha=.26;g.stroke();
 for(let j=0;j<3;j++){
  const u=(t+j/3)%1,head=u*(.38+.62*u);
  g.fillStyle=j===0?ivory:light;
  for(let k=0;k<6;k++){
   const f=Math.max(0,head-k*(.009+.015*u));
   g.globalAlpha=Math.sin(u*Math.PI)*(1-k*.16);
   g.fillRect(Math.round(span*f),Math.round(4*bend*f*(1-f)),k<2?4:3,k<2?3:2);
  }
 }
 g.restore();
}

// These four gates belong only to Event Horizon's stasis phase.
export function drawStasisGates(g,sheet,r,t,reduced){
 const radius=r-16;
 if(radius<38)return;
 for(let i=0;i<4;i++){
  g.save();
  g.rotate((i+.5)*tau/4);
  g.beginPath();g.arc(0,0,radius,-.38,.38);
  g.strokeStyle=ink;g.lineWidth=5;g.stroke();
  g.strokeStyle=gold;g.lineWidth=1.5;g.stroke();
  for(let j=-1;j<=1;j+=2){
   spark(g,Math.cos(.38)*radius,Math.sin(.38)*radius*j,3);
  }
  g.translate(radius,0);g.rotate(Math.PI);
  if(!reduced){
   const span=radius-21;
   feed(g,span,span*.08,t*.7+i*.41);
  }
  g.rotate(.18);
  mouth(g,sheet,20,t*.75+i*.19);
  g.restore();
 }
}

// The ejected well threads two closing portals along its actual wake.
export function drawWakeGates(g,sheet,t){
 for(let i=0;i<2;i++){
  const u=(t*1.2+i*.5)%1;
  g.save();
  g.translate(-40-u*106,0);
  g.globalAlpha=.68*Math.sin(u*Math.PI);
  mouth(g,sheet,38-u*16,t+i*.3);
  g.restore();
 }
}

// Throw sharp fragments back out along the disk at the shock front.
export function fracture(g,reach,shock,ultimate){
 const count=ultimate?18:10;
 if(reach<15)return;
 g.save();
 for(let i=0;i<count;i++){
  g.rotate(tau/count);
  const x=reach*(i%2?.69:.98);
  const start=x*(.42+.48*shock);
  g.globalAlpha=(1-shock)*(i%2?.59:.86);
  facet(g,light,start,0,x,3);
  facet(g,ink,start+1,0,x-2,1.8);
  spark(g,x,0,i%2?2:4);
 }
 g.restore();
}
