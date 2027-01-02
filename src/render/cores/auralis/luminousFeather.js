import {shine} from '../../effects/elementFx.js?v=10';
import {pearl,gold,pink,rose,silk,mauve,amber,gild,star,hourglass} from './auralisLight.js?v=11';
import {facet,halo,ramp,glint} from '../gemArt.js';
import {pinion} from './auralisCore.js?v=13';

const {sin,cos,PI}=Math;

// The tip stays at the point of contact. The two vanes bend with the quill
// and separate into barbs along the trailing edge.
function quill(g,t){
 const bend=8+4*sin(t);
 const y=u=>4*u*(1-u)*bend;
 const color=ramp(g,0,0,-58,0,gold,silk,pink,mauve,'#694973');
 for(const side of [-1,1]){
  const width=side===1?12:9;
  g.beginPath();g.moveTo(0,0);
  g.bezierCurveTo(-20,1.42*bend+side*width*1.58,-41,bend+side*width,-51,y(51/56));
  g.quadraticCurveTo(-26,bend*1.58,0,0);
  g.fillStyle=side===1?color:gold;g.fill();
  g.lineWidth=1.1;g.strokeStyle=mauve;g.stroke();
  for(let i=0;i<6;i++){
   const u=.19+i*.092;
   const d=sin(PI*u)*width;
   const x=-56*u;
   const h=y(u);
   const tip=h+side*d-3*i/5;
   facet(g,i%2?(side===1?pink:amber):pearl,x,h,x-12,tip,x-9,tip+side*2.4,x-4,h+side*2);
  }
 }
 // A split shaft and a tilted ring of light distinguish Dawn's Echo.
 g.beginPath();g.moveTo(-56,0);g.quadraticCurveTo(-28,2*bend,0,0);
 gild(g,1.5);
 g.beginPath();g.ellipse(-8,2,12,4,-.30,0,2*PI);gild(g,.94);
 facet(g,amber,-20,y(.34),-5,-3,0,0,-5,5);
 facet(g,pearl,-21,y(.35),-5,-1,0,0,-5,2);
 star(g,0,0,5+cos(t));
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
 if(i%2){
  g.save();g.translate(23,0);g.rotate(PI/2);
  hourglass(g,0,0,4.3);g.restore();
 }else pinion(g,12,0,-.19,24-i%3,4.3,2.7,i%4===0);
 glint(g,31,-2,2.8,gold);
}

// A larger Lumox hit opens the two wings farther than a passing feather.
// The central flash stays at contact as the upper and lower vanes part.
export function dawnBurst(g,d,u){
 const lift=sin(PI*u);
 const spread=d*(.8+.18*lift);
 g.save();
 g.beginPath();g.ellipse(0,0,spread,spread*.32,-.22,0,2*PI);
 gild(g,.8);
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  const x=spread*.54,y=-d*(.29+.23*lift);
  g.beginPath();g.moveTo(0,0);
  g.quadraticCurveTo(x*.96,-d*.13,x,y);
  gild(g,1.1);
  for(let i=0;i<5;i++){
   const a=-.62+i*.46-u*.36;
   const sx=x-i*d*.064,sy=y+i*d*.062;
   const tx=sx+d*.6*cos(a),ty=sy+d*.67*sin(a);
   const w=d*.12*(1-u);
   const mx=sx*.36+tx*.64,my=sy*.74+ty*.26;
   g.beginPath();g.moveTo(sx,sy);
   g.quadraticCurveTo(mx,my-w,tx,ty);
   g.quadraticCurveTo(mx-w,my+w,sx,sy);
   g.fillStyle=i%2?silk:pink;g.fill();
   g.lineWidth=.86;g.strokeStyle=gold;g.stroke();
  }
  g.beginPath();g.moveTo(d*.13,d*.13);
  g.quadraticCurveTo(d*.56,d*.17,d*.65,d*.69);
  g.quadraticCurveTo(d*.5,d*.39,d*.13,d*.13);
  g.fillStyle=silk;g.fill();
  shine(g,x,y,d*.095,pearl);
  g.restore();
 }
 const size=d*(.24-.1*u);
 hourglass(g,0,0,size);
 shine(g,0,-d*.78,d*.1,gold);
 g.restore();
}
