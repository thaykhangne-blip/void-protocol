// Arcs retain the randomly generated bends from the hit. Animate the current
// between them without re-rolling a path or changing the simulation's RNG.
const turn=Math.PI*2;
const clamp=x=>Math.max(0,Math.min(1,x));
const gold='#ffd643',white='#fffce2';

function stroke(g,color,width){
 g.strokeStyle=color;
 g.lineWidth=width;
 g.stroke();
}

function spark(g,x,y,r){
 g.fillStyle=gold;
 g.fillRect(x-r,y-1,2*r,2);
 g.fillRect(x-1,y-r,2,2*r);
 g.fillStyle=white;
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
function fork(g,x,y,dx,dy,side,u,large){
 const size=Math.min(large?1.4:.8,76/(Math.hypot(dx,dy)||1))*Math.sin(Math.PI*u);
 const ax=(dx*.35-dy*side*.44)*size,ay=(dy*.35+dx*side*.44)*size;
 g.beginPath();
 g.moveTo(x,y);
 g.lineTo(x+ax*.62,y+ay*.62);
 g.lineTo(x+ax*.52+dx*.19*size,y+ay*.52+dy*.19*size);
 g.lineTo(x+ax*1.3+dx*.31*size,y+ay*1.3+dy*.31*size);
 stroke(g,'#ffb62755',3);
 stroke(g,large?'#c2f6ff':gold,1);
}

// Charged bolts leave a gold channel and a thinner blue strand. A white
// spark runs along the recorded bends, then breaks into a cut-gem outline.
function drawChargedBolt(g,arc,v){
 const {pts,life,maxLife,delay=0}=arc,n=pts.length-1;
 if(life<=0||n<1)return;
 const primary=delay===0,age=maxLife-life;
 const u=v.reduced?0:clamp((age-delay)/(maxLife-delay));
 const fade=clamp(life*6),front=clamp(u*(primary?2.7:3.5))*n;
 const a=pts[0],b=pts[n],dx=b.x-a.x,dy=b.y-a.y;
 const span=Math.hypot(dx,dy)||1;
 g.save();
 g.lineJoin='round';g.lineCap='round';g.shadowBlur=0;
 g.globalAlpha*=fade;
 g.beginPath();g.moveTo(a.x,a.y);
 for(let i=1;i<=n;i++)g.lineTo(pts[i].x,pts[i].y);
 // Contact reads immediately, even while the pulse is on a previous link.
 if(v.reduced||age<delay){
  stroke(g,gold,v.reduced?3:1.5);
  if(v.reduced)stroke(g,'#e0ffff',1.5);
  g.restore();
  return;
 }
 stroke(g,'#ffa22752',primary?10:6);
 stroke(g,gold,primary?4.5:3);
 stroke(g,white,primary?2.5:1.5);
 g.beginPath();g.moveTo(a.x,a.y);
 for(let i=1;i<n;i++){
  const bend=Math.min(span*.09,primary?13:7)*Math.sin(i*2.4-u*10)*Math.sin(i*Math.PI/n);
  g.lineTo(pts[i].x-dy/span*bend,pts[i].y+dx/span*bend);
 }
 g.lineTo(b.x,b.y);
 stroke(g,'#60baff5e',3.5);
 stroke(g,'#bcfaff',1);
 if(front<n){
  const i=Math.floor(front),k=front-i,p=pts[i],q=pts[i+1];
  const x=p.x+(q.x-p.x)*k,y=p.y+(q.y-p.y)*k;
  v.glow(g,'flash',x,y,64,64,.88);
  spark(g,x,y,primary?10:6);
 }else{
  const r=(primary?34:15)*(1-(1-u)**3);
  g.globalAlpha*=1-u;
  v.glow(g,'flash',b.x,b.y,r*3,r*3,.75);
  g.beginPath();
  g.moveTo(b.x,b.y-r);g.lineTo(b.x+r*.76,b.y);
  g.lineTo(b.x,b.y+r);g.lineTo(b.x-r*.76,b.y);g.closePath();
  stroke(g,gold,primary?2:1);
  if(primary){
   spark(g,b.x,b.y-r,4);spark(g,b.x,b.y+r,4);
   spark(g,b.x-r*.76,b.y,3);spark(g,b.x+r*.76,b.y,3);
  }
 }
 g.restore();
}

// Follow the same segments as the basic attack's animated wake. The complete
// thin channel marks instant contact, followed by a traveling return stroke.
export function drawFlashArc(g,arc,v){
 if(arc.kind==='charged')return drawChargedBolt(g,arc,v);
 const pts=arc.pts,n=pts.length-1;
 const sky=arc.kind==='thunder',chain=arc.kind==='chain';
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
   stroke(g,sky?'#73bcff42':'#ffac193d',(sky?9:5)+pulse*6);
   stroke(g,gold,(sky?3:1)+pulse*1.7);
  }
  stroke(g,v.reduced?gold:white,v.reduced?1.4:1+pulse);
  if(!v.reduced){
   g.globalAlpha=opacity*clamp(fade+.55*pulse);
   v.beam(g,'flash',x,y,tx,ty,1-u,sky);
   if(i<n&&(sky||i%2===0)){
    g.globalAlpha=opacity*(1-u);
    fork(g,tx,ty,tx-x,ty-y,i%3===1?1:-1,u,sky);
   }
   if(front>=i-1&&front<i){
    const k=front-i+1,px=x+(tx-x)*k,py=y+(ty-y)*k;
    g.globalAlpha=opacity*Math.sin(Math.PI*front/n);
    v.glow(g,'flash',px,py,sky?70:47,sky?70:47,.85);
    spark(g,px,py,sky?10:6);
   }
  }
  x=tx;y=ty;
 }
 if(!v.reduced){
  const radius=(sky?55:chain?21:34)*(1-(1-u)**3);
  g.globalAlpha=opacity*(1-u);
  v.glow(g,'flash',x,y,radius*3,radius*2,.88);
  g.beginPath();g.ellipse(x,y,radius,radius*(sky?.45:1),0,0,turn);
  stroke(g,gold,1.6);
  if(sky){
   g.beginPath();g.ellipse(x,y,radius*.75,radius*.34,0,0,turn);
   stroke(g,white,1);
   for(let i=0;i<10;i++){
    const a=i*turn/10,dist=radius*(i%2?1:.69);
    spark(g,x+Math.cos(a)*dist,y+Math.sin(a)*dist*.55-u*(1-u)*90,2);
   }
  }
 }
 g.restore();
}
