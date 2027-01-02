import {COMPANION_BY_ID} from '../../data/companions.js?v=8';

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
 companionSirenSignal:'siren',companionSirenRift:'siren',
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
 }else if(id==='siren'){
  signalHalo(g,t,flash,light);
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
 if(id==='siren'){
  sirenEffects(g,combat,fxList,enemies,well,reduced);
  g.restore();return;
 }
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

// Keep the bell and single lens readable if the optional equipment sheet fails.
export function drawSirenFallback(g,x,y){
 g.save();g.translate(x,y);
 g.fillStyle='#14234b';g.strokeStyle='#71faff';g.lineWidth=2;
 g.beginPath();g.arc(0,1,15,Math.PI,tau);g.lineTo(0,7);g.closePath();g.fill();g.stroke();
 g.fillStyle='#26dcea';g.fillRect(-7,-10,14,3);
 g.fillStyle='#fff';g.fillRect(-6,-10,4,2);
 for(const i of [-2,-1,1,2]){
  g.beginPath();g.moveTo(i*4,5);
  g.bezierCurveTo(i*6,10,i*2,12,i*4,19-Math.abs(i)*2);g.stroke();
 }
 g.fillStyle='#ff4ea9';g.strokeStyle='#ffe3fc';
 g.beginPath();g.arc(0,0,5,0,tau);g.fill();g.stroke();
 g.restore();
}

// Thin optical filaments sweep out in pairs. An order lights the tips pink.
function signalHalo(g,t,flash,light){
 const time=t*2.7;
 for(const side of [-1,1]){
  for(let i=0;i<2;i++){
   const u=(t*.73+i*.5)%1;
   const a=.25*Math.sin(time)+Math.PI*(side<0?1:0);
   g.globalAlpha=light*(1-u);
   g.strokeStyle=flash>.25?'#ff94dd':'#88f9ff';g.lineWidth=1.25;
   g.beginPath();g.arc(0,-1,11+u*5+flash*4,a-.48,a+.48);g.stroke();
   const x=Math.round(side*(5+i*4)+Math.sin(time+side+i)*2);
   const y=Math.round(11+i*3+Math.cos(time+i+side)*2);
   g.fillStyle='#bcffff';g.fillRect(x,y,1.5,2);
  }
 }
}

function signalEye(g,x,y,magenta,stacks){
 g.save();g.translate(Math.round(x),Math.round(y));
 g.fillStyle='#070d28';
 g.fillRect(-7,-2,14,5);g.fillRect(-4,-4,8,9);
 g.fillStyle=magenta?'#ff63c4':'#56edff';
 g.fillRect(-6,0,12,1);g.fillRect(-5,-1,10,3);g.fillRect(-3,-2,6,5);
 g.fillStyle='#270d46';g.fillRect(-2,-2,4,5);
 g.fillStyle='#fff';g.fillRect(-1,-2,2,4);
 for(let i=0;i<stacks;i++){
  g.fillStyle='#100f32';g.fillRect((1-stacks)*2+4*i-1,4,4,4);
  g.fillStyle='#c8aaff';g.fillRect((1-stacks)*2+4*i,5,2,2);
 }
 g.restore();
}

function signalTrace(g,x,y,tx,ty,u,color,split){
 const dx=tx-x,dy=ty-y,d=Math.hypot(dx,dy);
 if(d<1)return;
 g.save();g.translate(x,y);g.rotate(Math.atan2(dy,dx));
 const head=Math.min(1,u*1.5)*d,tail=Math.max(0,(u-.30)/.70)*d;
 g.globalAlpha=Math.sin(u*Math.PI);
 g.fillStyle=color;
 g.fillRect(tail,-1,head-tail,2);
 if(split){
  const n=Math.min(72,Math.ceil((head-tail)/3));
  for(let i=0;i<n;i++){
   const a=i/n;
   const h=Math.round(5*Math.sin(Math.PI*a)*Math.sin(14*a-12*u));
   const x=tail+a*(head-tail);
   g.fillStyle=i%4?'#afefff':'#db9fff';
   g.fillRect(x,h,2,1);
   g.fillStyle='#4f8ced';g.fillRect(x,-h,1,2);
  }
 }
 g.fillStyle='#f7ffff';g.fillRect(head-4,0,6,1);g.fillRect(head-1,-2,2,5);
 g.restore();
}

// Use arena units, independent of device pixel ratio. A rift can put eight
// timers shoulder to shoulder, so fan out only the ones that would overlap.
function delusionTag(e,placed,fleet,width){
 const r=e.r||10;
 const high=e.ravenBrandTime>0||e.aetherRendStacks>0||(e.elementalEffects&&Object.values(e.elementalEffects).some(t=>t>0));
 const status=e.slow>0||e.frozen>0||e.stunned>0||e.burn>0;
 const gap=high?44:status?34:e.shieldHp>0?28:19;
 const cx=Math.round(e.x);
 const top=Math.max(10,Math.round(e.y-r-gap));
 for(let row=0;row<=3;row++){
  const y=Math.max(10,top-18*row);
  const lastRow=row===3||y===10;
  // Try the center, then alternate left and right. After three rows
  // or at the upper edge, spread sideways to keep the tethers short.
  const limit=lastRow?2*Math.ceil(width/23)+1:5;
  let spare;
  for(let i=0;i<limit;i++){
   const dx=Math.ceil(i/2)*(i%2?-23:23);
   const x=Math.max(24,Math.min(width-24,cx+dx));
   if(placed.some(p=>Math.abs(x-p.x)<46&&Math.abs(y-p.y)<18))continue;
   if(!fleet.some(t=>t.hp>0&&!t.inactive&&Math.abs(x-t.x)<t.r+22&&Math.abs(y-t.y)<t.r+10))return {x,y,e};
   spare??={x,y,e};
  }
  if(lastRow)return spare||{x:Math.max(24,Math.min(width-24,cx)),y,e};
 }
}

export function drawDelusionTags(g,turned,fleet,width){
 const placed=[];
 for(const e of turned)placed.push(delusionTag(e,placed,fleet,width));
 g.save();
 g.shadowBlur=0;
 g.lineWidth=1;
 g.strokeStyle='#89fffeb8';
 for(const {x,y,e} of placed){
  g.beginPath();
  g.moveTo(x,y+6);
  const anchor=e.y-(e.r||10)-6;
  g.lineTo(Math.round(e.x),Math.round(anchor>y?anchor:e.y));
  g.stroke();
 }
 g.font='bold 11px monospace';
 g.textAlign='center';
 g.textBaseline='middle';
 for(const {x,y,e} of placed){
  // Round live combat time up so a ship never reads 0.0s while protected.
  const tenths=Math.max(1,Math.ceil(e.delusion*10-1e-7));
  g.fillStyle='#080e28';
  g.fillRect(x-22,y-6,44,12);
  g.fillRect(x-20,y-8,40,16);
  g.fillStyle='#59f9ff';
  g.fillRect(x-19,y-8,38,1);
  g.fillRect(x-22,y-5,1,10);
  g.fillRect(x+21,y-5,1,10);
  g.fillStyle='#2c87b5';g.fillRect(x-19,y+7,38,1);
  signalEye(g,x-13,y-(e.paranoiaStacks?1:0),true,e.paranoiaStacks||0);
  g.fillStyle=tenths<=10?'#ffdf92':'#ebffff';
  g.fillText((tenths/10).toFixed(1)+'s',x+7,y-1);
 }
 g.restore();
}

function sirenEffects(g,combat,fxList,enemies,well,reduced){
 for(const fx of fxList){
  if(fx.life<=0||!fx.type?.startsWith('companionSiren'))continue;
  const u=reduced?.45:1-fx.life/fx.max;
  if(fx.type==='companionSirenSignal'){
   signalTrace(g,fx.x,fx.y,fx.tx,fx.ty,u,'#58eafa',!reduced);
  }else if(fx.type==='companionSirenStrike'){
   signalTrace(g,fx.x,fx.y,fx.tx,fx.ty,u,'#ff65c9',false);
  }else if(fx.type==='companionSirenTransit'&&!reduced){
   // Each hull leaves a trace into the entrance and out of the distant tear.
   if(u<.5)signalTrace(g,fx.x,fx.y,fx.originX,fx.originY,u*2,'#68eeff',true);
   else signalTrace(g,fx.destinationX,fx.destinationY,fx.tx,fx.ty,u*2-1,'#b9ffff',false);
  }
 }
 for(const p of combat.projectiles){
  g.save();g.translate(p.x,p.y);g.rotate(p.angle);
  const tint=p.reflected?'#64ffff':'#ff70cd';
  g.fillStyle=tint;
  if(!reduced){
   g.globalAlpha=.32;g.fillRect(-17,-1,14,2);g.globalAlpha=.68;g.fillRect(-10,-2,9,4);
  }
  g.globalAlpha=1;g.fillRect(-5,-2,8,4);g.fillRect(-2,-3,4,6);
  g.fillStyle='#fff';g.fillRect(-3,-1,6,2);
  g.restore();
 }
 function mark(e){
  if(!e||e.hp<=0||e.inactive||e.dead||e.husk||e.delusion>0||!(e.paranoia>0||e.falseSignal>0))return;
  signalEye(g,e.x+(e.r||10)+6,e.y-4,false,e.paranoiaStacks||0);
 }
 for(const e of enemies)mark(e);
 mark(well);
}
