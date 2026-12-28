// Local-space geometry. Only the simulation supplies hits, stacks and shield HP.
const tau=Math.PI*2;
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>1-(1-clamp(x))**3;
const ivory='#fff4df',rose='#ffafbd',red='#ff2357';

function glint(g,v,x,y,size){
 v.glow(g,'vengeance',x,y,size*12,size*8,.76);
 const n=Math.max(1,Math.round(size));
 x=Math.round(x);y=Math.round(y);
 g.fillStyle=rose;g.fillRect(x-n,y,n*2+1,1);
 g.fillStyle=ivory;g.fillRect(x,y-n-1,1,2*n+3);
 g.fillRect(x-1,y,3,1);
}

// Stroke a single path in translucent layers. This keeps long curves
// luminous without allocating a blur surface for every moving segment.
function thread(g,color,width=1){
 g.lineWidth=width+5;g.strokeStyle='#f6083519';g.stroke();
 g.lineWidth=width+2;g.strokeStyle='#ff265b48';g.stroke();
 g.lineWidth=width;g.strokeStyle=color;g.stroke();
}

function band(g,r,from,to,width,color){
 g.beginPath();g.arc(0,0,r,from,to);
 if(width<=1.3)thread(g,color,width);
 else{g.lineWidth=width;g.strokeStyle=color;g.stroke();}
}

// Small screen-aligned pixel silhouettes keep their details at combat scale.
// The wing tips rise first, then the inner joints follow.
function bat(g,x,y,t,scale){
 g.save();
 g.translate(Math.round(x),Math.round(y));
 g.scale(scale,scale);
 const lift=Math.round(2*Math.sin(t)),joint=Math.round(Math.sin(t-.8));
 for(let side=-1;side<=1;side+=2){
  g.save();g.scale(side,1);
  g.fillStyle='#340e30';
  g.fillRect(0,-1,2,4);g.fillRect(1,-3,1,2);
  for(let i=2;i<=7;i++){
   const top=i<5?1-i+joint:-3+lift;
   const h=i===7?2:i%2?4:5;
   g.fillRect(i,top,1,h);g.fillStyle=i===7?ivory:rose;
   g.fillRect(i,top,1,1);g.fillStyle='#340e30';
  }
  g.fillStyle=red;g.fillRect(0,-1,1,2);
  g.restore();
 }
 g.restore();
}

function bead(g,x,y,r,angle){
 g.save();
 g.translate(Math.round(x),Math.round(y));
 g.rotate(angle);
 const px=r/3;
 g.scale(px,px);
 g.fillStyle='#641038';
 g.fillRect(-3,-2,6,5);g.fillRect(-2,-4,4,7);
 g.fillStyle=red;
 g.fillRect(-1,-5,2,8);g.fillRect(-2,-3,4,5);g.fillRect(-3,-1,6,2);
 g.fillStyle=ivory;g.fillRect(-1,-2,1,3);
 g.restore();
}

// Both tips curve back from the contact point. The pale bevel stays visible
// against red enemies and the hollow inside stays clear through a volley.
function crescent(g,r,depth,color){
 g.beginPath();
 g.moveTo(-r*.82,-r);
 g.bezierCurveTo(r*.45,-r*.6,r*.45,r*.6,-r*.82,r);
 g.quadraticCurveTo(r*(1.08-depth),0,-r*.82,-r);
 g.fillStyle=color;g.fill();
}

export function drawCrimsonBlade(g,b,p,v,signature=false){
 const bonus=b.vengeanceBonusProjectile,empowered=p?.bloodlettingTimer>0;
 const r=bonus?10:b.fromSideCannon?11:Math.max(14,b.r*1.4);
 const t=v.reduced?0:v.time;
 g.save();
 g.translate(b.x,b.y);
 g.rotate(Math.atan2(b.vy,b.vx));
 g.shadowBlur=0;
 v.glow(g,'vengeance',-r*.4,0,r*3.5,r*2.9,empowered?.62:.36);
 if(!v.reduced){
  // Two tapered streams leave the cutting tips. Their phase follows the blade.
  for(let side=-1;side<=1;side+=2){
   const y=side*r,wave=Math.sin(t*16+side*1.4);
   const length=(bonus?2.1:2.6)+wave*.34;
   g.beginPath();g.moveTo(0,y*.38);
   g.quadraticCurveTo(-r*.55,y*1.08,-r*length,y*(.8+.16*wave));
   g.quadraticCurveTo(-r*.83,y*.98,-r*.14,y*.34);
   g.fillStyle=empowered?'#ff6588b0':'#f3326466';g.fill();
   v.glow(g,'vengeance',-r*.65,y*.81,r*1.66,r*.64,empowered?.5:.31);
   g.fillStyle=rose;
   g.fillRect(-r*length*.74,y*(.84+.13*wave),2,1);
  }
 }
 if(empowered||bonus){
  g.save();g.translate(-r*.5,0);
  crescent(g,r*.82,.22,empowered?'#ffbf7f':'#ff7993');
  g.restore();
 }
 crescent(g,r,.47,'#b316477d');
 crescent(g,r,.32,red);
 crescent(g,r,.18,signature?'#ffc965':bonus?'#ffc2cd':rose);
 crescent(g,r,.1,ivory);
 if(bonus||empowered||signature){
  g.rotate(-Math.atan2(b.vy,b.vx));
  bat(g,-3,0,t*16,bonus?.62:.79);
 }
 g.restore();
}

export function drawCrimsonImpact(g,fx,v){
 const u=clamp(1-fx.life/fx.max);
 const r=fx.radius*(v.reduced?1:.5+.65*ease(u));
 g.save();
 g.translate(fx.x,fx.y);
 g.shadowBlur=0;
 g.globalAlpha*=(1-u)*(v.reduced?.5:.87);
 g.rotate((fx.angle||0)+(v.reduced?0:(u-.5)*1.3));
 if(!v.reduced)v.glow(g,'vengeance',0,0,r*3,r*1.5,.62);
 // A cut across the struck enemy.
 g.save();
 g.translate(-r*.27,0);
 crescent(g,r,.23,red);
 crescent(g,r,.13,ivory);
 g.restore();
 g.restore();
 if(!fx.cleaves||v.reduced)return;
 g.save();
 g.translate(fx.x,fx.y);
 g.shadowBlur=0;
 g.globalAlpha*=(1-u)**2;
 for(const {dx,dy} of fx.cleaves){
  const reach=Math.hypot(dx,dy);
  g.save();
  g.rotate(Math.atan2(dy,dx));
  g.beginPath();
  g.moveTo(0,0);
  g.quadraticCurveTo(reach*.5,-reach*.48,reach,0);
  g.quadraticCurveTo(reach*.5,-reach*.38,0,0);
  g.fillStyle=red;g.fill();
  g.beginPath();g.moveTo(0,0);
  g.quadraticCurveTo(reach*.5,-reach*.48,reach,0);
  thread(g,ivory,.86);
  g.restore();
 }
 g.restore();
}

export function drawBleed(g,e,v){
 if(!(e.bleedDuration>0&&e.bleedStacks>0&&e.hp>0))return;
 const n=Math.min(3,e.bleedStacks);
 const pulse=v.reduced?0:clamp((e.bleedTick||0)*2)**4;
 g.save();
 g.shadowBlur=0;
 g.globalAlpha*=clamp(e.bleedDuration*5);
 for(let i=0;i<n;i++)bead(g,e.x+(i-(n-1)/2)*7,e.y+e.r+7,3.1+.7*pulse,0);
 g.restore();
}

// Keep a gap above and below the core for its health bar and dash diamonds.
// The two halves fill from the bottom up in proportion to remaining shield HP.
export function drawBloodGuard(g,p,v,radius){
 const t=v.reduced?0:v.time;
 const heat=1-clamp(p.hp/p.maxHp);
 const shield=clamp(((p.vengeanceShieldHp||0)+(p.vengeanceHealingShield||0))/(1.5*p.maxHp));
 const surge=clamp((p.bloodlettingTimer||0)/12);
 const rampage=clamp((p.vengeanceUltTimer||0)/14);
 const beat=v.reduced||!rampage?0:clamp(p.vengeanceShieldRegenTimer||0)**5;
 const r=radius+5;
 g.save();
 g.shadowBlur=0;
 v.glow(g,'vengeance',0,0,r*3,r*3,.21+.27*heat+.15*beat);
 if(rampage||surge||shield){
  const d=(r+5*beat)*2.5;
  v.glow(g,'bloodHalo',0,0,d,d,.27+.39*beat+.15*surge);
 }
 for(let side=-1;side<=1;side+=2){
  g.save();
  g.scale(side,1);
  if(shield){
   g.save();
   g.globalAlpha*=.64+shield*.24;
   band(g,r,-1.15,1.15,2,'#650f367a');
   band(g,r,-1.15,1.15,.67,'#ff657b9e');
   band(g,r,1.15-2.3*shield,1.15,1.7,red);
   band(g,r+1,1.15-2.3*shield,1.15,.72,ivory);
   g.restore();
  }
  if(surge){
   g.save();
   g.rotate(.18*Math.sin(t*5));
   g.translate(r-2,0);
   v.glow(g,'vengeance',0,0,21,54,.38+.27*surge);
   glint(g,v,-2,-7*surge,1.4);
   crescent(g,8+8*surge,.22,red);
   crescent(g,8+8*surge,.11,ivory);
   g.restore();
  }
  if(rampage){
   const d=r+5+beat*3;
   band(g,d,-1.06,1.06,1,'#ff879664');
   band(g,d,-1.06,-1.06+2.12*rampage,.84+beat*.38,rose);
   const a=-1.06+2.12*rampage;
   v.glow(g,'vengeance',d*Math.cos(a),d*Math.sin(a),21,21,.8);
   bead(g,d*Math.cos(a),d*Math.sin(a),2+beat,a);
   if(beat>.02){
    g.globalAlpha*=beat;
    band(g,r+5+(1-beat)*13,-1.08,1.08,1,ivory);
   }
  }
  g.restore();
 }
 g.restore();
}

// Moving beads peel off the cast and trace a spiral. The daggers fly
// outward on Surge and draw inward to feed the shield during Rampage.
function streams(g,v,u,outer,inner,count,inward){
 for(let i=0;i<count;i++){
  const f=clamp((u-(i%3)*.056)/.86);
  if(f<=0||f>=1)continue;
  const spin=inward?-1:1;
  const d=inward?inner+(outer-inner)*(1-f)**2:inner+(outer-inner)*ease(f);
  const a=i*tau/count+spin*f*1.65;
  const x=d*Math.cos(a),y=d*Math.sin(a);
  const tail=d-spin*Math.min(outer*.34,f*outer);
  const b=a-spin*Math.min(.64,f*1.6);
  g.save();
  g.globalAlpha*=Math.sin(f*Math.PI)**.65;
  g.beginPath();g.moveTo(tail*Math.cos(b),tail*Math.sin(b));
  g.quadraticCurveTo(d*Math.cos(b),d*Math.sin(b),x,y);
  thread(g,'#ff879e8c',.7);
  v.glow(g,'vengeance',x,y,29,27,.61);
  if(i%3===0)bat(g,x,y,f*19+i,inward?.94:.83);
  else bead(g,x,y,2.2,a-spin*Math.PI/2);
  g.restore();
 }
}

// The crown's two fine wings frame the lunar disc. Their inner arches
// fold into the shield, leaving the combat area visible through the centre.
function eclipse(g,v,r,alpha,phase){
 g.save();
 g.globalAlpha*=clamp(alpha);
 v.glow(g,'bloodHalo',0,0,r*2.5,r*2.5,.95);
 g.beginPath();g.arc(0,0,r,0,tau);g.fillStyle='#bb123615';g.fill();
 band(g,r,0,tau,.95,'#ffb7b5');
 // A second, offset curve defines the illuminated crescent.
 g.beginPath();g.moveTo(0,-r);
 g.bezierCurveTo(-r*1.33,-r,-r*1.33,r,0,r);
 g.bezierCurveTo(-r*1.16,r*.95,-r*1.16,-r*.95,0,-r);
 g.fillStyle='#ff325b49';g.fill();
 g.beginPath();g.moveTo(0,r);
 g.bezierCurveTo(-r*1.16,r*.95,-r*1.16,-r*.95,0,-r);
 thread(g,'#ff92a2bc',.74);
 for(let i=0;i<40;i++){
  const a=tau*i/40-phase*.1;
  const d=r*(i%5?1.046:1.065);
  const x=d*Math.cos(a),y=d*Math.sin(a);
  if(i%5===0)glint(g,v,x,y,1.5+Math.sin(phase+i));
  else{g.fillStyle='#ffb4b9ab';g.fillRect(Math.round(x),Math.round(y),1,1);}
 }
 for(let side=-1;side<=1;side+=2){
  g.save();g.scale(side,1);
  const x=r*(.79+.035*Math.sin(phase)),y=-r*(.43+.08*Math.sin(phase));
  g.beginPath();g.moveTo(0,r*.84);
  g.bezierCurveTo(x*.68,r*.49,x*.45,r*.04,x,y);
  g.quadraticCurveTo(x*.58,y*.32,0,-r*.72);
  thread(g,'#ff9caabf',.87);
  g.beginPath();g.moveTo(x,y);
  g.quadraticCurveTo(x*.72,y*.64,x*.8,r*.07);
  g.quadraticCurveTo(x*.54,-r*.1,x*.48,r*.35);
  g.quadraticCurveTo(x*.25,r*.2,0,r*.84);
  thread(g,'#ff4e807f',.78);
  // Each fang ends at a moving ruby suspended from the bat-wing arch.
  const drop=r*(.12+.042*Math.cos(phase));
  // Use points on the moving quadratic arch as the fang's two roots.
  const root=(t)=>[x*(1-t)*(1+.16*t),y*(1-t)*(1-.36*t)-r*.72*t*t];
  g.beginPath();g.moveTo(...root(.6));
  g.quadraticCurveTo(x*.45,-r*.15,x*.34,drop);
  g.lineTo(...root(.67));g.fillStyle='#ff899442';g.fill();
  thread(g,'#ffdbca9e',.73);
  v.glow(g,'vengeance',x*.34,drop,24,30,.69);
  bead(g,x*.34,drop,2.2,0);
  band(g,r*.92,-1.4,-.66,.7,'#ff6d88ab');
  band(g,r*.92,.55,1.28,.86,'#ffd5c0ae');
  glint(g,v,x,y,3.6);
  g.restore();
 }
 glint(g,v,0,-r*.72,4);
 bat(g,0,-r*.72,phase*2,Math.max(.8,r*.012));
 v.glow(g,'vengeance',0,r*.84,43,51,.8);
 bead(g,0,r*.84,Math.max(2,r*.034),0);
 g.restore();
}

export function drawCrimsonCast(g,p,v,cinematic,e,q,scale,s,stamp){
 if(v.reduced){
  if(cinematic||q<1||e<1)stamp(g,s,!!cinematic,0,-48,42,0,.82);
  return;
 }
 if(cinematic){
  cast(g,p,v,s,stamp,scale,clamp(1-cinematic.timer/cinematic.duration),true,true);
  return;
 }
 if(q<1)cast(g,p,v,s,stamp,scale,q,true,false);
 if(e<1)cast(g,p,v,s,stamp,scale,e,false,false);
}

function cast(g,p,v,s,stamp,scale,u,large,charge){
 const strength=charge?ease(u*3):clamp((1-u)*2);
 const missing=1-clamp((p.hp??1)/(p.maxHp||1));
 const size=(large?104+missing*24:57)*scale;
 const r=charge?size*(1.28-.28*ease(u)):large?size*(1-.8*ease(u)):24+(size-24)*Math.sin(Math.PI*u);
 g.imageSmoothingEnabled=false;
 v.glow(g,'vengeance',0,0,r*3,r*3,strength*.35);
 if(large){
  // The charge and release share a silhouette which closes around the player.
  if(charge)streams(g,v,u,size*1.63,38,9,true);
  else streams(g,v,u,size,31,6,true);
  eclipse(g,v,r,strength,charge?u*tau:u*tau*1.5);
 }else{
  streams(g,v,u,r+12,12,6,false);
  // A travelling halo turns into a thin double crescent on either side.
  v.glow(g,'bloodHalo',0,0,r*2.5,r*2.5,.66*strength);
  g.save();g.globalAlpha*=strength;
  for(let i=0;i<2;i++){
   g.rotate(Math.PI);
   const theta=.48*Math.sin(u*Math.PI);
   band(g,r,theta-1.22,theta+.49,.92,'#ffe1d8');
   band(g,r*.89,-theta-.34,-theta+.79,.72,'#ff7199');
   glint(g,v,r*Math.cos(theta+.49),r*Math.sin(theta+.49),3);
  }
  g.restore();
 }
 const count=large?4:2;
 for(let i=0;i<count;i++){
  const a=tau*i/count+(charge?u*3.4:large?3.4+u*2.6:u*4.2);
  g.save();
  g.rotate(a);
  g.globalAlpha*=strength;
  band(g,r*1.13,-2/count,.18,.78,rose);
  g.translate(r*1.13,0);
  const length=r*(large?.24:.51);
  v.glow(g,'vengeance',0,0,length*1.32,length*3,.84);
  crescent(g,length,.16,red);
  crescent(g,length,.075,ivory);
  stamp(g,s,i%2,0,0,9+r*.085,Math.PI*.5,.48);
  // Keep a screen-aligned glint as the fine blades sweep past.
  g.rotate(-a);
  glint(g,v,0,0,3.5);
  g.fillStyle=rose;g.fillRect(-6,3,2,2);g.fillRect(4,-7,1,1);
  g.restore();
 }
}
