import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {runtimeFile} from './runtimeSource.js';
import {loadProfile} from '../src/systems/profile.js';
import {buyDeliveries, deliveryRates} from '../src/systems/deliveries.js';
import {getCompanion} from '../src/systems/companions.js';
import {getVoidWeapon, resolveVoidWeaponMilestoneReward} from '../src/systems/voidWeapons.js';

const fresh = () => ({...loadProfile(() => null), coreCurrency: 5000});
const rolls = (...values) => () => values.shift() ?? .99;

test('shop odds match the pool edges, with no campaign claims', () => {
  const initial = fresh();
  assert.deepEqual(deliveryRates(initial).map(r => r[2]), [2.5, 2.5, 12, 33, 50]);
  for (const [value, type, tier] of [
    [.02499, 'weapon', 'legendary'], [.025, 'companion', 'legendary'],
    [.05, 'weapon', 'unique'], [.17, 'weapon', 'rare'], [.50, 'nexus-fragments']
  ]) {
    const {saveData, rewards: [reward]} = buyDeliveries(initial, 1, false, rolls(value, 0));
    assert.equal(reward.type, type);
    assert.equal(reward.rarity, tier);
    assert.equal(saveData.voidWeaponPity, tier === 'legendary' ? 0 : 1);
    assert.equal(saveData.coreCurrency, tier ? 4500 : 4550);
    assert.deepEqual(saveData.voidWeaponClaims, []);
    assert.deepEqual(saveData.pendingVoidWeaponRewards, []);
  }
  assert.deepEqual(initial, fresh());
});

test('purchases check balance and quantity before rolling', () => {
  const save = {...fresh(), coreCurrency: 499};
  for (const count of [1, 10, -1, 0, 5, '1']) {
    assert.equal(buyDeliveries(save, count, false, () => assert.fail('unexpected roll')), null);
  }
  assert.equal(buyDeliveries(save, 1, true, rolls(.1, 0)).saveData.coreCurrency, 499);
});

test('ten pulls advance the guarantee sequentially and charge the discounted price', () => {
  const save = {...fresh(), voidWeaponPity: 59};
  assert.deepEqual(deliveryRates(save), [['legendary', 'Legendary weapon', 100]]);
  const results = [.95, .999, .03, 0];
  const batch = buyDeliveries(save, 10, false, rolls(...results));
  const rng = rolls(...results);
  const first = buyDeliveries(save, 1, false, rng);
  assert.equal(getVoidWeapon(first.rewards[0].weaponId).category, 'general');
  assert.equal(first.saveData.voidWeaponNextLegendarySignature, true);
  assert.equal(deliveryRates(first.saveData)[0][2], 5);
  assert.equal(getVoidWeapon(batch.rewards[1].weaponId).category, 'signature');
  let current = first.saveData;
  for (let i = 1; i < 10; i++) {
    const single = buyDeliveries(current, 1, false, rng);
    assert.deepEqual(single.rewards[0], batch.rewards[i]);
    current = single.saveData;
  }
  assert.equal(batch.saveData.voidWeaponPity, 8);
  assert.equal(batch.saveData.voidWeaponNextLegendarySignature, false);
  assert.deepEqual(batch.saveData, {...current, coreCurrency: current.coreCurrency + 500});
});

test('a full companion inventory converts excess copies and preserves pending notices', () => {
  const save = {...fresh(), companionInventory: {solace: 5}, voidWeaponPity: 58};
  const field = resolveVoidWeaponMilestoneReward(save, 0, 5, () => .025);
  const restored = loadProfile(() => JSON.stringify(field.saveData));
  assert.equal(restored.pendingVoidWeaponRewards[0].convertedFragments, 50);
  assert.equal(restored.voidWeaponPity, 58);
  const {rewards, saveData} = buyDeliveries(restored, 1, false, rolls(.03, 0));
  assert.equal(rewards[0].convertedFragments, 50);
  assert.equal(rewards[0].isNew, false);
  assert.equal(saveData.coreCurrency, 4600);
  assert.deepEqual(saveData.pendingVoidWeaponRewards, restored.pendingVoidWeaponRewards);
});

function field(saveData = fresh()) {
  const status = {textContent: ''};
  const env = {
    saveData, status, player: {x: 100, y: 100}, state: 'collapse', currentWorld: 0,
    room: 5, level: 6, survival: null, W: 800, H: 600, blackHole: {x: 150, y: 200, spin: 0, r: 40},
    xpDrops: [], particles: [], levelUpsPending: 0, coreEvolutionQueue: [],
    collapseAge: 0, collapseTimer: 2.45, compactEffectsByLife() {},
    $: () => status, persist() {}, sfx() {}, getCompanion, getVoidWeapon,
    showModal: () => assert.fail('campaign delivery blocked play'),
    showPortals: () => { env.state = 'portal'; },
    resolveVoidWeaponMilestoneReward: (...args) => resolveVoidWeaponMilestoneReward(...args, () => .7)
  };
  vm.runInNewContext(['ui/deliveries', 'campaign/deliveries', 'loop/collapse'].map(runtimeFile).join('\n'), env);
  return env;
}

test('milestone boxes grant once before revealing and never interrupt the portal transition', () => {
  const game = field();
  game.updateCollapse(.01);
  assert.equal(game.saveData.coreCurrency, 5015);
  assert.equal(game.saveData.pendingVoidWeaponRewards.length, 1);
  assert.equal(game.status.textContent, '');
  game.updateFieldDelivery(.6);
  assert.match(game.status.textContent, /15 Nexus Fragments/);
  assert.equal(game.saveData.pendingVoidWeaponRewards.length, 0);
  assert.equal(game.state, 'collapse');
  game.updateCollapse(2.45);
  assert.equal(game.state, 'portal');
  const replay = field(game.saveData);
  replay.updateCollapse(.01);
  replay.updateFieldDelivery(.6);
  assert.equal(replay.status.textContent, '');
  assert.equal(replay.saveData.coreCurrency, 5015);
});

test('an interrupted drop resumes as a notice without rolling or paying twice', () => {
  const game = field();
  game.updateCollapse(.01);
  const resumed = field(loadProfile(() => JSON.stringify(game.saveData)));
  resumed.state = 'playing';
  resumed.survival = {};
  resumed.updateFieldDelivery(1);
  assert.equal(resumed.status.textContent, '');
  resumed.survival = null;
  resumed.updateFieldDelivery(.6);
  assert.match(resumed.status.textContent, /15 Nexus Fragments/);
  assert.equal(resumed.saveData.pendingVoidWeaponRewards.length, 0);
  assert.equal(resumed.saveData.coreCurrency, 5015);
  assert.equal(resumed.state, 'playing');
});
