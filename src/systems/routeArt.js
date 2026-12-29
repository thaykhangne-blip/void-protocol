// Drawing and pointer input share the same boxes, including after a rotation.
export function layoutRoutes(gates,width,height){
 const stacked=width<750||height>width*1.06;
 const h=Math.min(height,stacked?1120:880);
 const span=Math.min(width*.94,stacked?740:Math.min(1330,h*2.1));
 const stride=stacked?h*.66/gates.length:span/3;
 for(const [i,g] of gates.entries()){
  const shift=(i-(gates.length-1)/2)*stride;
  g.x=width/2+(stacked?0:shift);
  g.y=height/2+h*.058+(stacked?shift:0);
  g.w=stacked?span*.96:stride*.925;
  g.h=stacked?Math.min(stride*.9,218):h*.55;
  g.r=stacked?Math.min(g.h*.305,g.w*.109):Math.min(g.w*.21,g.h*.174);
 }
 return {h,span,stacked};
}
export function routeHit(g,x,y){
 return Math.abs(x-g.x)<=g.w/2&&Math.abs(y-g.y)<=g.h/2;
}

const tau=Math.PI*2;
function orbit(ctx,x,y,r,color,time,active,icon,drawIcon){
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

function panel(ctx,g,active){
 const w=g.w/2,h=g.h/2,k=Math.min(16,h*.23);
 ctx.beginPath();ctx.moveTo(-w+k,-h);ctx.lineTo(w,-h);ctx.lineTo(w,h-k);
 ctx.lineTo(w-k,h);ctx.lineTo(-w,h);ctx.lineTo(-w,-h+k);ctx.closePath();
 const fill=ctx.createLinearGradient(0,-h,0,h);
 fill.addColorStop(0,'#0b192cd9');fill.addColorStop(1,'#050b1cf5');
 ctx.fillStyle=fill;ctx.fill();
 ctx.lineWidth=active?2:1;
 ctx.strokeStyle=g.color+(active?'dc':'60');ctx.stroke();
 if(active){
  ctx.fillStyle=g.color+'0b';ctx.fill();
  ctx.fillStyle=g.color;
  ctx.fillRect(-w*.29,h-2,w*.58,4);
 }
}

export function drawRouteMap(ctx,width,height,gates,selected,info,time,drawIcon){
 const {h,span,stacked}=layoutRoutes(gates,width,height);
 const cx=width/2,cy=height/2;
 const size=Math.min(1.2,Math.max(.75,h/770),span/675);
 const warp=Math.min(1,info.progress||0);
 const ink='#eaf7ff';
 ctx.save();
 ctx.fillStyle='#030919a8';ctx.fillRect(0,0,width,height);
 ctx.textAlign='center';ctx.textBaseline='middle';
 function text(content,x,y,px,color,max,font='Signal'){
  ctx.font=Math.round(px)+'px '+font;
  ctx.fillStyle=color;ctx.fillText(content,x,y,max);
 }
 const stage=(info.endless?'SURVIVAL    /    WAVE ':'CAMPAIGN    /    ROOM ')+String(info.step).padStart(2,'0');
 text(stage+'    •    '+(info.boss?'BOSS':info.threat+' THREAT'),cx,cy-h*.42,21*size,'#8ed8fc',span*.74);
 text(info.boss?'BOSS APPROACH':'CHOOSE YOUR ROUTE',cx,cy-h*.349,34*size,ink,span*.87,'Relay');
 text('HULL  '+info.hp+' / '+info.maxHp+'      ·      '+info.shards+' SHARDS',cx,cy-h*(stacked?.303:.29),20*size,'#cfddf1',span*.87);
 if(!stacked){
  const from=cy-h*.24;
  for(const g of gates){
   const to=g.y-g.h/2;
   ctx.beginPath();ctx.moveTo(cx,from);
   ctx.bezierCurveTo(cx,from+h*.015,g.x,to-h*.026,g.x,to);
   ctx.strokeStyle=g.color+(g===selected?'ff':'8a');ctx.lineWidth=1.6;ctx.stroke();
   ctx.fillStyle=g.color;ctx.fillRect(g.x-3,to-3,6,6);
  }
  ctx.save();ctx.translate(cx,from);ctx.rotate(Math.PI/4);
  ctx.fillStyle=ink;ctx.fillRect(-4,-4,8,8);ctx.restore();
 }
 for(const [i,g] of gates.entries()){
  const active=g===selected;
  ctx.save();ctx.translate(g.x,g.y);
  if(warp&&!active)ctx.globalAlpha=1-warp;
  panel(ctx,g,active);
  const ox=stacked?-g.w*.323:0,oy=stacked?0:-g.h*.174;
  orbit(ctx,ox,oy,g.r*(1+(active?warp*.52:0)),g.color,time+i*1.7,active,g.icon,drawIcon);
  const x=stacked?g.w*.163:0,max=g.w*(stacked?.6:.906);
  const scale=stacked?Math.min(1.18,Math.max(.7,g.h/174)):Math.min(1.14,Math.max(.73,g.w/350),g.h/305);
  const tag=g.service?'STOP':g.risk?'SURGE':'DIRECT';
  const pay=g.bonus+g.contract;
  const note=g.service?g.benefit+(g.contract?'  ·  +'+g.contract+' shards':''):g.benefit+'   ·   +'+pay+' shards';
  const lines=[
   ['0'+(i+1)+'   /   '+tag,18,g.color],
   [g.label,21,ink,'Relay'],
   [note,19,g.color],
   [g.service?'NEXT   /   '+g.destination:'OBJECTIVE',17,'#a1bed7'],
   [g.desc,21,ink]
  ];
  const offsets=stacked?[-.369,-.195,.003,.203,.37]:[-.431,.143,.24,.356,.435];
  for(const [j,[line,px,color,font]] of lines.entries()){
   text(line,x,g.h*offsets[j],px*scale,color,max,font);
  }
  ctx.restore();
 }
 const keys=stacked?'W / S':'A / D';
 const hint=info.touch?'TAP A PORTAL TO ENTER':keys+'   SELECT      ·      E   ENTER      ·      1–'+gates.length+'   QUICK JUMP';
 text(hint,cx,cy+h*.435,19*size,'#bed6ed',span*.95);
 if(warp){
  ctx.fillStyle='#030817';ctx.globalAlpha=warp**3;
  ctx.fillRect(0,0,width,height);
 }
 ctx.restore();
}
