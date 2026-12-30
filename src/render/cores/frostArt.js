import {facet,glint,halo,ramp} from './gemArt.js';

const {sin,cos,PI}=Math;
const turn=2*PI;
const snow='#faffff',ice='#acfaff',iris='#b1a8ff',blue='#497aff',deep='#152c80';

// Long asymmetric cuts let the same crystal hang from the diadem, point
// along a shot or break off in the impact strip. Tip is on local +Y.
export function iceDrop(g,x,y,w,h){
 const k=y+.36*h;
 facet(g,'#c6eaff',x,y,x+w,k,x,y+h,x-w,k);
 facet(g,'#668cff',x,y+1,x+w-1,k,x,y+h-2);
 facet(g,ice,x-w,k,x,y+h,x+1,k+1);
 facet(g,'#3655be',x+w,k,x,y+h,x+1,k+1);
 facet(g,snow,x,y,x-w,k,x+1,k+1);
 facet(g,'#f4daff',x,y+h,x-1,k+1,x+1,k-1);
}

// A bowed silver edge folds over a transparent blue train. Only the
// trailing end floats, leaving the joint at the sapphire undisturbed.
function train(g,t){
 const x=55+2*sin(t),y=37+4*cos(t);
 g.beginPath();g.moveTo(4,17);
 g.bezierCurveTo(31,8,44,12,x,y);
 g.bezierCurveTo(38,23,28,46,4,17);
 g.fillStyle=ramp(g,12,18,49,36,'#5179ff','#283c9c','#81d8ff','#b6a8ff8f');g.fill();
 facet(g,'#aeebff',14,18,33,21,22,28);
 facet(g,'#619eff',22,28,33,21,40,28);
 facet(g,'#efe6ff',23,28,35,30,33,21);
 g.beginPath();g.moveTo(4,17);
 g.bezierCurveTo(24,8,44,10,x,y);
 g.bezierCurveTo(37,14,32,26,4,17);
 g.fillStyle=ramp(g,16,11,45,28,iris,snow,'#cefbff','#9dbeff',snow);g.fill();
 g.beginPath();g.moveTo(9,16);
 g.bezierCurveTo(20,22,22,41,39+3*cos(t),46+3*sin(t));
 g.bezierCurveTo(24,43,14,37,9,16);
 g.fillStyle=ramp(g,14,22,35,43,deep,blue,ice,snow);g.fill();
 facet(g,'#f7faff',15,26,24,38,17,33);
 glint(g,32,22,2+1.7*sin(t),snow);
}

// The two mirrored crescents frame open sky. Their inner silver lips
// spiral back over the darker undersides, like a turned sheet of ice.
function scroll(g,t,evolved){
 g.save();
 g.rotate(.034*sin(t));
 g.beginPath();g.moveTo(9,17);
 g.bezierCurveTo(40,13,27,-26,58,-38);
 g.bezierCurveTo(41,-17,53,20,9,17);
 g.fillStyle=ramp(g,26,16,54,-35,'#3642ac','#8a96f0',ice,'#93a3ff',snow);g.fill();
 facet(g,blue,32,5,43,-20,44,-9,39,4);
 facet(g,'#2547b4',28,13,32,5,44,-9,39,4);
 facet(g,'#68baf1',32,5,39,4,28,13);
 facet(g,snow,28,13,39,4,35,10);
 facet(g,'#e5edff',44,-9,45,-24,58,-38,48,-19);
 facet(g,ice,39,-18,58,-38,45,-24);
 facet(g,snow,39,-18,49,-33,58,-38);
 g.beginPath();g.moveTo(10,17);
 g.bezierCurveTo(34,7,31,-17,23,-11);
 g.bezierCurveTo(25,-22,40,-17,37,-6);
 g.quadraticCurveTo(34,10,10,17);
 g.fillStyle=ramp(g,23,-18,33,11,snow,ice,'#7298ee',snow);g.fill();
 facet(g,'#8583e0',25,-14,32,-16,36,-10,32,-6);
 facet(g,snow,33,3,37,-7,43,-20,38,-4);
 // Floating diamond pins and chains.
 const bob=1.7*cos(t);
 iceDrop(g,49,-9+bob,4,24);
 glint(g,49,-3+bob,2+sin(t),ice);
 if(evolved){
  iceDrop(g,56,-19-bob,3,21);
  facet(g,snow,26,-17,28,-34,34,-24);
  facet(g,blue,26,-17,28,-32,30,-22);
 }
 glint(g,42,-21,3+2*cos(t),snow);
 g.restore();
}

function diadem(g,t,evolved){
 g.save();g.translate(0,-34+1.5*cos(t));
 for(let s=-1;s<=1;s+=2){
  g.save();g.scale(s,1);
  facet(g,'#7d93ee',0,4,12,-2,23,-13,18,0,0,9);
  facet(g,ice,0,4,12,-2,17,-16,17,-3);
  facet(g,snow,0,4,12,-2,23,-13,16,-2);
  facet(g,'#556acc',0,4,16,-2,12,2,0,9);
  facet(g,snow,0,7,12,2,18,0,0,10);
  if(evolved)iceDrop(g,26,-15,3,13);
  g.restore();
 }
 iceDrop(g,0,-26,7,27);
 facet(g,snow,0,-23,2,-14,10,-11,2,-10,0,-3,-2,-10,-10,-11,-2,-14);
 glint(g,0,-12,3+cos(t),ice);
 g.restore();
}

// One sector of the eight-point setting. The wide sapphire planes
// alternate with slim, pale iridescent spurs between the cardinal points.
function ray(g,i,t){
 const diagonal=i%2!==0;
 const reach=diagonal?26:i===4?39:i===0?31:33;
 const lit=cos(t-i*PI/4);
 g.save();g.rotate(i*PI/4);
 facet(g,deep,0,-reach-1,9,-16,0,1,-9,-16);
 facet(g,diagonal?iris:ice,0,-reach,9,-16,0,-9,-9,-16);
 facet(g,diagonal?'#8297ec':blue,0,-reach,9,-16,0,-13);
 facet(g,snow,0,-reach,-9,-16,-4,-16);
 facet(g,'#e4fbff',0,-reach,9,-16,5,-18);
 facet(g,diagonal?'#cbefff':'#6fdfff',0,-reach+4,-4,-16,0,-11);
 facet(g,lit>.36?'#3289eb':'#394cb9',0,-reach+4,5,-18,0,-11);
 facet(g,'#ffffff',0,-reach,1,-19,0,-12,-1,-19);
 facet(g,lit>0?'#5261cb':'#24308d',-8,-16,0,-12,8,-16,0,0);
 facet(g,lit>0?'#5dccff':'#4871e2',-8,-16,-5,-7,0,-12);
 g.restore();
}

export function drawFrostFrame(g,t,evolved){
 g.translate(64,64);
 halo(g,0,0,61,'#395de2');
 for(let s=-1;s<=1;s+=2){
  g.save();g.scale(s,1);
  for(let i=0;i<6;i++){
   const k=(t/turn+i*.382+.15*s+1)%1;
   const x=45+9*cos(i*4);
   g.fillStyle=i%2?ice:iris;
   g.fillRect(Math.round(x),Math.round(-11+50*k),1,Math.round(2*sin(PI*k)));
  }
  train(g,t+s*.55);
  scroll(g,t+s*.38,evolved);
  glint(g,32,-30+sin(t)*2,2+2*cos(t+s),ice);
  glint(g,15,45+3*cos(t+s),1.8+1.8*sin(t+s),snow);
  g.restore();
 }
 diadem(g,t,evolved);
 iceDrop(g,0,28+1.8*sin(t),6,31);
 for(let i=0;i<8;i++)ray(g,i,t);
 // The heart stays clear at 24px. The refraction travels across it
 // independently of the stars on the outer rim.
 const shift=4*sin(t);
 const heart=ramp(g,-11+shift,-17,12+shift,15,'#76bcff','#183793','#0c105d','#274bd6','#a4daff');
 facet(g,heart,0,-23,9,-8,23,0,9,8,0,25,-9,8,-23,0,-9,-8);
 halo(g,0,0,14,'#7b77f5');
 facet(g,snow,0,-19,4,-5,17,0,4,5,0,20,-4,5,-17,0,-4,-5);
 facet(g,'#ebb9ff',0,-10,4,-1,0,11,-5,0);
 facet(g,'#a88bfa',0,-10,4,-1,0,3);
 facet(g,'#fff7fd',0,-7,1,0,0,8,-2,0);
 glint(g,-13,-13,3+2*cos(t),snow);
 glint(g,0,39+2*sin(t),3+2*sin(t),ice);
 glint(g,16,12,3-2*cos(t),ice);
}

// Light glides back down the shaft. Keep the bright head fixed on the
// projectile anchor in both the base and Stillpoint strips.
export function drawFrostArrow(g,t,signature){
 g.translate(66,40);
 const sweep=sin(t);
 facet(g,ramp(g,-65,0,-6,0,'#68faff00','#597bffd0',ice),-65,-1,-7,-4,-7,4,-65,1);
 for(let s=-1;s<=1;s+=2){
  g.save();g.scale(1,s);
  const h=signature?14:9;
  g.beginPath();g.moveTo(-6,0);
  g.bezierCurveTo(-25,0,-28,h+3,-52,h+sweep*3);
  g.quadraticCurveTo(-37,h-4,-30,3);
  g.fillStyle=ramp(g,-48,8,-12,0,'#93bdff00',iris,snow,ice);g.fill();
  facet(g,blue,-9,0,-31,h,-24,4);
  facet(g,snow,-9,0,-31,h,-20,5);
  if(signature){
   facet(g,ice,-19,9,-40,18,-34,13);
   glint(g,-27,11+sweep*2,3+sweep,snow);
  }
  g.restore();
 }
 g.save();g.rotate(-PI/2);iceDrop(g,0,-27,signature?9:7,37);g.restore();
 facet(g,snow,9,0,-14,-1,-18,-11,-20,-1,-61,0,-20,1,-18,11,-14,1);
 glint(g,-13+6*sweep,0,4+cos(t),ice);
 for(let i=0;i<6;i++){
  const u=(i/6+t/turn)%1;
  glint(g,-10-51*u,(i%2?1:-1)*(3+11*u+cos(t+i)*3),2.6*sin(u*PI),ice);
 }
}

export function drawFrostHit(g,u){
 g.translate(40,40);
 const d=1-(1-u)**3;
 halo(g,0,0,33*(1-u)+1,'#8dcaff');
 g.globalAlpha=1-u*u;
 for(let i=0;i<8;i++){
  g.rotate(PI/4);
  const r=(i%2?25:34)*d;
  iceDrop(g,0,r*.51,4-3*u,4+r*.48);
  glint(g,6,-r*(.8+u*.3),3*(1-u),i%2?iris:snow);
 }
}

// Live ornaments behind the cached stone, in the shared 50-unit crest
// space. Each milestone extends a different part of the silhouette.
export function drawFrostCrest(g,tier,t){
 const wave=sin(2*t);
 if(tier===4){
  g.beginPath();g.arc(0,0,55+wave,0,turn);
  g.strokeStyle='#a8baff91';g.lineWidth=1;g.stroke();
  iceDrop(g,0,-66,5,17);
  iceDrop(g,0,46,5,20);
 }
 for(let s=-1;s<=1;s+=2){
  g.save();g.scale(s,1);
  const x=49+2*wave,y=-17+2*cos(t*2+s);
  // A pair of freestanding pendants with crescent settings.
  g.beginPath();g.moveTo(37,22);
  g.quadraticCurveTo(x+3,18,x+5,y-5);
  g.quadraticCurveTo(x+8,20,37,22);
  g.fillStyle=ice;g.fill();
  iceDrop(g,x,y,4.6,27);
  if(tier>=2){
   // The lower train unfurls into two long prismatic sweeps.
   const end=44+wave*3;
   g.beginPath();g.moveTo(10,26);
   g.bezierCurveTo(25,45,43,17,58,end);
   g.bezierCurveTo(38,31,25,58,10,26);
   g.fillStyle='#778ef1';g.fill();
   facet(g,'#4353bc',20,35,35,32,41,39,26,41);
   facet(g,'#accdff',26,41,35,32,37,39);
   facet(g,iris,35,32,50,34,41,39);
   facet(g,ice,41,39,50,34,58,end);
   g.beginPath();g.moveTo(10,26);
   g.bezierCurveTo(25,45,43,17,58,end);
   g.bezierCurveTo(39,24,26,53,10,26);
   g.fillStyle=snow;g.fill();
   facet(g,iris,16,37,28,42,39,end+7);
   facet(g,snow,16,37,26,46,39,end+7);
  }
  if(tier>=3){
   // Frost arches over the crown, leaving the center open.
   g.beginPath();g.moveTo(4,-28);
   g.quadraticCurveTo(24,-36,35,-55-wave);
   g.quadraticCurveTo(31,-29,4,-28);
   g.fillStyle=ice;g.fill();
   facet(g,snow,13,-31,24,-40,35,-55-wave,26,-36);
   facet(g,'#758dff',8,-28,26,-36,22,-30);
   iceDrop(g,17,-54-wave,4,15);
   iceDrop(g,45,-42+wave,3,13);
  }
  if(tier===4){
   facet(g,iris,40,-19,63,-41,55,-19,49,-16);
   facet(g,ice,40,-19,63,-41,49,-16);
   facet(g,snow,40,-19,63,-41,49,-21);
   iceDrop(g,60,2+wave,4,23);
   facet(g,snow,48,-6,57,-9,60,-16,61,-9,66,-6,60,-5,58,2,57,-5);
  }
  g.restore();
 }
}
