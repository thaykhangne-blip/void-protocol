import {statusIcon} from './statusIcons.js?v=8';

// The HUD, pause panel and inactive guide all use this vocabulary.
// Values and timers come from the combat objects, never from the guide.
const catalog={
 resistance:['Guard','Reduces incoming hit damage by 80% during phase two. Break Guard to disable resistance and bypass shields for 4.5s.','Until broken'],
 bossShield:['Aegis','Absorbs hits before they reach the hull. Depleting the shield ends Aegis early.','Until depleted'],
 rage:['Rage','At 50% HP or below, attack cooldowns tick 30% faster and the boss fires denser volleys.','HP ≤ 50%'],
 jetCharge:['Charging jets','The Hollow Sun has locked onto two opposite lanes. Leave the yellow lanes before the countdown ends.'],
 twinJets:['Twin jets','Two beams sweep in opposite lanes. Stay outside the sweep until both beams fade.'],
 rush:['Survival Rush','The boss moves faster until the Rush event ends. Slows and immobilizing effects take priority.'],
 burn:['Burn','Deals damage over time. A stronger burn can raise the damage of an existing one.'],
 ring:['Ring of Fire','Pulses around Ember every 0.48s, damaging and igniting enemies in reach.'],
 heat:['Heat','At 5 stacks, Heat erupts and damages nearby enemies. Solar Flare can trigger it early.'],
 cinder:['Burning target','Ember gains extra critical damage against targets that are on fire.'],
 chill:['Chill','At 5 stacks the target freezes and the stacks reset. Prism upgrades can lower the threshold.'],
 frozen:['Frozen','Immobilizes ordinary enemies. Frozen targets also increase Frost’s critical damage.'],
 frostE:['Crystal Ascendancy','Gain 65% attack speed. Empowered arrows and their splinters always crit.'],
 storm:['Snowstorm','Pulses once per second. The final blast hits frozen or marked targets harder.'],
 ward:['Emergency Ward','Absorbs damage after Frost drops to half HP or lower.'],
 fracture:['Fracture','Hits on chilled or frozen targets build stacks toward a shattering strike.'],
 charge:['Arc Conductor','Move to charge your next basic attack. At 100%, it deals 40% more DMG and chains to 2 more enemies.'],
 thunder:['Thunderfield','Each strike jumps up to twice between nearby targets for 48% damage per jump.'],
 broken:['Guard broken','The Singularity loses its 80% damage resistance. Hits bypass its shield until guard recovers.'],
 vulnerable:['Vulnerable','Aether and Prism deal 20% more damage to this target.'],
 aetherMark:['Aether mark','Counts as a separate element for bonuses against marked targets.'],
 reignite:['Supernova','After an eruption, the target explodes twice more over one second.'],
 stun:['Stunned','Interrupts movement and attacks. Static Shock also makes the target take more damage.'],
 surge:['Thunderfield weakness','Chain lightning makes this target take 25% more ultimate damage for 6s.'],
 link:['Linked','Damage to a linked target spreads to other members of the link.'],
 drones:['Drone formation','Each living drone grants 4% more damage, up to 16%. Two enable Verdant Ray every third attack.'],
 resonance:['Verdant Resonance','Deploy at capacity to increase drone damage and healing by 25%.'],
 overdrive:['Verdant Overdrive','Gain 30% ATK and 25% attack speed. Drone healing increases by 75%.'],
 root:['Rooted','Prevents movement. A rooted enemy can still shoot.'],
 converge:['Elemental Convergence','Cubes hit harder and apply empowered Fire, Ice, Lightning or Nature effects.'],
 summons:['Mini-cores','Summoned allies orbit Prism and attack independently until their timers expire.'],
 fireMark:['Fire mark','Adds 8% critical damage against this target. Combines with Ice or Nature for reactions.'],
 iceMark:['Ice mark','Adds 8% critical damage against this target. Combines with Fire or Lightning for reactions.'],
 voltMark:['Lightning mark','Adds 8% critical damage against this target. Combines with Ice or Nature for reactions.'],
 leafMark:['Nature mark','Adds 8% critical damage against this target. Combines with Fire or Lightning for reactions.'],
 exposed:['Exposed','Superconduct increases all damage taken by 20%.'],
 defiance:['Defiance','Missing HP reduces incoming damage. Damage reduction caps at 75%.'],
 debt:['Blood Debt','Sacrificing HP and inflicting Bleed build Debt. Rampage spends it for area damage.'],
 blood:['Crimson Surge','Sacrifice HP to increase blade damage as HP falls. Every second hit fires three homing blades.'],
 rampage:['Sanguine Rampage','Restores Blood Shield every second. Combined blood shields cap at 150% of Max HP.'],
 bloodShield:['Blood Shield','Absorbs incoming damage before HP. Any remaining shield expires with the timer.'],
 conversion:['Blood Conversion','Healing becomes a separate shield that absorbs damage before Blood Shield.'],
 bleed:['Bleed','Each stack deals 26% ATK per second for 3s. Stacks up to 3 times.'],
 flight:['Daybreak Waltz','Attack, movement and projectile speed rise by 25%. Prism Flight applies Lumine.'],
 dawn:['Dawn Shield','Absorbs incoming damage during Daybreak Waltz. Breaks when depleted.'],
 flares:['Void Burst','Lumox stores charges. Each charge strengthens Lumox and fuels Radiant Finale.'],
 crystals:['Light Crystals','Crystals seek a target after charging. Active crystals also strengthen Radiant Finale.'],
 lumine:['Lumine','At 4 stacks, Lumox deals burst damage and stores a Void Burst.'],
 finale:['Radiant Finale','Void Bursts deal damage over time. The target takes 50% more Lumox damage.'],
 wave:['Crystal wave','Light Crystal waves leave lingering damage on affected enemies.'],
 brand:['Viper’s Brand','Each basic swing applies −3 DEF for 6s, stacking up to 3 times. Hits refresh all stacks. DEF can fall below zero. Retribution prioritizes the most stacks.'],
 flock:['Grudge','Lose 5% of Max HP to enemies to gain a viper. A full brood triggers Retribution on the next swing. Each Brand stack adds 10% ATK to a strike and 20% ATK to the finishing slash. Both hit a wider area.'],
 veil:['Serpent’s Veil','Take 40% less damage. Time the opening block to trigger Perfect Counter.'],
 counter:['Perfect Counter','Block the first enemy hit in this window to heal, retaliate and empower Siphon.'],
 siphon:['Empowered Siphon','The next third swing that connects in time heals for twice the normal amount.'],
 nevermore:['Nevermore','Release 5 vipers (7 as Brood Matriarch) that deal splash damage, then one more every second. Each branded enemy can trigger one Retribution slash per cast. Gain 35% attack speed and 40% reach. New vipers strike immediately for 100% ATK.'],
 drain:['Lifesteal','Damage to hostile HP and shields heals Corvus. All targets share the per-second limit.'],
 shadow:['Shadow field','Slows enemies within the field by 30%. Stronger slows take precedence.'],
 mass:['Mass','Devourer increases Black Sun’s collapse damage by 6% per stack, up to 6.'],
 horizon:['Event Horizon','Holds enemies in stasis, then travels and pulls them in. Cast again to launch early.'],
 sun:['Black Sun','Gain invulnerability as the field pulls enemies in. Basic attacks and energy gain pause.'],
 aegis:['Eventide Aegis','An enhanced singularity from Eventide Array reduces incoming damage.'],
 rend:['Aether Rend','Each stack cuts ATK by 5% and increases damage taken by 5%, up to 10 stacks.'],
 contact:['Contact protection','Collisions cannot hurt you again during this window. Enemy shots can still hit.'],
 icicle:['Icicle mark','Snowstorm’s final blast hits this target 50% harder, even if the freeze wears off.'],
 reprisal:['Blood Dividend','Crimson Surge preserves the damage bonus from before the HP sacrifice whenever it is higher.'],
 spindle:['Omega Spindle','Launch six consecutive attacks to trigger an extra attack. The count resets after two seconds without attacking.'],
 eclipse:['Eclipse Regulator','Deal 15% more damage while ultimate energy is full.'],
 guard:['Invulnerable','Incoming hits cannot damage the core.'],
 speed:['Overclock','Increases attack speed by 70%.'],
 momentum:['Phase Momentum','Dashing briefly increases damage by 10% per perk rank.'],
 slow:['Slowed','Reduces movement speed. Roots and freezes take priority.'],
 shield:['Companion Shield','Absorbs incoming damage before it reaches the hull.'],
 recharge:['Siphon cooldown','Third-swing healing recharges separately from passive lifesteal.'],
 rime:['Rime Plating','Reduces the next incoming hit after a freeze.'],
 pollen:['Pollen Armor','Reduces the next incoming hit after a support heal.'],
 shell:['Chromatic Shell','Blocks the next hit during Elemental Convergence.'],
 keystone:['Keystone','Overhealing forms a barrier worth up to 20% of Max HP.'],
 bulwark:['Bulwark','Bastion’s barrier absorbs incoming damage.'],
 gentle:['Gentle Light','Solace increases incoming healing by 25%.'],
 resonant:['Perfect Resonance','Your core deals 15% more damage after Harmonic Burst.'],
 iceCrit:['Frozen targets','Gain 12% critical damage per frozen enemy, up to six enemies. Stillpoint doubles this bonus.'],
 heal:['Sanctuary','Solace restores HP over time after your HP falls below the trigger threshold.'],
 echo:['Sonic mark','Echo’s pulse increases damage from your core against this target by 10%.'],
 delusion:['Delusion','This enemy deals 150% damage to its allies. You and your summons can’t damage it, and it can’t hurt you until Delusion ends.'],
 paranoia:['Paranoia','Each stack lowers ATK by 5% for 5s. At 3 stacks, an enemy can be Deluded once every 10s. Bosses and Singularities resist conversion.'],
 falseSignal:['False Orders','Siren exposes a weak point. This boss or Singularity resists Delusion and takes 12% more damage for 4s.'],
 death:['Death Mark','Ruin increases damage against this target by 25% and improves execution odds.'],
 last:['Last Stand','At or below 35% HP, your core deals 15% more damage per perk rank.'],
 axiom:['Axiom Engine','Your core deals 18% more damage after casting a skill.']
};

const guide={
 ember:'ring cinder burn heat',frost:'frostE ward storm iceCrit chill frozen icicle fracture',flash:'charge thunder stun surge',
 nature:'drones resonance overdrive root',elemental:'converge summons fireMark iceMark voltMark leafMark exposed',
 vengeance:'defiance blood bloodShield rampage debt bleed',remielle:'flares flight dawn crystals lumine finale wave',
 corvus:'brand flock veil counter siphon nevermore drain shadow',nova:'horizon sun mass rend'
};
const labels={boss:'Boss buff',buff:'Buff',debuff:'Debuff',meter:'Resource',enemy:'Enemy debuff'};
const pct=n=>Number(n.toFixed(3))+'%';
const hp=n=>Math.ceil(n)+' HP';
const seconds=n=>Math.max(.1,Math.ceil(n*10-1e-7)/10);
const range=(low,high)=>low===high?String(high):low+'–'+high;
const deadlines=['flashUltVulnerabilityUntil','echoMarkUntil','companionDeathMarkUntil'];

// Most effects count down with dt. These three use real-time deadlines.
// Only deadlines still active at pause may be extended when play resumes.
export function resumeStatusClocks(enemies,blackHole,pausedAt,now){
 const elapsed=now-pausedAt;
 if(!(elapsed>0))return;
 function shift(t){
  if(!t)return;
  for(const key of deadlines)if(t[key]>pausedAt)t[key]+=elapsed;
 }
 for(const t of enemies)if(t!==blackHole)shift(t);
 shift(blackHole);
}

function entry(id,kind,time,value='',name,description){
 const [title,body]=catalog[id];
 return {id,kind,name:name||title,description:description||body,value,
  timer:time>0?seconds(time)+'s':'',targets:0};
}

// Guard and Rage are conditional, so their chips show strength without a
// countdown. Shield cooldowns describe a future cast, never the current one.
function scanBossBuffs(mark,boss,survival){
 const guarded=boss.isFinalBoss&&!boss.hollowSun&&boss.bossPhase===2;
 const broken=guarded&&boss.breakStun>0;
 if(guarded&&!broken)mark('resistance',0,'80%');
 if(!broken&&boss.shieldHp>0){
  const time=Math.max(0,boss.singularityShieldActive||0,boss.hardShieldActive||0);
  mark('bossShield',time,hp(boss.shieldHp));
 }
 if((survival||boss.titan)&&boss.isMiniBoss&&boss.hp<=boss.maxHp*.5)mark('rage',0,'+30%');
 const event=survival?.event;
 if(event?.kind==='rush'&&event.left>0)mark('rush',event.left,'+'+pct(100*((event.haste??1.2)-1)));
 const jet=boss.jet;
 if(jet){
  const charge=jet.warning-jet.age;
  if(charge>0)mark('jetCharge',charge);
  else if(charge+jet.duration>0)mark('twinJets',charge+jet.duration);
 }
}

export function bossBuffEntries(boss,survival,source){
 const rows=[];
 scanBossBuffs((id,time,value)=>{
  rows.push({...entry(id,'boss',time,value),source});
 },boss,survival);
 return rows;
}

// The encounter HUD reads one target at a time. Orbital Build aggregates
// the same effects across the fleet. Only the combat loop advances timers.
function scanDebuffs(mark,t,blackHole,fields,now,stormTime){
 if(!t||t.inactive||t.dead||!(t.hp>0))return;
 if(t.ravenBrandTime>0&&t.ravenBrandStacks>0)mark('brand',t.ravenBrandTime,t.ravenBrandStacks);
 if(t.delusion>0)mark('delusion',t.delusion);
 if(t.falseSignal>0)mark('falseSignal',t.falseSignal);
 if(t.paranoia>0)mark('paranoia',t.paranoia,t.paranoiaStacks);
 if(t.burn>0)mark('burn',t.burn,t.burnStacks||1);
 if(t.reignite>0)mark('reignite',t.reignite);
 if(t.heat>0)mark('heat',0,t.heat);
 if(t.frostStacks>0)mark('chill',0,t.frostStacks);
 if(t.frostQMarked)mark('icicle',stormTime);
 if(t.frozen>0)mark('frozen',t.frozen);
 if(t.fracture>0)mark('fracture',0,t.fracture);
 if(t===blackHole&&t.isFinalBoss&&!t.hollowSun&&t.bossPhase===2&&t.breakStun>0)mark('broken',t.breakStun);
 else if(t.stunned>0)mark('stun',t.stunned);
 if(t.flashLinkedUntil>0)mark('link',t.flashLinkedUntil);
 if(t.flashUltVulnerabilityUntil>now)mark('surge',(t.flashUltVulnerabilityUntil-now)/1000);
 // Wells tick vineBound and slow. Only mobile targets tick the other two timers.
 const bound=t===blackHole?t.vineBound:Math.max(t.vineBound||0,t.rooted||0);
 if(bound>0)mark('root',bound);
 if(t.bleedDuration>0)mark('bleed',t.bleedDuration,t.bleedStacks||1);
 if(t.lumineTimer>0&&t.lumineStacks>0)mark('lumine',t.lumineTimer,t.lumineStacks);
 if(t.voidflareDotTimer>0)mark('finale',t.voidflareDotTimer);
 if(t.lightCrystalWaveDotTimer>0)mark('wave',t.lightCrystalWaveDotTimer);
 if(t.aetherRendStacks>0)mark('rend',0,t.aetherRendStacks);
 if(t.novaVuln>0)mark('vulnerable',t.novaVuln);
 if(t.exposed>0)mark('exposed',t.exposed);
 if(t.elementalEffects){
  const m=t.elementalEffects;
  mark('fireMark',m.FIRE);mark('iceMark',m.FROST);mark('voltMark',m.LIGHTNING);mark('leafMark',m.NATURE);mark('aetherMark',m.AETHER);
 }
 if(t.companionDeathMarkUntil>now)mark('death',(t.companionDeathMarkUntil-now)/1000);
 if(t.echoMarkUntil>now)mark('echo',(t.echoMarkUntil-now)/1000);
 if(!(t.frozen>0)){
  const slow=t===blackHole?t.slow:Math.max(t.slow||0,t.aetherFieldSlowTimer||0);
  if(slow>0)mark('slow',slow);
  if(fields?.length&&t!==blackHole){
   let remaining=0;
   for(const f of fields)if(f.type==='shadowField'&&f.life>0&&Math.hypot(t.x-f.x,t.y-f.y)<=f.radius+(t.r||0))remaining=Math.max(remaining,f.life);
   if(remaining)mark('shadow',remaining);
  }
 }
}

// Merge by effect, not by ship. Preserve the range instead of mixing the
// longest timer and largest stack count into one imaginary enemy.
function enemyEffects(enemies,blackHole,fields,now,stormTime){
 const groups=new Map();
 function mark(id,time,stacks=0){
  if(!(time>0||stacks>0))return;
  let g=groups.get(id);
  if(!g){
   g={...entry(id,'enemy'),min:Infinity,max:0,low:Infinity,high:0};
   groups.set(id,g);
  }
  g.targets++;
  if(time>0){g.min=Math.min(g.min,time);g.max=Math.max(g.max,time);}
  if(stacks>0){g.low=Math.min(g.low,stacks);g.high=Math.max(g.high,stacks);}
 }
 const scan=t=>scanDebuffs(mark,t,blackHole,fields,now,stormTime);
 for(const t of enemies)if(t!==blackHole)scan(t);
 scan(blackHole);
 for(const g of groups.values()){
  if(g.max)g.timer=range(seconds(g.min),seconds(g.max))+'s';
  if(g.high)g.value='×'+range(g.low,g.high);
 }
 return groups;
}

export function coreStatuses({core,player:p,enemies=[],blackHole,skillFx=[],natureDrones=[],elementalSummons=[],
 featherTraps=[],energy=0,companion,companionState={},now=performance.now(),level=1,healing=1,drainRate=.01}){
 if(!core||!p)return [];
 const id=core.id;
 const fields=id==='corvus'?skillFx.filter(f=>f.type==='shadowField'&&f.life>0):null;
 const targets=enemyEffects(enemies,blackHole,fields,now,p.frostStormTimer);
 const rows=[];
 const timed=(key,time,value,name,description)=>{
  if(time>0)rows.push(entry(key,'buff',time,value,name,description));
 };
 const active=(key,value,name,description)=>rows.push(entry(key,'buff',0,value,name,description));
 const meter=(key,value,name,description)=>rows.push(entry(key,'meter',0,value,name,description));
 const curse=(key,time,name,description)=>{
  if(time>0)rows.push(entry(key,'debuff',time,'',name,description));
 };
 curse('burn',p.burn,'Ignited','A boss curse has marked your core with fire.');
 curse('frozen',p.frozen,'Frostbound','The first phase of a boss frost curse. A lingering chill follows.');
 if(!(p.frozen>0))curse('slow',p.slow,'Lingering chill','The last phase of a boss frost curse.');
 curse('root',p.bound,'Root bind','A boss has marked your core with binding vines.');
 switch(id){
  case 'ember':
   timed('ring',p.skillActive);
   if(targets.has('burn'))active('cinder','+'+(25+Math.max(1,level))+'%');
   break;
  case 'frost':
   timed('frostE',p.frostEmpowerTimer);
   timed('storm',p.frostStormTimer);
   if(targets.has('frozen'))active('iceCrit','+'+Math.min(6,targets.get('frozen').targets)*(p.voidWeaponPassive==='stillpoint'?24:12)+'%');
   if(p.frostEmergencyShield>0)timed('ward',p.frostEmergencyTimer,hp(p.frostEmergencyShield));
   if(p.relicState?.rime&&p.rimePlating)active('rime',15*p.rimePlating+'%');
   break;
  case 'flash':
   timed('thunder',p.flashFieldTimer);
   if(p.ascension>=5)meter('charge',Math.floor(p.charge||0)+'%');
   break;
  case 'nature':{
   timed('overdrive',p.natureUltBuffTimer);
   const living=natureDrones.filter(d=>d.hp>0);
   if(living.length){
    meter('drones',living.length+'/'+(p.natureDroneCap||2));
    timed('resonance',Math.max(...living.map(d=>d.empowerTimer||0)));
   }
   if(p.relicState?.pollen&&p.pollenArmor)active('pollen',12*p.pollenArmor+'%');
   break;
  }
  case 'elemental':{
   timed('converge',p.elementalEmpowerTimer);
   const allies=elementalSummons.filter(d=>d.lifeTimer>0);
   if(allies.length)timed('summons',Math.max(...allies.map(d=>d.lifeTimer)),'×'+allies.length);
   if(p.chromaticShell&&p.relicState?.shell&&p.elementalEmpowerTimer>0)active('shell','Ready');
   break;
  }
  case 'vengeance':{
   const missing=1-p.hp/p.maxHp;
   if(p.vengeanceShieldHp>0)timed('bloodShield',p.vengeanceShieldDuration,hp(p.vengeanceShieldHp));
   timed('blood',p.bloodlettingTimer,'+'+pct(20+40*missing));
   timed('rampage',p.vengeanceUltTimer,p.vengeanceSanguineReservoir?'4.8%/s':'4%/s');
   if(p.voidWeaponPassive==='blood-dividend'&&p.reprisalFloor>0)timed('reprisal',p.reprisalTime,'+'+pct(100*p.reprisalFloor));
   if(p.vengeanceHealingShield>0)active('conversion',hp(p.vengeanceHealingShield));
   if(missing>0)active('defiance',pct(Math.min(75,missing*(75+5*Math.min(3,p.vengeanceLastRites||0)))));
   if(p.ascension>=5)meter('debt',(p.debt||0)+'/100');
   break;
  }
  case 'remielle':{
   timed('flight',p.skillActive);
   if(p.skillShieldHp>0)timed('dawn',p.skillShield,hp(p.skillShieldHp));
   meter('flares',(p.voidflares||0)+'/'+(p.maxVoidflares||3));
   const live=featherTraps.filter(f=>!f.hit&&f.life>0).length;
   if(live)meter('crystals','×'+live);
   break;
  }
  case 'corvus':{
   timed('counter',p.veilWindow);
   timed('veil',p.skillActive);
   timed('siphon',p.siphonTime,'×2');
   timed('nevermore',p.sovereign);
   const cap=p.path==='Raven Matriarch'?7:5;
   if(!(p.sovereign>0))meter('flock',(p.crows||0)+'/'+cap,p.crows===cap?'Retribution ready':'Grudge');
   if(p.reapCooldown>0)rows.push(entry('recharge','meter',p.reapCooldown,''));
   active('drain',pct(100*drainRate*healing),'Lifesteal','Recover '+pct(100*drainRate*healing)+' of damage dealt, capped at '+pct(100*drainRate*healing)+' Max HP per second. Outside healing is blocked.');
   break;
  }
  case 'nova':{
   for(const f of skillFx){
    if(!(f.life>0))continue;
    if(f.type==='aetherBlackSun')timed('sun',f.life);
    if(f.type==='aetherStasis'&&f.phase!=='collapse')timed('horizon',f.life,f.phase==='moving'?'Moving':'Stasis');
   }
   if(p.voidWeaponPassive==='eventide-array'&&skillFx.some(f=>f.life>0&&f.weaponEnhanced&&(f.type==='aetherWell'||f.type==='aetherCollapse')))
    active('aegis',(10+5*Math.min(5,p.voidWeaponRank||1))+'%');
   if(p.path==='Devourer')meter('mass',(p.mass||0)+'/6');
   break;
  }
 }
 timed('guard',p.inv);
 timed('contact',p.contactInv);
 if(p.voidWeaponPassive==='general-omega-spindle'&&p.spindleCount>0&&p.spindleTime>0)
  rows.push(entry('spindle','meter',p.spindleTime,p.spindleCount+'/6'));
 if(p.voidWeaponPassive==='general-eclipse-regulator'&&energy>=100)active('eclipse','+15%');
 timed('speed',p.ultHaste);
 if(p.phaseMomentumRank)timed('momentum',p.dashMomentumTimer,'+'+Math.min(2,p.phaseMomentumRank)*10+'%');
 if(p.lastStand>0&&p.hp<=p.maxHp*.35)active('last','+'+Math.min(2,p.lastStand)*15+'%');
 if(p.voidWeaponPassive==='general-axiom-engine')timed('axiom',p.axiomTime,'+18%');
 if(p.keystone>0)active('keystone',hp(p.keystone));
 if(p.companionBarrierHp>0)timed('bulwark',p.companionBarrierTimer,hp(p.companionBarrierHp));
 if(p.companionShieldHp>0)active('shield',hp(p.companionShieldHp));
 if(companion?.id==='echo')timed('resonant',companionState.signatureTimer,'+15%');
 if(companion?.id==='solace'){
  if(id!=='corvus')timed('heal',companionState.signatureTimer);
  active('gentle','+25%',null,id==='corvus'?'Solace amplifies self-healing. Radiant Pulse and Sanctuary stay inactive.':null);
 }
 return rows.concat([...targets.values()].sort((a,b)=>b.targets-a.targets));
}

const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const targetCount=n=>n+' target'+(n===1?'':'s');

function card(row,guideOnly=false){
 const {kind,id,name,description,timer,value,targets}=row;
 const data=[targets?targetCount(targets):'',value,timer||catalog[id][2]].filter(Boolean);
 return `<article class="effect-card" data-kind="${kind}" data-effect="${id}">
  <span class="effect-art">${statusIcon(id)}</span>
  <div class="effect-content"><div class="effect-meta"><span>${guideOnly?'Guide':escape(row.source||labels[kind])}</span>
  ${data.map(text=>'<b>'+escape(text)+'</b>').join('')}</div>
  <h4>${escape(name)}</h4><p>${escape(description)}</p></div></article>`;
}

export function statusPanel(core,rows,buffs=[]){
 const player=rows.filter(r=>r.kind!=='enemy'),targets=rows.filter(r=>r.kind==='enemy');
 const inactive=guide[core.id].split(' ').filter(id=>!rows.some(r=>r.id===id&&r.kind!=='debuff'));
 const group=(label,list)=>list.length?`<div class="effect-group"><h3>${label}<span>${list.length}</span></h3>
  <div class="effect-list">${list.map(r=>card(r)).join('')}</div></div>`:'';
 const live=buffs.length||rows.some(r=>r.kind!=='meter');
 return `<section class="orbital-effects" aria-label="Combat status">
   <div class="effect-heading"><h3>Combat status</h3><span>${escape(core.name)}</span></div>
   ${group('Your core',player)}${group('Boss buffs',buffs)}${group('Enemy debuffs',targets)}
   ${!rows.length&&!buffs.length?'<p class="effect-empty">No active effects. Buffs, debuffs and remaining durations appear here during combat.</p>':''}
   ${inactive.length?`<details class="effect-guide" ${live?'':'open'}>
    <summary>Core effect guide <span>${inactive.length} inactive</span></summary>
    <div class="effect-list">${inactive.map(id=>card(entry(id,'guide'),true)).join('')}</div>
   </details>`:''}
  </section>`;
}

// Preserve the six-slot flight layout. When many effects overlap, reserve
// a place for hostile effects. The pause panel always includes every row.
export function hudStatuses(rows){
 const visible=rows.slice(0,6);
 if(rows.length>6){
  const enemy=rows.find(r=>r.kind==='enemy');
  if(enemy&&!visible.includes(enemy))visible[5]=enemy;
 }
 return visible.map((r,i)=>{
  const value=r.timer||r.value;
  let compact=value.includes('–')?(value.startsWith('×')?'×':'')+value.split('–').pop():value;
  if(r.timer&&parseFloat(compact)>=10)compact=Math.ceil(parseFloat(compact))+'s';
  if(r.id==='debt')compact=compact.replace('/100','%');
  let text=compact.replace(' HP','');
  if(text==='Ready')text='✓';
  if(text.length>4&&text.endsWith('%')){
   const n=Number.parseFloat(text);
   text=n.toFixed(Math.abs(n)<10?1:0)+'%';
  }
  const extra=i===5&&rows.length>6?rows.length-6:0;
  const title=[labels[r.kind],r.name,r.value,r.timer,r.targets?targetCount(r.targets):'',r.description,
   extra?extra+' more in Orbital Build':''].filter(Boolean).join(' · ');
  return {id:r.id,kind:r.kind,text,title,extra};
 });
}

export function paintStatusHud(host,rows){
 const slots=hudStatuses(rows);
 while(host.children.length>slots.length)host.lastElementChild.remove();
 for(const [i,slot] of slots.entries()){
  let chip=host.children[i];
  if(!chip){
   chip=host.ownerDocument.createElement('div');
   chip.setAttribute('role','img');
   host.appendChild(chip);
  }
  if(chip.dataset.effect!==slot.id){
   chip.dataset.effect=slot.id;
   chip.innerHTML=statusIcon(slot.id)+'<span class="status-time"></span><small hidden></small>';
  }
  if(chip.dataset.kind!==slot.kind){
   chip.dataset.kind=slot.kind;
   chip.className='status-chip '+slot.kind;
  }
  if(chip.title!==slot.title){
   chip.title=slot.title;
   chip.setAttribute('aria-label',slot.title);
  }
  const value=chip.children[1],more=chip.children[2];
  if(value.textContent!==slot.text)value.textContent=slot.text;
  if(more.hidden!==!slot.extra)more.hidden=!slot.extra;
  if(slot.extra&&more.textContent!=='+'+slot.extra)more.textContent='+'+slot.extra;
 }
 const display=slots.length?'grid':'none';
 if(host.style.display!==display)host.style.display=display;
}

// Each bar owns its icon nodes. Update the visible digits only when their
// value changes, and keep unaffected icons in place as other effects expire.
function createBossStrip(host,kind,scan){
 const chips=new Map();
 let sample=0;
 function mark(id,time,value=''){
  if(!(time>0||value))return;
  let chip=chips.get(id);
  if(!chip){
   const node=host.ownerDocument.createElement('span');
   node.className='boss-effect '+kind;
   node.dataset.effect=id;
   node.setAttribute('role','img');
   node.innerHTML=statusIcon(id)+'<span><b></b><small></small></span>';
   host.appendChild(node);
   const digits=node.lastElementChild;
   chip={node,count:digits.firstElementChild,timer:digits.lastElementChild};
   chips.set(id,chip);
  }
  chip.sample=sample;
  const remaining=time>0?seconds(time):0;
  if(chip.value===value&&chip.remaining===remaining)return;
  const stacks=typeof value==='number'&&value>0;
  if(chip.value!==value)chip.count.textContent=stacks?'×'+value:String(value||'').replace(' HP','');
  if(chip.remaining!==remaining)chip.timer.textContent=remaining>0?remaining+'s':'';
  chip.value=value;
  chip.remaining=remaining;
  const [name,description,condition]=catalog[id];
  const stat=stacks?value+(value===1?' stack':' stacks'):value;
  const label=[name,stat,remaining?remaining+'s remaining':condition].filter(Boolean).join(' · ');
  chip.node.setAttribute('aria-label',label);
  chip.node.title=label+' · '+description;
 }
 return function update(target,...args){
  sample++;
  if(target)scan(mark,target,...args);
  for(const [id,chip] of chips){
   if(chip.sample===sample)continue;
   chip.node.remove();
   chips.delete(id);
  }
 };
}

export const createBossBuffs=host=>createBossStrip(host,'boss-buff',scanBossBuffs);
export const createBossDebuffs=host=>createBossStrip(host,'boss-debuff',scanDebuffs);
