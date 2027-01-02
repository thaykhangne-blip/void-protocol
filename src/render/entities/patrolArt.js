import {ink,joint,steel,edge,silver,white,box,poly,mirror} from './hullPixels.js';

// The first five steps are a metal ramp, the last two the light inside it.
// Coordinates are half-hulls on a 32 px tile. Only the outer joints travel.
const foundries=[
 ['#381229','#771d32','#bd3430','#ff6730','#ffbf59','#ff3729','#fff496'],
 ['#141944','#233779','#3065bb','#50c8fb','#bbf9ff','#fb3466','#fff2bb'],
 ['#0e2632','#134c49','#238455','#6ccf50','#d0f769','#fc6349','#fffa9b'],
 ['#20123f','#49196e','#7b37cc','#ba68fc','#eda4ff','#ff1681','#fff4cd'],
 ['#1f1620','#49302b','#916634','#d6ac52','#fff1a2','#ff651c','#ffffbb']
];

// A bright seam on one edge, a dark return on the other. A sector's
// profile still shows above the shoulders of the heavier units.
function carapace(g,world,p,lift){
 const [shadow,base,mid,light,tip]=p;
 const y=-13+lift;
 switch(world){
  case 0: // Venting furnace spines
   poly(g,ink,3,0,5,-7,14,y,12,-4,15,-6,13,1,7,6);
   poly(g,base,4,0,6,-6,13,y+2,10,-1,14,-4,12,1,7,5);
   poly(g,mid,5,-2,7,-6,13,y+2,9,-3,7,2);
   poly(g,light,6,-5,14,y,9,-5,6,-2);
   box(g,tip,9,-7+lift,2);
   poly(g,light,9,1,14,-4,12,0,9,3);
   box(g,mid,10,-3,1,2);
   break;
  case 1: // Split ice spires
   poly(g,ink,3,1,6,-9,10,y-1,12,-5,16,-9,13,1,7,6);
   poly(g,mid,5,1,7,-9,10,y,10,-2,15,-7,12,1,7,5);
   poly(g,tip,6,-5,10,y,8,-4,6,0);
   poly(g,light,8,-5,10,y,10,-5,7,1);
   poly(g,base,5,1,11,-5,9,2,6,5);
   poly(g,tip,9,2,15,-7,12,-1);
   box(g,light,12,-1,1,2);
   break;
  case 2: // Barbed leaves with an inner vein
   poly(g,ink,3,1,4,-6,12,y,11,-7,16,-7,13,2,6,6);
   poly(g,base,4,1,5,-6,11,y+2,9,-4,15,-6,12,1,6,5);
   poly(g,mid,5,1,6,-6,11,y+2,8,-2,14,-5,10,1);
   poly(g,light,5,-3,6,-7,12,y,8,-6,7,-1);
   poly(g,light,7,2,10,-3,15,-6,10,-1);
   box(g,tip,11,-4,2);box(g,tip,7,-7+lift);
   break;
  case 3: // Fragments float free of the hinge
   poly(g,ink,3,1,4,-9,15,y+1,9,-4,11,-3,7,4);
   poly(g,mid,5,0,5,-8,14,y+2,8,-4);
   poly(g,light,5,-8,14,y+2,8,-6,5,-4);
   poly(g,base,7,-4,12,y+5,8,1,5,3);
   poly(g,light,10,0,15,-6-lift,13,1,9,5);
   poly(g,mid,11,2,15,-6-lift,13,3,9,5);
   box(g,tip,6,-12-lift,2,2);box(g,tip,13,-3-lift);
   break;
  default: // Eclipse hooks, black on the inside
   poly(g,ink,4,3,5,-8,15,y-1,12,-3,15,2,9,10,8,4);
   poly(g,mid,5,2,6,-7,14,y,11,-2,14,2,10,8,9,3);
   poly(g,shadow,6,1,7,-6,12,y+3,9,-1,13,2,10,6,10,2);
   poly(g,light,5,1,6,-7,15,y-1,8,-5);
   poly(g,tip,9,-8,15,y-1,11,-7);
   box(g,tip,12,1,1,2);box(g,light,11,-4,1,2);
 }
 box(g,shadow,5,0,3,3);box(g,mid,6,0,2);box(g,light,7,1);
}

// A recessed, tracking pupil. The bright crescent is deliberately off axis.
function lens(g,x,y,r,p,look){
 const [shadow,base,mid,light,tip,fire,hot]=p;
 // Keep a dark ring even on the smallest (warden) eye.
 for(let i=0;i<r;i++){
  const w=Math.round(Math.sqrt(r*r-(i+.5)**2));
  const iris=Math.max(0,w-2);
  for(const row of [y+i,y-i-1]){
   box(g,ink,x-w,row,w*2);
   if(i<r-1)box(g,row<y?mid:base,x-w+1,row,w*2-2);
   if(i<r-2)box(g,i<2?fire:shadow,x-iris,row,iris*2);
  }
 }
 const h=r-3;
 box(g,hot,x+look-2,y-h,4,2*h);
 box(g,ink,x+look-1,y-h,2,2*h);
 box(g,white,x+look-1,y-1);
 box(g,light,x-r+2,y-r+2,2);
 box(g,tip,x-r+3,y-r+1,2);
 box(g,light,x+r-3,y+1,1,2);
}

// Slanted eye sockets and a split mandible. The crest changes with weight.
function mask(g,p,w){
 const [shadow,base,mid,light,tip,fire,hot]=p;
 poly(g,ink,0,-9,w-2,-8,w+1,-4,w,3,3,8,0,9);
 poly(g,base,0,-8,w-2,-7,w,-3,w-1,2,2,7,0,5);
 poly(g,mid,0,-8,w-2,-7,w,-4,w-2,-3,0,-1);
 poly(g,light,0,-8,w-2,-7,w,-4,w-3,-6,0,-4);
 box(g,tip,0,-8,2);box(g,base,1,-5,1,2);
 poly(g,shadow,0,-1,w,-5,w-1,2,2,6,0,4);
 poly(g,ink,0,-1,w,-4,w-2,1,0,3);
 poly(g,fire,0,0,w-1,-3,w-3,1,1,2);
 poly(g,hot,1,0,w-1,-2,w-3,0,1,1);
 poly(g,mid,2,4,w,0,w-2,5,2,7);
 box(g,light,w-2,2,1,2);box(g,tip,2,5);
 box(g,joint,0,3,1,4);
}

// Each role has its own moving silhouette. The muzzle and eye both fit
// inside the tile, even on the widest frame of the recoil cycle.
function equipment(g,role,p,open,lift){
 const [shadow,base,mid,light,tip,fire,hot]=p;
 switch(role){
  case 'chaser':
  case 'hunter': {
   const hunter=role==='hunter',x=(hunter?13:11)+open,y=hunter?14:12;
   poly(g,ink,3,-1,10,-4,x+1,4,9,y-3,4,y,6,4);
   poly(g,base,5,0,10,-3,x,4,8,y-3,5,y-1,8,4);
   poly(g,mid,5,0,9,-2,x,4,8,6,7,3);
   poly(g,light,6,-1,9,-2,x,4,9,2);
   poly(g,light,8,5,x,4,8,y-3,5,y-1);
   poly(g,tip,8,7,x-1,5,5,y-1);
   box(g,shadow,8,2,2,2);box(g,fire,9,2);
   if(hunter){
    poly(g,ink,0,-5,11,-11+lift,7,-1,3,8,0,12);
    poly(g,base,0,-3,10,-9+lift,6,-1,0,11);
    poly(g,light,0,-2,10,-9+lift,5,-3,0,3);
    poly(g,tip,1,-2,8,-7+lift,5,-3,1,0);
    poly(g,ink,0,1,6,-3,4,2,0,6);
    box(g,fire,1,0,3,2);box(g,hot,2,0,2);
    poly(g,mid,0,3,3,5,0,10);
   }else mask(g,p,6);
   break;
  }
  case 'runner':
   poly(g,ink,0,-15,6,-3,5,4,0,16);
   poly(g,base,0,-13,5,-3,3,5,0,14);
   poly(g,mid,0,-12,4,-2,0,4);
   poly(g,light,0,-12,2,-4,0,-1);
   poly(g,ink,0,-2,5,-5,3,1,0,5);
   box(g,fire,0,-1,3,2);box(g,hot,1,-1,2);
   poly(g,tip,0,3,2,4,0,13);
   poly(g,light,6,3,10,0,7,8,4,11);
   box(g,tip,7,4,1,2);
   break;
  case 'tank':
   poly(g,ink,5,-7,12,-9,15,-5,15,6,11,10,6,8);
   poly(g,base,6,-6,12,-8,14,-4,14,5,11,9,7,7);
   poly(g,mid,7,-5,12,-7,14,-3,12,3,7,1);
   poly(g,light,7,-5,12,-7,14,-3,11,-5,7,-2);
   box(g,tip,9,-6,3);box(g,shadow,9,-2,4,5);
   for(let y=-2;y<=2;y+=2)box(g,light,9,y,3);
   box(g,steel,9,5,4,2);box(g,edge,9,5,2);
   box(g,ink,0,-12,4,7);box(g,steel,0,-11,3,5);box(g,edge,0,-11,2);
   mask(g,p,8);
   box(g,ink,0,3,3,6);box(g,steel,1,4,2,4);box(g,silver,1,4,1,2);
   break;
  case 'shooter':
  case 'artillery': {
   const heavy=role==='artillery',x=heavy?9:7,y=heavy?12-open:10+open;
   if(heavy){
    poly(g,ink,0,-10,7,-15,7,-2,0,5);
    poly(g,mid,1,-9,6,-13,6,-4,1,0);
    box(g,light,4,-11,2,6);box(g,tip,5,-11,1,4);
    box(g,shadow,2,-8,1,4);
   }
   box(g,ink,x-1,-3,6,y+4);
   box(g,steel,x,-1,4,y);box(g,edge,x,0,1,y-2);
   box(g,joint,x+2,0,1,y);box(g,base,x-1,-2,6,6);
   poly(g,mid,x-1,0,x+2,-4,x+5,-1,x+4,4,x,2);
   poly(g,light,x-1,0,x+2,-4,x+4,-1,x+2,-2,x,2);
   box(g,tip,x+1,-2);box(g,shadow,x,3,4);
   box(g,ink,x-1,y-3,6,4);box(g,steel,x,y-3,4);
   box(g,fire,x,y-1,4);box(g,hot,x+1,y-1,2);
   if(!heavy){
    poly(g,ink,0,-6,5,-10,6,-5,0,-2);
    poly(g,mid,0,-5,4,-9,5,-5,0,-3);
    box(g,light,3,-8,1,2);
    poly(g,mid,0,5,6,3,4,8,1,10);
    box(g,tip,3,6);
   }
   if(heavy){
    box(g,light,x+1,4,1,y-8);
    poly(g,base,0,3,5,4,0,12);poly(g,tip,0,5,2,6,0,10);
   }
   break;
  }
  case 'rammer':
   poly(g,ink,3,3,11,-4,14,-1,11,9,8,11,7,4,0,16);
   poly(g,mid,4,2,11,-3,13,-1,9,9,9,2,0,15);
   poly(g,light,8,1,13,-1,9,9);
   poly(g,tip,10,1,12,0,9,8);
   poly(g,base,0,1,7,4,0,15);
   poly(g,light,0,6,4,6,0,15);
   poly(g,tip,0,8,2,8,0,14);
   mask(g,p,7);
   break;
  case 'warden': {
   const x=11+open,y=-12-lift;
   poly(g,ink,x-2,-3,x+3,-7,x+2,5,x-2,10,x-3,3);
   poly(g,mid,x-1,-2,x+2,-5,x+1,4,x-1,8,x-2,2);
   box(g,light,x,-2,1,6);box(g,tip,x,-1,1,3);
   poly(g,ink,0,-12,10,-4,8,6,0,14);
   poly(g,light,0,-10,9,-4,7,5,0,12);
   poly(g,base,0,-8,7,-3,6,4,0,10);
   poly(g,mid,0,6,7,3,0,11);
   box(g,tip,0,9,1,3);box(g,tip,6,-6,2);
   box(g,mid,2,y,6);box(g,tip,2,y,3);box(g,light,8,y+1,2);
   break;
  }
 }
}

export function drone(g,role,world,t){
 const p=foundries[world],lift=Math.round(Math.sin(t)*2),open=Math.round(Math.cos(t)*1.5);
 const plume=3+Math.round((1+Math.sin(2*t))*2);
 mirror(g,()=>{
  box(g,p[1],3,5,2,plume);box(g,p[3],3,5,1,plume-1);
  g.save();
  if(role==='hunter')g.scale(1,-1);
  if(role==='runner')g.translate(-3,0);
  if(role==='artillery'||role==='tank')g.translate(0,3);
  carapace(g,world,p,lift);
  g.restore();
  equipment(g,role,p,open,lift);
 });
 const look=Math.round(Math.sin(t));
 if(role==='shooter')lens(g,0,0,7,p,look);
 if(role==='artillery')lens(g,0,-1,6,p,look);
 if(role==='warden')lens(g,0,0,5,p,look);
}

// Wire Leech. The cabling bends behind the body, the two fangs close
// towards one another, and the inner teeth stay fixed on the jaw.
function leech(g,t,open){
 const wine='#57102e',blood='#bd1743',red='#fa3851',rose='#ff9992';
 for(let i=6;i>0;i--){
  const x=Math.round(Math.sin(t+i*.72)*i),y=-2*i-2,w=5-Math.ceil(i/2);
  box(g,ink,x-w-1,y-1,2*w+2,4);
  box(g,blood,x-w,y,w*2,2);box(g,rose,x-w,y,w);
  box(g,steel,x+w-1,y+1);
 }
 mirror(g,()=>{
  poly(g,ink,0,-6,6,-5,12,-9,13,0,10,6,5+open,13,1+open,15,4,7,0,10);
  poly(g,wine,1,-3,6,-4,11,-7,12,0,8,7,2,7);
  poly(g,blood,3,-2,8,-4,11,-7,10,2,6,6);
  poly(g,red,4,-2,11,-7,7,0);
  poly(g,rose,6,-3,11,-7,8,-3);
  poly(g,ink,3,-1,10,-3,8,1,5,3);
  box(g,red,5,-1,4,2);box(g,white,6,-1,2);
  poly(g,rose,6,5,10,2,8+open,7,2+open,14);
  poly(g,white,7,5,10,3,3+open,13);
  poly(g,blood,0,-5,5,0,4,6,0,9);
  poly(g,red,0,-4,3,0,0,2);
  poly(g,ink,0,0,3,2,2,6,0,8);
  box(g,rose,1,2,1,2);box(g,red,0,5,2);
  box(g,white,2,6,1,3);
 });
}

function mimic(g,lift,open){
 const jade='#085257',green='#13a699',mint='#70f8d7';
 mirror(g,()=>{
  poly(g,ink,5,-5,13,-9+lift,15,6+lift,11,3,8,10,3,2);
  poly(g,jade,7,-3,12,-6+lift,14,4+lift,11,0,9,6);
  poly(g,mint,9,-4,12,-6+lift,13,-2+lift,11,-3+lift,9,0);
  box(g,green,10,-2+lift,1,4);
  poly(g,ink,0,-13,5,-13,5,-10,9,-10,10,-7,10,8+open,7,11+open,0,11+open);
  box(g,green,0,-12,4,1);box(g,steel,4,-11,1,2);
  box(g,jade,0,-9,8,9);box(g,green,0,-8,7,7);
  box(g,mint,0,-9,7);box(g,mint,7,-8,1,4);
  box(g,white,0,-8,1,6);box(g,white,1,-6,2,2);
  box(g,ink,4,-4,4,3);box(g,'#ff2951',4,-3,3);box(g,white,6,-3);
  box(g,'#620c35',0,0,8,7+open);
  box(g,ink,0,1,5,4+open);
  box(g,'#e0234b',0,5+open,5,2);
  poly(g,jade,0,6+open,9,4+open,7,10+open,0,10+open);
  box(g,green,0,7+open,7,2);box(g,mint,3,7+open,4);
  for(const x of [0,4]){
   poly(g,white,x,-1,x+3,-1,x+1,x?5:3);
   poly(g,'#ffceb0',x+1,7+open,x+4,7+open,x+3,(x?4:3)+open);
  }
  box(g,edge,8,open,1,3);
 });
}

function collector(g,lift,open){
 const brass='#994420',gold='#f99927',glint='#ffe577';
 mirror(g,()=>{
  poly(g,ink,4,-4,13,-13,15,3,10,11,6,5);
  poly(g,brass,6,-4,12,-10,14,2,10,9,7,4);
  poly(g,gold,8,-5,12,-10,13,0,10,-3);
  poly(g,glint,7,-4,12,-11,11,-7);
  box(g,ink,9,-4,4,9);box(g,gold,10,-3,2,7);
  box(g,glint,10,-1+lift,2,2);box(g,white,10,-1+lift);
  box(g,steel,3,5,4,4+open);box(g,edge,5,6,1,3+open);
  poly(g,gold,3,8+open,7,8+open,7,10+open,2,12+open);
  box(g,glint,3,9+open,2);
  poly(g,ink,0,-12,8,-6,9,2,5,7,0,9);
  poly(g,brass,0,-11,7,-5,8,2,5,6,0,7);
  poly(g,gold,0,-10,7,-5,5,4,0,6);
  poly(g,glint,0,-10,6,-6,0,-7);
  poly(g,ink,0,-8,6,-4,4,3,0,5);
  poly(g,'#a62076',0,-6,5,-3,3,2,0,4);
  poly(g,'#ff57b7',0,-6,5,-3,1,0,0,4);
  box(g,white,0,-4,1,5);box(g,'#ffdde9',1,-3,2);
  box(g,glint,0,5,2);
 });
}

function stalker(g,lift){
 const dark='#391d78',violet='#7341e8',lilac='#da97ff',aqua='#61ffff';
 mirror(g,()=>{
  const w=12+lift;
  poly(g,ink,1,-6,w,-15,w-2,-1,15,10,5,5,1,15);
  poly(g,dark,3,-5,w-1,-12,w-4,0,13,7,5,2,2,11);
  poly(g,violet,3,-4,w-1,-12,7,-1,13,7,5,1);
  poly(g,lilac,4,-5,w-1,-12,7,-4,11,4,5,0);
  poly(g,aqua,4,-4,w-1,-12,7,-5);
  box(g,aqua,w-1,-14,2,2);box(g,violet,w+1,-4,1,3);
  box(g,lilac,11,7+lift,3);box(g,aqua,10,10+lift,2);
  poly(g,violet,0,-13,6,-2,0,14);
  poly(g,lilac,0,-13,4,-4,0,9);
  poly(g,ink,0,-9,5,-1,0,10);
  poly(g,dark,0,3,5,1,0,9);
  poly(g,aqua,0,0,6,-4,4,0,0,2);
  box(g,white,2,-1,2);
  box(g,lilac,0,3,1,3);
 });
}

const parasiteEye=['#2e1529','#395222','#6e9f27','#caff73','#fffacf','#ee2168','#ffb1b4'];
function parasite(g,lift,look){
 const dark='#1c4529',leaf='#649c29',lime='#b6ee48',pale='#f1ffa6';
 mirror(g,()=>{
  for(let i=0;i<3;i++){
   const y=-10+i*7,a=i===1?lift:-lift;
   poly(g,ink,3,y,10,y-3,15,y+2+a,11,y+9+a,9,y+1,4,y+6);
   poly(g,dark,4,y,10,y-2,14,y+2+a,12,y+6+a,9,y+1,4,y+5);
   poly(g,leaf,5,y,10,y-2,14,y+2+a,11,y+2+a,9,y+1,5,y+4);
   poly(g,lime,6,y,10,y-2,14,y+2+a,10,y,6,y+3);
   box(g,pale,10,y-1,2);box(g,lime,12,y+3+a,1,2);
  }
  poly(g,ink,0,-15,8,-6,7,7,2,15,3,7,0,10);
  poly(g,leaf,0,-14,7,-5,5,7,2,12,3,5,0,9);
  poly(g,lime,0,-14,5,-6,1,-9,0,-4);
  poly(g,pale,3,4,6,4,2,12);
  box(g,dark,0,5,2,4);box(g,lime,0,6,1,5);
 });
 lens(g,0,-2,7,parasiteEye,look);
}

export function specialistHull(g,role,t){
 const lift=Math.round(2*Math.sin(t)),open=Math.round(1.5+1.5*Math.cos(t));
 switch(role){
  case 'leech':return leech(g,t,open);
  case 'mimic':return mimic(g,lift,open);
  case 'collector':return collector(g,lift,open);
  case 'stalker':return stalker(g,lift);
  case 'parasite':return parasite(g,lift,Math.round(Math.sin(t)));
 }
}

// Champions use the original painted wings. Their faces sit on the fixed
// center of the sheet, so the eyelids can move independently of the wings.
export function championMask(g,sector,t){
 const [shade,base,mid,bright,tip,fire,hot]=foundries[sector];
 const blink=Math.round(Math.pow(Math.max(0,Math.sin(t)),6));
 mirror(g,()=>{
  if(sector===0){
   // A horn's heated inner edge curls down into the brow.
   poly(g,base,5,-6,15,-14,8,-13,6,-18,16,-14,14,-8);
   poly(g,bright,6,-6,15,-14,13,-9);
   poly(g,tip,7,-7,14,-12,12,-9);
   poly(g,shade,0,6,7,3,0,17);
   poly(g,mid,0,7,5,6,0,14);
   poly(g,hot,3,6,5,5,2,11);
  }else if(sector===1){
   poly(g,shade,2,9,12,-5,8,8,3,15);
   poly(g,mid,3,9,12,-5,7,6,4,13);
   poly(g,tip,5,6,12,-5,8,4);
   poly(g,bright,0,4,4,7,0,18);
   poly(g,tip,0,4,2,6,0,12);
  }else if(sector===2){
   const sway=Math.round(2*Math.cos(t));
   poly(g,shade,1,5,10,-1,9,10,4+sway,16,5,8);
   poly(g,mid,4,6,9,0,8,9,4+sway,16,6,8);
   poly(g,tip,7,6,8,9,4+sway,16);
   poly(g,bright,1,-5,9,-12,6,-5,2,-1);
  }else{
   // The outer eyes float on either side of the beak.
   const y=6+Math.round(Math.cos(t)),r=3-blink;
   poly(g,base,5,5,13,y-5,16,y,11,y+5);
   poly(g,tip,7,y,12,y-r,14,y,11,y+r);
   box(g,ink,11,y-r+1,1,2*r-2);
   box(g,white,10,y-1);
   poly(g,bright,2,5,6,6,1,14);
  }
  poly(g,shade,0,1,9,-5,6,4,1,7);
  poly(g,mid,0,0,8,-6,10,-6,2,2);
  poly(g,tip,1,1,8,-5,6,-2);
  poly(g,ink,1,2,8,-2,5,4,2,5);
  poly(g,sector===2?hot:fire,1,3,7,0,5,3,2,4);
  box(g,hot,3,2,2,2-blink);box(g,white,4,2);
  poly(g,bright,0,0,2,4,0,9);
  if(sector===0){
   poly(g,mid,0,-1,4,-6,0,-13);
   poly(g,hot,0,-2,2,-6,0,-10);
   poly(g,bright,7,7,11,1,14,0,10,3);
  }else if(sector===1){
   poly(g,base,0,0,5,-9,2,-6,0,-18);
   poly(g,tip,0,-2,2,-7,0,-15);
   box(g,bright,9,-1,1,3);
  }else if(sector===2){
   box(g,tip,7,-6,2);box(g,bright,10,-9);
   poly(g,base,0,-2,3,-6,0,-12);
   poly(g,bright,0,-5,2,-7,0,-10);
  }else{
   poly(g,shade,0,-3,4,-8,0,-14);
   poly(g,bright,0,-4,3,-8,0,-13);
   box(g,ink,0,-10,1,5);box(g,white,1,-10);
  }
 });
}

// Sector singularities keep their hollow centers and spinning motes.
// Four claws lock the split corona to the existing wings.
export function corona(g,sector,t){
 const [shade,base,mid,bright,tip]=foundries[sector];
 const reach=Math.round(Math.cos(t));
 mirror(g,()=>{
  for(const sign of [-1,1]){
   const x=[14,11,12,15][sector]+reach,y=sign*[10,15,12,9][sector];
   poly(g,shade,3,sign*6,x,y,9,sign*3,6,sign*2);
   poly(g,mid,4,sign*6,x,y,8,sign*4);
   poly(g,tip,5,sign*5,x,y,8,sign*5);
   poly(g,base,7,0,13,sign*3,8,sign*3);
   box(g,bright,7,sign>0?0:-3,1,3);
   box(g,tip,6,sign>0?3:-5,1,2);
   box(g,mid,2,sign>0?6:-7,3);
  }
 });
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4-t;
  box(g,i%2?tip:bright,Math.cos(a)*6.5,Math.sin(a)*6.5);
 }
}

// The neutral atlas serves training drones and summoned guards. Their
// shorter helmets have different eye lines from the world hulls.
const visors=[1,0,2,0,0,-3,0,0];
export function guardVisor(g,index,t){
 const y=visors[index],lit=Math.cos(t)>.5?'#fff6bc':'#ffb397';
 mirror(g,()=>{
  poly(g,ink,0,y,5,y-3,4,y+1,1,y+3);
  poly(g,'#ff2850',0,y+1,5,y-2,3,y+1,1,y+2);
  box(g,lit,2,y,2);
  poly(g,edge,0,y-1,4,y-4,2,y-1);
  if(index===4||index===6){
   poly(g,ink,1,y+2,5,y+1,2,y+6);
   poly(g,silver,2,y+2,4,y+2,2,y+5);
   box(g,'#fd5068',6,y-4,1,2);
  }
 });
}
