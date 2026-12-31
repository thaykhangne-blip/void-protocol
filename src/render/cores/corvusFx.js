import {crow,quill,scythe} from './corvusArt.js';
import {stamp,clamp} from '../effects/castPrimitives.js';

const {sin,cos,PI}=Math;
const tau=2*PI,deep='#391665',shine='#c794ff',white='#f2e5ff';

function arc(g,r,a,b,color,width){
 g.beginPath();g.arc(0,0,r,a,b,b<a);g.lineWidth=width;g.strokeStyle=color;g.stroke();
}

// Pixel layer below the pilot. Only gameplay positions keep moving with
// reduced motion. The small wing beats and the rotating motes stop.
export function drawCorvusCast(g,s,p,v,cinematic,e,q,scale){
 const reduced=v.reduced,time=reduced?0:v.time;
 const charge=cinematic?clamp(1-cinematic.timer/cinematic.duration):0;
 const royal=p.sovereign>0;
 if(cinematic||e<1||q<1){
  const high=cinematic||q<1;
  const radius=high?90:36;
  if(reduced)stamp(g,s,false,0,-30,48,0,.74);
  else{
   v.glow(g,'corvus',0,0,radius*3,radius*3,.54);
   const n=high?16:6;
   for(let i=0;i<n;i++){
    const a=tau*i/n+time*1.9,r=radius*(cinematic?1.6-charge:(high?q:e)*1.9+.3);
    stamp(g,s,false,cos(a)*r,sin(a)*r,13+8*sin(PI*i/n)+2*cos(time*6+i),a+PI*.5,.78);
   }
  }
 }
 if(cinematic||royal||q<1){
  const drop=royal?clamp(1-p.sovereign/.48):0;
  g.save();
  g.globalAlpha*=cinematic?.25+charge*.52:q<1?.62-.38*q:.26;
  const size=(cinematic?120+290*charge:royal?335+115*drop:400)*scale;
  crow(g,0,(-93+93*drop)*scale,size,time*4);
  g.restore();
 }
 const count=2*(p.sideCannons||0);
 for(let i=0;i<count;i++){
  const side=i%2?1:-1;
  const a=p.orbitPhase+tau*i/count;
  const x=royal?cos(a)*148:side*(26+Math.floor(i/2)*15);
  const y=royal?sin(a)*148:(i<2?-11:9)+2*sin(time*4+i);
  g.save();g.globalAlpha*=royal?.8:.54;
  if(p.murderTime>0)crow(g,x,y,32,time*12+i);
  else{
   scythe(g,x,y,royal?a+PI*.5:side*-.51,royal?53:30,false,false,time);
   quill(g,x,y+8,side*.31,12,2,true);
  }
  g.restore();
 }
 for(let i=0;i<p.crows;i++){
  const a=(reduced?0:p.orbitTime*2)+tau*i/p.crows;
  const x=cos(a)*40,y=sin(a)*28;
  g.save();
  if(p.crows===(p.path==='Raven Matriarch'?7:5))v.glow(g,'corvus',x,y,33,33,.9);
  crow(g,x,y,p.path==='Raven Matriarch'?26:21,time*9+i,a+.6);
  g.restore();
 }
 if(royal&&p.ascension>=20)for(const side of [-1,1]){
  const a=side*1.36+time*.8;
  scythe(g,cos(a)*85,sin(a)*74,a-.4,62,true,false,time);
 }
 if(p.veilWindow>0)arc(g,32,-PI/2,-PI/2+tau*p.veilWindow/.5,white,2);
}

export function drawCorvusEffect(g,f,reduced){
 const u=clamp(1-f.life/f.max),r=f.radius;
 g.save();g.translate(f.x,f.y);
 g.globalAlpha*=Math.min(1,(1-u)*3.2);
 if(f.type==='reapingArc'){
  const phantom=f.kind==='phantom';
  const end=f.angle+f.sign*f.half*(2*(reduced?1:1-(1-u)**3)-1);
  const start=f.angle-f.sign*f.half;
  const traveling=end-(end-start)*u*u;
  g.globalAlpha*=phantom?.43:f.kind==='shadow'?.65:.94;
  // Concentric bevels highlight the outer fifth, matching edge detection.
  arc(g,r*.9,traveling,end,'#8238d642',r*.2);
  arc(g,r*.8,traveling,end,'#ac7aff9c',1);
  arc(g,r*.97,traveling,end,deep,9);
  arc(g,r*.982,traveling,end,'#8238d6',5);
  arc(g,r*.992,traveling,end,shine,3);
  arc(g,r,traveling,end,white,1.5);
  g.save();g.rotate(end);
  scythe(g,r*.83,0,1.18*f.sign,r*.41,false,false,u*4);
  g.restore();
  if(!reduced)for(let i=0;i<(phantom?4:14);i++){
   const a=traveling+(end-traveling)*i/14,d=r*(.8+.14*cos(i*4.3)+u*.1);
   quill(g,cos(a)*d,sin(a)*d,a-u*2,9+i%4*4,3,i%3===0);
  }
 }else if(f.type==='counterCut'){
  for(const side of [-1,1]){
   g.save();g.scale(side,1);
   for(let i=0;i<4;i++){
    g.fillStyle=[deep,'#8238d6',shine,white][i];
    const h=(1-u)*(23-i*6);
    g.beginPath();g.moveTo(0,-h);g.lineTo(r,0);g.lineTo(0,h);g.fill();
   }
   for(let i=0;i<8;i++)quill(g,18+u*(i+1)*17,sin(i*4)*u*75,u*3,19,4,i%2===0);
   g.restore();
  }
 }else if(f.type==='crowDive'&&f.target){
  const dx=f.target.x-f.x,dy=f.target.y-f.y,bend=f.side*48*sin(u*PI);
  const a=Math.atan2(dy,dx);
  const x=dx*u-sin(a)*bend,y=dy*u+cos(a)*bend;
  g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(dx*.5-sin(a)*f.side*96,dy*.5+cos(a)*f.side*96,x,y);
  g.strokeStyle='#ad6aff75';g.lineWidth=2;g.stroke();
  crow(g,x,y,39,u*11,a+PI*.5);
 }else if(f.type==='retribution'||f.type==='shadowField'||f.type==='ravenRise'){
  const d=f.type==='shadowField'?r:f.type==='ravenRise'?r*(1-(1-u)**3):r*(1-u*.64);
  arc(g,d,0,tau,shine,2);g.fillStyle='#39166548';g.fill();
  for(let i=0;i<16;i++){
   const a=i*tau/16+(reduced?0:u*2);
   quill(g,d*cos(a),d*sin(a),a+.25,15,3,i%4===0);
  }
 }else if(f.type==='hunterCut'||f.type==='greatScythe'){
  const a=(f.side||1)*(reduced?.6:-2.1+4*u);
  arc(g,r*.83,a-2.5,a,'#7334cf88',r*.25);
  arc(g,r*.96,a-2.5,a,shine,3);
  scythe(g,0,0,a,Math.min(350,r*1.63),false,true,u*3);
 }else if(f.type==='featherstep'){
  for(let i=0;i<11;i++){
   const x=(f.tx-f.x)*i/10,y=(f.ty-f.y)*i/10;
   quill(g,x,y+8*sin(i*4)+u*12,.4+i*.95+u,19,4,i%3===0);
  }
 }else if(f.type==='shadowCrescent'){
  g.rotate(f.angle);g.translate((1-Math.abs(2*u-1))*r,0);
  if(u>.5)g.scale(-1,1);
  for(let i=0;i<4;i++){
   g.translate(-5,0);
   arc(g,31,-1.38,1.38,[white,shine,'#8238d6',deep][i],i*2+2);
  }
 }else if(f.type==='corvusTrail'){
  quill(g,0,u*14,f.angle+u*1.9,14*(1-u),3);
  g.fillStyle=shine;
  for(let i=0;i<3;i++)g.fillRect(u*sin(i*2)*11,u*(4+7*i),2,2);
 }
 g.restore();
}
