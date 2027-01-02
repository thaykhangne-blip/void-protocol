// Jointed, hard-edged pixel art. All joint transforms are baked into the
// frame strips, including the moving highlights on the scales and feathers.
import {ink,joint,steel,edge,silver,white,poly,box,mirror,bolt,core} from './hullPixels.js';
import {fangs,pinions} from '../../modes/titans.js?v=4';

const tau=Math.PI*2;
const jade=['#103141','#185159','#25847d','#4fe5ab','#c9ffab'];
const brass=['#542539','#9e4936','#df8632','#ffcb5c','#fff3b1'];
const fire=['#641c37','#b52733','#fd5322','#ffae23','#fff29c'];
const glacier=['#202458','#254da4','#428fe3','#80ecff','#f0ffff'];
const amethyst=['#241449','#512477','#8740bd','#d26dfe','#ffc8ff'];
const alloy=[joint,steel,edge,silver,white];

// A lance with a dark silhouette, offset ridge and two reflective facets.
// Work in pixel space even when the blade points diagonally.
function blade(g,x,y,tx,ty,width,palette,bend=0){
 const [shade,base,mid,light,hot]=palette;
 const dx=tx-x,dy=ty-y,length=Math.hypot(dx,dy)||1;
 const nx=-dy/length,ny=dx/length;
 const ax=x+dx*.32+nx*bend,ay=y+dy*.32+ny*bend;
 const bx=x+dx*.63+nx*bend*.76,by=y+dy*.63+ny*bend*.76;
 function face(color,w,h,k){
  poly(g,color,x,y,ax+nx*w,ay+ny*w,bx+nx*h,by+ny*h,tx,ty,
   bx-nx*k*.7,by-ny*k*.7,ax-nx*k,ay-ny*k);
 }
 face(ink,width+1.5,width*.62+1,width+1.5);
 face(shade,width,width*.62,width);
 face(mid,width-.6,width*.5,0);
 face(base,0,0,width-1);
 poly(g,light,x,y,ax+nx*width,ay+ny*width,bx+nx*width*.54,by+ny*width*.54,tx,ty,bx,by);
 poly(g,hot,ax+nx*width,ay+ny*width,bx+nx*width*.54,by+ny*width*.54,tx,ty);
 poly(g,light,x,y,ax+nx,ay+ny,tx,ty,ax-nx,ay-ny);
}

function spark(g,x,y,color,r){
 box(g,color,x-r,y,2*r+1,1);box(g,color,x,y-r,1,2*r+1);
 box(g,white,x,y);
}

function hinge(g,x,y,r,p){
 core(g,x,y,r,ink,p[0]);
 bolt(g,x,y,r-2,p[3]);
 core(g,x,y,r-3,p[1],p[3]);
}

// Catmull-Rom centerline of the Basilisk. A traveling bend passes from
// the hood to the tail. Each collar follows the local tangent.
function spine(t){
 const points=[[91,15],[73,27],[54,55],[16,63],[-34,57],[-59,28],
  [-43,7],[28,-5],[54,-32],[33,-61],[-20,-65],[-49,-35],[-8,-8],[0,0]];
 for(let i=1;i<points.length-2;i++){
  const a=t+i*.61;
  points[i][0]+=6*Math.cos(a);
  points[i][1]+=6*Math.sin(a);
 }
 const nodes=[];
 for(let i=1;i<points.length-2;i++){
  for(let j=0;j<4;j++){
   const f=j/4;
   function axis(k){
    const a=points[i-1][k],b=points[i][k],c=points[i+1][k],d=points[i+2][k];
    return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*b-a-3*c+d)));
   }
   nodes.push([Math.round(axis(0)),Math.round(axis(1))]);
  }
 }
 return nodes;
}

function serpent(g,t){
 const nodes=spine(t);
 const [tailX,tailY]=nodes[0];
 blade(g,tailX,tailY+5,89,6,5,brass,-3);
 for(let i=0;i<nodes.length-1;i++){
  const [x,y]=nodes[i],dx=nodes[i+1][0]-x,dy=nodes[i+1][1]-y;
  const length=Math.hypot(dx,dy)||1,ux=dx/length,uy=dy/length;
  const r=Math.min(16,6+i*.68);
  const pulse=(i/10+t/tau*2)%1;
  const light=pulse<.22?jade[4]:jade[3];
  function plate(color,back,front,w){
   poly(g,color,x-ux*back,y-uy*back,x-uy*w-ux*3,y+ux*w-uy*3,
    x-uy*w+ux*5,y+ux*w+uy*5,x+ux*front,y+uy*front,
    x+uy*w+ux*5,y-ux*w+uy*5,x+uy*w-ux*3,y-ux*w-uy*3);
  }
  if(i%3===1)blade(g,x,y,x+uy*(r+9)-ux*12,y-ux*(r+9)-uy*12,5,alloy);
  plate(ink,12,17,r+1);
  plate(jade[0],10,15,r);
  plate(steel,9,13,r-1);
  plate(jade[2],7,12,r*.76);
  plate(jade[1],5,10,r*.65);
  // The offset ridges travel along the actual tangent of each scale.
  for(const sign of [-1,1]){
   const u=sign*uy*r,v=-sign*ux*r;
   poly(g,jade[0],x-ux*6,y-uy*6,x+u*.68,y+v*.68,
    x+u*.54+ux*3,y+v*.54+uy*3,x,y);
   box(g,light,x+u*.48-1,y+v*.48-1,2,2);
  }
  box(g,silver,x+uy*(r-2)-2,y-ux*(r-2)-1,4,2);
  box(g,joint,x-uy*(r-3)-2,y+ux*(r-3)-1,4,3);
  box(g,light,x-ux*7-2,y-uy*7-2,4,4);
  if(i%3===1)bolt(g,x,y,4,brass[3]);
 }
 // Swept ears, a split cobra hood, a hinged lower jaw and two fixed fangs.
 const open=Math.round(3-3*Math.cos(t));
 poly(g,ink,-25,-4,25,-4,19,26+open,0,39+open,-19,26+open);
 poly(g,'#561b3c',-18,2,18,2,11,26+open,0,34+open,-11,26+open);
 mirror(g,()=>{
  for(let k=0;k<4;k++){
   const x=45+open-k*3,y=-32+k*19;
   blade(g,10,6,x+9,y,10,k%2?jade:alloy,-4);
   blade(g,10,6,x,y+3,5,jade,-3);
  }
  blade(g,12,-10,37+open,-58,9,brass,-4);
  poly(g,ink,0,-36,26,-28,39,-7,30,17,21,31,14,8,0,14);
  poly(g,steel,1,-32,24,-26,36,-7,27,15,16,5,0,12);
  poly(g,jade[2],0,-31,23,-25,35,-8,15,-17,0,-8);
  poly(g,silver,3,-30,23,-25,32,-12,18,-21);
  poly(g,ink,3,-3,31,-15,21,3,7,7);
  poly(g,jade[3],6,-2,27,-11,18,1,8,3);
  box(g,white,10,-2,6,2);
  poly(g,jade[0],16,-7,20,-8,16,1,14,0);
  poly(g,brass[3],4,-22,18,-22,29,-16,20,-18);
  for(let i=0;i<3;i++)box(g,jade[4],10+5*i,-17+i,3,2);
  bolt(g,29,3,5,brass[3]);
  blade(g,20,4,15,32,6,alloy,-2);
  blade(g,2,34+open,20,12+open,6,jade,2);
  for(let i=0;i<2;i++)blade(g,4+6*i,10,6+6*i,17+i*3,2,brass);
 });
 blade(g,0,14,0,-43,11,jade);
 core(g,0,-16,8,ink,brass[1]);
 core(g,0,-16,5,brass[2],jade[4]);
 box(g,ink,-1,-20,2,8);
 for(const [x,y] of fangs)hinge(g,x,y,6,jade);
}

// Six articulated fans. The large outer plumes trail their hinges and
// each hot inner vane flickers out of phase with the neighboring feather.
function plume(g,t,k,x,y){
 const tips=[[73,-81],[89,-26],[83,40]];
 const [tx,ty]=tips[k];
 const beat=Math.sin(t-k*.82);
 for(let i=5;i>=0;i--){
  const delay=t-k*.82-i*.23;
  const ex=tx+(k===0?i*3:k===1?-i:-i*7)+Math.round(2*Math.cos(delay));
  const ey=ty+i*(k===0?8:7)+Math.round(6*Math.sin(delay));
  blade(g,x-i*2,y+4,ex,ey,6,fire,-5);
  blade(g,x-i*2,y+4,ex-6,ey+1,3,brass,-3);
  const u=(i*.37+t/tau*2+k*.24)%1;
  box(g,u>.6?fire[2]:fire[4],ex+1,ey-6*u,2,2);
 }
 blade(g,5,-4,x+9,y+3*beat,9,brass,6);
 blade(g,11,-2,x+4,y+4*beat,5,fire,-3);
 hinge(g,x,y,8,brass);
 core(g,x,y,4,fire[2],fire[4]);
}

function seraph(g,t){
 // Broken sun disk with a rotating inner rim behind the black mask.
 for(let i=0;i<16;i++){
  const a=i*tau/16,reach=40+Math.round(5*Math.sin(t*2+i));
  const x=Math.cos(a),y=Math.sin(a);
  blade(g,22*x,-42+22*y,reach*x,-42+reach*y,4,i%2?fire:brass);
 }
 for(let i=0;i<164;i++){
  const a=i*tau/164;
  box(g,fire[2],31*Math.cos(a)-2,-44+31*Math.sin(a)-2,4,4);
  box(g,brass[4],31*Math.cos(a)-1,-44+31*Math.sin(a)-1,2,2);
  if(i%8<5)box(g,brass[3],26*Math.cos(a+t),-44+26*Math.sin(a+t),2,2);
 }
 mirror(g,()=>{
  for(let k=2;k>=0;k--)plume(g,t,k,...pinions[k+3]);
  // Falling fire, armored pauldrons and taloned hands.
  for(let i=0;i<5;i++){
   const x=10+i*5+Math.round(6*Math.sin(t*2+i));
   blade(g,6,7,x,83-i*7+6*Math.sin(t+i),7,i%2?fire:brass,-6);
  }
  blade(g,8,-8,22,55,13,fire,-6);
  blade(g,16,-13,36,19,9,brass,-4);
  blade(g,8,-12,39,-19,13,brass);
  blade(g,17,-14,31,-30,5,fire);
  bolt(g,30,10,6,fire[3]);
  const hand=30+Math.round(3*Math.sin(t));
  blade(g,32,8,21,hand+6,9,alloy,4);
  for(let i=0;i<3;i++)blade(g,21+i*3,hand-6,16+i*5,hand+11-i*2,3,brass,2);
  poly(g,ink,0,-23,22,-15,17,12,0,48);
  poly(g,brass[1],0,-19,19,-13,14,11,0,39);
  for(let i=0;i<3;i++){
   const y=-15+10*i;
   blade(g,0,y+13,22-i*3,y-5,6,brass);
  }
  // Split crown and swept cheek plates.
  blade(g,8,-21,18,-58+2*Math.sin(t),6,brass);
  blade(g,11,-24,28,-40,5,fire);
 });
 poly(g,ink,-16,-35,0,-49,16,-35,11,-18,0,-10,-11,-18);
 mirror(g,()=>{
  poly(g,brass[3],0,-46,14,-35,12,-29,0,-34);
  poly(g,fire[2],1,-26,12,-30,8,-23,2,-22);
  box(g,white,4,-26,4,2);
  poly(g,brass[4],1,-39,8,-36,14,-30,6,-34);
  poly(g,brass[2],0,-23,5,-21,0,-13);
  for(let i=0;i<3;i++){
   const y=13+i*7;
   poly(g,brass[4],9,y,17-i*2,y-6,10,y+2);
  }
  blade(g,14,-32,5,-10,4,brass);
 });
 blade(g,0,-28,0,-65,6,brass);
 blade(g,0,6,0,90,9,brass);
 blade(g,0,12,0,80,5,fire);
 core(g,0,0,12,ink,brass[1]);
 core(g,0,0,9,fire[2],fire[3]);
 core(g,0,0,5+Math.round(2*Math.cos(2*t)),fire[3],white);
}

function monarch(g,t){
 // Distant shards orbit behind the cathedral of fractured ice.
 for(let i=0;i<15;i++){
  const a=i*tau/15+t,x=81*Math.cos(a),y=64*Math.sin(a);
  blade(g,x,y+8,x+4,y-11,4,i%2?glacier:alloy);
 }
 mirror(g,()=>{
  const lift=Math.round(Math.sin(t)*4);
  for(let k=0;k<5;k++){
   const x=20+k*13,tip=-89+k*10+Math.round(4*Math.sin(t+k));
   blade(g,9+k*10,12,x,tip,11,glacier);
   blade(g,7+k*9,14,x-2,tip+8,5,alloy);
   // Stained-glass slits beneath each spire.
   blade(g,x-9,-6,x-6,tip*.66,3,glacier);
  }
  // Floating cape of long fractured sheets.
  for(let k=0;k<5;k++){
   const x=10+k*11;
   blade(g,x*.45,-7,x+lift,83-k*6+lift,11,glacier,-6);
   blade(g,x*.45,-5,x+lift-2,72-k*6+lift,5,alloy,-3);
  }
  // Separate suspended fists with oversized, beveled knuckles.
  g.save();g.translate(0,lift);
  blade(g,23,0,90,-35,17,alloy);
  blade(g,32,-3,80,-54,13,glacier,-5);
  poly(g,ink,45,-13,75,-19,89,7,79,36,52,44,37,28);
  poly(g,steel,48,-11,73,-16,86,7,76,34,53,41,40,26);
  for(let k=0;k<4;k++){
   const x=44+10*k,y=k===0?23:31-k;
   blade(g,x,-4,x+3,y+15,7,glacier,-2);
   bolt(g,x+3,y,5,glacier[3]);
  }
  hinge(g,61,4,14,glacier);
  blade(g,59,-6,62,13,5,glacier);
  g.restore();
  // Black cuirass, frost-lined ribs and a tall, hollow crown.
  poly(g,ink,0,-38,32,-27,47,-12,36,22,0,51);
  poly(g,glacier[0],0,-34,29,-25,41,-11,32,20,0,46);
  for(let i=0;i<4;i++)blade(g,2,19+i*7,42-4*i,-14+9*i,8,i%2?glacier:alloy,4);
  blade(g,14,-15,32,-71,10,glacier,-5);
  blade(g,16,-9,39,-44,6,alloy);
 });
 blade(g,0,-19,0,-91,12,glacier);
 poly(g,ink,-23,-45,0,-39,23,-45,18,-20,0,-8,-18,-20);
 mirror(g,()=>{
  blade(g,0,-35,26,-51,7,alloy);
  blade(g,16,-34,11,-8,5,glacier);
  poly(g,glacier[3],2,-26,16,-32,10,-24,2,-23);
  box(g,white,5,-27,5,2);
  poly(g,glacier[1],0,-34,12,-35,0,-29);
  for(let i=0;i<3;i++){
   const x=2+3*i;
   poly(g,glacier[2],x,-20,x+2,-22,x+1,-10-i*2);
   box(g,glacier[4],x,-20,1,3);
  }
  blade(g,1,13,13,53,6,glacier);
 });
 blade(g,0,-21,0,-62,5,glacier);
 blade(g,0,-16,0,74,14,alloy);
 blade(g,0,-8,0,49,9,glacier);
 core(g,0,4,11,glacier[0],glacier[2]);
 for(let i=0;i<6;i++){
  const a=t+i*tau/6;
  blade(g,0,4,14*Math.cos(a),4+14*Math.sin(a),3,glacier);
 }
 core(g,0,4,5,glacier[3],white);
}

function tendril(g,t,k){
 const nodes=[];
 // Integrate the tangent one vertebra at a time. The base holds firm
 // while the tip curls back and follows the previous joints.
 let x=8+6*k,y=9-k*4;
 for(let i=0;i<17;i++){
  const u=i/16;
  const angle=1.55-k*.58+Math.sin(t-i*.32+k)*(.25+u*.45)+u*u*1.65;
  x+=4*Math.cos(angle);y+=4*Math.sin(angle);
  nodes.push([Math.round(x),Math.round(y)]);
 }
 const [tx,ty]=nodes.at(-1);
 blade(g,...nodes[13],tx-6,ty+6,4,amethyst,-4);
 for(let i=15;i>=0;i--){
  const [cx,cy]=nodes[i],r=10-Math.floor(i*.44);
  core(g,cx,cy,r,ink,amethyst[0]);
  box(g,amethyst[1],cx-r+2,cy-1,r+1,3);
  box(g,amethyst[2],cx+1,cy-r+1,r-1,2);
  if(i%2===0){
   const lit=Math.sin(t*2-i*.48+k)>.35;
   box(g,lit?'#ff5bb0':amethyst[2],cx-3,cy-2,5,4);
   box(g,lit?white:amethyst[3],cx-2,cy-1,2,2);
  }
 }
}

function oracle(g,t){
 // An eclipsed star surrounded by a crown of broken, floating needles.
 for(let i=0;i<24;i++){
  const a=i*tau/24+t,dx=Math.cos(a),dy=Math.sin(a);
  const radius=i%3?60:76;
  blade(g,43*dx,43*dy,dx*radius,dy*radius,4,amethyst,2);
  if(i%3===0)spark(g,dx*81,dy*81,amethyst[3],2);
 }
 mirror(g,()=>{
  for(let k=3;k>=0;k--)tendril(g,t,k);
  blade(g,8,-23,38,-83,13,amethyst,-6);
  blade(g,17,-10,74,-57,12,amethyst,-3);
  blade(g,28,-5,81,-25,10,brass,5);
  poly(g,ink,0,-56,40,-38,55,-5,39,27,0,45);
  poly(g,amethyst[1],0,-52,36,-35,51,-5,36,23,0,41);
  for(let i=0;i<4;i++){
   blade(g,0,-45+i*8,54-i*3,-17+i*8,10,amethyst,-5);
   blade(g,0,40-i*7,50-i*3,7-i*6,7,amethyst,3);
  }
  for(let i=0;i<3;i++){
   const x=20+i*11,y=-31+i*9;
   core(g,x,y,6,ink,'#fb4c88');
   box(g,ink,x-1,y-3,2,6);
   box(g,white,x-3,y-2,2,2);
   poly(g,amethyst[4],x-6,y-1,x-1,y-7,x+6,y-2,x-1,y-5);
  }
 });
 blade(g,0,-19,0,-90,12,amethyst);
 blade(g,0,-35,0,-76,6,brass);
 core(g,0,-49,7,ink,'#ff79cd');
 // The iris rotates independently of the lids, with an off-center glint.
 const lid=22-Math.round(9*Math.pow(.5+.5*Math.cos(t),6));
 poly(g,ink,-46,0,-19,-lid-6,19,-lid-6,46,0,19,lid+6,-19,lid+6);
 poly(g,'#fd5da9',-41,0,-17,-lid-2,17,-lid-2,41,0,17,lid+2,-17,lid+2);
 poly(g,'#ffd4de',-39,0,-13,-lid,13,-lid,39,0,13,lid,-13,lid);
 mirror(g,()=>{
  poly(g,'#c13587',17,-lid,33,-4,22,-7,28,-3,18,-6);
  poly(g,'#ff9eb7',18,lid,35,3,25,6,32,1,19,8);
  for(let i=0;i<3;i++){
   const x=14+i*9,y=-lid-3+i*5;
   poly(g,ink,x-4,y,x+1,y-12+i*2,x+2,y+3);
   box(g,amethyst[4],x-1,y-5,1,3);
  }
 });
 const iris=Math.min(lid,19);
 core(g,0,0,iris,ink,amethyst[2]);
 for(let i=0;i<18;i++){
  const a=i*tau/18-t;
  box(g,i%2?amethyst[3]:'#ff6fbb',(iris-4)*Math.cos(a)-1,(iris-4)*Math.sin(a)-1,2,2);
 }
 poly(g,ink,0,-iris,8,0,0,iris,-8,0);
 box(g,'#ff478c',-1,-4,2,8);
 spark(g,5,-6,white,3);
}

export const grandHulls={serpent,seraph,monarch,oracle};

const lights={wyrm:'ember',crab:'frost',serpent:'nature',seraph:'ember',monarch:'frost',oracle:'remielle'};

export function drawTitanCharge(g,boss,v){
 const {mounts,left,warning,fired}=boss.salvo;
 const power=fired?1:Math.max(0,Math.min(1,1-left/warning));
 const span=12+power*25;
 g.save();
 for(let i=0;i<mounts.length;i++){
  const mount=mounts[i],previous=mounts[i-1];
  if(previous&&mount.x===previous.x&&mount.y===previous.y)continue;
  const x=boss.x+mount.x,y=boss.y+mount.y;
  v.glow(g,lights[boss.pattern],x,y,span,span,power);
  spark(g,Math.round(x),Math.round(y),boss.color,2+Math.floor(4*power));
 }
 g.restore();
}

// The plate sits just beyond the silhouette. Leave the face and the
// warning lanes clear and flip it above the wings near the bottom edge.
export function drawTitanPlate(g,boss,height){
 const half=(boss.span??boss.r*4.1)/2;
 const below=boss.y+half+1;
 const y=Math.round(below+23>height?boss.y-half-24:below);
 const x=Math.round(boss.x);
 const color=boss.hp<=boss.maxHp*.5?'#ff728f':boss.color;
 g.save();
 g.fillStyle='#040b1bf2';g.fillRect(x-61,y,122,22);
 g.fillStyle=color;g.fillRect(x-61,y,3,11);g.fillRect(x+58,y,3,11);
 g.textAlign='center';g.textBaseline='middle';g.font='12px Relay,monospace';
 g.fillText(boss.type,x,y+8,108);
 g.fillStyle='#323046';g.fillRect(x-56,y+16,112,4);
 g.fillStyle=color;g.fillRect(x-56,y+16,Math.ceil(112*Math.min(1,boss.hp/boss.maxHp)),4);
 g.fillStyle=ink;
 for(let j=1;j<8;j++)g.fillRect(x-56+14*j,y+16,1,4);
 g.restore();
}

export function drawTitanShot(g,b,v){
 v.glow(g,lights[b.titan],b.x,b.y,27,27,.72);
 g.save();g.translate(b.x,b.y);g.rotate(Math.atan2(b.vy,b.vx));
 switch(b.titan){
  case 'serpent':
   box(g,'#28ad86',-11,-3,11,2);box(g,'#28ad86',-11,1,11,2);
   box(g,b.color,-5,-3,8,6);box(g,b.color,3,-1,3,2);box(g,white,-2,-1,6,2);
   break;
  case 'seraph':
   box(g,'#ff4122',-13,-1,16,2);
   for(let i=0;i<3;i++)box(g,b.color,-8+3*i,-5+i,4,10-2*i);
   box(g,white,-6,-1,11,2);box(g,'#fff696',2,-2,4,4);
   break;
  case 'monarch':
   for(let i=0;i<5;i++)box(g,i<3?b.color:white,-2*i-1,-5+i,4*i+2,10-2*i);
   break;
  case 'oracle':
   core(g,0,0,6,b.color,amethyst[2]);
   box(g,ink,-2,-4,4,8);box(g,'#ff76c3',-1,-2,2,4);
   break;
  case 'wyrm':
   box(g,b.color,-8,-3,11,6);box(g,b.color,-4,-4,6,8);
   box(g,'#ff602e',-13,-1,6,2);box(g,'#fff7bd',-3,-2,6,4);
   break;
  case 'crab':
   box(g,b.color,-5,-5,10,10);box(g,'#145183',-4,-4,8,8);
   box(g,'#edffff',-3,-1,6,2);box(g,'#edffff',-1,-3,2,6);
   break;
 }
 g.restore();
}
