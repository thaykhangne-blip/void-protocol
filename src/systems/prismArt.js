// Prism's portrait and combat body share a 64px cut. Only the loader does
// this pixel work. Each corner moves independently of the central stone.
const ink='#130d38',ice='#c3ffff',white='#fffdfb';
const glass=[
 ['#29134b','#6a25a7','#c34ce8','#ff9afa','#ffdcff'],
 ['#161a55','#482da9','#7461ff','#90baff','#e1faff'],
 ['#1d175c','#7032ba','#fe54b9','#ff94b1','#ffe5b9'],
 ['#131f60','#133daa','#209be2','#65ffff','#d7ffff']
];
const cuts=[
 ['#5c1648','#ff5137','#ffac52','#fff6ae'],
 ['#52421a','#db8b08','#ffe14c','#ffffbf'],
 ['#08394c','#04a87b','#45fb89','#ceff92'],
 ['#211963','#2753ed','#26c9ff','#caffff']
];
function glint(g,x,y,n,color){
 n=Math.round(n);
 if(n<=0)return;
 g.fillStyle=color;
 g.fillRect(x-n,y,n*2+1,1);g.fillRect(x,y-n,1,n*2+1);
 g.fillStyle=white;
 g.fillRect(x,y,1,1);
}

// Fold each quadrant into a kite. The central star is part of the cut,
// so it stays visible even with the surrounding evolution ornament.
function jewel(x,y,phase,gold){
 const u=Math.abs(x),v=Math.abs(y),d=4*u+3*v;
 const p=glass[(x>=0?0:2)+(y>=0?1:0)];
 if(d>75)return null;
 if(d>71)return ink;
 if(d>68)return gold?'#ffcd62':p[4];
 if(d>63)return gold?'#9a4d32':p[1];
 if(d>60)return gold?'#fff5bd':p[3];
 if((u+.9)*(v+1.4)<11&&d<55)return white;
 if((u+1)*(v+1.5)<19&&d<59)return v>u?ice:'#ffd4f8';
 const edge=3*v-4*u;
 let facet=edge>0?2:1;
 if(d<42)facet+=1;
 if(2*u+v<15)facet+=1;
 if(Math.abs(edge)<3||Math.abs(d-43)<2)facet=3;
 if(Math.abs(u-v*.55-6)<.9)facet=2;
 if(u<1||v<1)return p[4];
 const sweep=x+y*.55-22*Math.sin(phase);
 if(Math.abs(sweep)<2.3)facet++;
 return p[Math.min(4,facet)];
}

export function drawPrismFrame(g,phase,evolved){
 g.save();
 g.scale(2,2);
 const gold=evolved?'#ffcd61':'#bc9dff';
 for(let row=0;row<64;row++)for(let col=0;col<64;col++){
  const x=col-31.5,y=row-31.5;
  const u=Math.abs(x),v=Math.abs(y);
  const i=x>0?(y<0?0:1):(y>0?2:3);
  const p=cuts[i],t=phase+i*Math.PI/2;
  let color=jewel(x,y,phase,evolved);
  // Four drifting rhomboids with a specular ridge along the long axis.
  const a=u-v+3,b=u+v-30-Math.round(1.6*Math.sin(t));
  const rim=Math.abs(a)*.48+Math.abs(b)*1.62;
  if(!color&&rim<11){
   if(rim>9.7)color=ink;
   else if(rim>8)color=evolved?gold:p[3];
   else if(b===0||Math.abs(a-13*Math.cos(t))<1.1)color=white;
   else if(b>0)color=p[a>0?2:1];
   else color=p[a>0?0:2];
  }
  if(evolved&&!color&&u+v>32&&u+v<40&&Math.abs(a)<16){
   const band=Math.abs(a)*.4+Math.abs(u+v-36)*1.8;
   if(band<=6)color=band>4?'#aa552c':band>2?gold:ink;
  }
  // Ornate spires frame the upper and lower tips.
  if(v>=19&&u*2+Math.abs(v-23)<8){
   const line=u*2+Math.abs(v-23);
   color=line>6?ink:line>4?gold:line>2?'#6d419e':white;
  }
  if(u>17&&Math.abs(u-21)+v*2<7){
   color=Math.abs(u-21)+v*2<2?white:v<1?gold:v<2?'#86539d':gold;
  }
  if(color){g.fillStyle=color;g.fillRect(col,row,1,1);}
 }
 for(let i=0;i<4;i++){
  const t=phase+i*Math.PI/2;
  glint(g,i<2?51:12,i===0||i===3?16:47,3.5*Math.cos(t),cuts[i][3]);
 }
 glint(g,32,31,3+2*Math.sin(phase*2),white);
 g.restore();
}
