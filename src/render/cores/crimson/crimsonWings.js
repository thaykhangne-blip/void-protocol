import {ink,wine,blood,red,coral,rose,pearl} from './crimsonSigil.js?v=1';

const {sin}=Math;
const finishes=new WeakMap();

// The feather runs from 0 to 100 in its own paint space. Reuse the same
// lacquer and silver reflections from the tiny collar to the full mantle.
function enamel(g){
 if(finishes.has(g))return finishes.get(g);
 function strip(base,shadow,light,tip){
  const paint=g.createLinearGradient?.(0,0,100,0);
  if(!paint?.addColorStop)return shadow;
  paint.addColorStop(0,base);
  paint.addColorStop(.38,shadow);
  paint.addColorStop(.78,light);
  paint.addColorStop(1,tip);
  return paint;
 }
 const colors={
  glass:strip(wine,ink,'#48051e',red),
  garnet:strip(blood,'#810829',red,rose),
  edge:strip(rose,red,coral,pearl),
  silver:strip('#996278','#ffe3dc',pearl,rose)
 };
 finishes.set(g,colors);
 return colors;
}

// Right-facing plume. The outer vane curls back over a shorter fork.
// Offset controls keep the thin rim, dark channel and shaft together
// even when the free end lifts above the wrist or trails below it.
export function plume(g,span,tip,width,bow,pale=false){
 const c=enamel(g);
 const a=.09*tip-.42*bow,b=.23*tip+bow;
 g.save();g.scale(span/100,1);
 function vane(upper,lower,paint){
  g.beginPath();g.moveTo(0,0);
  g.bezierCurveTo(26,a+upper*width,85,b+upper*width,100,tip);
  g.bezierCurveTo(85,b+lower*width,26,a+lower*width,0,0);
  g.fillStyle=paint;g.fill();
 }
 vane(-.72,.86,pale?rose:c.garnet);
 vane(-.63,.74,c.glass);
 vane(-.63,-.1,pale?c.silver:c.garnet);
 vane(-.7,-.53,pale?pearl:c.edge);
 vane(-.08,.035,pale?rose:c.edge);
 // A split in the trailing edge catches a second, much shorter reflection.
 g.beginPath();g.moveTo(0,0);
 const mid=.42*a+.49*b;
 g.bezierCurveTo(18,.7*a+width*.35,52,mid+width*.9,77,.19*a+.44*b+.343*tip+.81*width);
 g.bezierCurveTo(52,mid+width*.43,18,.7*a+width*.18,0,0);
 g.fillStyle=pale?c.silver:c.garnet;g.fill();
 if(width>10){
  // Sample the same cubic at each barb so the etched lines follow the
  // surface through the entire stroke. Skip these cuts on small vanes.
  function point(t,offset,start=false){
   const k=1-t;
   const x=t*(78+t*(99-77*t)),y=3*t*k*(a*k+b*t+width*offset)+tip*t*t*t;
   if(start)g.moveTo(x,y);else g.lineTo(x,y);
  }
  g.beginPath();
  for(let i=0;i<4;i++){
   const t=.32+.117*i;
   point(t,-.49,true);point(t+.15,-.10);point(t+.04,-.39);
  }
  g.globalAlpha*=Math.min(1,(width-10)/6);
  g.fillStyle='#450621a6';g.fill();
 }
 g.restore();
}

// Each feather has its own attachment and delay. The wrist rolls first,
// then the tips lift and separate in a wave. Height controls the spread
// independently of the span so short casts can fold in on themselves.
const vanes=[
 // root x, root y, tip x, tip y, breadth, curl
 [.03, .04, .91,-.91,.35,.14],
 [.04, .05,1,   -.53,.28,.16],
 [.06, .08, .99,-.13,.24,.12],
 [.09, .09, .9,  .24,.22,.06],
 [.12, .11, .76, .54,.19,.02]
];
export function wing(g,span,height,phase,count){
 for(let i=count-1;i>=0;i--){
  const [x,y,tx,ty,width,curl]=vanes[i];
  const beat=sin(phase-i*.48);
  g.save();g.translate(x*span,y*height);
  plume(g,(tx-x)*span,(ty-y+.095*beat)*height,width*height,(curl+.035*beat)*height);
  g.restore();
 }
}

// Loose barbs and small, paired flight trails keep a single curved cut
// on the coarser combat grid.
export function quill(g,x,y,w,color){
 g.beginPath();g.moveTo(0,0);
 g.quadraticCurveTo(x*.72,y*.13-w,x,y);
 g.quadraticCurveTo(x*.64,y*.13+w,0,0);
 g.fillStyle=color;g.fill();
}
