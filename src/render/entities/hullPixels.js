const ink='#0b0e23',joint='#22243f',steel='#495373',edge='#91a7c4',silver='#d3e4f0',white='#fffbe0';

// Rasterize angled armor panels using whole horizontal pixel spans.
function poly(g,color,...points){
 const n=points.length;
 let bottom=-Infinity,top=Infinity;
 for(let i=1;i<n;i+=2){
  bottom=Math.max(bottom,points[i]);top=Math.min(top,points[i]);
 }
 g.fillStyle=color;
 const xs=[];
 for(let y=Math.round(top);y<Math.round(bottom);y++){
  xs.length=0;
  for(let i=0,j=n-2;i<n;j=i,i+=2){
   const a=points[i+1],b=points[j+1];
   if((a>y+.5)===(b>y+.5))continue;
   xs.push(Math.round(points[i]+(y+.5-a)*(points[j]-points[i])/(b-a)));
  }
  xs.sort((a,b)=>a-b);
  for(let i=1;i<xs.length;i+=2)g.fillRect(xs[i-1],y,xs[i]-xs[i-1],1);
 }
}

function box(g,color,x,y,w=1,h=1){
 g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h);
}
function mirror(g,paint){
 g.save();paint();g.scale(-1,1);paint();g.restore();
}
function bolt(g,x,y,r,light){
 box(g,ink,x-r,y-r,2*r,2*r);
 box(g,steel,x-r+1,y-r+1,r*2-2,r*2-2);
 box(g,silver,x-r+1,y-r+1,r,1);
 box(g,light,x-1,y-1,2,2);
}
function core(g,x,y,r,outer,light){
 for(let i=0;i<r;i++){
  const w=Math.round(Math.sqrt(r*r-i*i));
  const c=i>r*.77?outer:i<r*.35?white:light;
  for(const dy of [i,-i-1]){
   box(g,outer,x-w,y+dy,w*2,1);
   if(w>2)box(g,c,x-w+2,y+dy,w*2-4,1);
  }
 }
}

export {ink,joint,steel,edge,silver,white,poly,box,mirror,bolt,core};
