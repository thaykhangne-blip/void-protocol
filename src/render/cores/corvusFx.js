import {riftShard,scaleShard,seam} from './corvusArt.js?v=11';
import {facet} from './gemArt.js';
import {stamp,clamp,ease,goldenAngle} from '../effects/castPrimitives.js';
import {shine} from '../effects/elementFx.js?v=11';

const {sin,cos,PI}=Math;
const tau=2*PI,ink='#0c041a',plum='#3d0c57',violet='#7720c9',lilac='#ca92ff',white='#fff0fa';

function arc(g,r,a,b,color,width){
 g.beginPath();g.arc(0,0,r,a,b,b<a);g.lineWidth=width;g.strokeStyle=color;g.stroke();
}

// A split crystal catches light on one plane only, like the pilot's keel.
function shard(g,x,y,angle,h,w,lit=false){
 g.save();g.translate(x,y);g.rotate(angle);
 facet(g,lit?white:lilac,0,-h,w,0,0,h,-w,0);
 facet(g,lit?violet:plum,0,-h,w,0,0,h);
 facet(g,white,0,-h,0,.23*h,-w,0);
 g.restore();
}

function veil(g,p,t,reduced){
 const perfect=p.veilWindow>0,burst=p.counterFlash>0;
 const released=burst?clamp(1-p.counterFlash/.36):0;
 const open=reduced?0:burst?sin(PI*released):perfect?(p.veilWindow/.5)**5*.42:0;
 const flock=p.crows>0,ring=flock?73:53;
 const r=(flock?32:38)+(reduced?0:1.2*cos(5*t))+open*(flock?7:14);
 g.save();
 g.globalAlpha*=Math.min(1,p.skillActive*5);
 g.beginPath();g.arc(0,0,r-4,0,tau);g.fillStyle='#190b3863';g.fill();
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  const a=-1.06+.09*cos(4*t)+.55*open;
  slash(g,r+5,1.43,a,11+2*open,false);
  riftShard(g,r*cos(a),r*sin(a),35+6*open,t*7,a-PI/2);
  if(!reduced)seam(g,r+5,0,.14,18+11*open,5);
  if(perfect){
   const end=PI*.5-PI*clamp(p.veilWindow/.5);
   arc(g,ring,end,PI*.5,'#ae78ff66',6);
   arc(g,ring,end,PI*.5,'#ffdc9e',2);
   shard(g,ring*cos(end),ring*sin(end),end,6,3,true);
  }
  g.restore();
 }
 shard(g,0,r-3,0,9,5,perfect||burst);
 if(burst&&!reduced){
  g.globalAlpha*=1-released;
  for(let i=0;i<8;i++){
   const a=i*tau/8+released*.4,d=35+ease(released)*43;
   scaleShard(g,cos(a)*d,sin(a)*d,a-2.4,16,4,i%2===0);
  }
 }
 g.restore();
}

// A pair of inward motes marks the empowered third swing earned by
// a Perfect Counter. Spent charges stop drawing immediately.
function siphon(g,p,t,reduced){
 const phase=reduced?.6:(5-p.siphonTime)%1;
 g.save();g.globalAlpha*=Math.min(1,p.siphonTime*4);
 for(const side of [-1,1]){
  const a=side*PI*.5+t*2.2,d=44-phase*21;
  arc(g,30,a-1.3,a,'#b18aff88',1.6);
  shard(g,d*cos(a),d*sin(a),a-1,5*sin(PI*phase),2.8*sin(PI*phase),true);
 }
 g.restore();
}

// Nevermore leaves a small open crescent above the pilot. The center stays
// clear for the ship, and the tips are visible above a full brood.
function moon(g,t,focus,alpha){
 const y=-61-7*focus-1.5*sin(t*2);
 const w=17+8*focus;
 g.save();
 g.globalAlpha*=alpha;
 g.translate(0,y);
 g.beginPath();
 g.moveTo(-w,-6);
 g.bezierCurveTo(-w*.58,8,w*.58,8,w,-6);
 g.bezierCurveTo(w*.55,14,-w*.55,14,-w,-6);
 g.fillStyle=lilac;g.fill();
 g.strokeStyle='#e8c7ff';g.lineWidth=1;g.stroke();
 const light=6+3*focus;
 facet(g,white,0,-4-light,1.5,-5.5,light,-4,1.5,-2.5,0,2,-1.5,-2.5,-light,-4,-1.5,-5.5);
 for(const side of [-1,1])shine(g,side*(w+3),-8,2,'#ffce91');
 g.restore();
}

// Two light trails wind inward during the charge. On release they unwind
// into the expanding sweep, leaving just the crescent until the finisher.
function nevermore(g,s,v,p,cinematic,q,scale){
 const {reduced}=v,t=reduced?0:v.time;
 const charge=cinematic?clamp(1-cinematic.timer/cinematic.duration):1;
 const release=cinematic?0:clamp(q);
 const focus=reduced?0:charge*charge*(1-ease(release));
 const fade=cinematic||!p.sovereign?1:clamp(p.sovereign/.45);
 moon(g,t,focus,(.66+.34*focus)*fade);
 if(!cinematic&&release>=1)return;
 if(reduced){
  stamp(g,s,false,0,-65,16,0,.65);
  return;
 }
 const alpha=(.32+.68*charge)*(1-release)**2;
 const r=(72+64*(1-charge)+80*ease(release))*scale;
 const head=charge*3.8+ease(release)*1.7;
 v.glow(g,'corvus',0,0,176*scale,176*scale,alpha*.32);
 g.save();g.globalAlpha*=alpha;
 for(let i=0;i<2;i++){
  const a=head+i*PI;
  slash(g,r,a-1.85,a,4+2*focus,false);
  arc(g,r+5,a-1.48,a-.3,'#d3a2ff9e',1.3);
  for(let j=0;j<3;j++){
   const angle=a-j*.64,d=r+j*6;
   stamp(g,s,false,d*cos(angle),d*sin(angle),16-j*4,0,1-j*.23);
  }
 }
 g.restore();
}

function veilSeams(g,s,v,time,e){
 const alpha=1-e;
 const glow=41*3.3;
 v.glow(g,'corvus',0,0,glow,glow,alpha*.45);
 g.save();g.globalAlpha*=alpha*.86;
 for(let i=0;i<4;i++){
  const a=tau*i/4+time*.86;
  const d=41*(.63+1.5*ease(e))*(.9+.12*sin(i*13));
  const h=15+3*cos(time*6+i);
  const x=cos(a)*d,y=sin(a)*d,tilt=a+.63;
  seam(g,x,y,tilt,h,7);
  stamp(g,s,false,x+sin(tilt)*h,y-cos(tilt)*h,h*.86,tilt,.79);
 }
 g.restore();
}

// The cast, vipers and orbiting glints live on the shared pixel layer.
// Timers and orbit positions below come from the simulation.
export function drawCorvusCast(g,s,p,v,cinematic,e,q,scale){
 const reduced=v.reduced,time=reduced?0:v.time;
 const royal=p.sovereign>0;
 if(cinematic||royal||q<1)nevermore(g,s,v,p,cinematic,q,scale);
 if(!cinematic&&q>=1&&e<1){
  if(reduced)stamp(g,s,false,0,-30,48,0,.74);
  else veilSeams(g,s,v,time,e);
 }
 if(p.skillActive>0)veil(g,p,time,reduced);
 if(p.siphonTime>0)siphon(g,p,time,reduced);
 const count=2*(p.sideCannons||0);
 if(royal||p.murderTime>0)for(let i=0;i<count;i++){
  const side=i%2?1:-1,a=p.orbitPhase+tau*i/count;
  const x=royal?cos(a)*148:side*(30+Math.floor(i/2)*13);
  const y=royal?sin(a)*148:(i<2?-12:8)+2*sin(time*4+i);
  if(p.murderTime>0)riftShard(g,x,y,36,time*8+i,royal?a+PI/2:-PI/2);
  else{
   if(!reduced)slash(g,151,a-.48,a,7,false);
   shard(g,x,y,a,8,4,true);
  }
 }
 const full=p.crows===(p.path==='Raven Matriarch'?7:5);
 for(let i=0;i<p.crows;i++){
  const a=(reduced?0:p.orbitTime*2)+tau*i/p.crows;
  const x=cos(a)*56,y=sin(a)*48;
  if(full)v.glow(g,'corvus',x,y,39,39,p.skillActive>0?.39:.68);
  if(!reduced){
   // Use the same ellipse as the launching dives.
   g.save();g.scale(1,48/56);
   arc(g,56,a-.63,a-.12,full?'#cdabffb5':'#9873d878',1.6);
   g.restore();
  }
  riftShard(g,x,y,p.path==='Raven Matriarch'?38:34,time*7+i,Math.atan2(48*cos(a),-56*sin(a)));
  if(full)shard(g,x,y+9,0,3.6,2,true);
 }
}

// The outer line follows the hit radius. Taper the inner facets to a pair
// of fine points, with a dark fissure and bright leading edge between them.
function slash(g,r,a,b,w,detail){
 const span=b-a,steps=Math.ceil(Math.abs(span)*9)+4;
 const c=cos(span/steps),s=sin(span/steps),endX=cos(b),endY=sin(b);
 function layer(width,color){
  g.beginPath();g.arc(0,0,r,a,b,b<a);
  let x=endX,y=endY;
  for(let i=steps-1;i>=0;i--){
   const t=i/steps;
   const d=r-width*4*t*(1-t)*(.42+1.06*t);
   const next=x*c+y*s;
   y=y*c-x*s;x=next;
   g.lineTo(x*d,y*d);
  }
  g.fillStyle=color;g.fill();
 }
 layer(w*1.96,'#7213b14d');
 layer(w*1.29,'#0a031af5');
 layer(w*.96,'#4b138a');
 layer(w*.57,'#e856b8');
 layer(w*.2,white);
 if(!detail)return;
 const direction=Math.sign(span);
 // Interlock the scales along the inner rim of the split. The outer
 // seam stays on the scythe's hit radius throughout the sweep.
 const length=Math.min(w*1.1,r*Math.abs(span)*.1);
 for(let i=0;i<6;i++){
  const u=.23+.11*i,at=a+span*u;
  const depth=w*4*u*(1-u)*(.42+1.06*u);
  const l=length*(.7+.3*sin(PI*u));
  g.save();g.rotate(at);g.translate(r-depth,0);g.scale(1,direction);
  facet(g,i%3?'#824ccc':'#c89470',.29*depth,-l*.6,.29*depth,l*.38,-.49*depth,0,-.3*depth,-l*.41);
  facet(g,ink,.24*depth,-l*.47,.19*depth,l*.26,-.38*depth,0,-.33*depth,-l*.31);
  facet(g,lilac,.19*depth,l*.26,-.38*depth,0,-.21*depth,-l*.12);
  g.restore();
 }
 arc(g,r-w*.91,a+span*.14,b-span*.13,'#c380ffca',1.6);
 arc(g,r+3,a+span*.64,b-span*.04,'#ffdab9d1',1.35);
 const tip=b-span*.13;
 shine(g,(r-2)*cos(tip),(r-2)*sin(tip),Math.min(6,length*.24),white);
}

function reap(g,f,u,reduced,tier){
 const ghost=f.kind!=='primary',r=f.radius;
 const start=f.angle-f.sign*f.half,span=2*f.sign*f.half;
 const head=reduced?.73:1-.87*(1-clamp(u/.84))**1.55;
 const tail=reduced?.27:Math.max(0,head-.45,clamp((u-.6)/.4));
 const a=start+span*tail,b=start+span*head;
 const w=(ghost?8:f.third?23:16)*(1-.42*u);
 g.globalAlpha*=(ghost?.44:1)*(reduced?.76:1)*(1-u*u);
 slash(g,r,a,b,w,!ghost&&!reduced);
 if(tier){
  // Carve inwards from the real sweep. A phantom echoes the inner edge
  // at its own, lower opacity. All ribs follow the handedness of the cut.
  const sweep=b-a,depth=Math.min(r*.46,w*(ghost?1.2:1.65));
  g.save();
  g.globalAlpha*=.7+.065*tier;
  arc(g,r-w*.44,a+sweep*.12,b,tier>=3?white:lilac,ghost?2:3.5);
  if(tier>=2){
   arc(g,r-depth,a+sweep*.15,b-sweep*.05,violet,ghost?3:5);
   arc(g,r-depth,a+sweep*.33,b-sweep*.05,lilac,2);
  }
  if(tier>=3){
   const n=tier===4?6:3;
   for(let j=0;j<n;j++){
    const at=a+sweep*(.19+.72*j/n);
    g.save();g.rotate(at);g.translate(r-w*.6,0);g.scale(1,f.sign);
    const length=Math.min(w,Math.abs(sweep)*r/(n+1));
    facet(g,violet,0,0,-depth*1.32,-length,-depth,-length*.2,-depth*.45,length*.3);
    facet(g,tier===4?white:lilac,0,0,-depth*1.32,-length,-depth*.72,-length*.26);
    g.restore();
   }
  }
  if(tier===4)arc(g,r-2*depth,a+sweep*.32,b-sweep*.06,lilac,ghost?1.5:3);
  g.restore();
 }
 if(!ghost&&!reduced){
  // The bright outer seam travels exactly on the damage boundary. The
  // scales peel inwards after the tip passes and fade with the cut.
  const sweep=b-a,tip=b-.065*sweep;
  const strength=sin(PI*clamp(u/.96));
  const speed=strength*Math.min(1,Math.abs(sweep)*r/112);
  for(let i=0;i<(f.third?5:3);i++){
   const at=a+sweep*(.13+i*.116);
   const d=r-(w*1.63+12+i%2*9)*speed;
   g.save();g.rotate(at);g.translate(d,0);g.scale(1,f.sign);
   scaleShard(g,0,0,2.37+.53*u,(14+6*(i%2))*speed,3.7*speed,i%2===0);
   g.restore();
  }
  const size=(f.third?12:8)*speed;
  shine(g,r*cos(tip),r*sin(tip),size,white);
  if(f.third&&strength>.05)arc(g,r-w*.35,a+.28*sweep,tip,'#fff7ffcc',2*strength);
 }
 if(!ghost&&f.third){
  const lag=(b-a)*.19;
  slash(g,Math.min(f.edge??r*.8,r-w*2),a-lag,b-2*lag,w*.46,false);
 }
}

// The counter and the finisher cut through the center on a shallower arc.
function crossCut(g,r,u,reduced,side,width,source){
 const head=reduced?1:.34+.66*ease(clamp(u/.55));
 const tail=reduced?0:clamp((u-.46)/.54);
 const bend=1.6*r;
 g.save();
 // Account for the bow of the arc so it crosses the source's bearing
 // at the right distance. Older checkpoints may have no source data.
 const aimed=Number.isFinite(source?.angle)&&source.distance>0;
 g.rotate(aimed?source.angle-Math.asin(Math.min(source.distance,r)/(2*bend)):-side*.45);
 g.scale(side,1);
 g.translate(0,bend);
 slash(g,bend,-PI*.5-.64+tail*1.28,-PI*.5-.64+head*1.28,width*(1-u*.4),!reduced);
 g.restore();
}

function dive(g,f,u,reduced){
 if(!f.target&&f.tx===undefined)return;
 const dx=(f.target?.x??f.tx)-f.x,dy=(f.target?.y??f.ty)-f.y;
 const length=Math.hypot(dx,dy),bend=reduced?0:(f.side||1)*Math.min(49,length*.42);
 // The wave dies away exactly at the impact point. Sample the same
 // centerline for both edges of the wake and its leading tangent.
 const wave=k=>bend*(sin(PI*k)+.24*sin(2*PI*k));
 const x=length*u,y=wave(u);
 g.save();g.rotate(Math.atan2(dy,dx));
 if(!reduced){
  g.beginPath();
  for(const s of [-1,1])for(let i=0;i<=10;i++){
   const m=s===1?i/10:1-i/10,k=u-m*Math.min(u,.54);
   g.lineTo(k*length,wave(k)+s*(1-m)*(f.wave?4:5));
  }
  g.fillStyle='#200734cd';g.fill();
  g.strokeStyle=f.wave?'#fb87d2':'#a66aea';g.lineWidth=1.6;g.stroke();
  if(u<.42)seam(g,0,0,.23,19*(1-u/.42),6);
 }
 const heading=Math.atan2(bend*PI*(cos(PI*u)+.48*cos(tau*u)),length);
 riftShard(g,x,y,43,reduced?0:u*9,heading);
 g.restore();
}

// Keep target Brands separate from the pilot’s combo indicator.
export function drawRavenBrand(g,t,well=false){
 if(!(t.ravenBrandTime>0&&t.ravenBrandStacks>0&&t.hp>0))return;
 const count=Math.min(3,t.ravenBrandStacks);
 const offset=well?57:t.titan?39:t.isMiniBoss?32:25;
 g.save();
 g.translate(Math.round(t.x),Math.round(t.y-t.r-offset));
 g.globalAlpha*=Math.min(1,t.ravenBrandTime*3);
 for(let i=0;i<count;i++){
  const side=i-(count-1)*.5,x=side*7,y=-Math.abs(side)*2;
  facet(g,ink,x,y-8,x+5,y,x,y+8,x-5,y);
  facet(g,lilac,x,y-6,x+3,y,x,y+6,x-3,y);
  facet(g,violet,x,y-6,x+3,y,x,y+6);
  facet(g,white,x,y-4,x+1,y,x,y+4,x-1,y);
 }
 g.restore();
}

function mark(g,r,u,reduced,wave){
 // The two crescents close on the marked hull. The open gap in the middle
 // leaves its health bar and the point of contact readable.
 const progress=reduced?.68:ease(u);
 const d=28+(r-28)*(1-progress);
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  slash(g,d,-.97,1.13,wave?4:8,false);
  arc(g,d-10,-.85,.78,'#dba679',1.25);
  shard(g,d+6,0,0,8,3,true);
  g.restore();
 }
}

function shadowField(g,r,u,reduced){
 // A persistent quiet penumbra. The edge marks the full damage radius.
 const turn=reduced?0:u*.94;
 arc(g,r,0,tau,'#8745f06b',5);
 g.fillStyle='#13062569';g.fill();
 arc(g,r,0,tau,'#b792f0bc',1.4);
 for(let i=0;i<3;i++){
  const a=i*tau/3+turn;
  slash(g,r,a-1.36,a,6,false);
  shard(g,r*cos(a),r*sin(a),a,7,3);
 }
 if(!reduced)for(let i=0;i<7;i++){
  const a=i*goldenAngle+turn,t=(i*.618+u*2)%1;
  const d=r*(.88-t*.33);
  scaleShard(g,d*cos(a),d*sin(a)-10*t,a+1.17,15*sin(PI*t),3,i%3===0);
 }
}

function rise(g,r,u,reduced){
 // Two crescent rifts leave the incoming fleet visible.
 const d=r*(reduced?1:.12+.88*ease(u)),angle=reduced?0:u*1.32;
 if(reduced)g.globalAlpha*=.58;
 for(const side of [-1,1]){
  g.save();g.scale(side,side);
  slash(g,d,angle-1.26,angle+1.16,7*(1-.5*u),false);
  arc(g,d*.94,angle-.59,angle+1.34,'#c094ff9c',1.5);
  riftShard(g,d*cos(angle+1.16),d*sin(angle+1.16),36,angle*5,angle+1.16+PI/2);
  g.restore();
 }
 if(!reduced)for(let i=0;i<8;i++){
  const a=i*goldenAngle+angle*.5,rad=d*(.69+.24*sin(i+u*2));
  const x=rad*cos(a),y=rad*sin(a);
  scaleShard(g,x,y,a-1.04+u,13+4*cos(i),2.5,i%3===0);
  if(i%3===0)shine(g,x,y,4,white);
 }
}

function returningCrescent(g,f,u,reduced){
 // Place the luminous seam directly over the damaging projectile,
 // including the exact turnaround frame.
 g.rotate(f.angle);g.translate((1-Math.abs(2*u-1))*f.radius,0);
 if(u>.5)g.scale(-1,1);
 if(!reduced)for(const side of [-1,1]){
  g.save();g.scale(1,side);
  const tail=21+25*sin(tau*u)**2;
  facet(g,'#9460ed85',0,5,-tail,12,-tail*.66,7,-9,1);
  facet(g,'#efdcffba',0,5,-tail,12,-tail*.4,6);
  g.restore();
 }
 g.translate(-22,0);
 slash(g,28,-1.42,1.42,9,false);
 shard(g,22,0,.47,12,4,true);
 shine(g,25,0,4,white);
}

export function drawCorvusEffect(g,f,reduced,tier=0){
 if(f.type==='featherstep')return;
 const u=clamp(1-f.life/f.max),r=f.radius;
 g.save();g.translate(f.x,f.y);
 // Persistent hazards keep their boundary until the last tenth of a second.
 const persistent=f.type==='shadowField';
 g.globalAlpha*=Math.min(1,persistent?Math.max(0,f.life*10):(1-u)*3.2);
 switch(f.type){
  case 'reapingArc':reap(g,f,u,reduced,tier);break;
  case 'counterCut':crossCut(g,r,u,reduced,1,22,f);break;
  case 'crowDive':dive(g,f,u,reduced);break;
  case 'retribution':mark(g,r,u,reduced,f.wave);break;
  case 'shadowField':shadowField(g,r,u,reduced);break;
  case 'ravenRise':rise(g,r,u,reduced);break;
  case 'hunterCut':crossCut(g,r,u,reduced,f.side||1,11);break;
  case 'greatScythe':
   crossCut(g,r,u,reduced,1,f.wave?13:25);
   if(reduced||u>.13)crossCut(g,r,reduced?u:(u-.13)/.87,reduced,-1,f.wave?8:16);
   break;
  case 'shadowCrescent':returningCrescent(g,f,u,reduced);break;
  case 'corvusTrail':
   if(reduced)scaleShard(g,0,0,f.angle,12,3);
   else{
    seam(g,4*sin(f.angle*3)*u,u*9,f.angle+.34*u,19*(1-u),4);
    g.fillStyle=lilac;
    for(let i=0;i<3;i++)g.fillRect(u*sin(i*2)*11,u*(4+7*i),2,2);
   }
   break;
 }
 g.restore();
}
