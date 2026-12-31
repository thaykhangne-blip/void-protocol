import {crow,quill} from './corvusArt.js?v=4';
import {stamp,clamp,ease,goldenAngle} from '../effects/castPrimitives.js';
import {shine} from '../effects/elementFx.js?v=3';

const {sin,cos,PI}=Math;
const tau=2*PI,lilac='#c794ff',white='#f2e5ff';

function arc(g,r,a,b,color,width){
 g.beginPath();g.arc(0,0,r,a,b,b<a);g.lineWidth=width;g.strokeStyle=color;g.stroke();
}

// Keep the outside of the ribbon circular. The inside curves back toward
// the trailing tip so the leading edge remains legible in a crowded sweep.
function ribbon(g,r,start,end,width,color){
 const steps=Math.ceil(Math.abs(end-start)*9)+2;
 g.beginPath();g.arc(0,0,r,start,end,end<start);
 for(let i=steps;i>=0;i--){
  const t=i/steps,a=start+(end-start)*t;
  const d=r-width*t*(1.8-t);
  g.lineTo(cos(a)*d,sin(a)*d);
 }
 g.fillStyle=color;g.fill();
}


function veil(g,p,t,reduced){
 const perfect=p.veilWindow>0,burst=p.counterFlash>0;
 const release=burst?1-p.counterFlash/.36:0;
 const r=35+2*cos(5*t)+(burst?release*29:0);
 g.save();
 g.globalAlpha*=burst?1-release:Math.min(1,p.skillActive*5);
 arc(g,r,0,tau,'#9951ff55',7);
 g.fillStyle='#1e073c9c';g.fill();
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  for(let i=0;i<7;i++){
   const a=-1.14+i*.319,rad=r-(i%2)*2;
   const x=cos(a)*rad,y=sin(a)*rad;
   quill(g,x,y,a+.52,26-i*.65,7-i*.42,perfect&&i%2===0);
  }
  arc(g,r+3,-1.18,1.12,perfect?white:lilac,1.5);
  if(perfect)shine(g,r,0,5+cos(6*t),lilac);
  g.restore();
 }
 if(perfect){
  const w=p.veilWindow/.5;
  arc(g,48,PI*.5-PI*w,PI*.5+PI*w,lilac,3);
  if(!reduced)shine(g,48*cos(PI*.5+PI*w),48*sin(PI*.5+PI*w),4,white);
 }
 g.restore();
}

function sovereign(g,t,scale,charge,cinematic,p,q,reduced){
 const royal=p.sovereign>0;
 const drop=royal&&!reduced?ease(1-p.sovereign/.56):0;
 const appear=cinematic?charge:royal&&q<1?1-q:0;
 // Fit a full upstroke above a centered pilot on short screens.
 const size=(cinematic?160+264*charge:362+66*appear+64*drop)*scale;
 const y=-116*(1-drop)*scale;
 g.save();g.translate(0,y);
 g.globalAlpha*=cinematic?.34+charge*.62:.42+appear*.42+drop*.41;
 // The eclipse sits behind the head, clear of the pilot and hostile fire.
 const r=size*.141;
 arc(g,r,0,tau,'#8746e645',12);
 g.fillStyle='#17092cc0';g.fill();
 for(let i=0;i<3;i++){
  const a=i*tau/3+t*.34;
  arc(g,r,a,a+1.91,lilac,1.5);
  arc(g,r+6,a+.42,a+1.5,'#bd99ffa0',2);
  shine(g,r*cos(a),r*sin(a),4,white);
 }
 crow(g,0,0,size,t*3.5);
 shine(g,.023*size,-.07*size,3.5+appear*3,white);
 if(!reduced)for(let i=0;i<14;i++){
  const u=(i*.617+t*.67)%1,side=i%2?1:-1;
  const x=side*(.16+.24*((i*5)%13)/13)*size;
  const h=size*(.04+.18*u);
  quill(g,x,h,side*(.24+u),17*(1-u)+5,3,i%3===0);
 }
 g.restore();
}

// The cast, crows and orbiting glints live on the shared pixel layer.
// Timers and orbit positions below come from the simulation.
export function drawCorvusCast(g,s,p,v,cinematic,e,q,scale){
 const reduced=v.reduced,time=reduced?0:v.time;
 const charge=cinematic?clamp(1-cinematic.timer/cinematic.duration):0;
 const royal=p.sovereign>0;
 if(cinematic||e<1||q<1){
  const high=cinematic||q<1;
  const radius=high?96:36;
  if(reduced)stamp(g,s,false,0,-30,48,0,.74);
  else{
   v.glow(g,'corvus',0,0,radius*3.5,radius*3.5,.56);
   const n=high?16:6;
   for(let i=0;i<n;i++){
    const a=tau*i/n+time*1.9,r=radius*(cinematic?1.6-charge:(high?q:e)*1.9+.3);
    stamp(g,s,false,cos(a)*r,sin(a)*r,13+8*sin(PI*i/n)+2*cos(time*6+i),a+PI*.5,.7);
   }
  }
 }
 if(cinematic||royal||q<1)sovereign(g,time,scale,charge,cinematic,p,q,reduced);
 if(p.skillActive>0)veil(g,p,time,reduced);
 // Show the moving damage points during Nevermore. At rest there is no
 // equipment around the core except the optional signature shard.
 const count=2*(p.sideCannons||0);
 if(royal||p.murderTime>0)for(let i=0;i<count;i++){
  const side=i%2?1:-1,a=p.orbitPhase+tau*i/count;
  const x=royal?cos(a)*148:side*(30+Math.floor(i/2)*13);
  const y=royal?sin(a)*148:(i<2?-12:8)+2*sin(time*4+i);
  if(p.murderTime>0)crow(g,x,y,36,time*12+i);
  else{
   if(!reduced)ribbon(g,150,a-.4,a,5,'#ba85ff99');
   shine(g,x,y,reduced?4:6,lilac);
  }
 }
 const full=p.crows===(p.path==='Raven Matriarch'?7:5);
 for(let i=0;i<p.crows;i++){
  const a=(reduced?0:p.orbitTime*2)+tau*i/p.crows;
  const x=cos(a)*56,y=sin(a)*48;
  if(full)v.glow(g,'corvus',x,y,39,39,.83);
  if(!reduced)arc(g,52,a-.39,a-.1,full?'#cc9bffaf':'#9f68ef66',2);
  crow(g,x,y,p.path==='Raven Matriarch'?33:29,time*9+i,.26*cos(a));
  if(full)shine(g,x+1,y-2,2,white);
 }
}

// All contacts resolve on the swing frame. The moving wake only shows
// the direction of the cut. A pointed tip and tail keep it open at all times.
function slash(g,r,a,b,w,detail){
 const span=b-a,steps=Math.ceil(Math.abs(span)*9)+4;
 function layer(radius,width,color){
  g.beginPath();g.arc(0,0,radius,a,b,b<a);
  for(let i=steps-1;i>=0;i--){
   const t=i/steps,theta=a+span*t;
   const depth=width*4*t*(1-t)*(.42+1.06*t);
   g.lineTo(cos(theta)*(radius-depth),sin(theta)*(radius-depth));
  }
  g.fillStyle=color;g.fill();
 }
 layer(r,w*1.65,'#6822de65');
 layer(r,w,'#9742f6e6');
 layer(r,w*.55,'#c38bff');
 layer(r,w*.22,white);
 if(!detail)return;
 arc(g,r-w*1.35,a+span*.22,b-span*.17,'#b07affd4',1.7);
 arc(g,r-w*.8,a+span*.44,b-span*.06,'#f1d8ffec',1.2);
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
 if(!ghost&&f.third){
  const lag=(b-a)*.19;
  slash(g,Math.min(f.edge??r*.8,r-w*2),a-lag,b-2*lag,w*.46,false);
 }
}

// The counter and the finisher cut through the center on a shallower arc.
function crossCut(g,r,u,reduced,side,width){
 const head=reduced?1:.34+.66*ease(clamp(u/.55));
 const tail=reduced?0:clamp((u-.46)/.54);
 const bend=1.6*r;
 g.save();
 g.rotate(-side*.45);
 g.scale(side,1);
 g.translate(0,bend);
 slash(g,bend,-PI*.5-.64+tail*1.28,-PI*.5-.64+head*1.28,width*(1-u*.4),!reduced);
 g.restore();
}

function dive(g,f,u,reduced){
 if(!f.target)return;
 const dx=f.target.x-f.x,dy=f.target.y-f.y;
 const a=Math.atan2(dy,dx),k=f.side*55;
 const at=t=>{
  const bend=4*t*(1-t)*k;
  return [dx*t-sin(a)*bend,dy*t+cos(a)*bend];
 };
 const [x,y]=at(u),[tx,ty]=at(Math.max(0,u-.05));
 if(!reduced){
  g.beginPath();g.moveTo(...at(Math.max(0,u-.55)));
  for(let i=4;i>=0;i--)g.lineTo(...at(Math.max(0,u-i*.11)));
  arcLight(g);
 }
 crow(g,x,y,47,u*11,Math.atan2(y-ty,x-tx)+PI*.5);
}

function arcLight(g){
 g.strokeStyle='#8532ec5c';g.lineWidth=8;g.stroke();
 g.strokeStyle='#d9afff';g.lineWidth=2;g.stroke();
}

function eclipse(g,f,u,reduced){
 const field=f.type==='shadowField',rise=f.type==='ravenRise';
 const d=f.radius*(field?1:rise?ease(u):1-u*.75);
 const turn=reduced?0:u*(field?1.15:2.5);
 arc(g,d,0,tau,'#8f3aff50',7);
 g.fillStyle=field?'#1d063d88':'#46118135';g.fill();
 for(let i=0;i<6;i++){
  const a=i*tau/6+turn;
  ribbon(g,d,a,a+.95,field?8:14,'#985cfd91');
  arc(g,d,a,a+.98,lilac,2);
  arc(g,d*.89,a+.35,a+.8,'#a472efaf',1.5);
  shine(g,d*cos(a),d*sin(a),rise?7:4,white);
 }
 if(!reduced)for(let i=0;i<18;i++){
  const a=i*goldenAngle+turn*.5,rad=d*(.7+.24*sin(i+u*2));
  quill(g,rad*cos(a),rad*sin(a),a+.25,13+i%4*3,3,i%4===0);
 }
}

export function drawCorvusEffect(g,f,reduced){
 const u=clamp(1-f.life/f.max),r=f.radius;
 g.save();g.translate(f.x,f.y);
 g.globalAlpha*=Math.min(1,(1-u)*3.2);
 switch(f.type){
  case 'reapingArc':reap(g,f,u,reduced);break;
  case 'counterCut':crossCut(g,r,u,reduced,1,22);break;
  case 'crowDive':dive(g,f,u,reduced);break;
  case 'retribution':case 'shadowField':case 'ravenRise':eclipse(g,f,u,reduced);break;
  case 'hunterCut':crossCut(g,r,u,reduced,f.side||1,11);break;
  case 'greatScythe':
   crossCut(g,r,u,reduced,1,25);
   if(reduced||u>.13)crossCut(g,r,reduced?u:(u-.13)/.87,reduced,-1,16);
   break;
  case 'featherstep':
   for(let i=0;i<11;i++){
    const x=(f.tx-f.x)*i/10,y=(f.ty-f.y)*i/10;
    quill(g,x,y+8*sin(i*4)+u*12,.4+i*.95+u,19,4,i%3===0);
    if(!reduced)shine(g,x+3,y-6,3,lilac);
   }
   break;
  case 'shadowCrescent':
   g.rotate(f.angle);g.translate((1-Math.abs(2*u-1))*r,0);
   if(u>.5)g.scale(-1,1);
   slash(g,35,-1.44,1.44,9,!reduced);
   shine(g,35,0,6,lilac);
   break;
  case 'corvusTrail':
   quill(g,0,u*14,f.angle+u*1.9,14*(1-u),3);
   g.fillStyle=lilac;
   for(let i=0;i<3;i++)g.fillRect(u*sin(i*2)*11,u*(4+7*i),2,2);
   break;
 }
 g.restore();
}
