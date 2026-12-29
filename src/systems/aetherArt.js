// Precompute a projected accretion disk. Coordinates are in the inclined
// disk's frame, with the observed shadow radius fixed at every phase.
const size=128,tau=2*Math.PI;
const clamp=x=>Math.min(1,Math.max(0,x));
const bell=x=>Math.exp(-x*x);
function bend(a,b,width){
 const h=Math.max(0,width-Math.abs(a-b));
 return Math.min(a,b)-h*h/(4*width);
}

// From near-black violet through burnished copper to hot white gold.
const ramp=[
 [3,2,9],[54,27,29],[110,54,27],[166,100,47],[224,151,65],
 [252,191,93],[255,217,131],[255,235,168],[255,244,194],
 [255,252,220],[255,255,250]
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
  return {c:Math.cos(t),s:Math.sin(t),c2:Math.cos(2*t),s2:Math.sin(2*t)};
 });
 for(let row=0;row<size;row++){
  for(let col=0;col<size;col++){
   const u=col+.5-size/2,v=row+.5-size/2;
   const x=u*cos-v*sin,y=u*sin+v*cos;
   const r=Math.sqrt(x*x+y*y),edge=r-radius,ax=Math.abs(x),ay=Math.abs(y);
   if(r>=63.5)continue;
   const up=y<0;
   const shadow=clamp(.5-edge);
   const taper=clamp((63.5-r)/5);
   const span=ax/63.5;
   const limb=1-.22*x/Math.max(26,r);
   const rim=.93*bell((edge-.42)/.78)+.24*bell((edge-1.1)/1.58);

   // Map each image of the far side onto curved bands. The secondary
   // image below the equator is compressed and arrives a little later.
   const fold=bend(edge,ay*(up?1.52:1.95),18);
   const d=fold*(up?1:1.38)/(1-.85*clamp((ax-26)/37));
   const gate=clamp((edge-.15)/2)*clamp(ay/3)*clamp((60-ax)/20);
   const angle=Math.atan2(x,ay);
   const delay=angle*1.58+(up?0:.95);
   const sweepX=Math.cos(delay),sweepY=Math.sin(delay);
   const back=gate*(.25*bell((d-3.5)/2.75)+.30*bell((d-3)/.79)
    +.17*bell((d-6.3)/.62)+.095*bell((d-9.6)/.88));
   const haze=gate*(.115*bell((d-7)/8)+.066*bell((d-14)/6));
   const corona=.085*bell((edge-1)/10)*(1-shadow);
   const echo=evolved?gate*(.19*bell((d-16)/1.2)+.095*bell((d-18)/.75)):0;

   // The foreground crosses the shadow. Its innermost visible edge bows
   // slightly. The outer strands resolve into thin ellipses at the ansae.
   const curve=Math.sqrt(1-span*span);
   const h=(y-(2.25+1.45*bell((ax-25)/14))*curve)/(.46+.54*curve);
   const disk=(.62*bell(h/1.03)+.26*bell((h-.3)/2.3)+.12*bell((h-2.6)/.64)
    +.08*bell((h+1.65)/.54))*(.18+.82*clamp(1.26-span));
   const orbit=Math.sqrt(x*x+58*y*y);
   const outer=clamp((ax-19)/14)*(.19*bell((orbit-43)/12)
    +.27*bell((orbit-47)/2.25)+.2*bell((orbit-54)/1.65)+.11*bell((orbit-60)/1.4));
   const hot=.21*bell((ax-radius-3)/9)*bell(y/5);
   const veil=.11*bell((y-2)/5.1)*(.55+.45*curve);
   // Fine variations follow the flow of the gas, staying coherent
   // between frames instead of adding random screen noise.
   const grain=.075*Math.sin(orbit*1.8+d+angle*7)+.06*Math.sin(5.5*d-angle*8);
   const base=corona+rim+hot+veil+(back+haze+echo+disk+outer)*(1+grain);

   // Opposite apparent motion across the foreground and the far side.
   // Sample the spatial harmonics once, then phase-shift each frame.
   const a=angle*6+d*2.26+.44*Math.sin(9*angle+d*.67);
   const b=x*.19-h*3.1+.5*Math.sin(.42*x+h)+outer*2;
   const front=disk+outer;
   const ca=.26*back*Math.cos(a)+.20*front*Math.cos(b);
   const sa=.26*back*Math.sin(a)-.20*front*Math.sin(b);
   const cb=.15*back*Math.cos(2*a)+.105*front*Math.cos(2*b);
   const sb=.15*back*Math.sin(2*a)-.105*front*Math.sin(2*b);
   const scale=gate*(up?1:.86);
   let i=(row*sheet.width+col)*4;
   for(const p of phases){
    const flux=p.c*sweepX+p.s*sweepY;
    const drift=p.s*sweepX-p.c*sweepY;
    const shimmer=ca*p.c+sa*p.s+cb*p.c2+sb*p.s2;
    // A bright front travels from one limb over the pole to the other.
    // Only its light and apparent arc height pulse, never the shadow.
    const width=8.7+2.45*flux+.72*drift;
    const pulse=scale*(.54+.39*flux)*(.62*bell((d-width)/1.24)
     +.22*bell((d-width)/3.4)+.32*bell((d-width-3.45)/.72));
    const intensity=(base+shimmer+pulse*(1+grain))*limb;
    // Roll off highlights where the front and back images overlap.
    const light=intensity<.65?intensity:.65+.37*(1-Math.exp(-2.7*(intensity-.65)));
    const alpha=taper*Math.max(shadow,clamp(light*3.35));
    shade(sheet.data,i,light+.26*(1-alpha),alpha);
    i+=size*4;
   }
  }
 }
 g.putImageData(sheet,0,0);
}
