import {shine,filament,plume,crystal,spectrum} from './elementFx.js';

const {cos,sin,PI}=Math;
const turn=2*PI;
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>1-(1-clamp(x))**3;

// Ice grows from six roots, sprouts side branches and breaks into loose
// crystals. The spaces between the arms remain transparent to enemy fire.
function snowflake(g,r,u,charge,large){
 const opening=charge?ease(2.8*u):ease(3*u);
 const gap=charge?14+4*sin(u*turn):r*clamp((u-.17)*1.4);
 const reach=Math.max(0,r-gap);
 g.save();g.rotate(-PI/2+(charge?u*.65:.65+u*.32));
 for(let i=0;i<6;i++){
  g.rotate(PI/3);
  const tip=gap+reach;
  g.beginPath();g.moveTo(gap,0);g.lineTo(tip,0);
  for(let j=0;j<(large?3:2);j++){
   const x=gap+reach*(.32+j*.2);
   const w=reach*(.19-j*.035)*clamp(opening*3-j*.6);
   for(let s=-1;s<=1;s+=2){
    g.moveTo(x,0);g.lineTo(x+w,s*w);
    g.moveTo(x+.5*w,s*.5*w);g.lineTo(x+w,s*.5*w);
   }
  }
  filament(g,'#62c7ff',large?1.45:1,'#bdfaff');
  const l=Math.min(large?48:28,reach*.46);
  crystal(g,tip-.35*l,0,0,l,l*.165);
  crystal(g,gap+reach*.48,0,0,l*.65,l*.095,'#819eff');
  shine(g,tip,0,3.5*opening,'#cfffff');
 }
 g.restore();
}

export function drawFrostStorm(g,p,v){
 const t=v.time;
 // The points follow exactly the 82 by 62 collision ellipse. The wakes
 // lengthen just before the global freeze, without implying extra hitboxes.
 const final=ease(1-p.frostStormTimer/1.2);
 g.save();
 for(let i=0;i<6;i++){
  const a=(p.frostIcicleAngle||0)+i*PI/3;
  const x=82*cos(a),y=62*sin(a);
  g.beginPath();g.ellipse(0,0,82,62,0,a-.46-final*.47,a);
  filament(g,'#76ddff',1.1,'#97efffaa');
  const tilt=Math.atan2(62*cos(a),-82*sin(a));
  v.glow(g,'frost',x,y,52,52,.54+.23*final);
  crystal(g,x,y,tilt,31,5,'#538bff');
  shine(g,x,y,2+sin(t*4+i),'#cfffff');
 }
 for(let i=0;i<22;i++){
  const k=(i*.618+t*.62)%1,a=i*2.4+t*1.44;
  const d=37+93*k;
  g.globalAlpha=.68*sin(PI*k);
  g.fillStyle=i%2?'#cffcff':'#78ccff';
  g.fillRect(Math.round(d*cos(a)),Math.round(d*.82*sin(a)),2,2);
 }
 g.restore();
}

export function drawFreeze(g,fx,p){
 const u=clamp(1-fx.life/fx.max);
 g.save();g.translate(fx.x-p.x,fx.y-p.y);
 g.globalAlpha*=1-u;
 snowflake(g,fx.radius*ease(u*1.46),u,false,true);
 g.restore();
}

// Curves grow by revealing progressively longer parts of the same spiral.
// Leaf positions are sampled along that curve, so they stay on the stem.
function garden(g,r,u,charge,large){
 const growth=charge?ease(2*u):ease(u*1.72);
 const n=large?9:5;
 for(let i=0;i<n;i++){
  g.save();
  g.rotate(i*turn/n+(charge?u*.9:.9+u*.35));
  const d=r*(.82+.13*cos(i*5));
  const curl=.76+.22*sin(i*5+u*3);
  g.beginPath();
  for(let j=0;j<=15;j++){
   const k=growth*j/15,a=k*curl;
   const x=k*d*cos(a),y=k*d*sin(a);
   if(j)g.lineTo(x,y);else g.moveTo(x,y);
  }
  filament(g,'#46ff86',1.42,'#8ff9a9');
  for(let j=1;j<=4;j++){
   const k=j*.173,bud=ease((growth-k)*4);
   if(!bud)continue;
   const a=k*curl;
   plume(g,k*d*cos(a),k*d*sin(a),a+(j%2?1.42:-.7),Math.min(28,d*.21)*bud,7*bud,j%2?'#31cb90':'#a1f880');
  }
  const tip=growth*d,x=tip*cos(growth*curl),y=tip*sin(growth*curl);
  const bloom=ease((growth-.65)*3);
  if(large&&bloom){
   for(let j=0;j<5;j++){
    plume(g,x,y,j*turn/5+u*.87,12*bloom,5*bloom,j%2?'#ffeca0':'#caffbd');
   }
  }
  shine(g,x,y,4*growth,'#fff28e');
  g.restore();
 }
}

// Sweep each primary separately, with a short delay from shoulder to tip.
function wings(g,span,u,charge,large){
 for(let side=-1;side<=1;side+=2){
  g.save();g.scale(side,1);
  const lift=charge?-.5*ease(2*u):-.5+.94*ease(1.48*u);
  for(let i=0;i<9;i++){
   const k=i/8;
   const a=lift+k*1.15-.65+.14*sin(5*u-3*k);
   const x=span*(.065+.16*(1-k)),y=span*(-.12+.16*k);
   const size=span*(.76-.48*k)*(charge?ease((u-.12*k)*3):1);
   if(size<=0)continue;
   const dx=size*cos(a),dy=size*sin(a);
   g.beginPath();g.moveTo(x,y);
   g.quadraticCurveTo(x+dx*.71,y+dy*.31,x+dx,y+dy);
   g.quadraticCurveTo(x+dx*.66,y+dy*.48+size*.117,x,y);
   g.fillStyle=i%2?'#ff8edb55':'#ffdfef77';g.fill();
   g.beginPath();g.moveTo(x,y);
   g.quadraticCurveTo(x+dx*.71,y+dy*.31,x+dx,y+dy);
   filament(g,'#ff8fc6',1,'#ffebf9');
   if(i%2===0)shine(g,x+dx,y+dy,large?3:2,'#ffe1a7');
  }
  g.restore();
 }
}

// The small atlas chips drift out of the growing structures. No large,
// opaque center image covers the pilot during the charge.
export function drawBloom(g,s,id,u,r,large,charge,v,stamp){
 const snow=id==='frost',vine=id==='nature';
 const taper=charge?1-.82*ease((u-.79)/.21):1;
 const fade=charge?ease(3*u):clamp((1-u)*1.55);
 const radius=r*taper;
 const extent=charge?radius*ease(u*3):radius*ease(u*1.75);
 const size=Math.min(large?300:152,extent*1.84);
 g.save();g.globalAlpha*=fade;
 v.glow(g,id,0,0,size,size,.52);
 if(snow)snowflake(g,extent,u,charge,large);
 else if(vine)garden(g,radius,u,charge,large);
 else wings(g,extent*(large?1.14:1),u,charge,large);
 const count=large?18:6;
 for(let i=0;i<count;i++){
  const k=charge?(u*1.35+i*.382)%1:clamp((u-.022*(i%6))*1.16);
  const d=radius*(charge?1.48-.93*k:.18+.82*ease(k));
  const a=turn*i/count+u*(vine?1.5:snow?.48:-.85);
  const x=d*cos(a),y=d*sin(a)+(snow?0:vine?-18*k:36*k*k);
  const len=(large?35:22)*(.66+.43*sin(i*9+3*u));
  const alpha=sin(PI*k);
  stamp(g,s,true,x,y,len,a+PI/2,alpha*.85);
  if(i%3===0)shine(g,x,y,3*alpha,s.color);
 }
 stamp(g,s,false,0,0,(large?58:42)*taper,.45*u,.68);
 g.restore();
}

// Accents use the existing spell's timing and center. No extra timers
// or effect objects are created for the charge, release or short E pulse.
export function drawAccents(g,id,p,v,cinematic,e,q,scale,fireRadius){
 if(v.reduced||(!cinematic&&q>=1&&e>=1))return;
 const charge=!!cinematic,large=charge||q<1;
 const u=charge?clamp(1-cinematic.timer/cinematic.duration):large?q:e;
 const expand=charge?ease(u*3)*(1-.8*ease((u-.8)*5)):ease(u*2);
 const fade=charge?ease(u*4):Math.max(0,1-u**1.5);
 g.save();
 if(large&&!charge&&id!=='vengeance')g.translate(v.ultimateCast.x-p.x,v.ultimateCast.y-p.y);
 const r=(large?138:65)*scale*expand;
 g.globalAlpha*=fade;
 switch(id){
  case 'ember':{
   // Loops of plasma arc away from the hot front and fall back onto it.
   const outer=charge?r:large?v.ultimateCast.range*ease(u*1.54):fireRadius*ease(u*1.35);
   const count=large?11:6;
   for(let i=0;i<count;i++){
    const a=i*turn/count+u*.73,arc=.16+.07*sin(i*7+u*5);
    const d=outer*(.65+.17*sin(PI*u+i));
    g.beginPath();g.moveTo(outer*cos(a-arc),outer*sin(a-arc));
    g.quadraticCurveTo(d*cos(a),d*sin(a),outer*cos(a+arc),outer*sin(a+arc));
    filament(g,'#ff4d18',1.05,'#ffb948');
    shine(g,outer*cos(a+arc),outer*sin(a+arc),2.4,'#ffcf58');
   }
   break;
  }
  case 'flash':
   for(let i=0;i<5;i++){
    g.rotate(turn/5);
    const a=sin(i*7+u*14);
    g.beginPath();
    g.moveTo(r*.4,0);g.lineTo(r*.83,a*r*.18);
    g.lineTo(r*.76,r*.03);g.lineTo(r*1.24,r*.19*a);
    filament(g,'#82caff',1.35,i%2?'#fff9ab':'#ccffff');
    shine(g,r*1.24,r*.19*a,3,'#fff099');
   }
   break;
  case 'elemental':
   g.rotate(charge?u*2.24:large?2.24+ease(u)*.93:u*2);
   for(let i=0;i<4;i++){
    const color=spectrum[i];
    const d=large&&!charge?(.26+.69*ease(u*1.43))*v.ultimateCast.range:r;
    g.beginPath();g.moveTo(d*.24,0);
    g.lineTo(.65*d,-.16*d);g.lineTo(d,0);g.lineTo(.65*d,.16*d);g.lineTo(d*.24,0);
    filament(g,color,1.2,color);
    crystal(g,d,0,0,18,5,color);
    g.rotate(PI/2);
   }
   break;
  case 'vengeance':
   for(let i=0;i<8;i++){
    g.rotate(PI/4);
    const k=(u*1.53+i*.36)%1;
    const d=r*(1.48-k*.63);
    const twist=(i%2?1:-1)*.33;
    g.beginPath();g.moveTo(d,0);
    g.quadraticCurveTo(d*.83,twist*d,d*.61,d*twist*.9);
    g.quadraticCurveTo(d*.82,twist*d*.62,d,0);
    g.fillStyle=i%2?'#ff174ad2':'#ff84a19c';g.fill();
    shine(g,d,0,3*sin(PI*k),'#ff9eaf');
   }
   break;
  case 'nova':
   // Polar jets above and below the tilted accretion plane.
   g.rotate(-.136);
   for(let i=0;i<2;i++){
    g.rotate(PI);
    const start=r*.36;
    for(let j=0;j<5;j++){
     const k=(u*1.7+j*.2)%1;
     const y=start+r*k,x=r*.095*(1-k)*sin(u*17+j*5);
     g.beginPath();g.moveTo(x,y);g.lineTo(x*.58,y+19*(1-k));
     filament(g,'#e6b84d',1,'#ffe9a2');
     shine(g,x,y,3*sin(PI*k),'#fffad8');
    }
   }
 }
 g.restore();
}

export function drawIceBurst(g,fx,v){
 const u=clamp(1-fx.life/fx.max),pulse=fx.type==='frostPulse';
 const r=(fx.radius||36)*(v.reduced?1:ease(u));
 g.save();
 g.translate(fx.x,fx.y);
 g.shadowBlur=0;
 g.globalAlpha*=(1-u)*(v.reduced?.4:pulse?.58:.9);
 if(!v.reduced)g.rotate(u*.32);
 g.beginPath();
 for(let i=0;i<=6;i++){
  const a=i*PI/3;
  if(i)g.lineTo(cos(a)*r,sin(a)*r);
  else g.moveTo(r,0);
 }
 filament(g,'#69d9ff',1,'#c9fcff');
 if(!pulse&&!v.reduced){
  for(let i=0;i<6;i++){
   g.rotate(PI/3);
   crystal(g,r*.9,0,0,8+14*(1-u),3*(1-u));
   shine(g,r,0,3*(1-u),'#e2feff');
  }
 }
 g.restore();
}

// Keep the field and its combat check in lockstep, including relic ranks.
export function frostRadius(p){
 return 92+(p.skillLevel||0)*10+(p.frostSkillRelic||0)*8;
}

export function drawIceField(g,p,v){
 const r=frostRadius(p);
 const pulse=v.reduced?0:clamp((p.frostFieldTick||0)/.45)**3;
 const t=v.reduced?0:v.time;
 g.save();
 g.globalAlpha*=.42+.42*pulse;
 for(let i=0;i<6;i++){
  const a=turn*i/6+t*.29;
  g.beginPath();g.arc(0,0,r,a-.41,a+.41);
  g.strokeStyle='#83ddff';g.lineWidth=1;g.stroke();
  const x=r*cos(a),y=r*sin(a);
  crystal(g,x,y,a,8+8*pulse,2.5);
  if(!v.reduced)shine(g,x,y,3*pulse,'#9deaff');
 }
 g.restore();
}

// One timer per hull. Leave the center and the health bar uncovered.
export function drawIceStatus(g,e,v){
 const frozen=e.frozen>0,stacks=Math.max(0,Math.min(5,e.frostStacks||0));
 const r=e.r+5;
 const t=v.reduced?0:v.time;
 g.save();
 g.translate(e.x,e.y);g.shadowBlur=0;
 if(frozen){
  g.beginPath();g.moveTo(r,0);
  for(let i=1;i<=6;i++)g.lineTo(cos(i*PI/3)*r,sin(i*PI/3)*r);
  g.fillStyle='#82dfff24';g.fill();
  g.strokeStyle='#bafaff';g.lineWidth=1.35;g.stroke();
  for(let i=0;i<4;i++){
   const a=(i+(i<2?1:2))*PI/3;
   crystal(g,r*cos(a),r*sin(a),a,9,2.2);
  }
  if(!v.reduced)shine(g,r,0,1.8+sin(t*4),'#d5faff');
 }else{
  g.beginPath();g.arc(0,0,r,.63,PI-.63);
  g.strokeStyle='#68daff';g.lineWidth=1.15;g.stroke();
  for(let i=0;i<stacks;i++){
   const a=PI/2+(i-(stacks-1)*.5)*.38;
   crystal(g,r*cos(a),r*sin(a),a,6,1.65);
  }
 }
 g.fillStyle='#091c30cf';
 g.fillRect(-30,-e.r-23,60,10);
 g.fillStyle=frozen?'#e0fdff':'#9fe9fc';
 g.font='9px monospace';g.textAlign='center';
 g.fillText(frozen?'FROZEN '+e.frozen.toFixed(1)+'s':'CHILL '+stacks+'/5',0,-e.r-15);
 g.restore();
}
