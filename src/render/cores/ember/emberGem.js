import {facet,glint,halo,ramp} from '../gemArt.js';

const {sin,cos,PI,round}=Math;
const tau=2*PI;
const gold='#ffe289',hot='#fff9cc';

// The broad cuts stay fixed while their reflections follow the fire.
function topaz(g,t,evolved){
 const k=sin(t),shine=cos(t);
 const height=evolved?47:43,w=evolved?34:31;
 const edge=ramp(g,-w,-25,w,31,hot,'#ff9c25','#b4310d','#ff7827',gold);
 const orange=ramp(g,-15,-37,14,26,'#ffb837','#ff7213','#ca2405','#ff8410');
 facet(g,'#58132a',0,-height-2,w+2,-18,w+2,16,0,height+2,-w-2,16,-w-2,-18);
 facet(g,edge,0,-height,w,-17,w,15,0,height,-w,15,-w,-17);
 facet(g,orange,0,2-height,w-2,-16,w-2,14,0,height-2,2-w,14,2-w,-16);
 // Crown, girdle and pavilion. The dark right bevel gives the fire
 // crossing in front enough contrast to read at gameplay size.
 facet(g,'#ffbd3f',2-w,-16,0,2-height,-14,-22);
 facet(g,'#fff08e',2-w,-16,-14,-22,-20,-2);
 facet(g,'#e8490b',-14,-22,0,2-height,2,-26);
 facet(g,'#ff8d1a',2,-26,0,2-height,w-2,-16);
 facet(g,'#ffda50',2,-26,w-2,-16,15,-18);
 facet(g,'#ad1d0b',15,-18,w-2,-16,20,5);
 facet(g,'#ff8420',20,5,w-2,-16,w-2,14);
 facet(g,'#8a1820',20,5,w-2,14,14,22,4,18);
 facet(g,'#ffb322',14,22,w-2,14,0,height-2);
 facet(g,'#be250a',-12,15,14,22,0,height-2);
 facet(g,'#ff8e0e',-12,15,0,height-2,2-w,14);
 facet(g,'#df3709',-20,-2,-12,15,2-w,14);
 facet(g,'#ff9117',2-w,-16,-20,-2,2-w,14);
 facet(g,'#ffca35',2-w,14,-20,-2,-17,14);

 // A warm, translucent center with a polished, off-axis window.
 const face=ramp(g,-12+6*k,-23,7+6*k,21,'#ff9823','#ff5306','#ff7306','#ffb416','#ffeb65');
 facet(g,face,-14,-22,2,-26,15,-18,20,5,14,22,-12,15,-20,-2);
 facet(g,'#ffdc4a',-14,-22,2,-26,15,-18,-7,-16);
 facet(g,'#ff7a10',-14,-22,-7,-16,-20,-2);
 facet(g,'#ffb124',-20,-2,-7,-16,-12,15);
 facet(g,'#f8460e',15,-18,20,5,8,1);
 facet(g,'#ff8c0c',20,5,14,22,8,1);
 facet(g,'#fff497',-12,15,14,22,1,16);
 facet(g,'#ffb121',-12,15,0,height-2,-6,20);
 facet(g,'#ff6715',-6,20,14,22,0,height-2);
 const flash=ramp(g,-20,-14,16,15,'#fff9c7bd','#ffe36748','#ffb73400');
 facet(g,flash,-20,-2,-14,-22,2,-26,9,-19,-12,8);
 facet(g,hot,-14,-22,0,2-height,-10,-22,-20,-2);
 facet(g,'#fff9c7',2-w,-16,0,-height,0,4-height);
 facet(g,'#ffcd55',0,-height,w,-17,22,-20);
 facet(g,gold,15,-18,20,5,14,-13);
 facet(g,hot,0,height,14,22,0,height-8);
 facet(g,'#ffefa5',2-w,14,-12,15,0,height-2,-14,17);

 // Narrow streaks of light slide across the table of the stone.
 const x=-4+7*k;
 facet(g,'#fffacf70',x-6,-12,x+3,-14,x-8,0,x-11,1);
 facet(g,'#ffffd250',x+7,-14,x+10,-14,x-2,2);
 halo(g,2+3*k,5,17,'#ff9415');
 if(evolved){
  // A dark volcanic shell breaks along the bright seams of the furnace.
  // The two orbit ribbons still pass in front of the molten center.
  facet(g,'#851127',0,-34,23,-15,17,11,0,28,-19,10,-22,-13);
  facet(g,'#ce2111',0,-33,17,-13,6,1,0,27,-18,6);
  facet(g,'#ff6714',0,-28,11,-10,8,8,0,23,-13,9,-12,-8);
  facet(g,'#fff190',0,-22,6,-3,10,-7,7,9,0,17,-8,8,-10,-5,-5,0);
  facet(g,hot,0,-11,4,5,0,12,-5,5);
  for(const side of [-1,1]){
   g.save();g.scale(side,1);
   facet(g,gold,4,-6,15,-15,21,-13,28,-16,21,-10,16,-12);
   facet(g,hot,5,4,14,7,18,3,29,9,18,6,15,10);
   facet(g,hot,7,10,12,18,9,24,8,18);
   g.restore();
  }
  facet(g,'#fff295',0,-height,-7,-33,0,-37,9,-32);
  facet(g,'#ffd347',-16,-22,-20,-2,-13,14,-23,-2);
  facet(g,'#ffe87a',15,-18,21,5,13,20,24,4);
  facet(g,hot,0,height,-8,28,0,35,11,25);
  glint(g,16,17,3+2*sin(t),'#ffbb28');
 }
 glint(g,-15+2*shine,-21-3*shine,4+2*cos(t*2),'#fff2a7');
 glint(g,w-2,6+7*k,2+2*sin(t*2),'#ffe181');
}

// Ribbons advance on two inclined ellipses. Split at the line of nodes
// so the far half really disappears behind the stone.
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
 topaz(g,t,evolved);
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
