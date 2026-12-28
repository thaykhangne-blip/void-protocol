// RUNTIME MODULE
// Source fragment consumed by scripts/build.js. Do not import directly.

function persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(saveData))}catch(e){}}

function applyUiScale(value=saveData.uiScale){
 const preference=Math.max(.8,Math.min(1.5,Number(value)||1));
 saveData.uiScale=preference;
 uiScale=uiZoom(innerWidth,innerHeight,preference);
 document.documentElement.style.setProperty('--ui-scale',String(uiScale));
 document.querySelector('.wrap').style.zoom=String(uiScale);
 return preference;
}

function reflowRoom(oldWidth,oldHeight){
 if(oldWidth===W&&oldHeight===H)return;
 const activeMaze=roomType==='lockdown'?keyMaze:null;
 reflowArena(oldWidth,oldHeight,W,H,[
  [player,blackHole,defenseShip,cargoRoute?.from,cargoRoute?.to,portalTransition,
   player?.roomEntry,player?.portalDeparture,player?.portalArrival,movement.touch,combatVisuals.ultimateCast],
  escortRoute?.points,objectiveNodes,keyNodes,portals,enemies,environmentHazards,enemyShots,
  bullets,lasers,lightningArcs,skillMissiles,skillFx,ultFx,featherTraps,elementalSummons,natureDrones,
  companionCombatState.projectiles,particles,damageTexts,dashTrails,xpDrops,stars
 ],activeMaze,player);
 combatVisuals.lastX=combatVisuals.lastY=null;
 if(activeMaze&&player?.roomEntry){
  player.roomEntry.targetX=activeMaze.start.x;
  player.roomEntry.targetY=activeMaze.start.y;
 }
}

function fitGameScreen(){
 const oldWidth=W,oldHeight=H;
 applyUiScale();
 resizeGameCanvas();
 reflowRoom(oldWidth,oldHeight);
 const target=Math.max(145,Math.ceil(W*H/6200));
 while(stars.length<target)stars.push({x:Math.random()*W,y:Math.random()*H,s:Math.random()<.85?1:2,a:rand(.15,.8),p:rand(0,6)});
 stars.length=target;
 const selected=document.querySelector('#modal .world-holo-track .active');
 if(selected)revealSelection(selected,true);
}
fitGameScreen();
window.addEventListener('resize',fitGameScreen);
reducedMotion.addEventListener('change',()=>{canvasDirty=true;});

prewarmRenderAssets();
setupInputHandlers();
setupTooltipHandlers();
setupCombatHudHandlers();
hud.ultimateHud.onclick=()=>{sfx('ui');castUltimate();};
hud.skillHud.onclick=()=>{sfx('ui');useCoreSkill();};
hud.dashHud.onclick=performDash;
hud.pauseBtn.onclick=()=>{sfx('ui');pauseGame();};
showMainMenu();
requestAnimationFrame(frame);
window.__voidLoaderReady?.();
