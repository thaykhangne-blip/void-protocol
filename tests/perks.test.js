import {evolutionStep,ascensions} from '../src/data/ascension.js';
import {runtimeFile,runtimeSource} from './runtimeSource.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {dashForms} from '../src/systems/dashForms.js';
import {coreTactics} from '../src/data/coreTactics.js';
import {coreIconInfo} from '../src/data/coreGuide.js';
import {cores} from '../src/data/cores.js';
import * as perks from '../src/data/perks.js';
import * as rules from '../src/systems/perkRules.js';
import {createIconSet} from '../src/ui/icons.js';

function fragment(path,start,end){
 const source=runtimeSource(path);
 const i=source.indexOf('function '+start+'('),j=source.indexOf('function '+end+'(',i+1);
 assert.ok(i>=0&&j>i);
 return source.slice(i,j);
}
const offers=fragment('coreRelics','equippedExclusives','dashEffect')+
 fragment('progression','perkRank','showLevelUp')+
 fragment('menus','buildCount','marketRank')+fragment('menus','roomPerks','chooseUpgrade');
function arena(core){
 const env={...perks,...rules,coreTactics,core,build:[],survival:null,ultLevel:0,updateUI(){},restoreHull(){},
  player:{critChance:.1,armor:0,critDamage:1.8,fireRate:1,maxHp:90,hp:70,speed:190,damage:10},
  getUltimateMasteryRank:r=>Math.min(5,r),grantVengeanceShield(){}};
 runInNewContext(offers,env);
 return env;
}

test('all new upgrades have unique icons, Codex entries, fields and bounded ranks',()=>{
 const {newPerks,PERKCODEXDATA}=perks;
 const {perkIcon}=createIconSet({});
 assert.equal(newPerks.length,11);
 assert.equal(new Set(newPerks.map(p=>p.field)).size,11);
 assert.equal(new Set(newPerks.map(p=>perkIcon('',p.title))).size,11);
 assert.equal(new Set(PERKCODEXDATA.map(p=>p[0])).size,PERKCODEXDATA.length);
 for(const p of newPerks){
  assert.equal(perks.PERK_MAX_RANK[p.title],p.max);
  assert.ok(PERKCODEXDATA.some(([title,,desc])=>title===p.title&&desc===p.desc));
  assert.equal(perkIcon('','MARKET: '+p.title+' 1'),perkIcon('',p.title));
 }
});

test('all playable cores get only compatible shared and exclusive perks in both pools',()=>{
 for(const core of cores){
  const a=arena(core);
  for(const pool of [a.levelPerks(),a.roomPerks()]){
   const names=pool.map(o=>o.title);
   assert.equal(new Set(names).size,names.length,core.id);
   assert.ok(names.every(title=>!rules.perkOwner(title)||rules.perkOwner(title)===core.id));
   for(const title of names)assert.ok(Number.isFinite(a.perkMaxRank(title)),title);
   assert.equal(names.filter(t=>perks.perkByTitle.has(t)).length,core.id==='corvus'?2:4);
   if(core.id==='corvus')assert.equal(names.filter(t=>rules.perkOwner(t)==='corvus').length,11);
   for(const p of perks.newPerks)assert.equal(names.includes(p.title),rules.supportsPerk(core.id,p.title));
   for(let i=0;i<12;i++){
    const picks=a.randomPerks(pool,3);
    assert.equal(new Set(picks.map(p=>p.title)).size,3);
    assert.ok(picks.some(p=>rules.perkOwner(p.title)===core.id));
    assert.ok(picks.some(p=>!rules.perkOwner(p.title)));
   }
  }
 }
});

test('offers exclude duplicate titles and fill from either remaining pool',()=>{
 const shared={title:'PHASE BATTERY'},first={title:'EMBER: BACKDRAFT'},last={title:'EMBER: CINDER MARK'};
 assert.equal(rules.drawPerks([first,first,last,shared],3,()=>0).length,3);
 assert.deepEqual(new Set(rules.drawPerks([first,last,shared],2,()=>0)),new Set([first,shared]));
 assert.equal(rules.drawPerks([first,last],3).length,2);
 assert.deepEqual(rules.drawPerks([shared],2),[shared]);
 assert.deepEqual(rules.drawPerks([],3),[]);
 assert.ok(!rules.supportsPerk('flash','HOMING GUIDANCE'));
 assert.ok(!rules.supportsPerk('nova','PIERCING PHOTONS'));
 assert.ok(!rules.supportsPerk('nova','RICOCHET CIRCUIT'));
 assert.ok(rules.supportsPerk('ember','HOMING GUIDANCE'));
});

test('draft and market cards use the same range descriptions as the Codex',()=>{
 const descriptions=new Map(perks.PERKCODEXDATA.map(([title,,desc])=>[title,desc]));
 for(const core of cores){
  const a=arena(core);
  runInNewContext(runtimeFile('ui/market'),a);
  for(const perk of [...a.levelPerks(),...a.roomPerks(),...a.marketItems()]){
   assert.doesNotMatch(perk.desc,/\d\s*(?:px|pixels?)\b/i,perk.title);
   if(['MAGNETAR FIELD','PULSE REACTOR','EMBER: INFERNAL CONFLUX','FROST: ABSOLUTE AEGIS'].includes(perk.title)){
    assert.equal(perk.desc.replace(/^RARE · /,''),descriptions.get(perk.title));
   }
  }
 }
});

test('Corvus cannot roll external healing or buy repairs, but can still raise Max HP',()=>{
 const a=arena(cores.find(c=>c.id==='corvus'));
 runInNewContext(runtimeFile('ui/market'),a);
 const names=new Set(['VOID SIPHON','REPAIR MATRIX','SECOND WIND','HP REPAIR']);
 for(const title of names){
  assert.ok(!a.perkAvailable({title}));
  assert.ok(rules.supportsPerk('ember',title));
 }
 for(const pool of [a.levelPerks(),a.roomPerks(),a.marketItems()]){
  assert.ok(!pool.some(p=>names.has(p.title)));
  const hull=pool.find(p=>['REACTIVE PLATING','REINFORCED SHELL'].includes(p.title));
  assert.match(hull.desc,/Max HP/);
  assert.doesNotMatch(hull.desc,/restore/i);
 }
});

test('one acquisition adds one entry, even for self-logging perks, and removes maxed ranks',()=>{
 for(const core of cores){
  const a=arena(core);
  for(const o of a.levelPerks().filter(p=>perks.perkByTitle.has(p.title))){
   const max=a.perkMaxRank(o.title);
   for(let i=0;i<max;i++){
    const before=a.build.length;
    assert.ok(a.perkAvailable(o));
    rules.grantPerk(a.build,o);
    assert.equal(a.build.length,before+1);
    assert.equal(a.perkRank(o.title),i+1);
   }
   assert.ok(!a.perkAvailable(o));
   assert.deepEqual(a.randomPerks([o]),[]);
  }
  const speed=a.levelPerks().find(p=>p.title==='ACCELERATED CYCLE');
  rules.grantPerk(a.build,speed);
  assert.equal(a.perkRank(speed.title),1);
 }
 const a=arena(cores.find(c=>c.id==='nova'));
 a.build.push('Market: Dense photons');
 assert.equal(a.perkRank('OVERCHARGED PHOTONS'),1);
 const lens=a.levelPerks().find(p=>p.title==='AETHER: GRAVITATIONAL LENS');
 rules.grantPerk(a.build,lens);
 assert.equal(a.perkRank(lens.title),1);
 assert.equal(a.player.aetherPullStrengthBonus,.18);
});

test('crit and armor upgrades never reduce a high stat, and a capped stat is not sold',()=>{
 const a=arena(cores.find(c=>c.id==='frost'));
 Object.assign(a.player,{armor:69,critChance:.74});
 const resonance=a.levelPerks().find(o=>o.title==='FROST: CRYSTAL RESONANCE');
 rules.grantPerk(a.build,resonance);
 assert.equal(a.player.crystalResonance,1);
 assert.equal(a.player.armor,69);
 assert.equal(a.player.critChance,.74);
 rules.grantPerk(a.build,a.roomPerks().find(o=>o.title==='ARMOR MATRIX'));
 rules.grantPerk(a.build,a.levelPerks().find(o=>o.title==='PREDICTIVE TARGETING'));
 assert.equal(a.player.armor,70);
 assert.equal(a.player.critChance,.75);
 assert.ok(a.perkAvailable(resonance));
 assert.ok(!a.perkAvailable({title:'ARMOR MATRIX'}));
 assert.ok(!a.perkAvailable({title:'PREDICTIVE TARGETING'}));
 assert.equal(rules.perkStat(87,4,70),87);
 assert.equal(rules.perkStat(.8,.05,.75),.8);
});

test('temporary skill expiry retains permanent attack speed from perks',()=>{
 for(const key of ['frostBaseFireRate','phaseFlowBaseRate']){
  const player={fireRate:1.65,[key]:1};
  rules.boostAttackRate(player,1.15);
  assert.equal(player[key],1.15);
  assert.equal(player.fireRate,1.65*1.15);
 }
});

test('Second Wind saves a wounded pilot once per 45 seconds but cannot revive one',()=>{
 const p={secondWind:1,maxHp:100,hp:0};
 assert.equal(rules.secondWindHeal(p),0);
 p.hp=31;
 assert.equal(rules.secondWindHeal(p),0);
 p.hp=30;
 assert.equal(rules.secondWindHeal(p),15);
 rules.tickPerkTimers(p,44);
 assert.equal(rules.secondWindHeal(p),0);
 rules.tickPerkTimers(p,1);
 assert.equal(rules.secondWindHeal(p),15);
});

test('Survival burst limits keep a refill benefit for Killchain and preserve elite XP',()=>{
 for(const energyOnKill of [0,2,10]){
  const p={energyOnKill};
  const spend=()=>Array.from({length:16},()=>rules.killEnergy(p)).reduce((n,k)=>n+k,0);
  assert.equal(spend(),30);
  rules.tickPerkTimers(p,1);
  assert.equal(spend(),6+energyOnKill/2);
 }
 assert.equal(rules.survivalXP(5,false),14);
 assert.equal(rules.survivalXP(120,true),rules.survivalXP(20,false)*2);
});

test('a pilot sprinting away cannot outrun an attracted orb or pull one from outside range',()=>{
 const p={x:0,y:0,magnet:55,speed:360};
 const orb={x:-62,y:0,r:4};
 rules.attractXP(orb,p,62,1/30);
 assert.equal(orb.x,-62);
 orb.x=-50;
 for(let i=0;i<30;i++){
  rules.attractXP(orb,p,p.x-orb.x,1/30);
  if(orb.x===p.x)break;
  p.x+=p.speed/30;
 }
 assert.equal(orb.x,p.x);
});

test('Black Sun pauses energy gains without consuming an existing refund',()=>{
 const env={core:{id:'nova'},skillFx:[{type:'aetherBlackSun',life:1}],energy:16,notify(){},updateUI(){}};
 runInNewContext(fragment('combat','blackSunActive','applyLumineBuildup')+
  fragment('progression','addEnergy','addShards'),env);
 assert.equal(env.addEnergy(20),0);
 assert.equal(env.energy,16);
 env.skillFx[0].life=0;
 assert.equal(env.addEnergy(20),20);
 assert.equal(env.energy,36);
});

test('Flash has one Thunder God rank and Static Overload rewards hits',()=>{
 const a=arena(cores.find(c=>c.id==='flash'));
 const god=a.levelPerks().find(o=>o.title==='FLASH: THUNDER GOD');
 rules.grantPerk(a.build,god);
 assert.equal(a.player.flashQPower,1.2);
 assert.equal(a.player.flashQSpeed,1.3);
 assert.ok(!a.perkAvailable(god));
 rules.grantPerk(a.build,a.levelPerks().find(o=>o.title==='FLASH: STATIC OVERLOAD'));
 assert.equal(a.player.flashStaticOverload,true);
});

test('early Ember burn perks survive Cinderheart and a milestone cannot rerun',()=>{
 const a=arena(cores.find(c=>c.id==='ember'));
 Object.assign(a,{evolutionStep,ascensions,burst(){},sfx(){},notify(){},updateUI(){}});
 runInNewContext(fragment('progression','applyCoreEvolution','showCoreEvolution'),a);
 rules.grantPerk(a.build,a.levelPerks().find(o=>o.title==='EMBER: PYRE CASCADE'));
 a.applyCoreEvolution(5);
 assert.equal(a.player.burnMult,1.15*1.3);
 assert.equal(a.applyCoreEvolution(5),null);
 assert.equal(a.player.burnMult,1.15*1.3);
});

test('exclusive offers match the Codex, share caps across rooms and levels, and leave base stats alone',()=>{
 const entries=perks.coreRelics;
 assert.equal(new Set(entries.map(p=>p.field)).size,entries.length);
 for(const p of entries){
  const owner=rules.perkOwner(p.title);
  const a=arena(cores.find(c=>c.id===owner));
  const initial={...a.player};
  assert.equal(perks.PERKCODEXDATA.filter(([t,,d])=>t===p.title&&d===p.desc).length,1);
  const level=a.levelPerks().find(o=>o.title===p.title);
  const room=a.roomPerks().find(o=>o.title===p.title);
  assert.equal(level?.desc,p.desc,p.title);
  assert.equal(room?.desc,p.desc,p.title);
  assert.ok(Number.isInteger(p.max)&&p.max>0);
  for(let i=0;i<p.max;i++){
   assert.equal(a.perkRank(p.title),i);
   assert.ok(a.perkAvailable(level));
   rules.grantPerk(a.build,i%2?level:room);
  }
  assert.equal(a.build.length,p.max);
  assert.equal(a.perkRank(p.title),p.max);
  assert.ok(!a.perkAvailable(room));
  for(const [key,value] of Object.entries(initial))assert.equal(a.player[key],value,p.title);
  const copy={};
  perks.syncCoreRelics(copy,a.build);
  assert.equal(copy[p.field],p.max);
 }
});

test('legacy build labels restore ranks once and exchanges remove the corresponding effect',()=>{
 const player={damage:14,maxHp:110,relicState:{embers:2},evolutions:[{name:'GLACIAL BASTION'}]};
 const labels=['AETHER: TIDAL LOCK','Market: Light Resonance','CORE RESONANCE','Auralis: Core Resonance 3',
  'Frost: Crystal Resonance 1','Frost: Crystal Resonance 2','Flash: Live Wire','Flash: Live Wire'];
 for(let i=0;i<2;i++){
  perks.syncCoreRelics(player,labels);
  assert.equal(player.coreResonance,3);
  assert.equal(player.aetherTidalLock,1);
  assert.equal(player.glacialBastion,true);
  assert.equal(player.crystalResonance,2);
  assert.equal(player.liveWire,1);
  assert.equal(player.damage,14);
  assert.equal(player.maxHp,110);
  assert.equal(player.relicState.embers,2);
 }
 perks.syncCoreRelics(player,[]);
 assert.equal(player.coreResonance,0);
 assert.equal(player.aetherTidalLock,0);
 assert.equal(player.liveWire,0);
});

function perkPage(){
 const mounts=[],nodes=[],jumps=[];
 const modal={classList:{remove(){}},replaceChildren(content){mounts.push(content)}};
 const document={createElement(tag){
  assert.equal(tag,'div');
  const buttons=cores.map(c=>({dataset:{codexJump:c.id}}));
  const node={buttons,querySelectorAll(selector){
   assert.equal(selector,'[data-codex-jump]');
   return buttons;
  }};
  nodes.push(node);
  return node;
 }};
 const icons=createIconSet({abilities:{naturalWidth:384},perks:{},art:new Map([['vengeance',{
  portrait:{ownerDocument:{createElement(){assert.fail('should use the shipped icons')}}}
 }]])});
 const env={...perks,...icons,coreIconInfo,dashForms,perkOwner:rules.perkOwner,cores,document,state:'start',
  $:id=>id.startsWith('codex-section-')?{scrollIntoView(opts){jumps.push([id,opts.behavior]);}}:modal};
 runInNewContext(runtimeFile('ui/codex'),env);
 env.addUnifiedCodexTabs=key=>assert.equal(key,'perks');
 return {env,mounts,nodes,jumps};
}

test('Perks creates a fresh page on each visit and preserves jump links',()=>{
 const {env,mounts,nodes,jumps}=perkPage();
 assert.equal(nodes.length,0);
 env.showPerkCodex();
 assert.equal(env.state,'codex');
 const [page]=mounts;
 assert.equal(page,nodes[0]);
 assert.doesNotMatch(page.innerHTML,/data:image|<canvas|<video|\.gif/);
 assert.match(page.innerHTML,/pixel-crimson/);
 for(const b of page.buttons)b.onclick();
 assert.deepEqual(jumps,cores.map(c=>['codex-section-'+c.id,'instant']));
 page.scrollTop=8500;
 env.state='start';
 env.showPerkCodex();
 assert.notEqual(mounts[1],page);
 assert.equal(mounts[1].scrollTop,0);
 assert.equal(nodes.length,2);
});

test('Codex jump links and sections match the selection roster and point to unique groups',()=>{
 const {env,mounts}=perkPage();
 env.showPerkCodex();
 const [modal]=mounts;
 const links=[...modal.innerHTML.matchAll(/data-codex-jump="([^"]+)">([^<]+)/g)];
 assert.deepEqual(links.map(m=>[m[1],m[2]]),cores.map(c=>[c.id,c.name.replace(/ CORE$/,'')]));
 const ids=[...modal.innerHTML.matchAll(/id="codex-section-([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(ids,['general',...cores.map(c=>c.id)]);
 const articles=modal.innerHTML.match(/<article /g);
 const ranked=perks.PERKCODEXDATA.filter(([title])=>perks.PERK_MAX_RANK[title]);
 assert.equal(articles.length,ranked.length+4*cores.length);
 for(const title of ['DENSE PHOTONS','REINFORCED SHELL','RAPID PULSAR'])assert.ok(modal.innerHTML.includes(title));
 for(const title of ['PRISM: CHROMATIC TEMPEST','NATURE: SYMBIOSIS','AURALIS CORE · LUMINE'])assert.ok(!modal.innerHTML.includes(title));
 for(const c of cores)assert.ok(modal.innerHTML.includes('LV 20 · '+ascensions[c.id].final[0]));
 for(const [title] of ranked){
  const owner=rules.perkOwner(title);
  if(!owner)continue;
  const section=modal.innerHTML.split('id="codex-section-'+owner+'"')[1].split('</section>')[0];
  assert.ok(section.includes(title),title);
 }
 for(const p of perks.coreRelics){
  const section=modal.innerHTML.split('id="codex-section-'+rules.perkOwner(p.title)+'"')[1].split('</section>')[0];
  assert.ok(section.includes(p.desc),p.title);
 }
});

test('while building toward Q the guaranteed exclusive prefers new effects without suppressing rank-ups',()=>{
 const shared={title:'PHASE BATTERY'},rank={title:'EMBER: KINDLED ENGINE'},fresh={title:'EMBER: CINDER MARK'};
 const pool=[rank,shared,fresh];
 const owned=new Set([rank.title]);
 const mixed=rules.drawPerks(pool,2,()=>0,owned);
 assert.ok(mixed.includes(fresh)&&mixed.includes(shared));
 assert.ok(rules.drawPerks(pool,3,()=>0,owned).includes(rank));
 owned.add('EMBER: PYRE CASCADE');owned.add('EMBER: SCORCHING WAKE');
 assert.ok(rules.drawPerks(pool,2,()=>0,owned).includes(fresh));
 owned.add(fresh.title);
 assert.ok(rules.drawPerks(pool,2,()=>0,owned).includes(rank));
});

test('every core reaches all six milestones through 11 different actual draft choices',()=>{
 const names=new Set();
 for(const c of cores){
  const tiers=dashForms[c.id].tiers;
  assert.deepEqual(tiers.map(t=>[t.key,t.at,t.enhance]),[['DASH',1,3],['E',4,7],['Q',8,11]]);
  for(const tier of tiers){
   assert.ok(tier.base&&tier.boost&&tier.name);
   names.add(tier.name);
  }
  for(const mode of [null,{wave:5}])for(const method of ['levelPerks','roomPerks']){
   const a=arena(c);
   a.survival=mode;
   for(let i=0;i<11;i++){
    const owned=a.equippedExclusives();
    const pool=a[method]().filter(p=>a.perkAvailable(p));
    const hand=rules.drawPerks(pool,3,()=>.31,owned);
    const next=hand.find(p=>rules.perkOwner(p.title)===c.id&&!owned.has(p.title));
    assert.ok(next,c.id+' '+method+' '+i);
    assert.ok(hand.some(p=>!rules.perkOwner(p.title)));
    rules.grantPerk(a.build,next);
    assert.equal(a.equippedExclusives().size,i+1,c.id+' '+next.title);
   }
   const last=a.build.pop();
   a.build.push('MARKET: '+a.build[0]);
   assert.equal(a.equippedExclusives().size,10);
   a.build.push('MARKET: '+last);
   assert.equal(a.equippedExclusives().size,11);
  }
 }
 assert.equal(names.size,cores.length*3);
});

test('level and room rewards use the selected core’s mastery effects from the Codex',()=>{
 for(const core of cores){
  const game=arena(core);
  for(const pool of [game.levelPerks(),game.roomPerks()]){
   for(const [title,key] of [['CORE SKILL MASTERY','eRank'],['ULTIMATE MASTERY','qRank']]){
    assert.equal(pool.find(p=>p.title===title)?.desc,coreTactics[core.id][key],core.name+' '+title);
   }
  }
 }
});

test('market stocks every eligible general reward once with a unique purchase ID',()=>{
 for(const core of cores){
  const a=arena(core);
  runInNewContext(runtimeFile('ui/market'),a);
  const items=a.marketItems();
  const titles=new Set(items.map(p=>p.title));
  assert.equal(titles.size,items.length);
  assert.equal(new Set(items.map(p=>p.id)).size,items.length);
  for(const p of [...a.levelPerks(),...a.roomPerks()]){
   if(!rules.perkOwner(p.title)&&a.perkAvailable(p))assert.ok(titles.has(p.title),core.id+' '+p.title);
  }
  for(const p of items){
   assert.ok(p.cost>0&&p.id&&typeof p.buy==='function',p.title);
   assert.ok(rules.supportsPerk(core.id,p.title));
  }
 }
});

test('market purchases share perk ranks and keep sold stock visible',()=>{
 const a=arena(cores.find(c=>c.id==='ember'));
 runInNewContext(runtimeFile('ui/market'),a);
 for(const title of ['HOMING GUIDANCE','ARMOR MATRIX','CORE SKILL MASTERY']){
  const item=a.marketItems().find(p=>p.title===title);
  const before=a.build.length;
  item.buy();
  assert.equal(a.build.length,before+1);
  assert.equal(item.rank(),1);
  assert.equal(a.perkRank(title),1);
  assert.ok(a.marketItems([item.id]).some(p=>p.id===item.id));
 }
 assert.ok(!a.marketItems().some(p=>p.title==='HOMING GUIDANCE'));
});
