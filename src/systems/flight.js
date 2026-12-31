// Time to 95% of equipped speed (seconds) and stopping distance at
// cruise (world pixels). Upgrades still set each pilot's maximum speed.
const handling = {
  flash:     {rise: .30, glide: 25},
  ember:     {rise: .33, glide: 28},
  vengeance: {rise: .36, glide: 32},
  remielle:  {rise: .38, glide: 35},
  elemental: {rise: .40, glide: 38},
  nature:    {rise: .43, glide: 42},
  frost:     {rise: .46, glide: 46},
  corvus:    {rise: .41, glide: 40},
  nova:      {rise: .50, glide: 50}
};

// One transient body per input controller. Never store velocity on a pilot
// that might be serialized into a checkpoint or moved by the camera.
export class Flight {
  constructor() {
    this.stop();
  }

  stop() {
    this.vx = 0;
    this.vy = 0;
  }

  move(pilot, x, y, speed, dt, {
    coreId, bounds, blocked, dash = false, distance = Infinity
  } = {}) {
    if (dt <= 0) return 0;
    if (distance <= 0 || speed <= 0) {
      this.stop();
      return 0;
    }
    const tx = speed * x, ty = speed * y;
    const profile = handling[coreId] ?? handling.elemental;
    let dx, dy;
    if (dash) {
      // Dashes override steering immediately. Keep only normal cruise
      // velocity when the boost expires so it cannot extend the dash.
      this.vx = tx;
      this.vy = ty;
      dx = tx * 2.8 * dt;
      dy = ty * 2.8 * dt;
    } else if (!x && !y) {
      // Constant braking force. Integrate only to the instant of rest,
      // including when it falls between frames. Short taps barely drift.
      const v = Math.hypot(this.vx, this.vy);
      const stopTime = 2 * profile.glide * v / (speed * speed);
      const duration = Math.min(dt, stopTime);
      const remaining = stopTime ? 1 - duration / stopTime : 0;
      const travel = duration * (1 + remaining) / 2;
      dx = this.vx * travel;
      dy = this.vy * travel;
      this.vx *= remaining;
      this.vy *= remaining;
    } else {
      // A finger or plotted course specifies an endpoint. Retain precise
      // steering there. WASD applies thrust and preserves lateral motion.
      const dragTime = Number.isFinite(distance) ? .046 : profile.rise / Math.log(20);
      // Integrate dv/dt = (target - v) / dragTime exactly over this tick.
      // A turn preserves momentum perpendicular to the new thrust.
      const gain = -Math.expm1(-dt / dragTime);
      const ax = (tx - this.vx) * gain, ay = (ty - this.vy) * gain;
      dx = tx * dt - ax * dragTime;
      dy = ty * dt - ay * dragTime;
      this.vx += ax;
      this.vy += ay;
    }

    // Stop at the finger or navigation target without orbiting it.
    if (dx * x + dy * y >= distance) {
      dx = x * distance;
      dy = y * distance;
      this.stop();
    }
    const startX = pilot.x, startY = pilot.y;
    // Resolve axes separately so sliding along a wall retains tangential
    // speed. Short substeps keep a boosted core from skipping thin walls.
    const steps = blocked ? Math.max(1, Math.ceil(Math.hypot(dx, dy) / 6)) : 1;
    for (let i = 0; i < steps; i++) {
      const nx = pilot.x + dx / steps, ny = pilot.y + dy / steps;
      if (blocked && blocked(nx, pilot.y, pilot.r)) this.vx = dx = 0;
      else pilot.x = nx;
      if (blocked && blocked(pilot.x, ny, pilot.r)) this.vy = dy = 0;
      else pilot.y = ny;
    }
    if (bounds) {
      const {left, right, top, bottom} = bounds;
      const nx = Math.max(left, Math.min(right, pilot.x));
      const ny = Math.max(top, Math.min(bottom, pilot.y));
      if (nx !== pilot.x) this.vx = 0;
      if (ny !== pilot.y) this.vy = 0;
      pilot.x = nx;
      pilot.y = ny;
    }
    return Math.hypot(pilot.x - startX, pilot.y - startY);
  }
}
