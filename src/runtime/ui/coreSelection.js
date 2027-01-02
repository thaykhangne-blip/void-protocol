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
   <h2>ASTRAL RELIQUARIES</h2>
   <div class="gallery-sector">${!survival&&currentWorld>=0?'<span>SECTOR '+String(currentWorld+1).padStart(2,'0')+'</span>':''}<b>${location}</b></div>
  </div>
  ${galleryRoster('coreHolo','Choose core','core',cores.map((c,i)=>`<button type="button" class="gallery-tile" data-holo-core="${i}" style="--tint:${c.color}" aria-label="${c.name}${isCoreUnlocked(c.id)?'':', locked'}">
    <span class="roster-still" aria-hidden="true" style="background-position:${(saveData.coreRanks[c.id]||0)*25}% center;background-image:url('${codexDemoUrl(c.id+'-forms','webp')}')"></span><b>${c.name.replace(/\s+CORE$/i,'')}</b>${isCoreUnlocked(c.id)?'':icon('lock','⌁')}
   </button>`).join(''))}
  <div class="gallery-body">
   ${galleryHero('coreHolo')}
   <div class="gallery-inspector">
    <section class="gallery-stats">
     <h4>BASE STATS</h4>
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
  const statsFor=c=>{
    const id=c.id,element=coreDetails[id].element;
    const size=({ember:'Large',vengeance:'Large',frost:'Small',flash:'Small',remielle:'Small'})[id]||'Medium';
    return [(BASE_ATK*c.dmg).toFixed(1),c.maxHp,c.armor,element,c.fireRate.toFixed(2)+'/s',size];
  };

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
    const position=rank*25+'% center';
    modal.querySelector('[data-holo-core="'+selected+'"] .roster-still').style.backgroundPosition=position;
    const fallback=$('coreHoloGlyph').querySelector('.roster-still');
    if(fallback)fallback.style.backgroundPosition=position;
    portraitTier=0;
    portraitFrame=-1;
    $('rankNotice').innerHTML=`Starting evolution · ${rank} / ${rankCosts.length}
      <span>${universalShardIcon()} Universal Shards · ${saveData.coreShards.toLocaleString('en-US')}</span>`;
    button.disabled=!cost||!unlocked||saveData.coreShards<cost;
    button.textContent=!unlocked?'Locked':cost?'Rank Up · '+cost:'Max rank';
  }

  $('coreRankUp').onclick=()=>{
    const c=cores[selected];
    if(!isCoreUnlocked(c.id)||$('coreRankUp').disabled)return;
    let profile=saveData;
    // Developer runs must never persist their temporary unlocks.
    if(developerMode){
      try{profile=JSON.parse(localStorage.getItem(SAVE_KEY));}
      catch{profile=null;}
    }
    const next=Number.isFinite(profile?.coreCurrency)&&rankUp(profile,c.id);
    if(!next||!writeProfile(next)){
      $('rankNotice').textContent='Save unavailable. No shards spent.';
      return;
    }
    saveData.coreRanks=next.coreRanks;
    saveData.coreShards=next.coreShards;
    modal.querySelector('.rank-bloom')?.remove();
    refreshRank();
    celebrateRank(next.coreRanks[c.id]);
    sfx('forge');
  };

  function selectCore(index,animate=true){
    modal.querySelector('.rank-bloom')?.remove();
    selected=(index+cores.length)%cores.length;
    const c=cores[selected],unlocked=isCoreUnlocked(c.id),vals=statsFor(c);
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
    $('coreHoloAttack').textContent=vals[0];
    $('coreHoloSpeed').textContent=vals[1];
    $('coreHoloHull').textContent=vals[2];
    $('coreHoloElement').innerHTML=elementLabel(vals[3]);
    $('coreHoloFireRate').textContent=vals[4];
    $('coreHoloSize').textContent=vals[5];
    // Each slot keeps the equipment name, active bonus and the inventory action together.
    const gear=(id,glyph,category,name,detail,action,color,disabled=false)=>
    `<button type="button" id="${id}" style="--gear:${color}" ${disabled?'disabled':''}>
   <span class="gear-glyph">${glyph}</span><small>${category}</small>
   <strong>${name}</strong><em>${detail}</em><span class="gear-action">${action}</span>
  </button>`;
    const weapon=getVoidWeapon(saveData.equippedVoidWeapons?.[c.id]);
    $('coreVoidWeaponSlot').innerHTML=gear('manageCoreWeapon',weapon?itemIcon(weapon):icon('attack','＋'),
    weapon?'VOID WEAPON EQUIPPED':'VOID WEAPON SLOT',weapon?.name||'NO WEAPON',
    weapon?weaponStatus(weapon,c.id):'Equip for stat bonuses.',
    weapon?'MANAGE →':'INVENTORY →',weapon?.color||'#ffe3a7');
    $('manageCoreWeapon').onclick=()=>showVoidWeaponInventory(c.id);
    const companion=getCompanion(saveData.equippedCompanionId),available=!!saveData.companionSystemUnlocked;
    const passiveOnly=c.id==='corvus'&&companion?.id==='solace';
    $('coreCompanionSlot').innerHTML=gear('manageCoreCompanion',companion?itemIcon(companion):icon(available?'star':'lock','◇'),
    passiveOnly?'PASSIVE ONLY':companion?'COMPANION EQUIPPED':'COMPANION SLOT',companion?.name||(available?'NO COMPANION':'COMPANION LOCKED'),
    passiveOnly?'Gentle Light · +25% healing':companion?'Joins you in combat.':available?'Choose a companion.':'Clear Sector 1, Room 10 to unlock.',
    companion?'MANAGE →':available?'ROSTER →':'LOCKED',companion?.color||'#a7dfff',!available);
    if(available)$('manageCoreCompanion').onclick=()=>showCompanionInventory(c.id);
    const deploy=$('coreHoloDeploy');
    deploy.disabled=!unlocked;
    deploy.innerHTML=unlocked?'BOARD CORE <span>→</span>':'CORE LOCKED <span>⌁</span>';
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
