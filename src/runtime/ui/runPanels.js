const buildPanelNode=document.querySelector('.build-panel');
const buildPanelHome=buildPanelNode?.parentNode;
const buildPanelMarker=document.createComment('Current Build returns to its home outside the arena');
if(buildPanelNode&&buildPanelHome)buildPanelHome.insertBefore(buildPanelMarker,buildPanelNode);

function returnBuildPanelHome(){
  // Removing a hovered or focused perk need not fire mouseout or focusout.
  dismissTooltips();
  if(buildPanelNode&&buildPanelMarker.parentNode)buildPanelMarker.parentNode.insertBefore(buildPanelNode,buildPanelMarker.nextSibling);
  buildPanelNode?.classList.remove('pause-build-panel');
  $('orbitalCurrentStats')?.remove();
  $('orbitalEarnedPerks')?.remove();
}

// One entry per type and effective DEF, so branded enemies stay distinct.
function enemyDefensePanel(){
  const groups=new Map();
  const add=(target,name)=>{
    if(!target||target.hp<=0||target.dead||target.inactive)return;
    const def=enemyDefense(target),key=name+'|'+def;
    if(!groups.has(key))groups.set(key,{name,def,count:0,branded:def<target.armor});
    groups.get(key).count++;
  };
  if(blackHole&&!survival&&!drill)add(blackHole,bossDisplayName(blackHole));
  for(const enemy of enemies)add(enemy,(enemy.isElite?'Elite ':'')+enemy.type);
  if(!groups.size)return null;
  const panel=document.createElement('section');
  panel.className='enemy-defense-panel';
  const heading=document.createElement('h3');
  heading.textContent='ENEMY DEF';
  panel.append(heading);
  for(const {name,def,count,branded} of groups.values()){
    const row=document.createElement('div'),label=document.createElement('span'),value=document.createElement('b');
    label.textContent=name+(count>1?' ×'+count:'');
    value.textContent=def+' DEF';
    if(branded)value.className='shredded';
    row.append(label,value);
    panel.append(row);
  }
  return panel;
}

function showOrbitalBuild(){
  if(state!=='paused')return;
  const modal=$('modal');
  modal.className='modal build-modal';
  const pane=renderDeck(menuHeading('RUN PAUSED','ORBITAL BUILD','codex','buildBack','pause menu'));
  const spec=ascensions[core.id],path=spec.paths.find(([name])=>name===player.path);
  const active=[];
  if(player.ascension>=5)active.push(spec.awakening[1]);
  if(path)active.push(path[1]);
  if(path&&player.ascension>=15)active.push(path[2]);
  if(player.ascension>=20)active.push(spec.final[1]);
  pane.innerHTML=statusPanel(core,readCombatStatuses(statusPauseTime??performance.now()),readBossBuffs())+
   '<section class="path-summary"><strong>'+pathSummary()+'</strong><p>'+active.join(' ')+'</p>'+exclusiveBuildMarkup()+runReport()+'</section>';
  $('buildBack').onclick=()=>{returnBuildPanelHome();showPauseMenu()};
  if(buildPanelNode){
    pane.appendChild(buildPanelNode);
    buildPanelNode.classList.add('pause-build-panel');
    if(statsContent)statsContent.classList.remove('collapsed');
    if(statsToggle){statsToggle.textContent='− HIDE STATS';statsToggle.setAttribute('aria-expanded','true');}
  }
  let currentStats=$('orbitalCurrentStats');
  if(!currentStats){
    currentStats=document.createElement('section');
    currentStats.id='orbitalCurrentStats';
    currentStats.className='panel orbital-current-stats';
    currentStats.style.cssText='display:block!important;visibility:visible!important;position:relative;width:100%;margin-top:12px;text-align:left;background:#0b1020;border:1px solid #293754;border-radius:7px;padding:12px;flex:0 0 auto';
    currentStats.innerHTML='<h3 style="margin:0 0 10px;color:#9aaac7;font-size:11px;letter-spacing:1.5px">COMBAT STATS</h3><div id="orbitalCurrentStatsGrid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:7px"></div>';
  }
  const statGrid=currentStats.querySelector('#orbitalCurrentStatsGrid');
  if(statGrid){
    const rows=[
      ['CORE',core?.name||'Unbound',core?.color||'#72f6ff'],
      ['ELEMENT',elementLabel(element?.name),element?.color||'#72f6ff'],
      ['BASE ATK',(BASE_ATK*(core?.dmg??1)).toFixed(1),'#ffe38a'],
      ['ATK BONUS',((Math.max(0,((player?.damage||0)/Math.max(1,BASE_ATK*(core?.dmg??1)))-1))*100).toFixed(1)+'%','#ffe38a'],
      ['CRIT CHANCE',Math.round((player?.critChance||0)*100)+'%','#ff9ed8'],
      ['CRIT DAMAGE',Math.round(((player?.critDamage||1)+(player.voidWeaponPassive&&player.voidWeaponRefinementLevel>=3?.05:0))*100)+'%','#ff9ed8'],
      ['ATK SPEED',(player?.fireRate||0).toFixed(2)+'/s','#72f6ff'],
      core?.id==='corvus'?['PHANTOM SCYTHES',String(2*(player.sideCannons||0)),core.color]:[core?.id==='nova'?'BEAMS':'PROJECTILES',String(core?.id==='nova'?2+Math.min(2,player.sideCannons||0):player?.shots||1),'#72f6ff'],
      ['PROJECTILE SPEED',Math.round(player?.shotSpeed||0),'#72f6ff'],
      ['MOVEMENT SPEED',Math.round(player?.speed||0),'#72f6ff'],
      ['BASE DEF',core.armor,'#8cecff'],
      ['TOTAL DEF',Number(((player.armor||0)+companionDefenseBonus()).toFixed(1)),'#8cecff'],
      ['DAMAGE REDUCTION (DEF)',Math.round(Math.min(.7,((player?.armor||0)+companionDefenseBonus())/100)*100)+'%','#8cecff'],
      ['HP',Math.ceil(player?.hp||0)+' / '+Math.ceil(player?.maxHp||0),'#ff789d'],
      ['ULTIMATE MASTERY',(ultLevel||0)+' / 5','#c29aff']
    ];
    if(core?.id==='corvus'){
      const boost=corvusHealingMultiplier()*companionHealingMultiplier();
      const rate=corvusLifestealRate()*100;
      const percent=value=>Number(value.toFixed(4))+'%';
      const effective=percent(rate*boost);
      rows.push(['INCOMING HEALING','+'+percent((boost-1)*100),'#83ffc5'],
        ['LIFESTEAL',percent(rate)+' base · '+effective+' effective',core.color],
        ['LIFESTEAL LIMIT',effective+' Max HP/s',core.color],
        ['SIPHON LIMIT',percent((player.siphonTime>0?4:2)*boost)+' Max HP',core.color]);
    }
    if(core?.id==='remielle')rows.push(['VOID BURST',(player?.voidflares||0)+' / '+(player?.maxVoidflares||3),core.color]);
    const weaponBonus=getVoidWeaponBonuses(saveData,core?.id||'');
    statGrid.innerHTML=rows.map(([label,value,color])=>'<div style="min-width:0;padding:9px 11px;background:linear-gradient(145deg,#111b2d,#0c1424);border:1px solid #263550;border-radius:7px"><div style="font-size:9px;letter-spacing:1px;color:#8799b7;margin-bottom:5px">'+label+'</div><strong style="font-size:13px;color:'+color+';overflow-wrap:anywhere;white-space:normal">'+value+'</strong></div>').join('');
    const defensePanel=enemyDefensePanel();
    if(defensePanel)statGrid.appendChild(defensePanel);
    if(weaponBonus.weapon){
      const accent=weaponBonus.weapon.color||'#72f6ff';
      const passive=weaponBonus.signaturePassive;
      const rankLabel='R'+weaponBonus.refinementLevel;
      const panel=document.createElement('section');
      panel.id='orbitalVoidWeaponPanel';
      panel.style.cssText='grid-column:1/-1;min-width:0;position:relative;overflow:hidden;margin-top:2px;padding:13px 15px 14px;background:linear-gradient(120deg,rgba(16,27,46,.98),rgba(10,17,31,.98));border:1px solid '+accent+'55;border-left:3px solid '+accent+';border-radius:8px;box-shadow:inset 0 1px 0 rgba(255,255,255,.025)';
      panel.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:11px"><div style="min-width:0"><div style="font-size:9px;letter-spacing:1.5px;color:#8799b7;margin-bottom:4px">VOID WEAPON</div><div style="font-size:15px;font-weight:800;letter-spacing:.15px;color:'+accent+'">'+weaponBonus.weapon.name+'</div></div><span style="flex-shrink:0;padding:5px 8px;border:1px solid '+accent+'55;border-radius:5px;background:'+accent+'12;color:'+accent+';font-size:9px;font-weight:800;letter-spacing:1px">'+(passive?rankLabel:'STATS ONLY')+'</span></div>'+(passive?'<div style="display:flex;align-items:center;gap:8px;margin-bottom:7px"><span style="width:5px;height:5px;border-radius:50%;background:'+accent+';box-shadow:0 0 8px '+accent+';flex-shrink:0"></span><span style="font-size:10px;letter-spacing:1.1px;color:#a9b8d2">'+(weaponBonus.weapon.category==='signature'?'SIGNATURE':'GENERAL')+' PASSIVE</span><strong style="font-size:12px;color:#f1f5ff">'+passive.name+'</strong></div><p style="margin:0;color:#b9c7df;font-size:12px;line-height:1.7;overflow-wrap:anywhere">'+highlightEffectNumbers(passive.description)+'</p>':'<p style="margin:0;color:#9aaac7;font-size:12px;line-height:1.6">Equip this weapon on '+(cores.find(c=>c.id===weaponBonus.weapon.signatureCoreId)?.name||'its matching core')+' to activate its passive.</p>');
      statGrid.appendChild(panel);
    }
  }
  if(currentStats.parentNode!==pane)pane.appendChild(currentStats);
  let earned=$('orbitalEarnedPerks');
  if(!earned){
    earned=document.createElement('section');
    earned.id='orbitalEarnedPerks';
    earned.className='panel orbital-earned-perks';
    earned.style.cssText='display:block!important;visibility:visible!important;position:relative;width:100%;margin-top:12px;text-align:left;max-height:34vh;overflow:auto;background:#0b1020;border:1px solid #293754;border-radius:7px;padding:12px;flex:0 0 auto';
    earned.innerHTML='<h3 style="margin:0 0 4px;color:#9aaac7;font-size:11px;letter-spacing:1.5px">PERKS THIS RUN</h3><div style="font-size:11px;color:#72819e;margin-bottom:6px">Tap, hover or focus a perk to see its effect and rank.</div><div id="orbitalEarnedPerksList"></div>';
  }
  const list=earned.querySelector('#orbitalEarnedPerksList');
  if(list){
    list.innerHTML=typeof perkRankMarkup==='function'?perkRankMarkup(false):'<div class="upgrade" style="color:#72819e">Perk details unavailable.</div>';
    const grid=list.querySelector('.perk-icon-grid');
    if(grid){
      grid.style.gridTemplateColumns='repeat(auto-fill,minmax(46px,1fr))';
      grid.style.gap='9px';
      grid.style.padding='8px 2px 12px';
    }
    earned.querySelector('h3').textContent='PERKS THIS RUN';
  }
  if(!earned.isConnected)pane.appendChild(earned);
}

function showFlightManual(returnState='paused'){
  settingsReturn=returnState;
  state='settings';
  $('overlay').classList.remove('hidden','closing');
  const modal=$('modal');
  modal.className='modal manual-modal';
  const touch=touchFlight();
  const manual=saveData.attackMode==='lmb';
  const stick=saveData.hud.leftHanded?'right':'left';
  const commands=[
    ['speed','Move',touch?'Drag':'WASD',touch?'Steer with the '+stick+' joystick. Push farther to fly faster.':'Use WASD to steer. Release to coast to a stop.'],
    ['attack','Basic Attack',manual?(touch?'Tap':'LMB'):'Auto',manual?
      (touch?'Tap to aim and fire.':'Left-click to aim and fire.')+' Hold to keep shooting.':'Fire at enemies in range. Choose Manual in Settings to aim.'],
    ['rapid','Dash',touch?'Dash':'Space','Dash in your last movement direction. Clear shots to gain 4 energy once per dash.'],
    ['fire','Core Skill',touch?'Skill':'E','Use your skill when the ring lights up to build energy.','skill'],
    ['sun','Ultimate',touch?'Ultimate':'Q','Cast at 100 energy. The gold ring tracks your progress.','ultimate'],
    ['shop','Stations',touch?'Tap':'E',touch?'Tap a nearby terminal to use it.':'Use E near a terminal. Q or R rerolls market offers or switches pages.'],
    ['void','Portals',touch?'Tap':'WASD',touch?'Tap a portal or steer into it.':'Fly into a portal or click to steer there.'],
    ['attack','Room Stats',touch?'Stats':'T','See damage dealt, damage taken and healing.'],
    ['void','Radar',touch?'Tap':'M',touch?'Tap to enlarge the map. Tap again to shrink it.':'Expand or collapse the map. Esc closes the map or stats.'],
    ['settings','Pause',touch?'Ⅱ':'Esc / P','Resume, check Orbital Build or change settings.']
  ];
  renderDeck(menuHeading('SETTINGS','FLIGHT MANUAL','codex','manualBack','settings'),
  '<div class="manual-keys">'+commands.map(([art,label,key,hint,action])=>
  `<article${action?' data-action="'+action+'"':''}>${icon(art,"✦")}<div><b>${label}</b><p>${hint}</p></div><kbd>${key}</kbd></article>`
  ).join('')+'</div><section class="manual-map"><h3>RADAR</h3><div><b>▲ You</b><b>● Hostile</b><b>● Hazard</b><b>◆ Objective</b></div><p>Follow the gold arrows. Stay outside the Singularity’s rings.</p></section><section class="manual-map"><h3>CURRENCY</h3><p>Spend Void Shards during this run at the Void Market or Void Forge. Keep Nexus Fragments between runs for permanent upgrades and Mystery Deliveries in the Void Shop.</p></section>');
  $('manualBack').onclick=()=>showSettings(returnState);
}
