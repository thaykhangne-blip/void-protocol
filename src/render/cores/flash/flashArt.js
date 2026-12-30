import {facet,glint,halo,ramp} from '../gemArt.js';

const {sin,cos,PI}=Math;
const ink='#29153d',gold='#ffd33d',lemon='#fff48c',ivory='#ffffe9',ice='#cdffff';

// A kite cut viewed through its flat top. The shoulders catch the sky on
// one side and reflect amber through the opposite side of the pavilion.
function citrine(g,t,evolved){
 const shift=7*sin(t);
 const bezel=ramp(g,-24,-43,23,39,ivory,gold,'#926120',lemon,ivory,'#b45a17',gold);
 facet(g,ink,0,-56,26,-28,32,-9,25,15,0,56,-25,15,-32,-9,-26,-28);
 facet(g,bezel,0,-54,25,-27,30,-9,23,15,0,54,-23,15,-30,-9,-25,-27);
 facet(g,ramp(g,-23,-29,18,33,'#fffeab','#ffc212','#ab4714','#ffe451'),
  0,-50,23,-26,28,-9,21,14,0,50,-21,14,-28,-9,-23,-26);

 // Triangular crown facets, with a long unbroken ridge from tip to tip.
 const crown=ramp(g,-18,-29,16,-43,ivory,lemon,'#ffcf21','#ef8b0e');
 facet(g,crown,0,-50,-23,-26,-11,-24,0,-32,11,-24,23,-26);
 facet(g,'#f29b12',0,-50,-11,-24,0,-32);
 facet(g,ivory,0,-50,-23,-26,-11,-31);
 facet(g,'#ffe860',0,-50,0,-32,11,-24);
 facet(g,'#c4750e',0,-50,23,-26,15,-30);
 facet(g,'#fff9c2',0,-50,11,-24,7,-34);
 facet(g,ivory,-25,-27,0,-54,-3,-48);
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  const lit=side<0;
  const edge=lit?lemon:'#ffbb1e';
  facet(g,lit?'#ffca12':'#e47812',11,-24,23,-26,18,-12);
  facet(g,lit?ivory:gold,23,-26,28,-9,18,-12);
  facet(g,lit?'#f8980d':'#8a351c',28,-9,21,14,18,-12);
  facet(g,edge,28,-9,21,14,24,0);
  facet(g,lit?'#ffe25e':'#ff9c0d',18,-12,21,14,13,12);
  facet(g,lit?'#bf630d':'#853039',13,12,21,14,0,50);
  facet(g,ramp(g,14,11,4,47,edge,'#f28a0a',lemon),13,12,0,50,0,31);
  facet(g,lit?ivory:lemon,21,14,16,19,0,50);
  facet(g,lit?'#ffdb3c':'#ffc114',13,12,6,29,0,31);
  facet(g,ivory,23,-26,18,-12,19,-19);
  if(evolved){
   // A thin blue return along the lower edge, reflected from the side stones.
   facet(g,'#5398e7',30,-9,24,14,0,53,21,12);
   facet(g,ice,29,-6,23,14,17,23);
  }
  g.restore();
 }

 // Reflections travel across the table while the lightning inclusion
 // stays centered. The shaded cut keeps the bolt legible at 24px.
 const tableLight=ramp(g,-16+shift,-19,17+shift,13,'#fff3a0','#fdb20e','#c4620c','#ffcb12','#fff176');
 facet(g,tableLight,0,-32,11,-24,18,-12,13,12,0,31,-13,12,-18,-12,-11,-24);
 facet(g,'#fff6a5',-18,-12,-11,-24,0,-32,-9,-19);
 facet(g,'#f69910',-18,-12,-9,-19,-12,1,-13,12);
 facet(g,'#fff898',-13,12,0,31,-7,15);
 facet(g,'#ffdf40',18,-12,13,12,5,18);
 facet(g,'#fffaba',13,12,0,31,6,17);
 facet(g,'#fff7c475',-14,-10,-6,-21,3,-24,-14,1);
 facet(g,'#fffceb69',3+shift,-20,7+shift,-17,-8+shift,5,-9+shift,1);
 facet(g,'#481841',13,-28,-16,6,-5,6,-12,29,16,-7,5,-7);
 facet(g,'#ffad15',12,-26,-14,4,-2,4,-11,27,14,-5,2,-5);
 facet(g,ramp(g,-5,-16,4,12,lemon,ivory,'#fffde0','#ffeb4a'),
  11,-25,-12,3,0,3,-10,26,12,-4,0,-4);
 facet(g,'#ffffff',11,-25,-3,-1,12,-4,-10,26,2,0,-11,2);
 glint(g,-4,0,2+1.5*cos(t*2),ivory);
 glint(g,-16+3*cos(t),-30-3*cos(t),3+2*sin(t),lemon);
 glint(g,14+4*sin(t),23-6*sin(t),2-2*sin(t),evolved?ice:lemon);
}

// Slim marquise stones hang in the openings between the gold wires.
function pendant(g,blue){
 const light=blue?ice:lemon;
 facet(g,ink,0,-22,8,-2,0,22,-8,-2);
 facet(g,light,0,-21,7,-2,0,20,-7,-2);
 facet(g,blue?'#2361ba':'#b35408',0,-18,6,-2,0,17,-6,-2);
 facet(g,blue?'#53dfff':'#ffbf16',0,-18,0,17,-6,-2);
 facet(g,blue?'#6fbaff':gold,6,-2,0,17,1,1);
 facet(g,ivory,0,-18,-6,-2,-2,-5);
 facet(g,light,0,-10,2,-2,0,12,-2,-2);
}

function setting(g,t,evolved){
 const x=44+2*sin(t),y=-2+3*cos(t);
 const wire=ramp(g,11,-45,41,36,ivory,gold,'#af5620',lemon,ivory,'#f5a919');
 for(const end of [-1,1]){
  g.save();g.scale(1,end);
  const tip=19+end*y;
  g.fillStyle=wire;g.beginPath();g.moveTo(3,48);
  g.bezierCurveTo(21,39,38,43,x,tip);
  g.bezierCurveTo(33,39,17,32,3,48);g.fill();
  facet(g,ivory,12,43,29,37,18,39);
  if(evolved){
   // Small, suspended baguettes trace the second tier of the setting.
   facet(g,gold,22,46,36,36,47,32,37,43);
   facet(g,ice,25,45,36,37,45,33,36,41);
   facet(g,'#468edf',25,45,36,39,45,33,36,41);
   glint(g,36,39,2+end*sin(t*2),ice);
  }
  g.restore();
 }
 // A short electric thread crosses the gap, leaving the bezel visible.
 const pulse=(.5+.5*cos(t*2))**3;
 const arc=3*sin(3*t);
 g.save();g.globalAlpha*=.22+.78*pulse;
 g.beginPath();g.moveTo(27,-5);g.lineTo(34,arc-2);g.lineTo(32,arc+3);
 g.lineTo(x-5,y);
 g.strokeStyle=evolved?'#60bdff':'#ffba23';g.lineWidth=3;g.stroke();
 g.strokeStyle=ivory;g.lineWidth=1;g.stroke();
 g.restore();
 g.save();g.translate(x,y);g.rotate(.12*sin(t));
 pendant(g,evolved);
 glint(g,-1,-9*cos(t),2+2*pulse,evolved?ice:lemon);
 g.restore();
 const spark=sin(t);
 glint(g,x+10,9*spark,1+2*spark,evolved?ice:lemon);
}

export function drawFlashFrame(g,t,evolved){
 g.save();g.translate(64,64);
 halo(g,0,0,59,'#ffbd19');
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  setting(g,t+(side<0?PI:0),evolved);
  g.restore();
 }
 citrine(g,t,evolved);
 g.restore();
}
