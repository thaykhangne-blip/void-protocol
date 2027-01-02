// Arcs retain the randomly generated bends from the hit. Animate the current
// between them without re-rolling a path or changing the simulation's RNG.
const turn=Math.PI*2;
const clamp=x=>Math.max(0,Math.min(1,x));
const gold='#ffd643',white='#fffce2';
const stormBlue='#86dcff',stormWhite='#edfbff';

function stroke(g,color,width){
 g.strokeStyle=color;
 g.lineWidth=width;
 g.stroke();
}

function spark(g,x,y,r,color=gold){
 g.fillStyle=color;
 g.fillRect(x-r,y-1,2*r,2);
 g.fillRect(x-1,y-r,2,2*r);
 g.fillStyle=color===stormBlue?stormWhite:white;
 g.fillRect(x-1.5,y-1.5,3,3);
}

// Broken circuits leave the enemy silhouette and its HP bar readable.
export function drawShockCage(g,e,v){
 const t=v.reduced?0:v.time;
 const r=e.r+7+1.3*Math.sin(t*6);
 g.save();
 g.translate(e.x,e.y);
 g.shadowBlur=0;
 g.globalAlpha*=clamp(e.stunned*5);
 for(let i=0;i<3;i++){
  const a=t*1.9+i*turn/3;
  g.beginPath();
  g.arc(0,0,r,a-1.36,a);
  stroke(g,'#ffb82348',4);
  stroke(g,gold,1.25);
  const x=r*Math.cos(a),y=r*Math.sin(a);
  spark(g,x,y,2.6);
  if(v.reduced)continue;
  const bend=r+3*Math.sin(t*14+i);
  g.beginPath();g.moveTo(x,y);
  g.lineTo(bend*Math.cos(a+.25),bend*Math.sin(a+.25));
  g.lineTo((r-2)*Math.cos(a+.42),(r-2)*Math.sin(a+.42));
  g.lineTo(r*Math.cos(a+.73),r*Math.sin(a+.73));
  stroke(g,white,1);
 }
 g.restore();
}

// Small branching channels peel away from the main conductor and retract.
function fork(g,x,y,dx,dy,side,u,large,storm){
 const size=Math.min(large?1.4:.8,76/(Math.hypot(dx,dy)||1))*Math.sin(Math.PI*u);
 const ax=(dx*.35-dy*side*.44)*size,ay=(dy*.35+dx*side*.44)*size;
 g.beginPath();
 g.moveTo(x,y);
 g.lineTo(x+ax*.62,y+ay*.62);
 g.lineTo(x+ax*.52+dx*.19*size,y+ay*.52+dy*.19*size);
 g.lineTo(x+ax*1.3+dx*.31*size,y+ay*1.3+dy*.31*size);
 stroke(g,storm?'#338eff73':'#ffb62755',storm?4:3);
 stroke(g,storm?'#b6ecff':gold,storm?1.25:1);
}

// Both basic attacks use the same path, sprites and clock. Only the palette changes.
function drawBasicBolt(g,arc,v){
 const blue=arc.kind==='charged',id=blue?'flashBlue':'flash';
 const fade=clamp(arc.life/arc.maxLife);
 if(!fade||arc.pts.length<2)return;
 for(let i=1;i<arc.pts.length;i++){
  const a=arc.pts[i-1],b=arc.pts[i];
  if(v.beam(g,id,a.x,a.y,b.x,b.y,fade))continue;
  g.save();
  g.strokeStyle=blue?stormBlue:'#ffe875';
  g.globalAlpha=fade;
  g.lineWidth=2;
  g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
  g.restore();
 }
 const first=arc.pts[0],end=arc.pts.at(-1);
 v.streak(g,id,first.x,first.y,end.x,end.y,fade);
}

// Follow the same segments as the basic attack's animated wake. The complete
// thin channel marks instant contact, followed by a traveling return stroke.
export function drawFlashArc(g,arc,v){
 if(!arc.kind||arc.kind==='charged')return drawBasicBolt(g,arc,v);
 const pts=arc.pts,n=pts.length-1;
 const sky=arc.kind==='thunder',storm=sky||arc.kind==='thunderChain';
 const chain=arc.kind==='chain'||arc.kind==='thunderChain';
 const color=storm?stormBlue:gold,core=storm?stormWhite:white;
 const id=storm?'flashBlue':'flash',width=storm?1.25:1;
 const u=clamp(1-arc.life/arc.maxLife);
 if(u>=1||n<1)return;
 const start=pts[0],end=pts[n],dx=end.x-start.x,dy=end.y-start.y;
 const len=Math.hypot(dx,dy)||1;
 const wave=v.reduced?0:Math.min(sky?10:5,len*.04)*Math.sin(u*Math.PI);
 const front=(u-(chain ? .12 : 0))*n/.48;
 const fade=(1-u)*(1-u);
 g.save();
 g.shadowBlur=0;g.lineJoin='round';g.lineCap='round';
 const opacity=g.globalAlpha;
 let x=start.x,y=start.y;
 for(let i=1;i<=n;i++){
  const offset=i===n?0:wave*Math.sin(i*4.2-u*12);
  const tx=pts[i].x-dy/len*offset,ty=pts[i].y+dx/len*offset;
  const pulse=v.reduced?0:clamp(1-Math.abs(front-i+.5)*.53);
  g.globalAlpha=opacity*clamp((1-u)*1.6);
  g.beginPath();g.moveTo(x,y);g.lineTo(tx,ty);
  if(!v.reduced){
   stroke(g,storm?'#378cff5c':'#ffac193d',((sky?9:5)+pulse*6)*width);
   stroke(g,color,((sky?3:storm?1.8:1)+pulse*1.7)*width);
  }
  stroke(g,v.reduced?color:core,(v.reduced?1.4:1+pulse)*width);
  if(!v.reduced){
   g.globalAlpha=opacity*clamp(fade+.55*pulse);
   v.beam(g,id,x,y,tx,ty,1-u,sky);
   if(i<n&&(sky||i%2===0)){
    g.globalAlpha=opacity*(1-u);
    fork(g,tx,ty,tx-x,ty-y,i%3===1?1:-1,u,sky,storm);
   }
   if(front>=i-1&&front<i){
    const k=front-i+1,px=x+(tx-x)*k,py=y+(ty-y)*k;
    g.globalAlpha=opacity*Math.sin(Math.PI*front/n);
    v.glow(g,id,px,py,sky?80:47,sky?80:47,.85);
    spark(g,px,py,sky?12:6,color);
   }
  }
  x=tx;y=ty;
 }
 if(!v.reduced){
  const radius=(sky?55:chain?21:34)*(1-(1-u)**3);
  g.globalAlpha=opacity*(1-u);
  v.glow(g,id,x,y,radius*3,radius*2,.88);
  g.beginPath();g.ellipse(x,y,radius,radius*(sky?.45:1),0,0,turn);
  stroke(g,color,1.6);
  if(sky){
   g.beginPath();g.ellipse(x,y,radius*.75,radius*.34,0,0,turn);
   stroke(g,core,1);
   for(let i=0;i<10;i++){
    const a=i*turn/10,dist=radius*(i%2?1:.69);
    spark(g,x+Math.cos(a)*dist,y+Math.sin(a)*dist*.55-u*(1-u)*90,2,color);
   }
  }
 }
 g.restore();
}
