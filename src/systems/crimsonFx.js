// Local-space geometry. Only the simulation supplies hits, stacks and shield HP.
const tau=Math.PI*2;
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>1-(1-clamp(x))**3;
const ivory='#fff4db',rose='#ff94a6',red='#ff1745';

function band(g,r,from,to,width,color){
 g.beginPath();g.arc(0,0,r,from,to);
 g.lineWidth=width;g.strokeStyle=color;g.stroke();
}

function bead(g,x,y,r,angle){
 g.save();
 g.translate(x,y);
 g.rotate(angle);
 g.beginPath();
 g.moveTo(0,-r*1.9);
 g.quadraticCurveTo(r*1.5,0,r*.6,r*.77);
 g.quadraticCurveTo(0,r*1.35,-r*.6,r*.77);
 g.quadraticCurveTo(-r*1.5,0,0,-r*1.9);
 g.strokeStyle='#520823';g.lineWidth=1.6;g.stroke();
 g.fillStyle=red;g.fill();
 g.fillStyle=ivory;g.fillRect(-r*.42,-r*.64,r*.4,r*.95);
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
 v.glow(g,'vengeance',-r*.4,0,r*3,r*2.6,empowered?.86:.52);
 if(!v.reduced){
  // Two tapered streams leave the cutting tips. Their phase follows the blade.
  for(let side=-1;side<=1;side+=2){
   const y=side*r,wave=Math.sin(t*16+side*1.4);
   const length=(bonus?2.1:2.6)+wave*.34;
   g.beginPath();g.moveTo(0,y*.38);
   g.quadraticCurveTo(-r*.55,y*1.08,-r*length,y*(.8+.16*wave));
   g.quadraticCurveTo(-r*.83,y*.7,-r*.32,y*.15);
   g.fillStyle=empowered?'#ff3e6288':'#ec053b74';g.fill();
   g.fillStyle=rose;
   g.fillRect(-r*length*.74,y*(.84+.13*wave),2.6,1.2);
  }
 }
 if(empowered||bonus){
  g.save();g.translate(-r*.5,0);
  crescent(g,r*.82,.3,empowered?'#ffbf7f':'#ff7993');
  g.restore();
 }
 crescent(g,r,.85,'#85062b');
 crescent(g,r,.64,red);
 crescent(g,r,.32,signature?'#ffc965':bonus?'#ffc2cd':rose);
 crescent(g,r,.13,ivory);
 if(empowered||signature)bead(g,-r*.42,0,r*.18,-Math.PI/2);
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
 crescent(g,r,.59,red);
 crescent(g,r,.21,ivory);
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
  g.quadraticCurveTo(reach*.5,-reach*.25,0,0);
  g.fillStyle=red;g.fill();
  g.beginPath();g.moveTo(0,0);
  g.quadraticCurveTo(reach*.5,-reach*.48,reach,0);
  g.strokeStyle=ivory;g.lineWidth=1.3;g.stroke();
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
 v.glow(g,'vengeance',0,0,r*3,r*3,.19+.52*heat+.22*beat);
 for(let side=-1;side<=1;side+=2){
  g.save();
  g.scale(side,1);
  if(shield){
   g.save();
   g.globalAlpha*=.64+shield*.24;
   band(g,r,-1.15,1.15,4,'#5b0a29');
   band(g,r,-1.15,1.15,1.1,'#ff657b');
   band(g,r,1.15-2.3*shield,1.15,3.4,red);
   band(g,r+1,1.15-2.3*shield,1.15,1.6,ivory);
   g.restore();
  }
  if(surge){
   g.save();
   g.rotate(.18*Math.sin(t*5));
   g.translate(r-2,0);
   crescent(g,8+8*surge,.52,red);
   crescent(g,8+8*surge,.23,'#ffda88');
   g.restore();
  }
  if(rampage){
   const d=r+5+beat*3;
   band(g,d,-1.06,1.06,1,'#ff879664');
   band(g,d,-1.06,-1.06+2.12*rampage,1.5+beat,rose);
   const a=-1.06+2.12*rampage;
   bead(g,d*Math.cos(a),d*Math.sin(a),2.8+beat,a);
   if(beat>.02){
    g.globalAlpha*=beat;
    band(g,r+5+(1-beat)*13,-1.08,1.08,2,ivory);
   }
  }
  g.restore();
 }
 g.restore();
}

// Each stream traces its own curved route. Surge spends health outwards,
// while Rampage pulls motes from the arena into a protective shell.
function streams(g,u,outer,inner,count,inward){
 for(let i=0;i<count;i++){
  const f=clamp((u-(i%3)*.065)/.84);
  if(f<=0||f>=1)continue;
  const start=i*tau/count;
  const end=inward?inner:outer;
  const d=end+((inward?outer:inner)-end)*(1-f)**2;
  const a=start+(inward?-1:1)*f*1.85;
  const x=d*Math.cos(a),y=d*Math.sin(a);
  const tail=d+(inward?1:-1)*Math.min(outer*.55,f*outer);
  const b=a+(inward?1:-1)*Math.min(.85,f*2.4);
  g.save();
  g.globalAlpha*=Math.sin(f*Math.PI)**.6;
  g.beginPath();g.moveTo(tail*Math.cos(b),tail*Math.sin(b));
  g.quadraticCurveTo(d*Math.cos(b),d*Math.sin(b),x,y);
  g.quadraticCurveTo((d-9)*Math.cos(b),(d-9)*Math.sin(b),tail*Math.cos(b),tail*Math.sin(b));
  g.fillStyle='#fa073eae';g.fill();
  bead(g,x,y,3+(i%3),a+(inward?Math.PI/2:-Math.PI/2));
  g.restore();
 }
}

// Contour of the Q shield, with a raised central point and flared shoulders.
// All distances are in arena pixels so its edges remain thin as it closes.
function bulwark(g,r,alpha,phase){
 g.save();
 g.globalAlpha*=clamp(alpha);
 for(let side=-1;side<=1;side+=2){
  g.save();
  g.scale(side,1);
  const x=r*.81,y=r*.59;
  g.beginPath();g.moveTo(0,-r*.94);
  g.quadraticCurveTo(x*.53,-y*.88,x,-y);
  g.bezierCurveTo(x,r*.18,x*.94,r*.56,0,r);
  g.quadraticCurveTo(x*.78,r*.38,x*.89,-y*.88);
  g.quadraticCurveTo(x*.42,-y*.71,0,-r*.94);
  g.fillStyle='#ea063ec9';g.fill();
  g.beginPath();g.moveTo(0,-r*.94);
  g.quadraticCurveTo(x*.53,-y*.88,x,-y);
  g.bezierCurveTo(x,r*.18,x*.94,r*.56,0,r);
  g.strokeStyle='#f81a4559';g.lineWidth=8;g.stroke();
  g.strokeStyle=ivory;g.lineWidth=1.7;g.stroke();
  // A moving highlight travels down the bevel toward the point.
  const f=.5-.5*Math.cos(phase);
  g.beginPath();
  g.moveTo(x*.92,-y*.75);
  g.quadraticCurveTo(x*.93,y*.8,x*.11,r*.86);
  g.quadraticCurveTo(x*(.82+.1*f),y*.67,x*.92,-y*.75);
  g.fillStyle='#ffbe95';g.fill();
  bead(g,x,-y,Math.max(2,r*.05),-.7);
  g.translate(x+Math.sin(phase)*6,0);
  g.rotate(-.19+.12*Math.sin(phase));
  crescent(g,r*.65,.4,'#ff174c');
  crescent(g,r*.65,.12,rose);
  g.restore();
 }
 bead(g,0,-r*.9,Math.max(3,r*.064),0);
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
 const size=(large?134+missing*35:68)*scale;
 const r=charge?size*(1.28-.28*ease(u)):large?size*(1-.8*ease(u)):24+(size-24)*Math.sin(Math.PI*u);
 g.imageSmoothingEnabled=true;
 v.glow(g,'vengeance',0,0,r*3,r*3,strength*.54);
 if(large){
  // The charge and release share a silhouette which closes around the player.
  if(charge)streams(g,u,size*1.7,24,18,true);
  else streams(g,u,size,25,12,true);
  bulwark(g,r,strength,charge?u*tau:u*tau*1.5);
 }else{
  streams(g,u,r+9,12,8,false);
 }
 const count=large?6:2;
 for(let i=0;i<count;i++){
  const a=tau*i/count+(charge?u*3.4:large?3.4+u*2.6:u*4.2);
  g.save();
  g.rotate(a);
  g.globalAlpha*=strength;
  band(g,r*1.13,-2/count,.18,1.1,rose);
  g.translate(r*1.13,0);
  crescent(g,r*(large?.36:.74),.48,red);
  crescent(g,r*(large?.36:.74),.14,ivory);
  // Small residual sparks use both atlas cells or the built-in mask.
  stamp(g,s,i%2,-r*.15,0,10+r*.17,Math.PI*.5,.32);
  g.fillStyle=ivory;
  g.fillRect(-4.5,-.7,9,1.4);
  g.fillRect(-.7,-4.5,1.4,9);
  g.restore();
 }
}
