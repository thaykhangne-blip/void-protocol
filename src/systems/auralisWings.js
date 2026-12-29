// Radiant Finale. Coordinates describe the right wing in the plane of the
// arena. The left wing uses the same joints and the opposite handedness.
import {shine} from './elementFx.js';

const {cos,sin,atan2,hypot,PI}=Math;

// The same feather ramps can serve any span. Only the fill coordinate
// system stretches, so quills and the outlines stay a pixel wide.
const paints=new WeakMap();
function featherPaints(g){
 if(paints.has(g))return paints.get(g);
 function ramp(dark,mid,tip){
  const gradient=g.createLinearGradient?.(0,0,100,0);
  if(!gradient)return mid;
  gradient.addColorStop(0,dark);
  gradient.addColorStop(.54,mid);
  gradient.addColorStop(1,tip);
  return gradient;
 }
 const palette=[
  ramp('#b96391','#e076aa','#ffc2dd'),
  ramp('#c06893','#f391bf','#ffdaea'),
  ramp('#d5679d','#f486b5','#ffe3dc'),
  ramp('#ed87a5','#ffa7c2','#fff3ed'),
  ramp('#ea80aa','#fbb8cb','#fff1db'),
  ramp('#ed8aa8','#ffd9d2','#fffbea'),
  ramp('#cb669a','#ffdfed','#fffcf2')
 ];
 paints.set(g,palette);
 return palette;
}

function smooth(x){
 x=Math.min(1,Math.max(0,x));
 return x*x*(3-2*x);
}

// Root on the hand, tip relative to the wrist, width and camber. The outer
// primaries have separated tips. The inner ones overlap the secondaries.
const primaries=[
 [51,-17,143,-87, 9,15],
 [48,-13,154,-56,11,13],
 [43, -9,149,-24,12,11],
 [37, -6,136,  6,13, 9],
 [30, -3,119, 32,14, 6],
 [23,  0,100, 54,14, 4],
 [16,  3, 79, 72,14, 1],
 [10,  4, 56, 84,14,-3],
 [ 3,  3, 34, 94,14,-6]
];

// One continuous beat. Zero is the actual cast, when the raised wing
// starts the power stroke. The shoulder leads, then the wrist, then tips.
function beat(t,lag){
 return smooth((t+.055-lag)/.43)-.51*smooth((t-.46-lag)/.41);
}

function pose(t){
 const unfold=smooth((t+1)/.47);
 const lift=smooth((t+.55)/.55);
 const fold=1-unfold;
 const shoulder=-.27-.46*lift+.59*fold+1.06*beat(t,0);
 const forearm=-.92-.16*lift-.64*fold+.88*beat(t,.055);
 const ex=10+43*cos(shoulder),ey=43*sin(shoulder);
 const x=ex+64*cos(forearm),y=ey+64*sin(forearm);
 const pitch=-.36*lift+.68*fold+.85*beat(t,.12);
 return {ex,ey,x,y,pitch,fold,t};
}

// Two distinct vanes, a tapered shaft and a notch in the trailing edge.
// A curved shaft bows under load while its attachment stays on the bone.
function feather(g,x,y,dx,dy,w,bow,shade,flight){
 const l=hypot(dx,dy);
 if(l<1)return;
 g.save();g.translate(x,y);g.rotate(atan2(dy,dx));
 g.beginPath();g.moveTo(0,0);
 g.bezierCurveTo(.16*l,bow-w,.72*l,bow*.88-w*.77,l,0);
 if(flight){
  g.bezierCurveTo(.96*l,bow*.25+w*.36,.88*l,bow*.45+w*.66,.79*l,bow*.64+w*.83);
  g.lineTo(.72*l,bow*.79+w*.47);
  g.lineTo(.76*l,bow*.72+w*.91);
  g.bezierCurveTo(.52*l,bow*1.36+w*1.55,.09*l,bow+w,0,0);
 }else g.bezierCurveTo(.84*l,bow+w*1.64,.30*l,bow+w*1.38,0,0);
 const palette=featherPaints(g);
 g.scale(l/100,1);g.fillStyle=palette[shade];g.fill();g.scale(100/l,1);
 g.lineWidth=flight?.78:.56;g.strokeStyle='#a9477479';g.stroke();
 g.beginPath();g.moveTo(0,0);
 g.bezierCurveTo(.16*l,bow-w,.72*l,bow*.88-w*.77,l,0);
 g.bezierCurveTo(.73*l,bow*.83,.28*l,bow*1.61,0,0);
 g.scale(l/100,1);
 g.fillStyle=palette[flight?6:5];g.fill();
 g.scale(100/l,1);
 if(flight){
  g.beginPath();g.moveTo(l*.08,bow*.26);
  g.bezierCurveTo(.29*l,bow*1.21,.72*l,bow*1.16,l,0);
  g.lineWidth=1.4;g.strokeStyle='#ffbf367d';g.stroke();
  g.lineWidth=.65;g.strokeStyle='#fff4b4';g.stroke();
  // Angled bars break the reflected light along the barbs.
  for(let i=0;i<6;i++){
   const k=.35+i*.073,base=4*bow*k*(1-k);
   g.beginPath();g.moveTo(l*k,base+w*.12);
   g.lineTo(l*(k+.095),base+w*(i%2?.81:.65));g.lineTo(l*(k+.033),base+w*.29);
   g.fillStyle='#fffade83';g.fill();
  }
 }
 g.restore();
}

function flightRow(g,p,cover){
 const {ex,ey,x,y,pitch,t,fold}=p;
 g.save();g.translate(x,y);g.rotate(pitch);
 for(let i=0;i<primaries.length;i++){
  const [bx,by,tx,ty,w,curve]=primaries[i];
  const lag=.12+(8-i)*.013;
  const a=.85*(beat(t,lag)-beat(t,.12))+.055*sin(5*t-i*.31)-fold*i*.055;
  const dx=tx-bx,dy=ty-by;
  const length=cover?.28+.13*i/8+.045*cos(i*1.45):1-.33*fold;
  const vx=length*(dx*cos(a)-dy*sin(a)),vy=length*(dx*sin(a)+dy*cos(a));
  const bow=curve*length+.068*vy;
  feather(g,bx,by,vx,vy,cover?7.8:w*(.73+.095*i/8),bow,(cover?2:0)+i%2,!cover);
  if(!cover){
   // A glint follows the curvature of the shaft as each primary turns.
   const u=(t+1)*1.6-.68-i*.065;
   if(u>0&&u<1){
    const lift=4*u*(1-u)*bow/hypot(vx,vy);
    shine(g,bx+vx*u-vy*lift,by+vy*u+vx*lift,3*sin(PI*u),'#fff5bd');
   }
  }
 }
 g.restore();
 // Shorter, rounder secondaries are attached along the forearm. Interpolate
 // the trailing edge back to the shoulder so it stays joined during flexion.
 const endX=x+34*cos(pitch)-94*sin(pitch),endY=y+34*sin(pitch)+94*cos(pitch);
 for(let i=1;i<=8;i++){
  const k=i/9,f=1-k;
  const ax=x*f*f+2*f*k*ex+10*k*k,ay=y*f*f+2*f*k*ey;
  const length=cover?.58+.04*sin(4*i):1;
  const dx=(endX*f+18*k+7*sin(k*PI)-ax)*length;
  const dy=(endY*f+7*k+27*sin(k*PI)-ay)*length;
  const tone=(cover?2:0)+i%2;
  feather(g,ax,ay,dx,dy,(cover?7.6:10.4)*(1-.42*k),-9*f*length,tone,false);
 }
}

// A rounded shoulder and a short, overlapping row of lesser coverts form
// the continuous leading edge above the longer, independently flexing vanes.
function mantle(g,p){
 const {ex,ey,x,y,pitch}=p;
 const hx=x+62*cos(pitch)+21*sin(pitch),hy=y+62*sin(pitch)-21*cos(pitch);
 g.beginPath();g.moveTo(8,0);
 g.bezierCurveTo(ex,ey-6,x-29,y-19,x,y-15);
 g.quadraticCurveTo(x+22,y-12,hx,hy);
 g.quadraticCurveTo(x+28,y+20,x+2,y+24);
 g.quadraticCurveTo(ex+13,ey+27,8,7);
 g.fillStyle='#f393bc';g.fill();
 flightRow(g,p,true);
 // Sample the leading edge itself so the shoulder plumage stays attached
 // as the elbow extends. The down feathers point into the outer flight row.
 for(let row=0;row<2;row++){
  for(let i=0;i<17;i++){
   const k=i/(16+row),f=1-k;
   const ax=9*f**3+3*ex*f*f*k+3*(x-25)*f*k*k+x*k**3;
   const ay=3*(ey-5)*f*f*k+3*(y-18)*f*k*k+(y-14)*k**3;
   const h=sin(k*PI*(row?.84:.87));
   if(row)feather(g,ax,ay+1,6+6*h,4+9*h+sin(i*4),2.8+1.5*h,-1,4+i%2,false);
   else feather(g,ax,ay+2,7+16*h,6+25*h+2*sin(i*4)+8*k,3.4+4.3*h,-2,2+i%2,false);
  }
  if(!row)for(let i=0;i<10;i++){
   const k=i/10;
   feather(g,x+(hx-x)*k,y-12+(hy-y+12)*k,13,13*(1-k)+3,7-2*k,-1,3+i%2,false);
  }
 }
 g.beginPath();g.moveTo(9,0);g.bezierCurveTo(ex,ey-5,x-25,y-18,x,y-14);
 g.quadraticCurveTo(x+18,y-11,hx,hy);
 g.strokeStyle='#ffbd385a';g.lineWidth=3.7;g.stroke();
 g.strokeStyle='#fff0a3';g.lineWidth=1.1;g.stroke();
}

// A few pinions come free on release. Each keeps its own velocity and
// rolls about its shaft as it falls. The crystal launch stays independent.
function drifting(g,s,stamp,t,side){
 const release=smooth(t*4),k=Math.max(0,t);
 for(let i=0;i<7;i++){
  const age=(t+1.04+i*.283+side*.032)%1;
  const x=43+i*24+cos(6*age+i)*14+release*(18+6*i);
  const y=-16-i*10-94*age+release*(85+14*sin(i))+k*k*93;
  const alpha=sin(PI*age);
  const angle=-.92+sin(5*age+i)*.8+k*2;
  stamp(g,s,true,x,y,11+8*alpha,angle,.67*alpha);
 }
}

// Composite the plumage before applying opacity. One small scratch canvas
// serves both wings and every subsequent cast. No animation frames are kept.
const layers=new WeakMap();
function renderWing(g,p){
 flightRow(g,p,false);
 mantle(g,p);
}

function wingLayer(g,p){
 const doc=g.canvas?.ownerDocument??globalThis.document;
 if(!g.canvas||!doc?.createElement)return null;
 let layer=layers.get(g);
 if(!layer){
  const canvas=doc.createElement('canvas');
  canvas.width=320;
  canvas.height=400;
  const brush=canvas.getContext('2d');
  if(!brush)return null;
  layer={canvas,brush};
  layers.set(g,layer);
 }
 const {canvas,brush}=layer;
 if(layer.phase!==p.t){
  brush.clearRect(0,0,canvas.width,canvas.height);
  brush.save();
  brush.translate(8,248);
  renderWing(brush,p);
  brush.restore();
  layer.phase=p.t;
 }
 return canvas;
}

export function drawFinaleWings(g,s,v,stamp,phase,scale){
 const still=v.reduced;
 const t=still?-.55:phase;
 const open=smooth((t+1)/.34);
 const fade=still?.62:open*(1-smooth((t-.40)/.6));
 if(fade<=0)return;
 const p=pose(t),layer=wingLayer(g,p);
 const span=scale*(still?.71:(.52+.32*open+.22*beat(t,.08)));
 g.save();
 g.scale(span,span);
 g.imageSmoothingEnabled=true;
 g.globalAlpha*=fade*(still?1:.79);
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  if(!still){
   v.glow(g,'remielle',p.x,p.y,244,138,.39);
   v.glow(g,'remielle',p.x+60,p.y,224,161,.23);
  }
  if(layer)g.drawImage(layer,-8,-248);
  else renderWing(g,p);
  if(!still){
   const flare=sin(PI*smooth((t+.18)/.58));
   if(flare>0){
    const x=p.x+68*cos(p.pitch),y=p.y+68*sin(p.pitch);
    v.glow(g,'remielle',x,y,140,89,.4*flare);
   }
   drifting(g,s,stamp,t,side);
  }
  g.restore();
 }
 g.restore();
}
