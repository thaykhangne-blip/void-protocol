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

function dashBuildMarkup(){
  const form=dashForms[core.id];
  if(!form)return '';
  const count=equippedExclusives().size;
  const tier=count>=3?'ENHANCED':count?'ACTIVE':'LOCKED';
  return `<span class="dash-build" style="--dash-ink:${form.color}">
  <strong>${form.name} · DASH</strong><b>${tier} · ${Math.min(count,3)}/3 DISTINCT EXCLUSIVES</b>
  <span class="${count?'earned':''}"><i>1</i> ${form.base}</span>
  <span class="${count>=3?'earned':''}"><i>3</i> ${form.boost}</span>
 </span>`;
}

function runReport(){
  const totals=player?.runDamage||{};
  const labels=['Basic','Abilities','Reactions','Summons','Weapon','Companion'];
  const total=labels.reduce((n,k)=>n+(totals[k]||0),0);
  if(!total)return '<section class="run-report"><strong>DAMAGE · 0</strong></section>';
  const rows=labels.map(k=>{
    const value=totals[k]||0;
    return '<span>'+k+'<b>'+metricFormat.format(Math.round(value))+'</b><i style="width:'+100*value/total+'%"></i></span>';
  }).join('');
  return '<section class="run-report"><strong>DAMAGE · '+metricFormat.format(Math.round(total))+'</strong><div>'+rows+'</div></section>';
}

function pathSummary(){
  const spec=ascensions[core.id];
  const path=spec.paths.find(([name])=>name===player.path);
  const weapon=getVoidWeaponBonuses(saveData,core.id);
  const dash=Math.min(3,equippedExclusives().size);
  const lines=[path?path[0]:'Path at LV 10',dash===3?'Enhanced dash':'Dash '+dash+'/3'];
  if(weapon.signaturePassive)lines.push(weapon.weapon.name+' R'+weapon.refinementLevel);
  if(player.ascension>=20)lines.push(spec.final[0]);
  return lines.join(' · ');
}

function showModal(eyebrow,title,desc,choices){
  dismissTooltips();
  $('overlay').classList.remove('hidden','closing');
  const m=$('modal');
  const upgrade=/CHOOSE AN UPGRADE|EVOLUTION/i.test(title+' '+eyebrow);
  const numbered=upgrade&&choices.length>1;
  m.className='modal choice-modal'+(upgrade?' upgrade-modal':'');
  renderDeck(menuHeading(eyebrow,title,upgrade?'star':null),
  (['SIGNAL LOST','ESCORT DESTROYED','WORLD CLEARED','CAMPAIGN COMPLETE'].includes(eyebrow)?runReport():'')+
  (desc?`<p class="choice-summary">${desc}</p>`:'')+
  '<div class="choices">'+choices.map((item,i)=>{
    const rare=PERK_RARITY[String(item.title||'').trim().toUpperCase()]==='rare';
    const symbol=item.evolution?evolutionIcon(item.evolution.core,item.evolution.level/5-1,item.glyph):perkIcon(item.glyph||'✦',item.title);
    const limit=upgrade&&!item.evolution?PERK_MAX_RANK[item.title]:0;
    const unique=limit&&perkOwner(item.title)===core?.id;
    const tag=unique?'<em class="exclusive-tag">'+(perkRank(item.title)?'RANK UP':'EXCLUSIVE')+'</em>':'';
    const nextRank=limit>1?' · '+Math.min(limit,perkRank(item.title)+1)+'/'+limit:'';
    const detail=String(item.desc||'').replace(/^RARE ·\s*/,'').replace(/\bhull\b/gi,'HP').replace(/\barmor\b/gi,'DEF');
    return `<button class="choice ${rare?'rare-choice':''}" data-i="${i}" ${numbered?'aria-keyshortcuts="'+(i+1)+'"':''}>
    <span class="orb" style="color:${item.color||'#72f6ff'}">${symbol}</span>
    <span class="choice-copy"><b>${item.title}${nextRank}${tag}${rare?'<em class="rare-tag">RARE</em>':''}</b>${detail?'<small>'+(item.evolution?detail.replace(' LV 15 · ','<em>LV 15 · ')+'</em>':detail)+'</small>':''}</span>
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
