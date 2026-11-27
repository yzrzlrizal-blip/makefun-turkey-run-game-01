// Gobble Dash — deterministic screenshot states.
// ?shot=start|play|kitchen|escaped|caught&seed=N stages one fixed scene
// and renders it with the game's own code, so the screenshots are real
// renders of the game: the same seed always stages the same frame.

import { GROUND_Y, TURKEY_H, TURKEY_X, TURKEY_W } from './config.js';

// A simple auto-player for staging: jump over what stands in the way,
// duck under a swinging knife. It plays the game the way a player
// would, so the staged frame shows a healthy mid-run turkey.
//
// Jump timing matters: the turkey's arc only clears a hazard's top for
// part of its flight, so it jumps late (close in) and spends its double
// jump on the tall ones (oven, scarecrow) rather than jumping early
// and landing on top of them.
export function autoPlay(world) {
  let nearest = null;
  for (const o of world.obstacles) {
    if (o.x + o.w > TURKEY_X && o.x < TURKEY_X + 320) {
      if (!nearest || o.x < nearest.x) nearest = o;
    }
  }
  if (!nearest) {
    world.setDucking(false);
    return;
  }
  const dist = nearest.x - (TURKEY_X + TURKEY_W);
  if (nearest.kind === 'knife') {
    // The blade hangs low: duck under it until it has fully passed the
    // turkey, not just reached it — its swing can still bite a standing
    // bird on the way through.
    world.setDucking(dist < 220 && dist > -100);
    return;
  }
  world.setDucking(false);
  // Pumpkins roll toward the turkey, so they arrive sooner than they
  // look: jump for them earlier than for the rest.
  const jumpAt = nearest.kind === 'pumpkin' ? 150 : 100;
  const doubleAt = nearest.kind === 'pumpkin' ? 100 : 80;
  if (world.onGround && dist < jumpAt) {
    world.tryJump();
  } else if (!world.onGround && world.jumpsUsed < 2 && world.turkeyVy > 0 && dist < doubleAt) {
    // Spend the double jump on the way down, not at take-off: it lifts
    // the turkey over the hazard's far edge instead of being wasted
    // while the first jump is still climbing.
    world.tryJump();
  }
}

// Stage a mid-run moment: the world is simulated forward a fixed
// number of steps with the auto-player at the controls, so the frame
// shows the turkey mid-jump over a hazard with corn ahead and the
// farmer closing in behind.
function stageRun(world, seed, seconds, zoneDistanceM) {
  world.seed = seed;
  world.reset();
  world.distanceM = zoneDistanceM;
  // Re-seed the world generator at this distance so the obstacles ahead
  // belong to the right zone.
  world.nextSpawnX = 500;
  const dt = 1 / 60;
  for (let i = 0; i < Math.floor(seconds * 60); i++) {
    autoPlay(world);
    world.update(dt);
    if (world.finished) break;
  }
  // Freeze the chase mid-stride: a lively frame, not an end screen.
  world.finished = null;
  world.invincibleTime = 0;
  world.lives = 3;
  world.farmerGap = 150;
  world.zoneBanner = null;
}

export function applyShot(world, name, seed) {
  switch (name) {
    case 'play': {
      stageRun(world, seed, 3.4, 120);
      return 'playing';
    }
    case 'kitchen': {
      stageRun(world, seed, 4.2, 720);
      return 'playing';
    }
    case 'escaped': {
      // Stage the run right at the forest gate, then let it finish.
      stageRun(world, seed, 2.0, 985);
      world.distanceM = 1000;
      world.score += 500;
      world.zoneBanner = null;
      world.finish('escaped');
      return 'end';
    }
    case 'caught': {
      stageRun(world, seed, 2.6, 210);
      world.lives = 0;
      world.farmerGap = 30;
      world.zoneBanner = null;
      world.finish('caught');
      return 'end';
    }
    case 'start':
    default: {
      // The title screen over a quiet farmyard at dawn.
      world.seed = seed;
      world.reset();
      world.turkeyY = GROUND_Y - TURKEY_H;
      return 'title';
    }
  }
}
