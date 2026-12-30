// Ember's mantle is painted behind the moving topaz. One unit is about
// one pixel in the loadout. Keep the cuts broad enough for a 40 px pilot.
import {facet} from '../gemArt.js';

const {sin,cos,PI}=Math;
const coal='#600f25',ruby='#c41715',red='#ff3c13',flame='#ff8516',gold='#ffce42',ivory='#fff7bd';

// A pinion tapers in two directions. Move the tip and the inside barb
// separately so that the long feathers trail the beat of the wing.
function pinion(g,x,y,tx,ty,width,wave,lit){
 const dx=tx-x,dy=ty-y,len=Math.hypot(dx,dy);
 g.save();
 g.translate(x,y);
 g.rotate(Math.atan2(dy,dx));
 g.scale(len/48,width/12);
 const bend=3+wave;
 facet(g,coal,-4,0,9,-10,24,-10,40,-5,49,-bend,37,6,17,10,6,8);
 facet(g,ruby,-3,0,8,-9,23,-9,39,-4,48,-bend,33,6,14,9);
 facet(g,red,0,-2,12,-9,26,-8,36,-4,48,-bend,28,4,13,5);
 facet(g,lit?gold:flame,0,-2,12,-9,26,-8,36,-4,48,-bend,26,-1,13,3);
 facet(g,lit?ivory:gold,0,-2,12,-9,26,-8,35,-4,18,-6);
 facet(g,ivory,6,-2,18,-5,25,-4,14,-2);
 facet(g,flame,10,5,27,-1,22,4,42,-1,20,7);
 facet(g,gold,17,7,32,1,27,5,39,1);
 facet(g,ivory,31,-2,48,-bend,39,-1);
 g.restore();
}

function fireBlade(g,t){
 const h=sin(4*t)*2;
 // A forked, upswept saber with a cool dark ridge down the middle.
 facet(g,coal,11,26,26,1,24,-21,34,-47+h,38,-26,44,-33,45,-6,37,14,24,25);
 facet(g,ruby,13,24,27,1,25,-20,34,-47+h,37,-20,43,-30,44,-6,36,13,24,23);
 facet(g,red,17,21,28,1,25,-19,34,-47+h,32,-18,36,-8,43,-30,40,1,31,15);
 facet(g,flame,17,21,28,1,26,-19,34,-47+h,30,-19,36,-6,29,12);
 facet(g,gold,17,21,28,1,26,-19,34,-47+h,29,-18,32,-3);
 facet(g,ivory,22,14,28,1,26,-19,34,-47+h,28,-18,30,0);
 facet(g,gold,29,16,38,-3,43,-27,42,-4,37,8);
 facet(g,flame,35,19,48,-1,45,11);
}

function diadem(g,t,full){
 const h=full?63:57;
 for(let i=-2;i<=2;i++){
  const shaft=h-Math.abs(i)*4+1.3*sin(t*3+i);
  g.save();g.rotate(i*.30);
  facet(g,ruby,-7,-29,0,-shaft,7,-29,0,-32);
  facet(g,flame,-5,-34,0,-shaft,5,-34,0,-37);
  facet(g,ivory,-4,-40,0,-shaft,0,-39);
  g.restore();
 }
 facet(g,flame,-26,-41,0,-34,26,-41,17,-29,0,-25,-17,-29);
 facet(g,gold,-26,-41,0,-34,26,-41,14,-34,0,-30,-14,-34);
 facet(g,coal,0,-54,9,-43,0,-32,-9,-43);
 facet(g,gold,0,-53,8,-43,0,-33,-8,-43);
 facet(g,red,0,-51,6,-43,0,-35,-6,-43);
 facet(g,ivory,0,-51,0,-41,-5,-43);
}

export function drawEmberCrest(g,tier,t){
 const full=tier===4;
 for(let side=-1;side<=1;side+=2){
  g.save();g.scale(side,1);
  const beat=sin(t*3.4),sway=sin(t*3.4-.65);
  if(full){
   // The wide second fan opens below the first. Leave sky between tips.
   pinion(g,18,15,47,44+beat*4,8,sway,false);
   pinion(g,21,13,63,32+sway*4,9,beat,true);
   pinion(g,24,10,71,15+sway*4,9,sway,false);
   pinion(g,9,23,20+5*sway,60,7,beat,true);
  }
  if(tier>=2){
   const spread=full?7:0;
   for(let i=0;i<3;i++){
    const lag=sin(t*3.4-i*.4);
    pinion(g,18,10-i*5,55+spread+i*5,(full?1:11)-i*27+lag*6,10+i,lag*2,i===2);
   }
   pinion(g,20,1,45+spread,(full?-62:-54)+beat*5,10,beat,true);
   // A dark notch under each quill breaks up the orange at small sizes.
   facet(g,coal,21,9,33,-14,46+spread,-21+beat*5,35,-10);
   facet(g,ivory,21,9,32,-15,46+spread,-21+beat*5,35,-13);
  }
  if(tier===1)fireBlade(g,t);
  else pinion(g,13,15,31,-36+beat*4,7,beat,true);
  g.restore();
 }
 if(tier>=3)diadem(g,t,full);
 if(full){
  const tip=61+2*sin(3*t);
  facet(g,ruby,0,25,13,38,0,tip,-13,38);
  facet(g,gold,0,29,9,39,0,tip,-9,39);
  facet(g,red,0,32,6,40,0,53,-6,40);
  facet(g,ivory,-6,40,0,53,0,tip,-9,39);
  for(let i=0;i<6;i++){
   const a=i*PI/3+t*.65,x=68*cos(a),y=50*sin(a);
   g.save();g.translate(x,y);g.rotate(a+t);
   facet(g,ruby,-5,-3,0,-6,5,0,-1,6,-5,2);
   facet(g,gold,-4,-2,0,-6,4,0,-1,5);
   facet(g,ivory,-4,-2,0,-6,1,1);
   g.restore();
  }
 }
 for(let i=0;i<3*tier;i++){
  const u=(t*.68+i*.382)%1;
  const x=(i%2?1:-1)*(tier===1?43:tier===4?59:51)+4*sin(t*4+i);
  const y=28-79*u,h=sin(PI*u)*(4+i%4);
  facet(g,i%3?gold:ivory,x,y,x-1.8,y-h*.4,x+2*sin(t*5+i),y-h,x+1.8,y-h*.4);
 }
}
