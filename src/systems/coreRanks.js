import {cores} from '../data/cores.js?v=19';

export const rankCosts = [50, 100, 150, 200];
export const shardWeights = [50, 25, 15, 8, 2];

export function rollShardCount(rng) {
  const roll = rng();
  let total = 0;
  return 1 + shardWeights.findIndex(weight => {
    total += weight;
    return roll < total / 100;
  });
}
const valid = id => cores.some(core => core.id === id);

export function rankInventory(profile) {
  const coreRanks = {};
  // Older profiles stored a separate balance for each core.
  let coreShards = Number.isSafeInteger(profile.coreShards) ? Math.max(0, profile.coreShards) : 0;
  for (const {id} of cores) {
    const rank = profile.coreRanks?.[id], balance = profile.coreShards?.[id];
    if (Number.isInteger(rank) && rank > 0 && rank <= rankCosts.length) coreRanks[id] = rank;
    if (Number.isSafeInteger(balance) && balance >= 0) coreShards += balance;
  }
  return {coreRanks, coreShards};
}

export function rankUp(profile, id) {
  if (!valid(id)) return null;
  const inventory = rankInventory(profile);
  const {coreRanks, coreShards} = inventory;
  const rank = coreRanks[id] || 0, cost = rankCosts[rank];
  if (!cost || coreShards < cost) return null;
  inventory.coreShards -= cost;
  coreRanks[id] = rank + 1;
  return {...profile, ...inventory};
}
