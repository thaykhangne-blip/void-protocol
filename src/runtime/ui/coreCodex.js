const codexClips=['normal','passive','skill','ultimate','dash','weapon'];
const clipLabels=['Basic','Passive','E','Q','Dash','Void Weapon'];
function coreSignature(id){
  return voidWeapons.find(weapon=>weapon.signatureCoreId===id);
}

// Ability and equipment panels use the same units, colors and line breaks.
function highlightEffectNumbers(value){
  return String(value??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/[+−]?\d+(?:,\d{3})*(?:\.\d+)?(?:%|s\b)?/g,'<span class="effect-value">$&</span>');
}

function codexDemoUrl(file,extension){
  return 'assets/codex/'+file+'.'+extension+(file==='blood-dividend'?'?v=2':'');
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
  const grid=modal.querySelector('.void-weapon-codex-grid');
  if(!grid||grid.dataset.demos)return;
  grid.dataset.demos='ready';
  stopCodexVideo();
  const cards=grid.querySelectorAll('.is-discovered');
  if(!cards.length)return;
  grid.insertAdjacentHTML('beforebegin','<p class="guide-caption">Rank 0 demos may use faster attacks or guaranteed critical hits.</p>');
  const byName=new Map(voidWeapons.map(w=>[w.name,w]));
  for(const card of cards){
    const weapon=byName.get(card.querySelector('h3').textContent);
    if(!weapon)continue;
    const footer=card.querySelector('.void-weapon-codex-footer');
    footer.insertAdjacentHTML('beforebegin',codexDemo(weapon.id,weapon.name+' · R0',true));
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

function codexFilm(c,key){
  const column=codexClips.indexOf(key);
  const {name,effect,tip,file}=coreLesson(c.id,key);
  const header=['Basic Attack','Passive','Core Skill · E','Ultimate · Q · 100 energy','Dash · Space','Signature Void Weapon · R0'][column];
  return `<div class="guide-film">
    <div class="guide-media">${codexDemo(file,c.name+' · '+name,key==='weapon')}
      <div class="guide-caption">Values are shown before mastery and other bonuses. Demos may use faster attacks or guaranteed critical hits.</div>
      ${key==='weapon'?'<div class="guide-tip">Only '+c.name+' gets this passive. Other cores keep the stat bonuses.</div>':''}
    </div>
    <div class="guide-copy" aria-live="polite">
      <small>${header}</small>
      <h3>${name}</h3><p id="guideEffect">${highlightEffectNumbers(effect)}</p>
      <div class="guide-tip"><small>In combat</small><p id="guideTip">${tip}</p></div>
    </div>
  </div>`;
}

// These stills are cropped from the same first poses as the in-game portraits.
// paintEvolution would generate a whole animation strip per uncached form.
function codexEvolution(id){
  const spec=ascensions[id],tips=coreTactics[id];
  const portraits=['Base','Lv 5','Lv 10','Lv 15','Lv 20'].map((label,tier)=>
    `<div><span class="guide-portrait" data-form="${tier}" aria-hidden="true" style="background-image:url('assets/codex/${id}-forms.webp');background-position:${tier*25}% 0"></span><small>${label}</small></div>`).join('');
  const step=(label,[title,detail])=>`<article><small>${label}</small><h3>${title}</h3><p>${detail}</p></article>`;
  const paths=spec.paths.map(([name,first,next],i)=>`<article>
    <small>Lv 10 · Path ${i+1}</small><h3>${name}</h3><p>${first}</p>
    <small>Lv 15 · Path upgrade</small><p>${next}</p>
    <p class="guide-tip">${tips.paths[i]}</p>
  </article>`).join('');
  return `<div class="guide-forms">${portraits}</div>
    <p>${id==='nature'?tips.growth:'Per evolution · '+tips.growth+'.'} Level 20 refills your energy.</p>
    ${step('Lv 5 · Awakening',spec.awakening)}
    <h3>Choose a path at level 10</h3><div class="guide-pair">${paths}</div>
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
    <p>Each different exclusive perk counts once toward these bonuses. Trade away its last rank and you lose that point.</p>
    <div class="guide-trio">${milestones}</div>
    <details><summary tabindex="0">${perks.length} exclusive perks</summary><div class="guide-pair">${list}</div></details>
    <h3>Mastery during a run</h3>
    <div class="guide-pair"><article><small>E · Core Skill Mastery · ${PERK_MAX_RANK['CORE SKILL MASTERY']} ranks</small>
      <p>${tips.eRank}</p></article>
      <article><small>Q · Ultimate Mastery · ${PERK_MAX_RANK['ULTIMATE MASTERY']} ranks</small><p>${tips.qRank}</p></article></div>
    <h3>Permanent upgrades</h3><p>Spend Nexus Fragments in the Void Shop. Upgrades apply to all cores on future runs.</p>
    <div class="guide-trio">${ranks}</div>`;
}

function showCoreCodex(){
  state='codex';
  const modal=$('modal');
  $('overlay').classList.remove('hidden','closing');
  modal.className='modal core-codex-modal';
  let selected=cores[0],page='Abilities',key='normal';
  modal.innerHTML=`<div class="core-guide">
    <div class="guide-roster" role="group" aria-label="Choose a core">${cores.map((c,i)=>
      `<button type="button" data-guide-core="${c.id}" style="--tint:${c.color}">
        <span class="guide-portrait" aria-hidden="true" style="background-position:${i*100/(cores.length-1)}% 0"></span>${c.name.replace(/ CORE$/,'')}</button>`).join('')}</div>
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
    bindCodexDemo(panel.querySelector('.guide-play'));
  }
  function clipIcon(id,clip,i){
    if(clip==='weapon')return itemIcon(coreSignature(id));
    if(clip==='dash')return icon('speed','➤');
    return abilityIcon(id,i,coreIconInfo[id].a[i][0]);
  }
  function renderPage(){
    stopCodexVideo();
    for(const b of pages)b.setAttribute('aria-pressed',b.dataset.guidePage===page);
    const {id}=selected;
    if(page==='Abilities'){
      body.innerHTML=`<div class="guide-clips" role="group" aria-label="Choose an ability">${codexClips.map((clip,i)=>
        `<button type="button" data-guide-clip="${clip}">${clipIcon(id,clip,i)}${clipLabels[i]}</button>`).join('')}</div>
        <div class="guide-lesson"></div>`;
      for(const b of body.querySelectorAll('[data-guide-clip]'))b.onclick=()=>{stopCodexVideo();key=b.dataset.guideClip;renderFilm();};
      renderFilm();
    }else if(page==='Evolutions'){
      body.innerHTML=codexEvolution(id);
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
        <span>HP <b>${c.maxHp}</b></span><span>Crit chance <b>${Math.round((c.critChance??.12)*100)}%</b></span>
        <span>Move speed <b>×${c.speed.toFixed(2)}</b></span></div>`;
    renderPage();
  }
  roster.forEach((b,i)=>{b.onclick=()=>select(cores[i]);});
  for(const b of pages)b.onclick=()=>{page=b.dataset.guidePage;renderPage();};
  select(selected);
}
