import {facet,glint,halo,ramp} from '../gemArt.js';

// Four independent cuts meet at a star. Light travels across the facets
// while the red, gold, green and blue satellites float around the girdle.
const ink='#120c34',white='#fffefa';
const glass=[
 ['#441080','#aa32ea','#ff8df3','#fff2ff'],
 ['#29107b','#5550ee','#79c0ff','#dbffff'],
 ['#6b175a','#ea348e','#ff9688','#fff3c1'],
 ['#112782','#057dde','#4df6ff','#e4ffff']
];
const motes=[
 ['#7a0a37','#ff4333','#ffa33c','#fff3ae'],
 ['#8d4516','#ffac09','#ffe955','#ffffbd'],
 ['#034454','#09c680','#76ff75','#efffb8'],
 ['#312584','#2068ed','#1de4ff','#dbffff']
];

function quadrant(g,i,t){
 const [dark,mid,bright,light]=glass[i];
 const sweep=6*Math.sin(t+i*Math.PI/2);
 // The dark rim and the translucent central table have opposing slopes.
 facet(g,ramp(g,0,-41,31,0,dark,mid,dark),0,-41,31,0,0,0);
 facet(g,ramp(g,1,-34,20,-5,light,bright,mid),0,-41,16,-15,0,0);
 facet(g,ramp(g,14,-23,25,-5,mid,dark,bright),0,-41,31,0,16,-15);
 facet(g,ramp(g,7+sweep,-15,18+sweep,-1,mid,bright,light,bright),16,-15,31,0,0,0);
 facet(g,bright,0,-41,8,-23,16,-15);
 facet(g,light,0,-41,3,-27,8,-23);
 facet(g,dark,31,0,20,-4,16,-15);
 facet(g,bright,31,0,20,-4,24,-8);
 facet(g,light,16,-15,24,-8,19,-11);
 facet(g,ramp(g,0,-19,13,0,light,mid,dark),0,-24,16,-15,12,-5,0,0);
 facet(g,ramp(g,0,-11,11,0,dark,bright,mid),0,-24,12,-5,0,0);
 facet(g,light,0,-24,16,-15,13,-15);
 facet(g,bright,0,-1,16,-15,9,-6,19,0);
 facet(g,light,0,-23,4,-5,23,0,0,0);
 facet(g,white,0,-18,2,-3,15,0,0,0);
 glint(g,10+sweep,-27+1.33*sweep,2+2*Math.cos(t+i*Math.PI/2),light);
}

function satellite(g,i,t,evolved,metal){
 const [dark,mid,bright,light]=motes[i];
 const phase=t+i*Math.PI/2;
 // Local X runs along the edge of the central diamond.
 g.save();
 g.translate(27+2*Math.sin(phase),-34-2*Math.sin(phase));
 g.rotate(.854);
 if(evolved){
  facet(g,ink,-22,-8,0,-18,22,-8,0,-11);
  facet(g,metal,-21,-9,0,-17,21,-9,0,-12);
  facet(g,'#fff5b7',-13,-12,0,-17,4,-15);
  facet(g,mid,-6,-12,0,-15,6,-12,0,-11);
 }
 facet(g,ink,-31,0,1,-10,31,0,0,10);
 facet(g,evolved?metal:light,-29,0,0,-8,29,0,0,8);
 facet(g,ramp(g,-24,0,19,6,dark,mid,bright,dark),-26,0,0,-7,26,0,0,7);
 facet(g,ramp(g,-23,0,0,-6,mid,bright,light),-26,0,0,-7,-5,0);
 facet(g,ramp(g,0,-6,22,0,mid,dark,bright),0,-7,26,0,-5,0);
 facet(g,dark,0,7,-5,0,-26,0);
 facet(g,light,0,-7,4,0,-5,0);
 facet(g,bright,0,7,4,0,-5,0);
 facet(g,white,-25,0,-6,-1,24,0,-6,1);
 glint(g,17*Math.cos(phase),0,2+2*Math.sin(phase),light);
 g.restore();
}

export function drawPrismFrame(g,t,evolved){
 g.save();
 g.translate(64,64);
 halo(g,0,0,57,'#9346ff');
 const metal=evolved
  ?ramp(g,-32,-39,27,37,'#ffb643','#fff9c1','#ce631b','#ffed83','#fffcec','#de791c')
  :ramp(g,-32,-39,27,37,'#70e8ff','#fffaff','#8f5bcc','#fff6ff','#a2fcff','#9069ee');
 facet(g,ink,0,-52,39,0,0,52,-39,0);
 facet(g,metal,0,-49,37,0,0,49,-37,0);
 facet(g,'#311660',0,-46,35,0,0,46,-35,0);
 facet(g,metal,0,-43,33,0,0,43,-33,0);
 for(let i=0;i<4;i++){
  g.save();
  g.scale(i<2?1:-1,i===0||i===3?1:-1);
  quadrant(g,i,t);
  satellite(g,i,t,evolved,metal);
  g.restore();
 }
 // Crown and lateral points keep the long axis readable in combat.
 for(const side of [-1,1]){
  g.save();
  g.scale(side,side);
  facet(g,ink,0,-62,8,-46,0,-36,-8,-46);
  facet(g,metal,0,-60,7,-46,0,-38,-7,-46);
  facet(g,'#6c33b7',0,-56,4,-46,0,-41,-4,-46);
  facet(g,white,0,-56,0,-41,-4,-46);
  facet(g,ink,56,0,41,-7,34,0,41,7);
  facet(g,metal,54,0,41,-6,35,0,41,6);
  facet(g,'#672fb2',49,0,41,-3,38,0,41,3);
  facet(g,white,50,0,41,-3,38,0);
  g.restore();
 }
 glint(g,0,0,6+3*Math.sin(2*t),'#e1ffff');
 g.restore();
}
