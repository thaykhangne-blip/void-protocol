// Shared core, weapon and companion galleries. Built into the game by scripts/build.js.
function galleryHero(prefix,extra=''){
  return `<section class="gallery-hero">
    <div class="gallery-stage">
     <div class="gallery-orbits" aria-hidden="true">
      <svg viewBox="-180 -180 360 360" fill="none" stroke="currentColor">
       <circle r="153" opacity=".28"/><circle r="157" opacity=".22" stroke-dasharray="1 9.99" stroke-width="3"/>
       <circle r="136" opacity=".38" stroke-dasharray="66 41" transform="rotate(-14)"/>
       <ellipse rx="215" ry="79" transform="rotate(-24)" opacity=".43"/>
       <ellipse rx="204" ry="74" transform="rotate(-24)" opacity=".14"/>
       <path d="M-190 91l4-4 4 4-4 4z M186 -91l4-4 4 4-4 4z" fill="currentColor"/>
       <g class="gallery-dial">
        <circle r="153" stroke-dasharray="45 195.33" stroke-width="1.7"/>
        <path d="M0-160l5 7-5 7-5-7z M0 160l5-7-5-7-5 7z M160 0l-7 5-7-5 7-5z M-160 0l7 5 7-5-7-5z" fill="currentColor"/>
       </g>
      </svg>
     </div>
     <div id="${prefix}Planet" class="gallery-planet"><span id="${prefix}Glyph" class="gallery-glyph" aria-hidden="true"></span></div>
    </div>
    <div class="gallery-identity" aria-live="polite">
     <div id="${prefix}Kicker" class="gallery-kicker"></div>
     <h3 id="${prefix}Name" class="gallery-name"></h3>
     <p id="${prefix}Description" class="gallery-description"></p>
     ${extra}
    </div>
   </section>`;
}

function galleryRoster(prefix,label,noun,tiles){
  return `<nav class="gallery-roster" aria-label="${label}">
  <button type="button" id="${prefix}Prev" aria-label="Previous ${noun}">‹</button>
  <div class="gallery-track" id="${prefix}Track">${tiles}</div>
  <button type="button" id="${prefix}Next" aria-label="Next ${noun}">›</button>
 </nav>`;
}

function showVoidWeaponInventory(coreId){
  showEquipmentGallery('weapon',coreId);
}

function showCompanionInventory(previewCoreId){
  sfx('portal');
  showEquipmentGallery('companion',previewCoreId);
}

// Use the same orbit trails and idle companion auras as the arena. Only
// the small transparent layer repaints. The artwork stays on its pixel grid.
function paintEquipmentAura(canvas,time,still){
  if(!canvas)return;
  const g=canvas.getContext('2d'),item=canvas.item;
  g.clearRect(0,0,canvas.width,canvas.height);
  if(still||!item)return;
  g.save();
  g.translate(96,96);
  if(item.signatureCoreId){
    g.rotate(-.42);
    drawSignatureWake(g,item.signatureCoreId,item.color,89,66,time*1.35,time);
  }else if(!item.category){
    g.scale(5,5);
    canvas.visuals.time=time;
    drawCompanionAura(g,canvas.visuals,item.id,0,0,{}, {},[]);
  }
  for(let i=0;i<8;i++){
    const u=(time*.42+i*.137)%1,a=i*2.4+.19*time,r=56+28*u;
    const x=Math.round(r*Math.cos(a)),y=Math.round(r*Math.sin(a));
    g.globalAlpha=Math.sin(u*Math.PI)**2;
    g.fillStyle=i%2?item.color:'#fffbe6';
    g.fillRect(x-2,y,5,1);
    g.fillRect(x,y-3,1,7);
  }
  g.restore();
}

// Both screens receive the same owned entry, including its refinement and passive bonuses.
function weaponStatMarkup({stats}){
  // Express flat weapon ATK as a share of the standard 10 ATK before core modifiers.
  const atkPct=stats.atkFlat/BASE_ATK;
  const stat=(label,ratio)=>'<span>'+label+' <b>+'+Math.round(ratio*100)+'%</b></span>';
  return stat('ATK',atkPct)+stat('MAX HP',stats.hpPct)+stat('DEF',stats.armorPct);
}

function weaponStatus(weapon,coreId){
  if(weapon.category==='general')return 'GENERAL PASSIVE ACTIVE';
  return weapon.signatureCoreId===coreId?'SIGNATURE PASSIVE ACTIVE':'STATS ONLY · SIGNATURE INACTIVE';
}

function weaponInspector(weapon,equipped,coreId,coreName){
  const current=`<section class="equipment-current">
  <span style="color:${equipped?.color||'inherit'}">${equipped?itemIcon(equipped):icon('attack','＋')}</span>
  <div><small>${equipped?'CURRENTLY EQUIPPED':'CURRENT LOADOUT'}</small>
   <strong>${equipped?.name||'EMPTY SLOT'}</strong>
   <em>${equipped?weaponStatus(equipped,coreId):'Choose a Void Weapon.'}</em>
  </div>
  ${equipped?'<button type="button" class="equipment-secondary" id="voidWeaponUnequip">UNEQUIP</button>':''}
 </section>`;
  const help=`<p class="equipment-note">${coreName} can equip any weapon. Only a matching core gains the signature passive.</p>`;
  if(!weapon)return current+help;
  const isEquipped=weapon===equipped,rank=weapon.refinementLevel;
  const maxed=rank>=MAX_VOID_WEAPON_REFINEMENT,canRefine=weapon.copies>1&&!maxed;
  const source=cores.find(c=>c.id!==coreId&&saveData.equippedVoidWeapons?.[c.id]===weapon.id);
  const signature=cores.find(c=>c.id===weapon.signatureCoreId);
  // Resolve the preview against the destination core without changing any assignments.
  const preview=getVoidWeaponBonuses({...saveData,equippedVoidWeapons:{[coreId]:weapon.id}},coreId);
  const active=!!preview.signaturePassive;
  const next=maxed?null:getOwnedVoidWeapons({
    ...saveData,voidWeaponInventory:{[weapon.id]:1},
    voidWeaponRefinements:{[weapon.id]:rank+1}
  })[0];
  const full=weaponStatMarkup(weapon),applied=weaponStatMarkup(preview);
  return `${current}
 <section>
  <h4>WEAPON STATS</h4><div class="equipment-stats">${full}</div>
  ${full!==applied?'<div class="equipment-applied">On '+coreName+' '+applied+'</div>':''}
 </section>
 <section class="equipment-passive">
  <h4>${signature?'SIGNATURE · '+signature.name:'GENERAL PASSIVE'}</h4>
  <div class="equipment-effect"><strong>${weapon.passive.name}</strong>
   <small class="${active?'':'inactive'}">${active?'ACTIVE':'INACTIVE'} ON ${coreName}</small>
  </div>
  <p>${highlightEffectNumbers(weapon.passive.description)}</p>
  ${next?'<details class="refinement-next"><summary>R'+rank+' → R'+(rank+1)+' · PREVIEW</summary><div class="equipment-stats">'+weaponStatMarkup(next)+'</div><p>'+highlightEffectNumbers(next.passive.description)+'</p></details>':'<strong>✦ R5 · MAX RANK</strong>'}
 </section>
 ${help}
 <div class="equipment-actions">
  ${source?'<p class="equipment-move">Equipping moves this weapon from '+source.name+'.</p>':''}
  <button type="button" data-refine-weapon="${weapon.id}" class="equipment-secondary" ${canRefine?'':'disabled'}>${maxed?'MAX RANK':canRefine?'REFINE · USE 1 COPY':'NEED AN EXTRA COPY'}</button>
  <button type="button" data-equip-weapon="${weapon.id}" class="equipment-primary" ${isEquipped?'disabled':''}>${isEquipped?'CURRENTLY EQUIPPED':'EQUIP TO '+coreName}</button>
 </div>`;
}

function companionInspector(item,safe,owned,equipped,coreId){
  const inactive=coreId==='corvus'&&item?.id==='solace';
  const unlocked=safe.companionSystemUnlocked;
  const skill=(label,ability,glyph)=>`<section class="equipment-skill">
  <span aria-hidden="true">${glyph}</span><div>
   <h4>${label}</h4><strong>${ability.name}</strong><p>${ability.description}</p>
  </div>
 </section>`;
  return `<section class="gallery-stats"><dl>
  <div><dt>RECRUITED</dt><dd>${owned.length} / ${companions.length}</dd></div>
  <div><dt>EQUIPPED</dt><dd>${equipped?.name||'NONE'}</dd></div>
  <div><dt>COMPANION SLOT</dt><dd>${unlocked?'ONLINE':'LOCKED'}</dd></div>
 </dl></section>
 ${inactive?'<p class="equipment-move">Solace is inactive with Corvus. Only Reaping Crescent can heal her.</p>':''}
 ${unlocked?'':'<p class="equipment-move">Clear Sector 1, Room 10 to equip a companion.</p>'}
 ${item?skill('BASIC ATTACK',item.basicAttack,icon('attack','⚔'))+
  skill('PASSIVE',item.passive,icon('star','✧'))+
  skill('SIGNATURE',item.signature,icon('sun','✦')):''}
 <button type="button" class="equipment-primary" data-companion-inventory-action="${item?.id||''}" ${item&&unlocked&&(!inactive||item===equipped)?'':'disabled'}>
  ${!unlocked?'LOCKED':!item?'NOT RECRUITED':item===equipped?'UNEQUIP':inactive?'INCOMPATIBLE':'EQUIP'}
 </button>`;
}

// Only the details change on selection. Keep the strip mounted so a refinement,
// transfer or trip to the grid never loses the player's place in the collection.
function showEquipmentGallery(kind,coreId){
  const weapons=kind==='weapon',modal=$('modal');
  const coreName=cores.find(c=>c.id===coreId)?.name||coreId.toUpperCase();
  const backId=weapons?'voidWeaponInventoryBack':'companionInventoryBack';
  const safe=weapons?null:normalizeCompanionSave(saveData);
  const owned=weapons?getOwnedVoidWeapons(saveData):getOwnedCompanions(safe);
  // Undiscovered companions have no identity, artwork or ability data in the DOM.
  const items=weapons?owned:companions.map(c=>owned.includes(c)?c:null);
  const equippedId=weapons?saveData.equippedVoidWeapons?.[coreId]:safe.equippedCompanionId;
  let selected=items.findIndex(item=>item&&item.id===equippedId);
  if(selected<0)selected=Math.max(0,items.findIndex(item=>item&&(!weapons||item.signatureCoreId===coreId)));
  const tiles=items.map((item,i)=>`<button type="button" class="gallery-tile" data-equipment-index="${i}"
  style="--tint:${item?.color||'#7589a5'}">
  <span aria-hidden="true">${item?itemIcon(item):icon('lock','?')}</span>
  <b>${item?.name||'???'}</b><small></small><i aria-hidden="true">✓</i>
 </button>`).join('');
  state=kind+'-inventory';
  syncScreenGraphics();
  dismissTooltips();
  $('overlay').classList.remove('hidden','closing');
  modal.className='modal core-gallery equipment-gallery '+kind+'-gallery';
  modal.innerHTML=`<div class="gallery-shell">
  <div class="gallery-header">
   <button type="button" id="${backId}" class="gallery-back" aria-label="Back to core selection">←</button>
   <h2>${weapons?'VOID WEAPONS':'COMPANIONS'}</h2>
   ${weapons&&items.length?`<button type="button" id="equipmentBrowse" class="equipment-secondary" aria-label="Browse all weapons" aria-expanded="false" aria-controls="equipmentTrack">
    <svg aria-hidden="true" viewBox="0 0 16 16" width="15" height="15" fill="currentColor"><path d="M1 1h6v6H1zM9 1h6v6H9zM1 9h6v6H1zM9 9h6v6H9z"/></svg>
    <span>ALL</span> ${items.length}
   </button>`:''}
   <div class="gallery-sector"><span>LOADOUT</span><b>${coreName}</b></div>
  </div>
  ${items.length?galleryRoster('equipment','Choose '+kind,kind,tiles):''}
  <div class="gallery-body">
   ${galleryHero('equipment','<div id="equipmentMeta"></div>')}
   <div class="gallery-inspector" id="equipmentDetails"></div>
  </div>
 </div>`;
  const buttons=[...modal.querySelectorAll('[data-equipment-index]')];
  const aura=document.createElement('canvas');
  aura.id='equipmentAura';
  aura.width=aura.height=192;
  if(!weapons)aura.visuals={time:0,reduced:false,glow:combatVisuals.glow.bind(combatVisuals)};
  aura.setAttribute('aria-hidden','true');
  $('equipmentPlanet').prepend(aura);
  const browse=$('equipmentBrowse'),details=$('equipmentDetails');
  const body=modal.querySelector('.gallery-body');
  const commit=result=>{
    saveData=result.saveData;
    persist();
    sfx(result.refined?'forge':result.unequipped?'release':'latch');
    render(false);
  };
  function render(animate){
    const item=items[selected];
    const equipped=items.find(entry=>entry&&entry.id===(weapons?saveData.equippedVoidWeapons?.[coreId]:saveData.equippedCompanionId));
    const wearing=!!item&&item===equipped;
    const glyph=$('equipmentGlyph');
    aura.item=item;
    portraitFrame=-1;
    modal.style.setProperty('--core-accent',item?.color||(weapons?'#ffd986':'#95b2df'));
    glyph.innerHTML=item?itemIcon(item):weapons?icon('chest','◇'):icon('lock','?');
    if(animate&&!reducedMotion.matches)glyph.animate?.([
      {opacity:.35,transform:'translateY(8px) scale(.9)'},
      {opacity:1,transform:'none'}
    ],{duration:230,easing:'ease-out'});
    $('equipmentKicker').textContent=item?item.rarity.toUpperCase()+' · '+(wearing?'EQUIPPED':'OWNED'):weapons?'VOID WEAPON':'COMPANION';
    $('equipmentName').textContent=item?.name||(weapons?'NO WEAPONS YET':'UNDISCOVERED');
    $('equipmentDescription').textContent=weapons?
    item?.description||'First clears of Rooms 5, 10, 15 and 20 earn Mystery Deliveries. You can also spend Nexus Fragments in the Void Shop.':
    item?.visual||'Find in Void Shop → Mystery Deliveries';
    const meta=$('equipmentMeta');
    if(!item)meta.replaceChildren();
    else if(weapons){
      const rank=item.refinementLevel;
      meta.innerHTML=`COPIES ${item.copies} <span aria-hidden="true">${Array.from({length:MAX_VOID_WEAPON_REFINEMENT},(_,i)=>'<i class="'+(i<rank?'filled':'')+'"></i>').join('')}</span> RANK ${rank}/${MAX_VOID_WEAPON_REFINEMENT}`;
    }else meta.innerHTML=`<strong>${item.epithet}</strong> · ${elementLabel(item.element)} · ${item.role.map(role=>role.replace(/-/g,' ')).join(' / ')} · ×${safe.companionInventory[item.id]}`;
    const focus=document.activeElement;
    const restoreFocus=details.contains(focus)&&focus.matches(':focus-visible');
    details.innerHTML=weapons?weaponInspector(item,equipped,coreId,coreName):companionInspector(item,safe,owned,equipped,coreId);
    if(!buttons.length)return;
    buttons.forEach((button,i)=>{
      const entry=items[i],current=!!entry&&entry===equipped;
      button.classList.toggle('active',i===selected);
      button.classList.toggle('is-equipped',current);
      button.setAttribute('aria-pressed',String(i===selected));
      const summary=weapons?entry.rarity+' · ×'+entry.copies+' · R'+entry.refinementLevel:'';
      button.querySelector('small').textContent=summary;
      button.setAttribute('aria-label',(entry?.name||'Undiscovered companion '+(i+1))+(current?', equipped':'')+(summary?', '+summary:''));
    });
    $('equipmentPrev').disabled=selected===0;
    $('equipmentNext').disabled=selected===items.length-1;
    revealSelection(buttons[selected],!animate);
    if(restoreFocus){
      const next=details.querySelector(focus.matches('[data-refine-weapon]')?'[data-refine-weapon]:enabled':'.equipment-primary:enabled')||buttons[selected];
      next.focus({preventScroll:true});
    }
  }
  details.onclick=event=>{
    const action=event.target.closest('button:enabled');
    if(!action)return;
    const id=items[selected]?.id;
    if(!weapons){
      const result=saveData.equippedCompanionId===id?unequipCompanion(saveData):equipCompanion(saveData,id);
      if(!result.equipped&&!result.unequipped){sfx('unavailable');return;}
      commit(result);
    }else if(action.id==='voidWeaponUnequip'){
      commit(unequipVoidWeapon(saveData,coreId));
    }else if(action.hasAttribute('data-equip-weapon')){
      const result=equipVoidWeapon(saveData,coreId,id);
      if(!result.equipped){sfx('unavailable');notify('COULD NOT EQUIP WEAPON');return;}
      commit(result);
    }else if(action.hasAttribute('data-refine-weapon')){
      const result=refineVoidWeapon(saveData,id);
      if(!result.refined){sfx('unavailable');notify(result.reason==='max-refinement'?'MAX RANK REACHED':'NEED AN EXTRA COPY');return;}
      items[selected]=getOwnedVoidWeapons(result.saveData).find(w=>w.id===id);
      commit(result);
      notify('WEAPON REFINED · RANK '+result.level);
    }
  };
  function toggleGrid(open){
    sfx('ui');
    modal.classList.toggle('browsing',open);
    browse.setAttribute('aria-expanded',String(open));
    browse.setAttribute('aria-label',open?'Close weapon grid':'Browse all weapons');
    browse.querySelector('span').textContent=open?'CLOSE':'ALL';
    $(backId).setAttribute('aria-label',open?'Back to weapon details':'Back to core selection');
    const tile=buttons[selected];
    if(open)tile.scrollIntoView({block:'nearest'});
    else revealSelection(tile,true);
    if(document.activeElement?.matches(':focus-visible'))tile.focus({preventScroll:true});
  }
  $(backId).onclick=()=>{
    if(modal.classList.contains('browsing')){toggleGrid(false);return;}
    const keyboard=document.activeElement?.matches(':focus-visible');
    showCoreSelection(coreId);
    if(keyboard)$(weapons?'manageCoreWeapon':'manageCoreCompanion')?.focus();
  };
  if(browse)browse.onclick=()=>toggleGrid(!modal.classList.contains('browsing'));
  if(buttons.length){
    const select=i=>{
      selected=i;
      if(modal.classList.contains('browsing'))toggleGrid(false);
      body.scrollTop=0;
      render(true);
      sfx('ui');
    };
    buttons.forEach((button,i)=>button.onclick=()=>select(i));
    $('equipmentPrev').onclick=()=>select(selected-1);
    $('equipmentNext').onclick=()=>select(selected+1);
    setupSelectorControls('equipment');
  }
  render(false);
}
