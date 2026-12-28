// Bake a 64 × 64 pixel portrait on the existing 128px strip. The lunar disc
// stays registered while the outer wing joints and their membranes flex.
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

function wing(g,t,evolved){
 const lift=Math.round(3*Math.sin(t)),tip=-20+lift,elbow=-12+Math.round(lift*.6);
 const edge=evolved?'#ffc074':pink;
 // Hooked thumb and three long fingers. Each valley exposes the sky.
 polygon(g,ink, 8,-4,20,elbow,24,elbow-6,24,elbow-2,31,tip,27,tip+11,32,6+lift,26,3,23,13,19,7,13,19);
 polygon(g,blood, 11,-1,22,elbow,30,tip+2,26,tip+11,31,4+lift,26,1,23,10,19,5,14,16);
 polygon(g,'#641035', 13,-1,23,elbow+1,29,tip+5,25,tip+11,29,1+lift,25,-1,22,7,19,3,14,14);
 polygon(g,red, 9,-1,21,elbow-1,30,tip+1,25,tip+8,21,elbow+3);
 polygon(g,edge, 12,-2,23,elbow-5,22,elbow,31,tip,24,elbow+1,21,elbow+1);
 polygon(g,silver, 21,elbow,24,elbow-7,23,elbow-1);
 polygon(g,ink, 15,2,23,elbow+2,19,5,13,16);
 polygon(g,ink, 22,elbow+2,24,elbow+2,23,11,21,4);
 polygon(g,red, 24,elbow+3,26,0,24,5);
 polygon(g,pink, 27,tip+11,31,5+lift,28,0);
 pixel(g,21,elbow+1,silver,2,2);
 if(evolved){
  polygon(g,'#ee854a',14,12,21,9,18,17,11,21,9,26);
  polygon(g,'#ffe9a1',13,16,21,9,18,15);
  polygon(g,red,12,16,18,15,9,26);
 }
}

function moon(g,t){
 const pulse=Math.round(2*Math.sin(t));
 for(let y=-19;y<=13;y++)for(let x=-16;x<=16;x++){
  const r=Math.hypot(x+.5,y+3);
  if(r>16)continue;
  const shadow=Math.hypot(x-4,y+6);
  const crater=(x*13+y*7+x*y*3)&15;
  let c=r>15?ink:r>14?pink:r>13?red:shadow>14?pink:shadow>12?red:shadow>10?blood:'#4a0a2d';
  if(r<=14&&shadow>13&&x<0)c=shadow>16+pulse*.4?silver:'#ff9a88';
  if(r<=13&&shadow<12)c=crater<3?'#78102e':shadow<8?'#390c29':'#610c30';
  if(r<=12&&shadow>13&&crater<3)c='#ed334d';
  pixel(g,x,y,c);
 }
 // Tiny lunar maria visible in the bright crescent.
 pixel(g,-11,-9,'#ff7367',2,2);pixel(g,-12,-7,pink);
 pixel(g,-8,5,red,2);pixel(g,-6,6,pink,2,2);
}

function glint(g,x,y,n){
 pixel(g,x-n,y,pink,n*2+1);
 pixel(g,x,y-n-1,silver,1,n*2+3);
 pixel(g,x-1,y,'#fff9e7',3);
}

export function drawCrimsonFrame(g,t,evolved){
 g.save();g.translate(64,64);g.scale(2,2);
 const beat=(.5+.5*Math.cos(t))**4;
 const trim=evolved?'#ffcc76':steel;
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  wing(g,t,evolved);
  polygon(g,ink,0,12,16,3,12,15,5,19,0,26);
  polygon(g,blood,0,14,16,4,10,16,0,23);
  polygon(g,trim,0,17,14,9,9,16,0,23);
  polygon(g,velvet,0,17,11,13,0,21);
  polygon(g,trim,5,-16,14,-25,12,-15,9,-10);
  polygon(g,blood,6,-15,13,-22,10,-11);
  g.restore();
 }
 moon(g,t);
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  // Raised collar, pointed ears, and a pair of long enamel fangs.
  polygon(g,ink,0,0,7,-11,7,-5,14,-7,9,4,4,6,0,12);
  polygon(g,'#602142',0,0,6,-9,4,-2,12,-6,7,0);
  polygon(g,trim,1,1,10,-4,7,1,3,3);
  polygon(g,red,1,2,8,-1,4,4,2,4);
  pixel(g,3,1,silver,2,1+Math.round(beat));
  polygon(g,ink,0,6,9,3,4,17,3,9,0,10);
  polygon(g,steel,3,6,8,4,4,15);
  polygon(g,silver,4,6,7,5,4,13);
  polygon(g,trim,0,-19,6,-20,9,-27,9,-20,5,-16);
  polygon(g,red,0,-20,4,-24,5,-19);
  g.restore();
 }
 polygon(g,trim,0,-30,4,-23,0,-17,-4,-23);
 polygon(g,red,0,-28,3,-23,0,-18,-3,-23);
 pixel(g,-1,-25,silver,1,3);
 const dy=Math.round(Math.sin(t));
 polygon(g,ink,0,16,5,22+dy,0,30+dy,-5,22+dy);
 polygon(g,red,0,16,4,22+dy,0,28+dy,-4,22+dy);
 polygon(g,pink,0,18,0,26+dy,-3,22+dy);
 pixel(g,-1,21+dy,silver,1,2);
 glint(g,-12,-10+Math.round(3*Math.sin(t)),1+Math.round(beat*2));
 if(evolved)glint(g,15,14,1+Math.round(beat));
 g.restore();
}
