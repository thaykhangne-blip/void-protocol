import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {runtimeFile} from './runtimeSource.js';
import {cores} from '../src/data/cores.js';
import {ascensions} from '../src/data/ascension.js';
import {bossBuffEntries,coreStatuses,statusPanel,hudStatuses,paintStatusHud,resumeStatusClocks} from '../src/ui/coreStatuses.js';

const coreFor=id=>cores.find(c=>c.id===id);
const target=props=>Object.freeze({hp:50,...props});
function snapshot(id,props={},other={}){
 return coreStatuses({core:coreFor(id),player:Object.freeze({maxHp:100,hp:100,...props}),now:1000,...other});
}

const kits=[
 ['ember',{skillActive:1.1},{burn:2},'ring','burn'],
 ['frost',{frostEmpowerTimer:5},{frozen:1},'frostE','frozen'],
 ['flash',{flashFieldTimer:10},{flashUltVulnerabilityUntil:6000},'thunder','surge'],
 ['nature',{natureUltBuffTimer:2},{vineBound:2},'overdrive','root'],
 ['elemental',{elementalEmpowerTimer:3},{elementalEffects:{FIRE:3}},'converge','fireMark'],
 ['vengeance',{bloodlettingTimer:7},{bleedDuration:3,bleedStacks:2},'blood','bleed'],
 ['remielle',{skillActive:6},{lumineTimer:4,lumineStacks:2},'flight','lumine'],
 ['corvus',{veilWindow:.5},{x:5,y:0},'counter','shadow',[{type:'shadowField',x:0,y:0,radius:30,life:2}]],
 ['nova',{}, {aetherRendStacks:6},'sun','rend',[{type:'aetherBlackSun',life:5}]]
];

for(const [id,props,e,buff,debuff,skillFx] of kits){
 test(id+' shows matching status icons, values and descriptions in flight and Orbital Build',()=>{
  const core=coreFor(id);
  const rows=snapshot(id,props,{enemies:[target(e)],skillFx});
  const pane=statusPanel(core,rows);
  assert.match(pane,/Your core/);
  assert.match(pane,/Enemy debuffs/);
  assert.doesNotMatch(pane,/undefined|NaN|Infinity/);
  for(const key of [buff,debuff]){
   const row=rows.find(r=>r.id===key);
   assert.equal(row.kind,key===buff?'buff':'enemy');
   assert.ok(row.description.length>20);
   assert.ok(row.timer||row.value);
   assert.ok(pane.includes(row.description));
   assert.equal(pane.split('data-effect="'+key+'"').length,2);
   assert.ok(hudStatuses(rows).some(slot=>slot.id===key&&slot.title.includes(row.name)));
  }
  const guide=statusPanel(core,snapshot(id));
  assert.match(guide,/Core effect guide/);
  assert.ok(guide.includes('data-effect="'+buff+'"'));
  assert.ok(guide.includes('data-effect="'+debuff+'"'));
  assert.doesNotMatch(guide,/Enemy debuffs/);
 });
}

test('grouped enemy statuses retain ranges, skip inactive targets and count the Singularity once',()=>{
 const boss=target({bleedDuration:.44,bleedStacks:3});
 const enemies=[boss,target({bleedDuration:2.4,bleedStacks:1}),target({bleedDuration:0,bleedStacks:1}),
  ...[{hp:0},{dead:true},{inactive:true}].map(props=>target({bleedDuration:3,bleedStacks:2,...props}))];
 const rows=snapshot('vengeance',{},{enemies,blackHole:boss});
 const [row]=rows;
 assert.equal(rows.length,1);
 assert.equal(row.targets,2);
 assert.equal(row.value,'×1–3');
 assert.equal(row.timer,'0.5–2.4s');
 assert.equal(hudStatuses(rows)[0].text,'2.4s');
 assert.match(statusPanel(coreFor('vengeance'),rows),/2 targets/);
});

test('incoming curses and outgoing effects stay separate, even when both sides burn',()=>{
 const rows=snapshot('ember',{frozen:.7,slow:2.1,burn:3,bound:1.5},{enemies:[target({burn:1.3})]});
 assert.deepEqual(rows.filter(r=>r.kind==='debuff').map(r=>r.name),['Ignited','Frostbound','Root bind']);
 assert.deepEqual(rows.filter(r=>r.id==='burn').map(r=>r.timer),['3s','1.3s']);
 assert.equal(snapshot('ember',{slow:1.4})[0].name,'Lingering chill');
 assert.match(statusPanel(coreFor('ember'),[]),/No active effects/);
});

test('Stillpoint, shields, summons, Solace and field coverage use actual combat conditions',()=>{
 const frost=snapshot('frost',{frostStormTimer:3,voidWeaponPassive:'stillpoint',frostEmergencyTimer:3,frostEmergencyShield:0},
  {enemies:Array.from({length:7},()=>target({frozen:5,frostQMarked:true}))});
 assert.equal(frost.find(r=>r.id==='iceCrit').value,'+144%');
 assert.equal(frost.find(r=>r.id==='icicle').timer,'3s');
 assert.ok(!frost.some(r=>r.id==='ward'));
 const prism=snapshot('elemental',{},{elementalSummons:[{lifeTimer:2},{lifeTimer:0}],enemies:[target({elementalEffects:{FROST:3,NATURE:0,LIGHTNING:2}})]});
 assert.deepEqual(prism.map(r=>r.id),['summons','iceMark','voltMark']);
 assert.equal(prism[0].value,'×1');
 const corvus=snapshot('corvus',{siphonTime:3,reapCooldown:.25},{
  companion:{id:'solace'},companionState:{signatureTimer:3},healing:1.75,drainRate:.015,
  enemies:[target({x:12,y:0,r:2}),target({x:13,y:0,r:2})],
  skillFx:[{type:'shadowField',x:0,y:0,radius:10,life:2},{type:'shadowField',x:0,y:0,radius:10,life:1}]});
 assert.equal(corvus.find(r=>r.id==='shadow').targets,1);
 assert.equal(corvus.find(r=>r.id==='drain').value,'2.625%');
 assert.ok(corvus.some(r=>r.id==='gentle')&&!corvus.some(r=>r.id==='heal'));
 assert.ok(corvus.some(r=>r.id==='siphon')&&corvus.some(r=>r.id==='recharge'));
 assert.equal(new Set(corvus.map(r=>r.id)).size,corvus.length);
});

function makeHost(){
 const host={children:[],style:{},get lastElementChild(){return this.children.at(-1)},appendChild(node){this.children.push(node)}};
 host.ownerDocument={createElement:()=>({
  dataset:{},setAttribute(key,value){this[key]=value},
  set innerHTML(html){this.markup=html;this.children=[{}, {textContent:''}, {hidden:true}]},
  remove(){host.children.splice(host.children.indexOf(this),1)}
 })};
 return host;
}

test('HUD reuses icons, reserves a slot for enemy effects, counts overflow and clears expired chips',()=>{
 const host=makeHost();
 const rows=snapshot('ember',{skillActive:3,burn:1,inv:2,contactInv:1,ultHaste:4,keystone:9},{enemies:[target({heat:4,burn:3})]});
 paintStatusHud(host,rows);
 assert.equal(host.children.length,6);
 const last=host.lastElementChild;
 assert.equal(last.dataset.kind,'enemy');
 assert.equal(last.children[2].textContent,'+'+(rows.length-6));
 const chip=host.children[0],icon=chip.children[0];
 assert.match(chip.markup,/<svg/);
 assert.match(chip['aria-label'],/Ignited/);
 paintStatusHud(host,snapshot('ember',{burn:.01}));
 assert.equal(host.children.length,1);
 assert.equal(chip.children[0],icon);
 assert.equal(chip.children[1].textContent,'0.1s');
 paintStatusHud(host,[]);
 assert.equal(host.children.length,0);
 assert.equal(host.style.display,'none');
});

test('pausing extends live mark deadlines once without reviving expired marks or changing countdowns',()=>{
 const boss={flashUltVulnerabilityUntil:4900,echoMarkUntil:1200,companionDeathMarkUntil:1000,frozen:.3};
 const enemy={companionDeathMarkUntil:2800,echoMarkUntil:950};
 resumeStatusClocks([boss,enemy],boss,1000,9000);
 assert.deepEqual(boss,{flashUltVulnerabilityUntil:12900,echoMarkUntil:9200,companionDeathMarkUntil:1000,frozen:.3});
 assert.deepEqual(enemy,{companionDeathMarkUntil:10800,echoMarkUntil:950});
});

// Exercise the shipped pause actions. Fake only the menu shell and the DOM
// surfaces the status UI writes to, leaving timers and status rendering live.
const combatHud=runtimeFile('ui/combatHud');
const pauseSource=[
 combatHud.slice(combatHud.indexOf('function bossDisplayName('),combatHud.indexOf('function renderBossStatus(')),
 runtimeFile('render/indicators').split('// Scale the player')[0],
 runtimeFile('ui/runPanels').split('function showFlightManual')[0],
 runtimeFile('ui/pause'),runtimeFile('survival/menu'),runtimeFile('training/run').replace('let drill=null;','')
].join('\n');
for(const mode of ['campaign','training','survival']){
 test(mode+' can open Orbital Build twice, return, then resume without losing a live mark',()=>{
  let now=1000,choices;
  const noop=()=>{},empty=()=>'',host=makeHost(),pane={appendChild:noop};
  const section={querySelector:()=>null,remove:noop};
  const nodes={overlay:{classList:{contains:k=>k==='hidden'}},modal:{classList:{add:noop},querySelector:()=>({before:noop})},
   orbitalCurrentStats:section,orbitalEarnedPerks:section,buildBack:{}};
  const env={bossRows:[{},{}],roomType:'singularity',bossBuffEntries,coreStatuses,paintStatusHud,statusPanel,resumeStatusClocks,ascensions,performance:{now:()=>now},hud:{statusHud:host},
   document:{createComment:noop,querySelector:()=>null,createElement:()=>({style:{setProperty:noop}})},$:id=>nodes[id],
   state:'playing',drill:mode==='training'?{index:1,total:5}:null,survival:mode==='survival'?{wave:1}:null,
   core:coreFor('flash'),player:{hp:60,maxHp:76,flashFieldTimer:8},level:1,energy:0,room:1,roomTime:1,shards:0,
   enemies:[{hp:50,maxHp:100,type:'STEEL BASILISK',isMiniBoss:true,flashUltVulnerabilityUntil:6000}],
   blackHole:{hp:20,maxHp:100,shieldHp:22,shieldMax:30,singularityShieldActive:2.4},natureDrones:[],elementalSummons:[],featherTraps:[],skillFx:[],
   world:()=>({name:'Orion',rooms:6}),movement:{clear:noop},activeCompanion:noop,companionCombatState:{},pendingCoreSkill:false,
   clockText:empty,survivalScore:noop,survivalFragments:noop,metricFormat:{format:empty},saveRunCheckpoint:noop,
   showModal:(title,sub,info,options)=>{choices=options},menuIcon:empty,icon:empty,menuHeading:empty,dismissTooltips:noop,
   renderDeck:()=>pane,pathSummary:empty,exclusiveBuildMarkup:empty,runReport:empty,currentShieldHp:()=>0};
  runInNewContext(pauseSource,env);
  env.renderStatusHud();
  assert.equal(host.lastElementChild.children[1].textContent,'5s');
  env.pauseGame();
  for(let i=0;i<2;i++){
   now+=12000;
   choices.find(c=>c.title==='ORBITAL BUILD').action();
   assert.match(pane.innerHTML,/Thunderfield weakness/);
   assert.match(pane.innerHTML,/<b>5s<\/b>/);
   if(mode==='campaign'){
    assert.match(pane.innerHTML,/Aegis/);
    assert.match(pane.innerHTML,/22 HP/);
    assert.match(pane.innerHTML,/2.4s/);
   }else if(mode==='survival'){
    assert.match(pane.innerHTML,/STEEL BASILISK/);
    assert.match(pane.innerHTML,/Rage/);
    assert.doesNotMatch(pane.innerHTML,/Aegis/);
   }else assert.doesNotMatch(pane.innerHTML,/Boss buffs/);
   assert.equal(env.state,'paused');
   nodes.buildBack.onclick();
  }
  choices.find(c=>c.title.startsWith('RESUME')).action();
  assert.equal(env.state,'playing');
  assert.equal(env.enemies[0].flashUltVulnerabilityUntil,now+5000);
  now+=500;
  env.renderStatusHud();
  assert.equal(host.lastElementChild.children[1].textContent,'4.5s');
 });
}
