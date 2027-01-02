const codexClips=['normal','passive','skill','ultimate','dash','weapon'];
const clipLabels=['Basic','Passive','Skill','Ultimate','Dash','Weapon'];
function coreSignature(id){
  return voidWeapons.find(weapon=>weapon.signatureCoreId===id);
}

// Ability and equipment panels use the same units, colors and line breaks.
function highlightEffectNumbers(value){
  return String(value??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/[+−]?\d+(?:,\d{3})*(?:\.\d+)?(?:%|s\b)?/g,'<span class="effect-value">$&</span>');
}

function codexDemoUrl(file,extension){
  const url='assets/codex/'+file+'.'+extension;
  if(file==='corvus-ultimate')return url+'?v=13';
  if(file==='corvus-forms')return url+'?v=6';
  if(file==='blood-dividend')return url+'?v=2';
  if(file.startsWith('corvus-')||file==='funeral-eclipse')return url+'?v=12';
  return url;
}

// Only the selected thumbnail is needed before Play. GIFs never loop.
// Keep the button mounted for keyboard focus and cancel stale loads on exit.
let activeCodexDemo=null;
function stopCodexVideo(){
  activeCodexDemo?.stop();
}

function codexDemo(file,label,weapon=false){
  return `<div class="guide-screen">
    <button type="button" class="guide-play" data-demo="${file}" data-label="${label}" aria-label="Play ${label}">
      <img src="${codexDemoUrl(file,'webp')}" alt="" width="320" height="180" loading="lazy" decoding="async">
      <span>▶ &nbsp;${weapon?'Play R0 demo':'Play demo'}</span>
    </button>
  </div>`;
}

function bindCodexDemo(button){
  const {demo,label}=button.dataset;
  const badge=button.querySelector('span');
  function status(action,text){
    button.setAttribute('aria-label',action+' '+label);
    badge.textContent=text;
  }
  button.onclick=()=>{
    const stopping=activeCodexDemo?.button===button;
    stopCodexVideo();
    if(stopping)return;
    const image=document.createElement('img');
    let timer;
    function onVisibility(){
      if(document.hidden)stop();
    }
    function stop(failed=false){
      document.removeEventListener('visibilitychange',onVisibility);
      clearTimeout(timer);
      image.onload=image.onerror=null;
      image.removeAttribute('src');
      image.remove();
      activeCodexDemo=null;
      status(failed?'Retry':'Replay',failed?'↻ Retry demo':'▶ Replay');
    }
    document.addEventListener('visibilitychange',onVisibility);
    activeCodexDemo={button,stop};
    status('Cancel','× Cancel');
    image.alt='';
    image.decoding='async';
    image.onload=()=>{
      status('Stop','■ Stop');
      // Single-pass clips last at most 6.5 s. Release decoded frames even
      // if the player leaves the Codex open after the animation finishes.
      timer=setTimeout(stop,6800);
    };
    image.onerror=()=>stop(true);
    button.appendChild(image);
    image.src=codexDemoUrl(demo,'gif');
  };
}

// The registry rebuilds its cards on every filter change. Add the demo
// only to named, discovered cards after the reusable modal mounts its grid.
function mountWeaponDemos(modal){
  const grid=modal.querySelector('.registry-pages');
  if(!grid||grid.dataset.demos)return;
  grid.dataset.demos='ready';
  stopCodexVideo();
  const cards=grid.querySelectorAll('.is-discovered');
  if(!cards.length)return;

  const byName=new Map(voidWeapons.map(w=>[w.name,w]));
  for(const card of cards){
    const weapon=byName.get(card.querySelector('h3').textContent);
    if(!weapon)continue;
    const footer=card.querySelector('.record-footer');
    footer.insertAdjacentHTML('beforebegin',codexDemo(weapon.id,weapon.name+' · R0',true)+'<div class="guide-caption">Rank 0 demos may use faster attacks or guaranteed critical hits.</div>');
    bindCodexDemo(card.querySelector('[data-demo]'));
  }
}

function coreLesson(id,key){
  const guide=coreDetails[id],tips=coreTactics[id],form=dashForms[id].tiers[0];
  if(key==='weapon'){
    const weapon=getVoidWeapon(coreSignature(id).id,0);
    return {name:weapon.name,effect:weapon.passive.description,tip:tips.weapon,file:weapon.id};
  }
  const titles={normal:tips.basic,passive:guide.passiveName||tips.passive,skill:guide.skillName,ultimate:guide.ultimateName,dash:form.name};
  const effect=key==='dash'?
    `Dash in your current or last direction. Gain 0.25s of invulnerability. Cooldown: 3.5s.\n`+
    `${form.at} exclusive perk: ${form.base}\n${form.enhance} different exclusive perks: ${form.boost}`:
    guide[key];
  return {name:titles[key],effect,tip:key==='passive'?tips.trigger:tips[key],file:id+'-'+key};
}

// Line icons are part of the console. The portraits and ability tiles use
// the game's own sprite sheets and only the selected demo decodes a GIF.
function guideSymbol(name){
  const paths={
    Overview:'M12 2 3 8v9l9 5 9-5V8ZM3 8l9 5 9-5m-9 5v9M8 5l9 5',
    Abilities:'M13 2 4 14h7l-1 8 10-13h-8Z',
    Evolutions:'M12 3v6m0 6v6M3 12h6m6 0h6M12 8l4 4-4 4-4-4ZM6 5l2 2m8 10 2 2m0-14-2 2M8 17l-2 2',
    Upgrades:'M4 11l8-7 8 7M4 18l8-7 8 7m-10 1 2-2 2 2',
    hp:'M12 21 3 12C-2 4 8 1 12 7c4-6 14-3 9 5ZM6 12h4l2-3 2 6 2-3h2',
    attack:'M8 14 17 4l4-1-1 5-10 9M5 13l7 7M3 21l5-5',
    armor:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6ZM12 7v9',
    crit:'M2 12h6m8 0h6M12 2v6m0 8v6M4 12a8 8 0 1 1 16 0 8 8 0 0 1-16 0M11 12h2',
    speed:'M2 6h11M2 12h6m-4 6h4M17 4l-6 10h5l-2 7 8-12h-6Z',
    rate:'M4 4l7 8-7 8m9-16 7 8-7 8',
    next:'M8 4l8 8-8 8',
    lock:'M7 10V7a5 5 0 1 1 10 0v3M5 10h14v11H5Zm7 4v3'
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.65"><path d="${paths[name]}"/></svg>`;
}

function guideIdentity(c){
  const available=isCoreUnlocked(c.id);
  return `<div class="guide-heading">
    <div class="guide-element">${elementLabel(coreDetails[c.id].element)}</div>
    <h2 id="menuHeading">${c.name}</h2>
    <div class="guide-access">${available?'<i></i> Available':guideSymbol('lock')+coreUnlockMessage(c.id)}</div>
  </div>`;
}

function codexFilm(c,key,heading=''){
  const column=codexClips.indexOf(key);
  const {name,effect,tip,file}=coreLesson(c.id,key);
  const header=['Basic Attack','Passive','Core Skill · E','Ultimate · Q · 100 energy','Dash · Space','Signature Void Weapon · R0'][column];
  return `<div class="guide-media">${codexDemo(file,c.name+' · '+name,key==='weapon')}</div>
    <div class="guide-reading" tabindex="0" aria-label="Ability details">${heading}<div class="guide-copy" aria-live="polite">
      <small>${header}</small>
      <h3>${name}</h3><p id="guideEffect">${highlightEffectNumbers(effect)}</p>
      <div class="guide-tip"><small>In combat</small><p id="guideTip">${tip}</p></div>
      ${key==='weapon'?'<p>Only '+c.name+' gets this passive. Other cores keep the stat bonuses.</p>':''}
      <div class="guide-caption">Values are shown before mastery and other bonuses. Demos may use faster attacks or guaranteed critical hits.</div>
    </div></div>`;
}

// The still is visible while the selected portrait prepares. Only the
// Evolutions page exposes the five form controls.
function guideStage(id,tier=0,forms=false){
  const spec=ascensions[id];
  const names=['Base form',spec.awakening[0],'Specialization','Path upgrade',spec.final[0]];
  const levels=['Base','Lv 5','Lv 10','Lv 15','Lv 20'];
  return `<div class="guide-stage">
    <div class="guide-sky">
      <div class="guide-sphere" aria-hidden="true">
        <div class="guide-dial"><i></i><i></i></div>
        <div class="guide-orbit"></div>
        <div id="guidePortrait" class="guide-art" data-tier="${tier}" data-core="${id}" style="background-image:url('${codexDemoUrl(id+'-forms','webp')}');background-position:${tier*25}% center"></div>
      </div>
      <div class="guide-floor" aria-hidden="true"></div>
      <button type="button" data-step="-1" aria-label="Previous core">${guideSymbol('next')}</button>
      <button type="button" data-step="1" aria-label="Next core">${guideSymbol('next')}</button>
    </div>
    ${forms?`<div class="guide-forms" role="group" aria-label="Preview evolution">
      <b aria-live="polite">${names[tier]}</b>
      ${levels.map((label,i)=>`<button type="button" data-form="${i}" data-form-name="${names[i]}" aria-label="${label} · ${names[i]}" aria-pressed="${i===tier}"><i></i>${label}</button>`).join('')}
    </div>`:''}
  </div>`;
}

function guideOverview(c){
  const weapon=coreSignature(c.id);
  const stats=[
    ['hp','Max HP',c.maxHp],['attack','ATK',(BASE_ATK*c.dmg).toFixed(1)],
    ['armor','DEF',c.armor],
    ['crit','Crit chance',Math.round((c.critChance??.12)*100)+'%'],
    ['rate','Attack speed',c.fireRate.toFixed(2)+'/s'],['speed','Move speed','×'+c.speed.toFixed(2)]
  ];
  return guideStage(c.id)+`<div class="guide-reading" tabindex="0" aria-label="Core profile">
    ${guideIdentity(c)}
    <p class="guide-style">${coreTactics[c.id].style}</p>
    <h3 class="guide-rule">Base stats</h3>
    <dl class="guide-stats">${stats.map(([glyph,label,value])=>`<div><dt>${guideSymbol(glyph)}${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
    <button type="button" class="guide-weapon" data-signature>${itemIcon(weapon)}
      <span><small>Signature Void Weapon</small><strong>${weapon.name}</strong></span>${guideSymbol('next')}
    </button>
  </div>`;
}

function codexEvolution(id,tier=1){
  const spec=ascensions[id],tips=coreTactics[id],core=cores.find(c=>c.id===id);
  const level=(label,[title,description])=>`<small>${label}</small><h3>${title}</h3><p>${description}</p>`;
  const paths=stage=>spec.paths.map((path,i)=>`<article><h3>${spec.pathLabels?.[path[0]]??path[0]}</h3>
    <p>${path[stage]}</p>${stage===1?`<p class="guide-advice">${tips.paths[i]}</p>`:''}</article>`).join('');
  const entries=[
    level('Starting form',[core.name,core.perk]),
    level('Lv 5 · Awakening',spec.awakening),
    '<small>Lv 10 · Choose a path</small>'+paths(1),
    '<small>Lv 15 · Path upgrade</small>'+paths(2),
    level('Lv 20 · Final form',spec.final)+'<p>Level 20 refills your energy.</p>'
  ];
  return guideStage(id,tier,true)+`<div class="guide-reading" tabindex="0" aria-label="Evolution details">
    ${guideIdentity(core)}
    <section class="guide-growth" aria-live="polite">${entries.map((entry,i)=>`<div data-stage="${i}" ${i===tier?'':'hidden'}>${entry}</div>`).join('')}</section>
    <div class="guide-tip"><small>${id==='nature'?'Growth':'Per evolution'}</small><p>${tips.growth}</p></div>
  </div>`;
}

function codexUpgrades(id){
  const tips=coreTactics[id];
  const milestones=dashForms[id].tiers.map(t=>`<article>
    <h3><small>${t.key}</small>${t.name}</h3>
    <p><b>${t.at} distinct</b> ${t.base}</p><p><b>${t.enhance} distinct</b> ${t.boost}</p></article>`).join('');
  const perks=PERKCODEXDATA.filter(([title])=>perkOwner(title)===id&&PERK_MAX_RANK[title]);
  const list=perks.map(([title,glyph,text])=>`<article><strong>${perkIcon(glyph,title)} ${title.split(': ').at(-1)}</strong>
    <p>${text}</p><small>Max rank ${PERK_MAX_RANK[title]}</small></article>`).join('');
  const ranks=coreUpgradeDefs.map(d=>`<article><strong>${d.name}</strong><p>${d.desc}</p>
    <small>Owned ${coreUpgradeRank(id,d.id)} / ${d.max}</small></article>`).join('');
  return `<section class="guide-milestones" tabindex="0" aria-label="Exclusive milestones">
    <h3 class="guide-rule">Exclusive milestones</h3>
    <p>Each different exclusive perk counts once toward these bonuses. Trade away its last rank and you lose that point.</p>
    ${milestones}
  </section>
  <div class="guide-reading" tabindex="0" aria-label="Upgrade details">
    ${guideIdentity(cores.find(c=>c.id===id))}
    <details><summary>${perks.length} exclusive perks</summary>${list}</details>
    <details open><summary>Mastery during a run</summary>
      <article><small>E · Core Skill Mastery · ${PERK_MAX_RANK['CORE SKILL MASTERY']} ranks</small><p>${tips.eRank}</p></article>
      <article><small>Q · Ultimate Mastery · ${PERK_MAX_RANK['ULTIMATE MASTERY']} ranks</small><p>${tips.qRank}</p></article>
    </details>
    <details><summary>Permanent upgrades</summary>
      <p>Spend Nexus Fragments in the Void Shop. Upgrades apply to all cores on future runs.</p>${ranks}
    </details>
  </div>`;
}

function guideRoster(){
  return `<div class="guide-roster" role="group" aria-label="Choose a core">${cores.map((c,i)=>
      `<button type="button" data-guide-core="${c.id}" style="--ink:${c.color}" aria-label="${c.name}${isCoreUnlocked(c.id)?'':', locked'}">
       <span class="guide-portrait" aria-hidden="true" style="background-position:${i*100/(cores.length-1)}% 0"></span>
       <span>${c.name.replace(/ CORE$/,'')}</span>${isCoreUnlocked(c.id)?'':guideSymbol('lock')}</button>`).join('')}</div>`;
}

function showCoreCodex(){
  state='codex';
  const modal=$('modal');
  $('overlay').classList.remove('hidden','closing');
  modal.className='modal core-codex-modal';
  let index=0,page='Overview',key='normal',tier=1;
  const pages=['Overview','Abilities','Evolutions','Upgrades'];
  modal.innerHTML=`<div class="core-guide">
    ${guideRoster()}
    <div class="guide-pages" role="group" aria-label="Core guide">
      ${pages.map(label=>`<button type="button" data-guide-page="${label}">${guideSymbol(label)}<span>${label}</span></button>`).join('')}
    </div>
    <div class="guide-body"></div>
  </div>`;
  addUnifiedCodexTabs('cores');
  const guide=modal.querySelector('.core-guide'),body=guide.querySelector('.guide-body');
  const roster=guide.querySelectorAll('[data-guide-core]'),tabs=guide.querySelectorAll('[data-guide-page]');
  function clipIcon(id,clip,i){
    if(clip==='weapon')return itemIcon(coreSignature(id));
    if(clip==='dash')return icon('speed','➤');
    return abilityIcon(id,i,coreIconInfo[id].a[i][0]);
  }
  function renderFilm(){
    stopCodexVideo();
    for(const b of body.querySelectorAll('[data-guide-clip]'))b.setAttribute('aria-pressed',b.dataset.guideClip===key);
    const panel=body.querySelector('.guide-lesson');
    const selected=cores[index];
    panel.innerHTML=codexFilm(selected,key,guideIdentity(selected));
    bindCodexDemo(panel.querySelector('.guide-play'));
  }
  function selectForm(button){
    tier=Number(button.dataset.form);
    const art=body.querySelector('.guide-art');
    art.dataset.tier=String(tier);
    refreshGuidePortrait();
    art.style.backgroundPosition=tier*25+'% center';
    body.querySelector('.guide-forms b').textContent=button.dataset.formName;
    for(const b of body.querySelectorAll('[data-form]'))b.setAttribute('aria-pressed',b===button);
    for(const entry of body.querySelectorAll('[data-stage]'))entry.hidden=Number(entry.dataset.stage)!==tier;
    body.querySelector('.guide-reading').scrollTop=0;
  }
  function renderPage(){
    stopCodexVideo();
    for(const b of tabs)b.setAttribute('aria-pressed',b.dataset.guidePage===page);
    const c=cores[index],id=c.id;
    guide.dataset.page=page;
    if(page==='Abilities'){
      body.innerHTML=`<div class="guide-lesson"></div>
        <div class="guide-clips" role="group" aria-label="Choose an ability">${codexClips.map((clip,i)=>
          `<button type="button" data-guide-clip="${clip}" aria-label="${clipLabels[i]} · ${coreLesson(id,clip).name}">${clipIcon(id,clip,i)}<span>${clipLabels[i]}</span></button>`).join('')}</div>`;
      renderFilm();
    }else if(page==='Evolutions')body.innerHTML=codexEvolution(id,tier);
    else if(page==='Upgrades')body.innerHTML=codexUpgrades(id);
    else body.innerHTML=guideOverview(c);
    syncScreenGraphics();
    body.scrollTop=0;
  }
  function select(next){
    index=(next+cores.length)%cores.length;
    const c=cores[index];
    guide.style.setProperty('--tint',c.color);
    for(const b of roster)b.setAttribute('aria-pressed',b.dataset.guideCore===c.id);
    const active=roster[index];
    if(active.parentElement.scrollWidth>active.parentElement.clientWidth){
      active.scrollIntoView({block:'nearest',inline:'center'});
    }
    renderPage();
  }
  roster.forEach((b,i)=>{b.onclick=()=>select(i);});
  for(const b of tabs)b.onclick=()=>{
    page=b.dataset.guidePage;
    renderPage();
  };
  body.onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.dataset.step){
      const step=b.dataset.step;
      select(index+Number(step));
      body.querySelector('[data-step="'+step+'"]').focus({preventScroll:true});
    }else if(b.dataset.form!==undefined)selectForm(b);
    else if(b.dataset.guideClip){
      key=b.dataset.guideClip;
      renderFilm();
      body.scrollTop=0;
    }else if(b.hasAttribute('data-signature')){
      key='weapon';
      page='Abilities';
      renderPage();
      body.querySelector('[data-guide-clip="weapon"]').focus({preventScroll:true});
    }
  };
  guide.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const group=e.target.closest('[role="group"]');
    if(!group)return;
    const vertical=group.classList.contains('guide-pages');
    const prev=e.key==='ArrowLeft'||(vertical&&e.key==='ArrowUp');
    const next=e.key==='ArrowRight'||(vertical&&e.key==='ArrowDown');
    if(!prev&&!next)return;
    const buttons=[...group.querySelectorAll('button')];
    const at=buttons.indexOf(e.target);
    if(at<0)return;
    e.preventDefault();
    const button=buttons[(at+(next?1:-1)+buttons.length)%buttons.length];
    button.focus({preventScroll:true});
    button.click();
  };
  select(0);
}
