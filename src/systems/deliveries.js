import {rankInventory, rollShardCount} from './coreRanks.js?v=2';
import {voidWeapons} from '../data/voidWeapons.js?v=11';
import {companions} from '../data/companions.js?v=8';
import {grantVoidWeapon} from './voidWeapons.js?v=31';
import {grantCompanion} from './companions.js?v=8';

const weapons = rarity => voidWeapons.filter(w => w.rarity === rarity);
const legendary = weapons('legendary');
const pools = {
  legendary, signature: legendary.filter(w => w.category === 'signature'),
  companion: companions.filter(c => c.rarity === 'legendary'),
  unique: weapons('unique'), rare: weapons('rare')
};

export const deliveryCost = {1: 500, 10: 4500};
export const pityLimit = 60;
export const courseItems = [...legendary, ...pools.companion];

export function courseTarget(course) {
  return courseItems.find(item => item.id === course?.itemId);
}

// One course for the shared banner. Changing the destination keeps the
// earned guarantee. Clearing it explicitly (null) ends the course.
export function chartCourse(current, itemId = current?.itemId) {
  const course = {itemId, guaranteed: current?.guaranteed === true};
  return courseTarget(course) ? course : null;
}

export function deliveryPreview(save) {
  const target = courseTarget(save.deliveryCourse);
  if (target && save.deliveryCourse.guaranteed) return [target];
  const eligible = save.voidWeaponNextLegendarySignature ? pools.signature :
    save.voidWeaponPity >= pityLimit - 1 ? legendary : courseItems;
  return target && !eligible.includes(target) ? [target, ...eligible] : eligible;
}

// Split the existing Legendary chance so the displayed odds are the roll
// thresholds, including on pull 60 and between draws of the same ten-pull.
export function deliveryRates(save) {
  const signature = save.voidWeaponNextLegendarySignature;
  const pity = save.voidWeaponPity >= pityLimit - 1;
  const chance = pity ? 100 : 5;
  const target = courseTarget(save.deliveryCourse);
  const rates = [];
  if (target) {
    const chosen = save.deliveryCourse.guaranteed ? chance : chance / 2;
    rates.push(['course', target.name, chosen]);
    if (chosen < chance) {
      const label = signature ? 'Other signature weapon' : pity ? 'Other Legendary weapon' : 'Other Legendary';
      rates.push(['other', label, chance - chosen]);
    }
  } else if (signature) {
    rates.push(['signature', 'Signature weapon', chance]);
  } else if (pity) {
    rates.push(['legendary', 'Legendary weapon', chance]);
  } else {
    rates.push(['legendary', 'Legendary weapon', 2.5], ['companion', 'Legendary companion', 2.5]);
  }
  if (!pity) rates.push(['unique', 'Unique weapon', 12], ['rare', 'Rare weapon', 33],
    ['fragments', '50 Nexus Fragments', 25], ['shards', 'Universal Shards ×1–5', 25]);
  return rates;
}

function rollItem(save, tier, pity, rng) {
  if (tier === 'course') return courseTarget(save.deliveryCourse);
  let pool = pools[tier];
  if (tier === 'other') {
    // Keep the normal category split on a miss. Excluding the target
    // here makes the first Legendary exactly 50/50 for every choice.
    const choices = save.voidWeaponNextLegendarySignature ? pools.signature :
      pity || rng() < .5 ? pools.legendary : pools.companion;
    pool = choices.filter(item => item.id !== save.deliveryCourse.itemId);
  }
  return pool[Math.floor(rng() * pool.length)];
}

export function buyDeliveries(profile, count, free = false, rng = Math.random) {
  if (count !== 1 && count !== 10) return null;
  const cost = free ? 0 : deliveryCost[count];
  if (!(profile.coreCurrency >= cost)) return null;
  let save = {...profile, coreCurrency: profile.coreCurrency - cost};
  Object.assign(save, rankInventory(profile));
  const rewards = [];
  for (let i = 0; i < count; i++) {
    const pity = save.voidWeaponPity >= pityLimit - 1;
    const roll = rng();
    let threshold = 0;
    const [tier] = deliveryRates(save).find(([, , chance]) => {
      threshold += chance;
      return roll < threshold / 100;
    });
    const item = tier === 'fragments' || tier === 'shards' ? null : rollItem(save, tier, pity, rng);
    save.voidWeaponPity = item?.rarity === 'legendary' ? 0 : (save.voidWeaponPity || 0) + 1;
    if (tier === 'shards') {
      const amount = rollShardCount(rng);
      save.coreShards += amount;
      rewards.push({type: 'core-shards', amount});
      continue;
    }
    if (!item) {
      save.coreCurrency += 50;
      rewards.push({type: 'nexus-fragments', amount: 50});
      continue;
    }
    const companion = pools.companion.includes(item);
    let courseResult;
    if (tier === 'course' || tier === 'other') {
      courseResult = tier === 'other' ? 'miss' : save.deliveryCourse.guaranteed ? 'guaranteed' : 'win';
      save.deliveryCourse = {...save.deliveryCourse, guaranteed: tier === 'other'};
    }
    // A charted companion or general weapon cannot spend a previously
    // earned signature guarantee. Only an actual signature consumes it.
    if (item.category === 'signature') save.voidWeaponNextLegendarySignature = false;
    else if (pity && item.category === 'general') save.voidWeaponNextLegendarySignature = true;
    const inventory = companion ? save.companionInventory : save.voidWeaponInventory;
    const isNew = !inventory?.[item.id];
    const grant = companion ? grantCompanion(save, item.id) : grantVoidWeapon(save, item.id);
    save = grant.saveData;
    rewards.push({
      ...(companion ? {type: 'companion', companionId: item.id} : {type: 'weapon', weaponId: item.id}),
      rarity: item.rarity, isNew, convertedFragments: grant.convertedFragments || 0,
      ...(courseResult ? {courseResult} : {})
    });
  }
  // Paid results are credited before the animation. Only field rewards
  // belong in the campaign's pending notice queue.
  return {saveData: save, rewards};
}
