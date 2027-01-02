import {pink,gold,pearl,amber,star,hourglass} from './auralisLight.js?v=12';
import {pinion} from './auralisCore.js?v=14';
import {filament,shine} from '../../effects/elementFx.js?v=11';

const {cos,sin,PI}=Math;
const turn=2*PI;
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
  // Light the shield itself and the two moving ends of its health arc.
  v.glow(g,'remielle',0,0,r*3,r*3,.23+.1*ratio);
  g.beginPath();g.arc(0,0,r,0,turn);
  filament(g,pink,1,'#edbfd695');
  g.beginPath();g.arc(0,0,r,PI*(.5-ratio),PI*(.5+ratio));
  filament(g,gold,1.24,pearl);
  for(let side=-1;side<=1;side+=2){
   const a=PI*(.5+side*ratio);
   v.glow(g,'remielle',r*cos(a),r*sin(a),23,23,.36);
   shine(g,r*cos(a),r*sin(a),2.6,gold);
  }
  hourglass(g,0,r,3.4);
 }
 // The two trains of feathers belong to Prism Flight. They continue
 // orbiting after the shield is broken and stop when the buff expires.
 if(p.skillActive>0){
  g.globalAlpha*=clamp(p.skillActive*4);
  for(let i=0;i<2;i++){
   const a=t*1.27+i*PI;
   const orbit=r+4;
   v.glow(g,'remielle',orbit*cos(a-.14),orbit*sin(a-.14),43,43,.54+.16*pulse);
   g.beginPath();g.arc(0,0,orbit,a-.87,a);
   filament(g,pink,.9,gold);
   for(let j=0;j<3;j++){
    const k=a-.17*j;
    pinion(g,orbit*cos(k),orbit*sin(k),k-1.38-j*.22,15-j*2+2*pulse,2.8-j*.42,1.3,j===0);
   }
   star(g,orbit*cos(a),orbit*sin(a),3.4+1.3*pulse);
  }
 }
 g.restore();
}

// Finale emits from the live pilot. Crystal strikes keep their own
// origin, and the far end always stays on the recorded impact.
export function drawPrismFlight(g,fx,v,origin=fx){
 const dx=fx.tx-origin.x,dy=fx.ty-origin.y,d=Math.hypot(dx,dy);
 const fade=clamp(fx.life/fx.max);
 if(d<1||!fade)return;
 g.save();g.translate(origin.x,origin.y);g.rotate(Math.atan2(dy,dx));
 g.shadowBlur=0;
 g.globalAlpha*=Math.min(1,fade*2)*(v.reduced?.46:.9);
 if(!v.reduced){
  v.glow(g,'remielle',d*.5,0,d*1.28,14,.33);
  v.glow(g,'remielle',d,0,46,46,.6*fade);
 }
 g.beginPath();g.moveTo(0,0);g.lineTo(d,0);
 filament(g,pink,1.2,pearl);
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
  star(g,x,0,5);
  // The two streams meet at the target and leave a fading sunlit ring.
  g.beginPath();g.ellipse(d,0,4+7*u,3+4*u,0,0,turn);
  g.strokeStyle=amber;g.lineWidth=1.2;g.stroke();
  star(g,d,0,4.2*fade);
  for(let i=0;i<6;i++){
   const k=(i/6+.63*u)%1;
   shine(g,d*k,sin(i*7)*arc*2*k*(1-k),2.4*sin(PI*k),i%2?pink:gold);
  }
 }
 g.restore();
}
