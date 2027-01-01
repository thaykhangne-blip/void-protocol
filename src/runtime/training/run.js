// A chapter starts with the stock core, independent of loadout, previous
// chapter, and saved campaign. Only chapter completion is persisted.
let drill=null;
function beginDrill(index){
 trainingSession.index=index;
 drill=createDrill(index,trainingSession.id);
 const id=drill.coreId;
 player=newPlayer();
 applyCoreDefaults(cores.find(c=>c.id===id),{});
 energy=0;
 room=index+1;
 enterRoom();
 state='playing';
 player.roomEntry=null;
 player.x=W*.5;player.y=H*.52;
 dash=0;dashCooldown=0;dashTrails=[];
 player.dashCharges=1;
 player.skillCooldown=0;
 movement.clear(true);
 spawnTimer=Infinity;
 stageXpCap=0;
 // The first run through E demonstrates the normal 15-energy gain.
 if(drill.id==='skill')energy=85;
 if(drill.id==='ultimate'||drill.id==='combo')energy=100;
 if(drill.id==='move'){
  objectiveNodes=[{x:W*.5+Math.min(W*.24,200),y:player.y,r:32}];
 }else if(drill.pattern){
  const attack=drill.id==='attack';
  const skill=drill.id==='skill'||drill.id==='combo';
  if(id==='corvus'&&drill.id==='ultimate')player.crows=5;
  const radius=skill&&id==='ember'?66:skill&&id==='nova'?116:155;
  const practiceRange=id==='corvus'?core.range*.9:208;
  const range=Math.min(W*.32,H*.32,attack?practiceRange:radius);
  if(skill&&id==='nature')player.hp-=20;
  if(drill.id==='ultimate'&&id==='vengeance')player.hp=Math.ceil(player.maxHp/2);
  if(id==='remielle'&&(drill.id==='ultimate'||drill.id==='combo'))player.voidflares=3;
  const hp=drill.id==='combo'?240:attack?drill.hp:skill?80:140;
  for(const [i,offset] of trainingTargets(drill).entries()){
   enemies.push({id:'drone-'+i,x:player.x+offset.x*range,y:player.y+offset.y*range,
    ...tutorialWorld.enemies[0],armor:enemyArmor(tutorialWorld.enemies[0]),hideLabel:true,r:13,hp,maxHp:hp,speed:attack?22:10,cd:0,slow:0,burn:0,frozen:0,
    rooted:drill.id==='ultimate'&&id==='nature'?6:0});
  }
 }else if(drill.id==='portal'){
  state='portal';
  portals=[
   {color:'#83ffc5',icon:'repair',label:'REPAIR',desc:'Restore HP'},
   {color:'#ffe38a',icon:'star',label:'UPGRADE',desc:'Gain a perk'}
  ];
  layoutRoutes(portals,W,H,1);
  selectedPortal=hoveredPortal=null;
 }
 $('phase').textContent=trainingTitle();
 updateUI();
}

function trainingTitle(){
 const title=drill.courseId==='basic'?'BASIC TRAINING':core.name;
 return title+' · '+(drill.index+1)+' / '+drill.total;
}

function trainingAction(id){
 if(!drill)return true;
 if(!drill.done)return drill.action===id;
 if(drill.action!=='skill'&&drill.action!=='ultimate')return false;
 // Let players use the empowered shots and Aether's second casts.
 if(id==='attack')return true;
 return drill.coreId==='nova'&&id===drill.action&&!!recastField(id==='ultimate');
}

function tickTraining(dt){
 if(!drill||state!=='playing')return;
 if(drill.id==='move'&&!drill.done){
  const beacon=objectiveNodes[0];
  if(dist(player,beacon)<=beacon.r+player.r){
   beacon.captured=true;
   drill.record('move');
  }
 }
 if(drill.done&&!drill.acknowledged){
  drill.acknowledged=true;
  if(completeChapter(saveData,drill.courseId,drill.id))persist();
  burst(player.x,player.y,'#71ffca',15);
  sfx('ui');
 }
 // Once a recast has released the field, show its impact and move on.
 const released=drill.done&&drill.coreId==='nova'&&
  ((drill.id==='skill'&&!recastField(false))||(drill.id==='ultimate'&&!recastField(true)));
 if(released)drill.releaseTime=(drill.releaseTime||0)+dt;
 if(drill.advance(dt)||drill.releaseTime>=1.5){
  if(trainingSession.full&&drill.index+1<drill.total)beginDrill(drill.index+1);
  else finishTraining();
 }
}

function leaveTraining(next){
 endUltimateCinematic();
 drill=null;trainingSession=null;movement.clear(true);
 currentWorld=Math.max(0,Math.min(worlds.length-1,saveData.lastWorld||0));
 roomTransition=portalTransition=null;
 clearRoomProjectiles();
 enemies=[];portals=[];objectiveNodes=[];blackHole=null;
 natureDrones=[];elementalSummons=[];
 player=core=null;
 next();
}

function returnToChapters(){
 const {id,back}=trainingSession;
 leaveTraining(()=>showTrainingMenu(id,back));
}

function finishTraining(){
 const {id,index,full,back}=trainingSession;
 state='tutorialcomplete';
 // Portal entry completes via the route transition, outside tickTraining.
 if(drill.done&&completeChapter(saveData,id,drill.id))persist();
 const next=index+1;
 const choices=[];
 if(id==='basic'&&next===drill.total)choices.push({glyph:menuIcon('target'),title:'CORE TRAINING',
  action:()=>leaveTraining(()=>showTrainingMenu('ember',back))});
 if(!full&&next<drill.total)choices.push({glyph:menuIcon('play'),title:'NEXT CHAPTER',
  action:()=>leaveTraining(()=>launchTraining(id,next,false,back))});
 choices.push(
  {glyph:'↻',title:full?'TRAIN AGAIN':'RETRY CHAPTER',action:()=>leaveTraining(()=>launchTraining(id,full?0:index,full,back))},
  {glyph:menuIcon('target'),title:'CHOOSE CHAPTER',action:returnToChapters},
  {glyph:menuIcon('play'),title:saveData.campaignCheckpoint?'RESUME RUN':'CHOOSE SECTOR',
   action:()=>leaveTraining(saveData.campaignCheckpoint?resumeCampaign:showWorldSelect)},
  {glyph:'⌂',title:'MAIN MENU',action:()=>leaveTraining(showMainMenu)}
 );
 showModal(trainingTitle(),full?'TRAINING COMPLETE':'CHAPTER COMPLETE',drill.title,choices);
 $('modal').classList.add('training-results');
}

function pauseTraining(){
 returnBuildPanelHome();
 showModal(trainingTitle(),'PAUSED',drill.title,[
  {glyph:menuIcon('play'),title:'RESUME',action:resumeGame},
  {glyph:'◈',title:'ORBITAL BUILD',action:showOrbitalBuild},
  {glyph:'↻',title:'RETRY TASK',action:()=>{
   endUltimateCinematic();beginDrill(drill.index);hideModal();last=performance.now();
  }},
  {glyph:menuIcon('target'),title:'CHOOSE CHAPTER',action:returnToChapters},
  {glyph:menuIcon('settings'),title:'SETTINGS',action:()=>showSettings('paused')},
  {glyph:'⌂',title:'EXIT TRAINING',action:()=>leaveTraining(showMainMenu)}
 ]);
 $('modal').classList.add('pause-menu','training-pause');
}

function drawTraining(){
 if(drill?.id!=='move'||drill.done)return;
 const beacon=objectiveNodes[0],t=reducedMotion.matches?0:combatVisuals.time;
 const angle=Math.atan2(beacon.y-player.y,beacon.x-player.x);
 const length=dist(player,beacon);
 ctx.save();
 ctx.translate(player.x,player.y);ctx.rotate(angle);
 ctx.fillStyle='#ffe69b';
 for(let x=32+(t*24)%22;x<length-44;x+=22){
  ctx.fillRect(x,-2,6,4);
 }
 ctx.translate(length,0);ctx.rotate(-angle);
 ctx.lineWidth=2;ctx.strokeStyle='#ffe394';
 ctx.beginPath();ctx.arc(0,0,beacon.r,0,Math.PI*2);ctx.stroke();
 ctx.fillStyle='#ffba4629';ctx.fill();
 ctx.fillStyle='#ffe394';
 for(let i=0;i<4;i++){
  ctx.rotate(Math.PI/2);
  ctx.fillRect(-2,beacon.r-5,4,12);
 }
 ctx.rotate(Math.PI/4);
 const d=10+Math.sin(t*4)*2;
 ctx.fillRect(-d,-d,2*d,2*d);
 ctx.fillStyle='#433019';ctx.fillRect(-4,-4,8,8);
 ctx.restore();
}
