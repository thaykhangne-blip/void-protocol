import {shine} from './elementFx.js';
import {pearl,gold,rim,pink,rose,silk,shade,gild,star} from './auralisLight.js';
import {facet,halo,ramp,glint} from './gemArt.js';
import {pinion} from './auralisCore.js?v=2';

const {sin,cos,PI}=Math;

// The tip stays at the point of contact. The two vanes bend with the quill
// and separate into barbs along the trailing edge.
function quill(g,t){
 const bend=8+4*sin(t);
 const y=u=>4*u*(1-u)*bend;
 const color=ramp(g,0,0,-58,0,pearl,silk,pink,rose,'#b73880');
 for(const side of [-1,1]){
  const width=side===1?14:10;
  g.beginPath();g.moveTo(0,0);
  g.bezierCurveTo(-20,1.42*bend+side*width*1.58,-41,bend+side*width,-51,y(51/56));
  g.quadraticCurveTo(-26,bend*1.58,0,0);
  g.fillStyle=side===1?color:gold;g.fill();
  g.lineWidth=1.6;g.strokeStyle=shade;g.stroke();
  for(let i=0;i<6;i++){
   const u=.19+i*.092;
   const d=sin(PI*u)*width;
   const x=-56*u;
   const h=y(u);
   const tip=h+side*d-3*i/5;
   facet(g,i%2?(side===1?pink:silk):pearl,x,h,x-12,tip,x-9,tip+side*2.4,x-4,h+side*2);
  }
 }
 // Fine taper and diamond finial.
 g.beginPath();g.moveTo(-56,0);g.quadraticCurveTo(-28,2*bend,0,0);
 gild(g,1.4);
 facet(g,shade,-16,y(.22),-2,-5,9,0,-2,7);
 facet(g,gold,-15,y(.22),-2,-4,8,0,-2,6);
 facet(g,rose,-10,y(.13),-2,-2,5,0,-2,4);
 glint(g,0,0,3.6+.9*cos(t),pearl);
 const u=(t/(2*PI)+.5)%1;
 glint(g,-56*u,y(u),3.4*sin(PI*u),pearl);
}

export function drawFeatherShot(g,t){
 g.translate(61,40);
 halo(g,-18,6,20,pink);
 quill(g,t);
 for(let i=0;i<4;i++){
  const u=(t/(2*PI)+i/4)%1;
  glint(g,-15-39*u,7+sin(5*u+i)*17,2.8*sin(PI*u),i%2?gold:silk);
 }
}

// Reuse the quill at a diagonal for the loadout, selection and orbit.
export function drawFeatherIcon(g){
 g.translate(40,40);
 halo(g,0,0,38,rose);
 g.beginPath();g.arc(0,0,29,-.48,1.38*PI);gild(g,1.4);
 g.lineJoin='round';
 star(g,-27,-11,6);
 star(g,27,12,4);
 g.rotate(-.87);g.translate(23,-5);
 quill(g,PI/2);
}

// Each fragment has its own local origin on the same 80px ring as the
// other signatures. The existing impact pool handles drift and rotation.
export function drawFeatherPiece(g,i,angle){
 g.translate(40,40);g.rotate(angle);
 pinion(g,12,0,-.19,24-i%3,4.3,2.7,i%2===0);
 glint(g,31,-2,2.8,gold);
}

// Keep the contact point visible between two small rising wing fans.
export function dawnBurst(g,d,u){
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  const x=d*.39,y=-d*(.26+.21*sin(u*PI));
  for(let i=0;i<5;i++){
   const a=-.99+i*.54+u*.43;
   const len=d*(.85-i*.08);
   const dx=x+cos(a)*len,dy=y+sin(a)*len;
   const w=d*.09*(1-u);
   g.beginPath();g.moveTo(x,y);
   g.quadraticCurveTo(x+.52*len,y-w,dx,dy);
   g.quadraticCurveTo(x+.24*len,y+w*1.7,x,y);
   g.fillStyle=i%2?silk:pink;g.fill();
   g.strokeStyle=pearl;g.lineWidth=.85;g.stroke();
  }
  g.beginPath();g.moveTo(0,0);
  g.quadraticCurveTo(x*.76,0,x,y);
  g.quadraticCurveTo(x*.52,y-d*.31,0,y-d*.31);
  gild(g);
  shine(g,x,y,d*.095,pearl);
  g.restore();
 }
 shine(g,0,-d*.78,d*.12,gold);
}
