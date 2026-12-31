import test from 'node:test';
import assert from 'node:assert/strict';
import {Flight} from '../src/systems/flight.js';
import {createMovement, flyToPortal} from '../src/systems/controls.js';
import {cores} from '../src/data/cores.js';

function simulate(coreId, hz) {
  const body = new Flight(), pilot = {x: 0, y: 0};
  const cruise = 200;
  function hold(x, y, seconds) {
    for (let i = 0; i < Math.round(hz * seconds); i++) {
      body.move(pilot, x, y, cruise, 1 / hz, {coreId});
      assert.ok(Math.hypot(body.vx, body.vy) <= cruise + 1e-8);
    }
    return {...pilot, vx: body.vx, vy: body.vy};
  }
  return [
    hold(1, 0, .1), hold(1, 0, .9), hold(0, 1, .1), hold(0, 1, .9),
    hold(0, -1, 1.2), hold(0, 0, .6)
  ];
}

test('all cores accelerate to equipped speed, arc into turns and glide according to their weight', () => {
  const responses = new Map();
  for (const {id} of cores) {
    const [launch, cruise, turn, straight, reverse, stop] = simulate(id, 60);
    assert.ok(launch.vx > 0 && launch.vx < 200);
    assert.ok(cruise.vx > 199.49);
    assert.ok(turn.x > cruise.x && turn.vx > 0 && turn.vy > 0);
    assert.ok(straight.vy > 199.49 && reverse.vy < 0);
    assert.ok(stop.y < reverse.y && reverse.y - stop.y >= 24.9 && reverse.y - stop.y <= 50.01);
    assert.equal(Math.hypot(stop.vx, stop.vy), 0);
    responses.set(id, launch.vx);
  }
  assert.equal(responses.get('flash'), Math.max(...responses.values()));
  assert.equal(responses.get('nova'), Math.min(...responses.values()));
});

test('the same steering sequence at 30, 60 and 120 Hz gives the same path', () => {
  for (const {id} of cores) {
    const slow = simulate(id, 30);
    for (const hz of [60, 120]) {
      const fast = simulate(id, hz);
      slow.forEach((point, i) => {
        for (const axis of ['x', 'y']) {
          assert.ok(Math.abs(point[axis] - fast[i][axis]) < .025, id + ' ' + axis);
        }
      });
    }
  }
});

test('diagonal thrust, dashes, braking and focus resets cannot leave excess speed', () => {
  const input = createMovement(), body = input.flight, p = {x: 0, y: 0};
  input.key('KeyW', true);
  input.key('KeyD', true);
  body.move(p, input.x, input.y, 300, 2);
  assert.ok(Math.abs(Math.hypot(body.vx, body.vy) - 300) < .001);
  const distance = body.move(p, -1, 0, 300, .025, {dash: true});
  assert.ok(Math.abs(distance - 21) < 1e-6);
  assert.deepEqual([body.vx, body.vy], [-300, 0]);
  assert.ok(body.move(p, -1, 0, 300, .025) <= 7.5);
  input.clear();
  assert.equal(body.move(p, 0, 0, 300, .016), 0);
  assert.ok(Math.abs(input.headingX - Math.SQRT1_2) < 1e-9);
});

test('walls stop the normal component and leave tangential speed intact', () => {
  const p = {x: 0, y: 0}, b = new Flight();
  const blocked = x => x >= 9 && x <= 16;
  const u = Math.SQRT1_2;
  b.move(p, u, u, 360, .033, {dash: true, blocked});
  assert.ok(p.x < 9 && p.y > 20);
  assert.ok(b.vx === 0 && b.vy > 0);
  b.move(p, 0, 1, 360, .033, {bounds: {left: 0, top: 0, bottom: 25, right: 100}});
  assert.equal(p.y, 25);
  assert.equal(b.vy, 0);
  assert.equal(b.move(p, 0, 0, 360, .02), 0);
});

test('touch targets and station courses stop without overshooting or drifting', () => {
  const input = createMovement(), p = {x: 90, y: 80};
  input.touchAt(2, 95, 80, p);
  for (let i = 0; i < 20; i++) {
    const distance = input.updateTouch(p);
    input.flight.move(p, input.x, input.y, 290, .033, {distance: distance <= 2 ? 0 : distance});
    assert.ok(p.x <= 95);
  }
  assert.ok(p.x >= 93 && input.flight.vx === 0);
  input.releaseTouch(2);
  input.course = {x: 125, y: 170};
  for (let i = 0; i < 90; i++) flyToPortal(p, input, [], 600, 400, .016, false, 'nova', true);
  assert.deepEqual(p, {x: 125, y: 170});
  assert.equal(input.course, null);
  assert.equal(input.flight.vy, 0);
});

test('every core has a distinct WASD response at base and upgraded speed', () => {
  const expected = {
    flash: [.30, 25], ember: [.33, 28], vengeance: [.36, 32], remielle: [.38, 35],
    elemental: [.40, 38], nature: [.43, 42], frost: [.46, 46], corvus: [.41, 40], nova: [.50, 50]
  };
  for (const {id: coreId} of cores) {
    const [rise, glide] = expected[coreId];
    for (const speed of [180, 340]) {
      const body = new Flight(), p = {x: 0, y: 0};
      body.move(p, 1, 0, speed, rise, {coreId});
      assert.ok(Math.abs(body.vx / speed - .95) < 1e-8, coreId);
      body.move(p, 1, 0, speed, 2, {coreId});
      const from = p.x;
      for (let i = 0; i < 60; i++) body.move(p, 0, 0, speed, 1 / 60, {coreId});
      assert.ok(Math.abs(p.x - from - glide) < .001, coreId);
      assert.equal(body.vx, 0);
      body.move(p, -1, 0, speed, .016, {coreId});
      const moved = body.move(p, 1, 0, speed, .016, {coreId, dash: true});
      assert.ok(Math.abs(moved - speed * 2.8 * .016) < 1e-8, coreId);
    }
  }
});

test('releasing touch mid-flight stops immediately and idle pilots stay in bounds', () => {
  const input = createMovement(), p = {x: 32, y: 50};
  input.touchAt(1, 170, 50, p);
  input.flight.move(p, 1, 0, 210, .1, {distance: 138, coreId: 'nova'});
  assert.ok(input.flight.vx > 0);
  input.releaseTouch(1);
  assert.equal(input.flight.vx, 0);
  p.y = -20;
  input.flight.move(p, 0, 0, 210, .02, {bounds: {left: 0, right: 200, top: 12, bottom: 180}});
  assert.equal(p.y, 12);
});
