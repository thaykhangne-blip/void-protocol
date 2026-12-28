// Simulation runs with a stock Ember, no loot and no campaign writes.
let drill=null;
function startTraining(){
 currentWorld=-1;
 endUltimateCinematic();
 returnBuildPanelHome();
 pausedPageNodes=null;
 roomTransition=portalTransition=null;
 start();
}

function beginDrill(index){
 drill=createDrill(index);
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
 if(drill.id==='ultimate')energy=100;
 if(drill.id==='move'){
  objectiveNodes=[{x:W*.5+Math.min(W*.24,200),y:player.y,r:32}];
 }else if(drill.id==='attack'||drill.id==='skill'||drill.id==='ultimate'){
  const attack=drill.id==='attack';
  const range=attack?Math.min(255,W*.29):drill.id==='skill'?66:Math.min(185,H*.29);
  for(let i=0;i<(attack?2:3);i++){
   const angle=attack?i*Math.PI-.24:i*Math.PI*2/3-.45;
   const hp=attack?11:58;
   enemies.push({id:'drone-'+i,x:player.x+Math.cos(angle)*range,y:player.y+Math.sin(angle)*range,
    ...tutorialWorld.enemies[0],r:13,hp,maxHp:hp,speed:attack?34:12,cd:0,slow:0,burn:0,frozen:0});
  }
 }else if(drill.id==='portal'){
  state='portal';
  portals=[
   {type:'heal',color:'#83ffc5',glyph:'✚',label:'REPAIR',desc:'Restore HP'},
   {type:'upgrade',color:'#ffe38a',glyph:'✦',label:'UPGRADE',desc:'Gain a perk'}
  ].map((gate,i)=>({...gate,x:W*.5+(i?1:-1)*Math.min(W*.22,200),y:H*.48,r:29,pulse:0,age:0}));
  selectedPortal=portals[0];hoveredPortal=null;
 }
 $('phase').textContent='TRAINING · '+room+' / '+drills.length;
 updateUI();
}

function trainingAction(id){
 return !drill||(drill.id===id&&!drill.done);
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
  burst(player.x,player.y,'#71ffca',15);
  sfx('ui');
 }
 if(drill.advance(dt))beginDrill(drill.index+1);
}

function leaveTraining(next){
 endUltimateCinematic();
 drill=null;movement.clear(true);
 currentWorld=Math.max(0,Math.min(worlds.length-1,saveData.lastWorld||0));
 roomTransition=portalTransition=null;
 clearRoomProjectiles();
 enemies=[];portals=[];objectiveNodes=[];blackHole=null;
 player=core=null;
 next();
}

function finishTraining(){
 state='tutorialcomplete';
 sfx('clear');
 saveData.trainingComplete=true;
 persist();
 showModal('FLIGHT SCHOOL  ·  '+drills.length+' / '+drills.length,'TRAINING COMPLETE','',[
  {glyph:menuIcon('play'),title:saveData.campaignCheckpoint?'RESUME RUN':'CHOOSE WORLD',
   action:()=>leaveTraining(saveData.campaignCheckpoint?resumeCampaign:showWorldSelect)},
  {glyph:'↻',title:'TRAIN AGAIN',action:startTraining},
  {glyph:'⌂',title:'MAIN MENU',action:()=>leaveTraining(showMainMenu)}
 ]);
}

function pauseTraining(){
 showModal('TRAINING  ·  '+room+' / '+drills.length,'PAUSED',drill.title,[
  {glyph:menuIcon('play'),title:'RESUME',action:resumeGame},
  {glyph:'↻',title:'RETRY TASK',action:()=>{
   endUltimateCinematic();beginDrill(drill.index);hideModal();last=performance.now();
  }},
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
