// INPUT MODULE
// Source fragment consumed by scripts/build.js. Do not import directly.

// Bind to disposable selector children. The modal itself is reused by every screen.
function setupSelectorControls(prefix){
  const modal=$('modal'), track=$(prefix+'Track');
  const stage=modal.querySelector('.gallery-body');
  let wheelDelta=0, lastStep=-Infinity;
  function step(event){
    if(modal.classList.contains('browsing') || event.ctrlKey || Math.abs(event.deltaX)>Math.abs(event.deltaY))return;
    const body=event.target.closest('.gallery-body');
    if(body&&body.scrollHeight>body.clientHeight+1)return;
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
  for(const node of [stage,track.parentElement].filter(Boolean))node.addEventListener('wheel',step,{passive:false});
  modal.scrollTop=0;
  $('overlay').scrollTop=0;
}

// Scroll only the horizontal strip. scrollIntoView also moves the surrounding page.
function revealSelection(button,instant=false){
  const track=button.parentElement;
  const bounds=track.getBoundingClientRect(), rect=button.getBoundingClientRect();
  const delta=rect.left<bounds.left?rect.left-bounds.left:Math.max(0,rect.right-bounds.right);
  if(delta)track.scrollBy({left:delta/uiScale,behavior:instant||reducedMotion.matches?'instant':'smooth'});
}

function handleGameKey(e){
  if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey)return;
  const target=e.target;
  const editing=target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(target?.tagName);
  if(e.code==='Tab'&&keepMenuFocus(e))return;
  if(editing && e.code!=='Escape')return;
  // Back can retain focus after opening a panel. Keep paging the list from
  // there while leaving native key handling inside the scrollport alone.
  if(target&&(target===$('modal')||target.closest?.('.deck-heading'))){
    const pane=$('modal').querySelector(':scope > .deck-scroll');
    if(pane&&pane.scrollHeight>pane.clientHeight){
      const page=Math.max(1,pane.clientHeight-32);
      const delta={PageDown:page,PageUp:-page,Home:-pane.scrollHeight,End:pane.scrollHeight,ArrowDown:40,ArrowUp:-40}[e.code];
      if(delta){e.preventDefault();pane.scrollTop+=delta;return;}
    }
  }
  if(/^[1-3]$/.test(e.key)&&!$('overlay').matches('.hidden,.closing')){
    const choice=$('modal').querySelector('[aria-keyshortcuts="'+e.key+'"]');
    if(choice){
      e.preventDefault();
      if(!e.repeat)choice.click();
      return;
    }
  }
  if(state==='portalTransition'||state==='roomTransition'||state==='worldloading')return;

  if(state==='playing'&&e.code==='Escape'&&hud.radar.classList.contains('expanded')){
    e.preventDefault();
    setRadarExpanded(false);
    return;
  }
  if(e.code==='Escape'&&!hud.combatStatsPanel.hidden){
    e.preventDefault();
    setCombatStatsOpen(false);
    return;
  }
  if(e.code==='Escape'){
    const back=document.querySelector('#modal .cancel-action, #trainingBack, #survivalBack, #buildBack, #manualBack, #hudBack, #settingsBack, #patchNotesBack, #creditsBack, #coreUpgradeBack, #voidWeaponInventoryBack, #companionInventoryBack, #coreDetailsBack, #coreHoloBack, #worldHoloBack, .unified-codex-back');
    if(back && !$('overlay').classList.contains('hidden') && !$('overlay').classList.contains('closing')){
      e.preventDefault();
      if(!e.repeat)back.click();
      return;
    }
  }
  if(state==='weapon-inventory'||state==='companion-inventory'){
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();
      const next=e.key==='ArrowRight';
      if($('modal').classList.contains('browsing')){
        const tile=target?.closest?.('.gallery-tile')||$('equipmentTrack').querySelector('.active');
        (next?tile.nextElementSibling:tile.previousElementSibling)?.focus();
      }else{
        $(next?'equipmentNext':'equipmentPrev')?.click();
        if(target?.matches('.gallery-tile'))$('equipmentTrack').querySelector('.active')?.focus({preventScroll:true});
      }
    }
    return;
  }
  if(state==='worldselect'||state==='coreselect'){
    const prefix=state==='worldselect'?'worldHolo':'coreHolo';
    if(!$(prefix+'Deploy'))return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();
      $(prefix+(e.key==='ArrowRight'?'Next':'Prev')).click();
      if(target?.matches('[data-holo-core],[data-holo-world]'))$(prefix+'Track').querySelector('.active')?.focus({preventScroll:true});
    }else if(e.key==='Enter'&&!target?.closest('button')&&!e.repeat){
      e.preventDefault();
      $(prefix+'Deploy').click();
    }
    return;
  }
  if(!['playing','portal','station','paused','collapse','levelup','upgrade','evolution'].includes(state))return;
  if(e.code==='Escape'||e.code==='KeyP'){
    e.preventDefault();
    if(!e.repeat)pauseGame();
    return;
  }
  if(state==='station'){
    if(!movementKey(e.code)&&!['KeyE','Enter','KeyQ','KeyR'].includes(e.code))return;
    if(e.code==='Enter'&&target?.closest('button'))return;
    e.preventDefault();
    if(e.repeat)return;
    station.hover=null;
    if(movementKey(e.code))movement.key(e.code,true);
    else if(e.code==='KeyQ'||e.code==='KeyR')cycleStation(e.code==='KeyQ'?-1:1);
    else interactStation(nearDock(station));
    return;
  }
  if(state==='portal'){
    if(movementKey(e.code)){
      e.preventDefault();
      if(!e.repeat){hoveredPortal=null;movement.key(e.code,true);}
    }
    return;
  }
  if(e.code==='KeyE'&&state==='paused'&&!e.repeat){useCoreSkill();return;}
  if(state!=='playing')return;
  if(survival&&(e.code==='KeyR'||/^[1-3]$/.test(e.key))&&canTrade(survival.event,player,ultimateCinematic)){
    e.preventDefault();
    if(e.repeat)return;
    if(e.code==='KeyR')rerollSurvivalMarket();
    else buySurvivalItem(Number(e.key)-1);
    return;
  }
  if(movementKey(e.code)){
    e.preventDefault();
    if(!e.repeat)movement.key(e.code,true);
    return;
  }
  if(e.code==='KeyM'){
    e.preventDefault();
    if(!e.repeat)toggleRadar();
    return;
  }
  if(!['KeyT','Space','KeyQ','KeyE'].includes(e.code))return;
  // Retain native Space activation for keyboard-focused HUD buttons.
  if(e.code==='Space'&&target?.closest('button')?.matches(':focus-visible'))return;
  e.preventDefault();
  if(e.repeat)return;
  if(e.code==='KeyT')toggleCombatStats();
  if(e.code==='KeyQ')castUltimate();
  if(e.code==='KeyE')useCoreSkill();
  if(e.code==='Space')performDash();
}

function keepMenuFocus(e){
  if($('overlay').matches('.hidden,.closing')||$('storyDialog').open)return false;
  const modal=$('modal');
  const controls=Array.from(modal.querySelectorAll('button:enabled,input:enabled,summary,video[controls],[tabindex="0"],a[href]'))
  .filter(node=>node.getClientRects().length);
  if(!controls.length)return false;
  const first=controls[0],last=controls[controls.length-1];
  if(!controls.includes(e.target)||e.target===(e.shiftKey?first:last)){
    e.preventDefault();
    (e.shiftKey?last:first).focus();
  }
  return true;
}

// The fixed row is outside the scrollport, so forward wheel gestures over it.
function scrollFromHeading(e){
  if(e.ctrlKey||!e.deltaY||!e.target.closest('.deck-heading'))return;
  const pane=$('modal').querySelector(':scope > .deck-scroll');
  if(!pane)return;
  const unit=e.deltaMode===2?pane.clientHeight:e.deltaMode===1?16:1;
  pane.scrollTop+=e.deltaY*unit;
}

// The pad is in screen space. Capture one thumb even when it leaves the
// circle. A second pointer is free to fire, dash or trigger an ability.
function parkFlightStick(id){
  const pad=hud.flightStick;
  pad.classList.remove('steering');
  pad.querySelector('.stick-thumb').style.transform='';
  if(pad.hasPointerCapture(id))pad.releasePointerCapture(id);
}

function setupFlightStick(){
  const pad=hud.flightStick,thumb=pad.querySelector('.stick-thumb');
  let cx,cy,radius;
  function steer(e){
    const x=(e.clientX-cx)/radius,y=(e.clientY-cy)/radius;
    if(!movement.stickAt(e.pointerId,x,y))return false;
    // The thumb is one third of the pad, so it can move one thumb width.
    const k=100/Math.max(1,Math.hypot(x,y));
    thumb.style.transform='translate('+x*k+'%,'+y*k+'%)';
    return true;
  }
  pad.addEventListener('pointerdown',e=>{
    if(pad.hidden||e.button!==0||movement.stickId!==null)return;
    const rect=pad.getBoundingClientRect();
    if(!rect.width)return;
    e.preventDefault();
    cx=rect.left+rect.width/2;
    cy=rect.top+rect.height/2;
    radius=rect.width/3;
    if(!steer(e))return;
    hoveredPortal=null;
    if(station)station.hover=null;
    pad.setPointerCapture(e.pointerId);
    pad.classList.add('steering');
  });
  pad.addEventListener('pointermove',e=>{
    if(movement.stickId===e.pointerId)steer(e);
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture']){
    pad.addEventListener(event,e=>movement.releaseStick(e.pointerId));
  }
}

// A second finger need not generate a browser click. Trigger touch actions
// on contact, then ignore the matching click while retaining keyboard input.
function bindFlightAction(button,action){
  let touch=false;
  button.addEventListener('pointerdown',e=>{
    touch=e.pointerType==='touch';
    if(!touch||button.disabled)return;
    e.preventDefault();
    action();
  });
  button.onclick=e=>{
    if(touch&&(e.pointerType==='touch'||e.detail>0))return;
    action();
  };
}

function setupInputHandlers(){
  setupFlightStick();
  // Keep the browser menu off the game, but allow copy and paste in text fields.
  document.addEventListener('contextmenu',e=>{
    if(e.target.isContentEditable||/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;
    e.preventDefault();
  });
  // A mouse click must not make the next Space reactivate the HUD button.
  // Keyboard navigation keeps focus for native Enter and Space activation.
  c.parentElement.addEventListener('click',e=>{
    if(state==='playing'&&e.detail>0&&!touchFlight()&&
      e.target.closest('.ability-key,#radarToggle,#combatStatsToggle,#closeStats')){
      c.focus({preventScroll:true});
    }
  });
  // The shell stays mounted, but its children change with each screen.
  const modal=$('modal');
  modal.addEventListener('wheel',scrollFromHeading,{passive:true});
  let previous='';
  new MutationObserver(()=>{
    const heading=modal.querySelector('h2');
    if(!heading||$('overlay').matches('.hidden,.closing')){
      dismissTooltips();
      return;
    }
    if(state==='voidweapon-codex')mountWeaponDemos(modal);
    heading.id='menuHeading';
    modal.setAttribute('aria-labelledby',heading.id);
    const page=modal.className+'|'+heading.textContent;
    if(page!==previous){
      dismissTooltips();
      modal.scrollTop=0;
    }
    previous=page;
    if(!modal.contains(document.activeElement)&&!$('storyDialog').open)modal.focus({preventScroll:true});
  }).observe(modal,{childList:true});
  function point(e){
    const r=c.getBoundingClientRect();
    return {x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H};
  }
  function portalAt(e){
    const {x,y}=point(e);
    return portals.find(p=>routeHit(p,x,y));
  }
  function steerTo(e){
    const {x,y}=point(e);
    movement.course={x,y,gate:portalAt(e),id:e.pointerId};
  }
  // A touch gesture can unlock audio on release. Keyboard and mouse can
  // start immediately, including when the player only enabled effects.
  document.addEventListener('pointerdown',audio.activate,true);
  document.addEventListener('pointerup',audio.activate,true);
  document.addEventListener('keydown',audio.activate,true);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      movement.clear();
      if(survival&&state==='playing')pauseGame();
    }
    audio.update();
  });
  c.style.touchAction='none';
  c.addEventListener('pointermove',e=>{
    if(state==='station'){
      const pt=point(e);
      station.hover=stationDockAt(station,pt);
      if(movement.course?.id===e.pointerId&&e.buttons)aimStation(pt,e.pointerId,false);
    }else if(state==='portal'){
      hoveredPortal=portalAt(e);
      if(movement.course?.id===e.pointerId&&e.buttons)steerTo(e);
    }else if(state==='playing'&&saveData.attackMode==='lmb'&&(e.pointerType==='mouse'||movement.fire?.id===e.pointerId)){
      const {x,y}=point(e);
      if(!(e.buttons&1))movement.releaseFire(e.pointerId);
      movement.aimAt(e.pointerId,x,y);
    }else if(state==='playing'&&movement.touch?.id===e.pointerId){
      const {x,y}=point(e);
      movement.touchAt(e.pointerId,x,y,player);
    }
  });
  c.addEventListener('pointerleave',e=>{
    hoveredPortal=null;
    if(state==='station')station.hover=null;
    if(e.pointerType==='mouse')movement.cursor=null;
  });
  c.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    c.focus({preventScroll:true});
    if(state==='station'){
      movement.clear();
      station.hover=null;
      aimStation(point(e),e.pointerId,true);
      c.setPointerCapture(e.pointerId);
    }else if(state==='portal'){
      movement.clear();
      steerTo(e);
      c.setPointerCapture(e.pointerId);
    }else if(state==='playing'&&player&&saveData.attackMode==='lmb'){
      if(movement.fire?.held||ultimateCinematic||player.roomEntry||!trainingAction('attack')||blackSunActive())return;
      const {x,y}=point(e);
      movement.pressFire(e.pointerId,x,y);
      c.setPointerCapture(e.pointerId);
    }else if(state==='playing'&&player&&movement.stickId===null&&['touch','pen'].includes(e.pointerType)){
      const {x,y}=point(e);
      movement.touchAt(e.pointerId,x,y,player);
      c.setPointerCapture(e.pointerId);
    }
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture']){
    c.addEventListener(event,e=>{
      if(movement.course?.id===e.pointerId){
        if(event==='pointerup')movement.course.id=null;
        else movement.course=null;
      }
      movement.releaseTouch(e.pointerId);
      if(e.pointerType==='mouse'&&(event==='pointercancel'||(event==='lostpointercapture'&&movement.fire?.held))){
        movement.cursor=null;
      }
      if(e.pointerType!=='mouse'&&movement.fire?.id===e.pointerId)movement.cursor=null;
      movement.releaseFire(e.pointerId,event!=='pointerup');
    });
  }
  window.addEventListener('keydown',handleGameKey);
  window.addEventListener('keyup',e=>movement.key(e.code,false));
  window.addEventListener('blur',()=>movement.clear());
  window.addEventListener('resize',()=>{
    // Rotation changes the pad's center and any captured world targets.
    if(movement.stickId!==null||movement.touch||movement.fire?.held||movement.course?.id!=null)movement.clear();
  });
}
