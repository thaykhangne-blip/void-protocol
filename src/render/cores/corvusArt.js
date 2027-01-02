// The portrait strip and Nevermore share the same serpent. The live
// orbiters use a much smaller silhouette with no gradients or sampling.
import {facet as cut,glint,halo,ramp} from './gemArt.js';

const {cos,sin,PI}=Math;
const black='#080419',ink='#15092d',plum='#421367',violet='#8426d0',lilac='#c994ff';
const ice='#fff2ff',blue='#887dff',mist='#dec9ff',rose='#fc5bce',gold='#f5be79',ivory='#fff2bf';

export function scaleShard(g,x,y,a,len,w,bright=false){
 g.save();g.translate(x,y);g.rotate(a);
 cut(g,bright?gold:lilac,-len*.56,0,0,-w,w,-w*.77,len*.44,0,0,w);
 cut(g,bright?plum:ink,-len*.45,0,0,-w*.74,len*.36,0,0,w*.77);
 cut(g,bright?rose:violet,-len*.43,0,len*.36,0,0,w*.77);
 cut(g,bright?ivory:mist,0,-w,w,-w*.77,len*.33,0,0,-w*.46);
 g.restore();
}

// Draw the slit and both banks together. The tips stay in place as the
// center pulls apart, so a nearly closed tear reads as a single incision.
export function seam(g,x,y,a,h,w,pulse=1){
 g.save();g.translate(x,y);g.rotate(a);
 for(const side of [-1,1]){
  g.save();g.scale(side,side);
  const k=w*pulse;
  cut(g,'#8210b969',0,-h,k*1.64,-h*.18,k*1.18,-h*.23,k*.76,h*.29,0,h);
  cut(g,'#ae237f',0,-h,k*.92,-h*.15,k*.67,-h*.18,k*.52,h*.23,0,h);
  cut(g,black,0,-h,k*.74,-h*.1,k*.49,-h*.17,k*.36,h*.23,0,h,-.4,0);
  cut(g,'#914afa',0,-h*.93,k*.79,-h*.12,k*.68,-h*.1);
  cut(g,ice,0,-h,k*.92,-h*.15,k*.54,-h*.42);
  g.restore();
 }
 if(w>20){
  // Fine lavender fault lines are reserved for the full-size portal.
  for(const side of [-1,1]){
   g.save();g.scale(side,side);
   const k=w*pulse;
   cut(g,lilac,0,-h,k,-h*.29,k*.93,-h*.36,k*1.42,-h*.01,k*.85,-h*.39,k*.99,-h*.23);
   cut(g,rose,k*.67,-h*.18,k*.53,h*.21,k*.23,h*.54,k*.47,h*.19);
   cut(g,ice,k*.23,h*.54,k*.44,h*.17,k*.37,h*.39);
   g.restore();
  }
  fissure(g,w*1.12,h*.74,'#601492');
 }
 fissure(g,w*.67,h*.61,rose);
 fissure(g,w*.32,h*.49,ice);
 g.restore();
}

// Curves are chained cubic Beziers with a radius at each knot. Sample
// the two edges from one tangent so plates follow the bend of the spine.
function coil(g,knots,t,armor){
 const points=[];
 for(let j=0;j<knots.length-1;j+=3){
  const [a,b,c,d]=knots.slice(j,j+4);
  for(let i=j?1:0;i<=16;i++){
   const u=i/16,v=1-u;
   const pos=k=>v*v*v*a[k]+3*v*v*u*b[k]+3*v*u*u*c[k]+u*u*u*d[k];
   const slope=k=>v*v*(b[k]-a[k])+2*u*v*(c[k]-b[k])+u*u*(d[k]-c[k]);
   const dx=slope(0),dy=slope(1),r=a[2]*v+d[2]*u,len=Math.hypot(dx,dy)||1;
   points.push({x:pos(0),y:pos(1),nx:-dy/len,ny:dx/len,r});
  }
 }
 function band(lo,hi,color){
  g.beginPath();
  for(const p of points)g.lineTo(p.x+p.nx*p.r*lo,p.y+p.ny*p.r*lo);
  for(let i=points.length-1;i>=0;i--){
   const p=points[i];g.lineTo(p.x+p.nx*p.r*hi,p.y+p.ny*p.r*hi);
  }
  g.fillStyle=color;g.fill();
 }
 band(-1.09,1.09,black);
 band(-1,1,lilac);
 band(-.88,.9,ink);
 band(-.86,-.35,'#5723aa');
 band(-.79,-.65,'#965bfa');
 band(.36,.9,'#681858');
 band(.73,.94,armor?gold:rose);
 // Fixed positions along the curve keep the same scales and gold
 // bands attached as the neck flexes. Only the reflection travels.
 for(let i=1;i<points.length;i+=2){
  const {x,y,r,nx,ny}=points[i];
  if(r<2)continue;
  const jewel=armor&&i%14===1;
  g.save();g.translate(x,y);g.rotate(Math.atan2(-nx,ny));g.scale(r,r);
  cut(g,jewel?gold:'#351062',-.96,-.74,.06,-.89,.49,-.26,.11,.64,-.83,.74,-.36,-.14);
  cut(g,jewel?'#7b3854':black,-.8,-.63,0,-.79,.36,-.25,.04,.52,-.6,.59,-.18,-.17);
  cut(g,jewel?ivory:'#7d40cd',-.79,-.63,0,-.79,-.18,-.17);
  cut(g,jewel?gold:'#86237d',-.6,.59,-.18,-.17,.04,.52);
  const flash=.5+.5*cos(i*.31+t);
  g.globalAlpha*=flash*flash;
  cut(g,ice,-.55,-.71,.02,-.87,.25,-.54,-.05,-.68);
  g.restore();
 }
}

// The live cast uses flat facets and a four-point glint. Reserve the
// gradient paints for the cached portrait strip.
function head(g,x,y,angle,t,tier,live=false){
 g.save();g.translate(x,y);g.rotate(angle);
 // Forked tongue, lower jaw and paired ivory fangs.
 const flick=.5+.5*cos(t),tip=33+11*flick,dy=7+4*sin(t*2);
 cut(g,rose,19,5,33,dy-1,tip+4,dy-3,tip,dy,tip+3,dy+4,33,dy+1);
 cut(g,lilac,-14,1,18,5,23,8,10,11,-6,10);
 cut(g,plum,-12,0,21,7,9,10,-6,9);
 cut(g,black,-9,-5,25,-1,23,5,8,8,-6,5);
 for(const x of [14,21]){
  cut(g,ivory,x-3,2,x+1,3,x,9,x-3,13,x-2,8);
  cut(g,gold,x-3,2,x-1,4,x-3,12);
 }
 cut(g,lilac,-19,-4,-9,-12,6,-11,24,-6,28,0,26,4,8,4,-5,9,-17,6);
 cut(g,live?ink:ramp(g,-9,-12,1,7,'#a256ff','#39106e',black,'#601452'),-18,-4,-9,-11,6,-10,23,-5,27,0,25,3,7,3,-5,8,-16,5);
 cut(g,'#6532bd',-14,-5,-8,-11,6,-10,21,-5,6,-6,-1,-3);
 cut(g,gold,-17,-6,-5,-6,10,-2,6,-.3,-9,-2);
 cut(g,ice,-8,-11,6,-10,15,-7,1,-9);
 cut(g,'#ab70ee',14,-5,23,-5,27,0,20,-2);
 cut(g,gold,8,2,26,1,25,3,8,3,-3,7);
 cut(g,black,19,-2,23,-2,22,0);
 // A golden hood wraps the cheek and runs back into the neck.
 cut(g,gold,-23,-12,-9,-7,-3,1,-6,7,-10,10,-6,1,-11,-5);
 cut(g,ivory,-23,-12,-9,-7,-7,-4);
 cut(g,rose,-15,-4,-9,-2,-9,5,-12,2);
 g.save();g.translate(5,-2);g.scale(1,1-.86*Math.max(0,cos(t-3))**42);
 if(!live)halo(g,0,0,10,rose);
 cut(g,rose,-7,-3,1,-3,7,0,1,4,-4,2);
 cut(g,ivory,-6,-2,1,-2,7,0,0,3,-3,2);
 cut(g,black,0,-3,2,0,1,3,-.3,0);
 g.restore();
 if(tier>0){
  const h=14+tier*1.6;
  cut(g,gold,-17,-h,-7,-12,-5,-h-2,0,-11,9,-h+2,4,-9,-8,-8);
  cut(g,plum,-13,-h+3,-6,-10,-5,-h+1,0,-10,5,-h+5,1,-9,-7,-9);
  scaleShard(g,-5,-13,-PI/2,10,3,true);
  if(live){
   g.save();g.translate(-5,-h);fissure(g,4,6,ivory);g.restore();
  }else if(tier>=3)glint(g,-5,-h,3,ivory);
 }
 g.restore();
}

// A continuous tail emerges behind the jewel, crosses its lower point
// and curves up to the head.
function guardian(g,t,tier){
 const a=sin(t),b=cos(t),x=65+4*a,y=26+2*b;
 g.save();
 coil(g,[[12+5*b,57+8*a,0],[1,95],[104,118],[106+4*b,66,10],
  [108+4*b,45],[90,38+4*a],[69,42+4*a,8]],t,tier>=2);
 gem(g,t,tier);
 coil(g,[[105+4*b,69,9],[103,98+3*a],[28,117-3*a],[24+3*a,72,12],
  [21+3*a,43],[39,23+2*b],[x,y,9]],t,tier>=1);
 head(g,x,y,.08+.075*a,t,tier);
 g.restore();
}

// The larger apparition unfolds in an S above the player. Its tail
// stays anchored to the tear while the neck extends on release.
export function drawSovereign(g,t,rise,strike){
 const a=sin(t),b=cos(t),x=14+6*a+strike*31,y=-9-46*rise+28*strike+3*b;
 coil(g,[[0,30,0],[12+8*b,67],[86,40],[52+5*a,15,8],
  [31,1],[-49-6*a,39],[-50-6*a,1,11],
  [-51-6*a,-19],[-41+4*b,y-10],[x,y,11]],t,true);
 g.save();g.translate(x,y);g.scale(1.32,1.32);
 head(g,0,0,.19+.09*a+.42*strike,t,4,true);
 g.restore();
}

// Kept separate from the neck so the rift pulses inside the stone.
function gem(g,t,tier){
 g.save();g.translate(65,65+1.7*sin(t));
 halo(g,0,0,45,violet);
 const w=23+tier,h=30+tier;
 cut(g,black,0,-h-4,w+4,-6,w,10,0,h+7,-w,10,-w-4,-6);
 cut(g,tier?gold:lilac,0,-h-2,w+2,-6,w-2,10,0,h+5,-w+2,10,-w-2,-6);
 cut(g,ramp(g,0,-h,0,h,ice,violet,ink,'#c226a0',rose),0,-h,w,-6,w-4,9,0,h+2,4-w,9,-w,-6);
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  cut(g,'#351157',0,-h,w,-6,12,-10);
  cut(g,'#ae76ff',0,-h,12,-10,0,-16);
  cut(g,blue,w,-6,w-4,9,13,2);
  cut(g,'#ffaae4',w-4,9,0,h+2,12,12);
  cut(g,ice,0,-h,w,-6,14,-12);
  cut(g,ink,0,-h+5,15,0,0,h-4,-1,0);
  g.restore();
 }
 halo(g,0,0,21,rose);
 seam(g,0,0,.07,34,12,1+.12*sin(t));
 fissure(g,20,7,ice);
 glint(g,-17,-10,3+sin(t),ice);
 g.restore();
}

export function drawCorvusFrame(g,t,evolved=false,tier=evolved?3:0){
 g.save();
 halo(g,64,66,63,'#510b84');
 seam(g,64,64,.28,66,19,.93+.07*cos(t));
 if(tier>=2){
  for(const s of [-1,1]){
   g.save();g.translate(64,64);g.scale(s,s);
   coil(g,[[48+6*sin(t),-36,0],[74,-6],[54,47],[3,44+2*sin(t),5]],t,true);
   g.restore();
  }
 }
 guardian(g,t,tier);
 if(tier>=3)for(const s of [-1,1]){
  g.save();g.translate(64,64);g.scale(s,1);
  seam(g,47,7+3*cos(t),s*.21,22,7);
  scaleShard(g,35,39+3*sin(t),1.06,16,5,true);
  g.restore();
 }
 if(tier===4){
  g.save();g.translate(64,113);
  cut(g,gold,-38,-7,-13,-5,0,12,13,-5,38,-7,9,-10,0,-3,-9,-10);
  scaleShard(g,0,0,PI/2,20,7,true);glint(g,0,0,3,ivory);
  g.restore();
 }
 g.restore();
}

export function drawCorvusCrest(g,tier,time){
 const t=time*PI*1.5;
 for(let i=0;i<6;i++){
  const a=i*PI/3+.14*sin(t),d=44+tier;
  g.beginPath();g.arc(0,0,d,a-.44,a+.44);
  g.lineWidth=tier===4?1.8:1;g.strokeStyle=tier>=3?gold:lilac;g.stroke();
  scaleShard(g,d*cos(a),d*sin(a),a,5+tier*1.5,2+tier*.42,tier>=2);
  if(tier===4)seam(g,40*cos(a),40*sin(a),a+PI/2,15,4);
 }
}

export function serpent(g,x,y,w,t,angle=0){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(w/40,w/40);
 const a=sin(t)*6;
 g.beginPath();g.moveTo(-22,5+a);
 g.bezierCurveTo(-12,-12-a,-3,13+a,7,-5);
 g.lineTo(10,2);g.bezierCurveTo(1,15+a,-11,-7-a,-22,5+a);
 g.fillStyle=ink;g.fill();g.strokeStyle=lilac;g.lineWidth=1.6;g.stroke();
 cut(g,rose,16,1,24,-1,21,1,24,4);
 cut(g,gold,2,-4,10,-8,19,-4,21,1,12,3,5,1);
 cut(g,plum,4,-4,10,-7,18,-4,20,0,13,2,5,0);
 cut(g,ice,8,-4,16,-2,12,0);
 cut(g,ivory,14,1,17,1,15,6);
 g.restore();
}

export function drawFuneralIcon(g){
 // A split obsidian crystal. Both vanes meet at the bright crescent seam.
 g.save();g.translate(64,64);g.rotate(.64);
 const face=ramp(g,-16,-18,17,18,'#b4a1ff','#6723bd',ink,'#8545e9');
 cut(g,lilac,2,-69,14,-28,12,-18,18,-7,11,19,6,23,-3,69,-15,28,-12,14,-19,3,-12,-28);
 cut(g,face,2,-66,13,-28,11,-18,17,-7,10,18,5,23,-3,66,-14,28,-11,14,-18,3,-11,-28);
 // Leave distinct dark and light planes when scaled down to the satellite.
 cut(g,ramp(g,0,-52,0,3,ink,'#2d145d',black,'#6f28a7'),2,-65,4,-21,-10,3,-12,-25);
 cut(g,'#542391',2,-64,-4,-32,-11,-27);
 cut(g,blue,-11,-27,-4,-32,-6,-16,-12,-9);
 cut(g,plum,2,-65,13,-28,4,-21);
 cut(g,'#a46aff',2,-65,8,-36,13,-28);
 cut(g,violet,4,-21,11,-18,17,-7,9,-10,-10,3);
 cut(g,ramp(g,-5,1,13,11,'#7823cb',ink,black,'#432c93'),-10,3,9,-10,16,-6,10,16,1,23);
 cut(g,'#392278',9,-10,16,-6,10,16,8,6);
 cut(g,'#a067ff',16,-6,10,18,5,23,8,9);
 cut(g,ramp(g,-10,9,-1,59,'#3c0c7d','#8932ed',plum,black),-10,3,1,23,-3,65,-14,28);
 cut(g,'#9053ff',-10,3,-6,25,-14,28);
 cut(g,ramp(g,-14,28,-3,65,ice,blue,plum),-14,28,-6,25,-3,65);
 cut(g,ink,1,23,5,23,-3,65);
 cut(g,ice,-19,3,-12,-28,-15,-3,-10,3,-14,9);
 cut(g,ice,2,-69,4,-23,2,-19,1,-29);
 cut(g,mist,4,-21,13,-28,6,-19);
 cut(g,mist,17,-7,11,19,9,17);
 cut(g,ice,-3,69,-6,25,-4,32);
 // Reflections along the fracture and the two separated splinters.
 halo(g,-6,2,22,violet);
 cut(g,lilac,5,-25,-6,3,2,26,-12,3);
 cut(g,ice,4,-21,-8,3,1,23,-11,3);
 cut(g,ice,-9,3,9,-10,2,-3);
 cut(g,'#dfc9ffa6',-14,28,-5,24,1,23,-7,26);
 cut(g,'#cfbcffb0',-11,-27,-4,-32,3,-21,-4,-31);
 cut(g,'#b4afffb5',-4,-30,-4,-13,-6,-10);
 cut(g,'#b4afffb5',1,23,7,5,8,4);
 cut(g,ice,-3,69,6,23,3,32);
 for(const [x,y] of [[-2,-24],[-8,-8],[6,-5],[4,9],[-9,18],[-4,37]]){
  g.fillStyle=mist;g.fillRect(x,y,1.3,1.3);
 }
 glint(g,-9,3,6,ice);glint(g,8,-37,3,mist);
 for(const s of [-1,1]){
  g.save();g.scale(s,s);g.translate(24,9);
  cut(g,lilac,2,-14,4,-3,-3,11,-2,0);
  cut(g,violet,2,-14,1,-2,-3,11,4,-3);
  cut(g,ice,2,-14,-2,0,0,1);
  g.restore();
 }
 g.restore();
}

export function drawCorvusImpact(g,u){
 g.save();g.translate(40,40);g.globalAlpha*=1-u;
 halo(g,0,0,35,violet);
 // The impact strip is baked once. A dark incision behind the light
 // spine keeps contact readable on both pale shields and dark hulls.
 g.rotate(-.68);
 const reach=5+30*(1-(1-u)**3);
 for(const side of [-1,1]){
  g.save();g.scale(side,side);
  cut(g,ink,-3,-5,reach,-9*u,2,6);
  cut(g,lilac,-3,-4,reach,-9*u,2,4);
  cut(g,ice,0,-2,reach,-9*u,0,2);
  scaleShard(g,reach*.36,3+u*16,.54+u,14-8*u,3.6,true);
  scaleShard(g,-reach*.5,4+u*9,.93+u,12-5*u,3);
  g.restore();
 }
 glint(g,0,0,10*(1-u),ice);
 g.restore();
}

// Pull each corner towards the center, leaving four long, fine points.
function fissure(g,w,h,color){
 g.beginPath();g.moveTo(0,-h);
 for(const s of [1,-1]){
  g.bezierCurveTo(s*.036*w,-s*.11*h,s*.09*w,-s*.033*h,s*w,0);
  g.bezierCurveTo(s*.09*w,s*.033*h,s*.036*w,s*.11*h,0,s*h);
 }
 g.fillStyle=color;g.fill();
}

const corvusRift={
 haze:'#47086caf',abyss:'#070216',fold:'#710c6095',bank:'#37126d98',
 shadow:'#0a061e',slate:'#11062ec7',ridge:'#b189ff98',mid:'#26215f',
 fleck:'#a985e9',stone:'#100927',filament:'#873defc4',streak:'#9852ff',
 shard:'#ad84ff',core:'#170d35',edge:'#6257b3',glint:'#dec9ff',
 outer:'#703ae0',inner:'#b024bb',hot:'#ff87ff',white:'#fff9ff',
 star:'#f2e5ff'
};
const sirenRift={
 haze:'#077d9faf',abyss:'#02081a',fold:'#1169ae95',bank:'#00648398',
 shadow:'#03122a',slate:'#081e39c7',ridge:'#86efff98',mid:'#144168',
 fleck:'#7cdeef',stone:'#021128',filament:'#09c4eec4',streak:'#33efff',
 shard:'#6cfcff',core:'#061734',edge:'#178cba',glint:'#bffbff',
 outer:'#078ade',inner:'#0adedf',hot:'#70ffff',white:'#f2ffff',
 star:'#eaffff'
};

// The origin is fixed in the arena. The seam opens vertically, the
// horizontal tear follows, then the two edges pull back into the star.
// No screen-wide flash or per-frame gradient is needed on the pixel layer.
export function drawCorvusRift(g,fade,v,phase=0,id='corvus'){
 const p=id==='siren'?sirenRift:corvusRift;
 const u=1-fade,reduced=v.reduced;
 const open=Math.min(1,u/.16);
 const close=Math.min(1,fade/.47);
 const bloom=reduced ? .64 : (1-(1-open)**3)*close;
 const height=reduced?42:34+45*bloom+6*sin(PI*u);
 const width=reduced?28:12+50*bloom;
 const time=reduced?0:v.time*5+phase;
 g.globalAlpha*=Math.min(1,fade*3.6)*(reduced ? .68 : 1);
 v.glow(g,id,0,0,width*2.6,height*1.8,.36);
 v.glow(g,id,0,0,width*2.45,68,.56);
 // A black fissure with a blue-violet penumbra stays visible on top of
 // bright planets. The pointed ends are always upright, even on diagonals.
 fissure(g,width*1.18,height*1.07,p.haze);
 fissure(g,width,height,p.abyss);
 if(!reduced){
  for(const side of [-1,1]){
   g.save();g.scale(side,side);
   // Sheared banks on either side of the tear. Offset the two halves
   // so the tip of each fracture is distinct from the one opposite it.
   for(let j=0;j<2;j++){
    g.save();
    if(j)g.rotate(PI*.5);
    const l=j?height:width;
    for(const edge of [-1,1]){
     g.save();g.scale(1,edge);
     const q=sin(time+edge*2+side+j),h=(j?9:15)*bloom*(1+.14*q);
     const ridge=l*(.41+.11*cos(time*.83+edge*2-side+j));
     // Two torn ridges with short luminous cuts between their folds.
     cut(g,p.fold,0,0,10,h*1.23,16,h*(1.27+q*.22),13,h*.77,l*.63,h*(.91+.2*q),l*.57,h*.47,l*1.07,h*.4,l*.76,0);
     cut(g,p.bank,0,0,3,h*1.56,l*.34,h*(1+.21*q),l*.27,h*.7,l*.69,h*.68,l*.57,h*.25,l*1.15,0);
     cut(g,p.shadow,0,-1,0,h,l*.32,h*(1+.13*q),l*.26,h*.65,l*.64,h*.51,l*.49,h*.3,l*1.15,0);
     cut(g,p.slate,l*.17,h*.44,ridge,h*(.9+.32*q),ridge-5,h*.49,ridge+12,h*.4,ridge+6,h*.23,l,h*.1,l*.3,-1);
     cut(g,p.ridge,ridge-8,h*.67,ridge,h*(.86+.32*q),ridge-2,h*.52);
     cut(g,p.mid,l*.19,h*.64,l*.49,h*.47,l*.38,h*.29,l*.79,h*.23,l*.48,h*.09);
     g.fillStyle=p.fleck;
     g.fillRect(ridge-2,h*1.24,1.5,1.5);
     g.fillStyle=p.stone;
     g.fillRect(ridge+6,h*.85,2.2,2.2);
     cut(g,p.filament,0,0,l*.29,h*.44,l*.23,h*.23,l*.65,h*.09,l*.54,0);
     cut(g,p.streak,0,0,l*.36,h*.21,l*.25,h*.08,l*.71,0);
     g.restore();
    }
    g.restore();
   }
   // Lift small chunks out of the dark rim, then draw them back in.
   for(let i=0;i<9;i++){
    const k=(i*7%9)/9;
    const a=time*.64+i*2.4+side*.9;
    const x=(22+41*k+5*sin(a))*bloom;
    const y=(i%2?-1:1)*(9+29*(1-k)+7*cos(a))*bloom;
    const s=(i%3?1.3:4.2)*bloom;
    cut(g,p.shard,x-s,y-s,x+s*.68,y-s*1.5,x+s,y+s,x-s*1.2,y+s*.4);
    cut(g,p.core,x-s,y-s,x+s*.5,y-s*.82,x+s,y+s,x-s*1.2,y+s*.4);
    if(i%3===0){
     cut(g,p.edge,x-s,y-s,x+s*.5,y-s*.82,x-.1*s,y+.2*s);
     g.fillStyle=p.glint;g.fillRect(x+5,y-1,1.6,1.6);
    }
   }
   g.restore();
  }
 }
 v.glow(g,id,0,0,width*1.65,18,.46);
 v.glow(g,id,0,0,14,height*1.65,.51);
 const pulse=reduced?1:.98+.06*cos(time*2);
 fissure(g,width*.75,height*.79,p.outer);
 fissure(g,width*.54,height*.49,p.inner);
 fissure(g,width*.48*pulse,height*.4*pulse,p.hot);
 fissure(g,width*.34*pulse,height*.29*pulse,p.white);
 cut(g,p.star,-width*.49,0,0,-1.1,width*.49,0,0,1.1);
 cut(g,p.star,0,-height*.42,1.1,0,0,height*.42,-1.1,0);
 v.glow(g,id,0,0,32,32,.67);
}

// Two tears open in time with a swing or Perfect Counter.
export function drawCorvusPose(g,p,tier,r,time){
 const matriarch=p.path==='Raven Matriarch';
 const swing=p.wingTime>0?sin(p.wingTime/.38*PI):0;
 const open=p.counterFlash>0?sin(PI*p.counterFlash/.36):swing;
 if(!open&&!matriarch)return;
 g.save();g.scale(r/64,r/64);
 g.globalAlpha*=matriarch?.78:Math.min(1,4*open);
 for(const s of [-1,1]){
  g.save();g.scale(s,1);
  seam(g,52+26*open,3*cos(time*4),.24+.46*open,28+31*open,9+tier,1+open);
  g.restore();
 }
 g.restore();
}
