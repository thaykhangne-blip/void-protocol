import {facet} from './gemArt.js';

// Paint a complete turn into the selector and combat strips during preload.
// The two banks of fins hinge around the coil, leaving the bolt upright.
const turn=2*Math.PI;

function spark(g,x,y,r){
 x=Math.round(x);y=Math.round(y);r=Math.round(r);
 g.fillStyle='#fff49b';
 g.fillRect(x-1,y-r,2,2*r);
 g.fillRect(x-r,y-1,2*r,2);
 g.fillStyle='#fff';
 g.fillRect(x-1.5,y-1.5,3,3);
}

function fin(g,t,blue){
 const edge=blue?'#c6ffff':'#fff6aa',mid=blue?'#5bbaff':'#ffc428',shade=blue?'#364da1':'#bc5712';
 g.save();
 // The second pair tilts outward. Inset its roots so the tips stay
 // inside the 128px frame throughout the turn.
 g.translate(blue?19:24,-8);
 g.rotate(-.09*Math.sin(t));
 facet(g,'#150f2a',-6,-8, 12,-13, 35,-36, 30,-9, 19,0, 31,-3, 6,19, -4,16);
 facet(g,shade,-3,-7, 13,-11, 33,-33, 28,-10, 14,1, 26,-1, 6,16, -2,11);
 facet(g,mid,-3,-7, 13,-11, 33,-33, 23,-11, 4,3, 23,0, 5,10, -2,8);
 facet(g,edge,-3,-7, 13,-11, 33,-33, 19,-12, 0,-2);
 facet(g,'#fffef0',2,-6, 16,-11, 26,-23, 17,-9);
 facet(g,'#371f39',6,0, 24,-13, 14,-2);
 facet(g,edge,3,4, 24,-1, 6,7);
 facet(g,'#fff8dc',6,19, 23,9, 8,23);
 facet(g,shade,6,19, 8,23, 2,24);
 g.restore();
}

export function drawFlashFrame(g,t,evolved){
 g.save();
 g.translate(64,64);
 const pulse=.5+.5*Math.sin(t*2);
 const halo=g.createRadialGradient(0,0,17,0,0,61);
 halo.addColorStop(0,'#ffb721a8');
 halo.addColorStop(.48,'#ff981335');
 halo.addColorStop(1,'#ff750000');
 g.fillStyle=halo;
 g.fillRect(-61,-61,122,122);
 for(const side of [-1,1]){
  g.save();
  g.scale(side,1);
  if(evolved){
   g.save();
   g.scale(1,-1);
   g.rotate(.14);
   fin(g,t+Math.PI,true);
   g.restore();
  }
  fin(g,t,false);
  g.restore();
 }
 // Dark enamel keeps the white-hot channel distinct at 38px in the arena.
 const rotor=g.createLinearGradient(-19,-31,20,30);
 rotor.addColorStop(0,'#fff9ba');
 rotor.addColorStop(.32,'#ee9818');
 rotor.addColorStop(.55,'#fff5a0');
 rotor.addColorStop(1,'#aa3d14');
 for(const [r,color] of [[34,'#1a1124'],[32,rotor],[28,'#261738'],[24,'#0c1026']]){
  g.fillStyle=color;
  g.beginPath();g.arc(0,0,r,0,turn);g.fill();
 }
 for(let i=0;i<6;i++){
  const a=t+i*turn/6;
  g.beginPath();
  g.arc(0,0,26,a,a+.68);
  g.lineWidth=2;g.strokeStyle=i%2?'#ff9525':'#ffef84';g.stroke();
  g.beginPath();
  g.arc(0,0,19,-a-.5,-a);
  g.lineWidth=1;g.strokeStyle='#ffb53e';g.stroke();
 }
 // Discharge between the two terminals on each flank.
 for(const side of [-1,1]){
  g.save();
  g.scale(side,1);
  const phase=side*t;
  g.beginPath();
  g.moveTo(32,16);
  g.lineTo(43+4*Math.sin(phase),10);
  g.lineTo(41,15+4*Math.cos(phase));
  g.lineTo(54,7);
  g.lineTo(50,16);
  g.lineTo(60,9+5*Math.sin(phase));
  g.lineWidth=4;g.strokeStyle='#ff9c2855';g.stroke();
  g.lineWidth=1.5;g.strokeStyle=evolved?'#c0ffff':'#fff9ad';g.stroke();
  spark(g,54,7,3+2*pulse);
  spark(g,40+10*Math.cos(phase),-28-11*Math.cos(phase),3+2*Math.sin(phase));
  g.restore();
 }
 // One thick, asymmetric cut with a beveled edge and a moving highlight.
 facet(g,'#32172b',24,-57, 5,-9, 27,-9, -25,58, -8,10, -27,10);
 facet(g,'#f58b12',22,-52, 2,-6, 23,-6, -22,53, -5,7, -23,7);
 facet(g,'#ffda26',22,-52, -4,-3, 20,-5, -22,53, -2,4, -21,5);
 facet(g,'#fff699',22,-52, -10,0, 16,-3, -22,53, 3,1, -21,5);
 facet(g,'#fffef0',22,-52, -6,-1, 16,-3, -22,53, 6,0, -16,3);
 spark(g,-12*Math.sin(t),22*Math.sin(t),4+4*pulse);
 g.restore();
}
