import {crow,quill} from './corvusArt.js?v=7';
import {facet} from './gemArt.js';
import {stamp,clamp,ease,goldenAngle} from '../effects/castPrimitives.js';
import {shine} from '../effects/elementFx.js?v=5';

const {sin,cos,PI}=Math;
const tau=2*PI,ink='#10091c',plum='#391665',violet='#8741e9',lilac='#c794ff',white='#f2e5ff';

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

// Crescent fan with narrow, overlapping flight feathers. Each feather
// hooks back toward the wrist instead of pointing away from the pilot.
function mantle(g,r,open,lit){
 for(let i=0;i<5;i++){
  const t=i/4;
  g.save();
  g.rotate(.88-t*1.2+open*(.06+t*.41));
  g.translate(r-6+t*3,0);
  g.rotate(.38*open);
  const h=(26+12*t)*(1+.42*open),w=10+open*4;
  g.beginPath();g.moveTo(-3,11);
  g.quadraticCurveTo(-7,-5,w*.65,-h);
  g.quadraticCurveTo(w+5,-h*.3,w,-6);
  g.lineTo(w-4,-8);g.lineTo(w-1,-3);g.lineTo(0,13);
  g.fillStyle=lit?white:lilac;g.fill();
  facet(g,ink,-3,10,-2,-6,w*.64,-h+4,w-1,-9,w-5,-10,w-2,-3,0,9);
  facet(g,lit?violet:'#6033ab',-3,9,0,-11,w*.64,-h,2,-4);
  facet(g,lit?white:'#ada4ff',-2,10,1,-7,w*.64,-h,2,-3);
  g.restore();
 }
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
  arc(g,r,-1.27,1.29,'#7935dc54',8);
  arc(g,r,-1.27,1.29,'#b18aff',1.4);
  mantle(g,r,open,perfect||burst);
  if(perfect){
   const end=PI*.5-PI*clamp(p.veilWindow/.5);
   arc(g,ring,end,PI*.5,'#ae78ff66',6);
   arc(g,ring,end,PI*.5,white,2);
   shard(g,ring*cos(end),ring*sin(end),end,6,3,true);
  }
  g.restore();
 }
 shard(g,0,r-3,0,9,5,perfect||burst);
 if(burst&&!reduced){
  g.globalAlpha*=1-released;
  for(let i=0;i<8;i++){
   const a=i*tau/8+released*.4,d=35+ease(released)*43;
   quill(g,cos(a)*d,sin(a)*d,a-2.4,16,4,i%2===0);
  }
 }
 g.restore();
}

// After the ward closes, two small motes travel inwards for the remaining
// siphon buff. Keep the normal attack and incoming projectiles visible.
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

function moon(g,r,t){
 // A dark occulting disc leaves the bright part of the corona above
 // the raven's brow. The three crown stones sit outside that silhouette.
 arc(g,r,0,tau,'#6630cb55',r*.37);
 g.fillStyle='#100824e6';g.fill();
 arc(g,r,.32,PI*2-.32,'#ae80ff',1.6);
 g.beginPath();g.arc(0,0,r,-PI,0);
 g.bezierCurveTo(.71*r,-1.15*r,-.71*r,-.97*r,-r,0);
 g.fillStyle=lilac;g.fill();
 arc(g,r,-2.84,-.51,white,1.8);
 for(let i=-1;i<=1;i++){
  const a=-PI*.5+i*.66,d=r*1.21;
  arc(g,d,a-.27,a+.27,'#a275ffac',1.6);
  shard(g,cos(a)*d,sin(a)*d,a+PI/2,r*(i?.13:.23),r*.075,i===0);
 }
 const a=-1.5+.86*sin(t*.87);
 shine(g,r*cos(a),r*sin(a),.115*r,white);
}

function sovereign(g,t,scale,charge,cinematic,p,q,reduced){
 const royal=p.sovereign>0;
 const drop=royal&&!reduced?ease(1-p.sovereign/.56):0;
 const appear=cinematic?charge:royal&&q<1?1-q:0;
 const size=(cinematic?166+254*charge:360+60*appear+60*drop)*scale;
 const y=-(119+4*sin(t*2))*(1-drop)*scale;
 g.save();g.translate(0,y);
 g.globalAlpha*=cinematic?.34+charge*.62:.39+appear*.53+drop*.46;
 const r=size*.171;
 // The corona fans out as Nevermore rises. Leave the throat of the
 // eclipse dark so even the smaller crow silhouette reads against it.
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  const flare=reduced?0:sin(t*3.5)*.09;
  for(let i=0;i<3;i++){
   const a=-1.19+i*.26+flare,d=r*(1.4+.19*i);
   g.save();g.rotate(a);
   facet(g,'#915eff63',r*.89,-r*.14,d,0,r*.91,r*.14);
   facet(g,'#cab1ffcf',r*.96,-r*.044,d,0,r*.96,r*.044);
   shard(g,d+6,0,PI/2,4,2,i===0);
   g.restore();
  }
  g.restore();
 }
 moon(g,r,t);
 // A trail falls away from each wing at a different point in its beat.
 // The center lane below the tail is kept clear for the live pilot.
 if(!reduced)for(let i=0;i<12;i++){
  const u=(i*.617+t*.61)%1,side=i%2?1:-1;
  const x=side*(.18+.22*((i*5)%13)/13+.05*u)*size;
  const h=size*(.04+.24*u);
  g.save();g.globalAlpha*=sin(PI*u);
  quill(g,x,h,side*(.5+u),size*(.068-.046*u),size*.01,i%3===0);
  if(i%3===0)shine(g,x,h,3,white);
  g.restore();
 }
 crow(g,0,0,size,t*3.5);
 shine(g,.023*size,-.07*size,2.5+appear*2.4,white);
 g.restore();
}

function castFlock(g,s,v,time,scale,cinematic,charge,e,q){
 const high=cinematic||q<1;
 const radius=high?112*scale:41;
 const passage=cinematic?charge:high?q:e;
 const spread=cinematic?1.62-charge:.63+1.5*ease(passage);
 const alpha=cinematic?.5+charge*.32:1-passage;
 v.glow(g,'corvus',0,0,radius*3.3,radius*3.3,alpha*.45);
 const count=high?10:4;
 for(let i=0;i<count;i++){
  const a=tau*i/count+time*1.64;
  const d=radius*spread*(.9+.12*sin(i*13));
  const x=cos(a)*d,y=sin(a)*d;
  stamp(g,s,false,x,y,(high?23:14)+3*cos(time*6+i),a+PI*.5,alpha*.77);
 }
}

// The cast, crows and orbiting glints live on the shared pixel layer.
// Timers and orbit positions below come from the simulation.
export function drawCorvusCast(g,s,p,v,cinematic,e,q,scale){
 const reduced=v.reduced,time=reduced?0:v.time;
 const charge=cinematic?clamp(1-cinematic.timer/cinematic.duration):0;
 const royal=p.sovereign>0;
 if(cinematic||e<1||q<1){
  if(reduced)stamp(g,s,false,0,-30,48,0,.74);
  else castFlock(g,s,v,time,scale,cinematic,charge,e,q);
 }
 if(cinematic||royal||q<1)sovereign(g,time,scale,charge,cinematic,p,q,reduced);
 if(p.skillActive>0)veil(g,p,time,reduced);
 else if(p.siphonTime>0)siphon(g,p,time,reduced);
 const count=2*(p.sideCannons||0);
 if(royal||p.murderTime>0)for(let i=0;i<count;i++){
  const side=i%2?1:-1,a=p.orbitPhase+tau*i/count;
  const x=royal?cos(a)*148:side*(30+Math.floor(i/2)*13);
  const y=royal?sin(a)*148:(i<2?-12:8)+2*sin(time*4+i);
  if(p.murderTime>0)crow(g,x,y,36,time*12+i);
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
  crow(g,x,y,p.path==='Raven Matriarch'?36:32,time*9+i,.26*cos(a));
  if(full)shard(g,x,y+9,0,3.6,2,true);
 }
}

// The outer line follows the hit radius. Taper the inner facets to a pair
// of fine points, with a darker vane and silver leading edge between them.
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
 layer(w*1.96,'#8133e251');
 layer(w*1.29,'#1e0b40da');
 layer(w*.96,'#7935e3');
 layer(w*.57,'#c29bff');
 layer(w*.2,white);
 if(!detail)return;
 const direction=Math.sign(span);
 // Let the last light separate into swept, asymmetric barbs. Their
 // length is limited by the visible arc, even at the start of a cut.
 const length=Math.min(w*2.3,r*Math.abs(span)*.19);
 for(let i=0;i<4;i++){
  const u=.4+.124*i,at=a+span*u;
  const depth=w*4*u*(1-u)*(.42+1.06*u);
  const l=length*(1-.14*i);
  g.save();g.rotate(at);g.translate(r-depth,0);g.scale(1,direction);
  facet(g,'#ad82ffcf',.36*depth,l*.28,-.2*depth,-l*.16,-1.29*depth,-l,-.6*depth,-l*.2);
  facet(g,ink,.28*depth,l*.21,-.28*depth,-l*.18,-1.29*depth,-l,-.53*depth,-l*.19);
  facet(g,'#e3d2ff',.35*depth,l*.26,-.27*depth,-l*.06,-1.29*depth,-l);
  if(length>17){
   const fragment=2.02*depth+2*sin(12*u);
   shard(g,-fragment,-.84*l,-.76,4+i%2*2,1.9,i===2);
   g.fillStyle=lilac;g.fillRect(-fragment-6,-.71*l,2,2);
  }
  g.restore();
 }
 arc(g,r-w*1.72,a+span*.12,a+span*.43,'#a384ffaf',1.7);
 arc(g,r+3,a+span*.64,b-span*.04,'#dbbdffb8',1.35);
 const tip=b-span*.13;
 shine(g,(r-2)*cos(tip),(r-2)*sin(tip),Math.min(6,length*.24),white);
}

function reap(g,f,u,reduced){
 const ghost=f.kind!=='primary',r=f.radius;
 const start=f.angle-f.sign*f.half,span=2*f.sign*f.half;
 const head=reduced?.73:1-.87*(1-clamp(u/.84))**1.55;
 const tail=reduced?.27:Math.max(0,head-.45,clamp((u-.6)/.4));
 const a=start+span*tail,b=start+span*head;
 const w=(ghost?8:f.third?23:16)*(1-.42*u);
 g.globalAlpha*=(ghost?.44:1)*(reduced?.76:1)*(1-u*u);
 slash(g,r,a,b,w,!ghost&&!reduced);
 if(!ghost&&!reduced){
  // The bright outer seam travels exactly on the damage boundary. The
  // feathers peel inwards after the tip passes and fade with the cut.
  const sweep=b-a,tip=b-.065*sweep;
  const strength=sin(PI*clamp(u/.96));
  const speed=strength*Math.min(1,Math.abs(sweep)*r/112);
  for(let i=0;i<(f.third?5:3);i++){
   const at=a+sweep*(.13+i*.116);
   const d=r-(w*1.63+12+i%2*9)*speed;
   g.save();g.rotate(at);g.translate(d,0);g.scale(1,f.sign);
   quill(g,0,0,2.37+.53*u,(14+6*(i%2))*speed,3.7*speed,i%2===0);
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
 if(!f.target)return;
 const dx=f.target.x-f.x,dy=f.target.y-f.y;
 const length=Math.hypot(dx,dy),bend=f.side*Math.min(55,length*.52);
 const x=length*u,y=4*bend*u*(1-u);
 g.save();g.rotate(Math.atan2(dy,dx));
 if(!reduced){
  // A sub-curve of the actual dive. Both edges meet at the trailing tip.
  const back=Math.max(0,u-.49),bx=back*length,by=4*bend*back*(1-back);
  const cx=(x+bx)/2,cy=by+2*bend*(u-back)*(1-2*back);
  g.beginPath();g.moveTo(x,y-5);
  g.quadraticCurveTo(cx,cy-3,bx,by);g.quadraticCurveTo(cx,cy+3,x,y+5);
  g.fillStyle='#5e2bb588';g.fill();
  g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(cx,cy,bx,by);
  g.strokeStyle='#d9afffc9';g.lineWidth=1.6;g.stroke();
 }
 const heading=Math.atan2(4*bend*(1-2*u),length);
 crow(g,x,y,43,reduced?0:u*11,heading+PI*.5);
 g.restore();
}

function mark(g,r,u,reduced){
 // The two wings close on the marked hull. The open gap in the middle
 // leaves its health bar and the point of contact readable.
 const progress=reduced?.68:ease(u);
 const d=28+(r-28)*(1-progress);
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  slash(g,d,-.97,1.13,8,false);
  for(let i=0;i<3;i++){
   const a=.53-i*.42;
   quill(g,d*cos(a),d*sin(a),a-2.62,22-i*4,4,i===1);
  }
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
  quill(g,d*cos(a),d*sin(a)-10*t,a+1.17,15*sin(PI*t),3,i%3===0);
 }
}

function rise(g,r,u,reduced){
 // Nevermore releases two open crescents and casts off individual
 // feathers. No opaque disc between the pilot and the incoming fleet.
 const d=r*(reduced?1:.12+.88*ease(u)),angle=reduced?0:u*1.32;
 if(reduced)g.globalAlpha*=.58;
 for(const side of [-1,1]){
  g.save();g.scale(side,side);
  slash(g,d,angle-1.26,angle+1.16,12*(1-.5*u),false);
  arc(g,d*.94,angle-.59,angle+1.34,'#c094ff9c',1.5);
  shard(g,d*cos(angle+1.23),d*sin(angle+1.23),angle+1.23,10,4,true);
  g.restore();
 }
 if(!reduced)for(let i=0;i<14;i++){
  const a=i*goldenAngle+angle*.5,rad=d*(.69+.24*sin(i+u*2));
  const x=rad*cos(a),y=rad*sin(a);
  quill(g,x,y,a-1.04+u,22+5*cos(i),4,i%3===0);
  if(i%3===0)shine(g,x,y,4,white);
 }
}

function featherstep(g,f,u,reduced){
 const dx=f.tx-f.x,dy=f.ty-f.y,len=Math.hypot(dx,dy);
 g.save();g.rotate(Math.atan2(dy,dx));
 // The damaging path stays anchored to both endpoints after the
 // pilot moves on. Show the narrow seam for its entire lifetime.
 const ripple=reduced?0:sin(PI*u);
 // The rift owns the first few pixels while open. Let the feather trail
 // reach all the way back to the origin as the rift closes.
 const gap=reduced?0:Math.min(len*.18,14)*clamp((.6-u)/.3);
 g.translate(gap,0);
 g.scale(len>0?(len-gap)/len:1,1);
 const h=2*Math.min(f.radius,len*.22)*(.65+.35*ripple);
 facet(g,'#211046bf',0,-3,len*.48,-h*.4,len,0,len*.48,h*.4,0,3);
 facet(g,'#c998ffd9',0,-1,len*.48,-2,len,0,len*.48,2,0,1);
 for(const side of [-1,1]){
  g.save();g.scale(1,side);
  g.beginPath();g.moveTo(0,0);
  g.quadraticCurveTo(.5*len,h,len,0);
  g.quadraticCurveTo(.5*len,h*.38,0,0);
  g.fillStyle='#5222b176';g.fill();
  g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(.5*len,h,len,0);
  g.strokeStyle='#da9bffcb';g.lineWidth=1.4;g.stroke();
  for(let i=0;i<3;i++){
   const x=len*(.27+i*.28),y=h*(i===1?.5:.33);
   quill(g,x,y,1.04+.12*i-ripple*.43,Math.min(len*.17,14+i*2),3.2,i===1);
   if(!reduced)shine(g,x,y,1.5+1.1*cos(u*tau+i),white);
  }
  g.restore();
 }
 const x=len*(reduced?.5:.5-.39*cos(u*tau));
 shard(g,x,0,PI/2,8,3,true);
 if(!reduced)shine(g,x,0,4*ripple,white);
 g.restore();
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

export function drawCorvusEffect(g,f,reduced){
 const u=clamp(1-f.life/f.max),r=f.radius;
 g.save();g.translate(f.x,f.y);
 // Persistent hazards keep their boundary until the last tenth of a second.
 const persistent=f.type==='shadowField'||f.type==='featherstep';
 g.globalAlpha*=Math.min(1,persistent?Math.max(0,f.life*10):(1-u)*3.2);
 switch(f.type){
  case 'reapingArc':reap(g,f,u,reduced);break;
  case 'counterCut':crossCut(g,r,u,reduced,1,22,f);break;
  case 'crowDive':dive(g,f,u,reduced);break;
  case 'retribution':mark(g,r,u,reduced);break;
  case 'shadowField':shadowField(g,r,u,reduced);break;
  case 'ravenRise':rise(g,r,u,reduced);break;
  case 'hunterCut':crossCut(g,r,u,reduced,f.side||1,11);break;
  case 'greatScythe':
   crossCut(g,r,u,reduced,1,25);
   if(reduced||u>.13)crossCut(g,r,reduced?u:(u-.13)/.87,reduced,-1,16);
   break;
  case 'featherstep':featherstep(g,f,u,reduced);break;
  case 'shadowCrescent':returningCrescent(g,f,u,reduced);break;
  case 'corvusTrail':
   if(reduced)quill(g,0,0,f.angle,12,3);
   else{
    quill(g,4*sin(f.angle*3)*u,u*14,f.angle+u*1.9,16*(1-u),3);
    g.fillStyle=lilac;
    for(let i=0;i<3;i++)g.fillRect(u*sin(i*2)*11,u*(4+7*i),2,2);
   }
   break;
 }
 g.restore();
}
