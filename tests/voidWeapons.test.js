import {runtimeSource, runtimeFile} from './runtimeSource.js';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { cores } from '../src/data/cores.js';
import { voidWeapons } from '../src/data/voidWeapons.js';
import assert from 'node:assert/strict';
import {
  BASE_ATK,
  MAX_VOID_WEAPON_REFINEMENT,
  applyVoidWeaponStats,
  claimVoidWeaponMilestone,
  equipVoidWeapon,
  getVoidWeaponBonuses,
  getOwnedVoidWeapons,
  getRankedVoidWeaponDescription,
  getVoidWeapon,
  normalizeVoidWeaponSave,
  refineVoidWeapon,
  grantVoidWeapon,
  resolveVoidWeaponMilestoneReward,
  unequipVoidWeapon
} from '../src/systems/voidWeapons.js';

const baseSave = () => ({
  coreCurrency: 0,
  voidWeaponInventory: {},
  voidWeaponRefinements: {},
  equippedVoidWeapons: {},
  voidWeaponClaims: [],
  pendingVoidWeaponRewards: []
});

test('milestone reward grants a legendary weapon on a 5% roll', () => {
  const result = resolveVoidWeaponMilestoneReward(baseSave(), 0, 5, () => 0);
  assert.equal(result.awarded, true);
  assert.equal(result.reward.type, 'weapon');
  assert.equal(result.reward.rarity, 'legendary');
  assert.equal(result.saveData.voidWeaponInventory[result.reward.weaponId], 1);
  assert.equal(result.saveData.voidWeaponClaims.includes('0:5'), true);
  assert.equal(result.saveData.pendingVoidWeaponRewards.length, 1);
});

test('milestone reward grants Nexus Fragments outside the weapon roll', () => {
  const result = resolveVoidWeaponMilestoneReward(baseSave(), 2, 10, () => 0.50);
  assert.equal(result.awarded, true);
  assert.deepEqual(result.reward, {
    type: 'nexus-fragments',
    amount: 25,
    worldId: 2,
    roomNumber: 10,
    claimKey: '2:10'
  });
  assert.equal(result.saveData.coreCurrency, 25);
  assert.equal(result.saveData.voidWeaponInventory && Object.keys(result.saveData.voidWeaponInventory).length, 0);
});

test('the same milestone cannot be claimed twice or rerolled', () => {
  const first = resolveVoidWeaponMilestoneReward(baseSave(), 1, 15, () => 0.99);
  const second = resolveVoidWeaponMilestoneReward(first.saveData, 1, 15, () => 0);
  assert.equal(first.awarded, true);
  assert.equal(second.awarded, false);
  assert.equal(second.saveData.coreCurrency, first.saveData.coreCurrency);
  assert.equal(second.saveData.voidWeaponInventory['cinder-oath'] || 0, 0);
  assert.equal(second.saveData.pendingVoidWeaponRewards.length, 1);
});

test('tutorial, invalid worlds, and non-milestone rooms never claim rewards', () => {
  for (const [world, room] of [[-1, 5], [5, 5], [0, 6], [0, 21]]) {
    const result = resolveVoidWeaponMilestoneReward(baseSave(), world, room, () => 0);
    assert.equal(result.awarded, false);
    assert.equal(result.saveData.coreCurrency, 0);
    assert.equal(result.saveData.pendingVoidWeaponRewards.length, 0);
  }
});

test('save normalization preserves valid claims and pending rewards, rejects malformed claims', () => {
  const normalized = normalizeVoidWeaponSave({
    ...baseSave(),
    voidWeaponClaims: ['0:5', 'not-a-claim', '0:5'],
    pendingVoidWeaponRewards: [
      { type: 'nexus-fragments', amount: 15, worldId: 0, roomNumber: 5, claimKey: '0:5' },
      { type: 'weapon', weaponId: 'unknown', worldId: 0, roomNumber: 5, claimKey: '0:5' },
      { type: 'nexus-fragments', amount: 20, worldId: 0, roomNumber: 10, claimKey: '0:10' }
    ]
  });
  assert.deepEqual(normalized.voidWeaponClaims, ['0:5']);
  assert.equal(normalized.pendingVoidWeaponRewards.length, 1);
  assert.equal(normalized.pendingVoidWeaponRewards[0].claimKey, '0:5');
});

test('legacy saves with no Void Weapon fields normalize safely', () => {
  const normalized = normalizeVoidWeaponSave({ coreCurrency: 12, unlockedWorlds: 2 });
  assert.deepEqual(normalized.voidWeaponInventory, {});
  assert.deepEqual(normalized.equippedVoidWeapons, {});
  assert.deepEqual(normalized.voidWeaponClaims, []);
  assert.deepEqual(normalized.pendingVoidWeaponRewards, []);
  assert.equal(normalized.coreCurrency, 12);
  assert.deepEqual(normalized.companionInventory, {});
  assert.equal(normalized.equippedCompanionId, null);
  assert.equal(normalized.companionSystemUnlocked, false);
});


test('equipping a weapon exposes its stats and only its signature passive on the matching core', () => {
  const owned = {
    ...baseSave(),
    voidWeaponInventory: { 'cinder-oath': 1, 'stillpoint': 1 }
  };
  const offSignature = equipVoidWeapon(owned, 'frost', 'cinder-oath');
  assert.equal(offSignature.equipped, true);
  assert.equal(getVoidWeaponBonuses(offSignature.saveData, 'frost').stats.atkFlat, 1);
  assert.equal(getVoidWeaponBonuses(offSignature.saveData, 'frost').stats.critChance, 0);
  assert.equal(getVoidWeaponBonuses(offSignature.saveData, 'frost').signaturePassive, null);
  const onSignature = equipVoidWeapon(offSignature.saveData, 'ember', 'cinder-oath');
  assert.equal(getVoidWeaponBonuses(onSignature.saveData, 'ember').signaturePassive.effectId, 'cinder-oath');
  assert.equal(getVoidWeaponBonuses(onSignature.saveData, 'ember').stats.critChance, 0.12);
  const removed = unequipVoidWeapon(onSignature.saveData, 'ember');
  assert.equal(removed.unequipped, true);
  assert.equal(getVoidWeaponBonuses(removed.saveData, 'ember').weapon, null);
});


test('signature weapon passives expose the requested rank I-V stat progression', () => {
  const cases = [
    ['cinder-oath', 'ember', 'critChance', [0.12, 0.14, 0.16, 0.18, 0.20]],
    ['stillpoint', 'frost', 'critChance', [0.08, 0.10, 0.12, 0.14, 0.16]],
    ['eventide-array', 'nova', 'fireRate', [0.15, 0.20, 0.25, 0.30, 0.35]],
    ['thunderclap-protocol', 'flash', 'fireRate', [0.12, 0.14, 0.16, 0.18, 0.20]],
    ['verdant-covenant', 'nature', 'critDamage', [0.20, 0.24, 0.28, 0.32, 0.36]],
    ['prism-paradox', 'elemental', 'critDamage', [0.20, 0.25, 0.30, 0.35, 0.40]],
    ['blood-dividend', 'vengeance', 'hpPct', [0.25, 0.30, 0.35, 0.40, 0.45]],
    ['last-light-first-dawn', 'remielle', 'critChance', [0.10, 0.12, 0.14, 0.16, 0.18]]
  ];
  for (const [weaponId, coreId, statKey, values] of cases) {
    let save = grantVoidWeapon(baseSave(), weaponId).saveData;
    save = equipVoidWeapon(save, coreId, weaponId).saveData;
    for (let refinement = 0; refinement <= 5; refinement++) {
      if (refinement > 0) {
        const grant = grantVoidWeapon(save, weaponId);
        assert.equal(grant.convertedCopies, 0, weaponId);
        const result = refineVoidWeapon(grant.saveData, weaponId);
        assert.equal(result.level, refinement, weaponId);
        save = result.saveData;
      }
      const bonuses = getVoidWeaponBonuses(save, coreId);
      const rank = Math.max(1, refinement);
      const value = refinement === 1 ? Number(((values[0]+values[1])/2).toFixed(4)) : values[rank - 1];
      assert.equal(bonuses.signaturePassive.rank, rank, weaponId + ' rank');
      assert.equal(bonuses.signaturePassive.statBonus, value, weaponId + ' passive');
      const total = statKey === 'hpPct' ? 0.14 + 0.02 * refinement + value : value;
      assert.equal(bonuses.stats[statKey], total, weaponId + ' ' + statKey);
      assert.deepEqual(getOwnedVoidWeapons(save)[0].stats, bonuses.stats);
    }
  }
});

test('owned weapon list includes the signature stat at its current refinement rank', () => {
  const save = {
    ...baseSave(),
    voidWeaponInventory: { 'stillpoint': 2 }
  };
  const owned = getOwnedVoidWeapons(save);
  assert.equal(owned.length, 1);
  assert.equal(owned[0].passive.rank, 1);
  assert.equal(owned[0].stats.critChance, 0.08);
});

test('equipping a weapon to another core automatically unequips it from the previous core', () => {
  const owned = {
    ...baseSave(),
    voidWeaponInventory: { 'cinder-oath': 1, stillpoint: 1 },
    equippedVoidWeapons: { ember: 'cinder-oath' }
  };
  const moved = equipVoidWeapon(owned, 'frost', 'cinder-oath');
  assert.equal(moved.equipped, true);
  assert.deepEqual(moved.saveData.equippedVoidWeapons, { frost: 'cinder-oath' });
  assert.equal(getVoidWeaponBonuses(moved.saveData, 'ember').weapon, null);
  assert.equal(getVoidWeaponBonuses(moved.saveData, 'frost').weapon.id, 'cinder-oath');
});

test('normalization removes duplicate equipment assignments from legacy saves', () => {
  const normalized = normalizeVoidWeaponSave({
    ...baseSave(),
    voidWeaponInventory: { 'cinder-oath': 1, stillpoint: 1 },
    equippedVoidWeapons: { ember: 'cinder-oath', frost: 'cinder-oath', nova: 'stillpoint' }
  });
  assert.equal(Object.values(normalized.equippedVoidWeapons).filter(id => id === 'cinder-oath').length, 1);
  assert.equal(normalized.equippedVoidWeapons.nova, 'stillpoint');
});

test('weapon bonuses reject unowned weapons and invalid core equipment', () => {
  const empty = baseSave();
  assert.equal(equipVoidWeapon(empty, 'ember', 'cinder-oath').reason, 'not-owned');
  assert.equal(equipVoidWeapon(empty, 'unknown-core', 'cinder-oath').reason, 'invalid-core');
  assert.equal(getVoidWeaponBonuses(empty, 'ember').stats.atkFlat, 0);
});


test('refinement consumes one duplicate and permanently improves weapon stats', () => {
  const owned = { ...baseSave(), voidWeaponInventory: { 'cinder-oath': 3 } };
  const first = refineVoidWeapon(owned, 'cinder-oath');
  assert.equal(first.refined, true);
  assert.equal(first.level, 1);
  assert.equal(first.saveData.voidWeaponInventory['cinder-oath'], 2);
  assert.equal(first.saveData.voidWeaponRefinements['cinder-oath'], 1);
  const equipped = equipVoidWeapon(first.saveData, 'ember', 'cinder-oath');
  const bonuses = getVoidWeaponBonuses(equipped.saveData, 'ember');
  assert.equal(bonuses.refinementLevel, 1);
  assert.equal(bonuses.stats.atkFlat, 1.2);
  assert.equal(bonuses.stats.hpPct, 0.15);
  assert.equal(Math.round(bonuses.stats.armorPct * 100), 14);
  assert.equal(bonuses.signaturePassive.rank, 1);
  assert.equal(bonuses.stats.critChance, 0.13);
  const second = refineVoidWeapon(equipped.saveData, 'cinder-oath');
  const upgraded = getVoidWeaponBonuses(second.saveData, 'ember');
  assert.equal(upgraded.signaturePassive.rank, 2);
  assert.equal(upgraded.stats.critChance, 0.14);
});

test('refinement requires a duplicate and stops at rank five', () => {
  const single = { ...baseSave(), voidWeaponInventory: { 'stillpoint': 1 } };
  assert.equal(refineVoidWeapon(single, 'stillpoint').reason, 'duplicate-required');
  let save = { ...baseSave(), voidWeaponInventory: { 'stillpoint': 6 } };
  for (let rank = 1; rank <= 5; rank++) {
    const result = refineVoidWeapon(save, 'stillpoint');
    assert.equal(result.refined, true);
    assert.equal(result.level, rank);
    save = result.saveData;
  }
  const capped = refineVoidWeapon(save, 'stillpoint');
  assert.equal(capped.refined, false);
  assert.equal(capped.reason, 'max-refinement');
  assert.equal(capped.saveData.voidWeaponInventory.stillpoint, 1);
});

test('normalization safely clamps refinement ranks and drops unknown weapon keys', () => {
  const normalized = normalizeVoidWeaponSave({
    ...baseSave(),
    voidWeaponInventory: { 'cinder-oath': 2 },
    voidWeaponRefinements: { 'cinder-oath': 99, unknown: 4, stillpoint: -1 }
  });
  assert.deepEqual(normalized.voidWeaponRefinements, { 'cinder-oath': 5 });
});


test('Void Weapon descriptions show only values for the current rank', () => {
  const cinder = getVoidWeapon('cinder-oath');
  assert.match(cinder.passive.description, /Critical chance \+12%\./);
  assert.match(cinder.passive.description, /Burning enemies take 25% more damage/);
  assert.match(cinder.passive.description, /basic attack fires 1 homing fireball\./);
  assert.doesNotMatch(cinder.passive.description, /12% \/ 14%|25% \/ 30%|1 \/ 2 \/ 3/);

  const rankThree = getVoidWeapon('cinder-oath', 3);
  assert.match(rankThree.passive.description, /Critical chance \+16%\./);
  assert.match(rankThree.passive.description, /Burning enemies take 35% more damage/);
  assert.match(rankThree.passive.description, /basic attack fires 2 homing fireballs\./);

  const owned = {
    ...baseSave(),
    voidWeaponInventory: { 'cinder-oath': 2 },
    voidWeaponRefinements: { 'cinder-oath': 2 }
  };
  assert.match(getOwnedVoidWeapons(owned)[0].passive.description, /Critical chance \+14%\./);
  assert.match(getVoidWeaponBonuses(
    equipVoidWeapon(owned, 'ember', 'cinder-oath').saveData,
    'ember'
  ).signaturePassive.description, /Critical chance \+14%\./);

  assert.equal(
    getRankedVoidWeaponDescription('Test 1 / 2 / 3 / 4 / 5 and 10% / 20% / 30% / 40% / 50%', 5),
    'Test 5 and 50%'
  );
});

test('mystery box rarity bands award unique and rare weapons at their requested thresholds', () => {
  const unique = resolveVoidWeaponMilestoneReward(baseSave(), 0, 5, () => 0.05);
  assert.equal(unique.reward.type, 'weapon');
  assert.equal(unique.reward.rarity, 'unique');
  assert.equal(unique.saveData.voidWeaponInventory[unique.reward.weaponId], 1);

  const rare = resolveVoidWeaponMilestoneReward(baseSave(), 0, 5, () => 0.17);
  assert.equal(rare.reward.type, 'weapon');
  assert.equal(rare.reward.rarity, 'rare');
  assert.equal(rare.saveData.voidWeaponInventory[rare.reward.weaponId], 1);

  const fragments = resolveVoidWeaponMilestoneReward(baseSave(), 0, 5, () => 0.50);
  assert.equal(fragments.reward.type, 'nexus-fragments');
});

test('general weapons expose their passive stats on any equipped core', () => {
  const save = { ...baseSave(), voidWeaponInventory: { 'fracture-drive': 1, 'bastion-weave': 1 } };
  const ember = equipVoidWeapon(save, 'ember', 'fracture-drive');
  assert.equal(ember.equipped, true);
  assert.equal(getVoidWeaponBonuses(ember.saveData, 'ember').signaturePassive.effectId, 'general-fracture-drive');
  assert.equal(getVoidWeaponBonuses(ember.saveData, 'ember').stats.damage, 0.08);

  const nature = equipVoidWeapon(ember.saveData, 'nature', 'bastion-weave');
  assert.equal(nature.equipped, true);
  const bastion = getVoidWeaponBonuses(nature.saveData, 'nature');
  assert.equal(bastion.signaturePassive.statBonus, 0.12);
  assert.equal(bastion.stats.hpPct, 0.21);
  assert.equal(getVoidWeaponBonuses(nature.saveData, 'nature').signaturePassive.effectId, 'general-bastion-weave');
});

test('the six original general weapons keep their IDs, rarity and passive stats', () => {
  for (const [rarity, entries] of [
    ['rare', { 'fracture-drive': 'damage', 'pale-orbit': 'critChance', 'bastion-weave': 'hpPct' }],
    ['unique', { 'parallax-crown': 'critDamage', 'chrono-spindle': 'fireRate', 'singularity-compass': 'damage' }]
  ]) {
    for (const [id, stat] of Object.entries(entries)) {
      const weapon = getVoidWeapon(id);
      assert.equal(weapon.category, 'general');
      assert.equal(weapon.rarity, rarity);
      assert.equal(weapon.passive.statKey, stat);
    }
  }
});

test('every world grants exactly one milestone delivery at rooms 5, 10, 15, and 20', () => {
  for (let worldId = 0; worldId < 5; worldId++) {
    for (const roomNumber of [5, 10, 15, 20]) {
      const result = resolveVoidWeaponMilestoneReward(baseSave(), worldId, roomNumber, () => 0.50);
      assert.equal(result.awarded, true, `world ${worldId + 1}, room ${roomNumber} should award a delivery`);
      assert.equal(result.reward.worldId, worldId);
      assert.equal(result.reward.roomNumber, roomNumber);
      assert.equal(result.reward.claimKey, `${worldId}:${roomNumber}`);
      assert.equal(result.saveData.pendingVoidWeaponRewards.some(item =>
        item.worldId === worldId && item.roomNumber === roomNumber && item.claimKey === result.reward.claimKey
      ), true);
      const duplicate = resolveVoidWeaponMilestoneReward(result.saveData, worldId, roomNumber, () => 0.50);
      assert.equal(duplicate.awarded, false, `world ${worldId + 1}, room ${roomNumber} must not award twice`);
    }
  }
});


test('unrefined weapons cap inventory at five and convert surplus copies at their rarity rate', () => {
  for (const [weaponId, rate] of [
    ['fracture-drive', 100],
    ['cinder-oath', 250],
    ['prism-paradox', 250]
  ]) {
    const starting = { ...baseSave(), coreCurrency: 10, voidWeaponInventory: { [weaponId]: 5 }, voidWeaponRefinements: { [weaponId]: 0 } };
    const grant = grantVoidWeapon(starting, weaponId, 1);
    assert.equal(grant.granted, true);
    assert.equal(grant.totalCopies, 5);
    assert.equal(grant.convertedCopies, 1);
    assert.equal(grant.convertedFragments, rate);
    assert.equal(grant.saveData.coreCurrency, 10 + rate);
    assert.equal(grant.saveData.voidWeaponRefinements[weaponId], undefined);
  }
  const batch = grantVoidWeapon({ ...baseSave(), coreCurrency: 0, voidWeaponInventory: { 'cinder-oath': 4 } }, 'cinder-oath', 3);
  assert.equal(batch.totalCopies, 5);
  assert.equal(batch.convertedCopies, 2);
  assert.equal(batch.convertedFragments, 500);
  assert.equal(batch.saveData.coreCurrency, 500);
});


test('general weapon catalog adds 10 rare, 6 unique, and 3 legendary entries', () => {
  const general = voidWeapons.filter(weapon => weapon.category === 'general');
  assert.equal(general.filter(weapon => weapon.rarity === 'rare').length, 13);
  assert.equal(general.filter(weapon => weapon.rarity === 'unique').length, 9);
  assert.equal(general.filter(weapon => weapon.rarity === 'legendary').length, 3);
  assert.equal(new Set(general.map(weapon => weapon.id)).size, general.length);
  assert.ok(general.every(weapon => !/universal|any core|any equipped core/i.test(weapon.passive.description)));
});

test('legendary pity and signature follow-up defaults normalize safely', () => {
  const normalized = normalizeVoidWeaponSave({ voidWeaponPity: 88, voidWeaponNextLegendarySignature: 1 });
  assert.equal(normalized.voidWeaponPity, 59);
  assert.equal(normalized.voidWeaponNextLegendarySignature, true);
  const fresh = normalizeVoidWeaponSave({});
  assert.equal(fresh.voidWeaponPity, 0);
  assert.equal(fresh.voidWeaponNextLegendarySignature, false);
});

test('R5 weapons convert every new duplicate even when inventory only has one or two copies', () => {
  for (const copies of [1, 2]) {
    const starting = {
      ...baseSave(),
      coreCurrency: 0,
      voidWeaponInventory: { 'cinder-oath': copies },
      voidWeaponRefinements: { 'cinder-oath': 5 }
    };
    const grant = grantVoidWeapon(starting, 'cinder-oath', 1);
    assert.equal(grant.totalCopies, copies);
    assert.equal(grant.convertedCopies, 1);
    assert.equal(grant.convertedFragments, 250);
    assert.equal(grant.saveData.coreCurrency, 250);
  }
});

test('refinement reserves the final duplicate needed for R5 and converts the surplus', () => {
  const starting = {
    ...baseSave(),
    coreCurrency: 0,
    voidWeaponInventory: { 'cinder-oath': 2 },
    voidWeaponRefinements: { 'cinder-oath': 3 }
  };
  const grant = grantVoidWeapon(starting, 'cinder-oath', 1);
  assert.equal(grant.totalCopies, 3);
  assert.equal(grant.convertedCopies, 0);
  assert.equal(grant.saveData.voidWeaponInventory['cinder-oath'], 3);
  assert.equal(grant.saveData.coreCurrency, 0);
  const surplus = grantVoidWeapon(grant.saveData, 'cinder-oath');
  assert.equal(surplus.convertedCopies, 1);
  assert.equal(surplus.saveData.coreCurrency, 250);
  const r4 = refineVoidWeapon(surplus.saveData, 'cinder-oath');
  const r5 = refineVoidWeapon(r4.saveData, 'cinder-oath');
  assert.equal(r5.level, 5);
  assert.equal(r5.copiesRemaining, 1);
});

const atkWeapons = [
  // Expected combined card percentages for ranks 0 to 5.
  ['ashen-vector', [14, 17, 20, 24, 28, 32]],
  ['kinetic-lattice', [10, 13, 16, 20, 24, 28]],
  ['paradox-battery', [22, 25, 28, 32, 36, 40]]
];

test('passive ATK matches the card and reaches the player on every core at every rank', () => {
  const cores = voidWeapons.filter(w => w.signatureCoreId).map(w => w.signatureCoreId);
  for (const [id, percentages] of atkWeapons) {
    for (const [rank, pct] of percentages.entries()) {
      const save = { ...baseSave(), voidWeaponInventory: { [id]: 1 }, voidWeaponRefinements: { [id]: rank } };
      const [card] = getOwnedVoidWeapons(save);
      assert.equal(Math.round(card.stats.atkFlat * 10), pct, id);
      for (const core of cores) {
        const equipped = equipVoidWeapon(save, core, id);
        const bonus = getVoidWeaponBonuses(equipped.saveData, core);
        assert.deepEqual(bonus.stats, card.stats);
        const player = { damage: 13.5 };
        applyVoidWeaponStats(player, bonus);
        assert.equal(player.damage, 13.5 + pct / 10, id + ' on ' + core);
        const checkpoint = structuredClone(player);
        applyVoidWeaponStats(player, bonus, { restoring: true });
        assert.deepEqual(player, checkpoint);
      }
    }
  }
});

test('legacy checkpoints get only the missing passive ATK once and retain other upgrades', () => {
  for (const [id, percentages] of atkWeapons) {
    for (const [rank, pct] of percentages.entries()) {
      const save = { voidWeaponInventory: { [id]: 1 }, voidWeaponRefinements: { [id]: rank }, equippedVoidWeapons: { nature: id } };
      const bonus = getVoidWeaponBonuses(save, 'nature');
      const legacy = {
        damage: 14 + bonus.weapon.stats.atkFlat + rank * 0.2,
        hp: 31, maxHp: 182, armor: 19, fireRate: 2, critChance: 0.4, critDamage: 2.3,
        voidWeaponPassive: bonus.signaturePassive.effectId, voidWeaponStatBonusesApplied: true
      };
      for (let i = 0; i < 3; i++) {
        applyVoidWeaponStats(legacy, bonus, { restoring: true });
        assert.ok(Math.abs(legacy.damage - (14 + pct / 10)) < 1e-9, id);
        assert.deepEqual([legacy.hp, legacy.maxHp, legacy.armor, legacy.fireRate, legacy.critChance, legacy.critDamage], [31, 182, 19, 2, 0.4, 2.3]);
      }
      const uninitialized = { damage: 14, hp: 31, maxHp: 100 };
      applyVoidWeaponStats(uninitialized, bonus, { restoring: true });
      assert.ok(Math.abs(uninitialized.damage - (14 + pct / 10)) < 1e-9);
      assert.equal(uninitialized.hp, 31);
    }
  }
});

test('loadout previews use the destination stats without moving or refining the weapon', () => {
  const saveData = {
    ...baseSave(),
    voidWeaponInventory: { 'blood-dividend': 2, 'cinder-oath': 1 },
    voidWeaponRefinements: { 'blood-dividend': 2 },
    equippedVoidWeapons: { vengeance: 'blood-dividend', ember: 'cinder-oath' }
  };
  const original = structuredClone(saveData);
  const [current, preview] = getOwnedVoidWeapons(saveData);
  const source = runtimeSource('loadout');
  const { weaponInspector, weaponStatMarkup } = runInNewContext(source+'\n({weaponInspector,weaponStatMarkup})', {
    cores, saveData, BASE_ATK, MAX_VOID_WEAPON_REFINEMENT, getVoidWeaponBonuses, getOwnedVoidWeapons,
    icon: () => '', itemIcon: () => '', highlightEffectNumbers: text => text
  });
  const html = weaponInspector(preview, current, 'ember', 'EMBER CORE');
  const moved = equipVoidWeapon(saveData, 'ember', preview.id);
  assert.ok(html.includes(weaponStatMarkup(preview)));
  assert.ok(html.includes(weaponStatMarkup(getVoidWeaponBonuses(moved.saveData, 'ember'))));
  assert.ok(html.includes(preview.passive.description));
  assert.match(html, /INACTIVE ON EMBER CORE/);
  assert.match(html, /moves this weapon from CRIMSON CORE/);
  assert.match(html, /REFINE · USE 1 COPY/);
  assert.match(weaponInspector(current, current, 'ember', 'EMBER CORE'), /NEED AN EXTRA COPY/);
  assert.deepEqual(saveData, original);
});

test('every first duplicate improves the passive, with full DEF and multiplicative DMG',()=>{
  for(const w of voidWeapons){
    const base=getVoidWeapon(w.id,0),first=getVoidWeapon(w.id,1),next=getVoidWeapon(w.id,2);
    assert.ok(base.passive.statBonus<first.passive.statBonus,w.name);
    assert.ok(first.passive.statBonus<next.passive.statBonus,w.name);
    assert.notEqual(first.passive.description,base.passive.description,w.name);
  }
  for(const id of ['iron-psalm','nullstone-heart','singularity-forge']){
    const save={voidWeaponInventory:{[id]:1},equippedVoidWeapons:{ember:id}};
    const bonus=getVoidWeaponBonuses(save,'ember');
    const player={armor:100,damage:10};
    applyVoidWeaponStats(player,bonus);
    if(id==='singularity-forge'){
      assert.equal(player.damage,11.3);
      assert.equal(player.voidWeaponDamageBonus,.24);
    }else assert.equal(player.armor,100+Math.round(100*(bonus.weapon.stats.armorPct+bonus.signaturePassive.statBonus)));
    const restored=structuredClone(player);
    applyVoidWeaponStats(restored,bonus,{restoring:true});
    assert.deepEqual(restored,player);
  }
});

test('each weapon shows the applied passive at every rank without unresolved ranges or singular plurals',()=>{
  for(const {id} of voidWeapons){
    for(let rank=0;rank<=MAX_VOID_WEAPON_REFINEMENT;rank++){
      const {description,statBonus}=getVoidWeapon(id,rank).passive;
      const label=id+' R'+rank;
      assert.equal(Number(description.match(/\+([\d.]+)%/)?.[1]),Number((statBonus*100).toFixed(3)),label);
      assert.doesNotMatch(description,/\d%?\s*\/\s*\d|\b1 (homing fireballs|extra targets)\b|normal attack|auto-attack|undefined|NaN/i,label);
    }
  }
});

test('ranked weapon damage and timings match combat power and interval at R0 through R5',()=>{
  const combat={player:{}};
  runInNewContext(runtimeFile('combat/armory'),combat);
  const round=n=>Number(n.toFixed(3));
  for(let rank=0;rank<=MAX_VOID_WEAPON_REFINEMENT;rank++){
    combat.player.voidWeaponRefinementLevel=rank;
    const power=combat.weaponPower();
    const copy=id=>getVoidWeapon(id,rank).passive.description;
    const blast=round(180*power)+'% ATK';
    assert.ok(copy('singularity-forge').includes(blast+' nearby after '+round(combat.weaponInterval(.6))+'s.'));
    assert.ok(copy('eternal-keystone').includes('\nShockwave: When the shield breaks, deal '+blast));
    assert.ok(copy('verdant-covenant').includes(round(26*power)+'% ATK every '+round(combat.weaponInterval(.9))+'s.'));
    assert.ok(copy('prism-paradox').includes('every '+round(combat.weaponInterval(3))+'s.'));
    for(const {id} of voidWeapons){
      assert.equal(copy(id).includes('\nRefinement:'),rank>=2,id+' R'+rank);
    }
  }
});
