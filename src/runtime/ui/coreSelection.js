// Aether's lens may finish decoding after the loadout selection changes.
function mountCorePortrait(host,c){
  const art=coreMedia.art?.get(c.id);
  host.dataset.core=c.id;
  const mount=()=>{
    if(!host.isConnected||host.dataset.core!==c.id)return;
    host.removeAttribute('aria-busy');
    if(art)host.replaceChildren(art.portrait);
    else if(host.id==='coreHoloGlyph')host.textContent=c.glyph;
    portraitFrame=-1;
  };
  const ready=art?.prepare?.();
  if(!ready)return mount();
  host.setAttribute('aria-busy','true');
  if(host.id==='coreHoloGlyph'){
    host.innerHTML='<span class="roster-still" style="background-position:'+((saveData.coreRanks[c.id]||0)*25)+'% center;background-image:url('+codexDemoUrl(c.id+'-forms','webp')+')"></span>';
  }
  ready.then(mount);
}

function coreLaunchPreview(c,loadout,rank){
  const stats={};
  applyLaunchStats(stats,c,loadout);
  for(let i=0;i<rank;i++)applyEvolutionGrowth(stats,c.id);
  return stats;
}

function showCoreSelection(previewCoreId=null){
  $('overlay').classList.remove('hidden','closing');
  // Backfill Companion access for existing saves that completed the campaign before this system was added.
  const campaignAlreadyPassedUnlock=(Number(saveData.bestRooms?.[0])||0)>=10||Number(saveData.lastWorld)>0||Number(saveData.campaignCheckpoint?.world)>0||(typeof allWorldsCleared==='function'&&allWorldsCleared());
  if(!survival&&!saveData.companionSystemUnlocked&&campaignAlreadyPassedUnlock){saveData=normalizeCompanionSave(saveData);saveData.companionSystemUnlocked=true;persist();}
  clearToast();
  state='coreselect';
  syncScreenGraphics();
  const modal=$('modal');
  let selected=Math.max(0,cores.findIndex(c=>c.id===(previewCoreId||player.coreId)));
  modal.className='modal core-gallery';
  const location=survival?'SURVIVAL':currentWorld<0?'TRAINING':world().name;
  modal.innerHTML=`<div class="gallery-shell">
  <div class="gallery-header">
   <button type="button" id="coreHoloBack" class="gallery-back" aria-label="Back to ${survival?'Survival':'campaign map'}">←</button>
   <h2>CHOOSE A CORE</h2>
   <div class="gallery-sector">${!survival&&currentWorld>=0?'<span>SECTOR '+String(currentWorld+1).padStart(2,'0')+'</span>':''}<b>${location}</b></div>
  </div>
  ${galleryRoster('coreHolo','Choose core','core',cores.map((c,i)=>`<button type="button" class="gallery-tile" data-holo-core="${i}" style="--tint:${c.color}" aria-label="${c.name}${isCoreUnlocked(c.id)?'':', locked'}">
    <span class="roster-still" aria-hidden="true" style="background-position:${(saveData.coreRanks[c.id]||0)*25}% center;background-image:url('${codexDemoUrl(c.id+'-forms','webp')}')"></span><b>${c.name.replace(/\s+CORE$/i,'')}</b>${isCoreUnlocked(c.id)?'':icon('lock','⌁')}
   </button>`).join(''))}
  <div class="gallery-body">
   ${galleryHero('coreHolo')}
   <div class="gallery-inspector">
    <section class="gallery-stats">
     <h4>DEPLOYMENT STATS</h4>
     <dl>
      <div><dt>ATK</dt><dd id="coreHoloAttack"></dd></div>
      <div><dt>MAX HP</dt><dd id="coreHoloSpeed"></dd></div>
      <div><dt>DEF</dt><dd id="coreHoloHull"></dd></div>
      <div><dt>ELEMENT</dt><dd id="coreHoloElement"></dd></div>
      <div><dt>ATK SPEED</dt><dd id="coreHoloFireRate"></dd></div>
      <div><dt>SIZE</dt><dd id="coreHoloSize"></dd></div>
     </dl>
    </section>
    <section class="gallery-strip" id="coreHoloAbilities" aria-label="Core abilities"></section>
    <section class="gallery-strip" id="coreHoloEvolutions"></section>
    <section class="gallery-rank">
      <div id="rankNotice" role="status"></div>
      <button type="button" id="coreRankUp" aria-describedby="rankNotice"></button>
    </section>
    <div class="gallery-gear">
     <div id="coreVoidWeaponSlot"></div><div id="coreCompanionSlot"></div>
    </div>
    <button type="button" id="coreHoloDeploy"></button>
   </div>
  </div>
 </div>`;
  const desc=$('coreHoloDescription');
  function displayStats(c,rank){
    const stats=coreLaunchPreview(c,saveData,rank);
    $('coreHoloAttack').textContent=stats.damage.toFixed(2);
    $('coreHoloSpeed').textContent=stats.maxHp;
    $('coreHoloHull').textContent=stats.armor;
    $('coreHoloElement').innerHTML=elementLabel(coreDetails[c.id].element);
    $('coreHoloFireRate').textContent=stats.fireRate.toFixed(2)+'/s';
    $('coreHoloSize').textContent=({ember:'Large',vengeance:'Large',frost:'Small',flash:'Small',remielle:'Small'})[c.id]||'Medium';
  }

  function celebrateRank(rank){
    if(reducedMotion.matches)return;
    const planet=$('coreHoloPlanet');
    const flash=document.createElement('div');
    flash.className='rank-bloom';
    flash.setAttribute('aria-hidden','true');
    flash.innerHTML=Array.from({length:20},(_,i)=>
      `<i style="--angle:${i*18}deg;--reach:${i%2?48:62}%;--delay:${i%4*35}ms"></i>`).join('')+
      `<b>RANK UP · ${rank} / 4</b>`;
    planet.parentElement.append(flash);
    flash.addEventListener('animationend',event=>{
      if(event.target===flash)flash.remove();
    });
  }

  function refreshRank(){
    const c=cores[selected],rank=saveData.coreRanks[c.id]||0;
    const cost=rankCosts[rank],button=$('coreRankUp'),unlocked=isCoreUnlocked(c.id);
    displayStats(c,rank);
    const position=rank*25+'% center';
    modal.querySelector('[data-holo-core="'+selected+'"] .roster-still').style.backgroundPosition=position;
    const fallback=$('coreHoloGlyph').querySelector('.roster-still');
    if(fallback)fallback.style.backgroundPosition=position;
    portraitTier=0;
    portraitFrame=-1;
    $('rankNotice').innerHTML=`<strong>Rank ${rank}</strong><i class="rank-meter" aria-hidden="true">${rankCosts.map((_,i)=>`<i class="${i<rank?'filled':''}"></i>`).join('')}</i>
      <span>${universalShardIcon()} ${saveData.coreShards.toLocaleString('en-US')} Universal Shards</span>`;
    button.disabled=!cost||!unlocked;
    button.classList.toggle('preview-only',!!cost&&saveData.coreShards<cost);
    for(const icon of modal.querySelectorAll('#coreHoloEvolutions [data-tier]')){
      icon.classList.toggle('rank-earned',Number(icon.dataset.tier)<=rank);
    }
    button.textContent=!unlocked?'Locked':!cost?'Max rank':saveData.coreShards<cost?'Preview rank '+(rank+1):'Rank Up · '+cost;
  }

  $('coreRankUp').onclick=()=>{
    const c=cores[selected];
    if(!isCoreUnlocked(c.id)||$('coreRankUp').disabled)return;
    const rank=saveData.coreRanks[c.id]||0,cost=rankCosts[rank];
    const missing=cost-saveData.coreShards;
    const before=coreLaunchPreview(c,saveData,rank);
    const after=coreLaunchPreview(c,saveData,rank+1);
    const changes=[['ATK',before.damage,after.damage,2],['Max HP',before.maxHp,after.maxHp,0],
      ['DEF',before.armor,after.armor,0]];
    if(c.id==='nature'&&rank<2)changes.push(['Drones',2+rank,3+rank,0]);
    if(rank===3)changes.push(['Energy',0,100,0]);
    const rows=changes.filter(([,a,b])=>a!==b).map(([label,a,b,d])=>
      `<div><span>${label}</span><span>${a.toFixed(d)} → <b>${b.toFixed(d)}</b></span><b>+${(b-a).toFixed(d)}</b></div>`).join('');
    const [title,detail]=evolutionStep(c.id,(rank+1)*5);
    const spec=ascensions[c.id];
    const paths=rank===1||rank===2;
    const unlock=paths?
      `<div>${rank===1?'Choose a path when you start a run.':'Choose one of these bonuses at the start of each run.'}</div>`+
      spec.paths.map(path=>`<div class="rank-path"><b>${spec.pathLabels?.[path[0]]||path[0]}</b> ${path[rank]}</div>`).join(''):
      `<div>${detail}</div>`;
    const dialog=document.createElement('dialog');
    dialog.className='rank-confirm';
    dialog.setAttribute('aria-labelledby','rankTitle');
    dialog.innerHTML=`<div class="rank-heading">${universalShardIcon()}<div>${c.name}
      <div id="rankTitle">Rank ${rank} → ${rank+1}</div></div></div>
      <div class="rank-subtitle">Start every run at evolution ${rank+1}.</div>
      <div class="rank-deltas">${rows||'No stat changes this rank.'}</div>
      <div class="rank-unlock"><strong>${title}</strong>${unlock}</div>
      <div class="rank-price">${missing>0?`You need ${missing} more Universal ${missing===1?'Shard':'Shards'}. Find them in Mystery Deliveries.`:`Universal Shards <b>${saveData.coreShards} → ${saveData.coreShards-cost}</b>`}</div>
      <footer><button type="button" autofocus>${missing>0?'Close':'Cancel'}</button><button type="button" ${missing>0?'disabled':''}>Rank Up · ${cost}</button></footer>`;
    modal.append(dialog);
    dialog.onkeydown=e=>e.stopPropagation();
    dialog.onclose=()=>dialog.remove();
    const [cancel,confirm]=dialog.querySelectorAll('button');
    cancel.onclick=()=>dialog.close();
    confirm.onclick=()=>{
      if(!dialog.open||missing>0)return;
      dialog.close();
      if(state==='coreselect'&&cores[selected]===c)commitRank(c,rank);
    };
    dialog.showModal();
  };

  function commitRank(c,rank){
    let profile=saveData;
    // Developer runs must never persist their temporary unlocks.
    if(developerMode){
      try{profile=JSON.parse(localStorage.getItem(SAVE_KEY));}
      catch{profile=null;}
    }
    const next=Number.isFinite(profile?.coreCurrency)&&(profile.coreRanks?.[c.id]||0)===rank&&rankUp(profile,c.id);
    if(!next||!writeProfile(next)){
      $('rankNotice').textContent='Couldn’t save. You kept your shards.';
      return;
    }
    saveData.coreRanks=next.coreRanks;
    saveData.coreShards=next.coreShards;
    modal.querySelector('.rank-bloom')?.remove();
    refreshRank();
    celebrateRank(next.coreRanks[c.id]);
    sfx('forge');
  }

  function selectCore(index,animate=true){
    modal.querySelector('.rank-bloom')?.remove();
    selected=(index+cores.length)%cores.length;
    const c=cores[selected],unlocked=isCoreUnlocked(c.id);
    dismissTooltips();
    modal.style.setProperty('--core-accent',c.color);
    modal.dataset.selectedCore=String(selected);
    modal.classList.toggle('aether-gallery',c.id==='nova');
    const glyph=$('coreHoloGlyph');
    mountCorePortrait(glyph,c);
    if(animate&&!reducedMotion.matches)glyph.animate?.([
      {opacity:.4,transform:'translateY(8px) scale(.93)'},
      {opacity:1,transform:'none'}
    ],{duration:230,easing:'ease-out'});
    portraitFrame=-1;
    portraitTier=0;
    if(animate)playCoreSound(c.id,'preview');
    const safeAttr=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const iconStrip=(items,ability=false)=>items.map(([glyph,title,tip,label],i)=>'<button type="button" class="core-holo-mini-icon" data-tier="'+(ability?0:i+1)+'" data-tip-title="'+safeAttr(title)+'" data-tip-desc="'+safeAttr(tip)+'" aria-label="'+safeAttr(title+': '+tip)+'">'+(ability?abilityIcon(c.id,i,glyph):evolutionIcon(c.id,i,glyph))+'<small>'+safeAttr(label||title.split(' · ')[0])+'</small></button>').join('');
    const iconInfo=coreIconInfo[c.id]||coreIconInfo.ember;
    $('coreHoloAbilities').innerHTML='<h4>ABILITIES</h4>'+iconStrip(iconInfo.a,true);
    $('coreHoloEvolutions').innerHTML='<h4>EVOLUTIONS</h4>'+iconStrip(iconInfo.e);
    $('coreHoloKicker').textContent=c.reliquary.toUpperCase()+(unlocked?'':' · LOCKED');
    $('coreHoloName').textContent=c.name.toUpperCase();
    // Each slot keeps the equipment name, active bonus and the inventory action together.
    const gear=(id,glyph,category,name,detail,action,color,disabled=false)=>
    `<button type="button" id="${id}" style="--gear:${color}" ${disabled?'disabled':''}>
   <span class="gear-glyph">${glyph}</span><small>${category}</small>
   <strong>${name}</strong><em>${detail}</em><span class="gear-action">${action}</span>
  </button>`;
    const weapon=getVoidWeapon(saveData.equippedVoidWeapons?.[c.id]);
    $('coreVoidWeaponSlot').innerHTML=gear('manageCoreWeapon',weapon?itemIcon(weapon):icon('attack','＋'),
    'VOID WEAPON',weapon?.name||'NO WEAPON',
    weapon?weaponStatus(weapon,c.id):'Equip for stat bonuses.',
    weapon?'CHANGE →':'EQUIP →',weapon?.color||'#ffe3a7');
    $('manageCoreWeapon').onclick=()=>showVoidWeaponInventory(c.id);
    const companion=getCompanion(saveData.equippedCompanionId),available=!!saveData.companionSystemUnlocked;
    const passiveOnly=c.id==='corvus'&&companion?.id==='solace';
    $('coreCompanionSlot').innerHTML=gear('manageCoreCompanion',companion?itemIcon(companion):icon(available?'star':'lock','◇'),
    passiveOnly?'PASSIVE ONLY':'COMPANION',companion?.name||(available?'NO COMPANION':'COMPANION LOCKED'),
    passiveOnly?'Gentle Light · +25% healing':companion?'Joins you in combat.':available?'Choose a companion.':'Clear Sector 1, Room 10 to unlock.',
    companion?'CHANGE →':available?'EQUIP →':'LOCKED',companion?.color||'#a7dfff',!available);
    if(available)$('manageCoreCompanion').onclick=()=>showCompanionInventory(c.id);
    const deploy=$('coreHoloDeploy');
    deploy.disabled=!unlocked;
    deploy.innerHTML=unlocked?'DEPLOY <span>→</span>':'CORE LOCKED <span>⌁</span>';
    $('coreHoloPrev').disabled=selected===0;
    $('coreHoloNext').disabled=selected===cores.length-1;
    const nodes=modal.querySelectorAll('[data-holo-core]');
    nodes.forEach((button,i)=>{
      button.classList.toggle('active',i===selected);
      button.classList.toggle('locked',!isCoreUnlocked(cores[i].id));
      button.setAttribute('aria-current',String(i===selected));
    });
    revealSelection(nodes[selected],!animate);
    refreshRank();
    desc.textContent=unlocked?c.desc:coreUnlockMessage(c.id);
    desc.scrollTop=0;
  }

  function deployCore(){
    const c=cores[selected];
    if(!isCoreUnlocked(c.id)){notify(coreUnlockMessage(c.id));return;}
    playCoreSound(c.id,'deploy');
    applyCoreDefaults(c);
    if(saveData.coreRanks?.[c.id])applyStartingRank(saveData.coreRanks[c.id]);
    saveRunCheckpoint();
    notify(c.name+' DEPLOYED');
    const enterRun=()=>{
      hideModal();state='playing';last=performance.now();updateUI();
      if(coreEvolutionQueue.length)showCoreEvolution();
    };
    const intro=!survival&&currentWorld>=0?worldIntroScenes[currentWorld]:null;
    loadSectorGraphics(survival?'survival':currentWorld,survival?'Survival':world().name,()=>{
      if(intro)narrative.play(intro,{force:true,markSeen:true,onComplete:enterRun});
      else enterRun();
    },c.id);
  }
  modal.querySelectorAll('[data-holo-core]').forEach((b,i)=>b.addEventListener('click',()=>selectCore(i)));
  $('coreHoloPrev').onclick=()=>selectCore(Math.max(0,selected-1));
  $('coreHoloNext').onclick=()=>selectCore(Math.min(cores.length-1,selected+1));
  $('coreHoloDeploy').onclick=deployCore;
  $('coreHoloBack').onclick=survival?leaveSurvival:showWorldSelect;
  setupSelectorControls('coreHolo');
  selectCore(selected,false);
}
