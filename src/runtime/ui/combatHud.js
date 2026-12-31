// The arena HUD lives outside the reusable modal. Its nodes survive every room.
const hud = Object.fromEntries([
  'particlePanel',
  'flightStick',
  'pauseBtn',
  'radar',
  'minimap',
  'radarToggle',
  'closeStats',
  'roomHud',
  'roomTitle',
  'roomDetails',
  'roomObjective',
  'taskMeter',
  'bossStatus',
  'bossOne',
  'bossTwo',
  'bossAlert',
  'hptext',
  'hpbar',
  'shieldbar',
  'shieldValue',
  'shieldTrack',
  'shardCountHud',
  'levelText',
  'xpbar',
  'ultimateHud',
  'ultimatePct',
  'skillHud',
  'skillStatus',
  'skillCharges',
  'dashHud',
  'dashStatus',
  'dashCharges',
  'statusHud',
  'combatStatsToggle',
  'combatStatsPanel',
  'companionMetrics'
].map(id => [id, $(id)]));
hud.particlePanel.querySelector('.shard-glyph').innerHTML=icon('shards','⬡');
hud.particlePanel.querySelector('.shield-glyph').innerHTML=icon('shield','◇');
let skillIconCore;
const metricRows = Object.keys(roomCombatStats).map(key => ({
  key,
  value:$(key+'Value'),
  bar:$(key+'Bar')
}));
const metricFormat = new Intl.NumberFormat();

function setHudText(node, text){
  if(node.textContent !== text)node.textContent = text;
}

function setHudTitle(node, title){
  if(node.title !== title)node.title = title;
}

function setHudWidth(node, percentage){
  if(!Number.isFinite(percentage))return;
  const width = Math.round(Math.max(0, Math.min(100, percentage))*10)/10 + '%';
  if(node.style.width !== width)node.style.width = width;
}

function setRadarExpanded(open){
  hud.radar.classList.toggle('expanded',open);
  hud.radarToggle.setAttribute('aria-expanded',String(open));
  const label=open?'Collapse radar':'Expand radar';
  hud.radarToggle.setAttribute('aria-label',label);
  hud.radarToggle.title=label+(touchFlight()?'':' (M)');
}

function setCombatStatsOpen(open){
  if(open)setRadarExpanded(false);
  hud.combatStatsPanel.hidden = !open;
  hud.combatStatsToggle.setAttribute('aria-expanded', String(open));
  const label = (open ? 'Close' : 'Open') + ' room combat statistics (T)';
  hud.combatStatsToggle.setAttribute('aria-label', label);
  hud.combatStatsToggle.title = label;
  if(open)flushCombatStats();
}

function toggleCombatStats(){
  if(state !== 'playing' || !player)return;
  setCombatStatsOpen(hud.combatStatsPanel.hidden);
  sfx('ui');
}

function toggleRadar(){
  const expand=!hud.radar.classList.contains('expanded');
  if(expand)setCombatStatsOpen(false);
  setRadarExpanded(expand);
  sfx('ui');
}

function setupCombatHudHandlers(){
  for(const query of [touchPrompts,finePointer,portraitScreen])query.addEventListener('change',syncFlightHud);
  hud.combatStatsToggle.addEventListener('click',toggleCombatStats);
  hud.closeStats.addEventListener('click',()=>{
    setCombatStatsOpen(false);
    hud.combatStatsToggle.focus({preventScroll:true});
  });
  hud.radarToggle.addEventListener('click',toggleRadar);
  // Keep taps on the arena available for steering and manual fire.
  c.addEventListener('pointerdown',()=>{
    if(hud.radar.classList.contains('expanded'))setRadarExpanded(false);
  });
  setCombatStatsOpen(false);
}

// Multiple hits in a frame share one formatting and DOM pass. Keep raw totals at full precision.
function flushCombatStats(){
  if(!combatStatsDirty || hud.combatStatsPanel.hidden)return;
  combatStatsDirty = false;
  let peak = 1;
  for(const {key} of metricRows)peak = Math.max(peak, roomCombatStats[key]);
  hud.companionMetrics.hidden = !activeCompanion() &&
  !metricRows.some(({key}) => key.startsWith('companion') && roomCombatStats[key] > 0);
  for(const {key, value, bar} of metricRows){
    const total = roomCombatStats[key];
    setHudText(value, metricFormat.format(Math.round(total)));
    setHudWidth(bar, total / peak * 100);
  }
}

function roomObjectiveText(){
  switch(roomType){
  case 'horde':
  case 'ambush': return `Defeat enemies  ${roomObjective.kills||0}/${roomObjective.target}`;
  case 'storm':return 'Dodge impacts  ·  '+Math.ceil(roomObjective.hazard.left)+'s';
  case 'ring':{
    const ring=roomObjective.hazard;
    return (dist(player,ring)>ring.r?'Return in '+Math.ceil(ring.pulse)+'s':'Stay inside')+'  ·  '+Math.ceil(ring.left)+'s';
  }
  case 'survival': return `Survive  ${Math.max(0,Math.ceil(roomObjective.duration-roomTime))}s`;
  case 'defense': return `Ship ${Math.ceil(defenseShip?.hp||0)} HP  ·  Hold ${Math.max(0,Math.ceil(roomObjective.duration-roomTime))}s`;
  case 'escort': return `Escort  ${escortRoute?.index||0}/${escortRoute?.points?.length||0}  ·  ${Math.ceil(defenseShip?.hp||0)} HP`;
  case 'multiObjective': return `Capture beacons  ${objectiveNodes.filter(n=>n.captured).length}/3`;
  case 'lockdown': return `Collect keys  ${keyNodes.filter(k=>k.collected).length}/3`;
  case 'challenge': return `Defeat enemies  ${roomObjective.kills||0}/${roomObjective.target||0}  ·  +${challengeModifier?.bonusShards||0} Void Shards`;
  case 'cargo': return cargoRoute ? `${cargoRoute.picked?'Deliver to '+cargoRoute.toLabel:'Pick up at '+cargoRoute.fromLabel}  ·  ${cargoRoute.delivered}/${cargoRoute.total}` : 'CARGO TRANSFER';
  case 'miniboss': return blackHole?.hp>0?(enemies.some(e=>e.isMiniBoss&&e.hp>0)?'Destroy both targets':'Destroy the Singularity'):'Defeat the miniboss';
  case 'finalboss':
  if(blackHole?.hollowSun)return blackHole.jet?'Dodge the twin jets':'Destroy the Hollow Sun · Phase '+blackHole.bossPhase;
  return 'Defeat the final boss';
  default: return 'Destroy the Singularity';
  }
}

// Build the two possible rows once. A shield can still have HP while a
// broken guard lets damage through, so its meter is independent of guard.
function createBossRow(host){
  host.innerHTML=`
  <div class="boss-heading"><strong></strong><span class="boss-phase"></span>
   <span class="boss-hp"></span><b class="boss-percent"></b></div>
  <div class="boss-track" role="meter" aria-valuemin="0" aria-valuemax="100"><i></i></div>
  <div class="boss-defenses">
   <span class="boss-shield"><b></b><em><i></i></em></span>
   <span class="boss-guard"><b></b><em><i></i></em></span>
  </div>
  <div class="boss-effects"><span class="boss-buffs"></span><span class="boss-debuffs"></span></div>`;
  const select=selector=>host.querySelector(selector);
  return {
    host,
    name:select('strong'),
    phase:select('.boss-phase'),
    hp:select('.boss-hp'),
    percent:select('.boss-percent'),
    meter:select('.boss-track'),
    fill:select('.boss-track i'),
    shield:select('.boss-shield'),
    guard:select('.boss-guard'),
    buffs:select('.boss-buffs'),
    debuffs:select('.boss-debuffs')
  };
}
const bossRows=[hud.bossOne,hud.bossTwo].map(createBossRow);

function showBossPart(node,visible){
  const hidden=!visible;
  if(node.hidden!==hidden)node.hidden=hidden;
}

function renderBossDefense(track,label,value,max){
  const visible=value>0&&max>0;
  showBossPart(track,visible);
  if(!visible)return;
  setHudText(track.firstElementChild,label+' '+metricFormat.format(Math.ceil(value)));
  setHudWidth(track.lastElementChild.firstElementChild,100*value/max);
}

function renderBossEffects(row,boss,guarded,broken,now){
  const buffs=[],debuffs=[];
  // Combat timers count down in seconds. Companion and Flash marks use
  // absolute performance timestamps. Do not restart either clock on pause.
  const timed=(label,time,stacks=1,countdown=true)=>{
    if(time>0)debuffs.push(label+(stacks>1?' ×'+stacks:'')+(countdown?' '+Math.ceil(time)+'s':''));
  };
  if(guarded&&!broken)buffs.push('80% damage resistance');
  if((survival||boss.titan)&&boss.isMiniBoss&&boss.hp<=boss.maxHp*.5)buffs.push('Rage');
  if(boss.jet)buffs.push(boss.jet.age<boss.jet.warning?'Charging jets':'Twin jets');
  if(broken)timed('Guard broken',boss.breakStun);
  else timed('Stun',boss.stunned);
  timed('Frozen',boss.frozen);
  // The well and the moving enemies have separate update paths. Only
  // moving enemies count down burn, bleed, bind and movement timers.
  const mobile=boss!==blackHole;
  timed('Burn',boss.burn,boss.burnStacks,mobile);
  timed('Bleed',boss.bleedDuration,boss.bleedStacks,mobile);
  timed('Bound',Math.max(boss.vineBound||0,boss.rooted||0),1,mobile);
  if(!(boss.frozen>0))timed('Slow',Math.max(boss.slow||0,boss.aetherFieldSlowTimer||0),1,mobile);
  if(boss.frostStacks>0)debuffs.push('Chill ×'+boss.frostStacks);
  if(boss.aetherRendStacks>0)debuffs.push('Rend ×'+boss.aetherRendStacks);
  if(boss.lumineStacks>0)timed('Lumine',boss.lumineTimer,boss.lumineStacks);
  timed('Voidflare',boss.voidflareDotTimer);
  timed('Crystal wave',boss.lightCrystalWaveDotTimer);
  timed('Vulnerable',boss.novaVuln);
  timed('Linked',boss.flashLinkedUntil);
  timed('Ultimate vulnerability',(boss.flashUltVulnerabilityUntil-now)/1000);
  timed('Death mark',(boss.companionDeathMarkUntil-now)/1000);
  timed('Echo',(boss.echoMarkUntil-now)/1000);
  if(boss.elementalEffects){
    const marks=Object.keys(ELEMENTAL_EFFECT_MARKS).filter(key=>boss.elementalEffects[key]>0);
    if(marks.length)debuffs.push('Marks '+marks.join(' / '));
  }
  setHudText(row.buffs,buffs.join(' · '));
  setHudText(row.debuffs,debuffs.join(' · '));
}

function renderBossRow(row,boss,now){
  const final=boss===blackHole;
  const name=final?world().boss:(boss.type||boss.name||'Boss');
  const percent=Math.min(100,100*boss.hp/boss.maxHp);
  const displayed=percent===100?100:Math.max(1,Math.min(99,Math.round(percent)));
  const hp=metricFormat.format(Math.ceil(boss.hp))+' / '+metricFormat.format(Math.ceil(boss.maxHp));
  const guard=final&&!boss.hollowSun&&boss.bossPhase===2;
  const broken=guard&&boss.breakStun>0;
  showBossPart(row.host,true);
  setHudText(row.name,name);
  setHudText(row.phase,final?'Phase '+(boss.bossPhase||1):'');
  setHudText(row.hp,hp+' HP');
  setHudText(row.percent,displayed+'%');
  setHudWidth(row.fill,percent);
  row.host.classList.toggle('critical',percent<=25);
  row.host.classList.toggle('broken',broken);
  const label=name+' health',value=String(displayed);
  if(row.meter.getAttribute('aria-label')!==label)row.meter.setAttribute('aria-label',label);
  if(row.meter.getAttribute('aria-valuenow')!==value)row.meter.setAttribute('aria-valuenow',value);
  renderBossDefense(row.shield,broken?'Shield bypassed':'Shield',boss.shieldHp,boss.shieldMax);
  renderBossDefense(row.guard,'Guard',guard&&!broken?(boss.breakHp??boss.breakMaxHp):0,boss.breakMaxHp);
  renderBossEffects(row,boss,guard,broken,now);
}

function liveBoss(boss){
  return !boss.inactive&&boss.hp>0&&Number.isFinite(boss.hp)&&boss.maxHp>0&&Number.isFinite(boss.maxHp);
}

function renderBossStatus(){
  let count=0;
  if(!drill&&!survival&&blackHole?.isFinalBoss&&liveBoss(blackHole)){
    renderBossRow(bossRows[count++],blackHole,performance.now());
  }else if(!drill&&(survival||roomType==='miniboss')){
    for(const boss of enemies){
      if(!(boss.isMiniBoss||boss.isBoss||boss.role==='boss'||boss.role==='miniboss')||!liveBoss(boss))continue;
      renderBossRow(bossRows[count++],boss,performance.now());
      if(count===bossRows.length)break;
    }
  }
  for(let i=count;i<bossRows.length;i++)showBossPart(bossRows[i].host,false);
  showBossPart(hud.bossStatus,count>0);
  const remaining=survival&&!drill?Math.ceil(survival.nextBoss-roomTime):0;
  const warning=remaining>0&&remaining<=8&&count<(survival.nextBoss>=210?2:1);
  showBossPart(hud.bossAlert,warning);
  if(warning)setHudText(hud.bossAlert,'BOSS IN '+remaining+'s');
}

function renderTaskMeter(value,total){
  const track=hud.taskMeter;
  track.hidden=!(total>0);
  if(!track.hidden)setHudWidth(track.firstElementChild,value/total*100);
}

function renderRoomHud(){
  const destination=world();
  const count=enemies.length+(blackHole&&!blackHole.inactive&&blackHole.hp>0?1:0);
  setHudText(hud.roomTitle,destination.name+'  ·  ROOM '+String(room).padStart(2,'0')+' / '+destination.rooms);
  setHudText(hud.roomDetails,roomTypeName()+(player.route?.risk?'  ·  SURGE':'')+'  ·  '+count+' HOSTILE'+(count===1?'':'S'));
  setHudText(hud.roomObjective,roomObjectiveText());
  hud.roomObjective.classList.toggle('critical',roomType==='defense'&&defenseShip?.hp<70);
  switch(roomType){
  case 'horde':
  case 'ambush':
  case 'challenge':
  return renderTaskMeter(roomObjective.kills||0,roomObjective.target);
  case 'multiObjective':return renderTaskMeter(objectiveNodes.filter(n=>n.captured).length,objectiveNodes.length);
  case 'lockdown':return renderTaskMeter(keyNodes.filter(k=>k.collected).length,keyNodes.length);
  case 'cargo': return renderTaskMeter(cargoRoute?.delivered,cargoRoute?.total);
  case 'escort':return renderTaskMeter(escortRoute?.index,escortRoute?.points?.length);
  case 'storm':
  case 'ring':
  case 'defense':
  case 'survival':return renderTaskMeter(roomTime,roomObjective.duration);
  default:return renderTaskMeter(0,0);
  }
}

function renderDrillHud(){
  const touch=touchFlight();
  const complete=drill.done;
  const cue=drill.cue;
  const key=touch?'':cue.key+'  ·  ';
  const step=drill.index+1;
  const progress=drill.goal>1?'  '+drill.count+'/'+drill.goal:'';
  const label=drill.courseId==='basic'?'BASIC':core.name.replace(/ CORE$/,'');
  setHudText(hud.roomTitle,label+'  '+step+' / '+drill.total);
  setHudText(hud.roomDetails,drill.title+progress);
  const hint=drill.id==='attack'&&saveData.attackMode==='lmb'
  ?(touch?'Tap a drone to fire. Hold to keep shooting.':'Left-click a drone to fire. Hold to keep shooting.')
  :key+(touch?cue.touch:cue.hint);
  const demo=complete&&drill.courseId!=='basic'&&(drill.id==='skill'||drill.id==='ultimate');
  setHudText(hud.roomObjective,demo&&!drill.releaseTime?cue.hint:complete?'COMPLETE':hint);
  hud.roomHud.classList.toggle('task-done',complete);
  renderTaskMeter(drill.index+drill.count/drill.goal,drill.total);
}

const portraitScreen=matchMedia('(orientation:portrait)');
const touchPrompts=matchMedia('(pointer:coarse), (any-pointer:coarse)');
const finePointer=matchMedia('(pointer:fine)');
function touchFlight(){
  // A mouse-first laptop can also report a touchscreen.
  return !finePointer.matches&&(touchPrompts.matches||globalThis.navigator?.maxTouchPoints>0);
}
function syncFlightHud(){
  const touch=touchFlight();
  hud.dashHud.querySelector('b').innerHTML=icon('speed','')+(touch?'<span>DASH</span>':'<kbd>SPACE</kbd>');
  const visible=touch&&c.tabIndex===0;
  hud.flightStick.hidden=!visible;
  const screen=hud.flightStick.parentElement;
  screen.classList.toggle('touch-combat',state==='playing'&&touch);
  screen.classList.toggle('desktop-combat',state==='playing'&&!touch);
  setRadarExpanded(false);
  hud.flightStick.classList.toggle('navigating',state==='station'||state==='portal');
  if(!visible&&movement.stickId!=null)movement.releaseStick();
}
function focusDrillControls(){
  hudAction=drill?.action;
  hud.roomHud.classList.toggle('training',!!drill);
  hud.roomHud.classList.remove('task-done');
  hud.roomObjective.classList.remove('critical');
  if(drill)hud.taskMeter.style.setProperty('--steps',drill.total);
  if(drill)hud.roomHud.setAttribute('role','status');
  else hud.roomHud.removeAttribute('role');
  for(const [button,action] of [[hud.dashHud,'dash'],[hud.skillHud,'skill'],[hud.ultimateHud,'ultimate']]){
    button.disabled=!!drill&&drill.action!==action;
    button.classList.toggle('task-control',!!drill&&drill.action===action);
  }
}


let hudDirty = true;
function updateUI(){
  hudDirty = true;
}

function currentShieldHp(){
  return Math.max(0,player.keystone||0)+Math.max(0,player.skillShieldHp||0)+Math.max(0,player.companionShieldHp||0)+
  Math.max(0,player.companionBarrierHp||0)+
  (core?.id==='frost' && player.frostEmergencyTimer>0 ? Math.max(0,player.frostEmergencyShield||0) : 0)+(core?.id==='vengeance' ?
  Math.max(0,player.vengeanceShieldHp||0)+Math.max(0,player.vengeanceHealingShield||0) : 0);
}

let lastShieldHp;
function renderVitals(shieldHp=currentShieldHp()){
  lastShieldHp=shieldHp;
  const shield = String(Math.ceil(shieldHp));
  setHudText(hud.hptext,`${Math.ceil(player.hp)} / ${player.maxHp}`);
  setHudWidth(hud.hpbar,player.hp/player.maxHp*100);
  hud.particlePanel.classList.toggle('low-hp',player.hp < player.maxHp * .3);
  setHudText(hud.shieldValue,shield);
  setHudWidth(hud.shieldbar,shieldHp/Math.max(1,player.maxHp)*100);
  const track = hud.shieldTrack;
  const max = String(Math.max(player.maxHp,Math.ceil(shieldHp)));
  if(track.getAttribute('aria-valuemax')!==max)track.setAttribute('aria-valuemax',max);
  if(track.getAttribute('aria-valuenow')!==shield)track.setAttribute('aria-valuenow',shield);
  setHudText(hud.shardCountHud, String(shards));
  setHudText(hud.levelText, `LV ${level} · ${xp} / ${xpNext} XP`);
  setHudWidth(hud.xpbar, xp/xpNext*100);
}

// Failed casts highlight the existing energy or cooldown readout.
const unavailableTimers=new WeakMap();
function indicateUnavailable(button){
  sfx('unavailable');
  clearTimeout(unavailableTimers.get(button));
  button.classList.add('unavailable');
  unavailableTimers.set(button,setTimeout(()=>button.classList.remove('unavailable'),520));
}

// The rail measures the next charge. A lit frame means the action can be
// used now, even if another dash or Nature charge is still recharging.
const readyAt={dash:null,skill:null,ultimate:null};
// Observe availability here so cooldown reductions and refunded charges count.
// A new pilot or a locked training button must never trigger a refill sound.
const waitingForCharge={dash:null,skill:null};
function setAbilityMeter(button,action,available,fraction){
  const enabled=!button.disabled&&trainingAction(action);
  const ready=available&&enabled;
  if(action!=='ultimate'){
    if(ready&&waitingForCharge[action]===player)sfx(action+'_ready');
    waitingForCharge[action]=enabled&&!available?player:null;
  }
  const fill=String(Math.floor(Math.max(0,Math.min(1,fraction))*100)/100);
  if(button.style.getPropertyValue('--fill')!==fill)button.style.setProperty('--fill',fill);
  // Each new room restarts the combat clock. Suppress stale entrance cues.
  if(readyAt[action]!==null&&combatVisuals.time<readyAt[action])readyAt[action]=-1;
  if(ready!==(readyAt[action]!==null)){
    readyAt[action]=ready?combatVisuals.time:null;
    button.classList.toggle('ready',ready);
    if(ready){
      button.classList.remove('unavailable');
      if(action==='ultimate')sfx('ready');
    }
  }
  return ready;
}

function renderUltimateMeter(){
  // Drone hits and the cast sequence can change availability between vitals updates.
  const casting=!!ultimateCinematic, active=blackSunActive()||player?.sovereign>0;
  const recast=!casting&&recastField(true);
  hud.ultimateHud.classList.toggle('can-recast',!!recast);
  const ready=setAbilityMeter(hud.ultimateHud,'ultimate',energy>=100&&!casting&&!active,energy/100);
  const status=casting?'CASTING':active?'ACTIVE':ready?'READY':Math.floor(energy)+'%';
  setHudText(hud.ultimatePct,recast||status);
  if(recast){setHudTitle(hud.ultimateHud,'Q · '+recast+' EARLY');return;}
  setHudTitle(hud.ultimateHud,`${coreDetails[core?.id]?.ultimateName||'Ultimate'} · ${Math.floor(energy)}/100 energy · Q to cast${core?.id==='remielle'?' · Void Burst '+(player.voidflares||0)+'/'+(player.maxVoidflares||3):''}`);
}

// Circular controls flank the icon with the two charge pips so the
// cooldown stays centered, including double-digit recharge times.
function setChargeStatus(counter,status,pips,text){
  setHudText(counter,pips);
  setHudText(status,text);
}

function renderAbilities(){
  const eTier=player.ascension>=15?3:player.ascension>=5?1:0;
  const qTier=player.ascension>=20?4:0;
  const artKey=core?.id+'-'+eTier+'-'+qTier;
  if(core&&skillIconCore!==artKey){
    skillIconCore=artKey;
    hud.skillHud.classList.toggle('evolved',!!eTier);
    hud.ultimateHud.classList.toggle('evolved',!!qTier);
    hud.skillHud.querySelector('b').innerHTML=(eTier?evolutionIcon(core.id,eTier-1,'✦'):abilityIcon(core.id,2,''))+'<kbd>E</kbd>';
    hud.ultimateHud.querySelector('b').innerHTML=(qTier?evolutionIcon(core.id,3,'✦'):abilityIcon(core.id,3,''))+'<kbd>Q</kbd>';
    hud.ultimateHud.style.setProperty('--core-color',core.color||'#b28cff');
  }
  renderUltimateMeter();
  const cap=dashChargeCapacity(),charges=Math.min(cap,Math.max(0,player.dashCharges??1));
  const pips='◆'.repeat(charges)+'◇'.repeat(cap-charges);
  const cooldown=dashCooldown>0?Math.max(.1,dashCooldown).toFixed(1)+'s':'';
  const dashReady=setAbilityMeter(hud.dashHud,'dash',charges>0,charges>=cap?1:1-dashCooldown/dashCooldownDuration());
  const dashEnabled=trainingAction('dash');
  setChargeStatus(hud.dashCharges,hud.dashStatus,cap>1&&dashEnabled?pips:'',
    !dashEnabled?'—':dashReady&&charges>=cap?'READY':cooldown||'WAIT');
  setHudTitle(hud.dashHud,`Space · Dash through shots to clear them and gain 4 energy once per dash · ${charges}/${cap} charges · ${cooldown?cooldown+' to next charge':'Ready'}`);

  const recast=recastField(false);
  hud.skillHud.classList.toggle('can-recast',!!recast);
  if(core?.id==='nature'){
    const count=player.natureDroneCharges||0,max=Math.min(2,player.natureDroneCap||2);
    const timer=Math.max(0,player.natureDroneChargeTimer||0);
    const time=Math.max(.1,timer*(player.voidWeaponPassive&&player.voidWeaponRefinementLevel>=2?.96:1)/(player.natureSeedling?1.2:1)).toFixed(1)+'s';
    const pips='◆'.repeat(count)+'◇'.repeat(Math.max(0,max-count));
    setAbilityMeter(hud.skillHud,'skill',count>0,count>=max?1:1-timer/12);
    setChargeStatus(hud.skillCharges,hud.skillStatus,pips,count<max?time:'READY');
    setHudTitle(hud.skillHud,`${coreDetails.nature.skillName} · E · ${count}/${max} charges · ${count<max?time+' until next charge':'Fully charged'} · ${natureDrones.filter(d=>d.hp>0).length}/${player.natureDroneCap||2} drones`);
  }else{
    const cd=Math.max(0,player.skillCooldown||0);
    const duration=core?.id==='vengeance'?16*cooldownFactor()*(player.voidWeaponPassive&&player.voidWeaponRefinementLevel>=2?.96:1):coreSkillCooldown();
    const ready=setAbilityMeter(hud.skillHud,'skill',cd<=0,1-cd/duration);
    const status=!trainingAction('skill')?'—':ready?'READY':Math.max(.1,cd).toFixed(1)+'s';
    setChargeStatus(hud.skillCharges,hud.skillStatus,'',recast||status);
    setHudTitle(hud.skillHud,recast?'E · LAUNCH EARLY':`${coreDetails[core?.id]?.skillName||'Core skill'} · E · ${cd>0?status+' cooldown':'Ready'} · Rank ${player.skillLevel||0}`);
  }
}

const radarContext=hud.minimap.getContext('2d');
let radarTime=-Infinity;
let hudState,hudDrill,hudAction;
function renderHud(){
  const playing = state==='playing' && !!player;
  renderFieldMarket(playing);
  if(state!==hudState||drill!==hudDrill){
    hudDrill=drill;
    focusDrillControls();
    hudState = state;
    if(!playing)movement.clear();
    c.tabIndex = playing || state==='portal' || state==='station' ? 0 : -1;
    syncFlightHud();
    hud.radar.hidden=!playing;
    hud.bossStatus.hidden=true;
    hud.bossAlert.hidden=true;
    radarTime=-Infinity;
    hud.roomHud.hidden = !playing && (state!=='portal'||!!player?.routeFork);
    hud.particlePanel.style.display = playing?'var(--vitals-layout,block)':'none';
    hud.combatStatsToggle.style.display = playing?'flex':'none';
    for(const button of [hud.ultimateHud,hud.skillHud,hud.dashHud]){
      button.style.display = playing?'grid':'none';
    }
    hud.pauseBtn.style.display = ['playing','portal','station','collapse'].includes(state)?'inline-flex':'none';
    if(!playing){
      setCombatStatsOpen(false);
      hud.statusHud.style.display = 'none';
    }
    hudDirty = true;
  }
  if(drill&&(playing||state==='portal')){
    if(hudAction!==drill.action)focusDrillControls();
    renderDrillHud();
  }
  if(!playing)return;
  if(combatVisuals.time<radarTime||combatVisuals.time-radarTime>=.05){
    radarTime=combatVisuals.time;
    drawMinimap(radarContext,W,H,camera,player,movement,enemies,blackHole,environmentHazards,
    defenseShip,cargoRoute,objectiveNodes,keyNodes,roomType==='lockdown'?keyMaze:null);
  }
  // Ward and companion timers may expire without any other HUD event.
  const shieldHp=currentShieldHp();
  if(hudDirty||shieldHp!==lastShieldHp){
    hudDirty = false;
    renderVitals(shieldHp);
  }
  renderBossStatus();
  if(survival)renderSurvivalHud();
  else if(!drill)renderRoomHud();
  renderAbilities();
  renderStatusHud();
  flushCombatStats();
}
