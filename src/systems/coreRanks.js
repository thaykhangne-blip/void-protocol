import {cores} from '../data/cores.js?v=19';

export const rankCosts = [50, 100, 150, 200];
export const shardsPerBox = 10;
const valid = id => cores.some(core => core.id === id);

export function rankInventory(profile) {
  const coreRanks = {}, coreShards = {};
  for (const {id} of cores) {
    const rank = profile.coreRanks?.[id], balance = profile.coreShards?.[id];
    if (Number.isInteger(rank) && rank > 0 && rank <= rankCosts.length) coreRanks[id] = rank;
    if (Number.isSafeInteger(balance) && balance >= 0) coreShards[id] = balance;
  }
  const shardTarget = valid(profile.shardTarget) ? profile.shardTarget : cores[0].id;
  return {coreRanks, coreShards, shardTarget};
}

export function rankUp(profile, id) {
  if (!valid(id)) return null;
  const inventory = rankInventory(profile);
  const {coreRanks, coreShards} = inventory;
  const rank = coreRanks[id] || 0, cost = rankCosts[rank];
  if (!cost || !(coreShards[id] >= cost)) return null;
  coreShards[id] -= cost;
  coreRanks[id] = rank + 1;
  return {...profile, ...inventory};
}
