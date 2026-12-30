// Ember's mantle sits behind both fire rings. Leave open sky between
// the wing tips and the body so the moving ribbons stay easy to follow.
import {facet} from '../gemArt.js';

const {sin,cos,PI}=Math;
const ash='#1b0a23',coal='#3e0e2a',ruby='#8e1030',red='#ee2312';
const orange='#ff750c',gold='#ffbf27',light='#ffe578',ivory='#fffacb';

// A hooked flight feather, with a dark underside and a split gold edge.
// The tip trails the shaft, flexing during the upstroke.
function quill(g,x,y,tx,ty,w,flex,bright){
 const dx=tx-x,dy=ty-y;
 g.save();
 g.translate(x,y);
 g.rotate(Math.atan2(dy,dx));
 g.scale(Math.hypot(dx,dy)/48,w/12);
 const bend=6+flex;
 facet(g,ash,-3,-1,6,-9,24,-6,37,-4,49,-bend,39,5,24,11,13,12,0,6);
 facet(g,ruby,-1,1,6,-8,22,-5,36,-3,48,-bend,38,5,20,11,10,10);
 facet(g,red,0,1,8,-7,33,-2,48,-bend,37,4,19,9,6,6);
 facet(g,coal,0,0,16,-3,29,1,21,3,39,0,25,7,15,9,7,6);
 facet(g,bright?orange:red,0,0,6,-9,24,-6,37,-4,49,-bend,35,1,20,3,24,0,11,4);
 facet(g,bright?gold:orange,13,-4,37,-4,49,-bend,33,-1,23,0);
 facet(g,bright?ivory:gold,0,-1,6,-9,24,-6,37,-4,49,-bend,33,-2,18,-3);
 facet(g,ivory,6,-9,24,-6,11,-5,0,-1);
 facet(g,bright?gold:red,6,6,16,7,34,2,18,10);
 g.restore();
}

// Folded at Cinderheart, spread at Ashfall, raised at Phoenix Furnace.
function wing(g,tier,t){
 const beat=sin(3*t),lag=sin(3*t-.7);
 if(tier===1){
  quill(g,13,16,44,-12+3*lag,7,beat,false);
  quill(g,18,9,27,-41+3*beat,7,lag,true);
  return;
 }
 const full=tier===4,raised=tier===3;
 const span=full?67:raised?54:59;
 const lift=full?47:raised?51:32;
 // Shorter trailing feathers separate on the downstroke.
 for(let i=0;i<3;i++){
  const u=sin(3*t-i*.45);
  quill(g,18-i*3,11+i*5,span-i*6+(raised?i*5:0),
   24+i*13-lift*.57+u*5,7-i*.8,2*lag,i===1);
 }
 quill(g,22,13,span-2,-lift*.41+6*lag,10,beat*2,false);
 quill(g,25,6,span,-lift+5*beat,11,lag*2,true);
 // The root turns back on itself to form a bright shoulder.
 quill(g,21,5,raised?30:span-25,-lift+(full?-1:raised?-5:0)+3*lag,7,beat,false);
 if(full){
  quill(g,22,14,65,32+5*lag,6,beat,false);
  quill(g,18,19,50,45+3*lag,6,beat,true);
 }
}

function train(g,full,t){
 const sway=sin(t*3-.8);
 quill(g,8,23,full?33:22,full?56:48,6,sway*2,false);
 if(full)quill(g,10,23,16,62+3*sway,5,sway,true);
 const h=(full?69:57)+3*cos(t*3);
 facet(g,ash,-1,27,9,35,0,h);
 facet(g,ruby,0,29,7,36,0,h);
 facet(g,orange,0,33,7,36,0,h-8);
 facet(g,light,0,33,5,37,0,h-13);
 facet(g,ivory,0,33,3,37,0,46);
}

// A central sunstone and an open crown above the rising flame.
function crown(g,t){
 const h=1.5*sin(t*3);
 facet(g,ruby,0,-71-h,11,-50,27,-58+h,20,-36,0,-43);
 facet(g,orange,0,-71-h,7,-50,27,-58+h,14,-43,0,-45);
 facet(g,light,0,-71-h,3,-55,10,-46,27,-58+h,20,-43,0,-46);
 facet(g,ash,0,-64-h,11,-48,21,-46,14,-38,0,-44);
 facet(g,gold,0,-64-h,9,-51,19,-45,10,-45,0,-39);
 facet(g,ivory,0,-64-h,4,-52,16,-46,6,-48,0,-43);
 facet(g,red,0,-58-h,5,-51,0,-44);
 facet(g,ivory,0,-54-h,2,-51,0,-48);
 facet(g,gold,21,-42,40,-54+h,28,-38);
 facet(g,ivory,21,-42,40,-54+h,29,-44);
}

export function drawEmberCrest(g,tier,t){
 for(const side of [-1,1]){
  g.save();
  g.scale(side,1);
  wing(g,tier,t);
  if(tier>=3)train(g,tier===4,t);
  if(tier===4)crown(g,t);
  g.restore();
 }
 for(let i=0;i<3*tier;i++){
  const u=(t*.68+i*.382)%1;
  const x=(i%2?1:-1)*(tier===1?43:tier===4?59:51)+4*sin(t*4+i);
  const y=28-79*u,h=sin(PI*u)*(4+i%4);
  facet(g,i%3?gold:ivory,x,y,x-1.8,y-h*.4,x+2*sin(t*5+i),y-h,x+1.8,y-h*.4);
 }
}
