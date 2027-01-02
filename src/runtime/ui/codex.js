function showUnifiedCodex(tab='cores'){
  stopCodexVideo();
  if(tab==='cores')showCoreCodex();
  else if(tab==='weapons')showVoidWeaponCodex();
  else if(tab==='companions')showCompanionCodex();
  else if(tab==='enemies')showFieldGuide();
  else if(tab==='story')showStoryArchive();
  else showPerkCodex();
}

function addUnifiedCodexTabs(active){
  const modal=$('modal');
  if(!modal)return;
  modal.classList.add('unified-codex-modal');
  modal.querySelectorAll('.world-holo-back').forEach(button=>button.remove());
  const sections=['cores','perks','weapons','companions','enemies','story'];
  const tabs='<nav class="unified-codex-tabs" aria-label="Codex sections">'+sections.map(key=>
    `<button type="button" data-unified-codex-tab="${key}" ${active===key?'aria-current="page"':''}>${key.toUpperCase()}</button>`
  ).join('')+'</nav>';
  modal.insertAdjacentHTML('afterbegin',tabs);
  let content=modal.querySelector('.unified-codex-content');
  if(!content){
    content=document.createElement('div');
    content.className='unified-codex-content';
    const children=Array.from(modal.children).filter(child=>!child.matches('.unified-codex-tabs'));
    children.forEach(child=>content.appendChild(child));
    modal.appendChild(content);
  }
  modal.querySelectorAll('[data-unified-codex-tab]').forEach(button=>{
    const key=button.dataset.unifiedCodexTab;
    button.onclick=key===active?()=>{
      content.scrollTop=0;
      for(const pane of content.querySelectorAll('.guide-body,.guide-reading,.guide-milestones,.archive-scroll,.registry-details,.record-copy'))pane.scrollTop=0;
    }:()=>showUnifiedCodex(key);
  });
  const archiveNav=content.querySelector('.archive-nav');
  if(archiveNav)archiveNav.onkeydown=e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    const enabled=[...archiveNav.querySelectorAll('button:enabled')];
    const delta={ArrowRight:1,ArrowLeft:-1,ArrowUp:-1,ArrowDown:1}[e.key];
    if(!delta||!enabled.includes(e.target))return;
    e.preventDefault();
    const next=enabled[(enabled.indexOf(e.target)+delta+enabled.length)%enabled.length];
    next.focus({preventScroll:true});
    next.click();
  };
  if(active==='perks')bindPerkBook(content);
  if(active==='weapons'||active==='companions'||active==='enemies')bindRegistry(content);
  const tabsNode=modal.querySelector('.unified-codex-tabs');
  tabsNode.insertAdjacentHTML('afterbegin','<button type="button" class="unified-codex-back" aria-label="Back to main menu">←</button>');
  tabsNode.querySelector('.unified-codex-back').onclick=()=>{stopCodexVideo();showMainMenu();};
}

function showCredits(){
  state='credits';
  $('overlay').classList.remove('hidden','closing');
  $('modal').className='modal credits-modal';
  sfx('portal');
  renderDeck(menuHeading('VOID PROTOCOL','CREDITS','credits','creditsBack','main menu'),`<div class="credits-list"><section class="credits-card"><span class="credits-symbol">✦</span><h3>GAME DESIGN</h3><p>thaykhangne</p></section><section class="credits-card"><span class="credits-symbol">⌘</span><h3>PROGRAMMING &amp; ENGINEERING</h3><p>thaykhangne</p></section><section class="credits-card"><span class="credits-symbol">◈</span><h3>GAMEPLAY &amp; SYSTEMS</h3><p>thaykhangne</p></section><section class="credits-card"><span class="credits-symbol">✧</span><h3>ART DIRECTION &amp; VISUAL DESIGN</h3><p>thaykhangne</p></section><section class="credits-card"><span class="credits-symbol">♫</span><h3>AUDIO &amp; SOUND DESIGN</h3><p>thaykhangne</p></section><section class="credits-card"><span class="credits-symbol">▤</span><h3>STORY &amp; WORLD BUILDING</h3><p>thaykhangne</p></section><section class="credits-card"><span class="credits-symbol">⚙</span><h3>UI/UX DESIGN</h3><p>thaykhangne</p></section><section class="credits-card"><span class="credits-symbol">⌁</span><h3>TESTING &amp; QUALITY ASSURANCE</h3><p>thaykhangne</p></section><section class="credits-card"><span class="credits-symbol">∞</span><h3>PRODUCTION</h3><p>thaykhangne</p></section><section class="credits-card credits-inspired-secret" title="CLASSIFIED · DOUBLE-CLICK TO DECRYPT"><span class="credits-symbol">✧</span><h3>INSPIRED BY</h3><p>A certain company, iykyk.</p></section><section class="credits-card"><span class="credits-symbol">🐾</span><h3>CHIEF NAP OFFICER</h3><p>Mr. Fox</p></section><section class="credits-card"><span class="credits-symbol">🐈</span><h3>PAWDUCTIVITY CONSULTANT</h3><p>Mr. Fox</p></section><section class="credits-card"><span class="credits-symbol">🐟</span><h3>QUALITY ASSURANCE · TREATS</h3><p>Mr. Fox</p></section><section class="credits-card"><span class="credits-symbol">🌙</span><h3>LATE-NIGHT SUPERVISION</h3><p>Mr. Fox</p></section></div>`);
  $('modal').querySelectorAll('.credits-card').forEach((card,index)=>{
    card.style.setProperty('--credit-index',index);
    card.addEventListener('pointerenter',()=>sfx('ui'),{passive:true})
  });
  const inspiredSecret=$('modal').querySelector('.credits-inspired-secret');
  let secretClicks=0;
  let secretClickTimer=null;
  if(inspiredSecret){
    inspiredSecret.addEventListener('dblclick',()=>{
      sfx('ultimate');
      const popup=document.createElement('div');
      popup.className='credits-easter-egg-backdrop';
      popup.style.cssText='position:fixed!important;inset:0!important;left:0!important;top:0!important;right:0!important;bottom:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;max-width:none!important;max-height:none!important;margin:0!important;padding:16px!important;box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;overflow:auto!important;z-index:2147483647!important;transform:none!important';
      popup.innerHTML=`<section class="credits-easter-egg" role="dialog" aria-modal="true" aria-labelledby="vcorpRoastTitle"><div class="credits-easter-egg-tag">UNAUTHORIZED TRANSMISSION · V-CORP</div><h3 id="vcorpRoastTitle">TO V-CORP MANAGEMENT</h3><p>You cut the night shift. The black hole kept its hours.</p><p>You sent me to close Singularities. One of them had teeth.</p><p>I.G.P.A. has itemised the bite marks. Please find our invoice attached.</p><p class="credits-easter-egg-signoff">TRANSMISSION ENDS · NO EXECUTIVE SUMMARY PROVIDED</p><button type="button" class="btn" data-dismiss-vcorp>CLOSE CHANNEL</button></section>`;
      document.body.appendChild(popup);
      const close=()=>{popup.remove();document.removeEventListener('keydown',onKey);sfx('ui')};
      popup.querySelector('[data-dismiss-vcorp]').onclick=close;
      popup.addEventListener('click',event=>{if(event.target===popup)close()});
      const onKey=event=>{
        if(event.key==='Escape'&&popup.isConnected){event.preventDefault();close();document.removeEventListener('keydown',onKey)}
      };
      document.addEventListener('keydown',onKey);
      popup.querySelector('button').focus()
    })
  }
  $('creditsBack').onclick=()=>{sfx('ui');showMainMenu()}
}

function showStoryArchive(open='reports'){
  state='storyarchive';
  const progress=saveData.storyProgress||{};
  const seen=new Set(progress.seenScenes||[]),files=new Set(progress.recoveredFiles||[]);
  const scenes=allStoryScenes.filter(scene=>seen.has(scene.id));
  const memos=corporateMemos.filter(memo=>files.has(memo.id));
  const esc=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const reports=worlds.map((w,index)=>{
    const total=corporateMemos.filter(m=>m.worldIndex===index).length;
    const count=memos.filter(m=>m.worldIndex===index).length;
    return `<article class="report" style="--ink:${w.accent}">
      <i aria-hidden="true" style="background-position:${index%2*100}% ${index>1?100:0}%"></i>
      <div><small>Sector ${String(index+1).padStart(2,'0')}</small><h3>${esc(w.name)}</h3>
      <p>${count===total?'Investigation complete.':'Reach Room 10 for evidence. Clear the sector for the remaining reports.'}</p></div>
      <div class="report-progress">${count} / ${total} records recovered
        <div aria-hidden="true">${Array.from({length:total},(_,i)=>'<b class="'+(i<count?'found':'')+'"></b>').join('')}</div>
      </div></article>`;
  }).join('');
  const transmissions=scenes.map(s=>`<button type="button" class="transmission" data-replay-scene="${esc(s.id)}" style="--ink:${esc(s.accent||'#72f6ff')}">
    <small>${esc(s.chapter)}</small><b>${esc(s.title)}</b><span>▶ Replay transmission</span></button>`).join('');
  const documents=memos.map(m=>`<article class="memo">
    <small>${esc(m.code)} · Internal</small><h3>${esc(m.title)}</h3><p>${esc(m.summary)}</p>
    <details><summary>Open document</summary><p>${esc(m.body)}</p></details>
    <button type="button" data-replay-memo="${esc(m.id)}">▶ Replay recovery</button></article>`).join('');
  const folders=[
    ['reports','Sector reports',worlds.length,reports],
    ['transmissions','Transmissions',scenes.length+' / '+allStoryScenes.length,transmissions||'<p>Start a Campaign run to unlock your first briefing.</p>'],
    ['memos','Internal memos',memos.length+' / '+corporateMemos.length,documents||'<p>Reach Room 10 for your first report. Clear the sector for the rest.</p>']
  ];
  $('overlay').classList.remove('hidden','closing');
  const modal=$('modal');
  modal.className='modal story-archive-modal';
  modal.innerHTML=`<div class="archive logbook">
    <div class="archive-bar"><h2>V-Corp story archive</h2><small>Recovered records · Access restricted</small></div>
    <div class="archive-split"><div class="archive-nav" role="group" aria-label="Story folders">
      ${folders.map(([key,label,count])=>`<button type="button" data-folder="${key}" aria-pressed="${open===key}">${label} <b>${count}</b></button>`).join('')}
    </div><div class="archive-scroll" tabindex="0" aria-label="Recovered records">
      ${folders.map(([key,label,count,contents])=>`<section data-archive="${key}" ${open===key?'':'hidden'}>
        <div class="archive-title"><h3>${label}</h3><small>${count} ${key==='reports'?'sectors':'recovered'}</small></div>
        <div class="log-entries">${contents}</div></section>`).join('')}
    </div></div></div>`;
  addUnifiedCodexTabs('story');
  const foldersNav=modal.querySelectorAll('[data-folder]');
  for(const b of foldersNav)b.onclick=()=>{
    for(const button of foldersNav)button.setAttribute('aria-pressed',button===b);
    for(const section of modal.querySelectorAll('[data-archive]'))section.hidden=section.dataset.archive!==b.dataset.folder;
    modal.querySelector('.archive-scroll').scrollTop=0;
  };
  modal.querySelectorAll('[data-replay-memo]').forEach(button=>button.onclick=()=>{
    const memo=memos.find(item=>item.id===button.dataset.replayMemo);
    if(memo)narrative.replay(loreRecovery(memo),()=>{
      showStoryArchive('memos');
      const replay=[...modal.querySelectorAll('[data-replay-memo]')].find(b=>b.dataset.replayMemo===memo.id);
      replay?.focus();
    });
  });
  modal.querySelectorAll('[data-replay-scene]').forEach(button=>button.onclick=()=>{
    const scene=scenes.find(item=>item.id===button.dataset.replayScene);
    if(scene)narrative.replay(signalEnding(withEvidence(scene,progress.recoveredFiles),progress.signalEnding),()=>{
      showStoryArchive('transmissions');
      const replay=[...modal.querySelectorAll('[data-replay-scene]')].find(b=>b.dataset.replayScene===scene.id);
      replay?.focus();
    });
  });
}

// Keep discovery, ranks and active bonuses tied to the saved collection.
// Unknown entries contribute a numbered lock only, including in accessibility labels.
function registryMarkup(title,items,owned,summary,intro,filters,describe,portrait=itemIcon){
  const first=Math.max(0,items.findIndex(item=>owned[item.id]));
  const choices=items.map((item,i)=>{
    const entry=owned[item.id];
    return `<button type="button" data-record="${i}" aria-pressed="${i===first}" style="--ink:${entry?item.color:'#889ab5'}"
      aria-label="${entry?item.name:'Undiscovered '+(i+1)}">
      <span>${portrait(item,!entry)}</span><b>${entry?item.name:'No. '+String(i+1).padStart(2,'0')}</b>
    </button>`;
  }).join('');
  const cards=items.map((item,i)=>{
    const entry=owned[item.id];
    const [tag,info]=describe(item,entry);
    return `<article class="record ${entry?'is-discovered':'is-undiscovered'}" style="--tint:${entry?item.color:'#91a6c4'}" ${i===first?'':'hidden'}>
      <div class="record-display">
        <div class="record-art" aria-hidden="true"><div class="guide-dial"><i></i><i></i></div>
          <div class="guide-orbit"></div>${portrait(item,!entry)}</div>
        <div class="record-title"><small>${tag}</small><h3>${entry?item.name:'Undiscovered'}</h3></div>
      </div>
      <div class="record-copy" tabindex="0">${info}</div>
    </article>`;
  }).join('');
  return `<div class="archive registry">
    <div class="archive-bar"><h2>${title}</h2><div class="archive-totals">${summary.map(([key,value])=>`<span>${key} <b>${value}</b></span>`).join('')}</div></div>
    <div class="registry-layout">
      <div class="registry-index">${filters}
        <div class="registry-choices" role="group" aria-label="Choose from ${title}">${choices}</div>
      </div>
      <div class="registry-details"><div class="registry-lead">${intro}</div>
        <div class="registry-pages" aria-live="polite">${cards||'<p>No matching entries.</p>'}</div>
      </div>
    </div></div>`;
}

function bindRegistry(content){
  const list=content.querySelector('.registry-choices');
  const cards=content.querySelectorAll('.record');
  const buttons=list.querySelectorAll('[data-record]');
  const reveal=b=>b.scrollIntoView({block:'nearest',inline:'nearest'});
  for(const [i,b] of buttons.entries()){
    if(b.getAttribute('aria-pressed')==='true')reveal(b);
    b.onclick=()=>{
      if(b.getAttribute('aria-pressed')==='true')return;
      stopCodexVideo();
      buttons.forEach((button,j)=>{
        button.setAttribute('aria-pressed',i===j);
        cards[j].hidden=i!==j;
      });
      cards[i].querySelector('.record-copy').scrollTop=0;
      content.querySelector('.registry-details').scrollTop=0;
      reveal(b);
    };
    b.onkeydown=e=>{
      if(e.altKey||e.metaKey||e.ctrlKey)return;
      if(!e.key.startsWith('Arrow'))return;
      const cols=Math.max(1,[...buttons].filter(el=>el.offsetTop===buttons[0].offsetTop).length);
      const delta={ArrowRight:1,ArrowLeft:-1,ArrowUp:-cols,ArrowDown:cols}[e.key];
      if(!delta)return;
      e.preventDefault();
      const next=buttons[(i+delta+buttons.length)%buttons.length];
      next.focus({preventScroll:true});
      next.click();
    };
  }
}

function showVoidWeaponCodex(){
  state='voidweapon-codex';
  let category='all';
  const modal=$('modal');
  const owned=Object.fromEntries(getOwnedVoidWeapons(saveData).map(weapon=>[weapon.id,weapon]));
  const ranks=Object.values(saveData.voidWeaponRefinements||{});
  const summary=[['Discovered',Object.keys(owned).length+' / '+voidWeapons.length],
    ['Refined',ranks.filter(r=>r>0).length],['Max rank',ranks.filter(r=>r>=MAX_VOID_WEAPON_REFINEMENT).length]];
  const intro='Use spare copies to refine weapons up to rank 5. Each rank improves stats and passives.';
  function describe(weapon,entry){
    if(!entry)return ['Void weapon · Locked','<div class="record-lock">Find in Void Shop → Mystery Deliveries</div>'];
    const rank=entry.refinementLevel||0;
    const equipped=Object.entries(saveData.equippedVoidWeapons||{}).filter(([,id])=>id===weapon.id)
      .map(([id])=>cores.find(c=>c.id===id)?.name||id.toUpperCase());
    const rarity=weapon.rarity||'legendary';
    const stars=rarity==='legendary'?5:rarity==='unique'?4:3;
    return [rarity+' · '+(weapon.category||'signature')+' · '+'★'.repeat(stars),`
      <div class="record-rank"><b>R${rank}/${MAX_VOID_WEAPON_REFINEMENT}</b>
        <span>${rank>=MAX_VOID_WEAPON_REFINEMENT?'Max rank':(MAX_VOID_WEAPON_REFINEMENT-rank)+' to max'}</span></div>
      <p>${weapon.description}</p>
      <div class="record-stats">${weaponStatMarkup(entry)}</div>
      <h4>${weapon.passive.name}</h4><p class="record-effect">${highlightEffectNumbers(entry.passive.description)}</p>
      <div class="record-footer"><span>Owned ×${entry.copies}</span><span>${equipped.length?'Equipped · '+equipped.join(', '):'Unequipped'}</span></div>`];
  }
  const matches=(w,key)=>key==='all'||(w.category||'signature')===key;
  function render(){
    const entries=voidWeapons.filter(w=>matches(w,category));
    const filters=`<div class="archive-switch" role="group" aria-label="Weapon category">${['all','general','signature'].map(key=>
      `<button type="button" data-weapon-category="${key}" aria-pressed="${key===category}">${key} <b>${voidWeapons.filter(w=>matches(w,key)).length}</b></button>`).join('')}</div>`;
    modal.className='modal void-weapon-codex-modal';
    modal.innerHTML=registryMarkup('Void weapons',entries,owned,summary,intro,filters,describe);
    modal.querySelectorAll('[data-weapon-category]').forEach(button=>button.onclick=()=>{
      if(button.dataset.weaponCategory===category)return;
      category=button.dataset.weaponCategory;
      render();
      modal.querySelector('[data-weapon-category="'+category+'"]').focus({preventScroll:true});
    });
    addUnifiedCodexTabs('weapons');
  }
  $('overlay').classList.remove('hidden','closing');
  sfx('portal');
  render();
}

function showCompanionCodex(){
  state='companion-codex';
  const modal=$('modal');
  const safe=normalizeCompanionSave(saveData);
  const owned=Object.fromEntries(getOwnedCompanions(safe).map(companion=>[companion.id,companion]));
  const summary=[['Recruited',Object.keys(owned).length+' / '+companions.length],
    ['Equipped',owned[safe.equippedCompanionId]?.name||'None'],['Access',safe.companionSystemUnlocked?'Unlocked':'Locked']];
  const intro='Recruit companions through Mystery Deliveries. Equip one in Core Loadout.'+
    (safe.companionSystemUnlocked?'':' Clear Sector 1, Room 10 to equip a companion.');
  function describe(c,entry){
    if(!entry)return ['Companion · Locked','<div class="record-lock">Not recruited</div>'];
    const roles=c.role.map(role=>role.replace(/-/g,' ')).join(' / ');
    const moves=[['Basic attack',c.basicAttack],['Passive',c.passive],['Signature',c.signature]];
    return [c.rarity+' · '+'★'.repeat(c.stars)+' · '+roles,`
      <strong>${c.epithet}</strong> · ${elementLabel(c.element)}<p>${c.visual}</p>
      ${c.archiveNote?'<p><i>'+c.archiveNote+'</i></p>':''}
      ${moves.map(([label,move])=>`<h4>${label} · ${move.name}</h4><p>${highlightEffectNumbers(move.description)}</p>`).join('')}
      <div class="record-footer"><span>Owned ×${safe.companionInventory[c.id]}</span><span>${safe.equippedCompanionId===c.id?'Currently equipped':'Available'}</span></div>`];
  }
  $('overlay').classList.remove('hidden','closing');
  sfx('portal');
  modal.className='modal companion-codex-modal';
  modal.innerHTML=registryMarkup('Companions',companions,owned,summary,intro,'',describe);
  addUnifiedCodexTabs('companions');
}

// Build the Perks page only for the visit. The modal is its sole owner.
function preparePerkCodex(){
  const content=document.createElement('div');
  content.className='unified-codex-content';
  // Earlier saves still use legacy evolution titles. Show only ranked perks
  // here, with current evolutions drawn separately from the core guide.
  const subtitles={
    ember:'Ignitions, fireball combos and Ring of Fire pulses.',
    corvus:'Brand targets to lower DEF and guide the flock.',
    frost:'Chill stacks, ice arrows, shatters and emergency wards.',
    flash:'Chained bolts, critical strikes and Static Shock.',
    nature:'Roots, healing and attack drones.',
    elemental:'Elemental marks, cube attacks and four-element combos.',
    vengeance:'Blood Shield, crimson blades and Bleed.',
    remielle:'Lumine stacks, Lumox echoes and Prism Flight.',
    nova:'Rend, Event Horizon and Black Sun.'
  };
  const general={key:'general',title:'SHARED PERKS',sub:'Perks last for the current run.',accent:'#72f6ff',items:[]};
  const groups=cores.map(c=>({key:c.id,title:c.name.replace(/ CORE$/,'')+' EXCLUSIVE PERKS',accent:c.color,sub:subtitles[c.id],items:[]}));
  for(const entry of PERKCODEXDATA){
    const title=entry[0];
    if(!PERK_MAX_RANK[title])continue;
    const owner=perkOwner(title);
    const group=groups.find(g=>g.key===owner);
    (group||general).items.push(entry);
  }
  const card=([title,glyph,text])=>{
    const rare=PERK_RARITY[title.trim().toUpperCase()]==='rare';
    return `<article class="perk-item${rare?' rare':''}"><div>${perkIcon(glyph,title)}<b>${title}</b></div>
      <p>${String(text||'').replace(/^RARE ·\s*/i,'')}</p>
      <small>${rare?'✦ Rare · ':''}Max rank ${PERK_MAX_RANK[title]}</small></article>`;
  };
  const jumps=cores.map((c,i)=>`<button type="button" style="--portrait:${i*100/(cores.length-1)}%" data-codex-jump="${c.id}">${c.name.replace(/ CORE$/,'')}</button>`).join('');
  const sections=[general,...groups].map(g=>{
    const form=dashForms[g.key];
    const milestones=coreIconInfo[g.key]?.e.map((entry,i)=>
      `<article class="perk-item evolution"><div>${evolutionIcon(g.key,i,'✦')}<b>LV ${(i+1)*5} · ${entry[1]}</b></div><p>${entry[2]}</p></article>`).join('')||'';
    const dash=form?`<div class="perk-thresholds">${form.tiers.map(t=>`<div>
      <strong>${t.name} · ${t.key}</strong><p><b>${t.at} ${t.at===1?'perk':'perks'}</b> ${t.base}</p>
      <p><b>${t.enhance} different perks</b> ${t.boost}</p></div>`).join('')}</div>`:'';
    return `<section id="codex-section-${g.key}" class="perk-chapter" style="--ink:${g.accent}">
      <div class="archive-title"><h3>${g.title}</h3><small>${g.items.length+(milestones?4:0)} entries</small></div>
      <p>${g.sub}</p>${dash}<div class="perk-list">${milestones}${g.items.map(card).join('')}</div></section>`;
  }).join('');
  content.innerHTML=`<div class="archive perk-book">
    <div class="archive-bar"><h2>Perk Codex</h2>
      <div class="perk-controls"><input type="search" placeholder="Find a perk or effect" aria-label="Search perks and evolutions">
        <button type="button" aria-pressed="false">✦ Rare perks</button></div>
    </div>
    <div class="archive-split"><div class="archive-nav" role="group" aria-label="Jump to perk group">
      <button type="button" data-shared aria-pressed="true">Shared</button>${jumps}
    </div><div class="archive-scroll" tabindex="0" aria-label="Perks">
      ${sections}<p class="no-perks" hidden>No matches. Try another search or turn off the rare filter.</p>
    </div></div></div>`;
  content.querySelectorAll('[data-codex-jump]').forEach(btn=>btn.onclick=()=>{
    const target=$('codex-section-'+btn.dataset.codexJump);
    if(target)target.scrollIntoView({behavior:'instant',block:'start'});
  });
  return content;
}

// Filtering never reconstructs icons or changes a saved build.
function bindPerkBook(content){
  const search=content.querySelector('input'),rare=content.querySelector('.perk-controls button');
  const list=content.querySelector('.archive-scroll');
  const links=[...content.querySelectorAll('.archive-nav button')];
  const chapters=[...list.querySelectorAll('.perk-chapter')];
  const entries=chapters.map(chapter=>[...chapter.querySelectorAll('.perk-item,.perk-thresholds>div')].map(node=>({
    node,text:node.textContent.toLowerCase(),rare:node.classList.contains('rare')
  })));
  const mark=()=>{
    // Measure in the same scaled coordinates as the scrollport.
    const bounds=list.getBoundingClientRect();
    const active=chapters.findIndex(c=>!c.hidden&&c.getBoundingClientRect().bottom>bounds.top+32*bounds.height/list.clientHeight);
    if(active===-1){links.forEach(b=>b.setAttribute('aria-pressed','false'));return;}
    if(links[active].getAttribute('aria-pressed')==='true')return;
    links.forEach((b,i)=>b.setAttribute('aria-pressed',i===active));
    links[active].scrollIntoView({block:'nearest',inline:'nearest'});
  };
  links[0].onclick=()=>{list.scrollTop=0;};
  const update=()=>{
    const term=search.value.trim().toLowerCase();
    const rareOnly=rare.getAttribute('aria-pressed')==='true';
    chapters.forEach((chapter,i)=>{
      const matchesGroup=chapter.querySelector('h3').textContent.toLowerCase().includes(term);
      const cards=entries[i];
      for(const item of cards)item.node.hidden=(rareOnly&&!item.rare)||(!matchesGroup&&!item.text.includes(term));
      const tiers=chapter.querySelector('.perk-thresholds');
      if(tiers)tiers.hidden=![...tiers.children].some(el=>!el.hidden);
      chapter.hidden=links[i].disabled=cards.every(item=>item.node.hidden);
    });
    list.querySelector('.no-perks').hidden=chapters.some(c=>!c.hidden);
    list.scrollTop=0;
    mark();
  };
  search.oninput=update;
  rare.onclick=()=>{
    rare.setAttribute('aria-pressed',rare.getAttribute('aria-pressed')!=='true');
    update();
  };
  list.onscroll=mark;
}

function showPerkCodex(){
  state='codex';
  const perkCodexContent=preparePerkCodex();
  $('overlay').classList.remove('hidden','closing');
  const modal=$('modal');
  modal.className='modal codex-modal';
  modal.replaceChildren(perkCodexContent);
  addUnifiedCodexTabs('perks');
  perkCodexContent.scrollTop=0;
}

function fieldRoster(){
  const tactics={
    leech:['An attached Leech drains 4 energy every half second for up to 3 seconds.','Dash to throw it off and stun it.'],
    mimic:['Imitates a repair kit. A tiny pink light gives it away. It lunges when you get close.','Shoot through it or use area damage. Real kits have a mint light and restore 6% HP.'],
    collector:['Steals a loose XP drop, then turns and runs. The pink lights mean it’s carrying XP.','Intercept it before the room ends. Destroy it to get the full drop back.'],
    stalker:['Slips off radar for 0.78s when your primary attack locks on. It circles towards your flank.','Use area attacks during the cloak. It needs 4.2s between phase shifts.'],
    parasite:['Dives into a nearby wreck. After 1.25s the host gets back up at 55% HP.','Hit the green lights before the shell opens. Raised hulls have no loot and cannot rise again.'],
    warden:['Pulses every 2.8s. Nearby allies gain an 18% shield and +8 DEF for 3s. The aura never stacks.','Draw the pack outside the violet ring or focus the Warden first.'],
    chaser:['Flies straight at the nearest target.','Lead it through piercing fire.'],
    runner:['Closes fast and deals light contact damage.','Cut across its path and keep moving.'],
    shooter:['Keeps its distance. A small spark at its eye precedes a quick dart.','Move sideways when the eye brightens.'],
    tank:['Heavy hull, high contact damage and strong knockback resistance.','Stay outside its reach and stack damage over time.'],
    hunter:['Weaves across the pursuit path to catch you on a turn.','Fly wide arcs and keep an escape route open.'],
    artillery:['Locks a heading for 0.9s. The chevron on its hull points along the shot.','Move across the chevron before the shell leaves.'],
    rammer:['Flashes red, locks its heading and charges for 0.48s.','Dodge across the rush. A direct hit deals double contact damage.']
  };
  const patrols=Object.keys(tactics).map(role=>{
    const special=specialists.find(e=>e.role===role);
    const sector=worlds.findIndex(w=>w.enemies.some(e=>e.role===role));
    const hull=special||worlds[sector].enemies.find(e=>e.role===role);
    const [behavior,counter]=tactics[role];
    return {...hull,id:role,name:role,local:!special,sector,behavior,counter,
      preview:true,special:!!special,
      r:['warden','tank'].includes(role)?12:['shooter','artillery'].includes(role)?9:8,
      where:special?'Room '+special.room+'+  ·  Wave '+special.wave+'+':worlds.filter(w=>w.enemies.some(e=>e.role===role)).map(w=>w.name).join(' · ')};
  });
  const patterns={
    serpent:['Green light gathers at both fangs. Each releases two fans of split-tailed venom.','Wait for both bursts before crossing.'],
    seraph:['Six wing joints kindle in gold. Their burning feathers converge on your position at lock-on.','Move sideways once the lights lock. Watch the central fan below half HP.'],
    wyrm:['The jaw fills with embers before three bursts of molten cores follow the same lanes.','Slip between the first pair and hold until the third burst.'],
    crab:['Cyan plates close around each claw. Both release fans of armored shells. A central fan joins at half HP.','Step beyond the crossing point before weaving back.'],
    monarch:['Ice crystals form a row across your path, then launch as parallel lances.','Move past either end of the wall during the warning.'],
    oracle:['The iris opens into four petals. Each releases three smaller eyes.','Take the wide space between clusters. Watch the extra petal at half HP.']
  };
  const chiefs=titans.map(e=>{
    const locations=[];
    let sector;
    for(const w of worlds)for(const n of [5,10,15]){
      const b=campaignTitan(w.id,n);
      if(b?.pattern===e.pattern&&!b.pale){
        sector??=w.id;
        locations.push(w.name+' '+n);
      }
    }
    return {...e,sector,name:e.type,behavior:patterns[e.pattern][0],counter:patterns[e.pattern][1],where:locations.join(' · ')+' · Survival'};
  });
  const sentinels=[5,10,15].map(n=>{
    const e=campaignTitan(4,n),[behavior,counter]=patterns[e.pattern];
    return {...e,sector:4,name:e.type,behavior,counter,where:worlds[4].name+' · Room '+n};
  });
  const sectors=worlds.slice(0,4);
  const captains=sectors.map(w=>({
    name:campaignBossName(5,w.id),art:w.id,sector:w.id,color:w.accent,captain:true,r:23,pattern:'fan',
    where:w.name+' · Room 5',
    behavior:'Alternates a fan of bright darts with two groups of forked bolts. Watch the sparks along its rim.',
    counter:'Dodge the middle dart. At half HP a new shot fills the gap between the two groups.'
  }));
  const wells=sectors.map(w=>({
    name:w.boss,art:4+w.id,sector:w.id,color:w.accent,well:true,r:43,where:w.name+' · Room 20',
    behavior:'The bright rim releases a fan of hollow cores. The next volley fires through the previous gaps.',
    counter:'Move between the marked lanes. At half HP the fans widen and the pause between them shortens.'
  }));
  const bosses=chiefs.concat(captains,[
    {name:'Dread Warden',art:7,color:'#ff94ec',pattern:'fan',where:'Survival',behavior:'Locks a fan of rose darts onto your position. The fan widens as waves advance.',counter:'Move across the outer lane before the first volley.'},
    {name:'Solar Tyrant',art:4,color:'#ffbf61',pattern:'nova',where:'Survival',behavior:'Launches a full circle of blazing coals.',counter:'Pull away to widen the gaps. Save a dash for the follow-up.'},
    {name:'Rift Reaper',art:5,color:'#91faff',pattern:'fork',where:'Survival',behavior:'Splits blue, forked shots across two angled fans.',counter:'Use the middle until half HP. Then watch for the center shot.'}
  ],wells,sentinels,[
    {name:worlds[4].boss,sector:4,sun:true,where:'Pale Terminus · Room 20',behavior:'Gold rings leave two opposing openings. Twin jets then sweep the marked sectors. Each phase shortens the gap between attacks.',counter:'Slip through an opening in the ring. Leave the yellow sectors before the jets ignite.'}
  ]).map((e,i)=>({color:'#ffe68d',r:34,...e,id:'boss'+i,isBoss:true,preview:true}));
  return {patrols,bosses,signals:signals.map(s=>({...s,signal:true,name:s.title}))};
}

function showFieldGuide(group='patrols',focus=0){
  state='codex';
  const modal=$('modal'),groups=fieldRoster(),items=groups[group];
  const log=saveData.storyProgress?.signalLog||{};
  const intro={
    patrols:'Watch the hull lights. Only bosses project attack lanes.',
    bosses:'Watch the lights gather. The dashed lines show where the next shots will travel.',
    signals:'Two calls per sector. Gold marks identify hunt targets. Destroy both before clearing the room.'
  };
  const index=items.map((e,i)=>({...e,slot:i}));
  const buttons=Object.keys(groups).map(key=>'<button data-field="'+key+'" aria-pressed="'+(group===key)+'">'+key+'</button>').join('');
  function describe(e){
    if(e.signal){
      const last=log[e.id],option=last&&signalOptions(e,last.returning)[last.index];
      return [option?'Signal recovered':'Unanswered', '<p>'+e.brief+'</p><h4>Last response</h4>'+
        (option?'<p>'+option.title+'</p><p class="record-effect">'+option.line.text+'</p><button class="field-replay" data-call="'+e.slot+'">Replay call →</button>':
        '<p>Listen for this signal between Campaign rooms. Your decision will appear here.</p>')];
    }
    const def=e.sun||e.well?14:enemyArmor(e);
    return [e.isBoss?'Boss pattern':'Fleet recognition','<div class="record-rank"><b>'+def+' DEF</b><span>Base defense</span></div>'+
      '<p>'+e.behavior+'</p><h4>Counter</h4><p class="record-effect">'+e.counter+'</p><h4>Contact</h4><p>'+e.where+'</p>'];
  }
  $('overlay').classList.remove('hidden','closing');
  modal.className='modal void-weapon-codex-modal field-guide';
  modal.innerHTML=registryMarkup('Field guide',index,Object.fromEntries(index.map(e=>[e.id,e])),
    [['Patrols',groups.patrols.length],['Bosses',groups.bosses.length],['Calls',signals.filter(s=>log[s.id]).length+'/'+signals.length]],
    intro[group],'<div class="archive-switch">'+buttons+'</div>',describe,
    e=>'<canvas width="1" height="1" aria-hidden="true" data-hull="'+e.slot+'"></canvas>');
  addUnifiedCodexTabs('enemies');
  const panel=modal.querySelector('.registry');
  for(const b of panel.querySelectorAll('[data-field]'))b.onclick=()=>showFieldGuide(b.dataset.field);
  for(const b of panel.querySelectorAll('[data-call]'))b.onclick=()=>{
    const e=index[b.dataset.call],last=log[e.id];
    const lines=last.returning?e.returnLines:e.lines;
    const response=signalOptions(e,last.returning)[last.index];
    const selection={speaker:'EXPLORER',role:'LOGGED DECISION',text:response.title+'.',expression:'calm'};
    const scene=signalScene(e,[...lines,selection,response.line]);
    scene.worldIndex=last.world;scene.room=last.room;
    narrative.play(scene,{force:true,markSeen:false,onComplete:()=>showFieldGuide('signals',e.slot)});
  };
  // Thumbnails stay still. Only the selected record runs a demonstration.
  for(const canvas of panel.querySelectorAll('[data-hull]')){
    const entry=index[canvas.dataset.hull];
    if(entry.preview&&canvas.closest('.record-art'))canvas.remove();
    else paintFieldUnit(canvas,entry,0,coreMedia);
  }
  let preview,entry,portrait,last=0,handle;
  function animate(time){
    if(!panel.isConnected||reducedMotion.matches)return;
    if(time-last>=49){
      const dt=Math.min(.1,(time-last)/1000);
      if(entry.preview)preview.draw(dt);
      else if(Math.floor(time/100)!==Math.floor(last/100))paintFieldUnit(portrait,entry,Math.floor(time/100),coreMedia);
      last=time;
    }
    handle=requestAnimationFrame(animate);
  }
  function select(){
    const active=panel.querySelector('[data-record][aria-pressed="true"]');
    const next=index[active.dataset.record];
    if(entry===next)return;
    if(handle!=null)cancelAnimationFrame(handle);
    entry=next;
    const art=panel.querySelector('.record:not([hidden]) .record-art');
    if(entry.preview){
      preview??=createAttackPreview(coreMedia,cores,{lockSectorFan,fireSectorFan,sunTexture,drawFirstAid,drawPatrolCue});
      art.classList.add('attack-stage');
      art.append(preview.canvas);
      preview.start(entry);
      preview.draw(0,reducedMotion.matches);
      if(entry.sun&&reducedMotion.matches){
        const sun=sunTexture();
        if(!sun.complete)sun.addEventListener('load',()=>{
          if(panel.isConnected&&entry===next){preview.start(entry);preview.draw(0,true);}
        },{once:true});
      }
    }else{
      portrait=art.querySelector('canvas');
      paintFieldUnit(portrait,entry,0,coreMedia);
    }
    last=performance.now();
    if(!reducedMotion.matches)handle=requestAnimationFrame(animate);
  }
  panel.querySelector('.registry-choices').addEventListener('click',select);
  if(focus)panel.querySelector('[data-record="'+focus+'"]').click();
  select();
}
