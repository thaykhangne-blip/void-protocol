function showCoreDetails(id){
  const data=coreDetails[id];
  if(!data)return showCoreSelection();
  $('overlay').classList.remove('hidden','closing');
  const modal=$('modal');
  modal.className='modal core-details-modal';
  const name=cores.find(c=>c.id===id).name;
  const statRows={
    ember:[['ATK','×1.35'],['ATK SPEED','×0.96'],['MOVE SPD','×0.96'],['MAX HP','100'],['ELEMENT','FIRE']],
    frost:[['ATK','×0.80'],['ATK SPEED','×1.00'],['MOVE SPD','×1.00'],['MAX HP','82'],['DEF','18'],['CRIT','28%'],['ELEMENT','FROST']],
    nova:[['ATK','×0.90'],['ATK SPEED','×1.00'],['MOVE SPD','×1.28'],['MAX HP','78'],['WEAPON','TWIN BEAMS']],
    remielle:[['ATK','×0.96'],['ATK SPEED','×1.12'],['MOVE SPD','×1.12'],['MAX HP','88'],['CRIT','15%'],['VOID BURST','3 (4 evolved)'],['ELEMENT','LUMINE']],
    nature:[['ATK','×0.92'],['ATK SPEED','×1.00'],['MOVE SPD','×1.05'],['MAX HP','90'],['ELEMENT','NATURE']],
    flash:[['ATK','×0.72'],['ATK SPEED','×1.38'],['MOVE SPD','×1.42'],['MAX HP','72'],['DEF','0'],['CRIT','38%'],['ELEMENT','LIGHTNING']] ,
    'elemental':[['ATK','×1.04'],['ATK SPEED','×1.05'],['MOVE SPD','×1.08'],['MAX HP','86'],['CRIT','18%'],['ELEMENT','SPECTRUM']],
    vengeance:[['ATK','×0.78'],['ATK SPEED','×0.58'],['MOVE SPD','×1.02'],['MAX HP','96'],['CRIT','14%'],['WEAPON','CRIMSON STAR'],['ELEMENT','BLOOD']]
  }[id]||[];
  const statMarkup=statRows.map(([k,v])=>`<div class="core-stat"><span>${k}</span><b>${v}</b></div>`).join('');
  const abilities=[{key:'⚔',name:'NORMAL ATTACK',desc:data.normal},{key:'✦',name:'PASSIVE',desc:data.passive},{key:'E',name:'CORE SKILL',desc:data.skill},{key:'Q',name:'ULTIMATE',desc:data.ultimate}];
  const abilityMarkup=abilities.map((a,i)=>`<div class="core-ability-icon" tabindex="0" data-tip-title="${a.name.replace(/"/g,'&quot;')}" data-tip-desc="${a.desc.replace(/&/g,'&amp;').replace(/"/g,'&quot;')}" aria-label="${a.name}: ${a.desc.replace(/"/g,'&quot;')}"><span>${abilityIcon(id,i,a.key)}</span><small>${a.name}</small></div>`).join('');
  const evoGrowth={
    ember:'Core growth: +10% attack damage, +8 Max HP (heal 8), +2 DEF.',
    frost:'Core growth: +8% attack damage, +10 Max HP (heal 10), +3 DEF.',
    nova:'Core growth: +8% attack damage, +6 Max HP (heal 6).',
    remielle:'Core growth: +8% attack damage, +7 Max HP (heal 7).',
    nature:'Core growth: +8% attack damage, +6 Max HP (heal 6), +4% drone efficacy.',
    'elemental':'Core growth: +10% attack damage, +8 Max HP (heal 8).',
    vengeance:'Core growth: +10% attack damage, +8 Max HP (heal 8).'
  }[id];
  const evoNames={
    ember:[
      ['♨','Cinderheart','Burn damage +30% from all sources, including Ring of Fire.'],
      ['✹','Ashfall','Burning enemies explode on defeat, damaging and igniting nearby enemies.'],
      ['✦','Phoenix Furnace','Defeating a burning enemy restores 3 HP.'],
      ['☀','Inferno Crown','Deal 20% more damage to burning enemies.']
    ],
    frost:[
      ['❄','Permafrost','Ice hits slow enemies for 50% longer.'],
      ['⬡','Glacial Bastion','Your emergency ward freezes enemies within 120 px for 2s.'],
      ['✧','Shatterglass','Deal 15% more damage to slowed enemies.'],
      ['❅','Absolute Zero','Chill/slow duration is set to 3.2 seconds.']
    ],
    nova:[
      ['◉','Event Horizon','Stasis lasts 0.6s longer.'],
      ['✦','Singularity Amplifier','Collapse damage rises 12% per capture, up to 60%.'],
      ['◈','Gravitational Resonance','Field pulses slow enemies by 20% for 1.2s.'],
      ['◉','Black Sun Aftershock','Black Sun releases an aftershock for 35% of its collapse damage.']
    ],
    remielle:[
      ['❀','Prismatic Snare','Lumox burst damage increased by 20%.'],
      ['✧','Prism Flight','Daybreak Waltz lasts 1.5 seconds longer, allowing more autonomous light strikes.'],
      ['◌','Prismatic','Enemies carrying Lumine Buildup take 15% more damage from all your attacks.'],
      ['✦','Luminous Armory','Store a fourth Void Burst and gain +25% Lumox damage.']
    ],
    nature:[
      ['❧','Root Network','Vine binds last 0.5 seconds longer per rank.'],
      ['❧','Symbiosis','Support drones heal more and provide a stronger attack buff.'],
      ['❧','Predator Bloom','DPS drones deal more damage and attack faster.'],
      ['✦','Worldtree Protocol','Verdant Overdrive lasts longer and improves drone output.']
    ],
    flash:[
      ['ϟ','Storm Circuit','Lightning chains jump to two additional enemies and deal 15% more chain damage.'],
      ['⚡','Static Overload','Stunned enemies take 20% more damage from all sources.'],
      ['✦','Capacitor Cascade','Critical normal attacks increase chain damage and add one chain jump.'],
      ['☼','Thunder God','Thunderfield strikes 30% faster and deals 20% more damage.']
    ],
    'elemental':[
      ['◈','Spectrum Calibration','Elemental attacks deal 10% more damage.'],
      ['✺','Chromatic Tempest','Elemental Convergence cooldown reduced by 2 seconds.'],
      ['✦','Convergence','Elemental damage increased by another 12%.'],
      ['◈','Fourfold Cataclysm','Prismatic Cataclysm’s initial burst deals 25% more damage.']
    ],
    'vengeance':[
      ['⟡','Crimson Momentum','Dashing through bleeding enemies slashes them and grants Blood Shield.'],
      ['♥','Blood Frenzy','Bleed ticks twice as fast below half HP.'],
      ['☠','Ruthless Pursuit','Blades always crit bleeding enemies below 30% HP.'],
      ['✦','Last Rites','Each rank adds 0.05% damage reduction per 1% HP missing and 20% more starting shield for Sanguine Rampage.']
    ]
  }[id];
  const evoMarkup=evoNames.map((e,i)=>{
    const detail=`${e[2]} ${evoGrowth}`;
    return `<div class="core-evo-icon" tabindex="0" data-tip-title="LV ${[5,10,15,20][i]} · ${e[1]}" data-tip-desc="${detail.replace(/&/g,'&amp;').replace(/"/g,'&quot;') }" aria-label="Level ${[5,10,15,20][i]} ${e[1]}: ${detail}"><span>${evolutionIcon(id,i,e[0])}</span><small>LV ${[5,10,15,20][i]}</small></div>`
  }).join('');
  const exclusiveItems=PERKCODEXDATA
  .filter(([title])=>perkOwner(title)===id&&PERK_MAX_RANK[title])
  .map(([title,glyph,desc])=>({
    name:title.split(': ').at(-1),
    glyph,
    desc:(PERK_RARITY[title]==='rare'?'Rare · ':'')+desc.replace(/^Rare · /i,'')
  }));
  const motifs={
    ember:'<i class="motif-fire"></i><i class="motif-fire m2"></i><i class="motif-fire m3"></i>',
    frost:'<i class="motif-ice"></i><i class="motif-ice m2"></i><i class="motif-ice m3"></i>',
    nova:'<i class="motif-laser"></i><i class="motif-laser m2"></i><i class="motif-star"></i>',
    remielle:'<i class="motif-feather"></i><i class="motif-feather m2"></i><i class="motif-feather m3"></i>',
    'elemental':'<i class="motif-elemental"></i><i class="motif-elemental m2"></i><i class="motif-elemental m3"></i>',
    flash:'<i class="motif-lightning"></i><i class="motif-lightning m2"></i><i class="motif-lightning m3"></i>',
    nature:'<i class="motif-leaf"></i><i class="motif-leaf m2"></i><i class="motif-leaf m3"></i>',
    vengeance:'<i class="motif-crimson"></i><i class="motif-crimson m2"></i><i class="motif-crimson m3"></i>'
  }[id];
  renderDeck(menuHeading(data.element+' CORE',name,null,'coreDetailsBack','core selection'),
  `<div class="core-detail-scroll core-visual-layout"><section class="core-detail-block core-stats-block"><h3>CORE STATS</h3><div class="core-stat-grid">${statMarkup}</div></section><section class="core-detail-block core-visual-block"><h3>CORE PREVIEW</h3><div class="core-visual-stage orb-render-stage ${id}" aria-label="${name} orb render"><div class="orb-render ${id}"><i class="orb-aura"></i><i class="orb-wing wing-left"></i><i class="orb-wing wing-right"></i><i class="orb-core"></i><i class="orb-orbit orbit-one"></i><i class="orb-orbit orbit-two"></i><i class="orb-spark spark-one"></i><i class="orb-spark spark-two"></i></div></div></section><section class="core-detail-block core-abilities-block"><h3>ABILITIES</h3><div class="core-ability-grid">${abilityMarkup}</div></section><section class="core-detail-block core-evolutions-block"><h3>EVOLUTIONS</h3><div class="core-evo-grid">${evoMarkup}</div></section><section class="core-detail-block core-exclusive-block"><h3>EXCLUSIVE CORE PERKS</h3><div class="core-exclusive-icons">${exclusiveItems.map((u,i)=>`<span tabindex="0" role="button" data-tip-title="${u.name.replace(/&/g,'&amp;').replace(/"/g,'&quot;')}" data-tip-desc="${u.desc.replace(/&/g,'&amp;').replace(/"/g,'&quot;')}" aria-label="${u.name}: ${u.desc.replace(/&/g,'&amp;').replace(/"/g,'&quot;')}">${perkIcon(u.glyph,u.name,id)}<small>${u.name}</small></span>`).join('')}</div></section></div>`);
  const portrait=coreMedia.art?.get(id)?.portrait;
  if(portrait)modal.querySelector('.orb-render-stage').replaceChildren(portrait);
  $('coreDetailsBack').onclick=()=>showCoreSelection(id);
}
