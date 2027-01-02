import {drawDaybreakCast,drawFinaleWings} from './cores/auralis/auralisWings.js?v=17';
import {drawDaybreakGuard} from './cores/auralis/daybreakFx.js?v=17';
import {drawCorvusCast} from './cores/corvusFx.js?v=17';
import {drawFrostCast} from './cores/frostFx.js?v=12';
import {drawBloom,drawAccents,frostRadius} from './effects/castArts.js?v=18';
import {makeRifts} from './cores/aether/aetherRifts.js';
import {horizon,chargeSun,releaseSun,gravity} from './cores/aether/gravity.js?v=17';
export {drawSunFace} from './cores/aether/gravity.js?v=17';
import {clamp,ease,stamp,rim,glint,sparks} from './effects/castPrimitives.js';
import {drawEmberCast} from './cores/ember/emberFx.js?v=2';
import {drawPrismCast} from './cores/prism/prismFx.js?v=31';
import {drawCrimsonCast} from './cores/crimson/crimsonFx.js?v=7';
import {coreSlots} from './coreMedia.js?v=60';

// Original two-tone pixel motifs. Bake once before the first room. Each row is
// a pair of masks for the colored silhouette and its bright inner facets.
const art={
 corvus:[
  '      +      ',
  '     +#+     ',
  '    + # +    ',
  '   +  #  +   ',
  '  +  +#+  +  ',
  ' +++#####+++ ',
  '  +  +#+  +  ',
  '   +  #  +   ',
  '    + # +    ',
  '     +#+     ',
  '      +      '
 ],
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
export function buildAbilitySprites(cores,atlas,lens,flame,doc=globalThis.document){
 const sprites=new Map();
 for(const {id,color} of cores){
  if(id==='ember'){
   sprites.set(id,{image:flame,color});
   continue;
  }
  const rows=art[id];
  if(!rows)continue;
  if(atlas&&id!=='corvus'){
   const slot=coreSlots.indexOf(id);
   sprites.set(id,{image:atlas,color,sx:slot%4*128,sy:slot<4?0:256});
   continue;
  }
  const image=doc.createElement('canvas');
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

// Local effects need only a small patch around the pilot. Full casts
// can span the arena, and placed fields have their own world bounds.
export function abilityExtent(id,p,v,cinematic,fxs){
 if(cinematic||v.skillCast&&v.time-v.skillCast.start<skillDuration||
    v.ultimateCast&&v.time-v.ultimateCast.start<ultimateDuration)return Infinity;
 switch(id){
  case 'corvus':
   if(p.sovereign>0&&p.sideCannons)return 176;
   return p.sovereign>0||p.crows||p.sideCannons||p.skillActive>0?100:p.siphonTime>0?54:0;
  case 'vengeance':return p.vengeanceUltTimer>0?100:0;
  case 'ember':return p.skillActive>0?emberRadius(p)+64:0;
  case 'frost':
   if(fxs.some(f=>f.type==='frostShatter'))return Infinity;
   return Math.max(p.frostEmpowerTimer>0?frostRadius(p)+16:0,p.frostStormTimer>0?120:0);
  case 'flash':return p.flashFieldTimer>0?64:0;
  case 'nature':return p.natureUltBuffTimer>0?64:0;
  case 'elemental':return p.elementalEmpowerTimer>0?64:0;
  case 'remielle':return p.skillActive>0||p.skillShield>0?80:0;
  case 'nova':return fxs.some(f=>gravityEffects.has(f.type))?Infinity:0;
  default:return 0;
 }
}

const gravityEffects=new Set(['aetherBlackSun','aetherStasis','aetherCollapse','aetherWell','aetherUltWell']);

// Small conductor tips follow current around an open circuit. Fold the
// charge into the player, then unwind the release around them.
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
 if(id==='nova'){
  const sun=fxs.some(f=>f.type==='aetherBlackSun'&&f.life>0);
  for(const fx of fxs)gravity(g,s,p,fx,t,reduced,sun);
 }
 const count=id==='nature'&&p.natureUltBuffTimer>0?4:0;
 if(id==='remielle')drawDaybreakGuard(g,p,v);
 for(let i=0;i<count;i++){
  const a=i*tau/count+t*1.7;
  const r=35+4*Math.sin(4*t+i);
  stamp(g,s,true,Math.cos(a)*r,Math.sin(a)*r*.85,28,a+Math.PI/2,.8);
 }
}

export function drawAbilities(g,sprites,id,p,v,cinematic,fxs=[],width=0,height=0,crystals=[]){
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
 // Both charge and release follow the live pilot. Only independent
 // fields and impacts need a conversion from arena coordinates.
 g.translate(p.x,p.y);
 if(id==='corvus'){
  drawCorvusCast(g,s,p,v,cinematic,e,q,scale);
  g.restore();
  return;
 }
 if(id==='frost'){
  drawFrostCast(g,s,p,v,cinematic,e,q,scale,fxs);
  g.restore();
  return;
 }
 if(id==='vengeance'){
  drawCrimsonCast(g,p,v,cinematic,e,q,Math.min(scale,wingScale),s,stamp);
  g.restore();
  return;
 }
 // Black Sun already draws its own polar jets throughout charge and release.
 if(id!=='nature'&&id!=='remielle'&&!(id==='nova'&&(cinematic||q<1)))drawAccents(g,id,v,cinematic,e,q,scale,emberRadius(p));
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
 if(id==='flash'){
  g.imageSmoothingEnabled=true;
  thunderfield(g,s,p,v);
 }
 else lingering(g,s,id,p,reduced?0:v.time,reduced,fxs,v);
 // Let the wings settle into a smaller pose until the last Finale crystal
 // expires. Daybreak uses the same wing layer, so give its cast priority.
 let finaleLife=0;
 if(id==='remielle'&&!cinematic){
  for(const f of crystals){
   if(f.fromUltimate&&!f.hit&&f.life>finaleLife)finaleLife=f.life;
  }
  if(finaleLife&&q>=1&&e>=1)drawFinaleWings(g,s,v,stamp,1,wingScale,finaleLife);
 }
 if(reduced){
  if(id==='remielle'&&(cinematic||q<1)){
   g.save();
   drawFinaleWings(g,s,v,stamp,cinematic?0:q,wingScale,finaleLife);
   stamp(g,s,false,0,0,58,0,.58*(cinematic?1:1-q));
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
   else drawBloom(g,s,id,e,105*scale,false,false,v,stamp);
  }
  if(q<1){
   if(id==='flash')flashPulse(g,s,v,q,Math.min(245*scale,v.ultimateCast.range),true);
   else if(id==='remielle')drawFinaleWings(g,s,v,stamp,q,wingScale,finaleLife);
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
