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

export function buildAbilitySprites(cores){
 const sprites=new Map();
 for(const {id,color} of cores){
  const rows=art[id];
  if(!rows)continue;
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

function drawOrbit(g,sprite,id,x,y,radius,angle,count,size,alpha){
 g.save();
 g.translate(x,y);
 g.globalAlpha*=alpha;
 for(let i=0;i<count;i++){
  const a=angle+i*tau/count;
  g.save();
  g.translate(Math.round(radius*Math.cos(a)),Math.round(radius*Math.sin(a)));
  if(id!=='ember')g.rotate(a+(id==='frost'?Math.PI/2:id==='nature'?Math.PI/4:0));
  const tile=id==='elemental'?i%prism.length:0;
  g.drawImage(sprite.image,tile*16,0,16,16,-size/2,-size/2,size,size);
  g.restore();
 }
 g.restore();
}

function arc(g,color,radius,start,span,width,opacity){
 g.save();
 g.strokeStyle=color;
 g.globalAlpha*=opacity;
 g.lineWidth=width;
 g.beginPath();
 g.arc(0,0,radius,start,start+span);
 g.stroke();
 g.restore();
}

// The charge contracts during the existing ultimate cinematic. On release a
// second wave travels out from the point of impact and leaves the center clear.
function drawWave(g,sprite,id,x,y,u,range,ultimate,charging,reduced){
 const travel=reduced ? .38 : charging?1-u:1-(1-u)**3;
 const radius=26+range*travel;
 const angle=reduced?0:u*(charging?-2.1:1.1);
 const count=id==='elemental'?(ultimate?10:5):ultimate?12:6;
 const fade=reduced ? .55 : charging ? .58+.35*u : 1-u*u;
 g.save();
 g.translate(x,y);
 g.globalAlpha*=fade;
 for(let i=0;i<count;i++){
  const a=angle+i*tau/count;
  const tint=id==='elemental'?prism[i%5]:sprite.color;
  if(id==='flash'){
   // A broken bolt connects each pair of sparks.
   g.save();
   g.rotate(a);
   g.strokeStyle=tint;
   g.lineWidth=2;
   g.beginPath();
   g.moveTo(radius,0);
   g.lineTo(radius*.79,radius*.12);
   g.lineTo(radius*.94,radius*.19);
   g.lineTo(radius*.72,radius*.33);
   g.stroke();
   g.restore();
  }else{
   arc(g,tint,radius,a,.76*tau/count,ultimate?3:2,.8);
  }
  arc(g,'#fffceb',radius-3,a,.32*tau/count,1,.92);
  if(ultimate){
   arc(g,tint,radius*.77,-a,.34,2,.57);
   g.save();
   g.rotate(a);
   g.fillStyle=tint;
   g.fillRect(radius*.78,-1,Math.min(24,radius*.14),2);
   g.fillStyle='#fffbe1';
   g.fillRect(radius+4,-1,3,3);
   g.restore();
  }
 }
 drawOrbit(g,sprite,id,0,0,radius,angle,count,ultimate?24:18,1);
 g.restore();
}

export function drawAbilities(g,sprites,id,player,visuals,cinematic){
 const sprite=sprites.get(id);
 if(!sprite)return;
 const {x,y}=player;
 const {time,reduced,skillCast,ultimateCast}=visuals;
 const t=reduced?0:time;
 g.save();
 g.imageSmoothingEnabled=false;
 g.shadowBlur=0;
 if(cinematic){
  const u=Math.min(1,1-cinematic.timer/cinematic.duration);
  drawWave(g,sprite,id,x,y,u,106,true,true,reduced);
 }
 if(skillCast&&time-skillCast.start<.68){
  drawWave(g,sprite,id,x,y,(time-skillCast.start)/.68,54,false,false,reduced);
 }
 if(ultimateCast&&time-ultimateCast.start<1.15){
  drawWave(g,sprite,id,ultimateCast.x,ultimateCast.y,(time-ultimateCast.start)/1.15,ultimateCast.range-26,true,false,reduced);
 }
 if(id==='ember'&&player.skillActive>0){
  const r=emberRadius(player),pulse=reduced?0:Math.max(0,player.skillRingTick/.48);
  g.save();
  g.translate(x,y);
  arc(g,'#ff6328',r,0,tau,6,.21);
  arc(g,'#ffb45d',r,0,tau,2,.78);
  if(pulse)arc(g,'#ffbb52',r*(1-pulse),0,tau,2,.58*pulse);
  g.restore();
  drawOrbit(g,sprite,id,x,y,r,t*.64,16,18,.96);
 }else if(id==='remielle'&&player.skillActive>0){
  const r=player.r+24;
  g.save();
  g.translate(x,y);
  for(let i=0;i<2;i++){
   const a=t*1.8+i*Math.PI;
   arc(g,sprite.color,r,a,2.25,3,.8);
   arc(g,'#fff3fc',r-4,a+.7,1.2,1,.8);
  }
  g.restore();
  drawOrbit(g,sprite,id,x,y,r,t*1.8,2,24,1);
 }else if(id==='elemental'&&player.elementalEmpowerTimer>0){
  drawOrbit(g,sprite,id,x,y,34,t*1.45,5,16,.95);
 }else if(id==='vengeance'&&player.bloodlettingTimer>0){
  drawOrbit(g,sprite,id,x,y,35,-t*1.8,3,22,.94);
 }else if(id==='flash'&&player.flashFieldTimer>0){
  drawOrbit(g,sprite,id,x,y,48,t*1.9,4,20,.95);
 }else if(id==='nature'&&player.natureUltBuffTimer>0){
  drawOrbit(g,sprite,id,x,y,42,t,6,18,.95);
 }
 g.restore();
}
