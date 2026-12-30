import {COMPANION_BY_ID} from '../../data/companions.js?v=2';

const echoPink=COMPANION_BY_ID.echo.color;
// Render companion abilities from small pixel masks. The sprites are made
// once at boot and don't depend on either of the optional combat atlases.
const masks={
 heal:['   ++   ','  +##+  ',' ++##++ ','+######+','+######+',' ++##++ ','  +##+  ','   ++   '],
 feather:['       #','     +##','   +###+','  +##++ ',' +###+  ',' ##++   ',' #+     ','+       '],
 shard:['      + ','   ++++ ',' ++###+ ','++######','++##++++',' ++#++  ','   ++   ','        '],
 shield:['  ####  ','##++++##','#+####+#','#+#++#+#',' +#++#+ ',' +#++#+ ','  +##+  ','   ++   '],
 fault:['   ##   ','  #++#  ',' #+  +# ','#+ ## +#','  #++#  ',' #+  +# ','#+    +#','        '],
 wave:['     #  ','  +  #  ','  #  # +','+ #+ # #','# #+ # #','  #  # +','  +  #  ','     #  '],
 mark:['#      #','+#    #+',' +#  #+ ','  +##+  ','  +##+  ',' +#  #+ ','+#    #+','#      #']
};
const colors={heal:'#ffad43',feather:'#ffda81',shard:'#ab70ff',shield:'#f99a3e',fault:'#ff9235',wave:echoPink,mark:'#db65ff'};
const tau=Math.PI*2;

export function buildCompanionSprites(){
 const sheet=document.createElement('canvas');
 sheet.width=Object.keys(masks).length*8;
 sheet.height=8;
 const g=sheet.getContext('2d'),tiles={};
 for(const [i,[name,rows]] of Object.entries(masks).entries()){
  tiles[name]=i*8;
  rows.forEach((row,y)=>{
   for(let x=0;x<8;x++){
    if(row[x]===' ')continue;
    g.fillStyle=row[x]==='#'?'#fffce4':colors[name];
    g.fillRect(i*8+x,y,1,1);
   }
  });
 }
 return {sheet,tiles};
}

// Use actual cast lifetimes. A missed shot or a heal at full health
// shouldn't light up the companion as if it had just landed an action.
const sources={
 companionSolaceHeal:'solace',companionSanctuary:'solace',
 companionRuinVolley:'ruin',companionJudgment:'ruin',
 companionBastionWave:'bastion',companionBarrierHit:'bastion',
 companionEchoPulse:'echo',companionEchoBurst:'echo'
};

export function drawCompanionAura(g,visuals,id,x,y,player,combat,fxList){
 const still=visuals.reduced,t=still?0:visuals.time;
 let flash=0;
 if(!still){
  for(const fx of fxList){
   if(sources[fx.type]===id&&fx.life>0&&fx.max>0){
    flash=Math.max(flash,Math.min(1,fx.life/fx.max)**2);
   }
  }
 }
 const sustained=id==='bastion'?player.companionBarrierHp>0:combat.signatureTimer>0;
 const light=.48+.1*Math.sin(t*3.6)+(sustained?.2:0)+.22*flash;
 const width=(id==='solace'?52:44)+(sustained?8:0)+10*flash;
 g.save();
 g.shadowBlur=0;
 g.translate(x,y);
 visuals.glow(g,id,0,0,width,width,light);
 g.globalAlpha=still?.58:light;
 if(id==='solace'){
  // Warm points of light lift away from the wings.
  for(let i=0;i<5;i++){
   const u=(t*.55+i*.2)%1;
   const dx=Math.round((i%2?1:-1)*(11+3*Math.sin(i*4+u*3)));
   const dy=Math.round(10-24*u);
   g.globalAlpha=light*Math.sin(Math.PI*u);
   g.fillStyle='#ffe18b';
   g.fillRect(dx-1,dy,3,1);g.fillRect(dx,dy-2,1,5);
   g.fillStyle='#fffdeb';g.fillRect(dx,dy,1,1);
  }
 }else if(id==='ruin'){
  // Three converging violet shards flare outward on each volley.
  for(let i=0;i<3;i++){
   const a=t*1.8+i*tau/3,r=12+flash*5;
   g.save();g.rotate(a);
   g.fillStyle='#b690ff';
   g.beginPath();g.moveTo(r-1,-5);g.lineTo(r+2,0);g.lineTo(r-1,3);g.closePath();g.fill();
   g.fillStyle='#fff0ff';g.fillRect(r,0,1.5,1.5);
   g.restore();
  }
 }else if(id==='bastion'){
  // The six armor segments close up when Bulwark is protecting the pilot.
  const r=13+flash*3,gap=sustained?.025:.18;
  g.strokeStyle=sustained?'#fff4c3':'#ffad48';g.lineWidth=sustained?2:1.5;
  g.beginPath();
  for(let i=0;i<6;i++){
   const a=i*tau/6+Math.PI/6;
   g.moveTo(r*Math.cos(a+gap),r*Math.sin(a+gap));
   g.lineTo(r*Math.cos(a+tau/6-gap),r*Math.sin(a+tau/6-gap));
  }
  g.stroke();
 }else if(id==='echo'){
  // Paired sound arcs propagate from either side of the resonator.
  g.strokeStyle=echoPink;g.lineWidth=1.4;
  for(let i=0;i<2;i++){
   const u=(t*1.05+.5*i)%1;
   g.globalAlpha=light*(1-u);
   const radius=11+u*7+flash*3;
   for(const side of [0,Math.PI]){
    g.beginPath();g.arc(0,0,radius,side-.6,side+.6);g.stroke();
   }
  }
 }
 g.restore();
}

function stamp(g,art,name,x,y,size,rotation=0){
 g.save();
 g.translate(Math.round(x),Math.round(y));
 if(rotation)g.rotate(rotation);
 g.drawImage(art.sheet,art.tiles[name],0,8,8,-size/2,-size/2,size,size);
 g.restore();
}

function ring(g,art,name,x,y,radius,count,angle,opacity,size){
 g.save();
 g.globalAlpha*=opacity;
 for(let i=0;i<count;i++){
  const a=angle+tau*i/count;
  stamp(g,art,name,x+Math.cos(a)*radius,y+Math.sin(a)*radius,size,
   name==='fault'?a+Math.PI/2:name==='shard'||name==='feather'?a:0);
 }
 g.restore();
}

function sonicWave(g,x,y,radius,alpha,phase){
 g.save();
 g.translate(x,y);
 g.globalAlpha*=alpha;
 for(let i=0;i<48;i++){
  const angle=tau*i/48;
  const r=radius+Math.sin(angle*8+phase)*3;
  g.fillStyle=i%3?echoPink:'#fff0f9';
  g.fillRect(Math.round(Math.cos(angle)*r)-1,Math.round(Math.sin(angle)*r)-1,3,3);
 }
 g.restore();
}

export function drawCompanionEffects(g,art,id,player,combat,fxList,enemies,well,now,reduced){
 g.save();
 g.imageSmoothingEnabled=false;
 const t=reduced?0:now/1000;
 // Persistent buffs travel with the pilot. A shockwave stays at its cast point.
 if(id==='bastion'&&player.companionBarrierHp>0){
  const r=player.r+20;
  g.strokeStyle='#ffbf62';g.lineWidth=2;
  g.beginPath();
  for(let i=0;i<6;i++){
   const angle=i*tau/6+t*.48;
   g.lineTo(player.x+r*Math.cos(angle),player.y+r*Math.sin(angle));
  }
  g.closePath();g.stroke();
  ring(g,art,'shield',player.x,player.y,r,6,t*.48,1,10);
 }
 if(id==='echo'&&combat.signatureTimer>0){
  ring(g,art,'wave',player.x,player.y,player.r+16,4,t*1.6,.9,10);
 }
 for(const fx of fxList){
  if(fx.life<=0)continue;
  const {x,y,radius,type}=fx;
  if(!type?.startsWith('companion'))continue;
  const fade=Math.min(1,fx.life/fx.max),u=reduced?.45:1-fade;
  const distance=radius*(1-(1-u)**3);
  const opacity=reduced?.6:Math.min(1,fade*2);
  switch(type){
   case 'companionSanctuary':
    ring(g,art,'feather',player.x,player.y,radius+Math.sin(t*5)*3,8,t*1.2,opacity,14);
    ring(g,art,'heal',player.x,player.y,radius*.72,4,-t,opacity,10);
    break;
   case 'companionSolaceHeal':
    ring(g,art,'heal',player.x,player.y-u*20,12+distance*.5,5,0,opacity,12);
    break;
   case 'companionBastionWave':
   case 'companionBarrierHit':
    ring(g,art,'fault',x,y,distance,type==='companionBastionWave'?16:8,0,opacity,16);
    ring(g,art,'fault',x,y,distance*.82,8,tau/16,opacity*.62,10);
    break;
   case 'companionRuinVolley':
   case 'companionRupture':
    ring(g,art,'shard',x,y,distance,6,u,opacity,10);
    break;
   case 'companionJudgment':
    ring(g,art,'shard',x,y,radius*(1-u),8,-u*1.4,opacity,18);
    g.globalAlpha=opacity;
    stamp(g,art,'mark',x,y,24+Math.round(u*18));
    g.globalAlpha=1;
    break;
   case 'companionEchoPulse':
   case 'companionEchoBurst':
    sonicWave(g,x,y,distance,opacity,t*12);
    if(type==='companionEchoBurst'){
     sonicWave(g,x,y,distance*.7,opacity*.85,-t*14);
     sonicWave(g,x,y,distance*.43,opacity*.7,t*14);
    }
    ring(g,art,'wave',x,y,distance,8,u*.36,opacity,14);
    break;
  }
 }
 for(const p of combat.projectiles){
  const angle=Math.atan2(p.target.y-p.y,p.target.x-p.x);
  if(!reduced){
   for(let i=1;i<=3;i++){
    g.globalAlpha=1-i*.22;
    stamp(g,art,'shard',p.x-i*6*Math.cos(angle),p.y-i*6*Math.sin(angle),10-i*2,angle);
   }
  }
  g.globalAlpha=1;
  stamp(g,art,'shard',p.x,p.y,14,angle);
 }
 function mark(target){
  if(!target||target.hp<=0)return;
  const x=target.x+(target.r||8)+6,y=target.y-5;
  if(target.companionDeathMarkUntil>now)stamp(g,art,'mark',x,y,10);
  if(target.echoMarkUntil>now)stamp(g,art,'wave',x,y,12);
 }
 for(const enemy of enemies)mark(enemy);
 mark(well);
 g.restore();
}
