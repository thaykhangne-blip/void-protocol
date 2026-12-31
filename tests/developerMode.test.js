import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {runtimeFile} from './runtimeSource.js';
import {cores} from '../src/data/cores.js';
import {worlds} from '../src/data/worlds.js';
import {companions} from '../src/data/companions.js';
import {voidWeapons} from '../src/data/voidWeapons.js';
import {allStoryScenes,corporateMemos} from '../src/data/story.js';
import {loadProfile,SAVE_KEY} from '../src/systems/profile.js';
import {MAX_COMPANION_COPIES,equipCompanion} from '../src/systems/companions.js';
import {MAX_VOID_WEAPON_REFINEMENT,normalizeVoidWeaponSave,equipVoidWeapon,refineVoidWeapon} from '../src/systems/voidWeapons.js';
import {readSurvival,survivalKey} from '../src/modes/survival.js';

function session(storage=new Map()){
  const nodes={},noop=()=>{};
  const env={SAVE_KEY,loadProfile:()=>loadProfile(()=>storage.get(SAVE_KEY)),
    survivalKey,readSurvival,worlds,cores,companions,voidWeapons,allStoryScenes,corporateMemos,
    MAX_COMPANION_COPIES,MAX_VOID_WEAPON_REFINEMENT,normalizeVoidWeaponSave,structuredClone,
    localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
    TextEncoder,window:{crypto:globalThis.crypto,addEventListener:noop,location:{reload:()=>env.reload=true}},
    $:id=>nodes[id]??={classList:{remove:noop},setAttribute:noop,addEventListener:noop,focus:noop},
    createNarrativeSystem:noop,renderDeck:(_,html)=>env.html=html,menuHeading:noop,sfx:noop,
    icon:()=>'',perkIcon:()=>'',notify:noop};
  const source=['profile','storage','campaign/worlds','progression/upgrades','survival/run','ui/settings','ui/deliveries'];
  runInNewContext(source.map(runtimeFile).join('\n')+
    '\nthis.snapshot=()=>({profile:saveData,active:developerMode,survivalData,coreUpgradeDefs})',env);
  return env;
}

test('developer access opens every world, difficulty, core, training roster, archive and loadout',()=>{
  const a=session();
  assert.equal(a.hardModeUnlocked(),false);
  assert.equal(a.isCoreUnlocked('corvus'),false);
  assert.equal(a.isCoreUnlocked('nova'),false);
  const normal=a.snapshot().profile;
  const id=voidWeapons[0].id;
  normal.voidWeaponInventory[id]=2;
  normal.voidWeaponRefinements[id]=4;
  a.enableDeveloperMode();
  const {profile:p}=a.snapshot();
  assert.ok(cores.every(c=>a.isCoreUnlocked(c.id)));
  assert.equal(p.unlockedWorlds,worlds.length);
  assert.ok(a.hardModeUnlocked());
  assert.deepEqual(p.bestRooms,normal.bestRooms);
  assert.deepEqual(p.storyProgress.seenScenes,allStoryScenes.map(s=>s.id));
  assert.deepEqual(p.storyProgress.recoveredFiles,corporateMemos.map(m=>m.id));
  for(const c of companions)assert.equal(equipCompanion(p,c.id).saveData.equippedCompanionId,c.id);
  assert.equal(p.voidWeaponRefinements[id],4);
  for(const weapon of voidWeapons){
    const target=weapon.signatureCoreId||'ember';
    let data=equipVoidWeapon(p,target,weapon.id).saveData;
    assert.equal(data.equippedVoidWeapons[target],weapon.id);
    for(let rank=data.voidWeaponRefinements[weapon.id];rank<MAX_VOID_WEAPON_REFINEMENT;rank++){
      const result=refineVoidWeapon(data,weapon.id);
      assert.ok(result.refined);
      data=result.saveData;
    }
    assert.equal(data.voidWeaponRefinements[weapon.id],MAX_VOID_WEAPON_REFINEMENT);
  }
  assert.match(a.shopUpgradeCards(),/UPGRADE · FREE/);
  assert.equal(p.coreCurrency,0);
  a.showSettings('start');
  a.$('maxDeveloperRanks').onclick();
  for(const {id,max} of a.snapshot().coreUpgradeDefs)assert.equal(p.coreUpgrades[id],max);
  for(const {id} of voidWeapons)assert.equal(p.voidWeaponRefinements[id],MAX_VOID_WEAPON_REFINEMENT);
  assert.deepEqual(normal.coreUpgrades,{});
  assert.equal(normal.voidWeaponRefinements[id],4);
});

test('dev checkpoints and rewards only last in memory, including Survival writes during exit',()=>{
  const storage=new Map(),a=session(storage);
  a.snapshot().profile.coreCurrency=17;
  a.persist();
  a.storeSurvival({bestScore:29});
  const saved=new Map(storage);
  a.enableDeveloperMode();
  a.setWorldHardMode(worlds.length-1,true);
  const p=a.snapshot().profile;
  p.campaignCheckpoint={room:12};
  p.coreCurrency+=100;
  assert.ok(a.persist());
  assert.ok(a.storeSurvival({bestScore:1000}));
  assert.equal(a.snapshot().survivalData.bestScore,1000);
  a.showSettings('paused');
  a.$('developerModeToggle').onclick();
  assert.ok(a.reload);
  a.storeSurvival({bestScore:1001});
  assert.deepEqual(storage,saved);
  const restored=session(storage).snapshot();
  assert.equal(restored.active,false);
  assert.equal(restored.profile.unlockedWorlds,1);
  assert.equal(restored.profile.coreCurrency,17);
  assert.deepEqual(restored.profile.companionInventory,{});
  assert.deepEqual(restored.profile.voidWeaponInventory,{});
});

test('a rejected password keeps normal mode, costs and unlocks intact',async()=>{
  const a=session();
  a.showSettings('start');
  assert.doesNotMatch(a.html,/maxDeveloperRanks/);
  a.$('developerPassword').value='invalid test input';
  await a.$('developerPasswordSubmit').onclick();
  assert.equal(a.$('developerPasswordError').textContent,'Incorrect password.');
  assert.equal(a.snapshot().active,false);
  assert.doesNotMatch(a.shopUpgradeCards(),/FREE/);
  assert.equal(a.isCoreUnlocked('nova'),false);
});
