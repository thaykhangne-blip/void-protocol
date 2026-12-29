// Aether is rendered into a 128px filmstrip during loading. The shadow,
// lensed far side and near-side stream share one inclined disk plane.
const size=128;
const tau=Math.PI*2;
const clamp=x=>Math.min(1,Math.max(0,x));
const bell=x=>Math.exp(-x*x);

// The upper image of the disk fans into the equator instead of drawing
// a separate ellipse through the back of the shadow.
function bend(a,b,width){
 const h=Math.max(0,width-Math.abs(a-b));
 return Math.min(a,b)-h*h/(4*width);
}

// Obsidian, old gold, Aether's pale gold and a hot ivory edge.
const ramp=[
 [4,3,11],[49,31,21],[110,73,31],[174,122,53],
 [222,171,83],[250,209,117],[255,229,141],[255,240,166],
 [255,249,202],[255,253,227],[255,255,246]
];
function shade(data,i,light,alpha){
 const value=clamp(light)*(ramp.length-1),step=Math.min(ramp.length-2,Math.floor(value));
 const a=ramp[step],b=ramp[step+1],f=value-step;
 data[i]=a[0]+(b[0]-a[0])*f;
 data[i+1]=a[1]+(b[1]-a[1])*f;
 data[i+2]=a[2]+(b[2]-a[2])*f;
 data[i+3]=alpha*255;
}

export function paintAetherStrip(g,frames,evolved){
 const sheet=g.createImageData(size*frames,size);
 const radius=evolved?23:21,tilt=.136;
 const cos=Math.cos(tilt),sin=Math.sin(tilt);
 const phases=Array.from({length:frames},(_,i)=>{
  const t=tau*i/frames;
  return {cos:Math.cos(t),sin:Math.sin(t),cos2:Math.cos(2*t),sin2:Math.sin(2*t)};
 });
 for(let row=0;row<size;row++){
  for(let col=0;col<size;col++){
   const u=col+.5-size/2,v=row+.5-size/2;
   const x=u*cos-v*sin,y=u*sin+v*cos;
   const r=Math.sqrt(x*x+y*y),edge=r-radius;
   const span=Math.abs(x)/63;
   const taper=clamp((1-span)*7);
   if(!taper||r>size/2)continue;

   // The upper image is broader than the reflection below the disk.
   const far=bend(edge,Math.abs(y)*(y<0?1.05:1.6),13);
   const d=far*(y<0?.87:1.14);
   const shadow=clamp(.5-edge);
   const ring=(1-shadow)*(.51*bell((d-1.1)/2.4)+.32*bell(d/6.2)
    +.19*bell((d-5.6)/.82)+.085*bell((d-8.3)/.55));
   const rim=.62*bell((edge-.5)/1.18);
   const halo=.17*bell(edge/14)+.08*bell((edge-14)/1.35);
   const echo=evolved?.17*bell((d-10.7)/.76)+.08*bell((edge-16)/.8):0;

   // The near side passes in front of the horizon. Its curved strands
   // narrow toward either tip. The approaching limb is brighter.
   const curve=Math.sqrt(Math.max(0,1-span*span));
   const h=(y-3.8*curve)/(.55+.45*curve);
   const disk=.49*bell((h+1.1)/1.6)+.24*bell(h/4.4)
    +.14*bell((h-2.6)/.68)+.10*bell((h-4.5)/.46);
   const boost=1-.115*x/40;
   const wings=clamp(1-Math.max(0,span-.36)*1.58);
   const flare=.104*bell((Math.abs(x)-radius-3)/10)*bell(y/6);
   const arc=(ring+echo)*wings*(1-.75*bell(y/5));
   const orbit=Math.sqrt(x*x+y*y*62);
   const diskEdge=clamp((span-.3)*3.7)*(.24*bell((orbit-45)/12)
    +.14*bell((orbit-52)/2.2)+.065*bell((orbit-60)/1.6));
   const front=disk*(.08+.92*wings)+diskEdge*.82;
   const base=halo*(1-.75*shadow)+rim*(1-.78*bell(y/5))+flare+arc+front;
   const alpha=taper*Math.max(shadow,clamp(base*3.35));
   if(alpha<.004)continue;

   // Two speeds give the inner and outer filaments independent movement.
   // Precompute the spatial terms once per pixel for the whole loop.
   const angle=Math.atan2(y,x);
   const a=angle*5+d*2.77+.38*Math.sin(8*angle+d);
   const b=x*.22-h*3.18+.48*Math.sin(.47*x+h)+diskEdge*1.65;
   const a1=arc*.13*Math.sin(a)+front*.18*Math.sin(b);
   const b1=arc*.13*Math.cos(a)+front*.18*Math.cos(b);
   const a2=arc*.092*Math.sin(a*2)+front*.12*Math.sin(b*2);
   const b2=arc*.092*Math.cos(a*2)+front*.12*Math.cos(b*2);
   let i=(row*sheet.width+col)*4;
   for(let frame=0;frame<frames;frame++,i+=size*4){
    const phase=phases[frame];
    const shimmer=a1*phase.cos-b1*phase.sin+a2*phase.cos2-b2*phase.sin2;
    shade(sheet.data,i,(base+shimmer)*boost+.25*(1-alpha),alpha);
   }
  }
 }
 g.putImageData(sheet,0,0);
}
