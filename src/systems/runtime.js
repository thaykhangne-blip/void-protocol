// RUNTIME MODULE
// Source fragment consumed by scripts/build.js. Do not import directly.

function persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(saveData))}catch(e){}}

function applyUiScale(value=saveData.uiScale){const scale=Math.max(.8,Math.min(1.5,Number(value)||1));saveData.uiScale=scale;const wrap=document.querySelector('.wrap');document.documentElement.style.setProperty('--ui-scale',String(scale));if(wrap){wrap.style.zoom=String(scale);wrap.style.width=(100/scale)+'%';wrap.style.maxWidth='none';}return scale;}
applyUiScale();

function fitGameScreen(){
 resizeGameCanvas();
 const target=Math.max(145,Math.ceil(W*H/6200));
 while(stars.length<target)stars.push({x:Math.random()*W,y:Math.random()*H,s:Math.random()<.85?1:2,a:rand(.15,.8),p:rand(0,6)});
 stars.length=target;
 mouse.x=Math.min(W,Math.max(0,mouse.x));
 mouse.y=Math.min(H,Math.max(0,mouse.y));
 mouse.lastX=mouse.x;
 mouse.lastY=mouse.y;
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
