// Gobble Dash — the boot, the loop and the state machine.
// Title -> playing -> caught/escaped, with pause; a ?shot= URL stages
// one frozen frame for screenshots instead of starting the game.

import { VIEW_W, VIEW_H } from './config.js';
import { World } from './world.js';
import { Renderer } from './render.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const renderer = new Renderer(canvas);
const input = new Input(canvas);
const sounds = new SoundBank();
const world = new World(20261127);

let state = 'title'; // title | playing | paused | end
let shotMode = null; // null, or the staged shot name
let lastTs = 0;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
if (shotName) {
  const seed = Number(params.get('seed') || '1') || 1;
  shotMode = shotName;
  state = applyShot(world, shotName, seed);
}

function playEventSound(type) {
  switch (type) {
    case 'jump': sounds.jump(); break;
    case 'doubleJump': sounds.doubleJump(); break;
    case 'dash': sounds.dash(); break;
    case 'corn': sounds.corn(); break;
    case 'goldenCorn': sounds.goldenCorn(); break;
    case 'feather': sounds.feather(); break;
    case 'thud': sounds.thud(); break;
    case 'farmerShout': sounds.farmerShout(); break;
    case 'zoneChange': sounds.zoneChange(); break;
    case 'caught': sounds.caught(); break;
    case 'escaped': sounds.escaped(); break;
    case 'shieldBreak': sounds.thud(); break;
    default: break;
  }
}

function startRun() {
  sounds.unlock();
  sounds.gobble();
  world.reset();
  state = 'playing';
}

function backToTitle() {
  world.reset();
  state = 'title';
}

function frame(ts) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
  lastTs = ts;

  // One-shot inputs, drained once a frame.
  const jump = input.consumeJump();
  const dash = input.consumeDash();
  const restart = input.consumeRestart();
  const pause = input.consumePause();
  const mute = input.consumeMute();
  const tap = input.consumeTap();
  if (jump || tap) sounds.unlock();
  if (mute) sounds.toggleMute();

  if (shotMode) {
    // A staged screenshot: render the frozen frame, never advance it.
    renderer.clear();
    if (state === 'title') {
      renderer.drawTitleBackdrop(renderer.ctx, world);
      renderer.drawTitle(renderer.ctx);
    } else if (state === 'end') {
      renderer.drawGame(renderer.ctx, world, sounds.muted);
      renderer.drawEnd(renderer.ctx, world);
    } else {
      renderer.drawGame(renderer.ctx, world, sounds.muted);
    }
    return;
  }

  if (state === 'title') {
    if (jump || restart || tap) startRun();
    renderer.clear();
    renderer.drawTitleBackdrop(renderer.ctx, world);
    renderer.drawTitle(renderer.ctx);
    return;
  }

  if (state === 'paused') {
    if (pause || restart) state = 'playing';
    renderer.clear();
    renderer.drawGame(renderer.ctx, world, sounds.muted);
    renderer.drawPaused(renderer.ctx);
    return;
  }

  if (state === 'end') {
    if (restart || jump || tap) startRun();
    if (pause) backToTitle();
    renderer.clear();
    renderer.drawGame(renderer.ctx, world, sounds.muted);
    renderer.drawEnd(renderer.ctx, world);
    return;
  }

  // Playing: the turkey runs, the farmer chases.
  if (pause) {
    state = 'paused';
    return;
  }
  world.setDucking(input.duckHeld);
  if (jump) world.tryJump();
  if (dash) world.tryDash();
  world.update(dt);
  for (const e of world.events) playEventSound(e.type);
  world.events.length = 0;
  if (world.finished) state = 'end';
  renderer.clear();
  renderer.drawGame(renderer.ctx, world, sounds.muted);
}

// A tiny handle for play-testing: the page's own test driver reads the
// world through it (score, distance, lives, state). Invisible in play.
window.__gobble = {
  world,
  get state() {
    return state;
  },
};

requestAnimationFrame(frame);
