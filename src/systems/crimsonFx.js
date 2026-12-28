// Local-space geometry. Only the simulation supplies hits, stacks and shield HP.
const tau=Math.PI*2;
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>1-(1-clamp(x))**3;
const ivory='#fff4db',rose='#ff94a6',red='#ff1745';

function band(g,r,from,to,width,color){
 g.beginPath();g.arc(0,0,r,from,to);
 g.lineWidth=width;g.strokeStyle=color;g.stroke();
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
 v.glow(g,'vengeance',-r*.4,0,r*3,r*2.6,empowered?.53:.34);
 if(!v.reduced){
  // Two tapered streams leave the cutting tips. Their phase follows the blade.
  for(let side=-1;side<=1;side+=2){
   const y=side*r,wave=Math.sin(t*16+side*1.4);
   const length=(bonus?2.1:2.6)+wave*.34;
   g.beginPath();g.moveTo(0,y*.38);
   g.quadraticCurveTo(-r*.55,y*1.08,-r*length,y*(.8+.16*wave));
   g.quadraticCurveTo(-r*.83,y*.98,-r*.14,y*.34);
   g.fillStyle=empowered?'#ff617899':'#ed1e5166';g.fill();
   g.fillStyle=rose;
   g.fillRect(-r*length*.74,y*(.84+.13*wave),2,1);
  }
 }
 if(empowered||bonus){
  g.save();g.translate(-r*.5,0);
  crescent(g,r*.82,.22,empowered?'#ffbf7f':'#ff7993');
  g.restore();
 }
 crescent(g,r,.63,'#85062b');
 crescent(g,r,.47,red);
 crescent(g,r,.23,signature?'#ffc965':bonus?'#ffc2cd':rose);
 crescent(g,r,.1,ivory);
 if(bonus||empowered||signature){
  g.rotate(-Math.atan2(b.vy,b.vx));
  bat(g,0,0,t*18,bonus?.72:1);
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
 crescent(g,r,.34,red);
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
  g.strokeStyle=ivory;g.lineWidth=1;g.stroke();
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
 v.glow(g,'vengeance',0,0,r*3,r*3,.13+.32*heat+.16*beat);
 for(let side=-1;side<=1;side+=2){
  g.save();
  g.scale(side,1);
  if(shield){
   g.save();
   g.globalAlpha*=.64+shield*.24;
   band(g,r,-1.15,1.15,2.5,'#5b0a29');
   band(g,r,-1.15,1.15,1.1,'#ff657b');
   band(g,r,1.15-2.3*shield,1.15,2.3,red);
   band(g,r+1,1.15-2.3*shield,1.15,.9,ivory);
   g.restore();
  }
  if(surge){
   g.save();
   g.rotate(.18*Math.sin(t*5));
   g.translate(r-2,0);
   crescent(g,8+8*surge,.29,red);
   crescent(g,8+8*surge,.11,ivory);
   g.restore();
  }
  if(rampage){
   const d=r+5+beat*3;
   band(g,d,-1.06,1.06,1,'#ff879664');
   band(g,d,-1.06,-1.06+2.12*rampage,1+beat*.5,rose);
   const a=-1.06+2.12*rampage;
   bead(g,d*Math.cos(a),d*Math.sin(a),2.3+beat,a);
   if(beat>.02){
    g.globalAlpha*=beat;
    band(g,r+5+(1-beat)*13,-1.08,1.08,1,ivory);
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
  g.quadraticCurveTo((d-3)*Math.cos(b),(d-3)*Math.sin(b),tail*Math.cos(b),tail*Math.sin(b));
  g.fillStyle='#fa073eae';g.fill();
  if(i%2===0)bat(g,x,y,f*21+i,inward?1.1:.9);
  else bead(g,x,y,2.7,a+(inward?Math.PI/2:-Math.PI/2));
  g.restore();
 }
}

// The two arcs describe a lunar eclipse. A filigree wing on each side folds
// into the point of the shield as the charge resolves.
function eclipse(g,r,alpha,phase){
 g.save();
 g.globalAlpha*=clamp(alpha);
 g.beginPath();g.arc(0,0,r,0,tau);g.fillStyle='#b3113921';g.fill();
 band(g,r,0,tau,3,'#db164564');
 band(g,r,0,tau,1,rose);
 // Thin illuminated limb of the blood moon.
 g.beginPath();g.moveTo(0,-r);
 g.bezierCurveTo(-r*1.32,-r,-r*1.32,r,0,r);
 g.bezierCurveTo(-r*1.16,r*.93,-r*1.16,-r*.93,0,-r);
 g.fillStyle='#d71c464d';g.fill();
 for(let i=0;i<32;i++){
  const a=tau*i/32-phase*.075;
  const d=r*(i%4?1.04:1.065);
  g.fillStyle=i%4?'#ff809591':ivory;
  g.fillRect(Math.round(d*Math.cos(a)),Math.round(d*Math.sin(a)),i%4?1:2,i%4?1:2);
 }
 for(let side=-1;side<=1;side+=2){
  g.save();g.scale(side,1);
  const x=r*.72,y=r*(.53+.08*Math.sin(phase));
  g.beginPath();g.moveTo(0,r*.91);
  g.quadraticCurveTo(x*1.12,r*.52,x,-y*.36);
  g.lineTo(x*.68,-y*.18);
  g.quadraticCurveTo(x*.56,r*.48,0,r*.91);
  g.fillStyle='#fb144638';g.fill();
  g.beginPath();g.moveTo(0,r*.91);
  g.quadraticCurveTo(x*1.12,r*.52,x,-y*.36);
  g.quadraticCurveTo(x*.38,-y*.18,0,-r*.64);
  g.strokeStyle='#ff6586';g.lineWidth=1.25;g.stroke();
  // A silver inner edge leaves the centre of each fang translucent.
  g.beginPath();g.moveTo(x*.59,-y*.37);
  g.quadraticCurveTo(x*.54,-y*.07,x*.45,r*.14);
  g.lineTo(x*.48,-y*.46);
  g.fillStyle='#b7375966';g.fill();
  g.strokeStyle='#ffcbbf';g.lineWidth=1;g.stroke();
  g.fillStyle=ivory;g.fillRect(x*.48-1,-y*.46-1,3,3);
  band(g,r*.94,-1.49,-.32,1,'#ff6384');
  band(g,r*.95,.44,1.28,1,'#ffd0c4');
  bead(g,x,-y*.36,Math.max(2,r*.032),-.4);
  g.restore();
 }
 bat(g,0,-r*.64,phase*2,Math.max(1,r*.016));
 bead(g,0,r*.91,Math.max(2,r*.041),0);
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
 const size=(large?112+missing*28:62)*scale;
 const r=charge?size*(1.28-.28*ease(u)):large?size*(1-.8*ease(u)):24+(size-24)*Math.sin(Math.PI*u);
 g.imageSmoothingEnabled=false;
 v.glow(g,'vengeance',0,0,r*3,r*3,strength*.31);
 if(large){
  // The charge and release share a silhouette which closes around the player.
  if(charge)streams(g,u,size*1.7,37,10,true);
  else streams(g,u,size,31,8,true);
  eclipse(g,r,strength,charge?u*tau:u*tau*1.5);
 }else{
  streams(g,u,r+9,12,6,false);
 }
 const count=large?4:2;
 for(let i=0;i<count;i++){
  const a=tau*i/count+(charge?u*3.4:large?3.4+u*2.6:u*4.2);
  g.save();
  g.rotate(a);
  g.globalAlpha*=strength;
  band(g,r*1.13,-2/count,.18,1.1,rose);
  g.translate(r*1.13,0);
  const length=r*(large?.3:.62);
  crescent(g,length,.22,red);
  crescent(g,length,.09,ivory);
  stamp(g,s,i%2,0,0,9+r*.085,Math.PI*.5,.48);
  // Keep a screen-aligned glint as the fine blades sweep past.
  g.rotate(-a);
  g.fillStyle=ivory;
  g.fillRect(-3,0,7,1);g.fillRect(0,-4,1,9);
  g.fillStyle=rose;g.fillRect(-6,3,2,2);g.fillRect(4,-7,1,1);
  g.restore();
 }
}
