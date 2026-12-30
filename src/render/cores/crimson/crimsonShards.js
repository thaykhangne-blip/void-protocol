import {facet,halo,ramp,glint} from '../gemArt.js';
import {eye,star,pinion,ink,wine,blood,red,coral,rose,pearl} from './crimsonSigil.js';

const {sin,cos,PI}=Math;

// The tip stays at the hit position. A black channel separates the rim
// from the second, shorter edge on homing and empowered blades.
export function crescent(g,r,depth,color){
 g.beginPath();g.moveTo(-r*.86,-r);
 g.bezierCurveTo(r*.46,-r*.56,r*.46,r*.56,-r*.86,r);
 g.quadraticCurveTo(r*(1.12-depth),0,-r*.86,-r);
 g.fillStyle=color;g.fill();
}

export function reaver(g,r,t,extra,signature){
 if(extra){
  g.save();g.translate(-r*.41,0);
  crescent(g,r*.83,.55,blood);
  crescent(g,r*.83,.22,rose);
  g.restore();
 }
 crescent(g,r,.96,red);
 crescent(g,r,.82,ink);
 crescent(g,r,.48,blood);
 crescent(g,r,.32,signature?rose:red);
 crescent(g,r,.16,pearl);
 for(const side of [-1,1]){
  const x=-r*(.92+.1*sin(t));
  facet(g,signature?pearl:coral,0,0,x,side*r*.62,-r*.52,side*r*.15);
  if(signature)star(g,-r*.86,side*r,r*.2);
 }
 g.save();g.translate(-.18*r,0);g.rotate(PI/2);
 eye(g,0,0,r*.54);
 g.restore();
}

// Baked strips handle streaks and ordinary contacts. The live blade
// uses the same cut with the current aim, Surge timer and weapon state.
export function drawReaverShot(g,t,signature){
 g.translate(65,40);
 halo(g,-14,0,25,red);
 for(const side of [-1,1]){
  g.save();g.scale(1,side);
  facet(g,blood,-4,3,-61,16+6*sin(t),-28,6);
  facet(g,rose,-14,4,-59,16+6*sin(t),-25,6);
  g.restore();
 }
 reaver(g,28,t,false,signature);
}

export function drawGarnetHit(g,u){
 g.translate(40,40);g.globalAlpha*=1-u*u;
 const d=7+28*(1-(1-u)**3);
 halo(g,0,0,d,red);
 for(let i=0;i<8;i++){
  g.rotate(PI/4);
  const h=(i%2?4:7)*(1-u);
  facet(g,i%2?red:rose,d-h*2,0,d,-h*.43,d+h,0,d,h*.43);
  star(g,d,0,h*.48);
 }
}

// Blood Dividend is a split obsidian shard, with the same garnet eye
// suspended between the two halves on equipment cards and in flight.
export function drawDividendIcon(g){
 g.translate(64,64);
 halo(g,0,0,59,blood);
 g.rotate(.35);
 const ruby=ramp(g,0,-58,0,56,pearl,coral,blood,ink,red,rose);
 for(const side of [-1,1]){
  g.save();g.scale(side,side);
  facet(g,ink,0,-61,19,-14,12,1,-16,2,-10,-32);
  facet(g,ruby,0,-60,16,-13,4,0,-13,-10,-8,-30);
  facet(g,wine,0,-60,9,-18,0,-4,-4,-20);
  facet(g,pearl,0,-60,-6,-21,-11,-11,-8,-34);
  facet(g,red,0,-60,4,-14,0,-9);
  facet(g,coral,14,-28,25,-42,21,-18,13,-8);
  facet(g,ink,15,-24,24,-40,18,-15);
  star(g,26,-18,4,rose);
  g.restore();
 }
 g.rotate(-.35);
 eye(g,0,0,23,1,true);
 glint(g,-9,-5,3,rose);
 glint(g,15,-45,4,rose);
}

// Align each shard with the same radial anchor as the impact pool.
export function drawDividendPiece(g,i,a){
 g.translate(40+25.6*cos(a),40+25.6*sin(a));
 g.rotate(a);
 facet(g,red,-11,0,-2,-5,13,0,-2,5);
 facet(g,ink,-10,0,-2,-4,12,0,-2,4);
 facet(g,rose,-9,0,-1,-4,13,0);
 if(i%2)star(g,0,0,3);
 else eye(g,0,0,6);
}

export function drawCrimsonEmblem(g,index){
 g.save();g.translate(64,64);
 halo(g,0,0,58,blood);
 if(index===0){
  g.rotate(-.62);g.translate(18,0);
  reaver(g,46,0,true,false);
 }else if(index===1){
  for(const side of [-1,1]){
   g.save();g.scale(side,1);
   pinion(g,54,21,-23);
   g.restore();
  }
  facet(g,red,0,-54,35,-13,0,55,-35,-13);
  facet(g,ink,0,-49,31,-13,0,49,-31,-13);
  star(g,0,0,31,red);star(g,0,0,19);eye(g,0,0,14);
 }else if(index===2){
  for(const side of [-1,1]){
   g.save();g.scale(side,1);g.translate(25,0);
   crescent(g,49,.87,red);crescent(g,49,.28,pearl);
   g.rotate(PI/2);eye(g,0,0,14);
   g.restore();
  }
  star(g,0,0,22,red);star(g,0,0,12);
 }else{
  for(const side of [-1,1]){
   g.save();g.scale(side,1);g.translate(9,0);g.rotate(-.32);
   pinion(g,53,24,-20);g.rotate(.65);pinion(g,45,18,-4);
   g.restore();
  }
  star(g,0,0,34,red);
  eye(g,0,0,40,1,true);
 }
 g.restore();
}
