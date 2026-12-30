function beginSelectedWorld(idx){
  currentWorld=idx;
  saveData.lastWorld=idx;
  persist();
  hoveredWorldPreview=idx;
  state='worldloading';
  $('phase').textContent='LOADING SECTOR';
  const panel=$('modal');
  panel.inert=true;
  const ready=scenery.preload(idx);
  // Cached sectors can open immediately. Only show a progress panel when
  // the download is noticeable, and let a slow connection finish in flight.
  const showLoading=setTimeout(()=>{
    if(state!=='worldloading'||currentWorld!==idx)return;
    $('overlay').classList.remove('hidden','closing');
    panel.className='modal';
    panel.innerHTML=`<div class="world-loading"><div class="eyebrow">SECTOR INITIALIZATION</div><h2>${world().name}</h2><p>Loading sector…</p><div class="world-loading-track"><span></span></div></div>`;
  },100);
  let entered=false;
  function enter(){
    if(entered)return;
    entered=true;
    panel.inert=false;
    clearTimeout(showLoading);
    clearTimeout(deadline);
    if(state!=='worldloading'||currentWorld!==idx)return;
    run++;
    start();
  }
  const deadline=setTimeout(enter,650);
  ready.then(enter);
}

function showWorldSelect(){
  clearToast();
  hoveredWorldPreview=null;
  state='worldselect';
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
    <div class="chart-stats"><span>BEST CLEAR <b id="worldHoloBest"></b></span>
    <button type="button" id="worldDifficultyToggle" aria-pressed="false" disabled><i></i><span class="difficulty-toggle-label">NORMAL</span></button></div>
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
    const launch=$('worldHoloDeploy');
    launch.disabled=!unlocked;
    launch.innerHTML=unlocked?'ENTER SECTOR <span>→</span>':icon('lock','⌁')+' CLEAR '+worlds[selected-1].name;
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
      confirmInGame('DELETE THE SAVED RUN?','Starting a new run permanently deletes your checkpoint and build.','DELETE & START NEW RUN',()=>{saveData.campaignCheckpoint=null;beginSelectedWorld(idx)},showWorldSelect,'KEEP SAVE');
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
  for(const memo of corporateMemos.filter(entry=>entry.worldIndex===completedIndex)){
    if(!saveData.storyProgress.recoveredFiles.includes(memo.id))saveData.storyProgress.recoveredFiles.push(memo.id);
  }
  persist();
  const showWorldResult=()=>{
    if(!lastWorld){
      const next=worlds[completedIndex+1];
      state='worldcomplete';
      showModal('WORLD CLEARED',w.name+' CONQUERED','All '+w.rooms+' rooms cleared. '+next.name+' unlocked. Your build resets when you enter the next sector.',[
        {glyph:next.symbol,color:next.accent,title:'ENTER '+next.name,desc:'Start '+next.name+' · '+next.rooms+' rooms.',action:()=>{beginSelectedWorld(completedIndex+1)}},
        {glyph:'⌂',color:'#72f6ff',title:'CAMPAIGN MAP',desc:'Return to sector selection.',action:showWorldSelect}
      ]);
    }else{
      state='worldcomplete';
      showModal('CAMPAIGN COMPLETE','THE VOID IS QUIET','The Hollow Sun is gone. The inhabited belt has seen its first sunrise in six months. The crew’s last transmission is in the Story Archive.',[{glyph:'↻',color:'#72f6ff',title:'PLAY AGAIN',desc:'Choose a sector and start a new run.',action:showWorldSelect},{glyph:'⌂',color:'#ffe38a',title:'MAIN MENU',desc:'Return to the title screen.',action:showMainMenu}]);
    }
  };
  const outro=worldOutroScenes[completedIndex];
  const showFinalEvidenceTransmission=()=>{
    if(lastWorld){
      const finale=withEvidence(campaignConvergenceScene,saveData.storyProgress.recoveredFiles);
      narrative.play(finale,{force:true,markSeen:true,onComplete:showWorldResult});
    }else if(campaignInterludes[completedIndex]){
      narrative.play(withEvidence(campaignInterludes[completedIndex],saveData.storyProgress.recoveredFiles),{force:true,markSeen:true,onComplete:showWorldResult});
    }else showWorldResult();
  };
  if(outro)narrative.play(outro,{force:true,markSeen:true,onComplete:showFinalEvidenceTransmission});else showFinalEvidenceTransmission();
}
