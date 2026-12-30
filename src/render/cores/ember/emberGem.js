import {facet,glint,halo,ramp} from '../gemArt.js';

const {sin,cos,PI,round}=Math;
const tau=2*PI;
const gold='#ffe289',hot='#fff9cc';

// Two pieces of volcanic glass cradle the flame. Keep a dark band between
// the gold edges and the fire so the centre survives the 24px mini strip.
function shell(g,side,t){
 g.save();
 g.scale(side,1);
 const h=-31;
 const bronze=ramp(g,5,33,30,-20,'#fff7ad','#f2500c','#841326','#ffaf27',hot);
 const stone=ramp(g,12,24,24,-15,'#330d24','#84142b','#240c22','#550d20');
 facet(g,'#2c0a20',-1,43,-12,20,14,1,24,-17,27,h,36,-7,33,12,22,25);
 facet(g,bronze,0,42,4,22,21,-4,27,h,35,-7,31,12,20,25);
 facet(g,stone,0,34,1,18,17,-4,27,h,29,-2,26,12,16,24);
 // A swept lip and a row of cut faces lit from below.
 facet(g,'#cc280e',0,30,15,11,23,-7,27,h,24,6,17,19);
 facet(g,'#ff8511',0,29,14,11,22,-6,27,h,23,-3,15,15);
 facet(g,gold,7,21,17,6,23,-10,18,8);
 facet(g,'#170d24',3,32,20,16,29,-4,25,14);
 facet(g,'#f44310',9,31,25,14,32,8,20,24);
 facet(g,gold,10,30,25,14,20,24);
 facet(g,'#b22019',27,h,35,-7,29,-3);
 facet(g,'#ff9820',27,h,33,-7,30,-4);
 facet(g,hot,27,h,31,-7,29,0);
 facet(g,'#ff7121',29,0,35,-7,32,9,25,14);
 facet(g,gold,30,1,35,-7,32,7);
 facet(g,hot,33,-4,35,-7,33,6,31,9);
 facet(g,side>0?'#a82210':'#ff9e14',0,27,14,25,0,42);
 facet(g,side>0?gold:hot,0,32,12,26,0,41);
 glint(g,31,-5,2+2*cos(2*t+side*1.6),gold);
 g.restore();
}

// Each layer follows the one below it with a small delay. The upper
// tongue drifts farther than the root, which stays fixed inside the shell.
function tongue(g,t,paint){
 const x=8*sin(2*t),y=5*cos(3*t),curl=4*cos(2*t);
 g.fillStyle=paint;
 g.beginPath();
 g.moveTo(0,21);
 g.bezierCurveTo(-12,16,-23,6,-19,-9);
 g.bezierCurveTo(-18,-14,-16,-18,-20+curl,-27+y);
 g.bezierCurveTo(-12,-23,-14,-16,-10,-13);
 g.bezierCurveTo(-14+x,-31,5+x,-34,-4+x,-49+y);
 g.bezierCurveTo(18+x,-36+y,-1+curl,-26,11,-18);
 g.bezierCurveTo(15,-21,17,-27,15-curl,-32-y);
 g.bezierCurveTo(24,-24,17,-15,20,-9);
 g.bezierCurveTo(24,6,10,16,0,21);
 g.fill();
}

// The glass opens into a shallow cup as the fire grows. Its dark inner
// edge separates the white-hot root from the rings crossing in front.
function bowl(g,t,tier){
 const top=-25+4*tier;
 for(const side of [-1,1]){
  g.save();
  g.scale(side,1);
  function lip(color,x,y,h,depth){
   g.fillStyle=color;
   g.beginPath();
   g.moveTo(-1,depth);
   g.bezierCurveTo(16,depth-5,x+5,17,x,top+y);
   g.bezierCurveTo(x-3,top+y+12,17,h,-1,h);
   g.fill();
  }
  lip('#260a1c',35,0,12,41);
  lip(ramp(g,26,top,8,37,hot,'#ff9220','#942035','#ffba23'),34,2,13,39);
  lip('#41112b',31,5,15,33);
  lip('#ff6412',31,4,14,21);
  lip(gold,30,7,14,17);
  glint(g,31,5+3*sin(2*t+side),1.6+1.3*cos(2*t+side),gold);
  g.restore();
 }
}

// Each layer follows the heat upwards with a slight delay. Keep the
// control points relative to the height, even in the shortest tongue.
function plume(g,t,w,height,bend,color){
 const wave=sin(2*t),drift=cos(2*t);
 const tip=bend+7*wave,h=height+3*cos(3*t);
 g.fillStyle=color;
 g.beginPath();
 g.moveTo(0,0);
 g.bezierCurveTo(-16*w,-h*.10,-24*w,-h*.25,(-17+3*drift)*w,-h*.47);
 g.bezierCurveTo((-11+6*wave)*w,-h*.67,(tip+17)*w,-h*.76,tip*w,-h);
 g.bezierCurveTo((tip+26)*w,-h*.85,(5+6*drift)*w,-h*.6,16*w,-h*.44);
 g.bezierCurveTo(28*w,-h*.24,13*w,-h*.08,0,0);
 g.fill();
}

function stream(g,t,x,width,height,bend,bright){
 g.save();
 g.translate(x,18);
 const w=width/40;
 plume(g,t,w,height,bend,ramp(g,0,-height,0,0,'#ff7410',bright?'#ff8b0c':'#f42905','#970e17','#fb5409'));
 g.scale(.86,.94);
 plume(g,t-.16,w,height,bend,ramp(g,0,-height,0,0,gold,bright?'#ffcb1a':'#ff7906','#ff4b03'));
 g.scale(.74,.87);
 plume(g,t-.32,w,height,bend,ramp(g,0,-height,0,0,bright?hot:'#ffef6b',bright?'#fffa98':'#ff9612','#fff090'));
 g.scale(.69,.78);
 plume(g,t-.60,w,height,bend,bright?'#fffefa':'#fff9ae');
 g.restore();
}

// A wave breaking towards the centre runs up each side. The narrow
// outer lick pulls away as the tip of the wave curls inward.
function curl(g,t,side,w,h,bright){
 const a=4*sin(2*t),b=5*cos(3*t);
 g.save();
 g.translate(0,17);
 g.scale(side,1);
 function wave(color,lag){
  g.fillStyle=color;
  g.beginPath();
  g.moveTo(0,0);
  g.bezierCurveTo(27*w,-4*h,39*w,-23*h,(32+a)*w,-37*h);
  g.bezierCurveTo((29+a)*w,-44*h,(24+a+lag)*w,-50*h,(31+a+lag)*w,(b-57)*h);
  g.bezierCurveTo((14+a)*w,(b-47)*h,31*w,-34*h,17*w,-24*h);
  g.bezierCurveTo(22*w,-33*h,15*w,-37*h,10*w,-39*h);
  g.bezierCurveTo(15*w,-24*h,-6*w,-19*h,0,0);
  g.fill();
 }
 wave(ramp(g,0,-54,0,0,'#ff7e0c','#ff3000','#a30c17'),0);
 g.scale(.92,.89);
 wave(bright?'#ffbc0f':'#ff6d02',-1);
 g.scale(.89,.85);
 wave(bright?hot:gold,-2);
 g.restore();
}

// A crescent of fuel wraps around a bright rolling pocket of gas.
function furnace(g,t){
 g.save();
 g.translate(0,-6);
 g.rotate(.20*sin(2*t));
 const layers=['#dc2706','#ff760b','#ffc529',hot];
 for(let i=0;i<layers.length;i++){
  const dx=4*cos(t*2+i*.45);
  g.fillStyle=layers[i];
  g.beginPath();
  g.moveTo(-8,26);
  g.bezierCurveTo(-38,6,-26,-20,dx,-29);
  g.bezierCurveTo(17+dx,-35,20,-43,10+dx,-52);
  g.bezierCurveTo(38+dx,-41,17,-21,2,-14);
  g.bezierCurveTo(-18,-6,-14,10,3,17);
  g.fill();
  g.scale(.84,.89);
 }
 g.restore();
}

// Wisps lifted from the outer folds. Each one thins as it peels away.
function wisp(g,t,side,x,y,length,color){
 const bend=3*cos(2*t),sway=6*sin(3*t);
 g.save();
 g.scale(side,1);
 g.translate(x,y);
 g.fillStyle=color;
 g.beginPath();
 g.moveTo(0,0);
 g.bezierCurveTo(23+bend,-length*.43,5+sway,-length*.8,17+sway,-length);
 g.bezierCurveTo(1+sway,-length*.75,19+bend,-length*.39,0,0);
 g.fill();
 g.restore();
}

function risingFire(g,t,tier){
 const full=tier===4;
 halo(g,0,-9,51,full?'#ff920c':'#ff3e03');
 if(tier===1){
  stream(g,t,0,48,74,-12,false);
 }else if(tier===2){
  stream(g,t,-10,36,69,-16,false);
  stream(g,t+.72,8,37,74,9,false);
 }else if(tier===3){
  stream(g,t,-6,47,64,-10,false);
 }else{
  stream(g,t,0,64,74,-12,true);
 }
 for(const side of [-1,1]){
  const u=t+side*.78;
  const w=.71+tier*.11+.055*cos(2*u);
  const h=full?1.08+.09*sin(2*u):tier===3?.86:.72;
  curl(g,u,side,w,h,full);
  wisp(g,u,side,w*23,5,h*46,'#ff5c0b');
  wisp(g,u,side,w*18,4,h*33,gold);
  if(full)wisp(g,u-.5,side,27,-4,39,gold);
 }
 if(tier===3)furnace(g,t);
 const heat=tier===3?46:full?72:52;
 stream(g,t-.65,0,19+5*tier,heat,full?-9:8,tier!==3);
 wisp(g,t,1,0,10,heat*.78,'#fff4a4');
 wisp(g,t+.3,-1,3,8,heat*.63,'#fff');
 bowl(g,t,tier);
}

function fireheart(g,t){
 const wave=sin(2*t),rise=cos(3*t);
 const fire=ramp(g,0,-45,0,18,'#ff7110','#ff2806','#df1706','#ff5513');
 const amber=ramp(g,0,-40,0,14,'#ffcc32','#ff7807','#ffb919','#fff688');
 const light=ramp(g,0,-32,0,11,gold,'#fff37c',hot,'#ffffff');
 facet(g,'#31091d',0,32,-26,3,-27,-30,-12,-17,0,-34,12,-17,27,-30,26,3);
 halo(g,0,-9,48,'#ff3703');
 tongue(g,t,fire);
 g.save();
 g.scale(.82,.88);
 tongue(g,t-.24,amber);
 g.scale(.74,.75);
 tongue(g,t-.5,light);
 g.restore();
 // A spiral of molten amber curls around a white-hot seed.
 const x=3*wave;
 g.fillStyle=ramp(g,0,-29,0,14,'#ffac13','#fb4902','#d72504','#ff9623');
 g.beginPath();
 g.moveTo(1,17);
 g.bezierCurveTo(-19,6,-7+x,-14,4+x,-26+rise*3);
 g.bezierCurveTo(-6+x,-8,19,0,12,-16);
 g.bezierCurveTo(19,-5,12,10,1,17);
 g.fill();
 facet(g,gold,-1,16,-9,2,x,-16+rise*3,5,-4,10,0,6,10);
 facet(g,hot,0,15,-7,3,x,-10+rise*2,8,2);
 facet(g,'#fff',0,13,-5,4,x,-8+rise*2,5,2);
 facet(g,hot,-15,-17+rise*4,-10,-5,-10,3,-15,-6);
 facet(g,gold,-19,-6,-14,3,0,18,-12,10);
 for(const side of [-1,1])shell(g,side,t);
}

function cinders(g,t){
 for(let i=0;i<7;i++){
  const u=(t/tau+i*.43)%1;
  const dx=round((i%2?-1:1)*(10+i*2-6*u)+4*sin(i+t*3));
  const dy=round(-17-41*u),h=round((4+i%3)*sin(PI*u));
  if(!h)continue;
  facet(g,i%3?gold:'#ff6414',dx,dy,dx-1,dy-h,dx+2,dy-h*1.6,dx+1,dy-h*.4);
 }
 facet(g,'#ff9621',0,28,6,33,0,43,-6,33);
 facet(g,hot,0,29,3,33,0,39,-3,33);
 glint(g,0,33,3+sin(3*t),gold);
}

// Ribbons advance on two inclined ellipses. Split at the line of nodes
// so the far half really disappears behind the core.
function orbit(g,t,second,front,evolved){
 const spin=second?-1:1;
 const rx=second?50:56,ry=second?23:18;
 const tilt=(second?.60:-.36)+.06*sin(t+(second?PI:0));
 const offset=spin*t+(second?2.3:.35);
 const base=(second?.72:1)*(evolved?1.16:1);
 const start=front?0:PI;
 g.save();
 g.rotate(tilt);
 g.globalAlpha=front?1:.82;
 const line=(color,width,shift)=>{
  g.strokeStyle=color;
  g.lineWidth=width*base;
  g.beginPath();
  g.ellipse(0,0,rx+shift,ry+shift,0,start,start+PI);
  g.stroke();
 };
 line('#ff32002c',13,0);
 line('#ff570052',7,0);
 line('#db2c15',4,0);
 line('#ff7214',2.8,0);
 line('#ffe362',1.3,.55);
 line('#ff982790',.8,-3.3);
 // Follow the true curve through the tight turns. Each trailing tongue
 // opens out from the ribbon, then curls back into its own fine tip.
 for(let i=0;i<10;i++){
  const a=offset+i*tau/10+.16*sin(i*9);
  if((sin(a)>=0)!==front)continue;
  const heat=.5+.5*sin(i*2+t*3);
  const long=i%3===0;
  const length=(long?.83:.33+.26*heat)*(second?.85:1);
  const lift=base*(long?7+3*heat:3+4*heat)*(i%3===2?-.8:1);
  const ax=rx*cos(a),ay=ry*sin(a);
  function lick(span,h,w,color){
   const b=a-span*spin,c=a-span*.42*spin;
   const x=(rx+h*.78)*cos(b),y=(ry+h*.78)*sin(b);
   g.beginPath();
   g.moveTo(ax,ay);
   g.bezierCurveTo((rx+w)*cos(c),(ry+w)*sin(c),
    (rx+h*1.52)*cos(c),(ry+h*1.52)*sin(c),x,y);
   g.bezierCurveTo((rx+h*.28)*cos(c),(ry+h*.28)*sin(c),
    (rx-w*.6)*cos(c),(ry-w*.6)*sin(c),ax,ay);
   g.fillStyle=color;g.fill();
  }
  lick(length,lift,4*base,'#ff3c0b');
  lick(length*.92,lift*.9,2.7*base,'#ff9d13');
  lick(length*.7,lift*.65,1.7*base,hot);
  if(long){
   const b=a-.23*spin;
   halo(g,ax,ay,11,'#ff930c');
   g.fillStyle=hot;
   g.fillRect(round(ax)-1,round(ay)-1,3,2);
   g.fillRect(round((rx+4)*cos(b)),round((ry+4)*sin(b)),2,1);
  }
 }

 g.restore();
}

export function drawEmberGem(g,t,evolved,tier=evolved?3:0){
 g.save();
 g.translate(64,64);
 halo(g,0,0,62,'#e52e0b');
 orbit(g,t,true,false,evolved);
 orbit(g,t,false,false,evolved);
 if(tier)risingFire(g,t,tier);
 else fireheart(g,t);
 cinders(g,t);
 orbit(g,t,true,true,evolved);
 orbit(g,t,false,true,evolved);
 for(let i=0;i<(evolved?18:10);i++){
  const u=(i*.382+t/tau)%1;
  const x=(i%2?-1:1)*(34+(i*7%19)-u*12)+4*cos(t+i);
  const y=33-78*u+sin(i*6)*9;
  const h=round((i%4+1)*sin(PI*u));
  g.fillStyle=i%3?'#ff7322':'#ffe489';
  if(h)g.fillRect(round(x),round(y),h>2?2:1,h);
 }
 g.restore();
}
