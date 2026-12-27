// INPUT MODULE
// Source fragment consumed by scripts/build.js. Do not import directly.

// Bind to disposable selector children. The modal itself is reused by every screen.
function setupSelectorControls(prefix){
 const modal=$('modal'), track=$(prefix+'Track');
 const stage=modal.querySelector('.world-holo-stage');
 let wheelDelta=0, lastStep=-Infinity;
 function step(event){
  if(event.ctrlKey || Math.abs(event.deltaX)>Math.abs(event.deltaY))return;
  // Let short viewports scroll to the loadout and deploy button.
  if(modal.scrollHeight>modal.clientHeight+1 || $('overlay').scrollHeight>$('overlay').clientHeight+1)return;
  event.preventDefault();
  if(event.timeStamp-lastStep<160)return;
  wheelDelta+=event.deltaMode ? Math.sign(event.deltaY)*60 : event.deltaY;
  if(Math.abs(wheelDelta)<55)return;
  $(prefix+(wheelDelta>0?'Next':'Prev')).click();
  wheelDelta=0;
  lastStep=event.timeStamp;
 }
 for(const node of [stage,track.parentElement])node.addEventListener('wheel',step,{passive:false});
 modal.scrollTop=0;
 $('overlay').scrollTop=0;
}

// Scroll only the horizontal strip. scrollIntoView also moves the surrounding page.
function revealSelection(button,instant=false){
 const track=button.parentElement;
 const bounds=track.getBoundingClientRect(), rect=button.getBoundingClientRect();
 const delta=rect.left<bounds.left?rect.left-bounds.left:Math.max(0,rect.right-bounds.right);
 if(delta)track.scrollBy({left:delta/(saveData.uiScale||1),behavior:instant||reducedMotion.matches?'instant':'smooth'});
}

function handleGameKey(e){
 if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey)return;
 const target=e.target;
 const editing=target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(target?.tagName);
 if(editing && e.code!=='Escape')return;
 if(state==='portalTransition'||state==='roomTransition'||state==='worldloading')return;

 if(e.code==='Escape'){
  const back=document.querySelector('#modal .cancel-action, #modal.build-modal [data-i="0"], #manualBack, #settingsBack, #creditsBack, #coreUpgradeBack, #voidWeaponInventoryBack, #companionInventoryBack, #coreDetailsBack, #coreHoloBack, #worldHoloBack, .unified-codex-back');
  if(back && !$('overlay').classList.contains('hidden') && !$('overlay').classList.contains('closing')){
   e.preventDefault();
   if(!e.repeat)back.click();
   return;
  }
 }
 if(state==='worldselect'||state==='coreselect'){
  const prefix=state==='worldselect'?'worldHolo':'coreHolo';
  if(!$(prefix+'Deploy'))return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();
   $(prefix+(e.key==='ArrowRight'?'Next':'Prev')).click();
   if(target?.matches('.world-holo-node'))$(prefix+'Track').querySelector('.active')?.focus({preventScroll:true});
  }else if(e.key==='Enter'&&!target?.closest('button')&&!e.repeat){
   e.preventDefault();
   $(prefix+'Deploy').click();
  }
  return;
 }
 if(!['playing','portal','shop','paused','collapse','levelup','upgrade','evolution','forge'].includes(state))return;
 if(e.code==='Escape'||e.code==='KeyP'){
  e.preventDefault();
  if(!e.repeat)pauseGame();
  return;
 }
 if(e.code==='KeyE'&&state==='paused'&&!e.repeat){useCoreSkill();return;}
 if(state!=='playing')return;
 if(e.code==='KeyT'){
  e.preventDefault();
  if(!e.repeat)toggleCombatStats();
  return;
 }
 if(e.code==='Space'&&target?.closest('button')?.matches(':focus-visible'))return;
 keys[e.code]=true;
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyQ','KeyE'].includes(e.code))e.preventDefault();
 if(e.repeat)return;
 if(e.code==='KeyQ')castUltimate();
 if(e.code==='KeyE')useCoreSkill();
 if(e.code==='Space')performDash();
}

function setupInputHandlers(){
 function pos(e){
  const r=c.getBoundingClientRect();
  const nx=(e.clientX-r.left)/r.width*W, ny=(e.clientY-r.top)/r.height*H;
  const dx=nx-mouse.lastX, dy=ny-mouse.lastY, length=Math.hypot(dx,dy);
  if(length>0.5){mouse.dx=dx/length;mouse.dy=dy/length;}
  mouse.x=mouse.lastX=nx;
  mouse.y=mouse.lastY=ny;
 }
 function startEnabledMusic(){if(musicEnabled)startMusic();}
 document.addEventListener('pointerdown',startEnabledMusic);
 document.addEventListener('keydown',startEnabledMusic);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)startEnabledMusic();});
 c.style.touchAction='none';
 c.addEventListener('pointermove',pos);
 c.addEventListener('pointerdown',e=>{
  if(e.button!==0&&e.pointerType==='mouse')return;
  pos(e);
  c.focus({preventScroll:true});
  if(e.button===0&&state==='portal'){
   const target=portals.find(p=>Math.hypot(mouse.x-p.x,mouse.y-p.y)<=p.r+16);
   if(target)beginPortalTransition(target);
   return;
  }
  if(e.button===0&&!autoShoot&&state==='playing'&&shootCd<=0)shoot();
 });
 window.addEventListener('keydown',handleGameKey);
 window.addEventListener('keyup',e=>keys[e.code]=false);
 window.addEventListener('blur',()=>{keys={};});
}
