import {signalEnding} from '../src/data/signals.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {runtimeFile} from './runtimeSource.js';
import {statusPanel} from '../src/ui/coreStatuses.js';
import {statusIcon} from '../src/ui/statusIcons.js';
import {elementLabel} from '../src/ui/elementSymbols.js';
import {cores,elements} from '../src/data/cores.js';
import {ascensions} from '../src/data/ascension.js';
import {coreTactics} from '../src/data/coreTactics.js';
import {coreDetails,coreIconInfo} from '../src/data/coreGuide.js';
import {PERKCODEXDATA,PERK_MAX_RANK} from '../src/data/perks.js';
import {perkOwner} from '../src/systems/perkRules.js';
import {dashForms} from '../src/systems/dashForms.js';
import {companions} from '../src/data/companions.js';
import {normalizeCompanionSave,getOwnedCompanions} from '../src/systems/companions.js';
import {allStoryScenes,corporateMemos,loreRecovery,withEvidence} from '../src/data/story.js';
import {worlds} from '../src/data/worlds.js';
import {voidWeapons} from '../src/data/voidWeapons.js';
import {BASE_ATK,getVoidWeapon,getOwnedVoidWeapons,MAX_VOID_WEAPON_REFINEMENT} from '../src/systems/voidWeapons.js';

function guide(){
  const a={elementLabel,cores,voidWeapons,getVoidWeapon,ascensions,coreTactics,coreDetails,coreIconInfo,BASE_ATK,PERKCODEXDATA,PERK_MAX_RANK,perkOwner,dashForms,
    developerMode:true,perkIcon:()=>'',saveData:{coreUpgrades:{atk:2}},reducedMotion:{matches:false}};
  runInNewContext([runtimeFile('progression/upgrades'),runtimeFile('ui/coreCodex'),
    'Object.assign(globalThis,{codexClips,coreUpgradeDefs})'].join('\n'),a);
  return a;
}

test('combat guides describe distances without screen units',()=>{
  const catalogs={cores,coreDetails,coreTactics,ascensions,dashForms,PERKCODEXDATA,companions,voidWeapons};
  const distance=/\d\s*(?:px|pixels?)\b/i;
  for(const [name,data] of Object.entries(catalogs)){
    assert.doesNotMatch(JSON.stringify(data),distance,name);
  }
  for(const core of cores){
    assert.doesNotMatch(statusPanel(core,[]).replace(/<[^>]+>/g,''),distance,core.id);
  }
});

test('combat tips and ability forms use enemy names for hostile targets',()=>{
  for(const core of cores){
    const tips=coreTactics[core.id],forms=dashForms[core.id].tiers;
    assert.doesNotMatch(JSON.stringify([tips,forms]),/\bships?\b/i,core.id);
  }
  assert.match(dashForms.nova.base,/nearby enemies/);
});

const asset=name=>readFileSync(new URL('../assets/codex/'+name,import.meta.url));
function checkDemo(file){
  const gif=asset(file+'.gif');
  assert.equal(gif.toString('ascii',0,6),'GIF89a',file);
  assert.equal(gif.readUInt16LE(6),288);
  assert.equal(gif.readUInt16LE(8),162);
  assert.ok(gif.length<525000,file);
  assert.equal(gif.at(-1),0x3b,file);
  assert.ok(!gif.includes('NETSCAPE2.0'),file+' must stop after a single play');
  assert.equal(asset(file+'.webp').toString('ascii',8,12),'WEBP',file);
}

test('each move and signature pairs a still with an on-demand GIF and matching combat guidance',()=>{
  const a=guide(),files=new Set();
  assert.deepEqual([...a.codexClips],['normal','passive','skill','ultimate','dash','weapon']);
  for(const c of cores){
    const {id}=c;
    for(const key of a.codexClips){
      const {name,effect,tip,file}=a.coreLesson(id,key);
      assert.ok(name&&effect.length>20&&tip.length>20,id+' '+key);
      if(key==='skill')assert.equal(name,coreDetails[id].skillName);
      if(key==='ultimate')assert.equal(name,coreDetails[id].ultimateName);
      if(key==='weapon'){
        const w=voidWeapons.find(w=>w.signatureCoreId===id);
        assert.equal(file,w.id);
        assert.equal(name,w.name);
        assert.equal(effect,getVoidWeapon(w.id,0).passive.description);
      }
      const html=a.codexFilm(c,key);
      const copy=html.match(/<p id="guideEffect">([\s\S]*?)<\/p>/)[1];
      assert.match(copy,/<span class="effect-value">[+−]?\d+(?:\.\d+)?%<\/span>/,id+' '+key);
      assert.equal(copy.replace(/<[^>]+>/g,''),effect);
      assert.ok(html.includes(tip)&&html.includes(name));
      assert.doesNotMatch(html,/undefined|NaN|<video|\.mp4|\.gif|posters\.webp/);
      const revision=file==='corvus-ultimate'?'?v=13':id==='corvus'?'?v=12':file==='blood-dividend'?'?v=2':'';
      assert.ok(html.includes('src="assets/codex/'+file+'.webp'+revision+'"'));
      assert.ok(html.includes('data-demo="'+file+'"'));
      checkDemo(file);
      files.add(file);
    }
  }
  assert.equal(files.size,6*cores.length);
});

test('every profile covers all five forms, both paths and all rank thresholds without mutating progress',()=>{
  const a=guide(),save=JSON.stringify(a.saveData);
  for(const {id} of cores){
    const evo=a.codexEvolution(id),spec=ascensions[id];
    assert.deepEqual([...evo.matchAll(/data-form="(\d)"/g)].map(m=>+m[1]),[0,1,2,3,4]);
    for(const t of [...spec.awakening,...spec.paths.flat(),...spec.final])assert.ok(evo.includes(spec.pathLabels?.[t]??t),t);
    const upgrades=a.codexUpgrades(id);
    for(const tier of dashForms[id].tiers){
      for(const text of [tier.name,tier.base,tier.boost,tier.at+' distinct',tier.enhance+' distinct'])assert.ok(upgrades.includes(text),text);
    }
    const perks=PERKCODEXDATA.filter(([title])=>perkOwner(title)===id&&PERK_MAX_RANK[title]);
    assert.equal(perks.length,11);
    for(const [,,desc] of perks)assert.ok(upgrades.includes(desc),id+' '+desc);
    for(const d of a.coreUpgradeDefs)assert.ok(upgrades.includes(d.name)&&upgrades.includes(d.desc));
    assert.match(upgrades,/Owned 2 \/ 20/);
    assert.doesNotMatch(evo+upgrades,/undefined|NaN/);
  }
  assert.equal(JSON.stringify(a.saveData),save);
});

function mockDemo(a){
  const images=[],timers=new Map();
  let sequence=0;
  Object.assign(a,{
    setTimeout(fn,delay){timers.set(++sequence,{fn,delay});return sequence;},
    clearTimeout(id){timers.delete(id);},
    document:{
      addEventListener(name,fn){this[name]=fn;},
      removeEventListener(name,fn){if(fn===this[name])delete this[name];},
      createElement(tag){
        assert.equal(tag,'img');
        return {removeAttribute(k){delete this[k];},remove(){this.removed=true;}};
      }
    }
  });
  function button(demo){
    const badge={};
    return {dataset:{demo,label:demo},querySelector:()=>badge,
      setAttribute(k,v){this[k]=v;},appendChild(img){images.push(img);}};
  }
  return {button,images,timers};
}

test('Corvus refreshes only the Nevermore demo and retains its other clips and evolution strip',()=>{
  const a=guide(),{button,images}=mockDemo(a);
  for(const key of a.codexClips){
    const {file}=a.coreLesson('corvus',key);
    const play=button(file);
    a.bindCodexDemo(play);
    play.onclick();
    assert.equal(images.at(-1).src,'assets/codex/'+file+'.gif?v='+(key==='ultimate'?13:12));
  }
  a.stopCodexVideo();
  assert.ok(a.codexEvolution('corvus').includes('assets/codex/corvus-forms.webp?v=6'));
});

test('stop, replay, retry and switching demos cancel loading images and release their timers',()=>{
  const a=guide(),{button,images,timers}=mockDemo(a);
  const first=button('stillpoint'),second=button('pale-orbit');
  a.bindCodexDemo(first);
  a.bindCodexDemo(second);
  assert.equal(images.length,0);
  first.onclick();
  assert.equal(images[0].src,'assets/codex/stillpoint.gif');
  second.onclick();
  assert.ok(images[0].removed&&!images[0].src&&!images[0].onload);
  images[1].onerror();
  assert.match(second['aria-label'],/^Retry/);
  assert.ok(images[1].removed);
  second.onclick();
  images[2].onload();
  assert.equal(timers.size,1);
  second.onclick();
  assert.ok(images[2].removed);
  assert.equal(timers.size,0);
  second.onclick();
  images[3].onload();
  const [timeout]=timers.values();
  assert.ok(timeout.delay>6500&&timeout.delay<8000);
  timeout.fn();
  assert.match(second['aria-label'],/^Replay/);
  assert.ok(images[3].removed&&!images[3].src);
  assert.equal(a.document.visibilitychange,undefined);
  first.onclick();
  a.document.hidden=true;
  a.document.visibilitychange();
  assert.ok(images[4].removed);
  assert.equal(a.document.visibilitychange,undefined);
  assert.equal(timers.size,0);
});

test('opening the Codex defaults to the core showcase and preserves direct links',()=>{
  const visited=[];
  const a={stopCodexVideo(){}};
  for(const section of ['Core','Perk','VoidWeapon','Companion'])a['show'+section+'Codex']=()=>visited.push(section);
  a.showStoryArchive=()=>visited.push('Story');
  const source=runtimeFile('ui/codex');
  runInNewContext(source.slice(0,source.indexOf('function addUnifiedCodexTabs')),a);
  a.showUnifiedCodex();
  for(const tab of ['perks','weapons','companions','story','cores'])a.showUnifiedCodex(tab);
  assert.deepEqual(visited,['Core','Perk','VoidWeapon','Companion','Story','Core']);
});

test('the roster stays static and only Evolutions offers form controls',()=>{
  const a=guide(),{button,images}=mockDemo(a);
  const node=(dataset={})=>({dataset,parentElement:{scrollWidth:0,clientWidth:0},style:{setProperty(){}},classList:{remove(){}},
    setAttribute(k,v){this[k]=String(v);}});
  const roster=cores.map(c=>node({guideCore:c.id}));
  const pages=['Overview','Abilities','Evolutions','Upgrades'].map(guidePage=>node({guidePage}));
  const clips=a.codexClips.map(guideClip=>node({guideClip}));
  let play;
  const panel={querySelector(){return play=button(this.innerHTML.match(/data-demo="([^"]+)"/)[1]);}};
  const body={querySelector:()=>panel,querySelectorAll:()=>clips};
  const root={...node(),querySelector:()=>body,
    querySelectorAll:s=>s==='[data-guide-core]'?roster:pages};
  const modal={querySelector:()=>root};
  let section;
  Object.assign(a,{state:'start',syncScreenGraphics(){},guidePortrait:null,isCoreUnlocked:()=>false,coreUnlockMessage:()=>'LOCKED',
    $:id=>id==='modal'?modal:node(),addUnifiedCodexTabs:t=>section=t,
    abilityIcon:()=>'',itemIcon:()=>'',icon:()=>''});
  a.showCoreCodex();
  assert.equal(section,'cores');
  assert.equal(pages[0]['aria-pressed'],'true');
  assert.match(body.innerHTML,/LOCKED/);
  assert.match(body.innerHTML,/EMBER CORE/);
  assert.match(body.innerHTML,/data-signature/);
  assert.match(body.innerHTML,/Base stats/);
  assert.doesNotMatch(body.innerHTML,/<canvas|\.gif|data-demo|data-form=|guide-forms/);
  assert.match(body.innerHTML,/id="guidePortrait" class="guide-art" data-tier="0"/);
  assert.equal((modal.innerHTML.match(/class="guide-portrait"/g)||[]).length,cores.length);
  assert.doesNotMatch(modal.innerHTML,/<canvas|\.gif/);
  assert.ok(asset('roster.webp').length<100000);
  const selectClip=i=>body.onclick({target:{closest:()=>clips[i]}});
  pages[1].onclick();
  assert.match(panel.innerHTML,/ember-normal.webp/);
  selectClip(3);
  assert.equal(images.length,0);
  play.onclick();
  assert.equal(images[0].src,'assets/codex/ember-ultimate.gif');
  roster[cores.findIndex(c=>c.id==='nova')].onclick();
  assert.ok(images[0].removed);
  assert.equal(clips[3]['aria-pressed'],'true');
  play.onclick();
  assert.equal(images[1].src,'assets/codex/nova-ultimate.gif');
  selectClip(5);
  assert.ok(images[1].removed);
  roster[2].onclick();
  assert.equal(clips[5]['aria-pressed'],'true');
  play.onclick();
  assert.equal(images[2].src,'assets/codex/thunderclap-protocol.gif');
  pages[2].onclick();
  assert.ok(images[2].removed);
  assert.match(body.innerHTML,/data-tier="1"/);
  assert.match(body.innerHTML,/data-form="4"/);
  pages[0].onclick();
  assert.match(body.innerHTML,/data-tier="0"/);
  assert.doesNotMatch(body.innerHTML,/data-form=|guide-forms|data-stage=/);
  pages[2].onclick();
  for(const [i,c] of cores.entries()){
    roster[i].onclick();
    assert.doesNotMatch(body.innerHTML,/<canvas|\.gif/);
    assert.ok(body.innerHTML.includes(c.id+'-forms.webp'));
    assert.equal(asset(c.id+'-forms.webp').toString('ascii',8,12),'WEBP');
  }
  assert.equal(images.length,3);
  pages[3].onclick();
  assert.ok(body.innerHTML.includes(dashForms.nova.name));
});

test('registry demos respect discovery and a filter change releases the previous GIF',()=>{
  const a=guide(),{button,images}=mockDemo(a);
  const modal={classList:{remove(){}},querySelectorAll:()=>[],querySelector:()=>grid};
  const source=runtimeFile('ui/codex');
  Object.assign(a,{state:'start',$:()=>modal,sfx(){},itemIcon:()=>'',weaponStatMarkup:()=>'',
    getOwnedVoidWeapons,MAX_VOID_WEAPON_REFINEMENT});
  runInNewContext(source,a);
  a.addUnifiedCodexTabs=()=>{};
  let grid;
  function render(){
    a.showVoidWeaponCodex();
    const cards=[];
    for(const article of modal.innerHTML.split('<article ').slice(1)){
      if(!article.includes('is-discovered'))continue;
      const title=article.match(/<h3>(.*?)<\/h3>/)[1];
      const card={querySelector(selector){
        if(selector==='h3')return {textContent:title};
        if(selector==='[data-demo]')return card.play;
        assert.ok(article.includes(selector.slice(1)));
        return {insertAdjacentHTML(_,html){
          assert.ok(!card.play);
          assert.doesNotMatch(html,/\.gif|<video/);
          card.play=button(html.match(/data-demo="([^"]+)"/)[1]);
        }};
      }};
      cards.push(card);
    }
    grid={dataset:{},insertAdjacentHTML(){},querySelectorAll:selector=>{
      assert.equal(selector,'.is-discovered');
      return cards;
    }};
    a.mountWeaponDemos(modal);
    a.mountWeaponDemos(modal);
    return cards;
  }
  assert.equal(render().length,0);
  for(const w of voidWeapons)assert.ok(!modal.innerHTML.includes(w.name));
  assert.equal((modal.innerHTML.match(/data-record=/g)||[]).length,voidWeapons.length);
  a.saveData.voidWeaponInventory=Object.fromEntries(voidWeapons.map(w=>[w.id,1]));
  const cards=render();
  assert.equal(images.length,0);
  assert.equal(cards.length,voidWeapons.length);
  for(const [i,w] of voidWeapons.entries()){
    checkDemo(w.id);
    cards[i].play.onclick();
    const revision=w.id==='funeral-eclipse'?'?v=12':w.id==='blood-dividend'?'?v=2':'';
    assert.equal(images[i].src,'assets/codex/'+w.id+'.gif'+revision);
    if(i>0)assert.ok(images[i-1].removed);
  }
  a.saveData.voidWeaponInventory={'pale-orbit':1};
  const [remaining]=render();
  assert.ok(images.at(-1).removed);
  assert.equal(remaining.play.dataset.demo,'pale-orbit');
});

test('companion records hide unrecruited kits and identify the equipped companion without changing the save',()=>{
  const a=guide(),modal={classList:{remove(){}}};
  Object.assign(a,{state:'start',$:()=>modal,sfx(){},companions,normalizeCompanionSave,getOwnedCompanions,
    itemIcon:(item,hidden)=>hidden?'lock':item.name});
  runInNewContext(runtimeFile('ui/codex'),a);
  a.addUnifiedCodexTabs=()=>{};
  a.showCompanionCodex();
  assert.match(modal.innerHTML,/Clear Sector 1, Room 10/);
  for(const c of companions)assert.ok(!modal.innerHTML.includes(c.name));
  const c=companions[1];
  a.saveData={companionInventory:{[c.id]:2},equippedCompanionId:c.id,companionSystemUnlocked:true};
  const original=structuredClone(a.saveData);
  a.showCompanionCodex();
  assert.equal((modal.innerHTML.match(/is-discovered/g)||[]).length,1);
  assert.ok(modal.innerHTML.includes(elementLabel(c.element)));
  for(const text of [c.name,c.epithet,c.visual,c.basicAttack.name,c.passive.name,c.signature.name,'Owned ×2','Currently equipped']){
    assert.ok(modal.innerHTML.includes(text),text);
  }
  assert.deepEqual(a.saveData,original);
});

test('Story only lists recovered documents and returns to Transmissions after a replay',()=>{
  const a=guide(),scene=allStoryScenes[0],memo=corporateMemos[0];
  const replay={dataset:{replayScene:scene.id},focus(){this.focused=true;}};
  const recovery={dataset:{replayMemo:memo.id},focus(){this.focused=true;}};
  const modal={classList:{remove(){}},querySelectorAll:s=>s==='[data-replay-scene]'?[replay]:s==='[data-replay-memo]'?[recovery]:[]};
  const storyProgress={seenScenes:[scene.id],recoveredFiles:[memo.id]};
  Object.assign(a,{state:'start',$:()=>modal,allStoryScenes,corporateMemos,signalEnding,worlds,loreRecovery,withEvidence,
    saveData:{storyProgress},narrative:{replay(s,done){assert.equal(s.id,scene.id);done();}}});
  runInNewContext(runtimeFile('ui/codex'),a);
  a.addUnifiedCodexTabs=()=>{};
  a.showStoryArchive();
  assert.equal((modal.innerHTML.match(/class="report"/g)||[]).length,worlds.length);
  assert.equal((modal.innerHTML.match(/data-replay-scene=/g)||[]).length,1);
  assert.equal((modal.innerHTML.match(/class="memo"/g)||[]).length,1);
  assert.ok(modal.innerHTML.includes(memo.code));
  assert.ok(!modal.innerHTML.includes(corporateMemos[1].code));
  replay.onclick();
  assert.ok(replay.focused);
  assert.match(modal.innerHTML,/data-folder="transmissions" aria-pressed="true"/);
  a.narrative.replay=(s,done)=>{assert.deepEqual(s,loreRecovery(memo));done();};
  recovery.onclick();
  assert.ok(recovery.focused);
  assert.match(modal.innerHTML,/data-folder="memos" aria-pressed="true"/);
});

test('Core Loadout and Codex give the same effects, names and energy cost for every core',()=>{
  const a=guide();
  for(const {id} of cores){
    const rows=coreIconInfo[id].a;
    assert.equal(rows.length,4);
    assert.equal(rows[0][1],'BASIC ATTACK');
    for(const [index,key] of ['normal','passive','skill','ultimate'].entries()){
      const [,label,copy]=rows[index];
      const lesson=a.coreLesson(id,key);
      assert.equal(copy,(key==='ultimate'?'100 energy · ':'')+lesson.effect,id+' '+key);
      if(index>=2)assert.ok(label.endsWith(lesson.name.toUpperCase()),id+' '+label);
      assert.doesNotMatch(copy+' '+lesson.tip,/normal attack|auto.attack|this (clip|drill)|as shown here|undefined/i);
    }
  }
});

test('all core summaries separate the status line and fixed damage uses starting ATK for comparison',()=>{
  const guideUI=guide();
  let comparisons=0;
  for(const {id,desc,dmg} of cores){
    assert.match(desc,/%.*\n[^\n]+: /,id);
    for(const key of ['normal','passive','skill','ultimate','dash','weapon']){
      const {effect}=guideUI.coreLesson(id,key);
      if(key!=='passive')assert.match(effect,/\n[^\n]+: /,id+' '+key);
      for(const [,flat,ratio] of effect.matchAll(/([\d.]+) DMG \(≈([\d.]+)% of base ATK\)/g)){
        assert.equal(ratio,(100*Number(flat)/(BASE_ATK*dmg)).toFixed(1),id+' '+key);
        comparisons++;
      }
    }
  }
  assert.ok(comparisons>=6);
  assert.match(coreDetails.ember.normal,/100% ATK.*\nBurn: Deals 60% ATK per second for 2.4s, at least 8 DMG/);
  assert.match(coreDetails.elemental.skill,/\nFire: Applies 2 Burn stacks for 3.8s. Each deals 72% ATK/);
  assert.match(coreDetails.vengeance.normal,/\nBleed: Deals 26% ATK per second for 3s/);
  assert.match(coreDetails.nature.skill,/\nSupport drone: .*3 HP every 1.5s/);
  assert.match(coreDetails.vengeance.skill,/39% of Max HP for 12s/);
});

test('companions share the element names and symbols of their matching cores',()=>{
  const a=guide(),art=new Set();
  for(const c of cores)assert.ok(a.guideIdentity(c).includes(elementLabel(coreDetails[c.id].element)));
  for(const {name} of elements){
    const label=elementLabel(name);
    assert.match(label,/<svg aria-hidden="true"/);
    assert.ok(label.includes('</svg>'+(name==='PRISM'?'SPECTRUM':name)+'</span>'));
    const shape=label.match(/<path .*?d="([^"]+)"/)[1];
    assert.ok(!art.has(shape),name);
    art.add(shape);
  }
  const matches={solace:'remielle',ruin:'corvus',bastion:'nature',echo:'elemental',siren:'nova'};
  for(const {id,element} of companions){
    assert.ok(elements.some(e=>e.name.toLowerCase()===element),id);
    assert.equal(elementLabel(element),elementLabel(coreDetails[matches[id]].element),id);
  }
  assert.equal(elementLabel('<script>'),'None');
});

test('every guide tier has a bounded animated WebP and a static sheet',()=>{
 for(const {id} of cores){
  assert.ok(readFileSync('assets/codex/'+id+'-forms.webp').length);
  for(let tier=0;tier<5;tier++){
   const file='assets/codex/portraits/'+id+'-'+tier+'.webp';
   const data=readFileSync(file);
   assert.equal(data.toString('ascii',8,16),'WEBPVP8X',file);
   assert.ok(data[20]&2,file);
   assert.equal(data.readUIntLE(24,3)+1,128,file);
   assert.equal(data.readUIntLE(27,3)+1,128,file);
   assert.ok(data.includes('ANIM')&&data.includes('ANMF')&&data.length<500000,file);
  }
 }
});


test('Lumine stays brighter than Spectrum across the loadout and HUD',()=>{
 function accent(id,element,status){
  const color=cores.find(c=>c.id===id).color;
  assert.equal(elements.find(e=>e.name===element).color,color);
  assert.equal(voidWeapons.find(w=>w.signatureCoreId===id).color,color);
  assert.equal(dashForms[id].color,color);
  assert.ok(elementLabel(element).includes('color:'+color));
  assert.ok(statusIcon(status).includes('color:'+color));
  return color.slice(1).match(/../g).map(pair=>parseInt(pair,16)/255);
 }
 function light(rgb){
  const [r,g,b]=rgb.map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
  return .2126*r+.7152*g+.0722*b;
 }
 const dawn=accent('remielle','LUMINE','lumine'),prism=accent('elemental','PRISM','converge');
 assert.ok(light(dawn)>.85&&light(dawn)>2*light(prism));
 assert.ok(dawn[0]>dawn[2]&&prism[2]>prism[0]);
 assert.equal(elementLabel('prism'),elementLabel('spectrum'));
});
