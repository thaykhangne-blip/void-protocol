// Draw at native resolution once during preload. Each tongue moves on its
// own curve, but the white-hot foot of the flame stays on the same pixel.
const tau=2*Math.PI;
const {sin,cos,round}=Math;

function wash(g,x,y,r,hot,warm){
 const light=g.createRadialGradient(x,y,0,x,y,r);
 light.addColorStop(0,hot);
 light.addColorStop(.48,warm);
 light.addColorStop(1,'#ff320000');
 g.fillStyle=light;
 g.fillRect(x-r,y-r,r*2,r*2);
}

function band(g,top,bottom,...colors){
 const fill=g.createLinearGradient(0,top,0,bottom);
 colors.forEach((c,i)=>fill.addColorStop(i/(colors.length-1),c));
 return fill;
}

function curl(g,color,x,y,...points){
 g.beginPath();
 g.moveTo(x,y);
 for(let i=0;i<points.length;i+=6)g.bezierCurveTo(...points.slice(i,i+6));
 g.fillStyle=color;
 g.fill();
}

export function drawEmberFrame(g,t,evolved){
 const sway=sin(t)*7,tip=cos(t)*6,breath=sin(2*t+.6);
 const left=sin(t+2)*5,right=cos(t*2+.4)*4;
 const edge=band(g,6,114,'#ff941c','#ff4522','#c11632','#901232');
 const scarlet=band(g,20,114,'#ffcf45','#ff7422','#ff3722','#ef2130','#ff8f36');
 const amber=band(g,42,111,'#fffbab','#ffab26','#ff640f','#ffbd24','#fff699');
 const honey=band(g,56,108,'#ffdd36','#fff995','#ffdb35','#fffeb7');
 wash(g,64,73,62,evolved?'#ff6e13de':'#ff5417a6','#ff3c132e');
 wash(g,63+sway,41,39,'#ff63105e','#ff52011c');

 // A split, rising outer current for the evolved flame.
 if(evolved){
  curl(g,edge,58,114, 17,107,8,69,28+left,48, 20,76,42,77,58,114);
  curl(g,scarlet,40,101, 19,86,22,65,28+left,48, 8,76,30,100,40,101);
  curl(g,edge,77,112, 121,80,88,61,102+right,32, 96,60,137,74,77,112);
  curl(g,amber,93,101, 119,74,93,61,102+right,32, 92,73,132,71,93,101);
 }
 // The long tip folds over a pocket of dark sky. The two smaller tips
 // trail it at different phases, keeping a readable silhouette at 24 px.
 const x=56+sway,y=8+3*breath;
 curl(g,edge,63,114,
  32,110,19,87,31,60, 35,51,40,47,37+left,32+tip,
  52+left,42,42,56,48,59, 43,40,73+tip,33,x,y,
  86+tip,19,92,39,84+right,60, 91,57,95,50,93+right,41+tip,
  107+right,67,111,106,63,114);
 curl(g,scarlet,62,113,
  34,105,25,86,35,63, 39,54,43,51,37+left,32+tip,
  54,54,37,61,50,71, 40,47,83+tip,38,x,y,
  91,29,76+right,51,82,65, 89,61,94,56,94+right,49+tip,
  102,79,102,104,62,113);
 // Filaments curl against the direction of the hotter inner flow.
 curl(g,'#ffc343',x,y, 78+sway,28,63+tip,40,54,54, 57,42,74+sway,29,x,y);
 curl(g,'#ffec83',32,90, 26,65,44+left,57,37+left,32+tip, 48+left,60,30,68,32,90);
 curl(g,'#ffac29',63,112, 94,107,109,85,93+right,41+tip, 102,84,88,86,63,112);
 curl(g,'#ed2a21',46,89, 35,60,87+right,46,73+sway,27, 94,46,54,60,46,89);
 curl(g,amber,64,111,
  40,108,34,90,39+breath*3,70, 40,80,43,81,47,83,
  44,61,76+tip,56,73+sway,32, 88,58,62,64,78,79,
  75,68,91+right,64,90+right,55, 97,78,93,104,64,111);
 curl(g,'#fff79b',69,109, 87,100,95+right,82,90+right,55, 98+right,78,90,104,69,109);
 curl(g,'#ff6822',55,100, 46,77,70,71,69+tip,55, 81,72,65,78,74,90, 76,83,85,81,86,73, 87,95,67,104,55,100);
 curl(g,honey,64,109, 43,104,42,88,50,77, 49,85,54,87,55,87,
  50,72,69+sway,64,62+tip,52+breath*4, 83+sway,68,63,77,73,85,
  81,82,83,77,83+breath*3,74, 87,95,76,107,64,109);
 wash(g,64,91,34,'#ffffd1eb','#ffdc3040');
 curl(g,'#fffdeb',64,107, 43,101,66+sway,84,62+tip*.6,71+breath*3,
  80+sway,86,61,91,76,88, 79,96,74,104,64,107);
 curl(g,'#ffffff',47,94, 45,76,66+sway,71,62+tip,52+breath*4, 71+sway,73,47,76,47,94);
 if(evolved){
  wash(g,66,76,45,'#fff29373','#ffc22d2b');
  curl(g,'#fff9a6',56,82, 44,67,75+tip,52,73+sway,32, 82+tip,54,51,70,56,82);
  curl(g,'#fffbc2',38,99, 16,80,34,66,28+left,48, 29,69,22,83,38,99);
 }
 for(let i=0;i<(evolved?17:10);i++){
  const u=(t/tau+i*.38197)%1;
  const px=round(64+(i%2?-1:1)*(29+(i*13%17)-11*u)+sin(i*4+t)*5);
  const py=round(83-74*u+sin(i)*8);
  const h=round((2+i%4)*sin(Math.PI*u));
  if(!h)continue;
  g.fillStyle=i%3?'#ff7a22':'#ffe46a';
  g.fillRect(px,py,1,h);
  if(h>3)g.fillRect(px+1,py+1,1,h-2);
 }
}

// The bright leading edge is anchored at (66,40) for all flight angles.
export function drawEmberShot(g,t,signature){
 const tail=5*sin(t),flicker=4*cos(t),fold=3*sin(2*t);
 wash(g,61,40,19,'#ffad38eb','#ff4c1c5c');
 curl(g,'#ff4323',77,40, 69,15,40,43,6,29+tail,
  25,49+fold,48,35+tail,58,46, 32,37,25,60+tail,12,50+tail, 33,68+tail,64,48,71,49, 75,47,77,44,77,40);
 curl(g,'#ff8122',76,40, 66,20,46,46+flicker,3,37+tail,
  34,56+tail,50,35+fold,57,45, 42,44,37,54+tail,24,55+tail, 45,58+tail,74,52,76,40);
 curl(g,'#ffcf37',75,40, 67,22,42,50+tail,23,41+tail,
  44,55+tail,56,33,62,44, 59,46,49,52+fold,46,51+fold, 56,52,73,50,75,40);
 curl(g,'#ffffcd',74,40, 68,30,56,43+fold,42,40+fold, 55,47+fold,60,41,63,45, 67,47,73,44,74,40);
 if(signature)curl(g,'#fff097',68,30, 49,20,27,37+tail,11,24+tail, 29,42+tail,52,22,68,30);
 for(let i=0;i<6;i++){
  const u=(t/tau+i/6)%1;
  g.fillStyle=i%2?'#ffe04c':'#ff6122';
  g.fillRect(round(56-52*u),round(40+(i%2?1:-1)*(11+5*sin(t+i))),round(4*(1-u)),2);
 }
}

export function drawEmberHit(g,u){
 const rise=1-(1-u)**2;
 g.globalAlpha*=1-u*u;
 wash(g,40,40,11+19*rise,'#fffccc','#ff771038');
 for(let i=0;i<9;i++){
  const a=i*2.4+u*.42,r=(17+i%4*4)*rise;
  const x=round(40+r*cos(a)),y=round(40+r*sin(a)-10*u*u);
  const h=round((9+i%3*4)*(1-u));
  g.fillStyle=i%3?'#ff7623':'#ffe061';
  g.fillRect(x,y,2,h);
  g.fillStyle='#fff7b2';
  g.fillRect(x,y+round(h/2),2,round(h/2));
 }
}
