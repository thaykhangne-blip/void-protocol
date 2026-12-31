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
