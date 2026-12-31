import {crow,quill,scythe} from './corvusArt.js?v=3';
import {stamp,clamp,ease,goldenAngle} from '../effects/castPrimitives.js';
import {shine} from '../effects/elementFx.js?v=3';
import {facet as cut} from './gemArt.js';

const {sin,cos,PI}=Math;
const tau=2*PI,deep='#391665',lilac='#c794ff',white='#f2e5ff';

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

function crescent(g,r,a,b,w,ghost){
 ribbon(g,r,a,b,w*1.45,'#7125d342');
 ribbon(g,r,a,b,w,ghost?'#7449c47a':'#33105eac');
 ribbon(g,r,a,b,w*.58,ghost?'#a169e9ac':'#8236edbd');
 ribbon(g,r,a,b,w*.27,'#c48affce');
 arc(g,r,a,b,white,ghost?1.5:2.6);
 if(!ghost){
  arc(g,r-w*.76,a+(b-a)*.71,b,'#a989ffbf',2);
  arc(g,r-w*1.13,a+(b-a)*.38,b,'#c799ff8c',1.5);
 }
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

// The cast, crows and orbiting blades live on the shared pixel layer.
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
 const count=2*(p.sideCannons||0);
 for(let i=0;i<count;i++){
  const side=i%2?1:-1;
  const a=p.orbitPhase+tau*i/count;
  const x=royal?cos(a)*148:side*(30+Math.floor(i/2)*13);
  const y=royal?sin(a)*148:(i<2?-12:8)+2*sin(time*4+i);
  g.save();g.globalAlpha*=royal?.86:.65;
  if(p.murderTime>0)crow(g,x,y,36,time*12+i);
  else{
   if(royal&&!reduced)ribbon(g,151,a-.73,a,11,'#a262ff77');
   g.translate(x,y);
   if(!royal)g.scale(side,1);
   scythe(g,0,0,royal?a+PI*.5:.66,royal?53:31,false,false,time);
   quill(g,0,8,.31,12,2,true);
  }
  g.restore();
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
 if(royal&&p.ascension>=20)for(const side of [-1,1]){
  const a=side*1.36+time*.8;
  scythe(g,cos(a)*85,sin(a)*74,a-.4,62,true,false,time);
 }
}

function reap(g,f,u,reduced){
 const ghost=f.kind!=='primary',r=f.radius;
 const span=f.sign*f.half*2,start=f.angle-f.sign*f.half;
 const progress=reduced?1:ease(u*1.17);
 const end=start+span*progress;
 // Leave the start of the trail behind the blade until it has reached
 // the far side of the arc, then draw the tail in toward the blade.
 const tail=start+span*progress*clamp((u-.25)/.75)**2;
 g.globalAlpha*=f.kind==='phantom'?.4:ghost?.6:.98;
 crescent(g,r,tail,end,r*(ghost?.095:.135),ghost);
 if(!ghost){
  const edge=f.edge??r*.8;
  arc(g,edge,tail,end,'#b78cffb0',1.6);
  ribbon(g,r,tail,end,r-edge,'#a451ef1e');
 }
 g.save();g.rotate(end);g.scale(1,f.sign);
 scythe(g,r*.8,0,1.14,r*(ghost?.32:.41),false,false,u*4);
 shine(g,r,0,ghost?4:10,lilac);
 g.restore();
 if(reduced)return;
 const n=ghost?4:16;
 for(let i=0;i<n;i++){
  const t=(i+.5)/n,a=tail+(end-tail)*t,d=r*(.79+.135*cos(i*4.3)+u*.073);
  if(i%3===0)shine(g,cos(a)*d,sin(a)*d,2+3*t,white);
  else quill(g,cos(a)*d,sin(a)*d,a-u*2,10+i%4*4,3,i%2===0);
 }
}

function counter(g,r,u,reduced){
 const h=1-u;
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  cut(g,'#7f2ce452',0,-41*h,r,0,0,41*h);
  cut(g,deep,0,-23*h,r,0,0,23*h);
  cut(g,'#9a44fd',0,-15*h,r,0,0,15*h);
  cut(g,lilac,0,-9*h,r,0,0,9*h);
  cut(g,white,0,-4*h,r,0,0,4*h);
  for(let i=0;i<2;i++){
   const s=i?1:-1;
   cut(g,'#e6cbffbf',28,s*11*h,r*.86,s*4*h,97,s*12*h);
   cut(g,white,28,s*14*h,58,s*43*h,49,s*19*h);
  }
  if(!reduced)for(let i=0;i<12;i++){
   const x=18+ease(u)*(i+1)*18,y=sin(i*4)*u*93;
   quill(g,x,y,u*3,21-i%3*4,4,i%2===0);
   shine(g,x+13,y*.5,3,lilac);
  }
  shine(g,r*.62,0,11*h,lilac);
  g.restore();
 }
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

function execute(g,f,u,reduced){
 const r=f.radius,large=f.type==='greatScythe',side=f.side||1;
 const a=reduced?.6:-2.4+5*ease(u);
 g.scale(1,side);
 crescent(g,r*.98,a-(large?3.42:2.45),a,r*.16,!large);
 if(large){
  ribbon(g,r*.76,a+1.23,a+3.08,r*.08,'#a775ff70');
  arc(g,r*.77,a+1.23,a+3.08,lilac,2);
 }
 scythe(g,0,0,a,Math.min(354,r*1.56),false,true,u*3);
 if(!reduced)for(let i=0;i<(large?21:6);i++){
  const q=goldenAngle*i+.4*u,d=r*(.18+.75*ease(u))*(.8+.2*sin(i*3));
  quill(g,cos(q)*d,sin(q)*d,q-1,large?26:13,large?5:3,i%3===0);
  if(i%4===0)shine(g,cos(q)*d,sin(q)*d,5,white);
 }
}

export function drawCorvusEffect(g,f,reduced){
 const u=clamp(1-f.life/f.max),r=f.radius;
 g.save();g.translate(f.x,f.y);
 g.globalAlpha*=Math.min(1,(1-u)*3.2);
 switch(f.type){
  case 'reapingArc':reap(g,f,u,reduced);break;
  case 'counterCut':counter(g,r,u,reduced);break;
  case 'crowDive':dive(g,f,u,reduced);break;
  case 'retribution':case 'shadowField':case 'ravenRise':eclipse(g,f,u,reduced);break;
  case 'hunterCut':case 'greatScythe':execute(g,f,u,reduced);break;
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
   crescent(g,35,-1.44,1.44,13,false);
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
