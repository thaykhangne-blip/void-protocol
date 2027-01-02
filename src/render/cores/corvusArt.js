// The cached amethyst and live effects share a four-point rift.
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

// The raised edges leave a narrow opening through the middle. Move the
// reflections independently of the cut so both halves stay in register.
function amethyst(g,t,tier){
 const b=sin(t),w=31+tier,h=43+tier;
 halo(g,0,0,57,'#6826bf');
 for(const s of [-1,1]){
  g.save();g.scale(s,1);g.translate(2+b,0);
  const shine=.5+.5*sin(t+s);
  cut(g,black,-2,-h-5,w+6,-6,w+2,12,-2,h+6,6,0);
  cut(g,tier>=2?'#d79b73':'#9773e2',0,-h-3,w+4,-6,w,11,0,h+4,7,0);
  cut(g,ink,0,-h,w+2,-5,w-2,10,0,h+2,9,0);
  cut(g,ramp(g,5,-h,w,8,'#dbcfff','#8249e2','#451990','#1d0939'),0,-h,w,-5,w-3,10,0,h,7,1);
  cut(g,'#a18cff',0,-h,w,-5,19,-12);
  cut(g,'#48309a',0,-h,19,-12,11,-16);
  cut(g,'#281044',11,-16,19,-12,w-4,7,15,12);
  cut(g,ramp(g,21,-12,31,9,'#b688ff','#6132bd','#2c1068'),19,-12,w,-5,w-3,10,24,4);
  cut(g,'#805af1',w-3,10,0,h,15,12);
  cut(g,'#331258',24,4,w-3,10,15,12);
  cut(g,'#c957ba',0,h,9,14,15,12);
  cut(g,'#75256a',9,14,7,0,15,12);
  cut(g,'#170528',0,-h,11,-16,15,12,0,h,-4,1);
  cut(g,'#401068',11,-16,15,12,6,-1);
  cut(g,'#722596',11,-16,12,7,9,-6);
  cut(g,'#8f2eb9',0,-h,11,-16,7,-20);
  cut(g,'#e453cb',0,h,15,12,9,20);
  cut(g,ice,0,-h,19,-12,12,-20);
  cut(g,lilac,w,-5,w-3,10,w-4,3);
  cut(g,mist,w-3,10,0,h,16,19);
  g.globalAlpha*=shine;
  cut(g,ice,19,-12,w,-5,23,-8);
  cut(g,'#ffaddf',9,14,15,12,3,34);
  g.restore();
 }
 halo(g,0,0,23,'#bb1f97');
 seam(g,0,0,.045,52,12,1+.11*b);
 fissure(g,29,10,'#d252e8');
 fissure(g,23+2*b,7,ice);
 glint(g,-20,-13,2+sin(t),mist);
 glint(g,19,17,2+cos(t),ice);
}

// A pair of crescent settings follows the curve of the scythe. Small
// lozenges catch light in sequence along the inside of each band.
function crescent(g,t,tier){
 const tip=3+3*sin(t);
 g.beginPath();g.moveTo(5,-51);
 g.bezierCurveTo(36,-61,63,-23,51,14);
 g.bezierCurveTo(47,29,30,45,tip,49);
 g.bezierCurveTo(43,24,42,4,42,-11);
 g.bezierCurveTo(41,-34,19,-48,5,-51);
 g.fillStyle=ramp(g,41,-47,41,47,'#a890ff','#452581',black,'#a944b4',lilac);g.fill();
 g.beginPath();g.moveTo(5,-51);
 g.bezierCurveTo(35,-59,61,-20,49,14);
 g.bezierCurveTo(43,29,29,43,tip,49);
 g.bezierCurveTo(36,32,48,8,43,-16);
 g.bezierCurveTo(39,-34,21,-49,5,-51);
 g.fillStyle=ink;g.fill();
 g.beginPath();g.moveTo(5,-51);
 g.bezierCurveTo(20,-54,51,-36,51,-3);
 g.bezierCurveTo(46,-34,22,-52,5,-51);
 g.fillStyle=tier?gold:lilac;g.fill();
 g.beginPath();g.moveTo(44,-7);
 g.bezierCurveTo(49,26,6,42,tip,49);
 g.bezierCurveTo(23,36,42,22,44,-7);
 g.fillStyle=tier?'#c38377':'#9564d2';g.fill();
 for(let i=0;i<5;i++){
  const a=-.77+i*.32;
  g.save();g.rotate(a);g.translate(48,-5);
  const light=(.5+.5*cos(t-i*.85))**3;
  cut(g,'#512578',-3,0,1,-7,3,0,1,5);
  cut(g,ink,-2,0,1,-5,2,0,1,3);
  g.globalAlpha*=.22+.78*light;
  cut(g,tier?gold:lilac,-3,0,1,-7,-1,0,1,5);
  g.restore();
 }
 if(tier>=1)scaleShard(g,47,-7,-1.32,13,4,true);
 if(tier>=2){
  scaleShard(g,44,19,2.19,21,4);
  glint(g,42,22,2+sin(t),mist);
 }
}

export function drawCorvusFrame(g,t,evolved=false,tier=evolved?3:0){
 g.save();g.translate(64,64+1.2*sin(t));
 halo(g,0,0,61,'#471069');
 if(tier>=2){
  for(const s of [-1,1]){
   g.save();g.scale(s,s);
   seam(g,0,-44,0,17,5);
   scaleShard(g,-28,-42,1.04,11,3,true);
   g.restore();
  }
 }
 amethyst(g,t,tier);
 for(const s of [-1,1]){
  g.save();g.scale(s,s);g.rotate(-.22+.08*sin(t));
  crescent(g,t+(s<0?PI:0),tier);
  g.restore();
 }
 if(tier>=3)for(const s of [-1,1]){
  g.save();g.scale(s,s);
  scaleShard(g,0,-50,-PI/2,23,6,true);
  for(const j of [-1,1]){
   g.save();g.scale(j,1);
   cut(g,gold,0,-46,19,-56,11,-46,0,-41);
   cut(g,ink,2,-45,16,-53,10,-47);
   if(tier===4)scaleShard(g,31,-40,-.81,21,4);
   g.restore();
  }
  glint(g,0,-52,2+cos(t),ivory);
  g.restore();
 }
 g.restore();
}

export function drawCorvusCrest(g,tier,time){
 const t=time*PI*1.5;
 for(let i=0;i<6;i++){
  const a=i*PI/3+.11*sin(t),d=44+tier;
  g.beginPath();g.arc(0,0,d,a-.39,a+.39);
  g.lineWidth=tier===4?1.4:1;g.strokeStyle=tier>=3?'#dfa877':'#8661cb';g.stroke();
  scaleShard(g,d*cos(a),d*sin(a),a,5+tier*1.5,2+tier*.42,tier>=2);
  if(tier===4&&i%3)seam(g,44*cos(a),44*sin(a),a+PI/2,14,4);
 }
}

// Vipers resolve as splinters of the central gem. A narrow, sinuous
// wake carries the motif without adding a second silhouette in flight.
export function riftShard(g,x,y,w,t,angle=0){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(w/40,w/40);
 const sway=3.2*sin(t);
 g.beginPath();g.moveTo(-24,3+sway);
 g.bezierCurveTo(-14,-7-sway,-10,6+sway,4,-2);
 g.bezierCurveTo(-8,11+sway,-15,-5-sway,-24,3+sway);
 g.fillStyle='#ad79edbd';g.fill();
 cut(g,ink,-10,0,0,-7,15,0,0,7);
 scaleShard(g,3,0,0,23,5);
 cut(g,ice,-4,0,2,-1.6,14,0,2,1.6);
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
