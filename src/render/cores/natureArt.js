import {facet,glint,halo,ramp} from './gemArt.js';

const {sin,cos,PI}=Math;
const pine='#063933',ink='#08272c',leaf='#29ce68',mint='#97ffc0';
const lime='#d5ff79',ivory='#fffde0',gold='#ffda70',bronze='#905127';

// The central inclusion is a pale, two-leaf shoot. Give it a dark bed
// and a broad, continuous stem so it survives the 24px reduction.
function shoot(g,t,evolved){
 const tip=sin(t)*1.5;
 g.save();
 g.translate(0,2);
 g.rotate(.045*sin(t));
 g.fillStyle=evolved?gold:lime;
 g.beginPath();
 g.moveTo(-2,19);
 g.bezierCurveTo(-6,7,-4,-4,10,-14);
 g.bezierCurveTo(2,-4,-1,4,2,19);
 g.fill();
 g.beginPath();
 g.moveTo(0,-2);
 g.bezierCurveTo(-3,-14,9,-15,14,-20+tip);
 g.bezierCurveTo(16,-8,11,-1,0,-2);
 g.fillStyle=ivory;g.fill();
 facet(g,evolved?gold:lime,0,-2,11,-15+tip,7,-5);
 g.beginPath();
 g.moveTo(-2,7);
 g.bezierCurveTo(-15,8,-14,-3,-18,-8+tip);
 g.bezierCurveTo(-7,-8,1,-3,-2,7);
 g.fillStyle=evolved?gold:lime;g.fill();
 facet(g,ivory,-3,5,-16,-7+tip,-8,-5,-3,-1);
 glint(g,-1,2,2+sin(2*t),ivory);
 g.restore();
}

function emerald(g,t,evolved){
 const sweep=6*sin(t);
 const rim=ramp(g,-21,-34,20,31,ivory,gold,bronze,ivory,'#fee979','#ae702c',ivory);
 // A pear cut with a steep crown, a rounded pavilion and a fine gold lip.
 facet(g,ink,0,-57,19,-30,29,-10,30,7,23,23,11,33,0,37,-11,33,-23,23,-30,7,-29,-10,-19,-30);
 facet(g,rim,0,-54,18,-28,27,-9,28,7,21,22,10,31,0,35,-10,31,-21,22,-28,7,-27,-9,-18,-28);
 facet(g,pine,0,-50,16,-27,25,-9,26,7,19,21,9,29,0,32,-9,29,-19,21,-26,7,-25,-9,-16,-27);
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  const lit=side<0;
  facet(g,lit?mint:leaf,0,-50,16,-27,8,-22,0,-32);
  facet(g,lit?ivory:'#5ef792',0,-50,8,-22,0,-32);
  facet(g,lit?'#24e38e':'#068556',0,-50,16,-27,11,-31);
  facet(g,lit?'#0d9d60':'#096945',8,-22,16,-27,25,-9,18,-6);
  facet(g,lit?lime:mint,16,-27,25,-9,19,-14);
  facet(g,lit?'#42f09a':'#18c56d',18,-6,25,-9,26,7,19,7);
  facet(g,lit?ivory:mint,25,-9,26,7,23,2);
  facet(g,'#087a54',19,7,26,7,19,21,13,18);
  facet(g,lit?'#04af77':lime,26,7,19,21,18,14);
  facet(g,lit?mint:'#36ec85',13,18,19,21,9,29,0,24);
  facet(g,lit?'#0cb074':'#0c7746',0,24,9,29,0,32);
  facet(g,ivory,19,21,9,29,13,24);
  if(evolved){
   facet(g,gold,0,-53,11,-36,7,-38);
   facet(g,ivory,10,-35,16,-28,14,-27);
   facet(g,lime,0,32,9,29,4,28);
  }
  g.restore();
 }

 const table=ramp(g,-16+sweep,-18,14+sweep,19,
  '#42f590','#0f9659','#03513d','#064237','#0e9756',evolved?lime:'#4aff9c');
 facet(g,table,0,-32,8,-22,18,-6,19,7,13,18,0,24,-13,18,-19,7,-18,-6,-8,-22);
 facet(g,'#72ffb680',-18,-6,-8,-22,0,-32,-3,-18);
 facet(g,'#074e4390',13,18,19,7,18,-6,11,9);
 facet(g,'#d0ffb94d',-18,-6,-6,-20,3,-21,-18,1);
 facet(g,'#eaffce45',4+sweep,-20,6+sweep,-16,-12+sweep,8,-14+sweep,4);
 shoot(g,t,evolved);
 glint(g,-20+3*cos(t),-19-6*cos(t),3+2*sin(t),ivory);
 glint(g,20+3*sin(t),17-5*sin(t),2-2*sin(t),lime);
}

// Each leaf folds about its midrib. The bright plane faces the core and
// the notched shadow plane faces outward. The tip leads the opening motion.
function frond(g,t,lower){
 g.save();
 g.translate(lower?7:15,lower?34:24);
 g.rotate((lower ? .4 : -.075)+.074*sin(t));
 const x=(lower?37:40)+cos(t),y=(lower?-39:-53)+2*sin(t);
 const mid=24+cos(t),fold=-20+2*sin(t-.5);
 const light=lower?lime:mint;
 const face=ramp(g,3,0,x,y,pine,'#179755',lower?'#88ec52':'#34de77',light);
 facet(g,ink,-3,3,9,-17,mid-5,fold-11,x+2,y-4,x+2,y+16,mid+12,fold+5,mid+8,fold+4,mid+8,fold+9,17,0);
 facet(g,face,0,0,11,-16,mid-4,fold-10,x,y,mid,fold);
 facet(g,lower?'#46c349':'#099559',0,0,mid,fold,x,y,x,y+14,mid+10,fold+3,mid+5,fold+2,mid+6,fold+8,16,-2);
 facet(g,pine,0,0,mid,fold,16,-2);
 facet(g,lower?'#4c9b2d':'#067148',mid,fold,x,y+14,mid+10,fold+3);
 facet(g,leaf,mid,fold,x,y,x-5,y+15);
 facet(g,light,0,0,mid,fold,x,y,mid-2,fold-1);
 facet(g,ivory,mid-4,fold-10,x,y,mid+2,fold-12);
 facet(g,light,mid,fold,mid+5,fold+2,mid+11,fold+2);
 facet(g,light,11,-16,mid-4,fold-10,mid-4,fold-6);
 facet(g,light,10,-6,17,-10,22,-10);
 g.restore();
}

// A tiny ivory blossom replaces the closed bud on the evolved setting.
function bloom(g,t){
 g.save();g.rotate(.16*sin(t));
 for(let i=0;i<5;i++){
  g.rotate(2*PI/5);
  const h=10+.8*cos(t+i);
  facet(g,pine,0,0,-5,-6,-3,-h,0,-h-2,4,-h,5,-6);
  facet(g,ivory,0,0,-4,-6,-2,-h,1,-h-1,4,-7);
  facet(g,'#91edac',0,0,1,-h,4,-7);
 }
 facet(g,bronze,-5,0,0,-5,5,0,0,5);
 facet(g,gold,-4,-1,0,-4,4,0,0,4);
 g.fillStyle=ivory;g.fillRect(-2,-2,3,3);
 g.restore();
}

function setting(g,t,evolved){
 const x=30+1.5*sin(t),y=-33+2*cos(t);
 // The two stamens curve around the crown, leaving dark sky between them.
 g.beginPath();g.moveTo(20,17);
 g.bezierCurveTo(48,-5,x-13,y+10,x,y);
 g.strokeStyle=pine;g.lineWidth=4;g.stroke();
 g.strokeStyle=gold;g.lineWidth=1.8;g.stroke();
 g.save();g.translate(x,y);
 if(evolved)bloom(g,t);
 else{
  g.rotate(.32+.16*sin(t));
  facet(g,bronze,0,-9,5,0,0,8,-5,0);
  facet(g,gold,0,-8,4,0,0,6,-4,0);
  facet(g,ivory,0,-8,0,5,-4,0);
  glint(g,0,-4,1.6+sin(t),ivory);
 }
 g.restore();
 frond(g,t,false);
 frond(g,t-.64,true);
 // Gold calyx curls around the base, below the two leaves.
 g.beginPath();g.moveTo(0,34);
 g.bezierCurveTo(13,42,34,38,43,24);
 g.bezierCurveTo(35,44,12,46,0,38);
 g.fillStyle=ramp(g,0,34,42,23,bronze,gold,ivory,'#d49229',gold);g.fill();
 facet(g,ivory,5,37,22,38,17,40);
}

export function drawNatureFrame(g,t,evolved){
 g.save();g.translate(64,64);
 halo(g,0,0,60,'#30eb78');
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  setting(g,t+side*.3,evolved);
  g.restore();
 }
 emerald(g,t,evolved);
 // A suspended dewdrop moves independently of the central stone.
 const drop=49+2*sin(t-.8);
 facet(g,gold,0,32,4,37,0,43,-4,37);
 facet(g,ivory,0,33,1,37,0,41,-3,37);
 facet(g,pine,0,drop-8,7,drop,0,drop+10,-7,drop);
 facet(g,evolved?gold:mint,0,drop-7,5,drop,0,drop+8,-5,drop);
 facet(g,evolved?'#ffab2d':'#09a660',0,drop-5,4,drop,0,drop+7);
 glint(g,-2,drop-1,2+cos(t),ivory);
 for(let i=0;i<6;i++){
  const u=(t/(2*PI)+i/6)%1;
  const x=(i%2?-1:1)*(53-32*u*u+3*sin(t+i));
  glint(g,x,22-79*u,3*sin(PI*u),i%3?lime:gold);
 }
 g.restore();
}

// Unlike the cached jewel, the evolving vine is drawn in the 100-unit
// crest space. Keep these paths flat and inexpensive in the combat loop.
export function drawNatureCrest(g,tier,time){
 for(const side of [-1,1]){
  const sway=sin(time*2.2+side*.6);
  const x=46+1.5*sway,y=-6-8*tier;
  g.save();
  g.scale(side,1);
  g.beginPath();
  g.moveTo(6,27);
  g.bezierCurveTo(28,46,57+2*sway,22,x,y);
  g.bezierCurveTo(53+2*sway,24,24,39,6,27);
  g.fillStyle=tier>=3?gold:mint;g.fill();

  // Leaves fan out in pairs. The ends open into ivory flowers at tier 4.
  for(let i=0;i<tier;i++){
   g.save();
   // Sample the outer Bezier, keeping the petiole attached as the stem sways.
   const u=.4+.16*i,v=1-u;
   g.translate(6*v**3+84*v*v*u+3*(57+2*sway)*v*u*u+x*u**3,
    27*v**3+138*v*v*u+66*v*u*u+y*u**3);
   g.rotate(.67-i*.48+.1*sin(time*2+i+side));
   facet(g,pine,-4,0,5,-5,15,-3,8,3,3,4);
   facet(g,leaf,-3,0,5,-4,14,-3,6,3);
   facet(g,lime,-2,0,5,-4,14,-3,6,0);
   g.restore();
  }
  // The large outer leaves open first. The vine then produces a bud,
  // twin blossoms and finally a complete flowering arch over the gem.
  if(tier===4){
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(28,-56,0,-49);
   g.strokeStyle=gold;g.lineWidth=2;g.stroke();
   facet(g,leaf,12,-49,19,-58,34,-58,24,-48);
   facet(g,lime,12,-49,19,-58,34,-58,21,-55);
  }
  g.translate(x,y);
  g.rotate(.07*sway);
  facet(g,pine,-1,21,-7,1,1,-13,14,-20,13,1,6,14);
  facet(g,leaf,-1,21,-5,1,3,-12,14,-20,11,0,5,11);
  facet(g,lime,-1,21,3,-5,14,-20,10,-2);
  facet(g,mint,-1,21,-2,9,3,-5,10,-12,4,-2);
  if(tier>=3){
   g.translate(-1,2);
   bloom(g,time+side);
  }else if(tier===2){
   facet(g,bronze,-1,6,-10,-6,-7,-20,1,-14,5,-17,6,-4);
   facet(g,gold,-1,4,-9,-6,-7,-18,0,-9,4,-15,4,-4);
   facet(g,ivory,-1,1,-7,-9,-7,-18,0,-9);
  }
  g.restore();
 }
 if(tier===4){
  g.save();g.translate(0,-49);bloom(g,time);g.restore();
 }
}
