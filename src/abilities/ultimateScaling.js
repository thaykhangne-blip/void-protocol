// Ultimate rank rules shared by the ability system.
// Mastery rank is a level, not a generic damage multiplier: each core's Q
// interprets that rank according to its own mechanics.
export const MAX_ULTIMATE_MASTERY_RANK = 5;

export function getUltimateMasteryRank(nextRank) {
  return Math.max(0, Math.min(MAX_ULTIMATE_MASTERY_RANK, Math.floor(Number(nextRank) || 0)));
}

export const PRISM_SUMMON_IDS = Object.freeze(['frost', 'ember', 'flash', 'nature']);

// Ranks 1–3 add a distinct element. Every rank strengthens the burst.
// Rank 5 also increases mini-core damage by 50%.
export function getElementalSummonCount(rank) {
  const level = getUltimateMasteryRank(rank);
  return Math.min(PRISM_SUMMON_IDS.length, level + 1);
}

// Checkpoints and recasts may only retain living allies of this Prism run.
export function activePrismSummons(summons, ownerId, rank) {
  if (ownerId !== 'elemental' || !Array.isArray(summons)) return [];
  const remaining = new Set(PRISM_SUMMON_IDS);
  const active = [];
  for (const summon of summons) {
    if (!(summon?.lifeTimer > 0) || !remaining.delete(summon.coreId)) continue;
    active.push({...summon, slot: active.length});
    if (active.length === getElementalSummonCount(rank)) break;
  }
  return active;
}
