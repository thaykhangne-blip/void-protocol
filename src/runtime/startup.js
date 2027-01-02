const runBanter=createRunBanter();
const renderBanter=createBanterHud($('runBanter'));

function updateRunBanter(dt){
  const call=runBanter.tick(dt,{
    player,build,kills,state,sector:survival?null:currentWorld,
    ready:energy>=100&&!player?.sovereign&&!blackSunActive(),
    finalBoss:blackHole?.isFinalBoss?blackHole:null,
    enabled:!drill&&saveData.hud.banter,
    blocked:roomTransition||ultimateCinematic||player?.roomEntry||
      !hud.combatStatsPanel.hidden||hud.radar.classList.contains('expanded')
  });
  renderBanter(call,reducedMotion.matches);
}

const dismissTooltips=setupTooltipHandlers();
setupInputHandlers();
setupCombatHudHandlers();
applyHudPreferences();
for(const query of [touchPrompts,finePointer])query.addEventListener('change',()=>{
  if(state==='settings'&&$('manualBack'))showFlightManual(settingsReturn);
});
bindFlightAction(hud.ultimateHud,castUltimate);
bindFlightAction(hud.skillHud,useCoreSkill);
bindFlightAction(hud.dashHud,performDash);
bindFlightAction(hud.pauseBtn,()=>{sfx('ui');pauseGame();});
showMainMenu();
requestAnimationFrame(frame);
window.__voidLoaderReady?.();
