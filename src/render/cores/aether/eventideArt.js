import {paintSprite} from '../../spriteCache.js';

function facet(g,color,...points){
 g.beginPath();
 g.moveTo(points[0],points[1]);
 for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
 g.closePath();g.fillStyle=color;g.fill();
}

// The equipment atlas supplies the full-size shard. This small cut doubles
// as the offline icon and the splinter thrown by each impact emitter.
function drawShard(g){
 const rim='#dfc58c',light='#fff6cf';
 facet(g,rim,5,76,14,49,23,39,28,27,48,14,75,4,66,32,55,42,48,55,28,64);
 facet(g,'#11112b',7,73,15,50,25,39,29,28,49,15,73,6,65,31,54,41,47,54,27,63);
 facet(g,'#353054',7,73,15,50,30,33,27,53);
 facet(g,'#6c6275',15,50,25,39,29,28,49,15,30,34);
 facet(g,'#080819',27,53,30,34,55,20,62,38,47,54);
 facet(g,'#3f4268',55,20,73,6,65,31,62,38);
 facet(g,light,29,28,49,15,75,4,55,18,46,19);
 facet(g,'#716a75',7,73,27,53,47,54,27,63);
 facet(g,'#17152c',7,73,27,56,47,54,27,62);
 // A sweep of light crossing the stars inside the glass.
 facet(g,'#c68a5a',6,73,17,52,32,42,48,36,63,34,64,36,47,39,33,46,19,55);
 facet(g,light,6,73,17,52,32,42,48,36,63,34,47,38,33,44,19,54);
 facet(g,light,63,35,65,23,75,4,66,32);
 facet(g,'#fff',47,23,48,28,52,29,48,30,47,35,46,30,42,29,46,28);
 g.fillStyle='#cedaff';
 for(const [x,y] of [[23,46],[33,36],[39,49],[54,26],[57,20],[62,22],[29,58]])g.fillRect(x,y,1.5,1.5);
 for(const [x,y] of [[17,23],[59,56]]){
  facet(g,rim,x-6,y+6,x-3,y,x+7,y-5,x+3,y+2);
  facet(g,'#282141',x-5,y+5,x,y,x+6,y-4,x+2,y+2);
 }
}

export function makeEventideShards(doc){
 const icon=doc.createElement('canvas');
 icon.width=icon.height=80;
 paintSprite(icon,drawShard);
 const pieces=doc.createElement('canvas');
 pieces.width=80*8;pieces.height=80;
 paintSprite(pieces,(g,image)=>{
  g.imageSmoothingEnabled=true;
  g.imageSmoothingQuality='high';
  for(let i=0;i<8;i++){
   const size=i%2?14:22;
   g.save();
   g.translate(40+i*80,40);
   g.rotate(i*Math.PI/4);
   g.translate(25,0);
   g.rotate(i%2 ? .54 : 1.05);
   g.drawImage(image,-size/2,-size/2,size,size);
   g.restore();
  }
 },()=>icon);
 return {icon,pieces};
}
