import {scaleShard} from '../cores/corvusArt.js?v=10';
import {eye,star as garnetStar} from '../cores/crimson/crimsonSigil.js?v=1';
import {aetherTilt} from '../cores/aether/aetherArt.js?v=9';
import {dawnBurst} from '../cores/auralis/luminousFeather.js?v=11';
import {shine,filament,plume,crystal,spectrum} from './elementFx.js?v=9';

const {sin,cos,PI}=Math;
const turn=2*PI;

// Draw under the separating fragments. The seed, position and clock belong
// to the existing bounded impact pool, including the delay on chain links.
export function drawReaction(g,id,r,u,seed){
 const open=1-(1-u)**4;
 const d=r*(.26+.76*open);
 g.save();
 g.globalAlpha*=(1-u*u)*.95;
 switch(id){
  case 'corvus':
   for(let i=0;i<5;i++){
    g.rotate(turn/5);
    scaleShard(g,d*.6,0,u*PI,11,3,i%2===0);
   }
   g.beginPath();g.arc(0,0,d,open,open+4.8);filament(g,'#8238d6',2,'#f2e5ff');
   break;
  case 'ember':
   // A pair of rising, counter-rotating flame tongues.
   for(let j=0;j<2;j++){
    g.rotate(PI);
    const a=4*open;
    g.beginPath();g.arc(0,0,d*.78,a-2.4,a);
    filament(g,'#ff4216',1.7,'#ffb338');
    const x=.78*d*cos(a),y=.78*d*sin(a);
    plume(g,x,y,a+PI/2,12*(1-u),5,'#ff7028');
    shine(g,x,y,4*(1-u),'#ffed96');
   }
   break;
  case 'frost':
   g.rotate(.17*seed+u*.33);
   for(let i=0;i<6;i++){
    g.rotate(PI/3);
    const y=d*.58;
    g.beginPath();g.moveTo(y*.5,0);g.lineTo(d,0);
    g.moveTo(y*1.4,-y*.4);g.lineTo(y,0);g.lineTo(y*1.4,y*.4);
    filament(g,'#68dfff',1,'#bcffff');
    crystal(g,d,0,0,r*(.52-.38*u),3.2*(1-u),'#728aff');
   }
   break;
  case 'flash':
   // Finish an Overload link as a broken, five-way corona.
   g.rotate(seed*.83);
   for(let i=0;i<5;i++){
    g.rotate(turn/5);
    const jitter=sin(u*24+i*13)*d*.23;
    g.beginPath();g.moveTo(d*.21,0);g.lineTo(d*.66,jitter);
    g.lineTo(d*.53,-d*.21);g.lineTo(d*1.18,jitter);
    filament(g,'#ffc41f',1.45,i%2?'#affaff':'#fff8af');
    shine(g,d*1.18,jitter,2.4*(1-u),'#ffe054');
   }
   break;
  case 'nature':
   g.rotate(-.3+open*.85);
   for(let i=0;i<6;i++){
    g.rotate(PI/3);
    plume(g,d*.13,0,.15+.32*u,d*.97,8*(1-u),i%2?'#5bef99':'#b2ff85');
    plume(g,d*.22,0,.61,d*.42,5*(1-u),'#ffefa0');
    shine(g,d*.87,-d*.3,2.3*(1-u),'#e3ff8e');
   }
   break;
  case 'elemental':
   // A split diamond opens into the four elemental colors.
   g.rotate(.65*open+seed*.39);
   for(let i=0;i<4;i++){
    g.rotate(PI/2);
    g.beginPath();g.moveTo(d*.31,-d*.64);g.lineTo(d,0);g.lineTo(d*.31,d*.64);
    filament(g,spectrum[i],1.6,spectrum[i]);
    crystal(g,d*.73,0,0,d*.52,d*.09,spectrum[i]);
   }
   break;
  case 'vengeance':{
   // The seal opens at contact, then closes behind the flying shards.
   const aperture=Math.sin(PI*Math.sqrt(u));
   for(let i=0;i<2;i++){
    g.save();g.rotate(i*PI);
    g.beginPath();g.moveTo(-d,.14*d);
    g.quadraticCurveTo(0,-d*1.38*aperture,d,-.14*d);
    filament(g,'#ff1040',1.55,'#ffb2c0');
    garnetStar(g,d,-.14*d,3.8*(1-u));
    g.restore();
   }
   eye(g,0,0,d*.71,.16+.84*aperture,true,u*turn);
   break;
  }
  case 'remielle':
   dawnBurst(g,d,u);
   break;
  case 'nova':
   g.rotate(aetherTilt);
   for(let i=0;i<4;i++){
    const a=u*turn+i*turn/4;
    g.beginPath();g.arc(0,0,d,a-.9,a);
    filament(g,'#decf81',1.4,'#fff7af');
    shine(g,d*cos(a),d*sin(a),4*(1-u),'#fffcd1');
   }
   // The dark disk contracts faster than the luminous shock front.
   g.beginPath();g.arc(0,0,r*.4*(1-u)**3,0,turn);
   g.fillStyle='#050506';g.fill();g.lineWidth=1;g.strokeStyle='#fff9bc';g.stroke();
   break;
 }
 g.restore();
}
