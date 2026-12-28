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
 // Thin, swept spars open around the moon. Preserve sky between the ribs.
 const lift=Math.round(3*Math.sin(t)),tip=-17+lift;
 const bend=-8+Math.round(1.5*Math.sin(t-.65));
 const edge=evolved?'#ffd494':'#ff91aa';
 polygon(g,ink,10,4,21,bend,24,bend-6,24,bend-2,32,tip-3,28,tip+9,32,2+lift,27,0,24,10,21,5,15,16);
 polygon(g,'#5e0e39',13,1,22,bend,30,tip,27,tip+9,31,1+lift,26,-2,23,8,20,4,15,14);
 polygon(g,blood,14,0,22,bend-1,31,tip-1,26,tip+8,25,bend,20,4,16,10);
 polygon(g,red,11,6,22,bend-2,31,tip-2,25,bend,21,bend+3,15,10);
 polygon(g,edge,12,4,22,bend-3,23,bend-7,24,bend-3,32,tip-3,26,bend,22,bend-1);
 polygon(g,ink,14,6,23,bend,20,3,16,12);
 polygon(g,velvet,23,bend+1,26,bend,23,7,20,3);
 polygon(g,pink,22,bend,23,8,24,bend+2);
 polygon(g,edge,26,bend-1,31,1+lift,27,bend+1);
 polygon(g,silver,20,bend+1,23,bend-6,22,bend);
 pixel(g,21,bend,silver,2);
 // A drop hangs below each wing, moving in counterphase.
 const y=13+Math.round(2*Math.sin(t-.85));
 pixel(g,22,8,'#b57281',1,y-7);
 polygon(g,red,22,y-2,24,y+1,22,y+4,20,y+1);
 pixel(g,21,y,edge);
 if(evolved){
  polygon(g,'#ff9f4d',12,12,18,8,16,15,7,22);
  polygon(g,'#ffedbe',10,15,18,8,15,14);
  polygon(g,red,10,17,16,15,7,22);
  pixel(g,17,17,silver);
 }
}

function moon(g,t){
 // A narrow illuminated limb, dark garnet glass and two moving stars.
 for(let y=-20;y<=13;y++)for(let x=-16;x<16;x++){
  const r=Math.hypot(x+.5,y+3.5);
  if(r>16)continue;
  const shadow=Math.hypot(x-3,y+5.5);
  const d=(x*3+y*11+x*y)&15;
  let c=r>15?'#8f1b47':r>14?pink:shadow>15?'#fff1cc':shadow>14?'#ffad98':shadow>13?red:shadow>12?blood:shadow>9?'#5d0c30':'#2a0b2c';
  if(r<13&&shadow<13&&d<3)c=shadow>10?'#92102f':'#450a2e';
  if(r<14&&shadow>14&&d<3)c='#ff735c';
  pixel(g,x,y,c);
 }
 glint(g,4,-11,Math.max(0,Math.round(1.3*Math.sin(t))));
 pixel(g,-4,-8,silver);pixel(g,9,-6,pink);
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
  // A tapered gold or silver chain runs from each horn to the pendant.
  polygon(g,ink,0,18,20,0,13,14,0,24);
  polygon(g,blood,0,18,18,3,12,14,0,22);
  polygon(g,trim,0,20,12,13,18,4,12,15,0,22);
  polygon(g,trim,6,-16,13,-23,10,-14);
  polygon(g,red,7,-16,12,-21,9,-14);
  g.restore();
 }
 moon(g,t);
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  // Velvet half-mask with a fine eyelid, ivory fangs and a high collar.
  polygon(g,ink,0,3,5,-3,6,0,16,-5,11,5,5,10,0,16);
  polygon(g,'#68133b',0,4,8,0,15,-4,8,3,3,6);
  polygon(g,trim,1,4,13,-2,8,2);
  polygon(g,red,1,5,8,2,5,6);
  pixel(g,3,4,silver,2,1+Math.round(beat));
  polygon(g,steel,3,8,7,6,4,15);
  polygon(g,silver,4,8,6,7,4,13);
  polygon(g,trim,0,-19,5,-20,9,-26,7,-20,5,-17);
  pixel(g,8,-25,silver);
  pixel(g,13,16,trim);pixel(g,10,19,trim);
  g.restore();
 }
 polygon(g,trim,0,-31,4,-23,0,-18,-4,-23);
 polygon(g,red,0,-29,3,-23,0,-19,-3,-23);
 pixel(g,-1,-25,silver,1,3);
 const dy=Math.round(Math.sin(t));
 polygon(g,ink,0,15,5,21+dy,0,31+dy,-5,21+dy);
 polygon(g,trim,0,16,4,21+dy,0,30+dy,-4,21+dy);
 polygon(g,red,0,17,3,21+dy,0,28+dy,-3,21+dy);
 pixel(g,-1,20+dy,silver,1,3);
 glint(g,-13,-9+Math.round(3*Math.sin(t)),1+Math.round(beat*2));
 if(evolved)glint(g,16,14,1+Math.round(beat));
 g.restore();
}
