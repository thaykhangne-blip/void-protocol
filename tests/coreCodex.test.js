import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {runtimeFile} from './runtimeSource.js';
import {cores} from '../src/data/cores.js';
import {ascensions} from '../src/data/ascension.js';
import {coreTactics} from '../src/data/coreTactics.js';
import {coreDetails,coreIconInfo} from '../src/data/coreGuide.js';
import {PERKCODEXDATA,PERK_MAX_RANK} from '../src/data/perks.js';
import {perkOwner} from '../src/systems/perkRules.js';
import {dashForms} from '../src/systems/dashForms.js';
import {BASE_ATK} from '../src/systems/voidWeapons.js';

function guide(){
  const hud=runtimeFile('ui/combatHud');
  const a={cores,ascensions,coreTactics,coreDetails,coreIconInfo,BASE_ATK,PERKCODEXDATA,PERK_MAX_RANK,perkOwner,dashForms,
    perkIcon:()=>'',saveData:{coreUpgrades:{atk:2}},reducedMotion:{matches:false}};
  runInNewContext([hud.slice(hud.indexOf('const skillNames'),hud.indexOf('const unavailableTimers')),
    runtimeFile('progression/upgrades'),runtimeFile('ui/coreCodex'),
    'Object.assign(globalThis,{codexClips,skillNames,ultimateNames,coreUpgradeDefs})'].join('\n'),a);
  return a;
}

test('every guide entry pairs ability text and a tactical cue with its own fast-start movie',()=>{
  const a=guide(),positions=new Set(),movies=new Set();
  const asset=name=>readFileSync(new URL('../assets/codex/'+name,import.meta.url));
  assert.equal(asset('posters.webp').toString('ascii',8,12),'WEBP');
  assert.deepEqual([...a.codexClips],['normal','passive','skill','ultimate','dash']);
  for(const c of cores){
    const {id}=c;
    for(const key of a.codexClips){
      const {name,effect,tip}=a.coreLesson(id,key);
      assert.ok(name&&effect.length>20&&tip.length>20,id+' '+key);
      if(key==='skill')assert.equal(name,a.skillNames[id]);
      if(key==='ultimate')assert.equal(name,a.ultimateNames[id]);
      const html=a.codexFilm(c,key);
      assert.ok(html.includes(effect)&&html.includes(tip)&&html.includes(name));
      assert.doesNotMatch(html,/undefined|NaN|<video|\.mp4/);
      positions.add(html.match(/background-position:([^"]+)/)[1]);
      const file=asset(id+'-'+key+'.mp4');
      assert.equal(file.toString('ascii',4,8),'ftyp');
      assert.ok(file.indexOf('moov')>0&&file.indexOf('moov')<file.indexOf('mdat'));
      assert.ok(file.includes('avc1')&&file.includes('vide')&&!file.includes('soun'));
      movies.add(file.subarray(-2048).toString('base64'));
    }
  }
  assert.equal(positions.size,40);
  assert.equal(movies.size,40);
});

test('every profile covers all five forms, both paths and all rank thresholds without mutating progress',()=>{
  const a=guide(),save=JSON.stringify(a.saveData);
  for(const {id} of cores){
    const evo=a.codexEvolution(id),spec=ascensions[id];
    assert.deepEqual([...evo.matchAll(/data-form="(\d)"/g)].map(m=>+m[1]),[0,1,2,3,4]);
    for(const t of [...spec.awakening,...spec.paths.flat(),...spec.final])assert.ok(evo.includes(t),t);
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

test('the live guide keeps the chosen move across cores and frees its movie on navigation',()=>{
  const a=guide(),painted=[],played=[];
  const node=(dataset={})=>({dataset,style:{setProperty(){}},classList:{remove(){}},
    setAttribute(k,v){this[k]=String(v);},querySelector:()=>({})});
  const roster=cores.map(c=>node({guideCore:c.id}));
  const pages=['Abilities','Evolutions','Upgrades'].map(guidePage=>node({guidePage}));
  const clips=a.codexClips.map(guideClip=>node({guideClip}));
  const heading=node(),play=node(),screen={replaceChildren(video){this.video=video;}};
  const panel={querySelector:s=>s==='.guide-play'?play:screen};
  const body={querySelector:()=>panel,querySelectorAll:s=>s==='[data-form]'?
    Array.from({length:5},(_,form)=>node({form})):clips};
  const root={...node(),querySelector:s=>s==='.guide-heading'?heading:body,
    querySelectorAll:s=>s==='[data-guide-core]'?roster:pages};
  const modal={querySelector:()=>root};
  let section;
  Object.assign(a,{state:'start',coreMedia:{},isCoreUnlocked:()=>false,coreUnlockMessage:()=>'LOCKED',
    $:id=>id==='modal'?modal:id==='coreFilm'?screen.video:node(),addUnifiedCodexTabs:t=>section=t,
    abilityIcon:()=>'',icon:()=>'',paintEvolution:(_,media,id,tier)=>painted.push([id,tier]),
    document:{createElement:tag=>{
      assert.equal(tag,'video');
      return {...node(),focus(){},play(){played.push(this.src);return Promise.resolve();},
        pause(){this.paused=true;},removeAttribute(k){delete this[k];},load(){this.unloaded=true;}};
    }}});
  a.showCoreCodex();
  assert.equal(section,'cores');
  assert.match(heading.innerHTML,/LOCKED/);
  clips[3].onclick();
  assert.equal(played.length,0);
  play.onclick();
  const first=screen.video;
  assert.ok(first.controls&&first.playsInline&&first.muted&&first.loop);
  roster[7].onclick();
  assert.ok(first.paused&&first.unloaded&&!first.src);
  assert.equal(clips[3]['aria-pressed'],'true');
  a.reducedMotion.matches=true;
  play.onclick();
  assert.equal(screen.video.loop,false);
  assert.deepEqual(played,['assets/codex/ember-ultimate.mp4','assets/codex/nova-ultimate.mp4']);
  pages[1].onclick();
  assert.ok(screen.video.paused&&screen.video.unloaded);
  assert.deepEqual(painted.slice(-5),[0,1,2,3,4].map(i=>['nova',i]));
  pages[2].onclick();
  assert.ok(body.innerHTML.includes(dashForms.nova.name));
});
