import test from 'node:test';
import assert from 'node:assert/strict';
import {loadProfile, SAVE_KEY} from '../src/systems/profile.js';
import {worlds} from '../src/data/worlds.js';

const restore = profile => loadProfile(() => JSON.stringify(profile));

test('mixed per-core and shared upgrades carry over once without resetting progress', () => {
  assert.equal(SAVE_KEY, 'void_orb_save_v1');
  const saved = {
    coreUpgrades: {ember: {atk: 3, hull: 1}, nova: {atk: 2, hull: 4}, rate: 2, atk: 1},
    coreCurrency: 27, bestRooms: worlds.slice(0, 4).map(world => world.rooms),
    equippedVoidWeapons: {nova: 'eventide-array'}, voidWeaponInventory: {'eventide-array': 1},
    storyProgress: {seenScenes: ['intro'], recoveredFiles: ['log']},
    campaignCheckpoint: {room: 4, build: ['AETHER: GRAVITY WELL']},
    lastSurvivalAward: {id: 'run-1', total: 8}, attackMode: 'lmb'
  };
  const profile = restore(saved);
  assert.deepEqual(profile.coreUpgrades, {atk: 3, hull: 4, rate: 2});
  assert.equal(profile.hardModeUnlocked, true);
  assert.equal(profile.unlockedWorlds, 5);
  assert.equal(profile.bestRooms[4], 0);
  for (const key of ['coreCurrency', 'equippedVoidWeapons', 'voidWeaponInventory',
    'storyProgress', 'campaignCheckpoint', 'lastSurvivalAward', 'attackMode']) {
    assert.deepEqual(profile[key], saved[key], key);
  }
  assert.deepEqual(restore(profile), profile);
});

test('invalid or unavailable storage produces independent playable defaults', () => {
  const empty = loadProfile(() => null);
  const broken = loadProfile(() => '{');
  const blocked = loadProfile(() => { throw new Error('Storage denied'); });
  assert.deepEqual(broken, empty);
  assert.deepEqual(blocked, empty);
  broken.storyProgress.seenScenes.push('intro');
  assert.deepEqual(blocked.storyProgress.seenScenes, []);
  assert.equal(empty.attackMode, 'auto');
  assert.equal(empty.unlockedWorlds, 1);
});

test('profile loading bounds preferences and repairs malformed story fields', () => {
  const profile = restore({
    musicVolume: 2, sfxVolume: -1, musicEnabled: false, lastWorld: 100,
    storyProgress: {seenScenes: 'invalid'}, coreCurrency: -2, attackMode: 'unknown'
  });
  assert.equal(profile.musicVolume, 1);
  assert.equal(profile.sfxVolume, 0);
  assert.equal(profile.musicEnabled, false);
  assert.equal(profile.lastWorld, 0);
  assert.equal(profile.coreCurrency, 0);
  assert.equal(profile.attackMode, 'auto');
  assert.deepEqual(profile.storyProgress, {seenScenes: [], recoveredFiles: []});
});
