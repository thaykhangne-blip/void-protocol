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
const colors={heal:'#ffad43',feather:'#ffda81',shard:'#ab70ff',shield:'#f99a3e',fault:'#ff9235',wave:'#2dcfea',mark:'#db65ff'};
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
  g.fillStyle=i%3?'#61efff':'#ecffff';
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
