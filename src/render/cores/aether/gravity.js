import {aetherTilt,aetherRadius,aetherShadowRadius} from './aetherArt.js?v=9';
import {drawStasisGates,drawWakeGates,fracture} from './aetherRifts.js';
import {coreSpriteFrame} from '../../pixelSprites.js?v=46';
import {clamp,ease,goldenAngle,stamp,rim,glint,sparks} from '../../effects/castPrimitives.js';

const tau=Math.PI*2;

// Draw the same lensed shadow as the pilot, aligned along the same disk.
// The outer filaments orbit independently. Keep their far side behind the
// opaque shadow, so the bright equator only passes in front once.
const paleGold='#f5ebac';
function lensFrame(g,lens,r,t,alpha){
 const side=lens.height,frame=coreSpriteFrame(lens,t);
 const diameter=r*side/aetherRadius;
 g.save();g.globalAlpha*=alpha;g.imageSmoothingEnabled=false;
 g.drawImage(lens,frame*side,0,side,side,-diameter*.5,-diameter*.5,diameter,diameter);
 g.restore();
}

// The near side of Black Sun passes in front of captured ships. Repaint
// only the central shadow after hit labels, leaving the outer arena clear.
export function drawSunFace(g,s,fx,v,player){
 const r=sunSize(fx);
 if(s.lens){
  g.save();g.translate(player.x,player.y);
  // Cover the visible edge at the same scale as lensFrame, including
  // two screen pixels of overlap so beams cannot peek through the rim.
  const shadow=r*aetherShadowRadius/aetherRadius;
  g.beginPath();g.arc(0,0,shadow+2,0,tau);g.clip();
  lensFrame(g,s.lens,r,v.reduced?0:v.time*1.2,1);
  g.restore();
 }
 return r;
}

function sunSize(fx){
 return 40+Math.min(1,(fx.capturedEnemies?.size||0)/10)*13;
}

export function horizon(g,s,r,t,alpha,streams){
 if(r<1||alpha<=0)return;
 g.save();
 g.rotate(aetherTilt);
 for(let i=0;i<streams;i++){
  const a=t*(2.7-i*.135)+i*goldenAngle;
  const major=r*(2.16+i*.172),minor=major*(.084+i*.003);
  g.beginPath();g.ellipse(0,0,major,minor,0,a,a+.36+i*.043);
  g.strokeStyle=i%3===0?'#fff6cd':'#cfc178';g.lineWidth=i%3?1:1.6;
  g.globalAlpha=alpha*(.68-i*.041);g.stroke();
  const x=Math.cos(a)*major,y=Math.sin(a)*minor;
  g.fillStyle=i%3?'#e7da89':'#fffef2';g.fillRect(Math.round(x),Math.round(y),3,2);
 }
 g.restore();
 if(s.lens)lensFrame(g,s.lens,r,t,alpha);
 else stamp(g,s,true,0,0,r*5.2,0,alpha);
}

function infall(g,t,outer,inner,count,opacity){
 g.save();
 for(let i=0;i<count;i++){
  const age=(i*.618+t*(.31+i%4*.047))%1;
  const distance=outer-(outer-inner)*age*age;
  const speed=1+age*age*6;
  const a=i*goldenAngle+age*(2+age*age*2);
  const fade=Math.sin(age*Math.PI)*opacity;
  for(let j=0;j<4;j++){
   const b=a-j*.013*speed,d=distance+j*age*1.5;
   g.globalAlpha=fade*(1-j*.24);
   g.fillStyle=j?'#b6a967':'#fffbe0';
   g.fillRect(Math.round(Math.cos(b)*d),Math.round(Math.sin(b)*d),i%3?2:3,2);
  }
 }
 g.restore();
}

// Reuse a compact buffer of orbital parameters. Draw one brightness
// layer at a time to avoid changing paint for every pixel in a trail.
const motes=64;
const ages=new Float32Array(motes),reaches=new Float32Array(motes);
const trails=['#fffbe0','#e0d181','#c5b670','#ad9f5c'];
function swirl(g,t,outer,disk,opacity){
 if(opacity<=0)return;
 const inner=disk*aetherShadowRadius/aetherRadius;
 for(let i=0;i<motes;i++){
  ages[i]=(i*.618034+t*(.29+i%5*.029))%1;
  reaches[i]=(outer-inner)*(.34+.66*(i%11)/10);
 }
 g.save();
 for(let j=trails.length-1;j>=0;j--){
  g.fillStyle=trails[j];
  const alpha=opacity*(1-j*.25);
  let lastFade=-1;
  for(let i=0;i<motes;i++){
   const age=ages[i],u=age-j*.006;
   if(u<0)continue;
   const fade=Math.min(1,age*6,(1-age)*10);
   if(fade!==lastFade){g.globalAlpha=alpha*fade;lastFade=fade;}
   const r=inner+reaches[i]*(1-u)*(1+.46*u);
   const a=i*goldenAngle+u*(2.5+u*u*5.6);
   const size=i%4?2:3;
   g.fillRect(Math.round(Math.cos(a)*r),Math.round(Math.sin(a)*r),size,size);
  }
 }
 g.restore();
}

// Eventide's well has only the lensed disk and an inward wave. Three
// waves contract from the actual capture edge over the well's lifetime.
function drawWell(g,s,fx,t,r,reduced,collapse){
 const elapsed=clamp(1-fx.life/fx.max);
 const progress=collapse?elapsed:(elapsed*3)%1;
 const disk=collapse&&!reduced?20*(1-elapsed**2):20;
 const fade=collapse?1-elapsed:1;
 if(!reduced){
  const wave=disk*1.2+Math.max(0,r-disk*1.2)*(1-progress**1.55);
  const intensity=Math.sin(progress*Math.PI)*fade;
  rim(g,wave,'#d0bf71',6,.1*intensity);
  rim(g,wave,'#fff4af',1.5,.56*intensity);
 }
 if(s.lens)lensFrame(g,s.lens,disk,reduced?0:t*.78,fade);
 else stamp(g,s,true,0,0,disk*5.2,0,fade);
}

// Thin polar jets build during the transformation and flare on collapse.
function jets(g,t,r,length,alpha){
 g.save();g.rotate(aetherTilt);
 for(let i=0;i<30;i++){
  const age=(t*1.64+i*goldenAngle)%1;
  const x=Math.sin(i*2.1)*(1+age*age*13);
  const y=(i%2?1:-1)*(r+age*length);
  g.globalAlpha=alpha*(1-age);
  g.fillStyle=i%3?'#fff8c8':'#d9ca73';
  g.fillRect(Math.round(x),Math.round(y),2,Math.ceil(length*.075));
 }
 g.restore();
}

export function chargeSun(g,s,u,scale){
 const t=1.7*u,opening=ease(u*2.4),pinch=ease((u-.8)*5);
 const r=scale*(12+44*opening)*(1-.78*pinch);
 if(!s.lens){
  stamp(g,s,false,0,0,r*7.3,-t*.96,.52*opening);
  stamp(g,s,false,0,0,r*5.4,t*.57,.35*opening);
 }
 swirl(g,t+u*u,scale*327,r,opening);
 jets(g,t,r,scale*(90+180*u),opening);
 horizon(g,s,r,t*1.4,.94,10);
}

export function releaseSun(g,s,u,r,large,vfx){
 const fade=clamp((1-u)*1.8),front=r*ease(u);
 const d=(large?51:22)*(.37+ease(u*4))*(1-u*.55);
 vfx.glow(g,'nova',0,0,d*8,d*4,.48*fade);
 rim(g,front,paleGold,large?2:1,fade*.63);
 if(large){
  rim(g,front*.94,'#d4c37b',1,.43*fade);
  if(s.lens)jets(g,u,34,front*.69,fade);
  else{
   sparks(g,s,u,r,32,false);
   stamp(g,s,false,0,0,front*1.28,u*2.35,fade*.47);
  }
 }
 if(!s.lens){
  stamp(g,s,false,0,0,front*1.82,-u*2,fade*.47);
  horizon(g,s,d,u*3,fade,large?11:6);
 }
}

// Count down stasis with hour marks. Once the well launches its wake is
// drawn opposite its actual flight vector, even on a diagonal.
function stasisMarks(g,fx,r,reduced){
 const left=1-clamp((fx.max-fx.life)/(5+(fx.stasisBonus||0)));
 g.save();
 for(let i=0;i<40;i++){
  const long=i%5===0;
  g.rotate(i?tau/40:-tau/4);
  g.globalAlpha=i/40<left?.88:.2;
  g.fillStyle=long?'#fffae1':'#dace7d';
  g.fillRect(r-(long?11:6),-1,long?9:4,2);
 }
 g.restore();
 if(!reduced){
  const a=tau*(left-.25);
  glint(g,Math.cos(a)*r,Math.sin(a)*r,4,'#e9df94');
 }
}

function wake(g,s,fx,d,t){
 g.save();g.rotate(Math.atan2(fx.vy,fx.vx));
 if(s.rifts)drawWakeGates(g,s.rifts,t);
 for(let i=0;i<30;i++){
  const u=(t*1.48+i*.618)%1,y=Math.sin(i*2.07+u*3)*d*(1-u*.6);
  g.globalAlpha=(1-u)*.73;g.fillStyle=i%3?'#e0d484':'#fff9d3';
  g.fillRect(-Math.round(d+u*153),Math.round(y),4+Math.round(12*u),2);
 }
 g.restore();
}

export function gravity(g,s,p,fx,t,reduced,transformed){
 const sun=fx.type==='aetherBlackSun',collapse=fx.type==='aetherCollapse';
 if(!collapse&&!sun&&fx.type!=='aetherStasis'&&fx.type!=='aetherWell'&&fx.type!=='aetherUltWell')return;
 if(fx.phase==='collapse'||fx.life<=0)return;
 const r=fx.radius*(sun?1+(p.aetherBlackSunRadiusBonus||0):1);
 g.save();
 if(!sun)g.translate(fx.x-p.x,fx.y-p.y);
 if(fx.type==='aetherWell'||fx.type==='aetherUltWell'||(collapse&&(fx.weaponEnhanced||fx.implosion))){
  drawWell(g,s,fx,t,r,reduced,collapse);
 }else if(collapse){
  const u=clamp(1-fx.life/fx.max),shrink=1-ease(u*2.8);
  const shock=clamp((u-.22)/.78),reach=r*ease(shock);
  if(!reduced&&shrink>0){
   infall(g,t+u*3,r*shrink,5,fx.ultimate?44:24,1-u);
   horizon(g,s,(fx.ultimate?49:26)*shrink,t,1-u,8);
  }
  if(reduced||shock>0){
   rim(g,reduced?r:reach,'#fffbd1',fx.ultimate?3:2,1-shock);
   if(!reduced&&s.lens){
    rim(g,reach*.89,'#d0bf71',1.5,(1-shock)*.78);
    jets(g,shock,0,reach,.8*(1-shock));
    g.save();g.rotate(aetherTilt);
    if(s.rifts)fracture(g,reach,shock,fx.ultimate);
    g.globalAlpha=1-shock;g.fillStyle='#fff4ad';
    g.fillRect(-reach,-2,reach*2,4);
    g.fillStyle='#fffdec';g.fillRect(-reach*.56,-4,reach*1.12,8);
    g.restore();
   }
  }
 }else{
  const moving=fx.phase==='moving',stasis=fx.phase==='stasis';
  const power=sun?Math.min(1,(fx.capturedEnemies?.size||0)/10):0;
  const disk=sun?sunSize(fx):moving?26:stasis?17:20;
  const phase=t*(moving?1.8:sun?1.2:.78);
  rim(g,r,paleGold,1.35,.46);
  if(stasis)stasisMarks(g,fx,r,reduced);
  if(stasis&&!transformed&&s.rifts)drawStasisGates(g,s.rifts,r,phase,reduced);
  if(!reduced){
   if(moving&&Number.isFinite(fx.vx))wake(g,s,fx,disk,phase);
   if(sun){
    swirl(g,phase,r,disk,.88);
    jets(g,phase,disk,70+power*72,.55+power*.3);
   }else if(moving)infall(g,phase,r,disk,18,.85);
   if(!sun)for(let i=0;i<6;i++){
    const a=phase*.34+i*tau/6;
    glint(g,Math.cos(a)*r,Math.sin(a)*r,2,paleGold);
   }
  }
  if(!stasis||!transformed)horizon(g,s,disk,phase,1,sun?11:6);
 }
 g.restore();
}
