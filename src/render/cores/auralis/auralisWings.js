// Daybreak Waltz and Radiant Finale. Coordinates describe the right wing in the plane of the
// arena. The left wing uses the same joints and the opposite handedness.
import {gild,star,pearl,gold,rim,hourglass} from './auralisLight.js?v=11';
import {shine} from '../../effects/elementFx.js?v=10';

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
  ramp('#965876','#e5a1b9','#ffe2ea'),
  ramp('#b9768e','#ffcccf','#ffebef'),
  ramp('#d28a98','#ffe4e0',gold),
  ramp('#f5b8b7','#fff1ed',pearl),
  ramp('#ffcbb8',gold,pearl),
  ramp('#ffe5db','#ffe7de',pearl),
  ramp('#d4a5bf','#fff2f1',pearl)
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
 [51,-17,144,-91, 8,23],
 [48,-13,157,-56,10,18],
 [43, -9,148,-22,11,15],
 [37, -6,137,  8,12,11],
 [30, -3,118, 32,13, 7],
 [23,  0, 98, 53,13, 4],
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
 g.lineWidth=flight?.78:.56;g.strokeStyle='#7c507780';g.stroke();
 g.beginPath();g.moveTo(0,0);
 g.bezierCurveTo(.16*l,bow-w,.72*l,bow*.88-w*.77,l,0);
 g.bezierCurveTo(.73*l,bow*.83,.28*l,bow*1.61,0,0);
 g.scale(l/100,1);
 g.fillStyle=palette[flight?6:5];g.fill();
 g.scale(100/l,1);
 if(flight){
  g.beginPath();g.moveTo(l*.08,bow*.26);
  g.bezierCurveTo(.29*l,bow*1.21,.72*l,bow*1.16,l,0);
  g.lineWidth=1.85;g.strokeStyle=rim+'bc';g.stroke();
  g.lineWidth=.85;g.strokeStyle=pearl;g.stroke();
  // Angled bars break the reflected light along the barbs.
  for(let i=0;i<6;i++){
   const k=.35+i*.073,base=4*bow*k*(1-k);
   g.beginPath();g.moveTo(l*k,base+w*.12);
   g.lineTo(l*(k+.095),base+w*(i%2?.81:.65));g.lineTo(l*(k+.033),base+w*.29);
   g.fillStyle=pearl+'83';g.fill();
  }
 }
 g.restore();
}

// Fit the crown through both wrist stars and the central jewel. Solving
// for the radius from the height keeps it attached through the downstroke.
function crown(g,x,y,height,light,finale){
 const rise=y+height;
 const radius=(x*x+rise*rise)/(2*rise);
 const angle=2*atan2(rise,x);
 const top=-PI/2,cy=radius-height;
 g.beginPath();g.arc(0,cy,radius,top-angle,top+angle);
 gild(g);
 g.beginPath();g.arc(0,cy,radius-6,top-angle*.8,top+angle*.8);
 g.lineWidth=.85;g.strokeStyle='#efbcd9b0';g.stroke();
 for(let i=-3;i<=3;i++){
  if(!i)continue;
  const a=angle*i/4,dx=sin(a),dy=-cos(a);
  const h=(i%2?1:.45)*(finale?16:8);
  const sx=radius*dx,sy=cy+radius*dy;
  g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+h*dx,sy+h*dy);
  g.strokeStyle=gold+'b8';g.stroke();
  star(g,sx,sy,i%2?2.2:4.2);
 }
 const size=(finale?13:7)*(1+.26*light);
 g.save();g.translate(0,-height);
 if(finale){
  // A pair of fine rays opens out behind the jewel at full charge.
  const w=size*(1.15+.55*light);
  g.beginPath();g.moveTo(-w,-size);g.lineTo(w,size);
  g.moveTo(w,-size);g.lineTo(-w,size);
  gild(g,.75);
  star(g,0,2.54*size,3);
 }
 g.beginPath();g.ellipse(0,-2.05*size,1.36*size,.3*size,0,0,PI*2);
 gild(g,.88);
 hourglass(g,0,0,size);
 star(g,0,-2.12*size,size*.35);
 g.restore();
}

// An illuminated thread extends the curve of a feather shaft. The star
// travels with the tip while the thinner streamer bends behind it.
function streamer(g,x,y,dx,dy,bow,tail,twinkle){
 g.save();g.translate(x+dx,y+dy);g.rotate(atan2(dy,dx));
 const h=bow+.35*tail;
 g.beginPath();g.moveTo(-.33*hypot(dx,dy),bow*.86);
 g.quadraticCurveTo(0,1,tail,-h);
 gild(g,.94);
 star(g,tail*.83,-h*.69,twinkle);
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
   if(i<5&&i%2===0){
    streamer(g,bx,by,vx,vy,bow,19-2*i,4+1.7*sin(t*7-i));
   }
   // A glint follows the curvature of the shaft as each primary turns.
   const u=(t+1)*1.6-.68-i*.065;
   if(u>0&&u<1){
    const lift=4*u*(1-u)*bow/hypot(vx,vy);
    shine(g,bx+vx*u-vy*lift,by+vy*u+vx*lift,3*sin(PI*u),pearl);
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
 g.fillStyle='#ddadca';g.fill();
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
 gild(g,1.35);
 // Two chains meet at the wrist. Keep both ends fixed during the stroke.
 g.beginPath();g.moveTo(15,3);
 g.quadraticCurveTo(ex+6,ey+15,x+2,y-11);
 g.quadraticCurveTo(x+27,y+7,hx,hy);
 gild(g,1.1);
 star(g,x+2,y-12,10+1.6*sin(6*p.t));
 star(g,hx,hy,4);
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
// Leave room for the streamers above the raised primaries.
const originX=8,originY=274;
function renderWing(g,p){
 flightRow(g,p,false);
 mantle(g,p);
}

function wingLayer(g,p,daybreak=false){
 const doc=g.canvas?.ownerDocument??globalThis.document;
 if(!g.canvas||!doc?.createElement)return null;
 let layer=layers.get(g);
 if(!layer){
  const canvas=doc.createElement('canvas');
  canvas.width=336;
  canvas.height=416;
  const brush=canvas.getContext('2d');
  if(!brush)return null;
  layer={canvas,brush};
  canvas.addEventListener?.('contextrestored',()=>{layer.phase=null;});
  layers.set(g,layer);
 }
 const {canvas,brush}=layer;
 if(layer.phase!==p.t||layer.daybreak!==daybreak){
  brush.clearRect(0,0,canvas.width,canvas.height);
  brush.save();
  brush.translate(originX,originY);
  if(daybreak)waltzWing(brush,p.t,p.x,p.y,p.spread,p.lift);
  else renderWing(brush,p);
  brush.restore();
  layer.phase=p.t;
  layer.daybreak=daybreak;
 }
 return canvas;
}

export function drawFinaleWings(g,s,v,stamp,phase,scale,life=0){
 const still=v.reduced;
 // About 30 detailed poses per second across the 1.7s charge and
 // 1.24s release. Scale, opacity and drifting particles stay live.
 const steps=phase<0?51:37;
 const t=still?-.55:Math.round(phase*steps)/steps;
 const open=smooth((phase+1)/.34);
 const settle=smooth((phase-.4)/.6);
 const sustain=settle*smooth(life*3);
 const fade=(still?1-phase:open*(1-settle))+.66*sustain;
 if(fade<=0)return;
 const p=pose(t),layer=wingLayer(g,p);
 // Reuse the final cached feather pose. Only the vertical span breathes.
 const fold=life>0?settle:0;
 const span=scale*((1-fold)*(still?.71:.52+.32*open+.22*beat(phase,.08))+fold*.28);
 g.save();
 g.scale(span,span*(still?1:1+.06*fold*sin(v.time*3)));
 g.imageSmoothingEnabled=true;
 g.globalAlpha*=fade*(still?.62:.9);
 const light=sin(PI*smooth((t+.46)/.78));
 const height=127-33*p.pitch;
 crown(g,p.x+2,p.y-12,height,light,true);
 if(!still)v.glow(g,'remielle',0,-height,105,147,.41+.35*light);
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  if(!still){
   v.glow(g,'remielle',p.x,p.y,244,138,.39);
   v.glow(g,'remielle',p.x+60,p.y,224,161,.23);
  }
  if(layer)g.drawImage(layer,-originX,-originY);
  else renderWing(g,p);
  if(!still){
   const flare=sin(PI*smooth((t+.18)/.58));
   if(flare>0){
    const x=p.x+68*cos(p.pitch),y=p.y+68*sin(p.pitch);
    v.glow(g,'remielle',x,y,140,89,.4*flare);
   }
   if(phase<1)drifting(g,s,stamp,phase,side);
  }
  g.restore();
 }
 g.restore();
}

// The smaller pair starts at the shield rim. The wrist leads the upsweep,
// then the longer feathers catch up and fan out above the core.
function waltzWing(g,u,x,y,spread,lift){
 g.save();g.translate(x,y);
 const pitch=.46-1.02*lift;
 g.rotate(pitch);
 for(let i=0;i<9;i++){
  const k=i/8;
  const a=-.69+1.99*k+.34*(lift-smooth((u-.07-.14*(1-k))/.82));
  const len=(65-35*k+11*sin(k*PI))*(.58+.42*spread);
  const dx=cos(a)*len,dy=sin(a)*len,bow=13-16*k;
  feather(g,-9*k,6*k,dx,dy,6.4+2*sin(k*PI),bow,i%2,true);
  if(i===0||i===3)streamer(g,-9*k,6*k,dx,dy,bow,14,4+sin(10*u+i));
 }
 for(let i=0;i<7;i++){
  const a=-.3+i*.28;
  feather(g,-6,1,cos(a)*(32-i),sin(a)*(32-i),5,5-i,2+i%2,false);
 }
 g.restore();
 // The layered coverts sweep from the shield to the wrist.
 for(let i=0;i<10;i++){
  const k=i/9;
  const ax=24+(x-24)*k,ay=5+(y-5)*k*k-8*k;
  feather(g,ax,ay,7+17*k,12+12*k+9*sin(k*PI),4.8,-4,2+i%2,false);
 }
 for(let i=0;i<9;i++){
  const k=i/9;
  feather(g,24+(x-24)*k,5+(y-5)*k*k-8*k,6+8*k,7+6*k,4,-2,4+i%2,false);
 }
 g.beginPath();g.moveTo(24,5);
 g.quadraticCurveTo(x*.77,1,x,y-8);
 g.quadraticCurveTo(x+19,y-2,x+33*cos(pitch),y+33*sin(pitch)-7);
 gild(g,1.2);
 star(g,x,y-6,7+1.8*sin(PI*u));
}

export function drawDaybreakCast(g,s,v,u,scale,stamp){
 const still=v.reduced;
 const phase=still?.63:Math.round(u*22)/22;
 const alpha=(still?.5:smooth(u/.12))*(1-smooth((u-.58)/.42));
 if(alpha<=0)return;
 g.save();
 g.globalAlpha*=alpha;
 const size=scale*(still?.74:1);
 g.scale(size,size);
 if(!still){
  v.glow(g,'remielle',0,0,183,121,.33);
  v.glow(g,'remielle',0,-59-22*phase,69,85,.46);
 }
 const spread=smooth(phase/.53),lift=smooth((phase-.06)/.82);
 const x=48+27*spread,y=7-45*lift;
 // The left wing mirrors the right. Share one layer across both casts.
 const layer=wingLayer(g,{x,y,spread,lift,t:phase},true);
 crown(g,x,y-6,59+22*phase,.45,false);
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  if(!still)v.glow(g,'remielle',x,y,118,74,.42);
  if(layer)g.drawImage(layer,0,originY-145,184,270,-originX,-145,184,270);
  else waltzWing(g,phase,x,y,spread,lift);
  if(!still){
   for(let i=0;i<3;i++){
    const d=51+i*24+phase*26;
    stamp(g,s,true,d,14-93*phase*phase+13*sin(i*3+5*phase),(14-i)*(1-.42*phase),phase*3+i,.52);
   }
  }
  g.restore();
 }
 if(still)stamp(g,s,false,0,0,32,0,.38);
 g.restore();
}
