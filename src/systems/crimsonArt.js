// Bake a 64 × 64 pixel emblem into the 128px strip. Hold the central
// ruby in place while the reflected light and the wing tips move.
const ink='#0e081c',velvet='#310e32',blood='#a80c36',red='#f21c44',pink='#ff7785';
const silver='#ffe9dc',steel='#a89bbd';

function pixel(g,x,y,color,w=1,h=1){
 g.fillStyle=color;
 g.fillRect(Math.round(x),Math.round(y),w,h);
}

// Scanline spans avoid antialiased diagonals on both mirrored wings.
function polygon(g,color,...points){
 let top=32,bottom=-32;
 for(let i=1;i<points.length;i+=2){
  top=Math.min(top,points[i]);bottom=Math.max(bottom,points[i]);
 }
 for(let y=top;y<bottom;y++){
  const cuts=[];
  for(let i=0,j=points.length-2;i<points.length;j=i,i+=2){
   const y1=points[j+1],y2=points[i+1];
   if((y1>y)===(y2>y))continue;
   cuts.push(Math.round(points[j]+(points[i]-points[j])*(y-y1)/(y2-y1)));
  }
  cuts.sort((a,b)=>a-b);
  for(let k=0;k<cuts.length;k+=2)pixel(g,cuts[k],y,color,cuts[k+1]-cuts[k]);
 }
}

function glint(g,x,y,n){
 pixel(g,x-n,y,pink,n*2+1);
 pixel(g,x,y-n-1,silver,1,n*2+3);
 pixel(g,x-1,y,'#fff9ed',3);
}

// The upper edge is a single swept blade. Two scalloped cut-outs below
// it suggest folded wings, with no head or facial features in the crest.
function wing(g,t,evolved){
 const lift=Math.round(2*Math.sin(t)),tip=-19+lift;
 const ridge=-9+Math.round(Math.sin(t-.7));
 const trim=evolved?'#ffc15a':'#ff8e9e';
 polygon(g,ink, 3,7,10,-8,18,ridge-1,26,ridge-5,32,tip-3,
  29,tip+7,26,-5,25,0,29,6,23,3,19,5,18,13,14,10,10,12,4,20);
 polygon(g,'#660f36', 4,8,11,-6,19,ridge,27,ridge-5,32,tip-1,
  27,-6,25,-2,25,2,21,1,17,5,17,10,12,8,9,10,5,16);
 // Leave negative space between the three beveled ribs.
 polygon(g,velvet,10,0,27,-10+lift,22,-3,24,1,19,1,16,5,16,9,12,7,8,10);
 polygon(g,blood,5,5,11,-6,20,ridge,30,tip+2,21,-4,14,-2,8,6);
 polygon(g,red,4,5,10,-6,19,ridge,26,ridge-4,32,tip-2,26,ridge,13,-3);
 polygon(g,trim,6,0,11,-7,18,ridge,26,ridge-5,32,tip-2,26,ridge-3,13,-5);
 polygon(g,silver,21,ridge-2,27,ridge-6,32,tip-2,26,ridge-4);
 polygon(g,red,26,ridge-2,25,-2,28,5,23,0);
 polygon(g,pink,26,ridge-3,25,-1,27,4,24,0);
 polygon(g,red,18,-5,16,2,18,12,13,3);
 polygon(g,trim,18,-5,16,2,17,10,15,4);
 polygon(g,blood,10,0,15,-3,8,10,4,17);
 polygon(g,pink,6,9,14,-3,6,14);
 // A narrow travelling reflection follows each upper edge.
 const x=Math.round(19+7*Math.sin(t));
 pixel(g,x,ridge-Math.max(0,Math.round((x-18)*.57)),silver,2);
 if(evolved){
  polygon(g,'#9e4229',9,-8,14,-15,21,-15,27,tip-4,22,-13);
  polygon(g,'#ffce72',10,-8,15,-15,21,-15,27,tip-4,19,-13);
  polygon(g,silver,14,-14,19,-15,15,-12);
  polygon(g,'#ffb546',9,13,15,12,12,18,5,23);
  polygon(g,'#fff1b3',8,15,15,12,11,17);
 }
}

function crescent(g,t){
 // A slim off-centre crescent sits behind the ruby, open to the sky.
 for(let y=-30;y<10;y++)for(let x=-18;x<14;x++){
  const edge=Math.hypot(x+.5,y+11),cut=Math.hypot(x-4,y+11);
  if(edge>16||cut<16)continue;
  const c=edge>15.25?'#c32655':edge>14.3?silver:edge>13.2?pink:cut<17?'#8c0b34':red;
  pixel(g,x,y,c);
 }
 glint(g,-12,-20,1+Math.round(.6*Math.cos(t)));
 pixel(g,-5,-22,pink);pixel(g,11,-17,pink);
}

function ruby(g,t,evolved){
 const trim=evolved?'#ffdc85':'#ffb8b3';
 // A long marquise-cut garnet. Its centre line stays on the hitbox.
 polygon(g,ink,0,-19,11,-1,0,24,-11,-1);
 polygon(g,trim,0,-17,10,0,0,22,-10,0);
 polygon(g,velvet,0,-15,9,0,0,20,-9,0);
 polygon(g,blood,0,-12,8,0,0,17,-8,0);
 polygon(g,red,0,-12,0,16,-7,0);
 polygon(g,'#ff94a7',0,-12,-3,0,-7,0);
 polygon(g,'#ff536b',0,-12,7,0,3,-1);
 polygon(g,'#770828',3,-1,8,0,0,17);
 polygon(g,'#ff7482',-7,0,-2,3,0,16);
 polygon(g,'#ffdfcf',0,-8,3,0,0,11,-3,0);
 polygon(g,'#ff3653',0,-5,2,0,0,8,-2,0);
 const shine=Math.round(4*Math.sin(t));
 glint(g,-1,shine,Math.round(1.5+Math.cos(t*2)));
 pixel(g,-5,-3,silver,1,3);
}

export function drawCrimsonFrame(g,t,evolved){
 g.save();g.translate(64,64);g.scale(2,2);
 const trim=evolved?'#ffcc76':steel;
 crescent(g,t);
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  wing(g,t,evolved);
  // Two tapering rails continue down from the setting to the pendant.
  polygon(g,ink,0,28,9,5,13,0,9,16);
  polygon(g,blood,0,27,6,12,12,3,8,16);
  polygon(g,trim,0,27,9,11,8,17);
  g.restore();
 }
 ruby(g,t,evolved);
 const dy=Math.round(Math.sin(t-.75));
 polygon(g,trim,0,22,3,25+dy,0,31+dy,-3,25+dy);
 polygon(g,red,0,22,2,25+dy,0,29+dy,-2,25+dy);
 pixel(g,-1,25+dy,silver);
 const star=Math.round(Math.sin(t));
 polygon(g,pink,5,-27-star,6,-23,9,-22,6,-21,5,-17+star,4,-21,1,-22,4,-23);
 pixel(g,4,-23,silver,2,2);
 pixel(g,10,-25,pink);
 if(evolved)glint(g,14,13,1+Math.round(Math.cos(t)));
 g.restore();
}
