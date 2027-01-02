// Reuse one navigation row for the in-run, loadout and campaign menus.
function menuHeading(section,title,symbol,backId='',destination=''){
  const back=backId?`<button type="button" class="deck-back" id="${backId}" title="Back to ${destination} (Esc)" aria-label="Back to ${destination}">←</button>`:'';
  return `<div class="deck-heading">${back}<div class="deck-label"><div class="eyebrow">${section}</div><h2 id="menuHeading">${title}</h2></div>
  ${symbol?`<span class="deck-emblem" aria-hidden="true">${icon(symbol,'✦')}</span>`:''}</div>`;
}

// The header has its own row. Only its sibling scrolls, so even a raised
// or animated card stays clipped below the header at every UI scale.
function renderDeck(heading,content=''){
  const modal=$('modal');
  const top=modal.querySelector(':scope > .deck-scroll')?.scrollTop||0;
  const previousTitle=top&&modal.querySelector('.deck-label h2').textContent;
  modal.innerHTML=heading+'<div class="deck-scroll" tabindex="0" role="region" aria-labelledby="menuHeading">'+content+'</div>';
  const pane=modal.lastElementChild;
  // Buying, equipping or selecting an exchange item redraws the same page.
  if(top&&modal.querySelector('.deck-label h2').textContent===previousTitle)pane.scrollTop=top;
  return pane;
}

function exclusiveBuildMarkup(compact=false){
  const form=dashForms[core.id];
  if(!form)return '';
  const count=equippedExclusives().size;
  const next=form.tiers.find(t=>count<t.enhance);
  const step=(at,text)=>`<span class="tier-step ${count>=at?'earned':''}"><i>${at}</i>${text}</span>`;
  const stages=form.tiers.map(t=>{
    const state=count>=t.enhance?'enhanced':count>=t.at?'active':'locked';
    return `<span class="ability-tier ${state} ${(next||form.tiers[2])===t?'focus':''}">
      <strong><i>${t.key}</i> ${t.name}</strong>
      ${step(t.at,t.base)}${step(t.enhance,t.boost)}
    </span>`;
  }).join('');
  const goal=next?'NEXT · '+next.key+' AT '+(count<next.at?next.at:next.enhance):'ALL ENHANCED';
  if(compact){
    const goal=next?`${count<next.at?'Unlock':'Improve'} ${next.name} at ${count<next.at?next.at:next.enhance}`:'All bonuses unlocked';
    return `<details class="perk-roadmap" style="--dash-ink:${form.color}">
      <summary><strong>${count} / 11 exclusive perks</strong><span>${goal}</span></summary>
      <div class="exclusive-build">${stages}</div>
    </details>`;
  }
  return `<span class="exclusive-build" style="--dash-ink:${form.color}">
    <span class="exclusive-progress"><b>${count}/11 EXCLUSIVE PERKS</b>
    <span aria-hidden="true">${Array.from({length:11},(_,i)=>'<i class="'+(i<count?'lit':'')+'"></i>').join('')}</span>
    <b>${goal}</b></span>${stages}</span>`;
}

function runReport(){
  const totals=player?.runDamage||{};
  const labels=['Basic','Abilities','Reactions','Summons','Weapon','Companion'];
  const total=labels.reduce((n,k)=>n+(totals[k]||0),0);
  if(!total)return '<section class="run-report"><strong>DAMAGE · 0</strong></section>';
  const rows=labels.map(k=>{
    const value=totals[k]||0;
    return '<span>'+(k==='Basic'?'Basic Attack':k==='Weapon'?'Void Weapon':k)+'<b>'+metricFormat.format(Math.round(value))+'</b><i style="width:'+100*value/total+'%"></i></span>';
  }).join('');
  return '<section class="run-report"><strong>DAMAGE · '+metricFormat.format(Math.round(total))+'</strong><div>'+rows+'</div></section>';
}

function pathSummary(){
  const spec=ascensions[core.id];
  const path=spec.paths.find(([name])=>name===player.path);
  const weapon=getVoidWeaponBonuses(saveData,core.id);
  const lines=[path?(spec.pathLabels?.[path[0]]??path[0]):'Path at LV 10',equippedExclusives().size+'/11 exclusive perks'];
  if(weapon.signaturePassive)lines.push(weapon.weapon.name+' R'+weapon.refinementLevel);
  if(player.ascension>=20)lines.push(spec.final[0]);
  return lines.join(' · ');
}

function showModal(eyebrow,title,desc,choices){
  dismissTooltips();
  $('overlay').classList.remove('hidden','closing');
  const m=$('modal');
  const upgrade=/CHOOSE A PERK|EVOLUTION/i.test(title+' '+eyebrow);
  const numbered=upgrade&&choices.length>1;
  const nextCount=numbered&&core?equippedExclusives().size+1:0;
  const unlock=nextCount&&dashForms[core.id]?.tiers.find(t=>t.at===nextCount||t.enhance===nextCount);
  const reward=unlock?(unlock.at===nextCount?'UNLOCK ':'ENHANCE ')+unlock.key:'EXCLUSIVE';
  m.className='modal choice-modal'+(upgrade?' upgrade-modal':'');
  renderDeck(menuHeading(eyebrow,title,upgrade?'star':null),
  (['SIGNAL LOST','ESCORT DESTROYED','SECTOR CLEARED','CAMPAIGN COMPLETE'].includes(eyebrow)?runReport():'')+
  (desc?.startsWith('<details')?desc:desc?`<p class="choice-summary">${desc}</p>`:'')+
  '<div class="choices">'+choices.map((item,i)=>{
    const rare=PERK_RARITY[String(item.title||'').trim().toUpperCase()]==='rare';
    const symbol=item.evolution?evolutionIcon(item.evolution.core,item.evolution.level/5-1,item.glyph):perkIcon(item.glyph||'✦',item.title);
    const limit=upgrade&&!item.evolution?PERK_MAX_RANK[item.title]:0;
    const unique=limit&&perkOwner(item.title)===core?.id;
    const tag=unique?'<em class="exclusive-tag">'+(perkRank(item.title)?'RANK UP':reward)+'</em>':'';
    const nextRank=limit>1?`<em class="perk-rank">Rank ${Math.min(limit,perkRank(item.title)+1)} / ${limit}</em>`:'';
    const label=unique?item.title.replace(/^[^:]+: /,''):item.title;
    const detail=String(item.desc||'').replace(/^RARE ·\s*/,'').replace(/\bhull\b/gi,'HP').replace(/\barmor\b/gi,'DEF');
    const effect=upgrade?highlightEffectNumbers(detail):detail;
    const follow=item.pathBonus?`<em class="path-bonus"><span>${item.bonusActive?'Also active now':'At level 15'}</span>${highlightEffectNumbers(item.pathBonus)}</em>`:'';
    return `<button style="--pick:${item.color||'#72f6ff'}" class="choice ${rare?'rare-choice':''}" data-i="${i}" ${numbered?'aria-keyshortcuts="'+(i+1)+'"':''}>
    <span class="orb" style="color:${item.color||'#72f6ff'}">${symbol}</span>
    <span class="choice-copy"><b>${label}</b>${nextRank||tag||rare?`<span class="perk-tags">${nextRank}${tag}${rare?'<em class="rare-tag">Rare</em>':''}</span>`:''}${detail?'<small>'+effect+follow+'</small>':''}</span>
    ${numbered?'<kbd>'+(i+1)+'</kbd>':''}</button>`;
  }).join('')+'</div>');
  m.querySelectorAll('[data-i]').forEach((b,i)=>b.onclick=()=>{sfx('ui');choices[i].action()});
}

function confirmInGame(title,desc,confirmTitle,onConfirm,onCancel,cancelTitle='CANCEL'){
  showModal('CONFIRM',title,desc,[
    {glyph:'⚠',color:'#ffe38a',title:confirmTitle,action:onConfirm},
    {glyph:'↩',color:'#72f6ff',title:cancelTitle,action:onCancel}
  ]);
  const cancel=$('modal').querySelector('[data-i="1"]');
  cancel.classList.add('cancel-action');
  cancel.focus({preventScroll:true});
}
