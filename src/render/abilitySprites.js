import {drawDaybreakCast,drawFinaleWings} from './cores/auralis/auralisWings.js?v=7';
import {drawDaybreakGuard} from './cores/auralis/daybreakFx.js?v=7';
import {drawIceField,frostRadius,drawFrostStorm,drawFreeze,drawBloom,drawAccents} from './effects/castArts.js?v=5';
import {makeRifts} from './cores/aether/aetherRifts.js';
import {horizon,chargeSun,releaseSun,gravity} from './cores/aether/gravity.js';
export {drawSunFace} from './cores/aether/gravity.js';
import {clamp,ease,stamp,rim,glint,sparks} from './effects/castPrimitives.js';
import {drawEmberCast} from './cores/ember/emberFx.js';
import {drawPrismCast} from './cores/prism/prismFx.js?v=14';
import {drawCrimsonCast} from './cores/crimson/crimsonFx.js?v=3';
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
  Object.assign(sprites.get('nova'),{lens,rifts:makeRifts(lens.ownerDocument)});
 }
 return sprites;
}

// The size, lifetime and shape follow the live ability. No visual feeds back
// into targeting, cooldowns or collision, even when the optional atlas fails.
export function emberRadius(player){
 return 90+(player.skillLevel||0)*15+(player.emberSkillRelic||0)*8;
}

const skillDuration=.74,ultimateDuration=1.24;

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
 // Black Sun already draws its own polar jets throughout charge and release.
 if(id!=='frost'&&id!=='nature'&&id!=='remielle'&&!(id==='nova'&&(cinematic||q<1)))drawAccents(g,id,p,v,cinematic,e,q,scale,emberRadius(p));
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
