import test from 'node:test';
import assert from 'node:assert/strict';
import {validateLayout} from '../scripts/assemble.js';

test('source order is explicit and each source must appear exactly once', () => {
  const files = ['first.js', 'second.js'];
  assert.doesNotThrow(() => validateLayout([...files].reverse(), files));
  assert.throws(() => validateLayout([...files, 'first.js'], files), /Duplicate.*first\.js/);
  assert.throws(() => validateLayout([...files, 'gone.js'], files), /Missing.*gone\.js/);
  assert.throws(() => validateLayout(['first.js'], files), /Add second\.js/);
});
