function showUnifiedCodex(tab='perks'){
  stopCodexVideo();
  if(tab==='cores')showCoreCodex();
  else if(tab==='weapons')showVoidWeaponCodex();
  else if(tab==='companions')showCompanionCodex();
  else if(tab==='story')showStoryArchive();
  else showPerkCodex();
}

function addUnifiedCodexTabs(active){
  const modal=$('modal');
  if(!modal)return;
  modal.classList.add('unified-codex-modal');
  modal.querySelectorAll('.world-holo-back').forEach(button=>button.remove());
  const sections=['cores','perks','weapons','companions','story'];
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
    button.onclick=key===active?()=>{content.scrollTop=0;}:()=>showUnifiedCodex(key);
  });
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
      popup.innerHTML=`<section class="credits-easter-egg" role="dialog" aria-modal="true" aria-labelledby="vcorpRoastTitle"><div class="credits-easter-egg-tag">UNAUTHORIZED TRANSMISSION · V CORP</div><h3 id="vcorpRoastTitle">TO V CORP MANAGEMENT</h3><p>You cut the night shift. The black hole kept its hours.</p><p>We asked for two engineers and a new coolant pump. You sent a wellness survey and a pizza.</p><p>The pump took the survey. It’s still leaking.</p><p class="credits-easter-egg-signoff">TRANSMISSION ENDS · NO EXECUTIVE SUMMARY PROVIDED</p><button type="button" class="btn" data-dismiss-vcorp>CLOSE CHANNEL</button></section>`;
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

function showStoryArchive(){
  state='storyarchive';
  const progress=saveData.storyProgress||{seenScenes:[],recoveredFiles:[]};
  const seen=new Set(progress.seenScenes||[]),files=new Set(progress.recoveredFiles||[]);
  const scenes=allStoryScenes.filter(scene=>seen.has(scene.id));
  const memos=corporateMemos.filter(memo=>files.has(memo.id));
  const worldsWithProgress=worlds.map((w,index)=>({index,name:w.name||('SECTOR '+(index+1)),recovered:memos.filter(memo=>memo.worldIndex===index).length,total:corporateMemos.filter(memo=>memo.worldIndex===index).length}));
  const esc=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  $('overlay').classList.remove('hidden','closing');
  const modal=$('modal');
  modal.className='modal story-archive-modal';
  const sceneCards=scenes.length?scenes.map(scene=>'<button type="button" class="story-archive-scene" data-replay-scene="'+esc(scene.id)+'" style="--story-accent:'+esc(scene.accent||'#72f6ff')+'"><small>'+esc(scene.chapter)+'</small><b>'+esc(scene.title)+'</b><span>REPLAY TRANSMISSION ↗</span></button>').join(''):'<p class="story-archive-empty">Start a Campaign run to unlock your first briefing.</p>';
  const memoCards=memos.length?memos.map(memo=>'<article class="story-memo"><div class="story-memo-code">'+esc(memo.code)+' · INTERNAL</div><h3>'+esc(memo.title)+'</h3><p class="story-memo-summary">'+esc(memo.summary)+'</p><details><summary>OPEN DOCUMENT</summary><p>'+esc(memo.body)+'</p></details></article>').join(''):'<p class="story-archive-empty">Reach Room 10 for your first report. Clear the sector for the rest.</p>';
  modal.innerHTML='<div class="eyebrow">RECOVERED RECORDS · ACCESS RESTRICTED</div><h2>V CORP STORY ARCHIVE</h2><section class="story-archive-section"><div class="story-archive-heading"><h3>SECTOR REPORTS</h3><span>PROGRESS</span></div><div class="story-archive-grid">'+worldsWithProgress.map(world=>'<article class="story-memo"><div class="story-memo-code">SECTOR '+(world.index+1)+'</div><h3>'+esc(world.name)+'</h3><p class="story-memo-summary">'+world.recovered+' / '+world.total+' records recovered</p><p class="story-memo-summary">'+(world.recovered===world.total?'Investigation complete.':'Reach Room 10 for evidence. Clear the sector for the remaining reports.')+'</p></article>').join('')+'</div></section><section class="story-archive-section"><div class="story-archive-heading"><h3>TRANSMISSIONS</h3><span>'+scenes.length+' / '+allStoryScenes.length+' RECOVERED</span></div><div class="story-archive-grid">'+sceneCards+'</div></section><section class="story-archive-section"><div class="story-archive-heading"><h3>INTERNAL MEMOS</h3><span>'+memos.length+' / '+corporateMemos.length+' RECOVERED</span></div><div class="story-memo-list">'+memoCards+'</div></section>';
  modal.querySelectorAll('[data-replay-scene]').forEach(button=>button.onclick=()=>{
    const scene=allStoryScenes.find(item=>item.id===button.dataset.replayScene);
    if(scene)narrative.replay(withEvidence(scene,progress.recoveredFiles),showStoryArchive)
  });

  addUnifiedCodexTabs('story');
}

function showVoidWeaponCodex(){
  state='voidweapon-codex';
  let category='all';
  const modal=$('modal');
  const render=()=>{
    const ownedMap=Object.fromEntries(getOwnedVoidWeapons(saveData).map(weapon=>[weapon.id,weapon]));
    const ownedCount=voidWeapons.filter(weapon=>ownedMap[weapon.id]).length;
    const refinedCount=voidWeapons.filter(weapon=>(saveData.voidWeaponRefinements?.[weapon.id]||0)>0).length;
    const categoryWeapons=voidWeapons.filter(weapon=>category==='all'||(weapon.category||'signature')===category);
    const categoryOwnedCount=categoryWeapons.filter(weapon=>ownedMap[weapon.id]).length;
    const equippedEntries=Object.entries(saveData.equippedVoidWeapons||{});
    const entries=categoryWeapons;
    const cards=entries.map(weapon=>{
      const owned=ownedMap[weapon.id],rank=owned?.refinementLevel||0;
      const equippedCores=equippedEntries.filter(([,id])=>id===weapon.id).map(([id])=>cores.find(c=>c.id===id)?.name||id.toUpperCase());
      const hidden=!owned;
      return '<article class="void-weapon-codex-card '+(hidden?'is-undiscovered':'is-discovered')+'" style="--weapon-accent:'+(hidden?'#60718a':weapon.color)+'">'+
      '<div class="void-weapon-codex-card-head"><span class="void-weapon-codex-glyph">'+itemIcon(weapon,hidden)+'</span><div><small>'+(hidden?'VOID WEAPON':(weapon.rarity||'legendary').toUpperCase()+' · '+(weapon.category==='general'?'GENERAL':'SIGNATURE')+' · '+(weapon.rarity==='legendary'?'★★★★★':weapon.rarity==='unique'?'★★★★':'★★★'))+'</small><h3>'+(hidden?'UNDISCOVERED':weapon.name)+'</h3></div><span class="void-weapon-codex-rank">'+(hidden?'LOCKED':'R'+rank+'/'+MAX_VOID_WEAPON_REFINEMENT)+'</span></div>'+
      (hidden?'<div class="void-weapon-codex-lock">Find in Void Shop → Mystery Deliveries</div>':
      '<p class="void-weapon-codex-description">'+weapon.description+'</p>'+
      '<div class="void-weapon-codex-stats">'+weaponStatMarkup(owned)+'</div>'+
      '<div class="void-weapon-codex-passive"><small>'+weapon.passive.name+'</small><p>'+highlightVoidWeaponNumbers(owned.passive.description)+'</p></div>'+
      '<div class="void-weapon-codex-footer"><span>OWNED ×'+owned.copies+'</span><span>'+(rank>=MAX_VOID_WEAPON_REFINEMENT?'MAX RANK':'RANK '+rank+' · '+(MAX_VOID_WEAPON_REFINEMENT-rank)+' TO MAX')+'</span></div>'+
      '<div class="void-weapon-codex-equipment">'+(equippedCores.length?'EQUIPPED · '+equippedCores.join(', '):'UNEQUIPPED')+'</div>')+
      '</article>';
    }).join('');
    modal.className='modal void-weapon-codex-modal';
    modal.innerHTML=
    '<div class="eyebrow">CODEX</div><h2>VOID WEAPONS</h2>'+
    '<p>Use spare copies to refine weapons up to rank 5. Each rank improves stats and passives.</p>'+
    '<div class="void-weapon-codex-summary"><div><b>'+ownedCount+' / '+voidWeapons.length+'</b><small>WEAPONS DISCOVERED</small></div><div><b>'+refinedCount+'</b><small>WEAPONS REFINED</small></div><div><b>'+Object.keys(saveData.voidWeaponRefinements||{}).filter(id=>(saveData.voidWeaponRefinements[id]||0)>=MAX_VOID_WEAPON_REFINEMENT).length+'</b><small>MAX RANK</small></div></div>'+
    '<div class="void-weapon-codex-filters"><button type="button" data-weapon-category="all" class="'+(category==='all'?'active':'')+'">ALL CATEGORIES</button><button type="button" data-weapon-category="general" class="'+(category==='general'?'active':'')+'">GENERAL · '+voidWeapons.filter(w=>w.category==='general').length+'</button><button type="button" data-weapon-category="signature" class="'+(category==='signature'?'active':'')+'">SIGNATURE · '+voidWeapons.filter(w=>w.category!=='general').length+'</button></div>'+
    '<div class="void-weapon-codex-grid">'+(cards||'<div class="void-weapon-empty">NO MATCHING WEAPONS</div>')+'</div>'+
    '';


    modal.querySelectorAll('[data-weapon-category]').forEach(button=>button.onclick=()=>{
      const next=button.dataset.weaponCategory;
      if(next===category)return;
      category=next;
      render();
    });
    addUnifiedCodexTabs('weapons');
  };
  $('overlay').classList.remove('hidden','closing');
  sfx('portal');
  render();
}



function showCompanionCodex(){
  state='companion-codex';
  const modal=$('modal');
  const render=()=>{
    const safe=normalizeCompanionSave(saveData);
    const ownedMap=Object.fromEntries(getOwnedCompanions(safe).map(companion=>[companion.id,companion]));
    const roster=companions.map(companion=>{
      const owned=ownedMap[companion.id],equipped=safe.equippedCompanionId===companion.id;
      const hidden=!owned;
      const detail=hidden?'':
      '<p class="companion-codex-description">'+companion.visual+'</p>'+
      '<div class="companion-codex-kit"><small>BASIC ATTACK · '+companion.basicAttack.name+'</small><p>'+companion.basicAttack.description+'</p><small>PASSIVE · '+companion.passive.name+'</small><p>'+companion.passive.description+'</p><small>SIGNATURE · '+companion.signature.name+'</small><p>'+companion.signature.description+'</p></div>'+
      '<div class="companion-codex-footer"><span>OWNED ×'+safe.companionInventory[companion.id]+'</span><span>'+(equipped?'CURRENTLY EQUIPPED':'AVAILABLE')+'</span></div>';
      return '<article class="companion-codex-card '+(hidden?'is-undiscovered':'is-discovered')+(equipped?' is-equipped':'')+'" style="--companion-accent:'+(hidden?'#60718a':companion.color)+'">'+
      '<div class="companion-codex-card-head"><span class="companion-codex-glyph">'+itemIcon(companion,hidden)+'</span><div><small>'+(hidden?'COMPANION':companion.rarity.toUpperCase()+' · '+('★'.repeat(companion.stars))+' · '+companion.role.map(role=>role.replace(/-/g,' ')).join(' / '))+'</small><h3>'+(hidden?'UNDISCOVERED':companion.name)+'</h3><p>'+(hidden?'':companion.epithet)+'</p></div></div>'+
      (hidden?'<div class="companion-codex-lock">Not recruited</div>':detail)+
      '</article>';
    }).join('');
    modal.className='modal companion-codex-modal';
    modal.innerHTML='<div class="eyebrow">CODEX</div><h2>COMPANIONS</h2><p>Recruit companions through Mystery Deliveries. Equip one in Core Loadout.</p>'+
    '<div class="companion-codex-summary"><div><b>'+Object.keys(ownedMap).length+' / '+companions.length+'</b><small>RECRUITED</small></div><div><b>'+(safe.equippedCompanionId?ownedMap[safe.equippedCompanionId]?.name||'NONE':'NONE')+'</b><small>EQUIPPED COMPANION</small></div><div><b>'+(safe.companionSystemUnlocked?'UNLOCKED':'LOCKED')+'</b><small>ACCESS STATUS</small></div></div>'+
    (!safe.companionSystemUnlocked?'<div class="companion-codex-unlock">Clear Sector 1, Room 10 to equip a companion.</div>':'')+
    '<div class="companion-codex-grid">'+roster+'</div>';
    addUnifiedCodexTabs('companions');
  };
  $('overlay').classList.remove('hidden','closing');
  sfx('portal');
  render();
}

// Perks are static. Never retain the inventory, story progress or demo players.
let perkCodexContent=null,perkWarmupPending=false;
function schedulePerkCodex(){
  if(perkCodexContent||perkWarmupPending||typeof requestIdleCallback!=='function')return;
  perkWarmupPending=true;
  requestIdleCallback(deadline=>{
    perkWarmupPending=false;
    if(state==='start'&&!perkCodexContent&&deadline.timeRemaining()>=8)preparePerkCodex();
  });
}

function preparePerkCodex(){
  const content=document.createElement('div');
  content.className='unified-codex-content';
  // Earlier saves still use legacy evolution titles. Show only ranked perks
  // here, with current evolutions drawn separately from the core guide.
  const subtitles={
    ember:'Ignitions, fireball combos and Ring of Fire pulses.',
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
  const card=(p)=>{
    const rare=PERK_RARITY[String(p[0]||'').trim().toUpperCase()]==='rare';
    return `<article class="codex-entry ${rare?'codex-featured':''}"><b>${perkIcon(p[1],p[0])} ${p[0]}${rare?'<span class="codex-rarity">RARE</span>':''}</b><small>${String(p[2]||'').replace(/^RARE ·\s*/i,'')}</small></article>`;
  };
  const jumps=cores.map(c=>`<button type="button" data-codex-jump="${c.id}">${c.name.replace(/ CORE$/,'')}</button>`).join('');
  const sections=[general,...groups].map(g=>{
    const items=g.items,form=dashForms[g.key];
    const milestones=coreIconInfo[g.key]?.e.map((entry,i)=>
      '<article class="codex-entry"><b>'+evolutionIcon(g.key,i,'✦')+' LV '+(i+1)*5+' · '+entry[1]+'</b><p>'+entry[2]+'</p></article>').join('')||'';
    const dash=form?form.tiers.map(t=>`<div class="dash-codex"><strong>${t.name} · ${t.key}</strong> ${t.at} ${t.at===1?'perk':'perks'} · ${t.base} ${t.enhance} different perks · ${t.boost}</div>`).join(''):'';
    return items.length?`<section id="codex-section-${g.key}" class="codex-section" style="--codex-accent:${g.accent}"><div class="codex-section-head"><h3>${g.title}</h3><p>${g.sub}</p><span>${items.length+(milestones?4:0)} ENTRIES</span></div>${dash}<div class="codex-list">${milestones}${items.map(card).join('')}</div></section>`:''
  }).join('');
  content.innerHTML=`<div class="eyebrow">UPGRADES</div><h2>PERK CODEX</h2><div class="codex-feature-key"><span>✦ RARE PERKS</span><span class="codex-jump-links">${jumps}</span></div><div class="codex-sections">${sections}</div>`;
  content.querySelectorAll('[data-codex-jump]').forEach(btn=>btn.onclick=()=>{
    const target=$('codex-section-'+btn.dataset.codexJump);
    if(target)target.scrollIntoView({behavior:'instant',block:'start'});
  });
  perkCodexContent=content;
}

function showPerkCodex(){
  state='codex';
  if(!perkCodexContent)preparePerkCodex();
  $('overlay').classList.remove('hidden','closing');
  const modal=$('modal');
  modal.className='modal codex-modal';
  modal.replaceChildren(perkCodexContent);
  addUnifiedCodexTabs('perks');
  perkCodexContent.scrollTop=0;
}
