import {drawDaybreakCast,drawFinaleWings} from './auralisWings.js?v=7';
import {drawDaybreakGuard} from './daybreakFx.js?v=7';
import {drawIceField,frostRadius,drawFrostStorm,drawFreeze,drawBloom,drawAccents} from './castArts.js?v=5';
import {makeRifts,drawRiftField,drawWakeGates,fracture} from './aetherRifts.js';
import {makeArray,drawArray} from './eventideArt.js';
import {aetherTilt,aetherRadius,aetherShadowRadius} from './aetherArt.js?v=9';
import {drawEmberCast} from './emberFx.js';
import {drawPrismCast} from './prismFx.js?v=14';
import {drawCrimsonCast} from './crimsonFx.js?v=3';
import {coreSpriteFrame} from './pixelSprites.js?v=29';
import {coreSlots} from './coreMedia.js?v=38';

// Original two-tone pixel motifs. Bake once before the first room. Each row is
// a pair of masks for the colored silhouette and its bright inner facets.
const art={
 frost:[
  '      #      ',
  '     +#+     ',
  '    +###+    ',
  '   ++##  +   ',
  '  + ##   ++  ',
  '  +##    ++  ',
  '  +#    +++  ',
  '   +   +++   ',
  '   +#  ++    ',
  '    +#+ +    ',
  '     +#+     ',
  '      +      '],
 flash:[
  '       ++++# ',
  '      +###+  ',
  '     +##++   ',
  '    +##++    ',
  '   +##++     ',
  '  +####++++  ',
  ' +++++###+   ',
  '     +##+    ',
  '    +##+     ',
  '   +##+      ',
  '  +#+        ',
  '  +          '],
 nature:[
  '           + ',
  '      ++++++ ',
  '    ++####++ ',
  '   +###  +++ ',
  '  +##   +#++ ',
  ' +##   +#++  ',
  ' +#   # +++  ',
  ' +#  #  ++   ',
  ' +# # +++    ',
  '  +#+++      ',
  '  +          ',
  ' +           '],
 elemental:[
  '      #      ',
  '    +###+    ',
  '  +### +#++  ',
  ' +## +++ +++ ',
  ' ++ ++ ++ ++ ',
  ' ++ + # + ++ ',
  ' ++ +   + ++ ',
  ' ++  +++  ++ ',
  '  ++     ++  ',
  '   ++   ++   ',
  '     +++     ',
  '      +      '],
 vengeance:[
  '         +   ',
  '       +#    ',
  '     +##     ',
  '   ++##      ',
  '  +###       ',
  ' +###  +#    ',
  ' +##  +#     ',
  ' +##++       ',
  ' +##+    +++ ',
  '  +#######   ',
  '   +++++     ',
  '   +         '],
 remielle:[
  '          ++#',
  '      +#####+',
  '   ++######+ ',
  '  +####++++  ',
  ' +###   +##+ ',
  ' +########+  ',
  ' +##+++++    ',
  ' +#+  +##    ',
  ' +####++     ',
  ' +#+++       ',
  ' +           ',
  '+            '],
 nova:[
  '      +      ',
  '     +#      ',
  '    +##+++   ',
  '   +#+   ++  ',
  '  +#+     +  ',
  '  ++      +++',
  '+++      ++  ',
  '  +     +#+  ',
  '  ++   +#+   ',
  '   ++++#+    ',
  '      #+     ',
  '      +      ']
};
const prism=['#ff8153','#74e9ff','#ffe064','#76ff9c'];
const tau=Math.PI*2;

// Each pair of atlas rows contains four emblems followed by their moving parts.
export function buildAbilitySprites(cores,atlas,lens,flame){
 const sprites=new Map();
 for(const {id,color} of cores){
  if(id==='ember'){
   sprites.set(id,{image:flame,color});
   continue;
  }
  const rows=art[id];
  if(!rows)continue;
  if(atlas){
   const slot=coreSlots.indexOf(id);
   sprites.set(id,{image:atlas,color,sx:slot%4*128,sy:slot<4?0:256});
   continue;
  }
  const image=document.createElement('canvas');
  const palette=id==='elemental'?prism:[color];
  image.width=palette.length*16;
  image.height=16;
  const g=image.getContext('2d');
  palette.forEach((tint,i)=>{
   rows.forEach((row,y)=>{
    for(let x=0;x<row.length;x++){
     if(row[x]===' ')continue;
     g.fillStyle=row[x]==='#'?'#fffdee':tint;
     g.fillRect(16*i+1+x,2+y,1,1);
    }
   });
  });
  sprites.set(id,{image,color});
 }
 if(lens&&sprites.has('nova')){
  Object.assign(sprites.get('nova'),{lens,rifts:makeRifts(lens.ownerDocument),array:makeArray(lens)});
 }
 return sprites;
}

// The size, lifetime and shape follow the live ability. No visual feeds back
// into targeting, cooldowns or collision, even when the optional atlas fails.
export function emberRadius(player){
 return 90+(player.skillLevel||0)*15+(player.emberSkillRelic||0)*8;
}

const clamp=v=>Math.max(0,Math.min(1,v));
const ease=v=>1-(1-clamp(v))**3;
const goldenAngle=2.399963;
const skillDuration=.74,ultimateDuration=1.24;

// The same draw path supports both the full-color sheet and the small baked
// masks. Local coordinates let each cast follow its own center in world space.
function stamp(g,s,detail,x,y,size,angle,alpha){
 if(alpha<=0||size<1)return;
 g.save();
 g.translate(x,y);
 if(angle)g.rotate(angle);
 g.globalAlpha*=clamp(alpha);
 const half=size*.5;
 if(s.sx===undefined)g.drawImage(s.image,0,0,16,16,-half,-half,size,size);
 else g.drawImage(s.image,s.sx,s.sy+(detail?128:0),128,128,-half,-half,size,size);
 g.restore();
}

function rim(g,r,color,width,alpha){
 g.save();
 g.globalAlpha*=alpha;
 g.strokeStyle=color;
 g.lineWidth=width;
 g.beginPath();
 g.arc(0,0,r,0,tau);
 g.stroke();
 g.restore();
}

function glint(g,x,y,n,color){
 g.fillStyle=color;
 g.fillRect(Math.round(x-n),Math.round(y-1),2*n,2);
 g.fillRect(Math.round(x-1),Math.round(y-n*1.5),2,n*3);
 g.fillStyle='#fffdf0';
 g.fillRect(Math.round(x-1),Math.round(y-1),2,2);
}

// Bright leading tips, short segmented tails. All phases use simulated time,
// so pausing a cast also pauses the motes already in flight.
function sparks(g,s,u,r,count,inward){
 g.save();
 for(let i=0;i<count;i++){
  const age=inward?(u*2.4+i*.163)%1:clamp((u-(i%5)*.032)*1.24);
  const a=i*goldenAngle+(inward?age*1.1:0);
  const length=r*(.56+.44*(i%7)/6);
  const d=(inward?1-age*age:ease(age))*length;
  const x=Math.cos(a),y=Math.sin(a);
  const stride=(inward?1:-1)*(.012*length+1);
  g.globalAlpha=clamp(Math.sin(age*Math.PI))*.83;
  g.fillStyle=i%3?s.color:'#ffdfaf';
  for(let j=3;j>0;j--){
   g.fillRect(Math.round(x*(d+stride*j)),Math.round(y*(d+stride*j)),2,2);
  }
  if(i%4===0)glint(g,x*d,y*d,4,s.color);
  else{
   g.fillStyle='#fff';
   g.fillRect(Math.round(x*d),Math.round(y*d),2,2);
  }
 }
 g.restore();
}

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
export function drawSunFace(g,s,fx,v){
 const r=sunSize(fx);
 if(s.lens){
  g.save();g.translate(fx.x,fx.y);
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

function horizon(g,s,r,t,alpha,streams){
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

function chargeSun(g,s,u,scale){
 const t=1.7*u,opening=ease(u*2.4),pinch=ease((u-.8)*5);
 const r=scale*(12+44*opening)*(1-.78*pinch);
 if(!s.lens){
  stamp(g,s,false,0,0,r*7.3,-t*.96,.52*opening);
  stamp(g,s,false,0,0,r*5.4,t*.57,.35*opening);
 }
 if(s.rifts)drawRiftField(g,s.rifts,scale*(335-132*opening)*(1-pinch),t,true,u,false);
 infall(g,t+u*u,scale*327,r,36,opening);
 jets(g,t,r,scale*(90+180*u),opening);
 horizon(g,s,r,t*1.4,.94,10);
}

function releaseSun(g,s,u,r,large,vfx){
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
  const a=tau*(i/40-.25),long=i%5===0;
  g.save();g.rotate(a);
  g.globalAlpha=i/40<left?.88:.2;
  g.fillStyle=long?'#fffae1':'#dace7d';
  g.fillRect(r-(long?11:6),-1,long?9:4,2);
  g.restore();
 }
 if(!reduced){
  const a=tau*(left-.25);
  glint(g,Math.cos(a)*r,Math.sin(a)*r,4,'#e9df94');
 }
 g.restore();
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

function gravity(g,s,p,fx,t,reduced,transformed){
 const sun=fx.type==='aetherBlackSun',collapse=fx.type==='aetherCollapse';
 if(!collapse&&!sun&&fx.type!=='aetherStasis'&&fx.type!=='aetherWell'&&fx.type!=='aetherUltWell')return;
 if(fx.phase==='collapse'||fx.life<=0)return;
 const r=fx.radius*(sun?1+(p.aetherBlackSunRadiusBonus||0):1);
 g.save();
 g.translate(fx.x-p.x,fx.y-p.y);
 if(collapse){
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
  if((sun||stasis&&!transformed)&&s.rifts)drawRiftField(g,s.rifts,r,phase,sun,power,reduced);
  if(fx.weaponEnhanced&&s.array)drawArray(g,s.array.frame,fx,reduced);
  if(!reduced){
   if(moving&&Number.isFinite(fx.vx))wake(g,s,fx,disk,phase);
   if(!stasis)infall(g,phase,r,disk,sun?36:18,.85);
   if(sun)jets(g,phase,disk,70+power*72,.55+power*.3);
   for(let i=0;i<6;i++){
    const a=phase*.34+i*tau/6;
    glint(g,Math.cos(a)*r,Math.sin(a)*r,2,paleGold);
   }
  }
  if(!stasis||!transformed)horizon(g,s,disk,phase,1,sun?11:6);
 }
 g.restore();
}

// Small conductor tips follow current around an open circuit. Fold the
// charge into the player, then unwind the release from the cast position.
function circuit(g,s,r,count,phase,alpha,power){
 g.save();
 g.globalAlpha*=alpha;
 for(let i=0;i<count;i++){
  const a=phase+i*tau/count;
  const length=(.58+.15*Math.sin(3*phase+i))*tau/count;
  const x=r*Math.cos(a),y=r*Math.sin(a);
  g.beginPath();
  g.arc(0,0,r,a-length,a);
  g.strokeStyle='#ffb22350';g.lineWidth=4;g.stroke();
  g.strokeStyle=i%2?'#fff8ba':'#ffcf35';g.lineWidth=1.3;g.stroke();
  // A branching filament skips across the gap between neighboring rails.
  const gap=(.42-.15*Math.sin(3*phase+(i+1)%count))*tau/count;
  g.beginPath();g.moveTo(x,y);
  for(let j=1;j<=6;j++){
   const b=a+gap*j/6;
   const offset=j===6?0:power*Math.sin(3*phase+j*4+i);
   g.lineTo(Math.cos(b)*(r+offset),Math.sin(b)*(r+offset));
  }
  g.strokeStyle='#fff8cfac';g.lineWidth=1;g.stroke();
  glint(g,x,y,2.5,s.color);
 }
 g.restore();
}

function flashPulse(g,s,v,u,r,large,charging=false){
 const energy=charging?ease(u*3):clamp((1-u)*1.65);
 const phase=charging?u*3+5*u*u:ease(u)*2.4;
 const front=charging?18+r*(1-u*u):15+r*ease(u*.87);
 const count=large?6:3;
 if(!charging){
  const halo=large?162:94;
  v.glow(g,'flash',0,0,halo,halo,.56*energy);
 }
 circuit(g,s,front,count,phase,energy,large?8:4);
 if(large)circuit(g,s,front*.74,3,-phase,energy*.68,5);
 sparks(g,s,u,r*(charging?1.55:1.16),large?28:12,charging);
 for(let i=0;i<count;i++){
  const a=phase+i*tau/count;
  const d=front+(large?7:4)*Math.sin(8*u+i);
  const x=Math.cos(a)*d,y=Math.sin(a)*d;
  const size=(large?31:22)*(.8+.2*Math.cos(7*u+i));
  stamp(g,s,i%2!==0,x,y,size,a+Math.PI/2,energy*.88);
  if(!large||i%2)continue;
  // Three live channels wind inward, then detach from the widening ring.
  const strength=energy*(charging ? .42+.48*u : clamp(1-2*u));
  if(strength<=0)continue;
  g.save();
  g.globalAlpha*=strength;
  g.beginPath();g.moveTo(x,y);
  for(let j=1;j<=12;j++){
   const f=j/12,b=a-f*.67;
   const span=d*(1-f)+f*14+Math.sin(j*4.3+u*26)*7;
   g.lineTo(span*Math.cos(b),span*Math.sin(b));
  }
  g.strokeStyle='#ffae2655';g.lineWidth=5;g.stroke();
  g.strokeStyle='#fffab4';g.lineWidth=1.45;g.stroke();
  if(charging){
   // Stagger the three pulses and taper each one at both terminals.
   const f=(u*3+i/6)%1,b=a-f*.67;
   const span=d*(1-f)+f*14;
   const px=span*Math.cos(b),py=span*Math.sin(b);
   g.globalAlpha*=Math.sin(f*Math.PI);
   v.glow(g,'flash',px,py,48,48,.9);
   glint(g,px,py,5,'#bcf6ff');
  }
  g.restore();
 }
}

function thunderfield(g,s,p,v){
 if(!(p.flashFieldTimer>0))return;
 const level=clamp(p.flashFieldTimer*3);
 if(v.reduced){
  rim(g,29,s.color,1.2,.6*level);
  return;
 }
 // The strike resets this timer. Its afterglow follows haste upgrades.
 const pulse=clamp((p.flashFieldTick||0)*(p.flashQSpeed||1)/.62)**4;
 circuit(g,s,30+6*pulse,3,-v.time*2,level*(.67+.28*pulse),2+3*pulse);
 v.glow(g,'flash',0,0,88,88,level*(.3+.45*pulse));
}

function lingering(g,s,id,p,t,reduced,fxs,v){
 if(id==='frost'){
  if(p.frostEmpowerTimer>0)drawIceField(g,p,v);
  for(const fx of fxs){
   if(fx.type!=='frostShatter')continue;
   const u=1-fx.life/fx.max;
   const x=fx.x-p.x,y=fx.y-p.y;
   stamp(g,s,false,x,y,reduced?100:84+48*u,reduced?0:-u,1-u);
   if(!reduced){
    drawFreeze(g,fx,p);
    for(let i=0;i<12;i++){
     const a=i*tau/12,d=ease(u)*fx.radius;
     stamp(g,s,true,x+Math.cos(a)*d,y+Math.sin(a)*d,74,a+Math.PI/2,1-u);
    }
   }
  }
 }
 if(id==='frost'&&p.frostStormTimer>0){
  if(!reduced)drawFrostStorm(g,p,v);
  // These are also the six collision centers used by the storm.
  for(let i=0;i<6;i++){
   const a=(p.frostIcicleAngle||0)+i*Math.PI/3;
   stamp(g,s,true,Math.cos(a)*82,Math.sin(a)*62,reduced?46:28,a+Math.PI/2,reduced?1:.54);
  }
 }
 if(id==='nova'){
  const sun=fxs.some(f=>f.type==='aetherBlackSun'&&f.life>0);
  for(const fx of fxs)gravity(g,s,p,fx,t,reduced,sun);
 }
 let count=0;
 if(id==='frost'&&p.frostEmpowerTimer>0)count=3;
 if(id==='nature'&&p.natureUltBuffTimer>0)count=4;
 if(id==='remielle')drawDaybreakGuard(g,p,v);
 for(let i=0;i<count;i++){
  const a=i*tau/count+t*1.7;
  const r=35+4*Math.sin(4*t+i);
  stamp(g,s,true,Math.cos(a)*r,Math.sin(a)*r*.85,28,a+Math.PI/2,.8);
 }
}

export function drawAbilities(g,sprites,id,p,v,cinematic,fxs=[],width=0,height=0){
 const s=sprites.get(id);
 if(!s||!p)return;
 const e=v.skillCast?(v.time-v.skillCast.start)/skillDuration:1;
 const q=v.ultimateCast?(v.time-v.ultimateCast.start)/ultimateDuration:1;
 const reduced=v.reduced;
 const wingScale=width&&height?Math.min(1,width/672,height/480):1;
 const scale=width&&height?Math.min(1,Math.min(width,height)/530):1;
 g.save();
 g.imageSmoothingEnabled=false;
 g.shadowBlur=0;
 if(cinematic&&!reduced){
  g.save();
  g.globalAlpha*=.38*Math.sin(Math.PI*clamp(cinematic.timer/cinematic.duration));
  g.fillStyle='#04031a';
  g.fillRect(0,0,width,height);
  g.restore();
 }
 g.translate(p.x,p.y);
 if(id!=='frost'&&id!=='nature'&&id!=='remielle')drawAccents(g,id,p,v,cinematic,e,q,scale,emberRadius(p));
 if(id==='ember'){
  drawEmberCast(g,s.image,p,v,cinematic,e,q,scale,emberRadius(p),rim);
  g.restore();
  return;
 }
 if(id==='elemental'){
  drawPrismCast(g,p,v,cinematic,e,q,scale,s,stamp);
  g.restore();
  return;
 }
 if(id==='vengeance'){
  drawCrimsonCast(g,p,v,cinematic,e,q,scale,s,stamp);
  g.restore();
  return;
 }
 if(id==='flash'){
  g.imageSmoothingEnabled=true;
  thunderfield(g,s,p,v);
 }
 else lingering(g,s,id,p,reduced?0:v.time,reduced,fxs,v);
 if(reduced){
  if(id==='remielle'&&(cinematic||q<1)){
   g.save();
   if(!cinematic)g.translate(v.ultimateCast.x-p.x,v.ultimateCast.y-p.y);
   if(!cinematic)g.globalAlpha*=1-q;
   drawFinaleWings(g,s,v,stamp,0,wingScale);
   stamp(g,s,false,0,0,58,0,.58);
   g.restore();
  }else if(id==='remielle'&&e<1){
   drawDaybreakCast(g,s,v,e,scale,stamp);
  }else if(id==='nova'&&s.lens){
   if(cinematic)horizon(g,s,32*scale,0,1,7);
  }else if(cinematic||q<1||e<1){
   const size=id==='flash'?38:cinematic||q<1?126:90;
   stamp(g,s,id==='nova'&&!!cinematic,0,id==='flash'?-42:-25,size,0,cinematic ? .55 : .72*(1-Math.min(e,q)));
  }
 }else if(cinematic){
  const u=clamp(1-cinematic.timer/cinematic.duration);
  const diameter=scale*(195+180*ease(u*2)+20*Math.sin(15*u));
  v.glow(g,id,0,0,diameter,diameter,clamp(u*4)*.73);
  if(id==='flash')flashPulse(g,s,v,u,164*scale,true,true);
  else if(id==='remielle')drawFinaleWings(g,s,v,stamp,u-1,wingScale);
  else if(id==='nova')chargeSun(g,s,u,scale);
  else drawBloom(g,s,id,u,154*scale,true,true,v,stamp);
 }else{
  if(e<1){
   if(id==='flash')flashPulse(g,s,v,e,74*scale,false);
   else if(id==='remielle')drawDaybreakCast(g,s,v,e,scale,stamp);
   else if(id==='nova')releaseSun(g,s,e,(142+(p.skillLevel||0)*10)*(1+(p.aetherWellRadiusBonus||0)),false,v);
   else drawBloom(g,s,id,e,id==='frost'?frostRadius(p):105*scale,false,false,v,stamp);
  }
  if(q<1){
   g.translate(v.ultimateCast.x-p.x,v.ultimateCast.y-p.y);
   if(id==='flash')flashPulse(g,s,v,q,Math.min(245*scale,v.ultimateCast.range),true);
   else if(id==='remielle')drawFinaleWings(g,s,v,stamp,q,wingScale);
   else if(id==='nova'){
    const sun=fxs.find(f=>f.type==='aetherBlackSun');
    const range=sun?sun.radius*(1+(p.aetherBlackSunRadiusBonus||0)):v.ultimateCast.range;
    releaseSun(g,s,q,range,true,v);
   }
   else drawBloom(g,s,id,q,Math.min(v.ultimateCast.range,320*scale),true,false,v,stamp);
  }
 }
 g.restore();
}
