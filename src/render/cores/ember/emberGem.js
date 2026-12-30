import {facet,glint,halo,ramp} from '../gemArt.js';

const {sin,cos,PI,round}=Math;
const tau=2*PI;
const gold='#ffe289',hot='#fff9cc';

// Two pieces of volcanic glass cradle the flame. Keep a dark band between
// the gold edges and the fire so the centre survives the 24px mini strip.
function shell(g,side,t,evolved){
 g.save();
 g.scale(side,1);
 const h=evolved?-38:-31;
 const bronze=ramp(g,5,33,30,-20,'#fff7ad','#f2500c','#841326','#ffaf27',hot);
 const stone=ramp(g,12,24,24,-15,'#330d24','#84142b','#240c22','#550d20');
 facet(g,'#2c0a20',-1,43,-12,20,14,1,24,-17,27,h,36,-7,33,12,22,25);
 facet(g,bronze,0,42,4,22,21,-4,27,h,35,-7,31,12,20,25);
 facet(g,stone,0,34,1,18,17,-4,27,h,29,-2,26,12,16,24);
 // A swept lip and a row of cut faces lit from below.
 facet(g,'#cc280e',0,30,15,11,23,-7,27,h,24,6,17,19);
 facet(g,'#ff8511',0,29,14,11,22,-6,27,h,23,-3,15,15);
 facet(g,evolved?hot:gold,7,21,17,6,23,-10,18,8);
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
 if(evolved){
  facet(g,'#ffd459',0,29,16,19,23,9,20,17);
  facet(g,hot,0,29,16,19,12,24);
  facet(g,gold,21,0,15,-12,20,-8,22,-22,24,-14);
 }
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

function fireheart(g,t,evolved){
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
 if(evolved){
  halo(g,0,-4,27,'#fff36b');
  facet(g,hot,-20,-5,-4,-9,0,-31,4,-9,20,-5,4,-2,0,13,-4,-2);
  facet(g,'#ff7810',0,-18,6,-5,0,5,-6,-5);
  facet(g,'#ffb400',0,-18,0,5,-6,-5);
  facet(g,'#fffcee',0,-12,3,-5,0,0,-3,-5);
 }
 for(const side of [-1,1])shell(g,side,t,evolved);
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

export function drawEmberGem(g,t,evolved){
 g.save();
 g.translate(64,64);
 halo(g,0,0,62,'#e52e0b');
 orbit(g,t,true,false,evolved);
 orbit(g,t,false,false,evolved);
 fireheart(g,t,evolved);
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
