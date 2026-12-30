// Column order in the poster sheet. Rows follow core selection order.
const codexClips=['normal','passive','skill','ultimate','dash'];
const clipLabels=['Basic','Passive','E','Q','Dash'];

function stopCodexVideo(){
  const video=$('coreFilm');
  if(!video)return;
  video.pause();
  video.removeAttribute('src');
  video.load();
}

function coreLesson(id,key){
  const guide=coreDetails[id],tips=coreTactics[id],form=dashForms[id].tiers[0];
  const titles={normal:tips.basic,passive:tips.passive,skill:skillNames[id],ultimate:ultimateNames[id],dash:form.name};
  const effect=key==='dash'?
    `Dash in your current or last direction. At ${form.at} exclusive perk, ${form.base[0].toLowerCase()+form.base.slice(1)} At ${form.enhance} different perks, ${form.boost[0].toLowerCase()+form.boost.slice(1)}`:
    guide[key].replace(/^.*? — /,'').replace(/^E · /,'');
  return {name:titles[key],effect,tip:key==='passive'?tips.trigger:tips[key]};
}

function codexFilm(c,key){
  const column=codexClips.indexOf(key);
  const {name,effect,tip}=coreLesson(c.id,key);
  const x=column*100/(codexClips.length-1),y=cores.indexOf(c)*100/(cores.length-1);
  const label=c.name+' · '+name;
  // Keep the movie out of the DOM until Play. Switching cores only changes
  // the background position of a single, shared sheet of still frames.
  return `<div class="guide-film">
    <div class="guide-media"><div class="guide-screen">
      <button type="button" class="guide-play" aria-label="Play ${label}" style="background-position:${x}% ${y}%">
        <span>▶ &nbsp; Play demo</span>
      </button>
    </div><div class="guide-caption">Training demo · Some drills boost attack speed or guarantee critical hits.</div></div>
    <div class="guide-copy" aria-live="polite">
      <small>${['Basic attack','Passive','Core skill · E','Ultimate · Q · 100 Energy','Dash · Space'][column]}</small>
      <h3>${name}</h3><p id="guideEffect">${effect}</p>
      <div class="guide-tip"><small>In combat</small><p id="guideTip">${tip}</p></div>
    </div>
  </div>`;
}

function playCodexFilm(screen,c,key){
  const video=document.createElement('video');
  const url='assets/codex/'+c.id+'-'+key+'.mp4';
  video.id='coreFilm';
  video.controls=video.playsInline=video.muted=true;
  video.loop=!reducedMotion.matches;
  video.setAttribute('aria-label',c.name+' · '+coreLesson(c.id,key).name);
  video.setAttribute('aria-describedby','guideEffect guideTip');
  video.onerror=()=>{
    if(!video.isConnected||!video.hasAttribute('src'))return;
    screen.innerHTML=`<a href="${url}">Open the demo video ↗</a>`;
    screen.firstChild.focus({preventScroll:true});
  };
  screen.replaceChildren(video);
  video.src=url;
  video.focus({preventScroll:true});
  // Browsers in low-power mode may require a second tap on native controls.
  video.play().catch(()=>{});
}

function codexEvolution(id){
  const spec=ascensions[id],tips=coreTactics[id];
  const portraits=['Base','Lv 5','Lv 10','Lv 15','Lv 20'].map((label,tier)=>
    `<div><canvas width="152" height="152" data-form="${tier}" aria-label="${label} form"></canvas><small>${label}</small></div>`).join('');
  const step=(label,[title,detail])=>`<article><small>${label}</small><h3>${title}</h3><p>${detail}</p></article>`;
  const paths=spec.paths.map(([name,first,next],i)=>`<article>
    <small>Lv 10 · Path ${i+1}</small><h3>${name}</h3><p>${first}</p>
    <small>Lv 15 · Path upgrade</small><p>${next}</p>
    <p class="guide-tip">${tips.paths[i]}</p>
  </article>`).join('');
  return `<div class="guide-forms">${portraits}</div>
    <p>${id==='nature'?tips.growth:'Each evolution grants '+tips.growth+' for this run.'} At level 20, Q fully recharges.</p>
    ${step('Lv 5 · Awakening',spec.awakening)}
    <h3>Choose one path for this run</h3><div class="guide-pair">${paths}</div>
    ${step('Lv 20 · Final form',spec.final)}`;
}

function codexUpgrades(id){
  const tips=coreTactics[id];
  const milestones=dashForms[id].tiers.map(t=>`<article><small>${t.key} · ${t.name}</small>
    <p><b>${t.at} distinct</b> &nbsp;${t.base}</p><p><b>${t.enhance} distinct</b> &nbsp;${t.boost}</p></article>`).join('');
  const perks=PERKCODEXDATA.filter(([title])=>perkOwner(title)===id&&PERK_MAX_RANK[title]);
  const list=perks.map(([title,glyph,text])=>`<article><strong>${perkIcon(glyph,title)} ${title.split(': ').at(-1)}</strong>
    <p>${text}</p><small>Max rank ${PERK_MAX_RANK[title]}</small></article>`).join('');
  const ranks=coreUpgradeDefs.map(d=>`<article><strong>${d.name}</strong><p>${d.desc}</p>
    <small>Owned ${coreUpgradeRank(id,d.id)} / ${d.max}</small></article>`).join('');
  return `<h3>Exclusive perks</h3>
    <p>Collect different perks for this core in Campaign or Survival. Extra ranks strengthen a perk but count only once. Trading away its last rank removes its contribution.</p>
    <div class="guide-trio">${milestones}</div>
    <details><summary tabindex="0">All ${perks.length} exclusive perks and rank limits</summary><div class="guide-pair">${list}</div></details>
    <h3>Mastery during a run</h3>
    <div class="guide-pair"><article><small>E · Core Skill Mastery · ${PERK_MAX_RANK['CORE SKILL MASTERY']} ranks</small>
      <p>${tips.eRank}${['nature','vengeance'].includes(id)?'':' Each rank cuts 1.5s from the base cooldown.'}</p></article>
      <article><small>Q · Ultimate Mastery · ${PERK_MAX_RANK['ULTIMATE MASTERY']} ranks</small><p>${tips.qRank}</p></article></div>
    <h3>Permanent upgrades</h3><p>Spend Nexus Fragments in the Void Shop. These ranks apply to every core on new runs.</p>
    <div class="guide-trio">${ranks}</div>`;
}

function showCoreCodex(){
  state='codex';
  const modal=$('modal');
  $('overlay').classList.remove('hidden','closing');
  modal.className='modal core-codex-modal';
  let selected=cores[0],page='Abilities',key='normal';
  modal.innerHTML=`<div class="core-guide">
    <div class="guide-roster" role="group" aria-label="Choose a core">${cores.map(c=>
      `<button type="button" data-guide-core="${c.id}" style="--tint:${c.color}">
        <canvas width="96" height="96" aria-hidden="true"></canvas>${c.name.replace(/ CORE$/,'')}</button>`).join('')}</div>
    <div class="guide-heading"></div>
    <div class="guide-pages" role="group" aria-label="Core guide">${['Abilities','Evolutions','Upgrades'].map(label=>
      `<button type="button" data-guide-page="${label}">${label}</button>`).join('')}</div>
    <div class="guide-body"></div>
  </div>`;
  addUnifiedCodexTabs('cores');
  const guide=modal.querySelector('.core-guide'),body=guide.querySelector('.guide-body');
  const roster=guide.querySelectorAll('[data-guide-core]'),pages=guide.querySelectorAll('[data-guide-page]');
  function renderFilm(){
    for(const b of body.querySelectorAll('[data-guide-clip]'))b.setAttribute('aria-pressed',b.dataset.guideClip===key);
    const panel=body.querySelector('.guide-lesson');
    panel.innerHTML=codexFilm(selected,key);
    panel.querySelector('.guide-play').onclick=()=>playCodexFilm(panel.querySelector('.guide-screen'),selected,key);
  }
  function renderPage(){
    stopCodexVideo();
    for(const b of pages)b.setAttribute('aria-pressed',b.dataset.guidePage===page);
    const {id}=selected;
    if(page==='Abilities'){
      body.innerHTML=`<div class="guide-clips" role="group" aria-label="Choose an ability">${codexClips.map((clip,i)=>
        `<button type="button" data-guide-clip="${clip}">${i===4?icon('speed','➤'):abilityIcon(id,i,coreIconInfo[id].a[i][0])}${clipLabels[i]}</button>`).join('')}</div>
        <div class="guide-lesson"></div>`;
      for(const b of body.querySelectorAll('[data-guide-clip]'))b.onclick=()=>{stopCodexVideo();key=b.dataset.guideClip;renderFilm();};
      renderFilm();
    }else if(page==='Evolutions'){
      body.innerHTML=codexEvolution(id);
      for(const canvas of body.querySelectorAll('[data-form]'))paintEvolution(canvas,coreMedia,id,Number(canvas.dataset.form),0,true);
    }else body.innerHTML=codexUpgrades(id);
  }
  function select(c){
    selected=c;
    guide.style.setProperty('--tint',c.color);
    for(const b of roster)b.setAttribute('aria-pressed',b.dataset.guideCore===c.id);
    guide.querySelector('.guide-heading').innerHTML=`<div><h2>${c.name}</h2>
      <small>${isCoreUnlocked(c.id)?'Available':coreUnlockMessage(c.id)}</small></div>
      <p>${coreTactics[c.id].style}</p>
      <div class="guide-stats" aria-label="Base stats"><span>ATK <b>${(BASE_ATK*c.dmg).toFixed(1)}</b></span>
        <span>HP <b>${c.maxHp}</b></span><span>CRIT <b>${Math.round((c.critChance??.12)*100)}%</b></span>
        <span>Speed <b>×${c.speed.toFixed(2)}</b></span></div>`;
    renderPage();
  }
  roster.forEach((b,i)=>{
    paintEvolution(b.querySelector('canvas'),coreMedia,cores[i].id,0,0,true);
    b.onclick=()=>select(cores[i]);
  });
  for(const b of pages)b.onclick=()=>{page=b.dataset.guidePage;renderPage();};
  select(selected);
}
