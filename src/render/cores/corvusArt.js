// One 128 px gem, its articulated flight feathers and the matching eclipse.
// All poses are drawn from facets on the same grid as the other core strips.
import {facet as cut,glint,halo,ramp} from './gemArt.js';

const {cos,sin,PI}=Math;
const ink='#10091c',plum='#391665',violet='#8238d6',lilac='#c794ff',ice='#f2e5ff';

export function quill(g,x,y,a,len,w,bright=false){
 g.save();
 g.translate(x,y);g.rotate(a);
 g.scale(w/10,len/40);
 cut(g,bright?lilac:'#6234a0',-1,0,6,5,10,14,9,25,3,20,7,29,0,40,-6,28,-9,17,-7,9);
 cut(g,ink,0,1,5,6,8,15,7,22,2,18,6,29,0,38,-5,27,-8,17,-6,10);
 cut(g,bright?violet:plum,0,1,0,17,-1,31,-5,23,-2,22,-7,17,-5,9);
 cut(g,bright?ice:'#9862e2',0,2,1,14,-1,35,-1,17);
 cut(g,'#512387',1,9,6,14,7,19,1,14);
 g.restore();
}
function wing(g,t,tier,open=0){
 // Folded primaries sweep down from a high wrist. The vanes overlap
 // in reverse order so the pale leading edges remain visible.
 const span=1+.036*tier;
 g.save();
 g.translate(11,1);
 g.rotate(-open*.94+.042*sin(t));
 g.scale(span,1);
 for(let i=0;i<6;i++){
  const u=i/5;
  const y=-21-8*u+sin(t+i*.46)*1.4;
  const len=69-u*32+4*cos(t+i*.38)+tier*2.2;
  quill(g,13+21*u,y,.28-.48*u+.026*sin(t+i*.5),len,8.7-i*.78,i===0&&tier>0);
 }
 cut(g,'#8b54dd',-8,-2,5,-25,24,-31,38,-43,34,-26,16,-9,6,-5);
 cut(g,ink,-7,-1,7,-23,24,-29,37,-41,29,-22,12,-6);
 cut(g,plum,0,-7,8,-21,20,-25,14,-15);
 for(let i=0;i<5;i++)quill(g,4+6*i,-14-i*3,.38-.17*i,34-i*2+2*cos(t+i),6.4-i*.4,i===0);
 cut(g,lilac,-2,-4,7,-21,22,-27,10,-19);
 cut(g,ice,6,-16,10,-22,16,-23);
 cut(g,'#a974f9',-6,2,7,4,19,-5,10,8,1,11);
 cut(g,ink,-4,3,7,6,15,0,8,10);
 if(tier>=2){
  for(let i=0;i<tier-1;i++)quill(g,21+i*5,-9-i*5,-.06-i*.16+.04*sin(t),43-i*2,4,true);
 }
 g.restore();
}

export function scythe(g,x,y,angle,size,double=false,skull=false,time=0){
 // Shaft, violet cutting edge, recessed channel, eye and feather pendants.
 g.save();g.translate(x,y);g.rotate(angle);g.scale(size/112,size/112);
 cut(g,lilac,-24,-41,-18,-44,16,44,12,54,7,40);
 cut(g,ink,-23,-41,-19,-43,14,43,12,50);
 cut(g,violet,-21,-39,-18,-38,10,35);
 for(let side=0;side<(double?2:1);side++){
  g.save();
  if(side){g.translate(-41,-3);g.scale(-.64,.78);}
  cut(g,lilac,-38,-38,-32,-47,-14,-54,8,-54,25,-48,40,-34,48,-19,53,4,45,-10,31,-22,13,-28,-9,-28,-22,-19);
  cut(g,ink,-36,-38,-30,-46,-12,-52,8,-52,24,-46,39,-33,48,-15,50,-5,31,-24,12,-31,-8,-30,-21,-21);
  cut(g,plum,-24,-45,-5,-51,17,-47,35,-35,48,-12,32,-29,16,-36,4,-36,9,-42,-6,-35);
  cut(g,violet,-25,-32,-6,-38,10,-35,21,-32,35,-24,50,-5,33,-22,14,-29,-4,-29,-22,-20);
  cut(g,ice,-17,-24,-3,-30,12,-30,26,-26,36,-19,21,-26,3,-28,-8,-27);
  cut(g,'#ddc0ff',-30,-47,-13,-54,8,-54,18,-50,6,-52,-12,-52);
  cut(g,lilac,0,-48,6,-46,-7,-41,-2,-46);
  g.restore();
 }
 for(let i=0;i<3;i++)quill(g,-26-i*4,-35+i*3,.1+i*.24+.12*sin(time+i),27-i*3,4,i===1);
 cut(g,lilac,-32,-40,-26,-50,-13,-48,-8,-39,-19,-24,-30,-32);
 cut(g,skull?'#e8d5ff':plum,-31,-40,-24,-48,-14,-46,-9,-37,-20,-19,-22,-31,-29,-33);
 cut(g,skull?ink:ice,-28,-41,-21,-38,-22,-34,-27,-36);
 cut(g,skull?ink:ice,-12,-41,-18,-38,-17,-34,-14,-36);
 cut(g,'#9262c9',-20,-35,-16,-32,-20,-19);
 cut(g,lilac,6,32,14,35,13,47,9,39);
 glint(g,-20,-42,3,ice);
 g.restore();
}

export function drawFuneralIcon(g){
 halo(g,64,55,63,violet);
 scythe(g,63,66,.63,118,false,true);
}
export function drawCorvusFrame(g,t,evolved=false,tier=evolved?3:0){
 g.save();g.translate(64,64+Math.round(1.5*sin(t)));
 halo(g,0,0,62,plum);
 scythe(g,0,-1,-.26+.07*cos(t),111+tier*2,false,false,t);
 for(const s of [-1,1]){
  g.save();g.scale(s,1);
  wing(g,t,tier);
  for(let i=0;i<=tier;i++){
   const x=34+4*i+3*sin(t+i),y=13+8*i+4*sin(t+i*2);
   cut(g,i%2?lilac:violet,x,y-5,x+2,y,x-1,y+6,x-2,y+1);
  }
  g.restore();
 }
 halo(g,0,0,35,violet);
 // The split heart is suspended between three loose shards.
 cut(g,ink,0,-23,11,-29,24,-16,20,8,0,36,-20,8,-24,-16,-11,-29);
 cut(g,lilac,0,-17,11,-26,22,-14,17,8,0,31,-18,7,-22,-14,-10,-26);
 cut(g,ramp(g,0,-24,0,28,ice,lilac,violet,plum),0,-15,11,-24,20,-13,16,7,0,29,-16,6,-20,-14,-10,-24);
 cut(g,'#5c20ae',-20,-14,-10,-22,-7,-6,-16,6);
 cut(g,'#41157b',20,-13,7,-7,0,28,16,6);
 cut(g,'#aa66ff',-16,6,-7,-6,0,28);
 cut(g,'#deafff',0,-14,11,-23,7,-7);
 cut(g,ink,-10,-11,1,-5,7,-10,4,6,0,20,-7,5);
 cut(g,'#7d26fa',-6,-5,0,-2,5,-7,2,5,0,15);
 cut(g,ice,-2,-4,0,-9,2,-1,0,11);
 cut(g,ice,-20,-12,-9,-6,-7,-2,-15,-6);
 cut(g,ice,19,-13,8,-6,6,-2,14,-6);
 cut(g,ink,-18,1,-7,5,-11,8,-3,17,-13,9,-10,6);
 cut(g,lilac,18,-6,11,2,13,6,5,13,16,6,13,2);
 for(const s of [-1,1]){
  g.save();g.scale(s,1);
  cut(g,ice,4,30,18,13,12,26,5,35);
  cut(g,violet,5,33,17,16,11,28);
  g.restore();
 }
 quill(g,0,32+2*cos(t),0,19,5,true);
 cut(g,lilac,0,-49,-5,-34,0,-22,5,-34);
 cut(g,ink,0,-45,-3,-34,0,-27,3,-34);
 glint(g,0,-34,3+sin(t),ice);
 glint(g,-10,-18,4+1.6*cos(t),lilac);
 glint(g,2,2,3+1.7*sin(t),ice);
 g.restore();
}
export function drawCorvusCrest(g,tier,t){
 for(let i=0;i<2+tier*2;i++){
  const a=t*.61+2*PI*i/(2+tier*2);
  const d=43+tier+2*sin(t*3+i);
  quill(g,cos(a)*d,sin(a)*d,a-.1,6+tier*2,1.6,i%2===0);
 }
}
export function crow(g,x,y,w,t,angle=0){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(w/112,w/112);
 for(const s of [-1,1]){
  g.save();g.scale(s,1);g.rotate(sin(t)*.34);
  cut(g,lilac,0,-3,20,-16,40,-14,56,-25,52,-9,40,3,23,7,9,13);
  cut(g,ink,0,-2,21,-14,41,-12,54,-23,48,-6,27,5,9,11);
  for(let i=0;i<5;i++){
   const u=11+8*i;
   cut(g,i%2?plum:ink,u,-7,u+12,-9,u+6,6,u-2,16-i*2);
   cut(g,violet,u+10,-9,u+4,7,u-1,12-i*2);
  }
  cut(g,violet,7,-5,24,-13,44,-14,21,-8,14,1);
  g.restore();
 }
 cut(g,lilac,-9,-5,-4,-17,6,-15,13,-7,9,7,0,20,-11,4);
 cut(g,ink,-8,-5,-4,-15,5,-14,12,-6,6,7,0,17,-10,4);
 cut(g,ice,-6,-8,-1,-6,-2,-4,-5,-5);
 cut(g,ice,7,-8,1,-6,2,-4,5,-5);
 cut(g,lilac,0,-4,3,-1,0,7,-3,-1);
 g.restore();
}
export function drawCorvusImpact(g,u){
 g.save();g.translate(40,40);
 g.globalAlpha*=1-u;
 for(let i=0;i<7;i++){
  const a=i*2*PI/7+u*.48,r=3+u*29;
  quill(g,cos(a)*r,sin(a)*r,a-PI/2,16*(1-u)+3,3,i%2===0);
 }
 glint(g,0,0,13*(1-u),lilac);
 g.restore();
}
export function drawCorvusPose(g,p,tier,r,time,dash,heading){
 const closed=p.skillActive>0&&!(p.counterFlash>0);
 const open=dash>0?-.62:p.counterFlash>0?1.25:p.wingTime>0?sin(p.wingTime/.38*PI):0;
 g.save();
 g.scale(r/64,r/64);
 if(p.path==='Dread Reaper')scythe(g,0,1,-.35+.13*sin(time*2),145,true,false,time);
 if(open||p.path==='Raven Matriarch'){
  g.save();
  if(dash>0)g.rotate(heading+PI/2);
  for(const s of [-1,1]){
   g.save();g.scale(s*1.27,1.19);
   wing(g,time*3,tier,open||.27);
   g.restore();
  }
  g.restore();
 }
 if(closed){
  for(const s of [-1,1]){
   g.save();g.scale(s,1);
   for(let i=0;i<5;i++)quill(g,10+i*6,-48+i*7,.26+i*.038,104-i*12,15,i===4);
   g.restore();
  }
  glint(g,0,-8,8,ice);
 }
 g.restore();
}
