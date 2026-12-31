let trainingSession=null;

function startTraining(){
  showTrainingMenu('ember',state==='worldselect'?showWorldSelect:showMainMenu);
}

function launchTraining(id,index,full,back){
  if(!Number.isInteger(index)||!trainingChapters(id)[index]||!isCoreUnlocked(id))return;
  trainingSession={id,index,full,back};
  currentWorld=-1;
  loadSectorGraphics(-1,'Training',()=>start(),id);
}

function showTrainingMenu(coreId,back){
  state='training-menu';
  clearToast();
  const modal=$('modal');
  $('overlay').classList.remove('hidden','closing');
  modal.className='modal unified-codex-modal core-codex-modal training-menu';
  modal.innerHTML=`<div class="unified-codex-tabs">
    <button type="button" id="trainingBack" class="unified-codex-back" aria-label="Back">←</button>
    <strong>Flight School</strong>
  </div>
  <div class="unified-codex-content">
    <div class="core-guide">${guideRoster()}<div class="guide-body"></div></div>
  </div>`;
  $('trainingBack').onclick=back;
  const guide=modal.querySelector('.core-guide'),body=guide.querySelector('.guide-body');
  const roster=guide.querySelectorAll('[data-guide-core]');
  let index;
  function select(next){
    index=(next+cores.length)%cores.length;
    const c=cores[index],chapters=trainingChapters(c.id);
    const done=completedChapters(saveData,c.id),locked=!isCoreUnlocked(c.id);
    guide.style.setProperty('--tint',c.color);
    for(const b of roster)b.setAttribute('aria-pressed',b.dataset.guideCore===c.id);
    roster[index].scrollIntoView({block:'nearest',inline:'center'});
    body.innerHTML=guideStage(c.id)+`<div class="guide-reading" role="region" aria-label="Training chapters">
      ${guideIdentity(c)}
      <div class="course-summary"><span>Chapters</span><b>${done.length} / ${chapters.length}</b></div>
      <button type="button" class="course-all" data-course="all" ${locked?'disabled':''}>
        ${locked?guideSymbol('lock')+' Training locked':'Start full course '+guideSymbol('next')}
      </button>
      ${chapters.map((task,i)=>`<button type="button" class="lesson-button" data-course="${i}" ${locked?'disabled':''}>
        <span class="lesson-number">${String(i+1).padStart(2,'0')}</span>
        <span><strong>${task.title}</strong><small>${touchFlight()?task.touch:task.hint}</small></span>
        ${locked?guideSymbol('lock'):done.includes(task.id)?'<span class="lesson-done" aria-label="Completed">✓</span>':guideSymbol('next')}
      </button>`).join('')}
    </div>`;
    body.scrollTop=0;
    syncScreenGraphics();
    if(guidePortrait)mountCorePortrait(guidePortrait,c);
  }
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
      launchTraining(cores[index].id,full?0:Number(b.dataset.course),full,back);
    }
  };
  select(Math.max(0,cores.findIndex(c=>c.id===coreId)));
}
