function beginSelectedWorld(idx){
  currentWorld=idx;
  saveData.lastWorld=idx;
  persist();
  hoveredWorldPreview=idx;
  loadSectorGraphics(idx,world().name,()=>{run++;start();});
}

// Give a fast decode a chance to finish without flashing a loading page.
// The backdrop has a procedural fallback, so slow or failed requests
// cannot strand the player here. Each request owns its timers and input lock.
function loadSectorGraphics(id,label,enter,pilotId,tier=0){
  loadingSector?.cancel();
  state='worldloading';
  syncScreenGraphics();
  $('phase').textContent='LOADING SECTOR';
  const panel=$('modal');
  panel.inert=true;
  const job=loadingSector={cancel};
  const notice=setTimeout(()=>{
    if(loadingSector!==job||state!=='worldloading')return;
    $('overlay').classList.remove('hidden','closing');
    panel.inert=false; // The status replaces the controls and can be announced.
    panel.className='modal';
    panel.innerHTML=`<div class="world-loading" role="status"><div class="eyebrow">VOID PROTOCOL</div><h2>${label}</h2><p>Loading sector…</p><div class="world-loading-track"><span></span></div></div>`;
  },100);
  const deadline=setTimeout(finish,650);
  function cancel(){
    if(loadingSector!==job)return;
    clearTimeout(notice);
    clearTimeout(deadline);
    loadingSector=null;
    panel.inert=false;
  }
  function finish(){
    if(loadingSector!==job)return;
    cancel();
    if(state==='worldloading')enter();
  }
  const sky=scenery.preload(id);
  const pilot=pilotId&&warmFlightArt(pilotId,tier,()=>loadingSector===job&&state==='worldloading');
  (pilot?Promise.all([sky,pilot]):sky).then(finish,finish);
}

function showWorldSelect(){
  clearToast();
  hoveredWorldPreview=null;
  state='worldselect';
  syncScreenGraphics();
  $('phase').textContent='CAMPAIGN MAP';
  $('overlay').classList.remove('hidden','closing');
  const initial=Math.max(0,Math.min(worlds.length-1,Number(saveData.lastWorld)||0));
  let selected=initial;
  const modal=$('modal');
  modal.className='modal star-chart';
  modal.innerHTML=`<div class="chart-shell">
  <canvas aria-hidden="true"></canvas>
  <div class="chart-bar">
   <button type="button" id="worldHoloBack" aria-label="Back to main menu">←</button>
   <h2>CAMPAIGN MAP</h2>
   <div class="chart-route" aria-hidden="true">${worlds.map((w,i)=>
     `<span class="${saveData.bestRooms[i]>=w.rooms?'cleared':''}">${String(i+1).padStart(2,'0')}</span>`).join('')}</div>
   <button type="button" id="worldTraining">${icon('target','⌖')} TRAINING</button>
  </div>
  <div class="chart-field" id="worldHoloTrack" role="group" aria-label="Campaign destinations">
   ${worlds.map((w,i)=>`<button type="button" data-holo-world="${i}" class="chart-node" aria-label="${w.name}${i<saveData.unlockedWorlds?'':', locked'}">
    <span>${i>=saveData.unlockedWorlds?icon('lock','⌁'):''}${w.name}</span></button>`).join('')}
  </div>
  <div class="chart-deck">
   <div class="chart-info" aria-live="polite">
    <div class="chart-meta"><span id="worldHoloKicker"></span><i></i><span id="worldHoloThreat"></span></div>
    <div class="chart-heading">
     <button type="button" id="worldHoloPrev" aria-label="Previous sector">‹</button>
     <h3 id="worldHoloName"></h3>
     <button type="button" id="worldHoloNext" aria-label="Next sector">›</button>
    </div>
    <p id="worldHoloDescription"></p>
   </div>
   <div class="chart-status">
    <div class="chart-stats"><span>BEST RUN <b id="worldHoloBest"></b></span>
    <button type="button" id="worldDifficultyToggle" aria-pressed="false" disabled><i></i><span class="difficulty-toggle-label">NORMAL</span></button></div>
    <div class="chart-progress" aria-hidden="true"></div>
    <button type="button" id="worldHoloDeploy"></button>
   </div>
  </div>
 </div>`;
  const worldThreat=['ELEVATED','HIGH','SEVERE','CRITICAL','EXTINCTION'];
  paintChart=createStarChart($('worldHoloTrack'),worlds,saveData.unlockedWorlds,coreMedia.worlds);
  function selectWorld(index){
    selected=index;
    const w=worlds[selected],unlocked=selected<saveData.unlockedWorlds;
    hoveredWorldPreview=selected;
    canvasDirty=true;
    modal.style.setProperty('--world-accent',w.accent);
    $('worldHoloKicker').textContent='SECTOR '+String(selected+1).padStart(2,'0')+' / '+String(worlds.length).padStart(2,'0');
    $('worldHoloThreat').textContent=worldThreat[selected]+' THREAT';
    $('worldHoloName').textContent=w.name;
    $('worldHoloDescription').textContent=w.desc;
    const hardUnlocked=hardModeUnlocked(),hard=hardUnlocked&&!!saveData.hardModeByWorld?.[selected];
    difficultyToggle.disabled=!hardUnlocked||!unlocked;
    difficultyToggle.setAttribute('aria-pressed',String(hard));
    difficultyToggle.title=hardUnlocked?'Switch between Normal and Hard difficulty':'Clear all five sectors to unlock Hard difficulty';
    difficultyToggle.querySelector('span').textContent=hard?'HARD':'NORMAL';
    $('worldHoloBest').textContent=(saveData.bestRooms[selected]||0)+' / '+w.rooms;
    modal.querySelectorAll('.chart-route span').forEach((point,i)=>point.classList.toggle('here',selected===i));
    const meter=modal.querySelector('.chart-progress');
    meter.style.setProperty('--rooms',w.rooms);
    meter.style.setProperty('--cleared',Math.min(100,100*(saveData.bestRooms[selected]||0)/w.rooms)+'%');
    const launch=$('worldHoloDeploy');
    launch.disabled=!unlocked;
    launch.innerHTML=unlocked?'CHOOSE CORE <span>→</span>':icon('lock','⌁')+' CLEAR '+worlds[selected-1].name;
    $('worldHoloPrev').disabled=selected===0;
    $('worldHoloNext').disabled=selected===worlds.length-1;
    modal.querySelectorAll('[data-holo-world]').forEach((button,i)=>{
      button.classList.toggle('active',i===selected);
      button.setAttribute('aria-current',String(i===selected));
    });
  }
  function deploy(){
    if(selected>=saveData.unlockedWorlds)return;
    const idx=selected;
    if(saveData.campaignCheckpoint){
      confirmInGame('START A NEW RUN?','You’ll lose your current build and checkpoint. Your collection and permanent upgrades stay safe.','REPLACE RUN',()=>{saveData.campaignCheckpoint=null;beginSelectedWorld(idx)},showWorldSelect,'KEEP CURRENT RUN');
      return
    }
    saveData.campaignCheckpoint=null;
    beginSelectedWorld(idx);
  }
  modal.querySelectorAll('[data-holo-world]').forEach((b,i)=>b.addEventListener('click',()=>selectWorld(i)));
  const difficultyToggle=$('worldDifficultyToggle');
  difficultyToggle.onclick=()=>{
    if(!hardModeUnlocked())return;
    setWorldHardMode(selected,!saveData.hardModeByWorld?.[selected]);
    selectWorld(selected);
  };
  $('worldHoloPrev').onclick=()=>selectWorld(Math.max(0,selected-1));
  $('worldHoloNext').onclick=()=>selectWorld(Math.min(worlds.length-1,selected+1));
  $('worldHoloDeploy').onclick=deploy;
  $('worldTraining').onclick=startTraining;
  setupSelectorControls('worldHolo');
  $('worldHoloBack').onclick=showMainMenu;
  selectWorld(initial);
}

function completeWorld(){
  const w=world();
  const completedIndex=currentWorld;
  saveData.campaignCheckpoint=null;
  saveData.bestRooms[completedIndex]=Math.max(saveData.bestRooms[completedIndex]||0,w.rooms);
  const lastWorld=completedIndex===worlds.length-1;
  saveData.unlockedWorlds=Math.min(worlds.length,Math.max(saveData.unlockedWorlds,completedIndex+2));
  if(allWorldsCleared())saveData.hardModeUnlocked=true;
  const recovered=corporateMemos.filter(m=>m.worldIndex===completedIndex&&!saveData.storyProgress.recoveredFiles.includes(m.id));
  for(const memo of recovered)saveData.storyProgress.recoveredFiles.push(memo.id);
  persist();
  const showWorldResult=()=>{
    if(!lastWorld){
      const next=worlds[completedIndex+1];
      state='worldcomplete';
      showModal('SECTOR CLEARED',w.name+' CONQUERED',next.name+' unlocked. Entering a new sector resets your build.',[
        {glyph:next.symbol,color:next.accent,title:'ENTER '+next.name,desc:next.rooms+' rooms · Fresh start',action:()=>{beginSelectedWorld(completedIndex+1)}},
        {glyph:'⌂',color:'#72f6ff',title:'CAMPAIGN MAP',desc:'Choose a sector.',action:showWorldSelect}
      ]);
    }else{
      state='worldcomplete';
      showModal('CAMPAIGN COMPLETE','ALL CLEAR','Five sectors cleared. One very long commute. Replay the Explorer’s last call with I.G.P.A. in the Story Archive.',[{glyph:'↻',color:'#72f6ff',title:'PLAY AGAIN',desc:'Choose a sector and start a new run.',action:showWorldSelect},{glyph:'⌂',color:'#ffe38a',title:'MAIN MENU',desc:'Return to the title screen.',action:showMainMenu}]);
    }
  };
  const outro=worldOutroScenes[completedIndex];
  const showFinalEvidenceTransmission=()=>{
    if(lastWorld){
      const progress=saveData.storyProgress;
      progress.signalEnding=progress.signalLog?.thirteen?.index??null;
      const finale=signalEnding(withEvidence(campaignConvergenceScene,progress.recoveredFiles),progress.signalEnding);
      narrative.play(finale,{force:true,markSeen:true,onComplete:showWorldResult});
    }else if(campaignInterludes[completedIndex]){
      narrative.play(withEvidence(campaignInterludes[completedIndex],saveData.storyProgress.recoveredFiles),{force:true,markSeen:true,onComplete:showWorldResult});
    }else showWorldResult();
  };
  const showRecovered=()=>{
    const memo=recovered.shift();
    if(memo)narrative.play(loreRecovery(memo),{force:true,markSeen:false,onComplete:showRecovered});
    else showFinalEvidenceTransmission();
  };
  if(outro)narrative.play(outro,{force:true,markSeen:true,onComplete:showRecovered});else showRecovered();
}
