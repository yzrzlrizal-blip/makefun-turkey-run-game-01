// Gobble Dash — the world: the turkey, the farmer, and everything
// the turkey runs past. One update() step moves the whole chase;
// the renderer only ever reads this state, never changes it.

import {
  GROUND_Y, RUN_SPEED, GRAVITY, JUMP_VELOCITY, DOUBLE_JUMP_VELOCITY,
  DASH_SPEED, DASH_SECONDS, DASH_RECHARGE, TURKEY_X, TURKEY_W, TURKEY_H,
  TURKEY_DUCK_H, FARMER_START_GAP, FARMER_CATCH_GAP, FARMER_GAIN_ON_HIT,
  FARMER_GAIN_PER_SECOND, FARMER_PUSHBACK_ON_CORN, FARMER_PUSHBACK_ON_GOLDEN,
  ESCAPE_DISTANCE_M, PX_PER_M, SPAWN_AHEAD_PX, MIN_GAP_PX, MAX_GAP_PX,
  SCORE_PER_M, SCORE_CORN, SCORE_GOLDEN_CORN, START_LIVES,
  INVINCIBLE_SECONDS, ZONES,
} from './config.js';
import { makeRng, rollInt, pick, chance } from './random.js';

// What can stand in the turkey's way, per zone.
const HAZARDS_BY_ZONE = [
  ['fence', 'haybale', 'fence', 'haybale', 'pumpkin'],
  ['pumpkin', 'scarecrow', 'haybale', 'pumpkin', 'fence'],
  ['oven', 'knife', 'pot', 'oven', 'knife', 'pot'],
];

export function zoneFor(distanceM) {
  for (const z of ZONES) {
    if (distanceM >= z.fromM && distanceM < z.toM) return z;
  }
  return ZONES[ZONES.length - 1];
}

export class World {
  constructor(seed = 1) {
    this.seed = seed;
    this.rng = makeRng(seed);
    this.reset();
  }

  reset() {
    this.rng = makeRng(this.seed);
    this.time = 0;
    this.distanceM = 0;
    this.score = 0;
    this.lives = START_LIVES;
    this.corn = 0;
    this.goldenCorn = 0;
    this.featherShield = false;
    this.turkeyY = GROUND_Y - TURKEY_H; // top of the turkey sprite
    this.turkeyVy = 0;
    this.onGround = true;
    this.jumpsUsed = 0;
    this.ducking = false;
    this.dashTimeLeft = 0;
    this.dashMeter = 1; // 0..1, full means a dash is ready
    this.farmerGap = FARMER_START_GAP;
    this.farmerShouted = false;
    this.invincibleTime = 0;
    this.zone = zoneFor(0);
    this.zoneBanner = null; // { text, t } while a zone title shows
    this.nextSpawnX = 900; // world x of the next thing to spawn
    this.obstacles = []; // { kind, x, w, h, y, phase }
    this.pickups = []; // { kind, x, y, taken }
    this.hiding = false; // ducking behind a hay bale
    this.events = []; // one-frame notices for the main loop: { type }
    this.finished = null; // 'escaped' | 'caught' once the run ends
    this.showZoneBanner('FARMYARD', 'Run, turkey, run!');
  }

  showZoneBanner(text, sub) {
    this.zoneBanner = { text, sub, t: 0 };
  }

  // --- the turkey's moves ---

  tryJump() {
    if (this.finished) return false;
    if (this.onGround) {
      this.turkeyVy = JUMP_VELOCITY;
      this.onGround = false;
      this.jumpsUsed = 1;
      this.ducking = false;
      this.events.push({ type: 'jump' });
      return true;
    }
    if (this.jumpsUsed < 2) {
      this.turkeyVy = DOUBLE_JUMP_VELOCITY;
      this.jumpsUsed = 2;
      this.events.push({ type: 'doubleJump' });
      return true;
    }
    return false;
  }

  tryDash() {
    if (this.finished) return false;
    if (this.dashMeter >= 1 && this.dashTimeLeft <= 0) {
      this.dashTimeLeft = DASH_SECONDS;
      this.dashMeter = 0;
      this.events.push({ type: 'dash' });
      return true;
    }
    return false;
  }

  setDucking(down) {
    if (this.finished) return;
    this.ducking = down && this.onGround;
  }

  // --- the chase ---

  stumble() {
    if (this.invincibleTime > 0 || this.finished) return;
    if (this.featherShield) {
      this.featherShield = false;
      this.invincibleTime = INVINCIBLE_SECONDS;
      this.events.push({ type: 'shieldBreak' });
      return;
    }
    this.lives -= 1;
    this.farmerGap -= FARMER_GAIN_ON_HIT;
    this.invincibleTime = INVINCIBLE_SECONDS;
    this.events.push({ type: 'thud' });
    if (this.lives <= 0 || this.farmerGap <= FARMER_CATCH_GAP) {
      this.finish('caught');
    }
  }

  finish(how) {
    if (this.finished) return;
    this.finished = how;
    this.events.push({ type: how });
  }

  // --- spawning ---

  // The world is an endless strip; things spawn ahead of the turkey and
  // scroll past. spawnX tracks the world coordinate of the next slot.
  spawnAhead() {
    const front = TURKEY_X + SPAWN_AHEAD_PX;
    while (this.nextSpawnX < front) {
      const x = this.nextSpawnX;
      const zoneIndex = Math.min(2, Math.floor(this.distanceM / 300));
      const kind = pick(this.rng, HAZARDS_BY_ZONE[zoneIndex]);
      const gap = rollInt(this.rng, MIN_GAP_PX, MAX_GAP_PX);
      this.obstacles.push(this.makeObstacle(kind, x));
      // Corn trails: a little arc over low hazards, a line after tall ones.
      if (chance(this.rng, 0.55)) this.spawnCornRun(x + 40, kind);
      if (chance(this.rng, 0.12)) {
        this.pickups.push({ kind: 'golden', x: x + rollInt(this.rng, 90, 200), y: GROUND_Y - 190, taken: false });
      }
      if (chance(this.rng, 0.1)) {
        this.pickups.push({ kind: 'feather', x: x + rollInt(this.rng, 120, 260), y: GROUND_Y - 150, taken: false });
      }
      this.nextSpawnX = x + gap + this.obstacleWidth(kind);
    }
  }

  obstacleWidth(kind) {
    switch (kind) {
      case 'fence': return 46;
      case 'haybale': return 90;
      case 'pumpkin': return 64;
      case 'scarecrow': return 56;
      case 'oven': return 110;
      case 'knife': return 30;
      case 'pot': return 70;
      default: return 60;
    }
  }

  makeObstacle(kind, x) {
    const base = { kind, x, phase: this.rng() * Math.PI * 2 };
    switch (kind) {
      case 'fence': return { ...base, w: 46, h: 74, y: GROUND_Y - 74 };
      case 'haybale': return { ...base, w: 90, h: 78, y: GROUND_Y - 78 };
      case 'pumpkin': return { ...base, w: 64, h: 58, y: GROUND_Y - 58, rolling: true };
      case 'scarecrow': return { ...base, w: 56, h: 130, y: GROUND_Y - 130 };
      case 'oven': return { ...base, w: 110, h: 120, y: GROUND_Y - 120 };
      case 'knife': return { ...base, w: 30, h: 150, y: GROUND_Y - 260, swinging: true };
      case 'pot': return { ...base, w: 70, h: 54, y: GROUND_Y - 54 };
      default: return { ...base, w: 50, h: 60, y: GROUND_Y - 60 };
    }
  }

  spawnCornRun(x, kind) {
    const low = kind === 'fence' || kind === 'pot' || kind === 'pumpkin';
    const ys = low
      ? [GROUND_Y - 200, GROUND_Y - 230, GROUND_Y - 200]
      : [GROUND_Y - 110, GROUND_Y - 110, GROUND_Y - 110];
    ys.forEach((y, i) => {
      this.pickups.push({ kind: 'corn', x: x + i * 46, y, taken: false });
    });
    // A ground line of corn before the hazard, gathered on the run in:
    // the arc over a hazard is for jumpers, this line is for runners.
    if (chance(this.rng, 0.4)) {
      for (let i = 0; i < 3; i++) {
        this.pickups.push({ kind: 'corn', x: x - 170 + i * 46, y: GROUND_Y - 110, taken: false });
      }
    }
  }

  // --- one step of the chase ---

  update(dt) {
    if (this.finished) {
      this.time += dt;
      return;
    }
    this.time += dt;
    const speed = this.dashTimeLeft > 0 ? DASH_SPEED : RUN_SPEED;
    if (this.dashTimeLeft > 0) this.dashTimeLeft -= dt;
    if (this.dashMeter < 1) this.dashMeter = Math.min(1, this.dashMeter + dt / DASH_RECHARGE);

    // The turkey runs; the world scrolls past it.
    const dx = speed * dt;
    this.distanceM += dx / PX_PER_M;
    this.score += (dx / PX_PER_M) * SCORE_PER_M;
    this.nextSpawnX -= dx;
    for (const o of this.obstacles) {
      o.x -= dx;
      if (o.rolling) o.x -= dx * 0.25; // pumpkins roll toward the turkey
      if (o.swinging) o.phase += dt * 3.2;
    }
    for (const p of this.pickups) p.x -= dx;
    this.obstacles = this.obstacles.filter((o) => o.x + o.w > -80);
    this.pickups = this.pickups.filter((p) => p.x > -60 && !p.taken);
    this.spawnAhead();

    // Gravity and landing.
    if (!this.onGround) {
      this.turkeyVy += GRAVITY * dt;
      this.turkeyY += this.turkeyVy * dt;
      if (this.turkeyY >= GROUND_Y - TURKEY_H) {
        this.turkeyY = GROUND_Y - TURKEY_H;
        this.turkeyVy = 0;
        this.onGround = true;
        this.jumpsUsed = 0;
      }
    }

    // The farmer never stops: he creeps closer, and every stumble
    // hands him a leap forward. Ducking behind a hay bale holds him.
    this.hiding = false;
    if (this.ducking) {
      const bale = this.obstacles.find(
        (o) => o.kind === 'haybale' && TURKEY_X + TURKEY_W > o.x && TURKEY_X < o.x + o.w,
      );
      if (bale) this.hiding = true;
    }
    if (!this.hiding) {
      this.farmerGap -= FARMER_GAIN_PER_SECOND * dt;
      if (this.farmerGap < 130 && !this.farmerShouted) {
        this.farmerShouted = true;
        this.events.push({ type: 'farmerShout' });
      }
      if (this.farmerGap <= FARMER_CATCH_GAP) this.finish('caught');
    }
    if (this.invincibleTime > 0) this.invincibleTime -= dt;

    // Zone changes get a banner and a chime.
    const z = zoneFor(this.distanceM);
    if (z !== this.zone) {
      this.zone = z;
      this.showZoneBanner(z.name, z.name === 'THE KITCHEN' ? 'Mind the oven!' : 'Keep running!');
      this.events.push({ type: 'zoneChange' });
    }
    if (this.zoneBanner) {
      this.zoneBanner.t += dt;
      if (this.zoneBanner.t > 2.2) this.zoneBanner = null;
    }

    // Pickups: a corn's box is generous on purpose — collecting feels good.
    // The turkey's box follows its real height: turkeyY drops as it jumps,
    // and ducking shrinks the box to the ducked height. Pickups are
    // collected by nearness to the turkey's centre, so a corn arc over a
    // hazard is gathered on the way over it.
    const th = this.ducking ? TURKEY_DUCK_H : TURKEY_H;
    const ty = this.ducking ? GROUND_Y - TURKEY_DUCK_H : this.turkeyY;
    const tcx = TURKEY_X + TURKEY_W / 2;
    const tcy = ty + th / 2;
    for (const p of this.pickups) {
      if (p.taken) continue;
      const cx = p.x + 16;
      const cy = p.y + 16;
      if (Math.abs(cx - tcx) < 56 && Math.abs(cy - tcy) < 75) {
        p.taken = true;
        if (p.kind === 'corn') {
          this.score += SCORE_CORN;
          this.corn += 1;
          this.farmerGap = Math.min(FARMER_START_GAP, this.farmerGap + FARMER_PUSHBACK_ON_CORN);
          this.events.push({ type: 'corn' });
        } else if (p.kind === 'golden') {
          this.score += SCORE_GOLDEN_CORN;
          this.goldenCorn += 1;
          this.farmerGap = Math.min(FARMER_START_GAP, this.farmerGap + FARMER_PUSHBACK_ON_GOLDEN);
          this.events.push({ type: 'goldenCorn' });
        } else {
          this.featherShield = true;
          this.events.push({ type: 'feather' });
        }
      }
    }

    // Collisions: the turkey's box against each hazard's box. A swinging
    // knife only bites while its blade hangs low; a ducked turkey slides
    // under it. The oven's flames are the top third of the oven. Round
    // hazards (hay bale, scarecrow) forgive a few pixels at their edges,
    // the way a platformer should: their drawn shape is rounder than
    // their box.
    for (const o of this.obstacles) {
      if (this.invincibleTime > 0) break;
      let ox = o.x;
      let ow = o.w;
      let oy = o.y;
      let oh = o.h;
      if (o.kind === 'knife') {
        const swing = Math.sin(o.phase) * 34;
        oy = o.y + 60 + swing;
        oh = 90;
        ox = o.x + 4;
        ow = 22;
      } else if (o.kind === 'oven') {
        oy = o.y; // flames lick above the oven body
        oh = o.h + 26;
      } else if (o.kind === 'haybale') {
        ox = o.x + 10;
        ow = o.w - 20;
        oy = o.y + 8;
        oh = o.h - 8;
      } else if (o.kind === 'pumpkin') {
        // Round and rolling: forgive its edges the same way.
        ox = o.x + 8;
        ow = o.w - 16;
        oy = o.y + 6;
        oh = o.h - 6;
      } else if (o.kind === 'scarecrow') {
        ox = o.x + 8;
        ow = o.w - 16;
      }
      const overlapX = TURKEY_X + 12 < ox + ow && TURKEY_X + TURKEY_W - 12 > ox;
      const overlapY = ty + 6 < oy + oh && ty + th - 4 > oy;
      if (overlapX && overlapY) {
        this.stumble();
        break;
      }
    }

    // The forest gate: 1000 metres and the turkey is free.
    if (this.distanceM >= ESCAPE_DISTANCE_M) {
      this.score += 500;
      this.finish('escaped');
    }
  }
}
