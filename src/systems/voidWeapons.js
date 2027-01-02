/* Persistent Void Weapon inventory helpers. No DOM or game-loop dependencies. */
import {worlds} from '../data/worlds.js?v=17';
import { voidWeapons, VOID_WEAPON_BY_ID } from '../data/voidWeapons.js?v=10';
import { companions, COMPANION_BY_ID } from '../data/companions.js?v=7';
import { grantCompanion, normalizeCompanionSave } from './companions.js?v=7';

export const MAX_VOID_WEAPON_REFINEMENT = 5;
export const BASE_ATK = 10;

export const VOID_WEAPON_SAVE_DEFAULTS = Object.freeze({
  voidWeaponInventory: {},
  voidWeaponRefinements: {},
  equippedVoidWeapons: {},
  voidWeaponClaims: [],
  pendingVoidWeaponRewards: [],
  voidWeaponPity: 0,
  voidWeaponNextLegendarySignature: false,
  companionInventory: {},
  equippedCompanionId: null,
  companionSystemUnlocked: false
});

const CORE_IDS = new Set(VOID_WEAPON_SIGNATURE_CORE_IDS_SAFE().filter(Boolean));
function VOID_WEAPON_SIGNATURE_CORE_IDS_SAFE() {
  return voidWeapons.filter(weapon => weapon.category === 'signature').map(weapon => weapon.signatureCoreId);
}

function isRecord(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

export function normalizeVoidWeaponSave(saveData = {}) {
  const normalized = { ...saveData };
  const inventory = isRecord(normalized.voidWeaponInventory) ? normalized.voidWeaponInventory : {};
  const equipped = isRecord(normalized.equippedVoidWeapons) ? normalized.equippedVoidWeapons : {};
  const refinements = isRecord(normalized.voidWeaponRefinements) ? normalized.voidWeaponRefinements : {};
  const claims = Array.isArray(normalized.voidWeaponClaims) ? normalized.voidWeaponClaims : [];

  normalized.voidWeaponInventory = {};
  for (const [id, count] of Object.entries(inventory)) {
    if (Object.prototype.hasOwnProperty.call(VOID_WEAPON_BY_ID, id)) {
      const safeCount = Math.floor(Number(count));
      if (Number.isFinite(safeCount) && safeCount > 0) normalized.voidWeaponInventory[id] = safeCount;
    }
  }

  normalized.voidWeaponRefinements = {};
  for (const [id, level] of Object.entries(refinements)) {
    if (Object.prototype.hasOwnProperty.call(VOID_WEAPON_BY_ID, id)) {
      const safeLevel = Math.floor(Number(level));
      if (Number.isFinite(safeLevel) && safeLevel > 0) normalized.voidWeaponRefinements[id] = Math.min(MAX_VOID_WEAPON_REFINEMENT, safeLevel);
    }
  }

  normalized.equippedVoidWeapons = {};
  const equippedWeaponIds = new Set();
  for (const [coreId, weaponId] of Object.entries(equipped)) {
    if (CORE_IDS.has(coreId) &&
        Object.prototype.hasOwnProperty.call(VOID_WEAPON_BY_ID, weaponId) &&
        (normalized.voidWeaponInventory[weaponId] || 0) > 0 &&
        !equippedWeaponIds.has(weaponId)) {
      normalized.equippedVoidWeapons[coreId] = weaponId;
      equippedWeaponIds.add(weaponId);
    }
  }

  normalized.voidWeaponClaims = [...new Set(
    claims.filter(key => typeof key === 'string' && /^\d+:(5|10|15|20)$/.test(key))
  )];
  normalized.voidWeaponPity = Math.max(0, Math.min(59, Math.floor(Number(normalized.voidWeaponPity) || 0)));
  normalized.voidWeaponNextLegendarySignature = Boolean(normalized.voidWeaponNextLegendarySignature);
  const pendingRewards = Array.isArray(normalized.pendingVoidWeaponRewards) ? normalized.pendingVoidWeaponRewards : [];
  normalized.pendingVoidWeaponRewards = pendingRewards.filter(reward => {
    if (!isRecord(reward) || typeof reward.claimKey !== 'string' || !normalized.voidWeaponClaims.includes(reward.claimKey)) return false;
    if (reward.type === 'weapon') return Object.prototype.hasOwnProperty.call(VOID_WEAPON_BY_ID, reward.weaponId);
    if (reward.type === 'companion') return Object.prototype.hasOwnProperty.call(COMPANION_BY_ID, reward.companionId);
    return reward.type === 'nexus-fragments' && Number.isFinite(Number(reward.amount)) && Number(reward.amount) > 0;
  }).map(reward => {
    const convertedFragments = Math.max(0, Math.floor(Number(reward.convertedFragments) || 0));
    const conversion = convertedFragments ? {convertedFragments} : {};
    if (reward.type === 'weapon') return { type: 'weapon', weaponId: reward.weaponId, ...conversion, worldId: Number(reward.worldId), roomNumber: Number(reward.roomNumber), claimKey: reward.claimKey };
    if (reward.type === 'companion') return { type: 'companion', companionId: reward.companionId, ...conversion, rarity: 'legendary', stars: 5, worldId: Number(reward.worldId), roomNumber: Number(reward.roomNumber), claimKey: reward.claimKey };
    return { type: 'nexus-fragments', amount: Math.floor(Number(reward.amount)), worldId: Number(reward.worldId), roomNumber: Number(reward.roomNumber), claimKey: reward.claimKey };
  });
  return normalizeCompanionSave(normalized);
}

/**
 * Resolve slash-separated rank progressions in passive copy so UI shows only
 * the selected refinement rank, not every rank's value.
 */
export function getRankedVoidWeaponDescription(description, rank = 1) {
  const selectedRank = Math.max(1, Math.min(5, Math.floor(Number(rank) || 1)));
  return String(description || '').replace(/\b(?:\d+(?:\.\d+)?%?\s*\/\s*){4}\d+(?:\.\d+)?%?/g, sequence => {
    const values = sequence.split('/').map(value => value.trim());
    return values[selectedRank - 1] ?? values[0];
  });
}

function withPassiveRank(weapon, rank, refinement) {
  if (!weapon) return null;
  // Keep the original five combat tables and interpolate the first passive
  // stat between R0 and R2. This preserves every previously attained rank.
  const values = weapon.passive.values;
  const statBonus = refinement === 1 ? Number(((values[0]+values[1])/2).toFixed(5)) : values[rank-1];
  let description = getRankedVoidWeaponDescription(weapon.passive.description,rank)
    .replace(/\b1 (homing fireball|extra target)s\b/g,'1 $1');
  if (refinement === 1) description = description.replace(/[\d.]+%/,parseFloat((statBonus*100).toFixed(3))+'%');
  if (refinement >= 2) {
    const bonuses = ['E cooldown −4%', 'critical damage +5%', '+0.2 energy per basic attack with a target', 'gold orbit'];
    description += '\nRefinement: ' + bonuses.slice(0, refinement - 1).join(' · ') + '.';
  }
  return {
    ...weapon,
    passive: weapon.passive ? {
      ...weapon.passive,
      rank,
      description, statBonus
    } : weapon.passive
  };
}

export function getVoidWeapon(weaponId, refinementLevel = 0) {
  const weapon = VOID_WEAPON_BY_ID[weaponId] || null;
  const rank = Math.max(1, Math.min(MAX_VOID_WEAPON_REFINEMENT, Math.floor(Number(refinementLevel) || 1)));
  return withPassiveRank(weapon, rank, Math.floor(Number(refinementLevel)));
}

// Resolve the card and the equipped stats together. Only a mismatched
// signature loses its passive. General passives work on every core.
function resolveWeapon(weapon, refinementLevel, active = true) {
  const refinement = refinementLevel * 0.02;
  const passive = active ? getVoidWeapon(weapon.id, refinementLevel).passive : null;
  const statBonus = passive?.statBonus || 0;
  const bonus = key => passive?.statKey === key ? statBonus : 0;
  const stats = {
    atkFlat: (weapon.stats.atkFlat ?? (weapon.stats.atkPct || 0) * BASE_ATK) + refinement * BASE_ATK + bonus('atkFlat') * BASE_ATK,
    hpPct: weapon.stats.hpPct + refinement + bonus('hpPct'),
    armorPct: weapon.stats.armorPct + refinement + bonus('armorPct'),
    critChance: bonus('critChance'),
    critDamage: bonus('critDamage'),
    fireRate: bonus('fireRate'),
    damage: bonus('damage')
  };
  return { stats, passive: passive ? { ...passive, statBonus } : null, refinementLevel };
}

export function getOwnedVoidWeapons(saveData) {
  const safe = normalizeVoidWeaponSave(saveData);
  return voidWeapons
    .filter(weapon => safe.voidWeaponInventory[weapon.id] > 0)
    .map(weapon => ({
      ...weapon,
      ...resolveWeapon(weapon, safe.voidWeaponRefinements[weapon.id] || 0),
      copies: safe.voidWeaponInventory[weapon.id]
    }));
}

export function grantVoidWeapon(saveData, weaponId, copies = 1) {
  const safe = normalizeVoidWeaponSave(saveData);
  const amount = Math.floor(Number(copies));
  if (!VOID_WEAPON_BY_ID[weaponId] || !Number.isFinite(amount) || amount < 1) {
    return { saveData: safe, granted: false, reason: 'invalid-weapon-or-count' };
  }
  const existingCopies = safe.voidWeaponInventory[weaponId] || 0;
  const refinementLevel = safe.voidWeaponRefinements[weaponId] || 0;
  const conversionRate = VOID_WEAPON_BY_ID[weaponId].rarity === 'legendary' ? 250 : VOID_WEAPON_BY_ID[weaponId].rarity === 'unique' ? 150 : 100;
  // One copy stays equipped. Five more are consumed to reach R5.
  // Keep at most five in inventory, converting only surplus duplicates.
  const copyLimit = Math.min(5, 1 + MAX_VOID_WEAPON_REFINEMENT - refinementLevel);
  const remainingCapacity = Math.max(0, copyLimit - existingCopies);
  const storedCopies = Math.min(amount, remainingCapacity);
  const convertedCopies = Math.max(0, amount - storedCopies);
  safe.voidWeaponInventory[weaponId] = existingCopies + storedCopies;
  const convertedFragments = convertedCopies * conversionRate;
  if (convertedFragments > 0) safe.coreCurrency = Math.max(0, Number(safe.coreCurrency) || 0) + convertedFragments;
  return { saveData: safe, granted: true, weaponId, copies: storedCopies, convertedCopies, convertedFragments, totalCopies: safe.voidWeaponInventory[weaponId] };
}

export function equipVoidWeapon(saveData, coreId, weaponId) {
  const safe = normalizeVoidWeaponSave(saveData);
  if (!CORE_IDS.has(coreId)) return { saveData: safe, equipped: false, reason: 'invalid-core' };
  if (!VOID_WEAPON_BY_ID[weaponId]) return { saveData: safe, equipped: false, reason: 'invalid-weapon' };
  if (!(safe.voidWeaponInventory[weaponId] > 0)) return { saveData: safe, equipped: false, reason: 'not-owned' };
  // A weapon instance can be assigned to only one core at a time.
  // Moving it automatically clears the previous core's equipment slot.
  for (const [equippedCoreId, equippedWeaponId] of Object.entries(safe.equippedVoidWeapons)) {
    if (equippedWeaponId === weaponId && equippedCoreId !== coreId) {
      delete safe.equippedVoidWeapons[equippedCoreId];
    }
  }
  safe.equippedVoidWeapons[coreId] = weaponId;
  return { saveData: safe, equipped: true, coreId, weaponId };
}

export function unequipVoidWeapon(saveData, coreId) {
  const safe = normalizeVoidWeaponSave(saveData);
  if (!CORE_IDS.has(coreId)) return { saveData: safe, unequipped: false, reason: 'invalid-core' };
  delete safe.equippedVoidWeapons[coreId];
  return { saveData: safe, unequipped: true, coreId };
}

/** Consume one duplicate copy to permanently refine a weapon, up to rank V. */
export function refineVoidWeapon(saveData, weaponId) {
  const safe = normalizeVoidWeaponSave(saveData);
  if (!VOID_WEAPON_BY_ID[weaponId]) return { saveData: safe, refined: false, reason: 'invalid-weapon' };
  const copies = safe.voidWeaponInventory[weaponId] || 0;
  const level = safe.voidWeaponRefinements[weaponId] || 0;
  if (level >= MAX_VOID_WEAPON_REFINEMENT) return { saveData: safe, refined: false, reason: 'max-refinement', level };
  if (copies < 2) return { saveData: safe, refined: false, reason: 'duplicate-required', level, copies };
  safe.voidWeaponInventory[weaponId] = copies - 1;
  safe.voidWeaponRefinements[weaponId] = level + 1;
  return { saveData: safe, refined: true, weaponId, level: level + 1, copiesRemaining: copies - 1 };
}

export function getVoidWeaponBonuses(saveData, coreId) {
  const safe = normalizeVoidWeaponSave(saveData);
  const weaponId = safe.equippedVoidWeapons[coreId];
  const weapon = weaponId ? VOID_WEAPON_BY_ID[weaponId] : null;
  if (!weapon) return { weapon: null, stats: { atkFlat: 0, hpPct: 0, armorPct: 0, critChance: 0, critDamage: 0, fireRate: 0, damage: 0 }, signaturePassive: null, refinementLevel: 0 };
  const active = weapon.category === 'general' || weapon.signatureCoreId === coreId;
  const { stats, passive, refinementLevel } = resolveWeapon(weapon, safe.voidWeaponRefinements[weaponId] || 0, active);
  return { weapon, stats, signaturePassive: passive, refinementLevel };
}

// Fresh runs reset their base stats. A restored player already contains all
// permanent bonuses, except for older checkpoints made before passive ATK.
export function applyVoidWeaponStats(player, bonuses, { restoring = false } = {}) {
  const { stats, signaturePassive: passive, refinementLevel } = bonuses;
  if (!restoring || !player.voidWeaponStatBonusesApplied) {
    player.damage += stats.atkFlat;
    player.critChance = Math.min(.95, (player.critChance || 0) + stats.critChance);
    player.critDamage = (player.critDamage ?? 1.8) + stats.critDamage;
    player.fireRate = (player.fireRate ?? 1) * (1 + stats.fireRate);
    player.maxHp = Math.round((player.maxHp ?? 100) * (1 + stats.hpPct));
    player.hp = restoring ? Math.min(player.hp ?? player.maxHp, player.maxHp) : player.maxHp;
    player.armor = Math.round((player.armor || 0) * (1 + stats.armorPct));
  } else if (!player.voidWeaponPassiveAtkApplied && passive?.statKey === 'atkFlat' &&
             player.voidWeaponPassive === passive.effectId) {
    player.damage += passive.statBonus * BASE_ATK;
  }
  if (restoring && player.voidWeaponStatBonusesApplied && !player.weaponScalingV2) {
    // Legacy snapshots included DMG as flat ATK. Remove exactly that addition once.
    player.damage -= player.voidWeaponDamageBonus || 0;
    if (passive?.statKey === 'armorPct' && player.voidWeaponPassive === passive.effectId) {
      const prior = 1 + stats.armorPct - passive.statBonus;
      player.armor = Math.round((player.armor || 0) * (1 + stats.armorPct) / prior);
    }
  }
  player.weaponScalingV2 = true;
  player.voidWeaponStatBonusesApplied = true;
  player.voidWeaponPassiveAtkApplied = true;
  player.voidWeaponPassive = passive?.effectId || null;
  player.scytheBonus = passive?.statKey === 'scythe' ? passive.statBonus : 0;
  player.voidWeaponRefinementLevel = refinementLevel;
  player.voidWeaponRank = passive?.rank || 0;
  player.voidWeaponDamageBonus = stats.damage;
}

export function claimVoidWeaponMilestone(saveData, worldId, roomNumber) {
  const safe = normalizeVoidWeaponSave(saveData);
  const world = Number(worldId);
  const milestone = Number(roomNumber);
  const key = `${world}:${milestone}`;
  if (!Number.isInteger(world) || world < 0 || world >= worlds.length ||
      ![5, 10, 15, 20].includes(milestone) || safe.voidWeaponClaims.includes(key)) {
    return { saveData: safe, claimed: false, key };
  }
  safe.voidWeaponClaims.push(key);
  return { saveData: safe, claimed: true, key };
}


/** Resolve and persist a campaign milestone reward exactly once. */
export function resolveVoidWeaponMilestoneReward(saveData, worldId, roomNumber, rng = Math.random) {
  const claim = claimVoidWeaponMilestone(saveData, worldId, roomNumber);
  const safe = normalizeCompanionSave(claim.saveData);
  if (!claim.claimed) return { saveData: safe, awarded: false, reason: 'already-claimed-or-invalid', claimKey: claim.key };

  const world = Number(worldId);
  const room = Number(roomNumber);
  const roll = Number(rng());
  let reward;
  let rewardPool = null;
  let poolStart = 0;
  let poolWidth = 0;

  // Legendary chance remains 5% overall, split evenly between weapons and Companions.
  if (Number.isFinite(roll) && roll >= 0 && roll < 0.025) {
    rewardPool = voidWeapons.filter(weapon => weapon.rarity === 'legendary');
    poolStart = 0;
    poolWidth = 0.025;
  } else if (Number.isFinite(roll) && roll >= 0.025 && roll < 0.05) {
    rewardPool = companions.filter(companion => companion.rarity === 'legendary');
    poolStart = 0.025;
    poolWidth = 0.025;
  } else if (Number.isFinite(roll) && roll >= 0.05 && roll < 0.17) {
    rewardPool = voidWeapons.filter(weapon => weapon.rarity === 'unique');
    poolStart = 0.05;
    poolWidth = 0.12;
  } else if (Number.isFinite(roll) && roll >= 0.17 && roll < 0.50) {
    rewardPool = voidWeapons.filter(weapon => weapon.rarity === 'rare');
    poolStart = 0.17;
    poolWidth = 0.33;
  }

  if (rewardPool?.length && roll >= 0.025 && roll < 0.05) {
    const poolRoll = Math.max(0, Math.min(0.999999999, (roll - poolStart) / poolWidth));
    const index = Math.min(rewardPool.length - 1, Math.floor(poolRoll * rewardPool.length));
    const companion = rewardPool[index];
    const granted = grantCompanion(safe, companion.id, 1);
    Object.assign(safe, granted.saveData);
    reward = { ...(granted.convertedFragments ? {convertedFragments: granted.convertedFragments} : {}), type: 'companion', companionId: companion.id, rarity: companion.rarity, stars: companion.stars, worldId: world, roomNumber: room, claimKey: claim.key };
  } else if (rewardPool?.length) {
    const poolRoll = Math.max(0, Math.min(0.999999999, (roll - poolStart) / poolWidth));
    const index = Math.min(rewardPool.length - 1, Math.floor(poolRoll * rewardPool.length));
    const weapon = rewardPool[index];
    const granted = grantVoidWeapon(safe, weapon.id, 1);
    Object.assign(safe, granted.saveData);
    reward = { ...(granted.convertedFragments ? {convertedFragments: granted.convertedFragments} : {}), type: 'weapon', weaponId: weapon.id, rarity: weapon.rarity, worldId: world, roomNumber: room, claimKey: claim.key };
  } else {
    const amount = 15 + world * 5;
    safe.coreCurrency = Math.max(0, Number(safe.coreCurrency) || 0) + amount;
    reward = { type: 'nexus-fragments', amount, worldId: world, roomNumber: room, claimKey: claim.key };
  }

  safe.pendingVoidWeaponRewards = [...(safe.pendingVoidWeaponRewards || []), reward];
  return { saveData: safe, awarded: true, reward, claimKey: claim.key };
}
