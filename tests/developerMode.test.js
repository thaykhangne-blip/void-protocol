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
import {buyDeliveries,chartCourse,deliveryCost} from '../src/systems/deliveries.js';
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

test('dev checkpoints and run rewards only last in memory, including Survival writes during exit',()=>{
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

// Exercise the real shop buttons, stopping at the first frame of the reveal.
function pull(a,count,...rolls){
  let result;
  Object.assign(a,{
    deliveryCost,deliveryPanel:()=>'',setupDeliveryPreview:()=>{},
    buyDeliveries:(profile,n,free)=>buyDeliveries(profile,n,free,()=>rolls.shift()??.99),
    showDeliveryResults:rewards=>{result=rewards;}
  });
  a.$('modal').querySelectorAll=()=>[];
  a.showCoreUpgradeSystem(()=>{});
  a.$(count===1?'buyMysteryOne':'buyMysteryTen').onclick();
  return result;
}

test('free pulls save real copies before reveal and leave dev unlocks, ranks and runs behind',()=>{
  const storage=new Map(),a=session(storage),regular=a.snapshot().profile;
  regular.coreCurrency=17;
  regular.campaignCheckpoint={room:3};
  regular.voidWeaponPity=59;
  regular.voidWeaponNextLegendarySignature=true;
  a.persist();
  a.enableDeveloperMode();
  a.showSettings('start');
  a.$('maxDeveloperRanks').onclick();
  const dev=a.snapshot().profile;
  dev.campaignCheckpoint.room=12;
  dev.coreCurrency+=900;
  dev.deliveryCourse=chartCourse(null,'funeral-eclipse');
  const [first]=pull(a,1,0);
  assert.equal(first.weaponId,'funeral-eclipse');
  assert.equal(first.isNew,true);
  assert.equal(first.convertedFragments,0);
  assert.equal(dev.voidWeaponNextLegendarySignature,false);
  assert.equal(dev.voidWeaponPity,0);
  assert.equal(dev.voidWeaponRefinements['funeral-eclipse'],MAX_VOID_WEAPON_REFINEMENT);
  const saved=JSON.parse(storage.get(SAVE_KEY));
  assert.deepEqual(saved,{...regular,coreShards:{ember:10},voidWeaponInventory:{'funeral-eclipse':1},
    deliveryCourse:{itemId:'funeral-eclipse',guaranteed:false},
    voidWeaponPity:0,voidWeaponNextLegendarySignature:false});
  const [second]=pull(a,1,0);
  assert.equal(second.isNew,false);
  a.persist();
  a.$('developerModeToggle').onclick();
  assert.ok(a.reload);
  const restored=session(storage).snapshot().profile;
  assert.equal(restored.voidWeaponInventory['funeral-eclipse'],2);
  assert.equal(restored.coreCurrency,17);
  assert.equal(restored.unlockedWorlds,1);
  assert.equal(restored.campaignCheckpoint.room,3);
});

test('free ten-pulls preserve fragments, pity and a missed course through reload into paid play',()=>{
  const storage=new Map(),a=session(storage);
  const regular=a.snapshot().profile;
  regular.coreCurrency=50;
  regular.deliveryCourse=chartCourse(null,'solace');
  a.persist();
  a.enableDeveloperMode();
  const rewards=pull(a,10,.03,0,0);
  assert.equal(rewards.length,10);
  assert.equal(rewards[0].courseResult,'miss');
  const dev=a.snapshot().profile;
  assert.equal(dev.deliveryCourse.guaranteed,true);
  assert.equal(dev.voidWeaponPity,9);
  assert.equal(dev.coreCurrency,500);
  const b=session(storage),restored=b.snapshot().profile;
  assert.equal(restored.voidWeaponInventory[rewards[0].weaponId],1);
  assert.equal(restored.coreCurrency,500);
  assert.equal(restored.voidWeaponPity,9);
  assert.equal(restored.deliveryCourse.guaranteed,true);
  const [hit]=pull(b,1,.04);
  assert.equal(hit.courseResult,'guaranteed');
  assert.equal(hit.companionId,'solace');
  const after=session(storage).snapshot().profile;
  assert.deepEqual(after.companionInventory,{solace:1});
  assert.equal(after.deliveryCourse.guaranteed,false);
  assert.equal(after.coreCurrency,0);
});

test('dev duplicates only convert after the regular collection fills up',()=>{
  const storage=new Map(),a=session(storage),regular=a.snapshot().profile;
  regular.companionInventory.solace=MAX_COMPANION_COPIES-1;
  regular.deliveryCourse=chartCourse(null,'solace');
  a.persist();
  a.enableDeveloperMode();
  const [copy,extra]=pull(a,10,0,0);
  assert.equal(copy.convertedFragments,0);
  assert.equal(extra.convertedFragments,50);
  const restored=session(storage).snapshot().profile;
  assert.deepEqual(restored.companionInventory,{solace:MAX_COMPANION_COPIES});
  assert.equal(restored.coreCurrency,450);
  assert.equal(restored.companionSystemUnlocked,false);
});

test('a failed dev pull cannot reveal an unsaved prize or advance the banner',()=>{
  const storage=new Map(),a=session(storage);
  a.enableDeveloperMode();
  const original=storage.get(SAVE_KEY);
  const before=structuredClone(a.snapshot().profile);
  a.localStorage.setItem=()=>{throw Error('storage full');};
  assert.equal(pull(a,1),undefined);
  assert.match(a.$('pullStatus').textContent,/Pull canceled/);
  a.localStorage.getItem=()=>{throw Error('unavailable');};
  assert.equal(pull(a,10),undefined);
  assert.equal(storage.get(SAVE_KEY),original);
  assert.deepEqual(a.snapshot().profile,before);
});
