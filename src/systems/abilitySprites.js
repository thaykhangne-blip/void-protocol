import {coreSlots} from './coreMedia.js?v=6';

// Original two-tone pixel motifs. Bake once before the first room. Each row is
// a pair of masks for the colored silhouette and its bright inner facets.
const art={
 ember:[
  '       +     ',
  '      +#     ',
  '     +##+    ',
  '  +  +# +    ',
  '  ++ +  ++ + ',
  ' +#++  +##++ ',
  ' +##  +###+  ',
  ' +#  ++ ###+ ',
  ' +# +#  +##+ ',
  '  +++    #+  ',
  '   +##  ++   ',
  '     +++     '],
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
const prism=['#ff8153','#74e9ff','#ffe064','#76ff9c','#e296ff'];
const tau=Math.PI*2;

// Each pair of atlas rows contains four emblems followed by their moving parts.
export function buildAbilitySprites(cores,atlas){
 const sprites=new Map();
 for(const {id,color} of cores){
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

function emblem(g,s,id,size,t,alpha,lift){
 // Wings rise from the pilot. Ice and prism facets spin in opposite directions.
 let angle=0,y=0;
 switch(id){
  case 'ember': y=-lift;angle=.075*Math.sin(5*t);break;
  case 'frost': angle=-t*.85;break;
  case 'flash': angle=.13*Math.sin(16*t);break;
  case 'nature': y=-lift*.42;break;
  case 'elemental': angle=t*1.45;break;
  case 'vengeance': y=-lift*.52;break;
  case 'remielle': y=-lift*.72;break;
  case 'nova': angle=-t*2.6;break;
 }
 stamp(g,s,false,0,y,size,angle,alpha);
}

// Different trajectories for each element, shared by the short skill and
// the larger, staggered waves of the ultimate. u is local to one wave.
function wave(g,s,id,u,r,large,vfx,second=false){
 const count=large?12:6;
 for(let i=0;i<count;i++){
  const v=clamp((u-.045*(i%3))*1.12);
  if(v<=0||v>=1)continue;
  const k=ease(v),fade=clamp((1-v)*2.1)*clamp(v*14);
  const lane=(i+.5)/count-.5;
  let a=i*tau/count+(second?Math.PI/count:0);
  let d=r*(.12+.88*k);
  let x,y,rotation,size=(large?112:58)*(1-.44*v);
  switch(id){
   case 'ember': {
    // Tongues of flame fan out, curl back and shed rising embers.
    a+=.48*v;
    x=Math.cos(a)*d;
    y=Math.sin(a)*d*.74-v*v*r*.32;
    rotation=.7*Math.cos(a)-.35;
    size*=1.1+.23*Math.sin(i+8*v);
    break;
   }
   case 'frost':
    a+=i%2?0:Math.PI/12;
    d*=i%2?1:.59;
    x=Math.cos(a)*d;y=Math.sin(a)*d;
    rotation=a+Math.PI/2;
    break;
   case 'flash': {
    // Strike the ground in successive columns rather than orbiting the core.
    const bolt=clamp(v*2.2-Math.abs(lane)*1.25);
    if(!bolt)continue;
    size*=1.65;
    x=lane*r*1.86;
    y=(i%2?.18:-.17)*r-size*.38-(1-bolt)*r*.65;
    rotation=lane*.65;
    if(bolt===1&&v<.68)glint(g,x,y+size*.4,5,s.color);
    break;
   }
   case 'nature':
    a+=k*1.08;
    x=Math.cos(a)*d*.79;y=Math.sin(a)*d*.79;
    rotation=a+2.06;
    size*=1.32;
    if(large&&v>.35)stamp(g,s,false,x,y,size*.61,0,fade*ease((v-.35)*3));
    break;
   case 'elemental':
    a+=v*.65;
    if(!large)d=r*(1-v);
    x=Math.cos(a)*d;y=Math.sin(a)*d;rotation=a+Math.PI/2;
    g.save();
    g.globalAlpha*=fade*.7;
    g.strokeStyle=prism[i%prism.length];
    g.lineWidth=2.4;
    g.beginPath();g.moveTo(x*.36,y*.36);g.lineTo(x,y);g.stroke();
    g.restore();
    break;
   case 'vengeance':
    a+=v*(i%2?2.7:-2.7);
    d*=i%2?.8:.54;
    x=Math.cos(a)*d;y=Math.sin(a)*d;
    rotation=a+Math.PI+(i%2?.85:-.85);
    size*=1.65;
    break;
   case 'remielle':
    x=lane*d*1.95+Math.sin(9*v+i)*18;
    y=r*(v*v-.58*Math.sin(v*Math.PI))+(i%3-1)*r*.2;
    rotation=lane*2+Math.sin(7*v+i);
    size*=.8;
    break;
   case 'nova':
    a-=v*3;
    d*=1-.88*v;
    x=Math.cos(a)*d;y=Math.sin(a)*d;rotation=a+.75;
    size*=1.34;
    break;
  }
  if(!second&&i%2===0)vfx.glow(g,id,x,y,size*1.43,size*1.43,fade*.56);
  if(large&&i%2===0)stamp(g,s,true,x*.88,y*.88,size*.94,rotation-.14,fade*.34);
  stamp(g,s,true,x,y,size,rotation,fade*.95);
 }
}

function charge(g,s,id,u,scale){
 const power=ease(u*2.3);
 const squeeze=ease((u-.81)/.19);
 const r=scale*(186-89*u+16*Math.sin(5*u))*(1-.83*squeeze);
 sparks(g,s,u,scale*320,42,true);
 for(let i=0;i<12;i++){
  const a=i*tau/12+u*(i%2?2.7:-2.7);
  const orbit=r*(i%2?.9:1.22);
  const x=Math.cos(a)*orbit,y=Math.sin(a)*orbit*.76;
  stamp(g,s,true,x,y,scale*(47+35*u),a-Math.PI/2,power*(i%2?.89:.55));
  if(i%2)glint(g,x,y,3,s.color);
 }
 const size=scale*(84+170*power+9*Math.sin(14*u))*(1-.72*squeeze);
 emblem(g,s,id,size,u*1.7,power,scale*48*power);
 glint(g,0,0,scale*(5+19*squeeze),s.color);
}

function release(g,s,id,u,r,large,vfx){
 const t=u*(large?ultimateDuration:skillDuration);
 const fade=clamp((1-u)*1.8);
 const size=(large?258:138)*(.45+.55*ease(u*4)+.32*u);
 if(large){
  sparks(g,s,u,r,48,false);
  if(u>.18)wave(g,s,id,(u-.18)/.82,r*.73,true,vfx,true);
 }else sparks(g,s,u,r*1.26,18,false);
 vfx.glow(g,id,0,0,size*1.65,size*1.58,fade*.85);
 wave(g,s,id,u,r,large,vfx);
 emblem(g,s,id,size,t,fade,(large?122:48)*ease(u*1.4));
 if(u<.32)glint(g,0,0,(1-u/.32)*(large?36:14),s.color);
}

function gravity(g,s,p,fx,t,reduced){
 const sun=fx.type==='aetherBlackSun';
 const collapse=fx.type==='aetherCollapse';
 if(!collapse&&!sun&&fx.type!=='aetherStasis'&&fx.type!=='aetherWell'&&fx.type!=='aetherUltWell')return;
 if(fx.phase==='collapse'||fx.life<=0)return;
 const r=fx.radius*(sun?1+(p.aetherBlackSunRadiusBonus||0):1);
 g.save();
 g.translate(fx.x-p.x,fx.y-p.y);
 if(collapse){
  const u=1-fx.life/fx.max;
  stamp(g,s,false,0,0,r*(reduced?1:2*(1-u)),reduced?0:-6*u,1-u);
  if(!reduced)sparks(g,s,u,r,24,false);
 }else{
  rim(g,r,'#e1a3ff',1.5,.52);
  stamp(g,s,false,0,0,r*1.9,-t*(sun?1.8:1.12),sun?.65:.51);
  if(!reduced){
   for(let i=0;i<7;i++){
    const v=(t*.6+i/7)%1,a=i*goldenAngle-v*4;
    const d=r*(1-v);
    stamp(g,s,true,Math.cos(a)*d,Math.sin(a)*d,r*.46,a+.8,Math.sin(Math.PI*v)*.8);
   }
  }
 }
 g.restore();
}

function lingering(g,s,id,p,t,reduced,fxs){
 if(id==='ember'&&p.skillActive>0){
  const r=emberRadius(p);
  const pulse=reduced?0:clamp((p.skillRingTick||0)/.48);
  rim(g,r,'#ff471b',6,.32+pulse*.36);
  rim(g,r,'#ffcd57',1.5,.9);
  for(let i=0;i<14;i++){
   const a=i*tau/14+t*.92;
   stamp(g,s,true,Math.cos(a)*r,Math.sin(a)*r,42+9*Math.sin(t*8+i)+9*pulse,a+2.64,.86);
  }
 }
 if(id==='frost'){
  for(const fx of fxs){
   if(fx.type!=='frostShatter')continue;
   const u=1-fx.life/fx.max;
   const x=fx.x-p.x,y=fx.y-p.y;
   stamp(g,s,false,x,y,reduced?100:155+125*u,reduced?0:-u,1-u);
   if(!reduced){
    for(let i=0;i<12;i++){
     const a=i*tau/12,d=ease(u)*fx.radius;
     stamp(g,s,true,x+Math.cos(a)*d,y+Math.sin(a)*d,74,a+Math.PI/2,1-u);
    }
   }
  }
 }
 if(id==='frost'&&p.frostStormTimer>0){
  // These are also the six collision centers used by the storm.
  for(let i=0;i<6;i++){
   const a=(p.frostIcicleAngle||0)+i*Math.PI/3;
   stamp(g,s,true,Math.cos(a)*82,Math.sin(a)*62,46,a+Math.PI/2,1);
  }
 }
 if(id==='nature'&&p.natureDrones){
  for(const drone of p.natureDrones){
   if(drone.empowerTimer>0)stamp(g,s,false,drone.x-p.x,drone.y-p.y,50,0,.65);
  }
 }
 if(id==='nova'||id==='flash'){
  for(const fx of fxs){
   if(id==='nova')gravity(g,s,p,fx,t,reduced);
   else if(fx.type==='thunderStrike')stamp(g,s,true,fx.x-p.x,fx.y-p.y-69,162,0,fx.life/fx.max);
  }
 }
 let count=0;
 if(id==='frost'&&p.frostEmpowerTimer>0)count=3;
 if(id==='flash'&&(p.flashFieldTimer>0||p.skillActive>0))count=p.flashFieldTimer>0?5:2;
 if(id==='nature'&&p.natureUltBuffTimer>0)count=4;
 if(id==='elemental'&&p.elementalEmpowerTimer>0)count=5;
 if(id==='vengeance'&&(p.bloodlettingTimer>0||p.vengeanceUltTimer>0))count=p.vengeanceUltTimer>0?4:2;
 if(id==='remielle'&&p.skillActive>0)count=4;
 for(let i=0;i<count;i++){
  const a=i*tau/count+t*(id==='vengeance'?3.8:1.7);
  const r=35+4*Math.sin(4*t+i);
  stamp(g,s,true,Math.cos(a)*r,Math.sin(a)*r*.85,id==='vengeance'?47:28,a+Math.PI/2,.8);
 }
}

export function drawAbilities(g,sprites,id,p,v,cinematic,fxs=[],width=0,height=0){
 const s=sprites.get(id);
 if(!s||!p)return;
 const e=v.skillCast?(v.time-v.skillCast.start)/skillDuration:1;
 const q=v.ultimateCast?(v.time-v.ultimateCast.start)/ultimateDuration:1;
 const reduced=v.reduced;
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
 lingering(g,s,id,p,reduced?0:v.time,reduced,fxs);
 if(reduced){
  if(cinematic||q<1||e<1)stamp(g,s,false,0,-25,cinematic||q<1?126:90,0,cinematic ? .55 : .72*(1-Math.min(e,q)));
 }else if(cinematic){
  const u=clamp(1-cinematic.timer/cinematic.duration);
  const diameter=scale*(195+180*ease(u*2)+20*Math.sin(15*u));
  v.glow(g,id,0,0,diameter,diameter,clamp(u*4)*.73);
  charge(g,s,id,u,scale);
 }else{
  if(e<1)release(g,s,id,e,id==='ember'?emberRadius(p):105,false,v);
  if(q<1){
   g.translate(v.ultimateCast.x-p.x,v.ultimateCast.y-p.y);
   release(g,s,id,q,v.ultimateCast.range,true,v);
  }
 }
 g.restore();
}
