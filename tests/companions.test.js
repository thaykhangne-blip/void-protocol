import {runtimeSource,runtimeFile} from './runtimeSource.js';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';
import { companions, COMPANION_BY_ID, MAX_EQUIPPED_COMPANIONS } from '../src/data/companions.js';
import {
  equipCompanion,
  getCompanion,
  createCompanionCombatState,
  getCompanionDamageAmplification,
  getCompanionExecutionDamage,
  isCompanionExecuteTarget,
  getEquippedCompanion,
  getOwnedCompanions,
  grantCompanion,
  normalizeCompanionSave,
  unequipCompanion,
  unlockCompanionSystemAfterClear
} from '../src/systems/companions.js';
import { resolveVoidWeaponMilestoneReward } from '../src/systems/voidWeapons.js';

const baseSave = () => ({
  coreCurrency: 0,
  voidWeaponInventory: {},
  voidWeaponRefinements: {},
  equippedVoidWeapons: {},
  voidWeaponClaims: [],
  pendingVoidWeaponRewards: [],
  companionInventory: {},
  equippedCompanionId: null,
  companionSystemUnlocked: false
});

test('Companion registry contains four distinct five-star legendary Companions', () => {
  assert.deepEqual(companions.map(companion => companion.id), ['solace', 'ruin', 'bastion', 'echo', 'siren']);
  assert.equal(new Set(companions.map(companion => companion.id)).size, 5);
  for (const companion of companions) {
    assert.equal(companion.rarity, 'legendary');
    assert.equal(companion.stars, 5);
    assert.ok(companion.basicAttack && companion.passive && companion.signature);
    assert.equal(COMPANION_BY_ID[companion.id], companion);
  }
  const echo = COMPANION_BY_ID.echo;
  assert.equal(echo.basicAttack.id, 'sonic-pulse');
  assert.equal(echo.basicAttack.markDuration, 4);
  assert.equal(echo.basicAttack.markDamageTakenRatio, 0.10);
  assert.equal(echo.passive.attackThreshold, 10);
  assert.equal(echo.passive.burstDamageRatio, 2);
  assert.equal(echo.signature.damageBonusRatio, 0.15);
  assert.equal(echo.signature.duration, 4);
  assert.equal(MAX_EQUIPPED_COMPANIONS, 1);
});

test('legacy saves normalize Companion fields safely and preserve unrelated data', () => {
  const normalized = normalizeCompanionSave({ coreCurrency: 42, unlockedWorlds: 1 });
  assert.deepEqual(normalized.companionInventory, {});
  assert.equal(normalized.equippedCompanionId, null);
  assert.equal(normalized.companionSystemUnlocked, false);
  assert.equal(normalized.coreCurrency, 42);
});

test('Companion inventory normalization rejects unknown IDs and invalid counts', () => {
  const normalized = normalizeCompanionSave({
    companionInventory: { solace: 2.9, ruin: '1', unknown: 9, bastion: -2 },
    equippedCompanionId: 'unknown'
  });
  assert.deepEqual(normalized.companionInventory, { solace: 2, ruin: 1 });
  assert.equal(normalized.equippedCompanionId, null);
});

test('granting a Companion adds owned copies and rejects invalid IDs', () => {
  const first = grantCompanion(baseSave(), 'solace');
  assert.equal(first.granted, true);
  assert.equal(first.saveData.companionInventory.solace, 1);
  const second = grantCompanion(first.saveData, 'solace', 2);
  assert.equal(second.saveData.companionInventory.solace, 3);
  assert.equal(grantCompanion(second.saveData, 'not-real').granted, false);
});

test('Companion system unlocks only after clearing room 10 of World 1 (zero-based ID 0)', () => {
  const untouched = unlockCompanionSystemAfterClear(baseSave(), 1, 10);
  assert.equal(untouched.unlocked, false);
  assert.equal(unlockCompanionSystemAfterClear(baseSave(), 0, 9).unlocked, false);
  const unlocked = unlockCompanionSystemAfterClear(baseSave(), 0, 10);
  assert.equal(unlocked.unlocked, true);
  assert.equal(unlocked.newlyUnlocked, true);
  assert.equal(unlockCompanionSystemAfterClear(unlocked.saveData, 0, 10).newlyUnlocked, false);
});

test('equipping requires unlock and ownership, and only one slot is exposed', () => {
  const owned = grantCompanion(baseSave(), 'ruin').saveData;
  assert.equal(equipCompanion(owned, 'ruin').reason, 'system-locked');
  const unlocked = unlockCompanionSystemAfterClear(owned, 0, 10).saveData;
  const equipped = equipCompanion(unlocked, 'ruin');
  assert.equal(equipped.equipped, true);
  assert.equal(equipped.slotCount, 1);
  assert.equal(getEquippedCompanion(equipped.saveData).id, 'ruin');
  assert.equal(getCompanion('solace').id, 'solace');
  assert.equal(getOwnedCompanions(equipped.saveData).length, 1);
  const unequipped = unequipCompanion(equipped.saveData);
  assert.equal(unequipped.saveData.equippedCompanionId, null);
  assert.equal(getEquippedCompanion(unequipped.saveData), null);
});

test('mystery box splits the 5% legendary chance into 2.5% weapons and 2.5% Companions', () => {
  const weapon = resolveVoidWeaponMilestoneReward(baseSave(), 0, 5, () => 0.01);
  assert.equal(weapon.reward.type, 'weapon');
  assert.equal(weapon.reward.rarity, 'legendary');

  const companion = resolveVoidWeaponMilestoneReward(baseSave(), 0, 5, () => 0.03);
  assert.equal(companion.reward.type, 'companion');
  assert.equal(companion.reward.rarity, 'legendary');
  assert.equal(companion.reward.stars, 5);
  assert.equal(companion.saveData.companionInventory[companion.reward.companionId], 1);

  const normalized = normalizeCompanionSave(companion.saveData);
  assert.equal(normalized.companionInventory[companion.reward.companionId], 1);
  assert.equal(normalized.pendingVoidWeaponRewards.some(reward => reward.type === 'companion'), true);
});

test('unique, rare, and Nexus Fragment odds retain their existing thresholds', () => {
  const unique = resolveVoidWeaponMilestoneReward(baseSave(), 0, 5, () => 0.08);
  assert.equal(unique.reward.type, 'weapon');
  assert.equal(unique.reward.rarity, 'unique');

  const rare = resolveVoidWeaponMilestoneReward(baseSave(), 0, 5, () => 0.20);
  assert.equal(rare.reward.type, 'weapon');
  assert.equal(rare.reward.rarity, 'rare');

  const fragments = resolveVoidWeaponMilestoneReward(baseSave(), 0, 5, () => 0.50);
  assert.equal(fragments.reward.type, 'nexus-fragments');
});


test('Ruin Death Mark amplifies damage only while its four-second mark is active', () => {
  const target = { hp: 80, maxHp: 100, companionDeathMarkUntil: 5000 };
  assert.equal(getCompanionDamageAmplification(target, 4999), 1.25);
  assert.equal(getCompanionDamageAmplification(target, 5000), 1);
  assert.equal(getCompanionDamageAmplification({}, 0), 1);
});

test('Ruin execution eligibility excludes bosses and singularity cores', () => {
  const ordinary = { hp: 20, maxHp: 100 };
  assert.equal(isCompanionExecuteTarget(ordinary), true);
  assert.equal(isCompanionExecuteTarget({ hp: 26, maxHp: 100 }), false);
  assert.equal(isCompanionExecuteTarget({ hp: 10, maxHp: 100, isMiniBoss: true }), false);
  assert.equal(isCompanionExecuteTarget({ hp: 10, maxHp: 100, role: 'boss' }), false);
  const blackHole = { hp: 10, maxHp: 100 };
  assert.equal(isCompanionExecuteTarget(blackHole, blackHole), false);
});

test('Ruin fallback execution damage scales with missing HP and remains non-negative', () => {
  assert.equal(getCompanionExecutionDamage({ hp: 50, maxHp: 100 }), 50);
  assert.equal(getCompanionExecutionDamage({ hp: 100, maxHp: 100 }), 40);
  assert.equal(getCompanionExecutionDamage({ hp: 0, maxHp: 100 }), 0);
});


test('Companion combat runtime state is transient and starts clean', () => {
  const state = createCompanionCombatState();
  assert.equal(state.companionId, null);
  assert.equal(state.attackTimer, 0);
  assert.equal(state.signatureCooldown, 0);
  assert.deepEqual(state.projectiles, []);
  assert.equal(state.hitCount, 0);
});

test('companion loadout preserves each ability and keeps unrecruited slots anonymous', () => {
  const source = runtimeSource('loadout');
  const inspector = runInNewContext(source+'\ncompanionInspector', { companions, icon: () => '' });
  const hidden = inspector(null, baseSave(), [], null);
  assert.match(hidden, /Clear Sector 1, Room 10/);
  assert.match(hidden, /disabled/);
  for (const item of companions) {
    const html = inspector(item, {companionSystemUnlocked:true}, [item], item);
    assert.match(html, /UNEQUIP/);
    assert.ok(!hidden.includes(item.name));
    for (const ability of [item.basicAttack, item.passive, item.signature]) {
      assert.ok(html.includes(ability.name) && html.includes(ability.description));
      assert.ok(!hidden.includes(ability.name));
    }
  }
});

test('Corvus can equip Solace for Gentle Light without receiving Radiant Pulse or Sanctuary',()=>{
  const inspector=runInNewContext(runtimeSource('loadout')+'\ncompanionInspector',{companions,icon:()=>''});
  const item=getCompanion('solace');
  const safe={companionSystemUnlocked:true,equippedCompanionId:'solace'};
  const html=inspector(item,safe,[item],null,'corvus');
  assert.match(html,/Gentle Light boosts Corvus.*25%/);
  assert.doesNotMatch(html,/disabled|INCOMPATIBLE/);
  assert.match(inspector(item,safe,[item],item,'corvus'),/UNEQUIP/);
  assert.doesNotMatch(inspector(item,safe,[item],item,'ember'),/inactive/);
  const env={core:{id:'corvus'},state:'playing',saveData:safe,drill:null,
    player:{hp:20,maxHp:100},energy:0,getCompanion,createCompanionCombatState,
    companionCombatState:createCompanionCombatState()};
  runInNewContext(runtimeFile('combat/companions'),env);
  assert.equal(env.activeCompanion(),item);
  env.updateCompanionCombat(3);
  env.companionDamageTakenMultiplier();
  assert.equal(env.companionCombatState.companionId,'solace');
  assert.equal(env.companionCombatState.signatureTimer,0);
  assert.equal(env.energy,0);
  assert.equal(env.player.hp,20);
  assert.equal(safe.equippedCompanionId,'solace');
  env.core.id='ember';
  assert.equal(env.activeCompanion(),item);
  env.core.id='corvus';
  for(const c of companions.filter(c=>c.id!==item.id)){
    safe.equippedCompanionId=c.id;
    assert.equal(env.activeCompanion().id,c.id);
  }
});
