import {pinion} from './auralisCore.js';
import {filament,shine,crystal} from './elementFx.js';

const {cos,sin,PI}=Math;
const turn=2*PI;
const pink='#ff7cbd',gold='#ffd452',ivory='#fff6d0';
const clamp=x=>Math.max(0,Math.min(1,x));

// The rose arc is the full setting. Two gold inlays recede from its
// crown as damage consumes the shield, leaving the center clear.
export function drawDaybreakGuard(g,p,v){
 const shield=p.skillShield>0&&p.skillShieldHp>0;
 if(!shield&&!(p.skillActive>0))return;
 const t=v.reduced?0:v.time;
 const pulse=v.reduced?0:clamp(1-(p.phaseFlowTick||0)/.16)**2;
 const r=34+1.4*sin(3*t)+2*pulse;
 g.save();
 if(shield){
  const ratio=clamp(p.skillShieldHp/(p.skillShieldMax||p.skillShieldHp));
  g.beginPath();g.arc(0,0,r,0,turn);
  filament(g,pink,1,'#ff9ecd96');
  g.beginPath();g.arc(0,0,r,PI*(.5-ratio),PI*(.5+ratio));
  filament(g,gold,1.24,ivory);
  for(let side=-1;side<=1;side+=2){
   const a=PI*(.5+side*ratio);
   shine(g,r*cos(a),r*sin(a),2.6,gold);
  }
  crystal(g,0,r,PI/2,10,3,gold);
 }
 // The two trains of feathers belong to Prism Flight. They continue
 // orbiting after the shield is broken and stop when the buff expires.
 if(p.skillActive>0){
  g.globalAlpha*=clamp(p.skillActive*4);
  for(let i=0;i<2;i++){
   const a=t*1.27+i*PI;
   const orbit=r+4;
   g.beginPath();g.arc(0,0,orbit,a-.87,a);
   filament(g,pink,.9,'#ffd790');
   for(let j=0;j<3;j++){
    const k=a-.17*j;
    pinion(g,orbit*cos(k),orbit*sin(k),k-1.38-j*.22,15-j*2+2*pulse,2.8-j*.42,1.3,j===0);
   }
   shine(g,orbit*cos(a),orbit*sin(a),2+1.3*pulse,gold);
  }
 }
 g.restore();
}

// Open a pair of feather fans in a waltzing arc. The gold tips travel
// with the vane roots, then the smaller motes continue outward.
export function drawDaybreakCast(g,s,v,u,scale,stamp){
 const reach=1-(1-u)**3,fade=clamp((1-u)*1.8);
 const span=(29+76*reach)*scale;
 g.save();
 g.globalAlpha*=fade;
 v.glow(g,'remielle',0,0,146*scale,124*scale,.37);
 for(let side=-1;side<=1;side+=2){
  g.save();g.scale(side,1);
  const a=.94-1.81*reach;
  g.beginPath();
  g.moveTo(12,7);
  g.bezierCurveTo(span*.67,span*.43,span*.92,span*.28,span*cos(a),span*sin(a));
  filament(g,pink,1.1,gold);
  for(let i=0;i<8;i++){
   const k=i/8,b=a+k*1.47;
   const d=span*(.87-.39*k);
   const x=d*cos(b),y=d*sin(b);
   const size=(34-15*k)*scale*(1-.44*u);
   pinion(g,x,y,b-.37-.35*k,size,size*.16,size*.1,i%3!==2);
   if(i%2===0){
    const drift=d+size+14*u;
    stamp(g,s,true,drift*cos(b),drift*sin(b),(17-10*u)*scale,b+.81,.52);
   }
  }
  shine(g,span*cos(a),span*sin(a),4*(1-u),gold);
  g.restore();
 }
 stamp(g,s,false,0,0,(36+18*reach)*scale,.23*u,.36);
 g.restore();
}

// Anchor both ends to the actual strike. Draw a hairline at contact and
// follow it with a feather whose shaft sweeps along the beam.
export function drawPrismFlight(g,fx,v){
 const dx=fx.tx-fx.x,dy=fx.ty-fx.y,d=Math.hypot(dx,dy);
 const fade=clamp(fx.life/fx.max);
 if(d<1||!fade)return;
 g.save();g.translate(fx.x,fx.y);g.rotate(Math.atan2(dy,dx));
 g.shadowBlur=0;
 g.globalAlpha*=Math.min(1,fade*2)*(v.reduced?.46:.9);
 g.beginPath();g.moveTo(0,0);g.lineTo(d,0);
 filament(g,pink,1.2,ivory);
 if(!v.reduced){
  const u=1-fade*fade,x=d*u;
  const arc=Math.min(21,d*.11)*sin(PI*u);
  for(let side=-1;side<=1;side+=2){
   g.beginPath();g.moveTo(0,0);
   g.quadraticCurveTo(d*.36,side*arc,d,0);
   filament(g,pink,.86,side>0?pink:gold);
   pinion(g,x,0,PI+side*.32,Math.min(x,26)*fade+4,3.4,2.2*side,true);
  }
  v.glow(g,'remielle',x,0,58,40,.72);
  shine(g,x,0,5,gold);
  for(let i=0;i<6;i++){
   const k=(i/6+.63*u)%1;
   shine(g,d*k,sin(i*7)*arc*2*k*(1-k),2.4*sin(PI*k),i%2?pink:gold);
  }
 }
 g.restore();
}
