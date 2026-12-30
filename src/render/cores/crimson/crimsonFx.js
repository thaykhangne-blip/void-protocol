import {facet} from '../gemArt.js';
import {ink,blood,red,rose,pearl as ivory,eye,star,pinion} from './crimsonSigil.js';
import {crescent,reaver} from './crimsonShards.js';

// Local-space geometry. Only the simulation supplies hits, stacks and shield HP.
const {sin,cos,PI}=Math;
const tau=PI*2;
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>1-(1-clamp(x))**3;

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
   const y=side*r,wave=sin(t*16+side*1.4);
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
 // The paired quills trace the blade's path even when the icon is hidden.
 if(signature){
  const low=p.hp<p.maxHp*.5;
  for(const side of [-1,1]){
   const span=r*(low?1.3:1.64),h=side*r*.34;
   facet(g,low?blood:ivory,0,0,-span,h,-r*.68,0);
   facet(g,red,-r*.18,0,-span,h,-r*.38,h);
  }
  if(p.reprisalTime>0)star(g,-r*1.14,0,3.2);
 }
 reaver(g,r,t*12,empowered||bonus,signature);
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
 g.translate(-r*.12,0);
 crescent(g,r,.56,ink);
 crescent(g,r,.3,red);
 crescent(g,r,.13,ivory);
 if(!v.reduced){
  star(g,0,0,r*.54,red);
  star(g,0,0,r*.28);
 }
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
  star(g,reach,0,4);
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
   g.rotate(.18*sin(t*5));
   g.translate(r-2,0);
   v.glow(g,'vengeance',0,0,21,54,.38+.27*surge);
   const h=8+8*surge;
   crescent(g,h,.88,red);
   crescent(g,h,.64,ink);
   crescent(g,h,.17,ivory);
   g.rotate(PI/2);eye(g,0,2,5+2*surge);
   g.restore();
  }
  if(rampage){
   const d=r+5+beat*3;
   band(g,d,-1.06,1.06,1,'#ff879664');
   band(g,d,-1.06,-1.06+2.12*rampage,.84+beat*.38,rose);
   const a=-1.06+2.12*rampage;
   v.glow(g,'vengeance',d*cos(a),d*sin(a),21,21,.8);
   g.save();g.rotate(a);g.translate(d,0);
   g.rotate(PI/2);eye(g,0,0,7+beat*2);
   g.restore();
   if(beat>.02){
    g.globalAlpha*=beat;
    band(g,r+5+(1-beat)*13,-1.08,1.08,1,ivory);
   }
  }
  g.restore();
 }
 g.restore();
}

// Each orbiting blade shares the angle used when its strike is emitted.
export function drawBloodHost(g,f,reduced){
 if(f.type==='bladeSlash'){
  const dx=f.tx-f.x,dy=f.ty-f.y,d=Math.hypot(dx,dy);
  g.globalAlpha*=clamp(f.life/f.max);
  g.rotate(Math.atan2(dy,dx));
  facet(g,blood,0,0,d*.57,-4,d,0,d*.4,3);
  facet(g,ivory,0,0,d*.57,-1,d,0,d*.57,1);
  if(!reduced)star(g,d,0,7);
  return;
 }
 for(let i=0;i<f.count;i++){
  g.save();g.rotate((reduced?0:f.life*2)+tau*i/f.count);g.translate(64,0);
  facet(g,red,-6,1,0,-17,6,1,0,11);
  facet(g,ink,-4,1,0,-13,4,1,0,9);
  facet(g,ivory,-6,1,0,-17,-3,1);
  eye(g,0,0,7);
  g.restore();
 }
}

// Surge throws open two swept wings. As they fold back into the guard,
// the outermost eye follows the same arc as the shield it leaves behind.
function surge(g,v,u,scale,s,stamp){
 const fold=sin(PI*u),reach=26+scale*52*fold;
 const alpha=clamp((1-u)*3);
 g.save();g.globalAlpha*=alpha;
 v.glow(g,'bloodHalo',0,0,reach*2.6,reach*2.6,.76);
 for(let side=-1;side<=1;side+=2){
  g.save();g.scale(side,1);
  const a=.64*cos(PI*u);
  band(g,reach,a-1.3,a+.82,1.4,rose);
  band(g,reach*.93,a-.8,a+.56,.9,red);
  g.save();g.rotate(a-.26);
  g.translate(13,0);
  for(let i=0;i<3;i++){
   g.save();g.rotate((i-1)*(.22+fold*.28));
   pinion(g,reach*(1.07-i*.09),reach*.27,-reach*(.31-i*.13),i===2);
   g.restore();
  }
  g.translate(reach*.57,-3);
  v.glow(g,'vengeance',0,0,reach,reach*.66,.84);
  eye(g,0,0,reach*.24,.62+.38*fold);
  g.restore();
  const x=reach*cos(a+.82),y=reach*sin(a+.82);
  stamp(g,s,true,x,y,23+fold*15,a,.72);
  glint(g,v,x,y,3);
  for(let i=0;i<4;i++){
   const f=(u+i*.25)%1,b=a-1.1+f*1.9;
   const d=reach*(1.21-.79*f);
   bead(g,d*cos(b),d*sin(b),2.6*sin(PI*f),b);
  }
  g.restore();
 }
 g.restore();
}

// Sweep three eyes out along each side of the mantle. Their opening
// is staggered from the central iris to the distant tips.
function mantle(g,v,r,open,phase){
 const wave=sin(phase),span=r*(1.83+.25*open);
 for(let side=-1;side<=1;side+=2){
  g.save();g.scale(side,1);
  g.translate(.34*r,0);
  for(let i=3;i>=0;i--){
   const bend=r*(-.45+.13*sin(phase-i*.72));
   g.save();
   g.rotate(-.14+.19*i+(.09+.03*i)*(1-open));
   pinion(g,span*(1-.114*i),r*(.53-i*.06),bend,i===3);
   g.restore();
  }
  // A slim, forked ridge lifts away from the wing as the eye opens.
  g.beginPath();g.moveTo(0,-r*.08);
  g.bezierCurveTo(span*.31,-r*.64,span*.77,-r*.26,span*1.025,-r*(.69+open*.23));
  g.bezierCurveTo(span*.67,-r*.12,span*.42,-r*.53,0,r*.06);
  g.fillStyle=ink;g.fill();
  thread(g,red,1.3);
  // Two curved red filaments and long hanging points give the wing
  // a fine silhouette against the darkened arena.
  for(let i=0;i<2;i++){
   g.beginPath();g.moveTo(0,r*(.05+i*.08));
   g.bezierCurveTo(span*.44,r*(.12+i*.29),span*.72,r*.37,span,-r*(.6-i*.16-.08*wave));
   thread(g,i?red:rose,i?1.6:.85);
  }
  for(let i=0;i<3;i++){
   const x=span*(.395+.205*i),y=r*(-.012-.062*i*i+.03*sin(phase+i));
   const reach=r*(.84-.16*i+.045*cos(phase+i));
   const w=span*(.092-i*.013);
   facet(g,red,x-w*.56,y,x,reach,x+w*.68,y);
   facet(g,ink,x-w*.51,y,x,reach*.93,x+w*.62,y);
   facet(g,blood,x,y,x,reach*.76,x+w*.41,y);
   facet(g,rose,x-w*.48,y,x,reach*.92,x-w*.26,reach*.33);
   star(g,x,reach,w*.17);
   g.save();g.translate(x,y);g.rotate(-.12-.24*i);
   v.glow(g,'vengeance',0,0,w*3.6,w*2,.68);
   eye(g,0,0,w,.08+.92*clamp(open*1.9-i*.42));
   g.restore();
  }
  g.restore();
 }
}

function rampage(g,p,v,u,charge,scale,s,stamp){
 const missing=1-clamp((p.hp??1)/(p.maxHp||1));
 const size=(104+24*missing)*scale;
 const open=charge?ease((u-.08)*1.8):1-ease(u*1.45);
 const strength=charge?ease(u*4):clamp((1-u)*1.68);
 const phase=tau*(charge?u:1+u);
 const r=size*(charge?.64+.36*ease(u*2):1-.84*ease(u));
 // Near the top edge, unfold into the arena below the pilot. Keep the
 // release on the same side as the charge even if the pilot moves.
 const originY=charge?p.y:(v.ultimateCast?.y??p.y);
 const y=originY<size*1.75?1:-1;
 g.save();g.globalAlpha*=strength;
 v.glow(g,'bloodHalo',0,0,r*2.57,r*2.57,.8);
 for(let side=-1;side<=1;side+=2){
  g.save();g.scale(side,1);
  band(g,r,-1.32,1.36,1,rose);
  band(g,r*.91,-1.14,.38+open,.83,red);
  for(let i=0;i<2;i++){
   const a=(.12+i*.92)+.26*sin(phase+i),d=r*(1.08+i*.14);
   const x=d*cos(a),h=-y*d*sin(a);
   stamp(g,s,!!i,x,h,r*.33,a,.55);
   glint(g,v,x,h,3.6);
  }
  g.restore();
 }
 g.translate(0,y*r*.92);
 v.glow(g,'vengeance',0,0,r*3.6,r*1.98,.76);
 mantle(g,v,r,open,phase);
 // A black spindle opens along a horizontal seam. Opposing ivory
 // highlights frame the iris even while the pupil contracts on release.
 const w=r*.78,h=r*(.05+.40*open);
 facet(g,ink,-w*1.35,0,-w*.45,-h*.76,0,-h*1.4,w*.45,-h*.76,w*1.35,0,0,h*1.21);
 for(let side=-1;side<=1;side+=2){
  g.save();g.scale(side,1);
  g.beginPath();g.moveTo(0,-h*.67);
  g.bezierCurveTo(.46*w,-h*1.47,.67*w,-h*.61,1.1*w,-h*1.41);
  g.quadraticCurveTo(w*.74,-h*.35,w*.21,-h*.65);
  g.fillStyle=blood;g.fill();thread(g,red,.92);
  facet(g,rose,.22*w,-h*.94,.48*w,-h,.75*w,-h*.97,.52*w,-h*.93);
  facet(g,red,w*.28,h*.26,w*.2,h*1.08,w*.11,h*.31);
  g.restore();
 }
 eye(g,0,0,w,.08+.92*open,true,phase);
 // A rotating ring of fine spines around the star echoes the pilot's iris.
 const iris=w*.44*(.08+.92*open);
 const cx=w*.038*sin(phase);
 for(let i=0;i<24;i++){
  const a=tau*i/24+phase*.18;
  const x=cx+iris*.84*cos(a),y=iris*.84*sin(a);
  facet(g,i%3?blood:rose,x,y,cx+iris*.65*cos(a-.04),iris*.65*sin(a-.04),
   cx+iris*.65*cos(a+.04),iris*.65*sin(a+.04));
 }
 v.glow(g,'vengeance',cx,0,w*1.18,h*1.82,.23);
 glint(g,v,cx,0,(2+open*r*.042)*(1+.1*sin(phase*3)));
 // Each mote is on a fixed inward path. The open eye stays readable
 // during charge and the collapsing outline feeds the pilot on release.
 for(let i=0;i<20;i++){
  const f=(u+i*.382)%1,a=i*2.4+f*.56,d=r*(2.38-1.62*f);
  star(g,d*cos(a),.52*d*sin(a),sin(PI*f)*(2+i%4),i%3?red:ivory);
 }
 g.restore();
}

export function drawCrimsonCast(g,p,v,cinematic,e,q,scale,s,stamp){
 if(v.reduced){
  if(cinematic||q<1||e<1){
   const large=!!cinematic||q<1;
   const y=p.y<84?52:-52;
   stamp(g,s,!large,0,y,large?62:39,0,.76);
   eye(g,0,y,large?20:13);
  }
  return;
 }
 if(cinematic){
  rampage(g,p,v,clamp(1-cinematic.timer/cinematic.duration),true,scale,s,stamp);
  return;
 }
 if(q<1)rampage(g,p,v,q,false,scale,s,stamp);
 if(e<1)surge(g,v,e,scale,s,stamp);
}
