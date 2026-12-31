let trainingSession=null;

function startTraining(){
  showTrainingMenu('basic',state==='worldselect'?showWorldSelect:showMainMenu);
}

function launchTraining(id,index,full,back){
  const chapters=trainingChapters(id);
  if(!Number.isInteger(index)||!chapters[index]||(id!=='basic'&&!isCoreUnlocked(id)))return;
  const coreId=id==='basic'?'ember':id;
  trainingSession={id,index,full,back,total:chapters.length};
  currentWorld=-1;
  loadSectorGraphics(-1,id==='basic'?'Basic Training':'Core Training',()=>start(),coreId);
}

function chapterIcon(id,task){
  if(task.id==='combo')return guideSymbol('Abilities');
  if(id==='basic')return guideSymbol({move:'crit',dash:'rate',attack:'attack',skill:'speed',ultimate:'Evolutions',portal:'Overview'}[task.id]);
  return abilityIcon(id,{attack:0,skill:2,ultimate:3}[task.id],'✦');
}

function trainingLessons(c,id){
  const chapters=trainingChapters(id),done=completedChapters(saveData,id);
  const basic=id==='basic',locked=!basic&&!isCoreUnlocked(id);
  const heading=basic?`<div class="guide-heading">
    <div class="guide-element"><i></i>Flight School</div>
    <h2 id="menuHeading">Flight basics</h2>
    <div class="guide-access">${guideSymbol('Overview')} Ember Core</div>
  </div>`:guideIdentity(c);
  const keyNames={attack:'Basic attack',skill:'Skill',ultimate:'Ultimate',combo:'Combo'};
  const touch=touchFlight();
  const lessons=chapters.map((task,i)=>{
    let hint=touch?task.touch:task.hint;
    if(basic&&task.id==='attack'&&saveData.attackMode==='lmb'){
      hint=touch?'Hold a drone to fire at it.':'Hold the left mouse button to fire at a drone.';
    }
    return `<button type="button" class="lesson-button" data-course="${i}" ${locked?'disabled':''}>
      <span class="lesson-number">${chapterIcon(id,task)}</span>
      <span><strong><em>${basic?String(i+1).padStart(2,'0'):keyNames[task.id]}</em>${task.title}</strong><small>${hint}</small></span>
      ${locked?guideSymbol('lock'):done.includes(task.id)?'<span class="lesson-done" aria-label="Completed">✓</span>':guideSymbol('next')}
    </button>`;
  }).join('');
  return guideStage(c.id)+`<div class="guide-reading" role="region" aria-label="Training chapters">
    ${heading}
    <div class="course-summary"><span>Chapters</span><b>${done.length} / ${chapters.length}</b></div>
    <button type="button" class="course-all" data-course="all" ${locked?'disabled':''}>
      ${locked?guideSymbol('lock')+' Training locked':'Start full course '+guideSymbol('next')}
    </button>
    ${lessons}
  </div>`;
}

function showTrainingMenu(initialId,back){
  state='training-menu';
  clearToast();
  const modal=$('modal');
  $('overlay').classList.remove('hidden','closing');
  modal.className='modal unified-codex-modal core-codex-modal training-menu';
  modal.innerHTML=`<nav class="unified-codex-tabs" aria-label="Training courses">
    <button type="button" id="trainingBack" class="unified-codex-back" aria-label="Back">←</button>
    <button type="button" data-training="basic">Basic Training</button>
    <button type="button" data-training="cores">Core Training</button>
  </nav>
  <div class="unified-codex-content">
    <div class="core-guide">${guideRoster()}<div class="guide-body"></div></div>
  </div>`;
  $('trainingBack').onclick=back;
  const tabs=modal.querySelectorAll('[data-training]');
  const guide=modal.querySelector('.core-guide'),body=guide.querySelector('.guide-body');
  const roster=guide.querySelectorAll('[data-guide-core]');
  let index=Math.max(0,cores.findIndex(c=>c.id===initialId));
  let id;
  function select(next,basic=false){
    index=(next+cores.length)%cores.length;
    const c=basic?cores.find(item=>item.id==='ember'):cores[index];
    id=basic?'basic':c.id;
    guide.dataset.training=basic?'basic':'cores';
    for(const tab of tabs){
      if(tab.dataset.training===guide.dataset.training)tab.setAttribute('aria-current','page');
      else tab.removeAttribute('aria-current');
    }
    guide.style.setProperty('--tint',c.color);
    if(!basic){
      for(const b of roster)b.setAttribute('aria-pressed',b.dataset.guideCore===id);
      roster[index].scrollIntoView({block:'nearest',inline:'center'});
    }
    body.innerHTML=trainingLessons(c,id);
    if(basic)for(const arrow of body.querySelectorAll('[data-step]'))arrow.remove();
    body.scrollTop=0;
    syncScreenGraphics();
    if(guidePortrait)mountCorePortrait(guidePortrait,c);
  }
  for(const tab of tabs)tab.onclick=()=>select(index,tab.dataset.training==='basic');
  roster.forEach((button,i)=>{
    button.onclick=()=>select(i);
    button.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.ctrlKey||e.metaKey||e.altKey)return;
      e.preventDefault();
      select(i+(e.key==='ArrowRight'?1:-1));
      roster[index].focus({preventScroll:true});
    };
  });
  body.onclick=e=>{
    const b=e.target.closest('button');
    if(!b||b.disabled)return;
    if(b.dataset.step){
      select(index+Number(b.dataset.step));
      body.querySelector('[data-step="'+b.dataset.step+'"]').focus({preventScroll:true});
    }else if(b.dataset.course!==undefined){
      const full=b.dataset.course==='all';
      launchTraining(id,full?0:Number(b.dataset.course),full,back);
    }
  };
  select(index,initialId==='basic');
}
