// Nearly edge-on thin disk. Project the gas once at load time, then move
// its texture along the orbits. The shadow and the lens never change size.
const size=128,pi=Math.PI;
const clamp=x=>Math.min(1,Math.max(0,x));
const bell=x=>Math.exp(-x*x);
const critical=Math.sqrt(27);
const diskHalfHeight=8;
const lowerLight=.83;
// Offset from the critical curve to the visible inner edge of the disk.
const shadowEdge=3;
export const aetherTilt=-.306,aetherRadius=18;
export const aetherShadowRadius=aetherRadius+shadowEdge;
// Rotate screen coordinates back into the projected disk plane.
const cos=Math.cos(-aetherTilt),sin=Math.sin(-aetherTilt);
const steps=96,step=pi/steps;

// Trace in the plane of the incoming ray. For a Schwarzschild black hole
// in geometric units, inverse radius u = M/r obeys u'' = 3u² - u.
// The first and second disk crossings are half a turn apart.
function trace(out,b,angle){
 const first=angle/step,index=Math.floor(first),fraction=first-index;
 let last=0,u=Math.sin(step)/b;
 out[0]=out[1]=0;
 for(let i=0;i<=index+steps;i++){
  if(i===index||i===index+steps)out[i===index?0:1]=last+(u-last)*fraction;
  if(u<=0||u>=.5)break;
  const next=2*u-last+step*step*u*(3*u-1);
  last=u;
  u=next;
 }
}

// Accumulate the steady radiance and two rotating texture components.
// Thin lanes stretch into shorter, faster streaks near the inner edge.
function gas(light,u,azimuth,x,outer,secondary){
 if(u<=0)return;
 const r=1/u;
 if(r<4.3||r>outer)return;
 const density=clamp((r-4.3)*1.2)*clamp((outer-r)/3);
 const boost=1-.27*x/r;
 const heat=Math.pow(6.4/r,1.35)*boost*boost;
 const lane=3.12*r+.22*Math.sin(2*azimuth+1.7*r);
 const ridge=.5+.5*Math.cos(lane);
 const striation=.34+.63*ridge**2+.085*Math.cos(1.81*lane+azimuth);
 const flux=density*heat*striation*(secondary ? .28 : 1);
 const a=3*azimuth+lane*.47,b=7*azimuth+lane*1.53;
 light[0]+=flux;
 light[1]+=flux*.22*Math.cos(a);
 light[2]+=flux*.22*Math.sin(a);
 light[3]+=flux*.18*Math.cos(b);
 light[4]+=flux*.18*Math.sin(b);
}

// A low-saturation yellow scale. Reserve ivory for the hot inner bends.
const ramp=[
 [1,1,2],[25,23,16],[67,60,34],[117,105,55],[164,148,77],
 [203,187,105],[229,216,136],[245,235,166],[255,248,202],
 [255,254,231],[255,255,250]
];
const expose=flux=>clamp(1.07*flux/(.46+flux));
function shade(data,i,brightness,opacity){
 const value=brightness*(ramp.length-1);
 const index=Math.min(ramp.length-2,Math.floor(value)),f=value-index;
 const a=ramp[index],b=ramp[index+1];
 data[i]=a[0]+(b[0]-a[0])*f;
 data[i+1]=a[1]+(b[1]-a[1])*f;
 data[i+2]=a[2]+(b[2]-a[2])*f;
 data[i+3]=opacity*255;
}

// The near side is the only light in front of the shadow.
function nearDisk(x,y){
 const laneY=y+1.65*bell(x/24);
 const d=Math.hypot(x,laneY/.15);
 const lanes=.85+.09*Math.cos(d*1.14)+.12*Math.sin(d*.58);
 const side=Math.abs(x);
 const visible=laneY>0?1:clamp((side-23)/12);
 const front=bell((d-38)/13)*lanes*visible*(.19-.0017*x);
 const streak=bell((laneY-4.55+x*x*.0012)/1.09)*bell(x/27);
 const dust=bell((d-53)/8)*(.105+.026*Math.sin(d*.75))*clamp((side-29)/20);
 return front+.53*streak+dust;
}

// The lensed image, including the two hot folds, sits behind the shadow.
function lensedLight(x,y,cx,cy,radius,edge){
 const left=bell((x+radius+2)/5.8)*bell((y+4)/6);
 const right=bell((x-radius-1.8)/3.4)*bell((y-.5)/4.2);
 // Keep both rims on one circle. The front of the disk passes over
 // the lower arc at its ends, leaving a short dark interval.
 const rimFade=Math.max(clamp((5-y)/3),lowerLight*clamp((y-5)/4));
 const rim=rimFade*(1.08*bell((edge-4.65)/1.17)+.11*bell((edge-6.8)/3.1)
  +.24*bell((edge-7.2)/.63)+.12*bell((edge-10.1)/.72));

 const flare=(3.45*left+1.85*right)*(.02+.98*clamp((edge+.9)/4.2));
 const glint=(.19*bell((x+21)/11)*bell((y+3)/9)+.16*bell((x-21)/7)*bell((y-1)/6))*clamp((edge+3)/6);

 // Fine grains fade to either end of the disk. Keep their positions
 // fixed on the grid so orbiting matter never flickers at small sizes.
 const grain=Math.sin(cx*21.9+cy*73.15)*6197;
 const haze=(.052+.15*(grain-Math.floor(grain))**3)*bell((Math.abs(x)-52)/10)*bell(y/6);
 // A short screen-aligned glint at the fainter, receding bend.
 const dx=cx-(radius+1.8)*cos-.5*sin,dy=cy+(radius+1.8)*sin-.5*cos;
 const spark=.76*bell(dx/.7)*bell(dy/5.3)+.52*bell(dx/8)*bell(dy/.65);
 return rim+flare+glint+haze+spark;
}

export function paintAetherStrip(g,frames,evolved){
 const sheet=g.createImageData(size*frames,size);
 const radius=aetherRadius+(evolved?2:0),unit=critical/radius;
 const inclination=evolved ? .15 : .143,outer=55*unit-1;
 const phases=Array.from({length:frames},(_,i)=>{
  const t=2*pi*i/frames;
  return [Math.cos(t),Math.sin(t),Math.cos(3*t),Math.sin(3*t)];
 });
 const crossings=new Float64Array(2),light=new Float64Array(5);
 for(let row=0;row<size;row++)for(let col=0;col<size;col++){
  const cx=col+.5-size/2,cy=row+.5-size/2;
  if(cx*cx+cy*cy>64*64)continue;
  light.fill(0);
  const edge=Math.sqrt(cx*cx+cy*cy)-radius;
  // Resolve the two thin images at subpixel precision before quantizing
  // to the same pixel grid as the other cores.
  for(let j=0;j<4;j++){
   const u=cx+((j&1)-.5)*.5,v=cy+((j>>1)-.5)*.5;
   const x=(u*cos-v*sin)*unit,y=(u*sin+v*cos)*unit;
   const b=Math.sqrt(x*x+y*y);
   // Project the returning image into the lower arc only. Leave the
   // crossing in front of the shadow and the ends of the disk intact.
   const below=y>diskHalfHeight*unit;
   const theta=Math.atan2(inclination*b,below?-y:y);
   trace(crossings,b,theta);
   const azimuth=Math.atan2(x*Math.sin(theta)/b,Math.cos(theta))+(below?pi:0);
   gas(light,crossings[0],azimuth,x,outer,false);
   gas(light,crossings[1],azimuth+pi,x,outer,true);
  }
  const x=cx*cos-cy*sin,y=cx*sin+cy*cos;
  // Apply coverage after exposure so even the hottest folds stop
  // at the same radius. The transition spans a single source pixel.
  const outside=clamp(edge-shadowEdge+.5);
  const near=nearDisk(x,y);
  const band=clamp((3.5-Math.abs(y-3.5))/1.5);
  const arc=clamp((edge-2.5)/2.1)*clamp((14-edge)/6);
  const front=(1-.84*bell(x/22)*clamp(y*.6))*clamp((diskHalfHeight-y)/3);
  const blend=clamp((Math.abs(y)-diskHalfHeight)/5);
  const gasLight=.25*(front*(1-blend)+arc*blend*(y<0?1:lowerLight));
  const back=lensedLight(x,y,cx,cy,radius,edge);
  const base=light[0]*gasLight+near+back;
  const opacity=outside<1?1:Math.max(clamp(1.6-edge*.22),clamp(base*4.2))*clamp((64-Math.abs(x))/12);
  if(opacity<.004)continue;
  let i=(row*sheet.width+col)*4;
  for(const p of phases){
   const texture=light[1]*p[0]+light[2]*p[1]+light[3]*p[2]+light[4]*p[3];
   let brightness=expose(base+texture*gasLight);
   if(outside<1){
    const crossing=expose((near+(light[0]+texture)*.04)*band);
    brightness=crossing+(brightness-crossing)*outside;
   }
   shade(sheet.data,i,brightness,opacity);
   i+=size*4;
  }
 }
 g.putImageData(sheet,0,0);
}
