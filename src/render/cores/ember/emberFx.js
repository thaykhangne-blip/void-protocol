// The shared flame strip supplies moving detail. All paths are evaluated
// in world space from the visual clock, with no particles retained on pause.
const tau=Math.PI*2;
const {cos,sin,PI}=Math;
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>1-(1-clamp(x))**3;

function flame(g,sheet,t,x,y,h,width,angle,alpha){
 if(h<1||alpha<=0)return;
 g.save();
 g.translate(x,y);
 if(angle)g.rotate(angle);
 g.globalAlpha*=clamp(alpha);
 if(sheet){
  const s=sheet.height,frame=Math.floor(t*24)%(sheet.width/s);
  g.imageSmoothingEnabled=h<s;
  g.drawImage(sheet,frame*s,0,s,s,-width/2,-h/2,width,h);
 }else{
  // Small procedural fallback for a missing portrait.
  g.beginPath();
  g.moveTo(0,h*.4);
  g.bezierCurveTo(-width*.7,h*.28,width*.12,-h*.2,-width*.1,-h*.5);
  g.bezierCurveTo(width*.54,-h*.08,width*.4,h*.42,0,h*.4);
  g.fillStyle='#ff9c32';
  g.fill();
 }
 g.restore();
}

// A fine curved filament lit along the leading edge, fading into red.
function thread(g,x,y,cx,cy,tx,ty,width,alpha){
 g.save();
 g.beginPath();
 g.moveTo(x,y);
 g.quadraticCurveTo(cx,cy,tx,ty);
 g.strokeStyle='#ff471b';
 g.lineWidth=width*3.5;
 const opacity=g.globalAlpha*alpha;
 g.globalAlpha=opacity*.28;
 g.stroke();
 g.lineWidth=width;
 g.strokeStyle='#ffd261';
 g.globalAlpha=opacity*.84;
 g.stroke();
 g.restore();
}

function spark(g,x,y,alpha,i){
 g.save();
 g.globalAlpha*=alpha;
 g.fillStyle=i%3?'#ffac36':'#fff8b0';
 g.fillRect(Math.round(x),Math.round(y),1+(i&1),2+i%3);
 g.restore();
}

function fireRing(g,sheet,p,v,e,r,rim){
 const t=v.time;
 if(p.skillActive>0){
  const pulse=v.reduced?0:clamp((p.skillRingTick||0)/.48)**3;
  // Always show the exact collision boundary, even during ignition.
  rim(g,r,'#ff501d',4,.36+.21*pulse);
  rim(g,r,'#ffcf69',1.15,.8+.17*pulse);
  if(v.reduced)return;
  const count=Math.min(32,Math.round(r*.18));
  const fade=clamp(p.skillActive*4);
  for(let i=0;i<count;i++){
   const a=t*.53+(i+.19*sin(i*7+t*2))*tau/count,s=sin(a),c=cos(a);
   const u=(t*1.24+i*.618)%1,heat=sin(u*PI);
   const h=(14+16*heat+5*pulse)*(1+.29*sin(i*7));
   const x=c*r,y=s*r;
   const sweep=(.19+.066*sin(i*2+t))*90/r;
   thread(g,r*cos(a-sweep*2),r*sin(a-sweep*2),
    (r+2+heat*7)*cos(a-sweep),(r+2+heat*7)*sin(a-sweep),x,y,.95,fade*(.38+.56*heat));
   v.glow(g,'ember',x,y,h*1.65,h*1.4,fade*(.18+.25*heat));
   // The foot follows the circumference. The tip leans back and lifts.
   flame(g,sheet,t+i*.17,x+s*h*.27,y-c*h*.27-h*.1,h,h*.45,a+.22*sin(i+t*4)-.3*c,fade*(.41+.55*heat));
   spark(g,x+sin(t*5+i)*7,y-5-21*u,heat*fade,i);
  }
 }
 if(e>=1||v.reduced)return;
 const d=r*ease(e*1.35),alpha=1-e;
 v.glow(g,'ember',0,0,86,86,alpha*.42);
 rim(g,d,'#ff9735',1+alpha,alpha*.72);
 for(let i=0;i<7;i++){
  const a=i*tau/7+e*.65;
  flame(g,sheet,t+.13*i,cos(a)*d,sin(a)*d,31-18*e,13,a+1.13,alpha);
 }
}

function gather(g,sheet,v,u,scale){
 const t=v.time,open=ease(u*3),h=scale*(48+98*open);
 // Spiral inwards around the pilot. The body itself grows with the
 // charge in rendering.js, keeping the health bar above its tip.
 v.glow(g,'ember',0,0,h*1.66,h*1.9,.5*open);
 for(let i=0;i<18;i++){
  const f=(u*1.86+i*.431)%1,fade=sin(PI*f)*open;
  const a=i*2.4+f*2.1,d=(1-f*.78)*scale*(130+i%5*28);
  const x=d*cos(a),y=d*sin(a)*.81;
  thread(g,(d+31)*cos(a-.42),(d+31)*sin(a-.42)*.81,
   (d+18)*cos(a-.15),(d+18)*sin(a-.15)*.81,x,y,1,fade*.8);
  flame(g,sheet,t+i*.22,x,y,scale*(12+22*fade),12*scale,a+.48,fade);
 }
 for(let j=0;j<3;j++){
  const a=j*tau/3+u*6,d=h*(.55-.25*u);
  const x=d*cos(a),y=.73*d*sin(a);
  thread(g,1.55*d*cos(a-1.9),d*sin(a-1.9),1.7*d*cos(a-.86),1.28*d*sin(a-.86),x,y,1.55,open*.81);
  v.glow(g,'ember',x,y,32,32,.48*open);
  flame(g,sheet,t+j*.23,x,y,52*scale,19*scale,a+.23,open);
 }
 for(let i=0;i<23;i++){
  const f=(u*2+i*.382)%1;
  spark(g,cos(4*i+t)*h*(.28+.22*f),h*(.26-f),open*sin(PI*f),i);
 }
}

function solarFlare(g,sheet,v,u,r,scale,rim){
 const t=v.time,front=ease(u*1.54)*r,fade=1-u;
 v.glow(g,'ember',0,0,320*scale,320*scale,.68*fade**4);
 rim(g,front,'#ff6b22',5,fade**2*.34);
 rim(g,front,'#ffdf7e',1.25,fade**2*.94);
 // Unwind the flame into staggered curls. The bright outer edge reaches
 // the real cast range while inner streamers break up into rising sparks.
 for(let i=0;i<34;i++){
  const outer=i%2===0;
  const f=clamp((u-(i%5)*.013)*1.08);
  const a=i*tau/34+.62*f+.11*sin(i*7);
  const d=outer?front:r*(.5+.33*cos(i*9))*ease(f*1.28);
  const alpha=clamp(f*14)*(1-f*f);
  const x=d*cos(a),y=d*sin(a)-(outer?0:34*f*f);
  const l=scale*(outer?70:42)*(1-f*.66)*(1+.2*sin(i+t*5));
  const tx=x-l*cos(a-.3),ty=y-l*sin(a-.3);
  thread(g,tx,ty,x-l*.39*cos(a+.51),y-l*.39*sin(a+.51),x,y,outer?1.4:.9,alpha*.72);
  v.glow(g,'ember',x,y,l*1.45,l*1.45,alpha*.36);
  flame(g,sheet,t+i*.128,x,y,l,l*.56,a-1.36+f*.38,alpha);
  spark(g,tx+7*sin(i+t*7),ty-28*f,alpha,i);
  spark(g,x+15*cos(i*4),y-42*f,alpha,i+1);
 }
}

export function drawEmberCast(g,sheet,p,v,cinematic,e,q,scale,radius,rim){
 fireRing(g,sheet,p,v,e,radius,rim);
 if(cinematic){
  if(v.reduced)rim(g,42*scale,'#ffd06a',1.5,.76);
  else gather(g,sheet,v,clamp(1-cinematic.timer/cinematic.duration),scale);
 }else if(q<1){
  const cast=v.ultimateCast;
  g.translate(cast.x-p.x,cast.y-p.y);
  if(v.reduced){
   rim(g,cast.range,'#ffb64f',1.5,.7*(1-q));
   v.glow(g,'ember',0,0,146,146,1-q);
  }else solarFlare(g,sheet,v,q,cast.range,scale,rim);
 }
}
