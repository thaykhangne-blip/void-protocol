import {facet,glint,halo,ramp} from '../gemArt.js';
import {ink,wine,blood,red,coral,rose,pearl,eye,pinion,star} from './crimsonSigil.js';

const {sin,cos,PI}=Math;
const tau=PI*2;

// A pair of red sickles sweeps inward around a window of dark sky.
// The second and third eyes sit on the widening outside of each horn.
function crown(g,t,tier){
 const tip=10-tier*1.6,top=-48-tier*2+1.4*sin(t);
 const shell=ramp(g,27,top,20,10,coral,blood,'#420921',red,ink);
 g.beginPath();g.moveTo(10,14);
 g.bezierCurveTo(22,-6,16,-16,tip,top);
 g.bezierCurveTo(22,top+14,29,-41,33,-12);
 g.quadraticCurveTo(36,0,10,14);
 g.fillStyle=ink;g.fill();
 g.beginPath();g.moveTo(16,4);
 g.bezierCurveTo(38,-23,16,-28,tip,top);
 g.bezierCurveTo(23,top+15,32,-36,32,-13);
 g.quadraticCurveTo(32,-3,16,4);
 g.fillStyle=shell;g.fill();
 g.beginPath();g.moveTo(18,4);
 g.bezierCurveTo(33,-19,12,-31,tip,top);
 g.bezierCurveTo(15,-32,40,-23,18,4);
 g.fillStyle=red;g.fill();
 facet(g,coral,tip,top,18,-38,24,-29,17,-35);
 facet(g,pearl,tip,top,18,-38,16,-39);
 facet(g,blood,23,-19,30,-44-tier*2,31,-24,27,-9);
 facet(g,red,25,-21,30,-44-tier*2,29,-24);
 facet(g,rose,30,-44-tier*2,29,-32,27,-26);
 if(tier){
  g.save();g.translate(23,-26);g.rotate(1.15);
  eye(g,0,0,8.6,.93+.07*cos(t));g.restore();
 }else star(g,23,-26,3.3,coral);
 if(tier>=3){
  g.save();g.translate(14,-40);g.rotate(.94);
  eye(g,0,0,5.8);g.restore();
 }
 glint(g,28,-16+5*sin(t),1.7+cos(2*t),rose);
}

function plumage(g,t,tier){
 const fan=sin(t)*3;
 // Long black pennants and their ivory lining sweep below the stone.
 g.save();g.translate(3,11);
 g.rotate(1.39+.06*cos(t));
 pinion(g,42+tier*1.8,13,-12+fan);
 g.rotate(-.23);
 pinion(g,37+tier*1.4,9,-11+fan,true);
 g.restore();
 if(tier>=2){
  g.save();g.translate(17,9);
  g.rotate(.88+.08*sin(t-.5));
  pinion(g,36,12,-8+fan);
  pinion(g,27,6,-6+fan,true);
  g.restore();
 }
 // Each feather hinges at the shoulder. Successive tips lag the leader.
 const count=tier>=3?5:tier?4:3;
 for(let i=count-1;i>=0;i--){
  const sway=sin(t-i*.53);
  g.save();g.translate(11,6+i*1.6);
  g.rotate(-.39+.17*i+.091*sway);
  const length=42+tier*2-i*1.6;
  pinion(g,length,16-i*.9,-14+3.1*sway,i===count-1);
  if(i===0&&tier>=2){
   g.translate(length*.59,-5);g.rotate(-.31);
   eye(g,0,0,8+.6*tier,.86+.12*cos(t));
  }
  g.restore();
 }
 if(tier===4){
  g.save();g.translate(19,-1);g.rotate(-.81+.06*sin(t));
  pinion(g,54,15,-11);
  eye(g,35,-5,7.5);
  g.restore();
 }
 // Bright collar and a split seam that points to the central eye.
 g.save();g.translate(5,9);g.rotate(.28+.04*cos(t));
 pinion(g,32,11,-6,true);
 pinion(g,21,7,-5);
 g.restore();
}

function aureole(g,t,tier){
 const r=39+2*tier;
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  g.beginPath();g.arc(0,-2,r,-1.48,1.23);
  g.strokeStyle='#f9133970';g.lineWidth=3;g.stroke();
  g.strokeStyle=coral;g.lineWidth=1;g.stroke();
  if(tier>=3){
   g.beginPath();g.arc(0,-2,r+4,-1.28,.82);
   g.strokeStyle=wine;g.lineWidth=1;g.stroke();
  }
  const a=-1+.45*sin(t);
  glint(g,r*cos(a),-2+r*sin(a),3,rose);
  g.restore();
 }
}

function heart(g,t,tier){
 // Silver rails lead into a long garnet keel. Its white tips frame
 // the eye even on the smallest combat copy.
 const enamel=ramp(g,-8,-25,7,40,rose,blood,ink,red,wine);
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  facet(g,ink,0,-29,12,-12,30,-10,19,12,0,46);
  facet(g,enamel,0,-27,13,-10,27,-9,17,10,0,43);
  facet(g,red,0,-25,8,-11,22,-6,0,-10);
  facet(g,pearl,0,-24,6,-12,13,-9,5,-10);
  facet(g,ink,0,42,0,11,18,6,9,18);
  facet(g,pearl,0,34,10,14,24,5,15,17,8,21);
  facet(g,rose,0,34,9,19,18,14,8,21);
  facet(g,red,0,40,0,13,6,16);
  facet(g,pearl,0,32,0,14,2,17);
  g.restore();
 }
 const beat=sin(t*2);
 halo(g,0,0,26,'#f70932');
 eye(g,0,0,24+tier*.85,.96+.04*beat,true,t);
 glint(g,-5+sin(t)*2,-6,1.5+cos(t),pearl);
 const y=-33-tier*2+1.5*cos(t);
 star(g,0,y,5+tier,red);
 star(g,0,y,3+tier*.72);
 if(tier>=3){
  facet(g,rose,0,-59,2,-52,0,-46,-2,-52);
  glint(g,0,-52,1.7+sin(t),red);
 }
 star(g,0,47+2*sin(t),4+tier*.55,red);
 star(g,0,47+2*sin(t),2.2,pearl);
}

export function drawCrimsonFrame(g,t,evolved,tier=evolved?3:0){
 g.save();g.translate(64,64);
 halo(g,0,-1,57,'#af0828');
 if(tier>=2)aureole(g,t,tier);
 if(tier===4){
  // The final halo opens into a fan behind the crown and lower vanes.
  for(let side=-1;side<=1;side+=2){
   g.save();g.scale(side,1);
   for(let i=0;i<9;i++){
    const a=-1.29+i*.319;
    const reach=50+(i%2?3:9)+1.2*sin(t+i);
    g.save();g.rotate(a);
    facet(g,blood,37,-5,reach,0,37,5);
    facet(g,rose,43,-1,reach,0,38,1);
    g.restore();
   }
   g.restore();
  }
 }
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  crown(g,t,tier);
  plumage(g,t,tier);
  g.restore();
 }
 heart(g,t,tier);
 g.restore();
}

// Loose, diamond-shaped motes drift independently of the banked body.
export function drawCrimsonCrest(g,tier,time){
 for(let side=-1;side<=1;side+=2){
  g.save();g.scale(side,1);
  for(let i=0;i<tier;i++){
   const a=time*1.9+tau*i/tier;
   const x=37+tier*1.4+2*cos(a),y=-30+20*i+3*sin(a);
   const r=1.5+.75*cos(a)+tier*.27;
   star(g,x,y,r,red);
   star(g,x,y,r*.58);
  }
  g.restore();
 }
}
