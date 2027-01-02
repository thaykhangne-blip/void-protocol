import {worlds, restoreCampaign} from '../data/worlds.js?v=22';
import {audioPreferences} from '../audio/audio.js?v=5';
import {rankInventory} from './coreRanks.js?v=2';
import {chartCourse} from './deliveries.js?v=26';
import {normalizeVoidWeaponSave} from './voidWeapons.js?v=31';

export const SAVE_KEY = 'void_orb_save_v1';

// Older pilots bought each upgrade separately for each core. The shared
// upgrade tree inherits the highest purchased rank, including mixed saves.
function sharedUpgrades(value) {
  if (!value || typeof value !== 'object') return {};
  const trees = Object.values(value).filter(tree => tree && typeof tree === 'object');
  if (!trees.length) return value;
  const ranks = {};
  for (const tree of trees) {
    for (const [key, rank] of Object.entries(tree)) {
      ranks[key] = Math.max(Number(ranks[key]) || 0, Number(rank) || 0);
    }
  }
  for (const key of ['atk', 'crit', 'rate', 'hull', 'armor', 'speed']) {
    if (Number.isFinite(Number(value[key]))) {
      ranks[key] = Math.max(Number(ranks[key]) || 0, Number(value[key]));
    }
  }
  return ranks;
}

// Keep layouts valid even if a save came from a different input device.
export function hudPreferences(value) {
  const options = value || {};
  const percent = (n, min, max) => Number.isFinite(n) ? Math.max(min, Math.min(max, Math.round(n))) : 100;
  const actions = ['dash', 'skill', 'ultimate'];
  const valid = Array.isArray(options.order) && options.order.length === actions.length &&
    actions.every(id => options.order.includes(id));
  return {
    order: valid ? [...options.order] : actions,
    leftHanded: options.leftHanded === true,
    simple: options.simple === true,
    banter: options.banter !== false,
    opacity: percent(options.opacity, 50, 100),
    radar: percent(options.radar, 80, 120),
    stick: percent(options.stick, 80, 120)
  };
}

export function loadProfile(read = () => localStorage.getItem(SAVE_KEY)) {
  let saved;
  try {
    const raw = read();
    if (raw) saved = JSON.parse(raw);
  } catch {
    // A blocked storage backend or invalid JSON still allows a local run.
  }

  const profile = {
    unlockedWorlds: 1, totalRuns: 0, bestRooms: worlds.map(() => 0),
    hardModeByWorld: {}, uiScale: 1, showSignatureOrbit: false, lastWorld: 0,
    coreCurrency: 0, coreUpgrades: {}, voidWeaponInventory: {}, equippedVoidWeapons: {},
    voidWeaponClaims: [], pendingVoidWeaponRewards: [], storyProgress: {},
    ...saved
  };
  Object.assign(profile, rankInventory(profile));
  delete profile.shardTarget;
  profile.coreCurrency = Math.max(0, Number(profile.coreCurrency) || 0);
  profile.coreUpgrades = sharedUpgrades(profile.coreUpgrades);
  if (saved) restoreCampaign(profile);
  if (!profile.hardModeByWorld || typeof profile.hardModeByWorld !== 'object') {
    profile.hardModeByWorld = {};
  }
  const data = normalizeVoidWeaponSave(profile);
  data.deliveryCourse = chartCourse(data.deliveryCourse);
  Object.assign(data, audioPreferences(data));
  if (data.attackMode !== 'lmb') data.attackMode = 'auto';
  data.hud = hudPreferences(data.hud);
  const story = data.storyProgress;
  if (!story || typeof story !== 'object') data.storyProgress = {};
  for (const key of ['seenScenes', 'recoveredFiles']) {
    if (!Array.isArray(data.storyProgress[key])) data.storyProgress[key] = [];
  }
  return data;
}
