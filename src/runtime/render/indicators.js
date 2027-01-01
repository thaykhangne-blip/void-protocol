let statusSampleTime=-Infinity;
function readCombatStatuses(now){
 const corvus=core.id==='corvus';
 return coreStatuses({core,player,enemies,blackHole,skillFx,natureDrones,elementalSummons,featherTraps,level,energy,now,
  companion:activeCompanion(),companionState:companionCombatState,
  drainRate:corvus?corvusLifestealRate():0,
  healing:corvus?corvusHealingMultiplier()*companionHealingMultiplier():1});
}

function renderStatusHud(){
 // Read the fleet at the displayed timer precision. Never sample while paused.
 const now=performance.now();
 if(now-statusSampleTime<100)return;
 statusSampleTime=now;
 paintStatusHud(hud.statusHud,readCombatStatuses(now));
}

// Scale the player's artwork in local space. The physical radius and all
// world-space ability ranges stay in gameplay units.
const CORE_ART_SCALE=1.25;

// Small cyan and gold chevrons beside the hull bar echo the E and Q keys.
// Use the combat clock so the short inward movement freezes on pause.
function drawReadyMark(x,y,side,since,color){
  if(since===null||state!=='playing')return;
  const age=combatVisuals.time-since;
  const shift=reducedMotion.matches||age<0?0:Math.max(0,1-age/.35);
  ctx.save();
  ctx.translate(Math.round(x+side*(4+shift*shift*6)),y);
  ctx.scale(side,1);
  ctx.beginPath();
  ctx.moveTo(3,-3);
  ctx.lineTo(0,0);
  ctx.lineTo(3,3);
  ctx.lineWidth=4;
  ctx.strokeStyle='#03111e';
  ctx.stroke();
  ctx.lineWidth=2;
  ctx.strokeStyle=color;
  ctx.stroke();
  ctx.restore();
}

function drawDashChargeDiamonds(visualRadius,barY){
  if(!player||!core||state!=='playing')return;
  const cap=dashChargeCapacity(),charges=Math.min(cap,Math.max(0,player.dashCharges??1));
  const size=4.5,spacing=13,totalW=(cap-1)*spacing+size*2;
  let y=player.y+Math.max(player.r+16,visualRadius+9);
  if(y+size>H-4)y=barY-size-(core.id==='vengeance'?14:5);
  const startX=player.x-totalW/2+(cap>1?0:0);
  const pulse=reducedMotion.matches?0:.5+.5*Math.sin(performance.now()*.009);
  for(let i=0;i<cap;i++){
    const x=startX+size+i*spacing,ready=i<charges;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x,y-size);
    ctx.lineTo(x+size,y);
    ctx.lineTo(x,y+size);
    ctx.lineTo(x-size,y);
    ctx.closePath();
    ctx.lineWidth=1.15;
    ctx.strokeStyle=ready?'#d8f3ff':'#62728d';
    ctx.fillStyle=ready?'#9fe8ff':'rgba(8,15,29,.92)';
    ctx.shadowColor=ready?'#72dfff':'transparent';
    ctx.shadowBlur=ready?5+pulse*5:0;
    if(ready)ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
