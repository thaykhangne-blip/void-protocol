// Faceted settings for the 128px core strips. Use opaque cuts for the
// large shapes and single-pixel highlights for the polished edges.
export function facet(g,paint,x,y,...points){
 g.fillStyle=paint;
 g.beginPath();
 g.moveTo(x,y);
 for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
 g.fill();
}

export function ramp(g,x,y,x1,y1,...stops){
 const light=g.createLinearGradient(x,y,x1,y1);
 stops.forEach((color,i)=>light.addColorStop(i/(stops.length-1),color));
 return light;
}

export function halo(g,x,y,r,color){
 const light=g.createRadialGradient(x,y,0,x,y,r);
 light.addColorStop(0,color+'a8');
 light.addColorStop(.44,color+'4c');
 light.addColorStop(1,color+'00');
 g.fillStyle=light;
 g.fillRect(x-r,y-r,2*r,2*r);
}

export function glint(g,x,y,r,color){
 x=Math.round(x);y=Math.round(y);r=Math.round(r);
 if(r<1)return;
 halo(g,x,y,r*1.8,color);
 g.fillStyle=color;
 g.fillRect(x-r,y,r*2+1,1);
 g.fillRect(x,y-r-1,1,r*2+3);
 g.fillStyle='#fffdf7';
 g.fillRect(x-1,y,3,1);
 g.fillRect(x,y-1,1,3);
}
