import {paintSprite} from './spriteCache.js';
import {aetherTilt} from './aetherArt.js?v=9';

const tau=Math.PI*2;
const ink='#060609',shade='#29271d',bronze='#776a39',gold='#d2bf6c',lemon='#fff1a2',white='#fffde3';

function plate(g,color,...points){
 g.beginPath();
 g.moveTo(points[0],points[1]);
 for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
 g.closePath();g.fillStyle=color;g.fill();
}

// Four swept, bevelled vanes. The negative space between their tips and
// the inner rail leaves the lens readable at the 24 px orbit size.
function frameArt(g){
 g.save();
 g.translate(64,64);
 g.rotate(aetherTilt);
 for(let i=0;i<4;i++){
  g.rotate(Math.PI/2);
  g.beginPath();g.arc(0,0,33,-1.36,-.06);
  g.lineWidth=7;g.strokeStyle=ink;g.stroke();
  g.lineWidth=3;g.strokeStyle=gold;g.stroke();
  g.lineWidth=1;g.strokeStyle=white;g.stroke();
  // Long leading edge, cut back to expose a second, recessed blade.
  plate(g,ink,25,-14,31,-28,29,-43,21,-55,38,-45,50,-26,54,-10,65,0,48,9,34,21,24,18,30,6);
  plate(g,bronze,31,-20,33,-35,26,-50,38,-42,48,-25,52,-8,62,0,46,8,31,20,28,17,34,3);
  plate(g,lemon,26,-50,39,-40,48,-25,52,-8,45,-16,38,-36);
  plate(g,white,26,-50,39,-40,42,-34,33,-43);
  plate(g,gold,26,-50,38,-36,40,-17,34,-11,35,-32);
  plate(g,shade,37,-34,47,-14,47,1,32,16,38,-4,41,-13);
  plate(g,ink,38,-24,43,-14,45,1,33,15,39,-4,40,-14);
  plate(g,lemon,28,17,44,3,47,6,32,18);
  plate(g,white,29,17,38,9,33,16);
  // Gem socket and split spear tip.
  plate(g,ink,26,0,41,-10,61,0,42,9);
  plate(g,gold,28,0,41,-9,62,0,43,6);
  plate(g,white,28,0,41,-9,62,0,41,-5);
  plate(g,ink,33,0,42,-6,55,0,42,5);
  plate(g,lemon,36,0,42,-4,50,0,42,3);
  plate(g,white,36,0,42,-4,48,0);
  g.fillStyle=white;g.fillRect(40,-2,4,4);
  g.fillStyle=lemon;g.fillRect(23,-25,3,3);
  g.fillStyle=gold;g.fillRect(30,-35,2,2);
 }
 g.restore();
}

export function makeArray(lens){
 const doc=lens?.ownerDocument;
 if(!doc)return;
 function tile(n,paint,source){
  const c=doc.createElement('canvas');
  c.width=c.height=n;
  return paintSprite(c,paint,source);
 }
 const frame=tile(128,frameArt);
 const icon=tile(128,(g,sheet)=>{
  g.drawImage(frame,0,0);
  g.drawImage(sheet,0,0,sheet.height,sheet.height,0,0,128,128);
 },()=>lens);
 const thumbnail=tile(32,(g,image)=>{
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  g.drawImage(image,0,0,32,32);
 },()=>icon);
 // The same casing separates along eight radial seams on impact.
 const pieces=doc.createElement('canvas');
 pieces.width=80*8;pieces.height=80;
 paintSprite(pieces,(g,image)=>{
  for(let i=0;i<8;i++){
   const a=i*tau/8;
   g.save();g.translate(40+i*80,40);
   g.beginPath();g.moveTo(0,0);g.arc(0,0,58,a-tau/16,a+tau/16);g.clip();
   g.drawImage(image,-40,-40,80,80);
   g.restore();
  }
 },()=>frame);
 return {frame,icon,thumbnail,pieces};
}

// The casing turns around the same fixed, tilted shadow as the pilot.
// Open from the edge of the pull field, then lock shut at detonation.
export function drawArray(g,frame,fx,reduced){
 const age=fx.max-fx.life;
 const open=reduced?0:Math.max(0,1-age*3.5)**2;
 const close=reduced?0:Math.max(0,1-fx.life/.32)**2;
 const r=(61+(fx.radius-61)*open)*(1-.6*close);
 g.save();
 g.rotate(reduced?0:age*.76+close*1.4);
 g.drawImage(frame,-r,-r,2*r,2*r);
 if(!reduced){
  g.rotate(aetherTilt);
  for(let i=0;i<4;i++){
   g.rotate(tau/4);
   const end=fx.radius-r*.84;
   for(let j=0;j<4;j++){
    const u=(age*1.3+j*.25)%1;
    const d=r*.84+(1-u*u)*end;
    g.globalAlpha=Math.sin(u*Math.PI)*.95;
    g.fillStyle=j%2?lemon:white;
    g.fillRect(Math.round(d),-1,Math.round(2+u*7),2);
   }
  }
 }
 g.restore();
}
