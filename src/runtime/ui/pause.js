let cancelOverlayClose;
function hideModal(){
  dismissTooltips();
  const overlay=$('overlay'),modal=$('modal');
  if(overlay.classList.contains('hidden'))return;
  cancelOverlayClose?.();
  overlay.classList.remove('closing');
  void overlay.offsetWidth;
  overlay.classList.add('closing');
  const timer=setTimeout(finish,320);
  function cancel(){
    clearTimeout(timer);
    overlay.removeEventListener('animationend',onEnd);
    cancelOverlayClose=null;
  }
  function finish(){
    cancel();
    if(!overlay.classList.contains('closing'))return;
    overlay.classList.add('hidden');
    overlay.classList.remove('closing');
    // Hidden galleries can otherwise retain a portrait and an entire
    // roster of handlers for the duration of a run.
    modal.replaceChildren();
    modal.style.animation='';
  }
  function onEnd(e){
    if(e.target===overlay&&e.animationName==='uiOverlayOut')finish();
  }
  cancelOverlayClose=cancel;
  overlay.addEventListener('animationend',onEnd);
}

let statusPauseTime=null;
function pauseGame(){
  movement.clear();
  if(state==='paused'){restorePausedPage();return;}
  if(player&&core&&['playing','portal','station'].includes(state))saveRunCheckpoint();
  const nonPausable=['start','training-menu','tutorialcomplete','worldselect','settings','dead','menu','codex','storyarchive','cutscene','worldcomplete'];
  if(!player||nonPausable.includes(state))return;
  statusPauseTime=performance.now();
  pausedFrom=state;
  const overlay=$('overlay'),modal=$('modal');
  pausedOverlayVisible=!overlay.classList.contains('hidden')&&!overlay.classList.contains('closing');
  pausedModalClassName=modal.className;
  pausedPageNodes=pausedOverlayVisible?Array.from(modal.childNodes):null;
  state='paused';
  showPauseMenu()
}

function restorePausedPage(){
  if(statusPauseTime!==null)resumeStatusClocks(enemies,blackHole,statusPauseTime,performance.now());
  statusPauseTime=null;
  statusSampleTime=-Infinity;
  returnBuildPanelHome();
  state=pausedFrom;
  const overlay=$('overlay'),modal=$('modal');
  if(pausedOverlayVisible&&pausedPageNodes){
    modal.replaceChildren(...pausedPageNodes);
    modal.className=pausedModalClassName;
    overlay.classList.remove('hidden')
  }else hideModal();
  pausedPageNodes=null;
  pausedOverlayVisible=false;
  pausedModalClassName='';
  last=performance.now();
  if(pendingCoreSkill){pendingCoreSkill=false;if(state==='playing')useCoreSkill();}
}

function resumeGame(){restorePausedPage()}

function showPauseMenu(){
  if(drill){pauseTraining();return;}
  if(survival){pauseSurvival();return;}
  returnBuildPanelHome();
  showModal('RUN PAUSED',world().name,'',[
    {glyph:menuIcon('play'),color:'#72f6ff',title:'RESUME RUN',action:resumeGame},
    {glyph:'◈',color:'#ff9ed8',title:'ORBITAL BUILD',desc:'Status effects, combat stats and perks',action:showOrbitalBuild},
    {glyph:menuIcon('settings'),color:'#c29aff',title:'SETTINGS',action:()=>showSettings('paused')},
    {
      glyph:'↻',
      color:'#ffe38a',
      title:'RESTART RUN',
      desc:'Start over at Room 1',
      action:()=>{
        confirmInGame('RESTART THIS RUN?','Restarting at Room 1 deletes your checkpoint and current build.','RESTART RUN',()=>{returnBuildPanelHome();saveData.campaignCheckpoint=null;persist();run++;start()},showPauseMenu,'CANCEL')
      }
    },
    {
      glyph:'⌂',
      color:'#72f6ff',
      title:'CAMPAIGN MAP',
      desc:'Save and leave',
      action:()=>{
        confirmInGame('LEAVE THIS RUN?',"Save your progress and return to the Campaign Map?",'SAVE & LEAVE',()=>{saveRunCheckpoint();returnBuildPanelHome();showWorldSelect()},showPauseMenu,'STAY IN RUN')
      }
    }
  ]);
  $('modal').classList.add('pause-menu');
  const summary=document.createElement('div');
  summary.className='run-strip';
  summary.style.setProperty('--core',core?.color||'#72f6ff');
  summary.innerHTML=`<b>${core?.name||"Core"} · LV ${level}</b><span>ROOM ${room} / ${world().rooms}</span><span>${icon("heart","HP")} ${Math.ceil(player.hp)} / ${player.maxHp}</span><span>${icon("shield","Shield")} ${Math.ceil(currentShieldHp())}</span><span>${icon("shards","Shards")} ${shards}</span>`;
  $('modal').querySelector('.choices').before(summary);
}
