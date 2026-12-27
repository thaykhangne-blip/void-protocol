import test from 'node:test';
import assert from 'node:assert/strict';
import { canvasSize, shouldSimulate, shouldPaint } from '../src/systems/framePolicy.js';

test('standard displays use native pixels and small HiDPI displays get up to 2x', () => {
 assert.deepEqual(canvasSize(1280, 720, 1), { width: 1280, height: 720 });
 assert.deepEqual(canvasSize(390, 844, 3), { width: 780, height: 1688 });
 assert.deepEqual(canvasSize(800, 600, 1.25), { width: 1000, height: 750 });
});

test('large displays limit supersampling without undersampling the viewport', () => {
 const { width, height } = canvasSize(1920, 1080, 2);
 assert.ok(width >= 1920 && height >= 1080 && width * height < 4_200_000);
 assert.ok(Math.abs(width / height - 16 / 9) < .002);
 assert.deepEqual(canvasSize(3840, 2160, 2), { width: 3840, height: 2160 });
});

test('active rooms and transitions advance and paint even with reduced motion', () => {
 for (const state of ['playing','portalDepart','portal','portalTransition','roomTransition','collapse','levelupIntro']) {
  const active = shouldSimulate(state, null, null);
  assert.equal(active, true, state);
  assert.equal(shouldPaint(state, 1, false, active, true), true, state);
 }
 assert.equal(shouldSimulate('shop', {phase:'in'}, null), true);
});

test('suspended screens never tick combat and repaint upon invalidation only', () => {
 for (const state of ['paused','settings','shop','levelup','evolution','cutscene','coreselect','dead']) {
  assert.equal(shouldSimulate(state, null, null), false, state);
  assert.equal(shouldPaint(state, 10000, false, false, false), false, state);
  assert.equal(shouldPaint(state, 0, true, false, true), true, state);
 }
 assert.equal(shouldSimulate('paused', {phase:'in'}, {timer:1}), false);
 assert.equal(shouldSimulate('settings', null, {timer:1}), false);
});

test('decorative menu animations are paced separately from gameplay', () => {
 for (const [state, interval] of [['start', 1000 / 30], ['worldselect', 100]]) {
  assert.equal(shouldSimulate(state, null, null), false);
  assert.equal(shouldPaint(state, 16, false, false, false), false);
  assert.equal(shouldPaint(state, interval, false, false, false), true);
  assert.equal(shouldPaint(state, 500, false, false, true), false);
  assert.equal(shouldPaint(state, 0, true, false, true), true);
 }
});
