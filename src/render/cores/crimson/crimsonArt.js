import {facet,glint,halo,ramp} from '../gemArt.js';

const ink='#130920',wine='#530c31',blush='#ff8791',ivory='#fff5de';

// The tips flex around fixed roots. Each bevel catches the moving light
// separately so the folds stay distinct when the wings are shrunk.
function wing(g,t,evolved,metal){
 const lift=4*Math.sin(t),tip=-43+lift;
 const ridge=-19+2*Math.sin(t-.7);
 const red=ramp(g,15,-13,35,10,'#ff5166','#e9083a','#790a32','#370d31');
 const edge=ramp(g,17,0,57,tip,'#ff405d',ivory,blush,'#eb1746',ivory);
 if(evolved){
  facet(g,wine,14,-12,28,-32,41,-33,54,tip-6,43,-24);
  facet(g,metal,15,-13,29,-31,41,-32,54,tip-6,42,-26);
  facet(g,ivory,28,-29,41,-32,33,-27);
  facet(g,ink,14,26,33,20,25,36,9,47);
  facet(g,metal,15,26,31,22,24,35,10,45);
  facet(g,'#b52e42',16,30,28,26,11,44);
  facet(g,ivory,15,27,29,23,22,28);
 }
 // Three bone spurs frame the scalloped crimson membrane.
 facet(g,ink,5,14,19,-16,36,ridge-3,51,ridge-10,62,tip-2,
  57,tip+15,50,-9,50,0,57,13,45,7,39,10,36,27,27,21,21,25,8,40);
 facet(g,red,7,15,21,-13,37,ridge,53,ridge-10,60,tip+3,
  50,-11,48,-1,50,4,42,3,34,10,34,20,25,16,18,20,10,32);
 facet(g,ramp(g,34,-14,43,4,'#f62d4b','#9a113b','#360c2f'),18,0,53,-20+lift,44,-6,48,2,38,2,32,11,31,18,24,13,16,21);
 facet(g,wine,21,-2,51,-18+lift,40,-6,37,2,30,3,25,10,17,19);
 facet(g,'#cd083b',16,2,52,-20+lift,31,-6,23,4);
 facet(g,red,9,12,21,-12,39,ridge,59,tip+4,42,-8,28,-4,16,12);
 // Swept leading edge and the bright hairline along each rib.
 facet(g,edge,8,11,20,-13,37,ridge,51,ridge-9,62,tip,51,ridge+1,26,-6);
 facet(g,metal,11,1,21,-15,36,ridge-1,51,ridge-10,62,tip,51,ridge-5,26,-10);
 facet(g,ivory,37,ridge-1,51,ridge-10,61,tip+1,51,ridge-8);
 facet(g,red,52,ridge-5,49,-4,55,10,45,1);
 facet(g,edge,52,ridge-5,49,-3,54,8,47,0);
 facet(g,ivory,51,ridge+2,49,-3,48,0);
 facet(g,red,36,-11,32,4,36,24,25,6);
 facet(g,metal,36,-11,32,4,34,21,29,7);
 facet(g,blush,35,-8,30,7,33,18,28,7);
 facet(g,wine,20,0,30,-6,16,20,8,33);
 facet(g,edge,12,18,29,-6,12,29);
 const x=38+14*Math.sin(t);
 glint(g,x,ridge-2-Math.max(0,x-36)*.54,2+Math.cos(t),'#ffadb1');
}

function crescent(g,t){
 // A tapered lunar arc behind the setting with a cool silver cutting edge.
 g.fillStyle=ramp(g,-30,-47,-13,6,'#e01640','#ff9899','#ff244d','#680c39');
 g.beginPath();
 g.moveTo(1,-55);
 g.bezierCurveTo(-44,-56,-47,5,-2,10);
 g.bezierCurveTo(-33,0,-30,-49,1,-55);
 g.fill();
 g.fillStyle=ramp(g,-24,-51,-20,4,blush,ivory,'#ffc0c9','#c62c55');
 g.beginPath();
 g.moveTo(1,-55);
 g.bezierCurveTo(-41,-56,-44,3,-2,10);
 g.bezierCurveTo(-38,2,-39,-51,1,-55);
 g.fill();
 glint(g,-25,-40,3+2*Math.cos(t),blush);
 const star=9+2*Math.sin(t);
 facet(g,blush,10,-44-star,12,-46,19,-44,12,-42,10,-44+star,8,-42,1,-44,8,-46);
 glint(g,10,-44,4,'#ffd3ac');
 glint(g,21,-49,1+Math.sin(t),blush);
}

function ruby(g,t,metal){
 // Marquise cut with a deep red pavilion, a pale central flame and
 // narrow, counter-moving reflections on the two shoulders.
 facet(g,ink,0,-38,23,-2,0,48,-23,-2);
 facet(g,metal,0,-35,21,-1,0,45,-21,-1);
 facet(g,ivory,0,-35,-17,-2,-8,-16);
 facet(g,wine,0,-30,18,0,0,41,-18,0);
 facet(g,ramp(g,-14,-17,9,27,'#f7215d','#75082b','#ff3653','#9c0c38'),0,-27,16,0,0,37,-16,0);
 facet(g,ramp(g,0,-25,-8,9,ivory,'#ff7a91','#f50a3a','#970020'),0,-26,-6,0,-16,0);
 facet(g,ramp(g,-3,-26,11,2,'#8a0037','#ff133e','#ff8694'),0,-26,15,0,6,-2);
 facet(g,ramp(g,0,-13,-8,23,'#ff8a8c','#ff173c','#b60430'),0,-26,0,34,-6,0);
 facet(g,ramp(g,6,0,12,27,'#510725','#a90033','#ff3d49'),6,-2,16,0,0,37);
 facet(g,'#ff6983',-16,0,-5,7,0,35);
 facet(g,'#c10132',-16,0,-6,0,-5,7);
 facet(g,'#ffb5af',-16,0,-6,-3,0,-26,-9,-6);
 facet(g,'#ffb8a8',16,0,6,-2,12,-1,0,-26);
 facet(g,ivory,0,-18,6,0,0,23,-6,0);
 facet(g,ramp(g,0,-13,0,17,'#ff7993','#ff1035','#ffb676'),0,-14,4,0,0,18,-4,0);
 const travel=Math.sin(t);
 glint(g,0,8*travel,3+2*Math.cos(2*t),'#ff8a72');
 glint(g,-10+3*travel,-7-6*travel,2+travel,'#ffbdc9');
 glint(g,10+3*travel,8-6*travel,2-travel,'#ff576a');
}

export function drawCrimsonFrame(g,t,evolved){
 g.save();
 g.translate(64,64);
 const metal=evolved
  ?ramp(g,4,-39,30,38,'#ffae32','#fffade','#f19633','#a13126','#ffdf73','#fff8c4')
  :ramp(g,4,-39,30,38,'#fab3c6','#fff8e9','#ff829d','#81426a','#ded0ff','#fff2c4');
 halo(g,0,0,53,'#df063c');
 crescent(g,t);
 for(const side of [-1,1]){
  g.save();
  g.scale(side,1);
  wing(g,t,evolved,metal);
  facet(g,ink,0,57,18,10,27,0,19,33);
  facet(g,'#af0935',0,55,12,24,24,6,16,32);
  facet(g,metal,0,54,19,19,17,34);
  facet(g,ivory,0,54,14,30,9,42);
  g.restore();
 }
 ruby(g,t,metal);
 const y=50+1.5*Math.sin(t-.75);
 facet(g,ink,0,41,7,y,0,y+11,-7,y);
 facet(g,metal,0,43,6,y,0,y+10,-6,y);
 facet(g,'#ff1b43',0,44,4,y,0,y+7,-4,y);
 facet(g,ivory,0,45,0,y+4,-3,y);
 g.restore();
}
