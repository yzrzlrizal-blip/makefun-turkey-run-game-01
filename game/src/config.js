// Gobble Dash — tuning constants for the turkey escape.
// One place for every number the game balances on, so a tweak never
// means hunting through the world or render code.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600; // top of the ground strip, in canvas pixels

// The turkey's run: metres are the score's distance, pixels are the screen.
export const PX_PER_M = 8;
export const RUN_SPEED = 310; // px per second at full stride
export const GRAVITY = 2400; // px per second squared
export const JUMP_VELOCITY = -1060;
export const DOUBLE_JUMP_VELOCITY = -880;
export const DASH_SPEED = 640; // px per second while dashing
export const DASH_SECONDS = 0.45; // how long one dash lasts
export const DASH_RECHARGE = 2.2; // seconds to refill the dash meter

// The bird itself.
export const TURKEY_X = 300; // fixed screen x of the turkey
export const TURKEY_W = 76;
export const TURKEY_H = 84;
export const TURKEY_DUCK_H = 52;

// The chase: the farmer trails the turkey and closes in on every stumble.
export const FARMER_START_GAP = 260; // px behind the turkey at the start
export const FARMER_CATCH_GAP = 40; // px: this close and the turkey is caught
export const FARMER_GAIN_ON_HIT = 80; // px the farmer gains per stumble
export const FARMER_GAIN_PER_SECOND = 2.0; // slow creep, so dawdling costs
export const FARMER_PUSHBACK_ON_CORN = 6; // px the farmer loses per corn
export const FARMER_PUSHBACK_ON_GOLDEN = 22;

// The run: three zones, then the forest gate and freedom.
export const ESCAPE_DISTANCE_M = 1000;
export const ZONES = [
  { name: 'FARMYARD', fromM: 0, toM: 300, sky: ['#ffd98e', '#ffe9b8'], hill: '#8fce6e', ground: '#c98f4e' },
  { name: 'PUMPKIN PATCH', fromM: 300, toM: 650, sky: ['#ffb36b', '#ffd9a0'], hill: '#7fb95a', ground: '#b5773a' },
  { name: 'THE KITCHEN', fromM: 650, toM: 1000, sky: ['#e8a06a', '#f7c489'], hill: '#6e5a4e', ground: '#8a5a3b' },
];

// Hazards and pickups.
export const SPAWN_AHEAD_PX = 1500; // how far ahead of the turkey things appear
export const MIN_GAP_PX = 320; // closest two hazards may stand
export const MAX_GAP_PX = 620;
export const SCORE_PER_M = 1;
export const SCORE_CORN = 10;
export const SCORE_GOLDEN_CORN = 50;
export const START_LIVES = 3;
export const INVINCIBLE_SECONDS = 1.4; // grace after a stumble

// Autumn palette the whole game is drawn from.
export const PALETTE = {
  turkeyBody: '#8a5a2b',
  turkeyWing: '#6e4520',
  turkeyHead: '#f2e3c6',
  turkeyBeak: '#e8912d',
  turkeyWattle: '#d43d2a',
  turkeyFeather: '#5a3a1a',
  farmerShirt: '#3f6fb5',
  farmerOveralls: '#2e4d7a',
  farmerHat: '#e8d27a',
  farmerSkin: '#f0c297',
  knifeBlade: '#dfe6ee',
  knifeHandle: '#4a2f1d',
  ovenBody: '#3c3c46',
  ovenFire: '#ff7a1a',
  corn: '#ffd94d',
  goldenCorn: '#ffb400',
  feather: '#fff3d6',
};
