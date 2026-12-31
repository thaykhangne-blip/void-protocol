let lastPaint=-Infinity,paintedState,paintedPreview;
// Only repaint the small portrait on menu frames. The paused arena stays asleep.
let portraitFrame=-1,portraitTier=0;
function frame(t){
  const dt=Math.max(0,Math.min(.033,(t-last)/1000||0));
  last=t;
  const active=shouldSimulate(state,roomTransition,ultimateCinematic);
  if(active){
    if(!player?.routeFork||state==='portal'||state==='station'||state==='portalTransition'){
      combatVisuals.advance(dt,station?.pilot||player,reducedMotion.matches);
      signatures.advance(dt);
    }
    update(dt);
    updateFieldDelivery(dt);
    if(survival&&state==='playing'&&roomTime>=saveAt)saveSurvival();
    if(drill)tickTraining(dt);
  }
  syncScreenGraphics();
  if(state==='weapon-inventory'||state==='companion-inventory'){
    const tick=reducedMotion.matches?0:Math.floor(t*.03);
    if(portraitFrame!==tick&&!$('modal').classList.contains('browsing')){
      paintEquipmentAura($('equipmentAura'),t*.001,reducedMotion.matches);
      portraitFrame=tick;
    }
  }else if((guidePortrait||state==='coreselect'||state==='evolution'||state==='cutscene')&&coreMedia.art){
    const tick=reducedMotion.matches?0:Math.floor(t*.03);
    if(portraitFrame!==tick||canvasDirty){
      if(state==='cutscene'){
        narrative.paintPortrait(t*.001);
      }else if(guidePortrait){
        const canvas=guidePortrait.querySelector('canvas');
        if(canvas&&!guidePortrait.offscreen){
          paintEvolution(canvas,coreMedia,guidePortrait.dataset.core,Number(guidePortrait.dataset.tier),t*.001,reducedMotion.matches);
        }
      }else{
        const choosing=state==='coreselect';
        const id=choosing?cores[$('modal').dataset.selectedCore]?.id:core?.id;
        const canvas=choosing?$('coreHoloGlyph')?.querySelector('canvas'):$('evolutionPreview');
        if(canvas?.isConnected){
          paintEvolution(canvas,coreMedia,id,choosing?portraitTier:Number(canvas.dataset.tier),t*.001,reducedMotion.matches);
          if(choosing&&saveData.showSignatureOrbit===true)signatures.portrait(canvas,id,saveData.equippedVoidWeapons?.[id],drawIcon,t*.001,reducedMotion.matches);
        }
      }
      portraitFrame=tick;
    }
  }
  const changed=canvasDirty||paintedState!==state||paintedPreview!==hoveredWorldPreview;
  if(shouldPaint(state,t-lastPaint,changed,active,reducedMotion.matches)){
    renderHud();
    draw();
    canvasDirty=false;
    paintedState=state;
    paintedPreview=hoveredWorldPreview;
    lastPaint=t;
  }
  requestAnimationFrame(frame);
}
