// The arena HUD lives outside the reusable modal. Its nodes survive every room.
const hud = Object.fromEntries([
 'particlePanel', 'pauseBtn', 'radar', 'minimap', 'roomHud', 'roomTitle', 'roomDetails', 'roomObjective', 'taskMeter', 'bossStatus', 'bossOne', 'bossTwo', 'bossAlert',
 'hptext', 'hpbar', 'shieldbar', 'shieldValue', 'shieldTrack', 'shardCountHud', 'levelText', 'xpbar',
 'ultimateHud', 'ultimatePct', 'skillHud', 'skillStatus', 'dashHud', 'dashStatus', 'statusHud',
 'combatStatsToggle', 'combatStatsPanel', 'companionMetrics'
].map(id => [id, $(id)]));
hud.particlePanel.querySelector('.shard-glyph').innerHTML=icon('shards','⬡');
hud.particlePanel.querySelector('.shield-glyph').innerHTML=icon('shield','◇');
let skillIconCore;
const metricRows = Object.keys(roomCombatStats).map(key => ({
 key, value:$(key+'Value'), bar:$(key+'Bar')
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

function setCombatStatsOpen(open){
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

function setupCombatHudHandlers(){
 hud.dashHud.querySelector('b').innerHTML=icon('speed','')+'<span>'+(touchPrompts.matches?'DASH':'SPACE')+'</span>';
 hud.combatStatsToggle.addEventListener('click', toggleCombatStats);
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
  case 'survival': return `Survive  ${Math.max(0,Math.ceil(roomObjective.duration-roomTime))}s`;
  case 'defense': return `Ship ${Math.ceil(defenseShip?.hp||0)} HP  ·  Hold ${Math.max(0,Math.ceil(roomObjective.duration-roomTime))}s`;
  case 'escort': return `Escort  ${escortRoute?.index||0}/${escortRoute?.points?.length||0}  ·  ${Math.ceil(defenseShip?.hp||0)} HP`;
  case 'multiObjective': return `Capture beacons  ${objectiveNodes.filter(n=>n.captured).length}/3`;
  case 'lockdown': return `Collect keys  ${keyNodes.filter(k=>k.collected).length}/3`;
  case 'challenge': return `Defeat enemies  ${roomObjective.kills||0}/${roomObjective.target||0}  ·  +${challengeModifier?.bonusShards||0} shards`;
  case 'cargo': return cargoRoute ? `${cargoRoute.picked?'Deliver to '+cargoRoute.toLabel:'Pick up at '+cargoRoute.fromLabel}  ·  ${cargoRoute.delivered}/${cargoRoute.total}` : 'CARGO TRANSFER';
  case 'miniboss': return blackHole?.hp>0?(enemies.some(e=>e.isMiniBoss&&e.hp>0)?'Destroy both targets':'Destroy the singularity'):'Defeat the miniboss';
  case 'finalboss': return 'Defeat the final boss';
  default: return 'Destroy the singularity';
 }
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
 setHudText(hud.roomDetails,roomTypeName()+'  ·  '+count+' HOSTILE'+(count===1?'':'S'));
 setHudText(hud.roomObjective,roomObjectiveText());
 hud.roomObjective.classList.toggle('critical',roomType==='defense'&&defenseShip?.hp<70);
 switch(roomType){
  case 'horde':case 'ambush':case 'challenge':
   return renderTaskMeter(roomObjective.kills||0,roomObjective.target);
  case 'multiObjective':return renderTaskMeter(objectiveNodes.filter(n=>n.captured).length,objectiveNodes.length);
  case 'lockdown':return renderTaskMeter(keyNodes.filter(k=>k.collected).length,keyNodes.length);
  case 'cargo': return renderTaskMeter(cargoRoute?.delivered,cargoRoute?.total);
  case 'escort':return renderTaskMeter(escortRoute?.index,escortRoute?.points?.length);
  case 'defense':case 'survival':return renderTaskMeter(roomTime,roomObjective.duration);
  default:return renderTaskMeter(0,0);
 }
}

function renderDrillHud(){
 const touch=touchPrompts.matches;
 const complete=drill.done;
 const key=touch?'':drill.key+'  ·  ';
 const step=drill.index+1;
 const progress=drill.goal>1?'  '+drill.count+'/'+drill.goal:'';
 setHudText(hud.roomTitle,'TRAINING  '+step+' / '+drills.length);
 setHudText(hud.roomDetails,drill.title+progress);
 const hint=drill.id==='attack'&&saveData.attackMode==='lmb'
  ?'LMB  ·  Click or hold to fire at the drones.'
  :key+(touch?drill.touch:drill.hint);
 setHudText(hud.roomObjective,complete?'COMPLETE':hint);
 hud.roomHud.classList.toggle('task-done',complete);
 renderTaskMeter(drill.index+drill.count/drill.goal,drills.length);
}

const touchPrompts=matchMedia('(pointer:coarse)');
function focusDrillControls(){
 hud.roomHud.classList.toggle('training',!!drill);
 hud.roomHud.classList.remove('task-done');
 hud.roomObjective.classList.remove('critical');
 hud.taskMeter.style.setProperty('--steps',drills.length);
 if(drill)hud.roomHud.setAttribute('role','status');
 else hud.roomHud.removeAttribute('role');
 for(const [button,action] of [[hud.dashHud,'dash'],[hud.skillHud,'skill'],[hud.ultimateHud,'ultimate']]){
  button.disabled=!!drill&&drill.id!==action;
  button.classList.toggle('task-control',!!drill&&drill.id===action);
 }
}


let hudDirty = true;
function updateUI(){
 hudDirty = true;
}

function currentShieldHp(){
 return Math.max(0,player.skillShieldHp||0)+Math.max(0,player.companionShieldHp||0)+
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
 const color = core?.color || '#b28cff';
 if(hud.ultimatePct.textContent !== energy+'%' || hud.ultimateHud.dataset.color !== color){
  setHudText(hud.ultimatePct,energy+'%');
  hud.ultimateHud.dataset.color = color;
  hud.ultimateHud.style.setProperty('--energy',Math.min(100,energy)+'%');
  hud.ultimateHud.style.setProperty('--core-color',color);
  if(energy>=100&&state==='playing'&&!hud.ultimateHud.classList.contains('ready'))sfx('ready');
  hud.ultimateHud.classList.toggle('ready',energy>=100);
 }
 setHudTitle(hud.ultimateHud,`${ultimateNames[core?.id]||'Ultimate'} · ${energy}/100 energy · Q to cast · consumes all energy${core?.id==='remielle'?' · Void Burst '+(player.voidflares||0)+'/'+(player.maxVoidflares||3):''}`);
}

const skillNames = {
 ember:'Ring of Fire', frost:'Crystal Ascendancy', remielle:'Daybreak Waltz',
 elemental:'Elemental Convergence', flash:'Static Shock', nature:'Symbiotic Deployment',
 vengeance:'Crimson Surge', nova:'Event Horizon'
};
const ultimateNames = {
 ember:'Solar Flare', frost:'Snowstorm', remielle:'Radiant Finale',
 elemental:'Prismatic Cataclysm', flash:'Thunderfield', nature:'Verdant Overdrive',
 vengeance:'Sanguine Rampage', nova:'Black Sun'
};

// Failed casts highlight the existing energy or cooldown readout.
const unavailableTimers=new WeakMap();
function indicateUnavailable(button){
 clearTimeout(unavailableTimers.get(button));
 button.classList.add('unavailable');
 unavailableTimers.set(button,setTimeout(()=>button.classList.remove('unavailable'),520));
}

function renderAbilities(){
 if(core&&skillIconCore!==core.id){
  skillIconCore=core.id;
  hud.skillHud.querySelector('b').innerHTML=abilityIcon(core.id,2,'')+'E';
  hud.ultimateHud.querySelector('b').innerHTML=abilityIcon(core.id,3,'')+'Q';
 }
 const cap = dashChargeCapacity(), charges = Math.min(cap,Math.max(0,player.dashCharges??1));
 const pips = '◆'.repeat(charges)+'◇'.repeat(cap-charges);
 const cooldown = dashCooldown > 0 ? dashCooldown.toFixed(1)+'s' : '';
 setHudText(hud.dashStatus,hud.dashHud.disabled?'—':(cap>1?pips+' ':'')+(charges>=cap?'READY':cooldown||'WAIT'));
 hud.dashHud.classList.toggle('ready',charges>0);
 setHudTitle(hud.dashHud,`Dash along your last movement direction · SPACE · ${charges}/${cap} charges · ${cooldown?cooldown+' to next charge':'Ready'}`);

 const skillCd = player.skillCooldown||0;
 if(core?.id==='nature'){
  const count = player.natureDroneCharges||0, max = Math.min(2,player.natureDroneCap||2);
  const time = Math.max(0,player.natureDroneChargeTimer||0).toFixed(1)+'s';
  const pips = '◆'.repeat(count)+'◇'.repeat(Math.max(0,max-count));
  setHudText(hud.skillStatus,pips+' '+(count<max?time:'READY'));
  hud.skillHud.classList.toggle('ready',count>0 && skillCd<=0);
  setHudTitle(hud.skillHud,`Symbiotic Deployment · E · ${count}/${max} charges · ${count<max?time+' until next charge':'Fully charged'} · ${natureDrones.filter(d=>d.hp>0).length}/${player.natureDroneCap||2} drones`);
 }else{
  setHudText(hud.skillStatus,hud.skillHud.disabled?'—':skillCd>0?skillCd.toFixed(1)+'s':player.skillActive>0?'ACTIVE':'READY');
  hud.skillHud.classList.toggle('ready',skillCd<=0);
  setHudTitle(hud.skillHud,`${skillNames[core?.id]||'Core skill'} · E · ${skillCd>0?skillCd.toFixed(1)+'s cooldown':'Ready'} · Rank ${player.skillLevel||0}`);
 }
}

const radarContext=hud.minimap.getContext('2d');
let radarTime=-Infinity;
let hudState,hudDrill;
function renderHud(){
 const playing = state==='playing' && !!player;
 renderFieldMarket(playing);
 if(state!==hudState||drill!==hudDrill){
  hudDrill=drill;focusDrillControls();
  hudState = state;
  if(!playing)movement.clear();
  c.tabIndex = playing || state==='portal' ? 0 : -1;
  hud.radar.hidden=!playing;
  hud.bossStatus.hidden=true;
  radarTime=-Infinity;
  hud.roomHud.hidden = !playing && state!=='portal';
  hud.particlePanel.style.display = playing?'block':'none';
  hud.combatStatsToggle.style.display = playing?'flex':'none';
  for(const button of [hud.ultimateHud,hud.skillHud,hud.dashHud]){
   button.style.display = playing?'grid':'none';
  }
  hud.pauseBtn.style.display = ['playing','portal','collapse'].includes(state)?'inline-flex':'none';
  if(!playing){
   setCombatStatsOpen(false);
   hud.statusHud.style.display = 'none';
  }
  hudDirty = true;
 }
 if(drill&&(playing||state==='portal'))renderDrillHud();
 else if(state==='portal' && portals.length){
  renderTaskMeter(0,0);
  const gate=selectedPortal||portals[0];
  setHudText(hud.roomTitle,gate.label);
  setHudText(hud.roomDetails,gate.desc);
  hud.roomObjective.classList.remove('critical');
  setHudText(hud.roomObjective,touchPrompts.matches?'Tap a gate to enter':'WASD  SELECT   ·   E  ENTER');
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
 if(survival)renderSurvivalHud();
 else if(!drill)renderRoomHud();
 renderAbilities();
 renderStatusHud();
 flushCombatStats();
}
