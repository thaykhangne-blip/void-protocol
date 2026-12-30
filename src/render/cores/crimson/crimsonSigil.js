// Shared by the pilot, casts and Blood Dividend. Keep the pale corners
// of the eye visible even on the two-pixel combat grid.
import {facet} from '../gemArt.js';

export const ink='#170917',wine='#5d0924',blood='#b9092d',red='#fa183b',
 coral='#ff5962',rose='#ffa6a3',pearl='#ffefe6';
const {sin,cos,PI}=Math;

export function star(g,x,y,r,color=pearl){
 facet(g,color,x-r,y,x-r*.23,y-r*.21,x,y-r*1.34,x+r*.23,y-r*.21,
  x+r,y,x+r*.23,y+r*.21,x,y+r*1.34,x-r*.23,y+r*.21);
}

function almond(g,x,y,w,h,color){
 g.beginPath();
 g.moveTo(x-w,y);
 g.quadraticCurveTo(x,y-2*h,x+w,y);
 g.quadraticCurveTo(x,y+2*h,x-w,y);
 g.fillStyle=color;
 g.fill();
}

function iris(g,x,y,r,color){
 g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=color;g.fill();
}

// The iris grows with the aperture. No clip or offscreen layer is needed
// as the lids come together. Small eyes use a simpler, higher-contrast cut.
export function eye(g,x,y,w,open=1,detail=false,phase=0){
 const h=w*.44*open;
 almond(g,x,y,w*1.12,h*1.36,ink);
 almond(g,x,y,w*1.05,h*1.17,red);
 almond(g,x,y,w,h,pearl);
 const r=h*.99;
 if(!detail){
  iris(g,x,y,r,wine);
  iris(g,x,y,r*.67,red);
  star(g,x,y,r*.55);
  return;
 }
 const cx=x+w*.038*sin(phase);
 iris(g,cx,y,r,ink);
 iris(g,cx,y,r*.9,blood);
 iris(g,cx,y,r*.72,red);
 for(let i=0;i<12;i++){
  const a=PI*i/6+.18*sin(phase),d=r*(i%2?.67:.89);
  facet(g,i%2?wine:coral,cx,y,cx+r*.54*cos(a-.18),y+r*.54*sin(a-.18),
   cx+d*cos(a),y+d*sin(a),cx+r*.54*cos(a+.18),y+r*.54*sin(a+.18));
 }
 iris(g,cx,y,r*.48,wine);
 iris(g,cx,y,r*.34,ink);
 star(g,cx,y,r*.62,coral);
 star(g,cx,y,r*.37);
 iris(g,cx-r*.42,y-r*.52,r*.12,pearl);
}

// A swept feather of lacquered glass. The bright spine follows the
// curved leading edge while a darker split stays open under its tip.
export function pinion(g,length,width,bend,pale=false){
 // All layers taper to one moving tip.
 function vane(top,edge,color){
  g.beginPath();g.moveTo(0,0);
  g.bezierCurveTo(length*.24,top*width,length*.64,bend*.32+top*width,length,bend);
  g.bezierCurveTo(length*.71,bend*.32+edge*width,length*.24,edge*width,0,0);
  g.fillStyle=color;g.fill();
 }
 vane(-.56,.72,red);
 vane(-.48,.66,ink);
 vane(-.45,.16,pale?'#ae7486':wine);
 vane(-.45,-.06,pale?pearl:blood);
 vane(-.44,-.29,pale?'#ffffff':coral);
 facet(g,pale?'#f7b9bd':red,length*.18,bend*.04,length*.58,bend*.31,length*.9,bend*.76,length*.54,bend*.32+width*.17);
}
