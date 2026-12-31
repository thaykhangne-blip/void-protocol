// The camera stays where combat stopped. Keep an open approach on the
// pilot's side, even when they finish a room at the edge of the screen.
export function layoutRoutes(gates,width,height,side){
 const radius=Math.min(62,height*.067,width*.065);
 const stride=Math.min(width*(gates.length===2 ? .38 : .305),390);
 const mid=(gates.length-1)/2;
 for(const [i,g] of gates.entries()){
  g.x=width*.5+(i-mid)*stride;
  g.y=height*.5+side*height*(i===mid ? .237 : .16);
  g.r=radius;
  g.side=side;
  g.opening??=-i*.105;
 }
}

// A finger can aim at the halo. Entry still requires flying into the disk.
export function routeHit(g,x,y){
 return Math.hypot(x-g.x,y-g.y)<=g.r*1.24+7;
}

const tau=Math.PI*2;
export function orbit(ctx,x,y,r,color,time,active,icon,drawIcon){
 ctx.save();
 ctx.translate(x,y);
 const glow=ctx.createRadialGradient(0,0,0,0,0,r*1.65);
 for(const [pos,tint] of [[0,'#060b1c'],[.36,'#081529'],[.51,color+'78'],[.61,color+'33'],[1,color+'00']])
  glow.addColorStop(pos,tint);
 ctx.fillStyle=glow;ctx.fillRect(-r*2,-r*2,r*4,r*4);
 const arc=(rad,a,b,width,ink)=>{
  ctx.strokeStyle=ink;ctx.lineWidth=width;
  ctx.beginPath();ctx.arc(0,0,rad*r,a,b);ctx.stroke();
 };
 arc(.76,0,tau,1,color+'a0');
 arc(1.13,0,tau,1,color+'55');
 ctx.setLineDash([1.5,r*.086]);
 arc(1.06,0,tau,2,color+'aa');
 ctx.setLineDash([]);
 for(let i=0;i<3;i++){
  const a=time*.43+tau*i/3;
  arc(.97,a,a+1.74,Math.max(1.5,r*.046),color);
  arc(.87,-a,-a+.9,1.5,'#f1fcff');
  arc(1.13,a+.32,a+.69,2.5,color);
 }
 for(let i=0;i<24;i++){
  const a=i*2.4+time*(.13+i%4*.07),d=r*(.73+(i%7)*.095);
  const s=1+i%3*.74;
  ctx.fillStyle=i%3?color:'#fff';
  ctx.fillRect(d*Math.cos(a)-s/2,d*Math.sin(a)-s/2,s,s);
 }
 if(active){
  ctx.fillStyle=color;
  for(let i=0;i<4;i++){
   ctx.rotate(tau/4);
   ctx.beginPath();ctx.moveTo(r*1.16,0);ctx.lineTo(r*1.31,-r*.064);ctx.lineTo(r*1.31,r*.064);ctx.fill();
  }
 }
 drawIcon(ctx,icon,0,0,r*1.07);
 ctx.restore();
}

// Text floats outside the approach path. The same labels remain legible
// over a bright planet.
export function caption(ctx,str,x,y,size,ink,max,font='Signal'){
 ctx.font=Math.round(size)+'px '+font;
 ctx.lineJoin='round';ctx.lineWidth=Math.max(3,size*.23);
 ctx.strokeStyle='#020915e6';ctx.strokeText(str,x,y,max);
 ctx.fillStyle=ink;ctx.fillText(str,x,y,max);
}

// A dim point gathers into a full ring. Text follows once the opening
// is large enough to read as a destination. Flight shares this timer.
const smooth=t=>{const x=Math.max(0,Math.min(1,t));return x*x*(3-2*x);};
export function portalBloom(ctx,gate,reduced){
 const t=Math.max(0,gate.opening??1);
 ctx.globalAlpha*=smooth(t*1.8);
 if(!reduced&&t<1){
  const {x,y,color,r}=gate;
  const size=.055+.945*(1-(1-t)**3);
  const light=r*1.9*Math.sin(Math.PI*t);
  ctx.save();ctx.translate(x,y);
  const flash=ctx.createLinearGradient(-r*2,0,r*2,0);
  flash.addColorStop(0,color+'00');flash.addColorStop(.5,'#ffffff');flash.addColorStop(1,color+'00');
  ctx.fillStyle=flash;ctx.fillRect(-light,-1,2*light,2);ctx.restore();
  ctx.translate(x,y);ctx.scale(size,size);ctx.translate(-x,-y);
 }
 return reduced?t:smooth((t-.36)/.6);
}

export function drawRoutePortals(ctx,w,h,gates,active,player,info,time,drawIcon){
 const {fork,course,warp}=info;
 const scale=Math.min(1.16,Math.max(.8,Math.min(w/1080,h/660)));
 const center=w/2,white='#f1fcff';
 ctx.save();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowBlur=0;
 if(course&&!warp){
  const point=course.gate||course;
  ctx.save();
  ctx.strokeStyle=(point.color||white)+'99';
  ctx.lineWidth=2;ctx.setLineDash([3,9]);ctx.lineDashOffset=-time*38;
  ctx.beginPath();ctx.moveTo(player.x,player.y);ctx.lineTo(point.x,point.y);ctx.stroke();
  if(!course.gate){
   ctx.setLineDash([]);ctx.beginPath();ctx.arc(point.x,point.y,7,0,tau);ctx.stroke();
  }
  ctx.restore();
 }
 for(const [i,g] of gates.entries()){
  const focus=g===active;
  const {x,y,r,color,side}=g;
  ctx.save();
  if(!focus)ctx.globalAlpha=1-warp;
  ctx.save();
  const labelOpacity=portalBloom(ctx,g,info.reduced);
  // Small inward streams and a dark center give each vortex depth.
  const glow=ctx.createRadialGradient(x,y,0,x,y,r*2.1);
  glow.addColorStop(0,color+'65');glow.addColorStop(.6,color+'22');glow.addColorStop(1,color+'00');
  ctx.fillStyle=glow;ctx.fillRect(x-r*2.1,y-r*2.1,r*4.2,r*4.2);
  for(let j=0;j<22;j++){
   const t=(time*.52+j*.137)%1;
   const angle=j*2.4+time*.31+t*t;
   const d=r*(1.95-t*.97),len=1+t*r*.08;
   ctx.save();ctx.translate(x,y);ctx.rotate(angle);
   ctx.globalAlpha*=Math.sin(t*Math.PI)*.85;
   ctx.strokeStyle=color;ctx.lineWidth=1.35;
   ctx.beginPath();ctx.moveTo(d,0);ctx.lineTo(d+len,-len*.68);ctx.stroke();
   ctx.restore();
  }
  orbit(ctx,x,y,r*(1+(focus ? .06+warp*.44 : 0)),color,time+i*1.7,focus,g.icon,drawIcon);
  ctx.restore();
  const max=Math.min(w*(gates.length===2 ? .36 : .292),378);
  // The touch pad occupies the lower-left approach on short screens.
  const above=side<0||info.touch;
  const line=y+(above?-1:1)*(r*1.43+12*scale);
  const detail=g.service?'Then '+g.destination:g.bonus?
   (g.risk?'SURGE':'DIRECT')+'  +'+(g.bonus+g.contract)+' Void Shards':g.desc;
  ctx.globalAlpha*=(1-warp)*labelOpacity;
  caption(ctx,g.label,x,above?line-23*scale:line,19*scale,focus?white:color,max,'Relay');
  caption(ctx,detail,x,above?line:line+23*scale,18*scale,focus?color:white,max);
  ctx.restore();
 }
 if(fork&&!warp){
  ctx.globalAlpha=smooth(gates[0].opening);
  let y=fork.side<0?h-48*scale:35*scale;
  if(Math.abs(player.y-y-12*scale)<52*scale)y+=fork.side*96*scale;
  const gutter=info.touch&&fork.side<0?Math.min(w*.32,h*.31):0;
  const limit=Math.min(w*.78,w*.94-gutter,760);
  const stage='ROOM '+String(fork.step).padStart(2,'0');
  const heading=stage+'   /   '+(fork.boss?'BOSS':info.threat+' THREAT')+'    ·    '+info.shards+' VOID SHARDS';
  const hint=info.touch?'Use the joystick or tap a portal':'Fly into a portal  ·  WASD or click to steer';
  const line=active?active.benefit+'   ·   '+active.desc:hint;
  const fade=ctx.createLinearGradient(0,y-45*scale,0,y+63*scale);
  fade.addColorStop(0,'#01071b00');fade.addColorStop(.5,'#01071bbc');fade.addColorStop(1,'#01071b00');
  ctx.fillStyle=fade;ctx.fillRect(0,y-45*scale,w,108*scale);
  caption(ctx,heading,center+gutter/2,y,17*scale,active?.color||'#a6def7',limit);
  caption(ctx,line,center+gutter/2,y+24*scale,20*scale,white,limit);
 }
 ctx.restore();
}
