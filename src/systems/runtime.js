// RUNTIME MODULE
// Source fragment consumed by scripts/build.js. Do not import directly.

function persist(){
 try{localStorage.setItem(SAVE_KEY,JSON.stringify(saveData));return true;}
 catch{return false;}
}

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
 if(oldWidth&&oldHeight){
  signatures.resetTrails();
  camera.x*=W/oldWidth;
  camera.y*=H/oldHeight;
 }
 const activeMaze=roomType==='lockdown'&&!player?.routeFork?keyMaze:null;
 reflowArena(oldWidth,oldHeight,W,H,[
  [player,blackHole,roomObjective?.hazard,defenseShip,cargoRoute?.from,cargoRoute?.to,portalTransition,
   player?.roomEntry,movement.touch,movement.fire,movement.cursor,combatVisuals.ultimateCast],
  escortRoute?.points,objectiveNodes,roomObjective?.hazard?.strikes,survival?.event?.strikes,keyNodes,portals,enemies,environmentHazards,enemyShots,
  bullets,lasers,lightningArcs,skillMissiles,skillFx,signatures.pool,combatVisuals.sparks,ultFx,featherTraps,elementalSummons,natureDrones,
  companionCombatState.projectiles,particles,damageTexts,dashTrails,xpDrops,stars
 ],activeMaze,player);
 if(station){
  layoutStation(station,W,H);
  movement.course=null;
  station.hover=null;
 }
 if(portals.length){
  layoutRoutes(portals,W,H,player?.routeFork?.side??1);
  movement.course=null;hoveredPortal=selectedPortal=null;
 }
 combatVisuals.lastX=combatVisuals.lastY=null;
 if(activeMaze&&player?.roomEntry){
  player.roomEntry.targetX=activeMaze.start.x;
  player.roomEntry.targetY=activeMaze.start.y;
 }
}

function roamingSector(){
 return currentWorld>=0&&roomType!=='lockdown';
}

function followCore(dt){
 const dx=followAxis(player.x,W,dt),dy=followAxis(player.y,H,dt);
 if(!dx&&!dy)return;
 camera.x+=dx;
 camera.y+=dy;
 panPoint(player,dx,dy);
 if(!blackHole?.inactive)panPoint(blackHole,dx,dy);
 panPoint(defenseShip,dx,dy);
 panPoint(cargoRoute?.from,dx,dy);
 panPoint(cargoRoute?.to,dx,dy);
 if(escortRoute)panGroup(escortRoute.points,dx,dy);
 panGroup(objectiveNodes,dx,dy);
 if(roomObjective?.hazard){
  panPoint(roomObjective.hazard,dx,dy);
  if(roomObjective.hazard.strikes)panGroup(roomObjective.hazard.strikes,dx,dy);
 }
 if(survival?.event?.strikes)panGroup(survival.event.strikes,dx,dy);
 panGroup(enemies,dx,dy);
 panGroup(environmentHazards,dx,dy);
 panGroup(enemyShots,dx,dy);
 panGroup(bullets,dx,dy);
 panGroup(lasers,dx,dy);
 panGroup(lightningArcs,dx,dy);
 panGroup(skillMissiles,dx,dy);
 panGroup(skillFx,dx,dy);
 panGroup(ultFx,dx,dy);
 panGroup(featherTraps,dx,dy);
 panGroup(elementalSummons,dx,dy);
 panGroup(natureDrones,dx,dy);
 panGroup(companionCombatState.projectiles,dx,dy);
 panGroup(particles,dx,dy);
 panGroup(damageTexts,dx,dy);
 panGroup(dashTrails,dx,dy);
 panGroup(xpDrops,dx,dy);
 panPoint(combatVisuals.ultimateCast,dx,dy);
 panGroup(signatures.pool,dx,dy,signatures.count);
 panGroup(combatVisuals.pool,dx,dy,combatVisuals.count);
 panGroup(combatVisuals.sparks,dx,dy,combatVisuals.sparkCount);
 if(combatVisuals.lastX!==null){
  combatVisuals.lastX-=dx;
  combatVisuals.lastY-=dy;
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
 const selected=document.querySelector('#modal:not(.browsing) .gallery-track .active');
 if(selected)revealSelection(selected,true);
}
fitGameScreen();
window.addEventListener('resize',fitGameScreen);
reducedMotion.addEventListener('change',()=>{canvasDirty=true;});

prewarmRenderAssets();
const dismissTooltips=setupTooltipHandlers();
setupInputHandlers();
setupCombatHudHandlers();
hud.ultimateHud.onclick=()=>{sfx('ui');castUltimate();};
hud.skillHud.onclick=()=>{sfx('ui');useCoreSkill();};
hud.dashHud.onclick=performDash;
hud.pauseBtn.onclick=()=>{sfx('ui');pauseGame();};
showMainMenu();
requestAnimationFrame(frame);
window.__voidLoaderReady?.();
