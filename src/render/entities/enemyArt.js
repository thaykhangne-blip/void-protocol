import {specialists} from '../../modes/patrols.js?v=1';
import {paintSprite} from '../spriteCache.js';
import {ink,joint,steel,edge,silver,white,poly,box,mirror,bolt,core} from './hullPixels.js';
import {grandFrame} from '../../modes/titans.js?v=4';
import {grandHulls} from './titanArt.js?v=4';

// Pixel-scale hulls are assembled once at load. Each joint is drawn at its
// animated position, so small silhouettes and their highlights stay crisp.
const tau=2*Math.PI;
const foundries=[
 ['#461c38','#932e37','#f15b35','#ffaf4c','#ffe583'],
 ['#142854','#32519b','#568de0','#70e8ff','#d4fbff'],
 ['#152e40','#19615b','#43bc73','#acfa6d','#faffaf'],
 ['#31184e','#62329b','#b36af0','#ff69c4','#ffd1f6'],
 ['#121109','#4a4122','#9d8b48','#e2d17c','#fff4a9']
];

function canvas(w,h){
 const c=document.createElement('canvas');
 c.width=w;c.height=h;
 c.getContext('2d').imageSmoothingEnabled=false;
 return c;
}

function paintFrame(image,i,frames,paint){
 const side=image.height,g=image.getContext('2d');
 g.save();g.translate(side*i,0);
 g.beginPath();g.rect(0,0,side,side);g.clip();
 g.translate(side/2,side/2);
 paint(g,tau*i/frames);
 g.restore();
}

function sheet(side,frames,paint){
 const image=canvas(side*frames,side);
 return paintSprite(image,()=>{
  for(let i=0;i<frames;i++)paintFrame(image,i,frames,paint);
 });
}

// Each world's armor has a different silhouette: vent blades, split ice
// fins, articulated thorn leaves, or separated void shards.
function armor(g,w,p,lift){
 const [shade,base,mid,bright,hot]=p;
 if(w===0){
  poly(g,ink,3,1,5,-6,13,-12+lift,11,-4,14,-5,11,3,5,6);
  poly(g,base,4,0,6,-5,12,-10+lift,9,-2,12,-3,10,2,6,5);
  poly(g,mid,4,0,7,-5,12,-10+lift,8,-1);
  poly(g,bright,5,-2,12,-10+lift,8,-3);
  box(g,hot,9,-1,1,3);
 }else if(w===1){
  poly(g,ink,4,3,6,-8,10,-14+lift,11,-5,15,-8,13,1,8,6);
  poly(g,mid,5,2,7,-8,10,-12+lift,10,-3,14,-6,12,1,8,5);
  poly(g,bright,5,2,7,-8,10,-12+lift,8,-3);
  poly(g,silver,8,2,14,-6,11,1);
  poly(g,base,6,2,10,-6,9,3);
  box(g,white,8,-9+lift,1,3);
 }else if(w===2){
  poly(g,ink,3,1,4,-7,11,-12+lift,10,-6,15,-6,13,1,7,6);
  poly(g,base,4,1,5,-6,10,-10+lift,9,-4,14,-5,12,1,7,5);
  poly(g,mid,4,2,5,-6,10,-10+lift,8,-3,14,-5,8,2);
  poly(g,bright,4,2,5,-5,10,-10+lift,7,-4);
  box(g,hot,10,-3,2,2);box(g,bright,12,-4);
 }else if(w===4){
  // Tall hooked vanes catching the last light of the disk.
  poly(g,ink,3,4,5,-7,14,-14+lift,11,-4,14,2,9,10,8,3);
  poly(g,mid,4,3,6,-6,13,-12+lift,10,-3,13,2,9,8,9,2);
  poly(g,shade,5,2,7,-5,11,-9+lift,9,-2,12,2,10,5,9,1);
  poly(g,bright,5,1,6,-6,13,-12+lift,8,-5);
  box(g,hot,11,-10+lift,1,3);box(g,hot,12,1,1,2);
 }else{
  poly(g,ink,3,3,4,-8,14,-11+lift,9,-5,11,-2,6,4);
  poly(g,base,4,2,5,-7,13,-10+lift,7,-4,10,-2);
  poly(g,bright,4,-5,5,-7,13,-10+lift,8,-6);
  poly(g,mid,9,2,14,-6+lift,13,1,9,6);
  box(g,hot,12,-2+lift,1,3);box(g,bright,6,-11-lift,2,2);
 }
 box(g,shade,4,0,2,2);
}

// Weapons, locomotion and cockpit proportions identify each combat role.
function drone(g,role,world,t){
 const p=foundries[world], [shade,base,mid,bright,hot]=p;
 const lift=Math.round(Math.sin(t)*2),open=Math.round(Math.cos(t)*1.5);
 const heavy=role==='tank'||role==='warden';
 const w=heavy?8:role==='runner'?4:6;
 mirror(g,()=>{
  const flame=3+Math.round((1+Math.sin(t*2))*2);
  box(g,base,2,6,3,flame);box(g,bright,3,6,1,flame-1);
  g.save();
  if(role==='hunter'){g.translate(1,0);g.scale(1,-1);}
  if(role==='runner')g.translate(-3,-1);
  if(role==='artillery')g.translate(0,4);
  if(role==='tank')g.translate(0,3);
  armor(g,world,p,lift);g.restore();
  if(role==='rammer'){
   poly(g,ink,0,1,6,1,4,12,0,16);
   poly(g,mid,0,2,5,2,3,11,0,15);
   poly(g,hot,0,5,2,8,0,14);
   box(g,steel,8,-7,3,14);box(g,bright,9,0,2,7);
  }else if(role==='chaser'||role==='hunter'){
   const reach=role==='chaser'?11:14;
   poly(g,ink,4,0,11,-1,10+open,7,5,reach,6,5);
   poly(g,mid,6,1,10,0,9+open,6,5,reach-1,7,4);
   poly(g,hot,7,5,9+open,5,5,reach-1);
  }else if(role==='tank'){
   box(g,ink,6,-6,8,14);box(g,base,7,-5,6,12);
   box(g,mid,7,-4,5,8);box(g,hot,7,-5,5,1);
   box(g,shade,7,1,6,2);box(g,bright,8,1,3);
   box(g,steel,9,6,3,3);box(g,edge,9,6,1,3);
  }else if(role==='shooter'||role==='artillery'){
   const x=role==='shooter'?6:9,y=role==='shooter'?0:-3;
   box(g,ink,x,y,5,12+open);box(g,steel,x+1,y+1,3,10+open);
   box(g,silver,x+1,y+1,1,8+open);box(g,bright,x+1,y+10+open,3,2);
   box(g,base,x,y+5,5,3);box(g,hot,x,y+5,4);
   if(role==='artillery'){
    box(g,ink,1,-13,5,9);box(g,mid,2,-12,3,8);box(g,hot,2,-11,1,6);
   }
  }else if(role==='warden'){
   box(g,bright,2,-12-lift,5,1);box(g,bright,7,-11-lift,3);
   box(g,ink,10+open,0,4,8);box(g,bright,11+open,1,2,6);
   box(g,hot,11+open,2,1,4);
  }else{
   poly(g,bright,0,1,3,3,1,11,0,14);
   box(g,hot,6,-6,1,7);
  }
  // Cockpits have distinct outlines at combat scale. A ball turret,
  // helmet, racing spine and shield plate should read even without color.
  if(role==='shooter'){
   poly(g,ink,0,-7,4,-6,7,-2,6,5,2,8,0,8);
   poly(g,steel,0,-6,4,-5,6,-2,4,5,0,7);
   box(g,edge,1,-5,3,2);
   return;
  }
  if(role==='runner'){
   poly(g,ink,0,-14,5,-2,4,5,0,15);
   poly(g,base,0,-12,4,-2,3,5,0,13);
   poly(g,mid,0,-11,3,-2,0,10);
   poly(g,hot,0,-9,2,-2,0,3);
   box(g,white,0,-2,1,4);
   return;
  }
  if(role==='hunter'){
   poly(g,ink,0,-6,9,-10,6,-1,3,8,0,11);
   poly(g,base,0,-4,8,-8,4,1,0,10);
   poly(g,bright,0,-3,7,-7,2,1,0,6);
   box(g,ink,1,-2,3,2);box(g,white,1,-1,2);
   return;
  }
  if(role==='warden'){
   poly(g,ink,0,-11,9,-3,8,4,0,13);
   poly(g,bright,0,-9,8,-3,7,4,0,11);
   poly(g,shade,0,-7,6,-2,6,3,0,9);
   box(g,hot,0,-11,1,3);
   return;
  }
  // Beveled mask and armored jaw.
  poly(g,ink,0,-8,w-2,-8,w+1,-3,w,4,3,8,0,8);
  poly(g,base,0,-7,w-2,-7,w,-2,w-1,4,2,7,0,7);
  poly(g,mid,0,-7,w-2,-7,w,-2,0,0);
  poly(g,hot,0,-7,w-2,-7,w-1,-4,w-3,-5,0,-6);
  poly(g,shade,0,0,w,-3,w-1,3,0,6);
  box(g,ink,0,-2,w,4);
  box(g,bright,0,0,w-2,1);box(g,white,2,-1,Math.max(1,w-3));
  box(g,edge,1,4,2,1);box(g,mid,0,5,2,2);
 });
 if(role==='warden'||role==='artillery')core(g,0,0,4,base,hot);
 else if(role==='shooter'){core(g,0,0,5,shade,mid);box(g,hot,-2,-1,4,3);box(g,white,-1,-1,2,2);}
 else if(role==='tank'){
  box(g,steel,-4,-10,8,4);box(g,silver,-3,-10,6,1);
  box(g,ink,-3,2,6,6);box(g,edge,-2,3,4,4);
  box(g,shade,-1,3,2,4);
 }
}

const coal='#431831',red='#9e2831',flame='#ff5426',gold='#ffb83c',sun='#fff38a';
const blue='#164679',teal='#0ea7b3',ice='#65efff';
const hinge='#343c58',rim='#f3f6ed';

// Each wing has a shoulder, an elbow and three spars. The outer joint
// lags the inner joint on the upstroke, stretching the plasma sails.
function wing(g,t){
 const s=Math.sin(t),bend=Math.sin(t-.75);
 const ex=37+Math.round(5*s),ey=-34-Math.round(13*s);
 const x=72+Math.round(4*bend),y=-46-Math.round(17*bend);
 const tip=y+48+Math.round(7*s);
 poly(g,ink,11,-12,ex,ey-6,x+2,y-3,x-3,tip,50,tip-8,40,tip+6,18,19);
 poly(g,coal,12,-9,ex,ey,x,y+2,x-5,tip-3,49,tip-11,39,tip+2,19,16);
 for(let i=0;i<3;i++){
  const endX=x-5-i*14,endY=tip+(i===1?-11:i===2?4:-3);
  poly(g,red,ex,ey,endX+3,endY,endX-9,endY-6);
  poly(g,flame,ex+1,ey+2,endX+1,endY-2,endX-6,endY-10);
  poly(g,gold,ex,ey+1,endX-2,endY-8,endX-6,endY-13);
  poly(g,ink,ex-1,ey+1,endX+2,endY-5,endX,endY+7,endX-5,endY-5);
  poly(g,steel,ex,ey,endX+1,endY-5,endX,endY+4,endX-2,endY-6);
  poly(g,edge,ex,ey,endX+2,endY-6,endX,endY-1);
 }
 poly(g,ink,ex-10,ey+1,ex-3,ey-9,x+4,y-5,x-6,y+10,ex+5,ey+5);
 poly(g,steel,ex-4,ey-3,ex-2,ey-7,x+1,y-3,x-7,y+6,ex+3,ey+3);
 poly(g,silver,ex-3,ey-4,ex-2,ey-7,x+1,y-3,x-10,y+1);
 poly(g,flame,ex+7,ey-1,x-6,y+4,ex+5,ey+3);
 poly(g,ink,ex-5,ey-2,ex+1,ey-23,ex+4,ey-3);
 poly(g,edge,ex-2,ey-5,ex+1,ey-21,ex+1,ey-4);
 poly(g,ink,7,-11,ex-3,ey-7,ex+7,ey+4,18,6);
 poly(g,steel,9,-10,ex-3,ey-4,ex+4,ey+3,18,2);
 poly(g,silver,11,-10,ex-3,ey-5,ex-1,ey-2,16,-6);
 poly(g,red,15,-6,ex-2,ey+1,ex,ey+4,17,0);
 bolt(g,ex,ey,6,gold);
 for(let i=0;i<3;i++)box(g,white,ex-8-i*4,ey+4+i*4,2,2);
}

function wyvern(g,t){
 const breathe=Math.round(2*Math.sin(t)),snap=Math.round(4*(.5-.5*Math.cos(t)));
 // A tapered chain, with a traveling bend rather than a single pivot.
 for(let i=10;i>=0;i--){
  const x=Math.round((6+i*1.5)*Math.sin(t-i*.28)),y=18+i*5;
  const r=10-Math.floor(i*.65);
  if(i===10){
   poly(g,ink,x-6,y-1,x+4,y-5,x+8,y+8,x,y+5,x-5,y+10);
   poly(g,flame,x-4,y,x+3,y-3,x+6,y+6,x,y+3,x-4,y+8);
   box(g,sun,x,y,2,4);
  }
  poly(g,ink,x-r,y-3,x+r,y-3,x+r,y+3,x,y+7,x-r,y+3);
  poly(g,hinge,x-r+1,y-3,x+r-1,y-3,x+r-1,y+2,x,y+5,x-r+1,y+2);
  box(g,edge,x-r+1,y,2*r-2,1);box(g,flame,x-1,y+2,3,2);
 }
 mirror(g,()=>{
  wing(g,t);
  // Rib plates and paired grasping talons.
  poly(g,ink,0,-19,24,-14,29,6,16,32,0,40);
  poly(g,red,0,-17,22,-12,25,6,13,29,0,37);
  for(let i=0;i<5;i++){
   const x=26-i*3,y=3+i*6;
   poly(g,ink,2,y+4,x,y-5,x-1,y+3,4,y+11);
   poly(g,steel,4,y+4,x-1,y-4,x-3,y+1,6,y+8);
   poly(g,silver,4,y+4,x-1,y-4,x-4,y,7,y+6);
   box(g,flame,x-7,y+4,3,2);
  }
  g.save();g.translate(0,breathe);
  poly(g,ink,19,0,31,-1,43,12,34,27,23,19);
  poly(g,hinge,21,2,30,1,40,12,34,24,25,18);
  poly(g,edge,25,1,31,0,41,12,35,9);
  bolt(g,32,12,6,flame);
  for(let i=0;i<3;i++){
   const x=25+6*i,y=17+(i===1?3:0);
   poly(g,ink,x,y,x+7,y,x+7,y+10,x-4,y+17,x,y+7);
   poly(g,edge,x+1,y+1,x+6,y+1,x+5,y+9,x-2,y+15,x+2,y+6);
   poly(g,white,x+4,y+2,x+6,y+1,x+5,y+8,x-2,y+15);
  }
  g.restore();
 });
 core(g,0,23,9,red,flame);
 g.save();g.translate(0,breathe);
 mirror(g,()=>{
  // Horns, temple armor and vents.
  poly(g,ink,6,-17,11,-34,22,-43,29,-60,29,-34,18,-13);
  poly(g,steel,8,-18,12,-33,23,-43,28,-57,26,-34,16,-14);
  poly(g,silver,8,-18,12,-32,23,-43,28,-57,24,-39,17,-31);
  poly(g,flame,13,-21,24,-37,17,-21);
  for(let i=0;i<3;i++){
   const y=-29+11*i;
   poly(g,ink,14,y+4,33,y-5,29,y+8,18,y+18);
   poly(g,red,16,y+5,31,y-3,27,y+7,18,y+15);
   poly(g,flame,18,y+6,30,y-2,26,y+5,18,y+10);
   poly(g,edge,17,y+5,31,y-4,29,y,19,y+6);
  }
  poly(g,ink,0,-40,9,-27,20,-23,25,-10,20,7,11,19,0,21);
  poly(g,hinge,0,-35,9,-24,19,-21,23,-10,18,6,9,15,0,19);
  poly(g,steel,0,-36,8,-24,17,-21,4,-5,0,-7);
  poly(g,silver,0,-36,5,-25,3,-14,0,-10);
  poly(g,red,0,-30,3,-22,0,-11);
  poly(g,ink,2,-5,22,-17,17,-1,8,4);
  poly(g,flame,4,-4,20,-14,15,-3,7,0);
  poly(g,sun,5,-4,17,-10,12,-4,7,-2);
  poly(g,white,6,-4,13,-7,9,-4);
  poly(g,silver,3,-7,13,-20,23,-20,15,-14);
  poly(g,rim,8,-13,14,-20,22,-20,15,-17);
  poly(g,edge,11,4,20,-2,18,7,9,15);
  box(g,flame,15,4,2,2);
 });
 // Lower jaw pulls away from a molten throat.
 const jaw=17+snap;
 mirror(g,()=>{
  poly(g,ink,0,4,14,6,11,jaw,6,jaw+3,0,jaw+3);
  poly(g,red,0,6,11,8,7,jaw-1,0,jaw+1);
  poly(g,flame,0,9,7,9,5,jaw-3,0,jaw-1);
  poly(g,silver,0,jaw,10,jaw-4,7,jaw+1,0,jaw+2);
  poly(g,white,7,7,12,6,8,16);
  poly(g,rim,5,jaw-1,7,jaw-2,5,jaw-6);
  poly(g,ink,0,-6,7,0,10,7,5,10,0,9);
  poly(g,steel,0,-5,5,0,8,6,3,8,0,7);
  poly(g,silver,0,-5,3,0,6,4,0,3);
  box(g,coal,3,4,3,2);box(g,gold,3,4,1,2);
 });
 box(g,sun,-2,11,4,2+snap);
 g.restore();
}

function leviathan(g,t){
 const lift=Math.round(3*Math.sin(t));
 mirror(g,()=>{
  // Walking legs follow one another from back to front.
  for(let i=0;i<4;i++){
   const a=t-i*1.7,kx=41-i*4+Math.round(Math.cos(a)*4),ky=-8+11*i;
   const foot=ky+18+Math.round(Math.sin(a)*7);
   poly(g,ink,10,ky,kx,ky-10,kx+9,ky,kx+7,foot,kx-5,foot+7,kx,ky+3,13,ky+14);
   poly(g,steel,11,ky+1,kx,ky-8,kx+7,ky,kx+5,foot-1,kx-3,foot+5,kx+2,ky+2,14,ky+11);
   poly(g,edge,15,ky+3,kx,ky-8,kx+6,ky,kx,ky-3,15,ky+8);
   poly(g,ice,kx+7,ky,kx+6,foot-2,kx-3,foot+5,kx+4,foot-4);
   bolt(g,kx,ky,4,ice);
  }
  // Twin vertical mortar stacks.
  for(let i=0;i<2;i++){
   const x=10+i*13,y=-53+11*i+lift;
   box(g,ink,x-6,y,13,39);box(g,steel,x-4,y+2,9,34);
   box(g,edge,x-4,y+2,3,26);box(g,teal,x,y+2,3,15);
   for(let k=0;k<3;k++){
    box(g,joint,x-6,y+3+k*6,13,4);box(g,ice,x-3,y+4+k*6,7);
   }
   box(g,white,x-4,y,9,2);
  }
  // Shoulder hydraulics and split scissor jaws.
  g.save();g.translate(1,-lift);
  poly(g,ink,19,-15,48,-30,65,-18,63,11,41,22,21,3);
  poly(g,steel,20,-12,48,-28,63,-17,61,9,41,19,23,2);
  poly(g,blue,28,-11,48,-23,57,-14,44,13);
  poly(g,ice,28,-13,48,-24,55,-18,46,-20);
  bolt(g,46,-7,9,ice);
  const gap=5+Math.round(5*Math.sin(t+.5));
  poly(g,ink,51,-9,63,-11,76,6,73,29,56+gap,45,57+gap,23,46,10);
  poly(g,blue,53,-7,62,-8,74,8,71,28,58+gap,41,59+gap,23,48,10);
  poly(g,teal,58,-4,61,-7,73,7,70,27,59+gap,40,67,22);
  poly(g,silver,60,-5,62,-7,73,7,71,23,69,11);
  poly(g,ice,65,15,70,17,60+gap,36);
  poly(g,ink,38,5,56,2,57-gap,23,54-gap,39,38,25);
  poly(g,blue,40,6,54,4,55-gap,22,53-gap,34,40,24);
  poly(g,ice,43,7,51,9,52-gap,28,43,18);
  bolt(g,54,8,8,ice);
  g.restore();
  // Sloping carapace, side guns and luminous gills.
  poly(g,ink,0,-38,19,-32,37,-18,31,17,16,32,0,39);
  poly(g,blue,0,-36,18,-29,34,-17,28,16,15,30,0,36);
  poly(g,teal,0,-34,14,-27,27,-21,14,-14,0,-19);
  poly(g,silver,0,-34,15,-28,28,-21,17,-23,0,-30);
  poly(g,steel,14,-14,34,-18,27,12,16,23);
  for(let k=0;k<4;k++){
   const y=-10+6*k;
   poly(g,ink,14,y,30-k,y-5,28-k,y+1,13,y+6);
   poly(g,ice,17,y+1,29-k,y-3,27-k,y,16,y+3);
  }
  poly(g,ink,0,13,22,6,17,25,0,35);
  poly(g,steel,0,16,20,9,15,24,0,31);
  poly(g,silver,0,17,19,10,13,19,0,24);
  box(g,ice,2,24,3,4);box(g,teal,6,22,2,4);
 });
 core(g,0,-1,20,ink,hinge);
 core(g,0,-1,16,steel,blue);
 core(g,0,-1,13,ink,teal);
 core(g,0,-1,10,teal,ice);
 box(g,ink,-3,-9,6,16);box(g,ice,-1,-6,2,10);box(g,white,0,-4,1,6);
 for(let i=0;i<12;i++){
  const a=t+i*tau/12;
  box(g,ice,17*Math.cos(a)-1,17*Math.sin(a)-2,2,2);
 }
}

export const titanFrames=20;
// Patrol silhouettes share the original 32-pixel frame grid and eight poses.
// Each pose moves joints, jaws and light sources independently.
function specialistHull(g,role,t){
 const lift=Math.round(2*Math.sin(t)),open=Math.round(1.5+1.5*Math.cos(t));
 if(role==='leech'){
  for(let i=4;i>=0;i--){
   const x=Math.round(Math.sin(t+i*.8)*i*.95),y=2-3*i;
   core(g,x,y,6-Math.floor(i*.77),ink,'#d92a62');
   box(g,'#ff9099',x-2,y-2,4,2);
  }
  mirror(g,()=>{
   poly(g,ink,3,-4,11,-7,13,0,9,7,5,13,2,14,5,6);
   poly(g,'#bc154b',4,-2,10,-5,11,1,7,6,5,4);
   poly(g,'#ffdb9a',6,4,10,2,4+open,11,2+open,12);
   box(g,white,7,-2,2,3);
  });
  core(g,0,3,4,'#732049','#ff6651');
 }else if(role==='mimic'){
  mirror(g,()=>{
   for(const x of [5,10]){
    const y=x===5?open:-lift;
    poly(g,ink,4,-3,13,-7+y,15,6+y,11,3,8,9+y,4,3);
    poly(g,'#0aa69a',5,0,12,-4+y,13,2+y,10,0,8,6+y);
   }
  });
  box(g,ink,-9,-10,18,21+open);
  box(g,'#008585',-8,-9,16,9);
  box(g,'#78efd4',-7,-8,14,7);
  box(g,white,-1,-8,2,6);box(g,white,-3,-6,6,2);
  box(g,'#ad114d',-7,0,14,6+open);
  box(g,'#21a9a6',-8,6+open,16,4);
  for(let x=-6;x<=6;x+=4){
   poly(g,white,x-1,-1,x+2,-1,x,4);
   poly(g,'#ffdeaf',x,7+open,x+3,7+open,x+1,3+open);
  }
 }else if(role==='collector'){
  mirror(g,()=>{
   poly(g,ink,3,-4,13,-12,15,5,11,12,4,6);
   poly(g,'#a45220',6,-4,12,-9,13,4,10,8,6,4);
   box(g,'#ffad37',9,-5+lift,3,9);box(g,'#fff788',9,-5+lift,2,4);
   box(g,steel,3,6,4,3+open);box(g,'#ffc659',4,9+open,4,2);
  });
  bolt(g,0,-2,8,'#fffadd');
  box(g,'#a23574',-5,-7,10,10);
  core(g,0,-2,4,'#ff7acf','#fff4ff');
  box(g,'#ffd256',-4,5,8,2);
 }else if(role==='stalker'){
  mirror(g,()=>{
   const w=12+lift;
   poly(g,ink,1,-6,w,-14,w-2,-1,15,9,5,5,1,14);
   poly(g,'#513c9c',3,-5,w-2,-10,w-4,0,12,6,5,2,2,9);
   poly(g,'#c591ff',4,-4,w-2,-10,7,-2,12,5,5,0);
   box(g,'#79faff',w-1,-14,2,3);
   box(g,'#8661ff',12,7+lift,2,2);
  });
  poly(g,'#846df6',0,-12,5,-2,0,14,-5,-2);
  poly(g,'#161634',0,-9,4,-1,0,9,-4,-1);
  box(g,'#65fff7',-4,-1,8,2);box(g,white,-1,-3,2,6);
 }else{
  mirror(g,()=>{
   for(let i=0;i<3;i++){
    const y=-9+i*7,a=i===1?lift:-lift;
    poly(g,ink,3,y,10,y-3,15,y+3+a,11,y+8+a,9,y+1,4,y+5);
    poly(g,'#7bb32f',4,y+1,10,y-1,14,y+3+a,12,y+5+a,9,y+1,4,y+4);
    box(g,'#e6ffad',10,y+1+a,2,3);
   }
  });
  poly(g,ink,0,-15,8,-4,6,6,0,14,-6,6,-8,-4);
  core(g,0,-2,7,'#407048','#b3fc54');
  core(g,0,-2,3+Math.floor(open*.5),'#8d125f','#ff78b5');
  box(g,'#e9ff9b',-1,6,2,4);
 }
}

export function buildFleetArt(worlds,schedule){
 const ships=new Map();
 for(const world of worlds)for(const enemy of world.enemies){
  ships.set(enemy.type,sheet(32,8,(g,t)=>drone(g,enemy.role,world.id,t)));
 }
 for(const spec of specialists)ships.set(spec.type,sheet(32,8,(g,t)=>specialistHull(g,spec.role,t)));
 const fleet={ships};
 // Only an encountered boss needs its large strip. Start with one valid
 // pose, then finish the animation a frame at a time while idle.
 const queue=[];
 function bake(){
  const job=queue[0];
  paintFrame(job.strip,job.frame++,titanFrames,job.paint);
  if(job.frame===titanFrames){
   job.publish();
   queue.shift();
  }
  if(queue.length)schedule(bake);
 }
 function boss(name,side,paint){
  let current;
  Object.defineProperty(fleet,name,{enumerable:true,get(){
   if(current)return current;
   if(!schedule)return current=sheet(side,titanFrames,paint);
   current=sheet(side,1,paint);
   const strip=canvas(side*titanFrames,side);
   const job={strip,paint,frame:1,publish:()=>{current=strip;}};
   paintSprite(strip,()=>{
    for(let i=0;i<job.frame;i++)paintFrame(strip,i,titanFrames,paint);
   });
   queue.push(job);
   if(queue.length===1)schedule(bake);
   return current;
  }});
 }
 boss('wyrm',160,wyvern);
 boss('crab',160,leviathan);
 for(const [name,paint] of Object.entries(grandHulls))boss(name,grandFrame,paint);
 return fleet;
}

// Reuse the original firing sockets and animation. Grade a strip only
// when its sentinel is first encountered, preserving transparency.
const paleStrips=new WeakMap();
export function paleHull(strip){
 if(paleStrips.has(strip))return paleStrips.get(strip);
 const out=canvas(strip.width,strip.height),g=out.getContext('2d');
 g.drawImage(strip,0,0);
 const pixels=g.getImageData(0,0,out.width,out.height),data=pixels.data;
 for(let i=0;i<data.length;i+=4){
  if(!data[i+3])continue;
  const light=(data[i]*.3+data[i+1]*.5+data[i+2]*.2);
  data[i]=light*1.18;
  data[i+1]=light*1.06;
  data[i+2]=light*.54+Math.max(0,light-184);
 }
 g.putImageData(pixels,0,0);
 paleStrips.set(strip,out);
 return out;
}

// Lazily generate a matching white silhouette only for hulls that take a hit.
const masks=new WeakMap();
export function flashHull(ctx,image,frame,x,y,size,alpha){
 if(!alpha)return;
 // A hit only needs the current pose, even for 20-frame titan sheets.
 const side=image.height;
 let entry=masks.get(image);
 if(!entry){
  const mask=canvas(side,side);
  entry={mask,frame:-1};
  mask.addEventListener?.('contextrestored',()=>{entry.frame=-1;});
  masks.set(image,entry);
 }
 if(entry.frame!==frame){
  const g=entry.mask.getContext('2d');
  g.globalCompositeOperation='copy';
  g.drawImage(image,side*frame,0,side,side,0,0,side,side);
  g.globalCompositeOperation='source-in';
  box(g,'#fff9dc',0,0,side,side);
  entry.frame=frame;
 }
 ctx.save();ctx.globalAlpha*=alpha;
 ctx.drawImage(entry.mask,x,y,size,size);
 ctx.restore();
}

// Paint just the selected pose for the Codex. Opening a guide never allocates
// the flight atlas or starts background work on unrelated titan frames.
export function paintFieldUnit(canvas,item,pose,media){
 const boss=item.titan&&(grandHulls[item.pattern]||{wyrm:wyvern,crab:leviathan}[item.pattern]);
 const side=boss?(grandHulls[item.pattern]?grandFrame:160):item.art!=null?64:32;
 if(canvas.width!==side){canvas.width=canvas.height=side;}
 const g=canvas.getContext('2d'),t=tau*pose/(boss?20:8);
 g.clearRect(0,0,side,side);g.save();g.translate(side/2,side/2);
 if(boss)boss(g,t);
 else if(item.art!=null&&media.bosses){
  g.drawImage(media.bosses[item.art],(pose%8)*64,0,64,64,-32,-32,64,64);
 }else if(item.signal||item.sun){
  const light=item.color;
  if(item.sun){
   for(let i=0;i<12;i++){
    const a=i*tau/12+t/6;
    box(g,i%2?light:white,Math.cos(a)*13-1,Math.sin(a)*13-1,2,2);
   }
   core(g,0,0,11,'#974b24',light);core(g,0,0,8,ink,ink);
   box(g,ink,-6,-4,12,8);
   box(g,light,-2,-15,4,7);box(g,light,-2,8,4,7);
  }else if(item.id==='fridge'){
   box(g,ink,-10,-14,20,28);box(g,'#2e6881',-9,-13,18,26);
   box(g,'#bce7ef',-8,-12,15,9);box(g,ink,-9,-3,17,2);
   box(g,light,-8,0,15,12);box(g,edge,-6,1,2,7);
   box(g,ink,0,3,5,4);box(g,'#ff72b0',1,4,3,1);
   box(g,'#ff455e',-5,-3,pose%8<3?6:2,1);
  }else if(item.id==='payroll'){
   for(const s of [-1,1]){
    const x=5*s,y=s*Math.round(3*Math.cos(t));
    box(g,ink,x-7,y-9,14,18);box(g,light,x-6,y-8,12,16);
    box(g,'#43357b',x-5,y-7,10,14);box(g,light,x-3,y-4,6,2);
    box(g,white,x-1,y-5,2,10);box(g,light,x-3,y+3,6,2);
   }
  }else if(item.id==='parcel'){
   box(g,ink,-13,-10,26,21);box(g,'#ad4676',-12,-9,24,19);
   box(g,light,-11,-8,22,6);box(g,'#57274f',-12,-2,24,2);
   box(g,'#fcce91',-2,-9,4,19);box(g,white,3,2,6,4);
   box(g,white,-2,-13+Math.round(Math.cos(t)),4,2);
  }else if(item.id==='survey'){
   box(g,ink,-10,-12,20,25);box(g,light,-9,-11,18,23);
   box(g,'#23446e',-8,-10,16,20);box(g,white,-5,-13,10,4);
   for(let i=0;i<3;i++){box(g,i<=pose%4?'#fff584':edge,-6,-6+5*i,3,3);box(g,light,-1,-5+5*i,7,1);}
  }else{
   const rise=Math.round(Math.sin(t));
   mirror(g,()=>{
    for(let i=1;i<=3;i++){
     const x=i*4,y=-6+2*i+rise;
     if(i===3&&pose%8<2)continue;
     box(g,edge,x-1,y,3,12-2*i);
     box(g,light,x-1,y-1,2,10-2*i);
    }
   });
   core(g,0,0,4,ink,light);
   box(g,light,-2,4,4,6);box(g,white,-5,10,10,2);
   box(g,light,-7,12,14,2);
  }
 }else if(item.local)drone(g,item.role,item.sector,t);
 else specialistHull(g,item.role,t);
 g.restore();
}
