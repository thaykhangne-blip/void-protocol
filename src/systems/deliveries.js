import {voidWeapons} from '../data/voidWeapons.js?v=8';
import {companions} from '../data/companions.js?v=4';
import {grantVoidWeapon} from './voidWeapons.js?v=19';
import {grantCompanion} from './companions.js?v=4';

const weapons = rarity => voidWeapons.filter(w => w.rarity === rarity);
const legendary = weapons('legendary');
const pools = {
  legendary, signature: legendary.filter(w => w.category === 'signature'),
  companion: companions.filter(c => c.rarity === 'legendary'),
  unique: weapons('unique'), rare: weapons('rare')
};

export const deliveryCost = {1: 500, 10: 4500};
export const pityLimit = 60;

// The displayed next-pull rates and the actual roll use the same table.
// A guaranteed legendary is always a weapon. The next legendary after
// a general weapon obtained at the limit must be a signature weapon.
export function deliveryRates(save) {
  const signature = save.voidWeaponNextLegendarySignature;
  const tier = signature ? 'signature' : 'legendary';
  const label = signature ? 'Signature weapon' : 'Legendary weapon';
  if (save.voidWeaponPity >= pityLimit - 1) return [[tier, label, 100]];
  return [
    [tier, label, signature ? 5 : 2.5],
    ...(signature ? [] : [['companion', 'Legendary companion', 2.5]]),
    ['unique', 'Unique weapon', 12],
    ['rare', 'Rare weapon', 33],
    ['fragments', '50 Nexus Fragments', 50]
  ];
}

export function buyDeliveries(profile, count, free = false, rng = Math.random) {
  if (count !== 1 && count !== 10) return null;
  const cost = free ? 0 : deliveryCost[count];
  if (!(profile.coreCurrency >= cost)) return null;
  let save = {...profile, coreCurrency: profile.coreCurrency - cost};
  const rewards = [];
  for (let i = 0; i < count; i++) {
    const guaranteed = save.voidWeaponPity >= pityLimit - 1;
    const roll = rng();
    let threshold = 0;
    const [tier] = deliveryRates(save).find(([, , chance]) => {
      threshold += chance;
      return roll < threshold / 100;
    });
    const high = ['legendary', 'signature', 'companion'].includes(tier);
    save.voidWeaponPity = high ? 0 : (save.voidWeaponPity || 0) + 1;
    if (tier === 'fragments') {
      save.coreCurrency += 50;
      rewards.push({type: 'nexus-fragments', amount: 50});
      continue;
    }
    const pool = pools[tier];
    const item = pool[Math.floor(rng() * pool.length)];
    const companion = tier === 'companion';
    if (tier === 'signature') save.voidWeaponNextLegendarySignature = false;
    else if (guaranteed && item.category === 'general') save.voidWeaponNextLegendarySignature = true;
    const inventory = companion ? save.companionInventory : save.voidWeaponInventory;
    const isNew = !inventory?.[item.id];
    const grant = companion ? grantCompanion(save, item.id) : grantVoidWeapon(save, item.id);
    save = grant.saveData;
    rewards.push({
      ...(companion ? {type: 'companion', companionId: item.id} : {type: 'weapon', weaponId: item.id}),
      rarity: item.rarity, isNew, convertedFragments: grant.convertedFragments || 0
    });
  }
  // Paid results are credited before the animation. Only field rewards
  // belong in the campaign's pending notice queue.
  return {saveData: save, rewards};
}
