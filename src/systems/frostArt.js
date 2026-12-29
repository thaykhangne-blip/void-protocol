import {facet,glint,halo,ramp} from './gemArt.js';

const {sin,cos,PI}=Math;
const turn=2*PI;
const white='#f6ffff',ice='#baffff',blue='#468aff',edge='#2763b9';

// Six cuts of ice radiate from a hollow setting. Each has a clear bevel,
// a dark internal reflection and a second, much shorter pair of facets.
function spire(g,y,w,h,lit){
 const tip=y-h,knee=y-h*.42;
 facet(g,edge,-w-1,knee,0,tip-1,w+1,knee,0,y+2);
 facet(g,lit?ice:'#80e6fd',0,tip,-w,knee,0,y,w,knee);
 facet(g,'#3696ef',0,tip,0,y,w,knee);
 facet(g,lit?'#69dbff':'#75b6ff',0,tip,1,knee,w,knee);
 facet(g,'#3875d6',-w,knee,0,y,0,knee+2);
 facet(g,lit?white:ice,0,tip,-w,knee,-w*.48,knee-1);
 facet(g,white,0,tip,1,knee,0,knee+3,-1,knee);
 facet(g,'#85f9ff',0,y,w,knee,2,knee+4);
}

export function drawFrostFrame(g,t,evolved){
 g.translate(64,64);
 halo(g,0,0,59,'#296ee0');
 for(let i=0;i<6;i++){
  g.save();
  g.rotate(i*turn/6);
  const pulse=sin(t+i*PI*2/3),h=42+2*pulse+(evolved?3:0);
  // Split tips open away from the spine. Leave sky between adjacent arms.
  for(let side=-1;side<=1;side+=2){
   g.save();
   g.translate(side*3,-24);
   g.rotate(side*(.70+.06*pulse));
   spire(g,1,3.9,evolved?28:22,pulse>0);
   g.restore();
  }
  spire(g,-14,7.4,h,pulse>0);
  facet(g,white,-2,-38,0,-47,0,-35);
  const k=(t/turn+i/3)%1;
  glint(g,-1,-25-31*k,4.2*sin(k*PI)**3,white);
  g.rotate(PI/6);
  // A floating second corona appears on evolution.
  if(evolved)spire(g,-26,5.2,19-pulse*3,true);
  else facet(g,ice,0,-38-pulse*2,2,-33,0,-29-pulse*2,-2,-33);
  glint(g,0,-48-pulse*4,(evolved?2:1.4)*(1-pulse),ice);
  g.restore();
 }
 // Cut sapphire heart, with an alternating hexagonal rim.
 for(let i=0;i<6;i++){
  g.save();
  g.rotate(turn*i/6);
  facet(g,i%2?'#5ae3ff':'#baf8ff',0,-26,22.52,-13,16,-9,0,-18);
  facet(g,i%2?'#bff9ff':'#4777d9',0,-26,16,-9,0,-18);
  facet(g,white,0,-26,22.52,-13,1,-24);
  facet(g,'#0f3475',0,-19,16.5,-9.5,0,1);
  g.restore();
 }
 const gleam=6*cos(t);
 const cut=ramp(g,-9+gleam,-10,10+gleam,13,'#958bff','#1a59c1','#338ffc','#59edff',white);
 facet(g,cut,0,-17,15,-8,15,8,0,17,-15,8,-15,-8);
 facet(g,'#bbffffb0',-15,-8,0,-17,11,-10,-4,-6,-15,4);
 facet(g,blue,0,17,3,5,15,8);
 facet(g,ice,0,-14,5,-3,12,0,4,3,0,14,-4,3,-12,0,-5,-3);
 facet(g,white,0,-12,2,0,0,10,-3,0);
 glint(g,-12,-10,4+2*sin(t),white);
 glint(g,12,11,3-2*sin(t),ice);
}

// Bake the glass shaft, moving refraction and ice dust once. The collision
// point is fixed at the bright spearhead, including on the Stillpoint arrow.
export function drawFrostArrow(g,t,signature){
 g.translate(66,40);
 const sweep=sin(t);
 facet(g,ramp(g,-64,0,-6,0,'#68faff00','#4992ff95','#caffff'),-65,-1,-8,-3,-8,3,-65,1);
 for(let s=-1;s<=1;s+=2){
  const d=s*(signature?13:9);
  facet(g,blue,-12,0,-33,d,-27,s*3,-45,s*2);
  facet(g,ice,-12,0,-33,d,-24,s*4);
  facet(g,white,-4,0,-26,s*4,-42,s*2);
  if(signature){
   facet(g,ice,-22,s*7,-39,s*14,-34,s*9);
   glint(g,-34,s*(10+sweep*2),2+sweep,white);
  }
 }
 g.save();
 g.rotate(PI/2);
 spire(g,23,signature?8:6,31,true);
 g.restore();
 facet(g,white,4,0,-60,-1,-19,1);
 glint(g,-8+6*sweep,0,3+cos(t),ice);
 for(let i=0;i<6;i++){
  const u=(i/6+t/turn)%1;
  glint(g,-10-51*u,(i%2?1:-1)*(3+11*u+cos(t+i)*3),2.6*sin(u*PI),ice);
 }
}

export function drawFrostHit(g,u){
 g.translate(40,40);
 const d=1-(1-u)**3;
 halo(g,0,0,29*(1-u)+1,'#74eaff');
 g.globalAlpha=1-u*u;
 for(let i=0;i<6;i++){
  g.rotate(PI/3);
  const r=(i%2?26:32)*d;
  spire(g,-r*.5,4-3*u,4+r*.47,true);
  glint(g,6,-r*(.8+u*.3),3*(1-u),white);
 }
}
