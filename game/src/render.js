// Gobble Dash — everything the player sees, drawn on one canvas.
// The turkey, the farmer, the farm and the kitchen are all drawn from
// code here: no image files, so the game loads nothing over the network.

import { VIEW_W, VIEW_H, GROUND_Y, TURKEY_X, TURKEY_W, TURKEY_H, TURKEY_DUCK_H, PALETTE } from './config.js';
import { zoneFor } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.clouds = [
      { x: 120, y: 90, s: 1.1 }, { x: 520, y: 60, s: 0.8 },
      { x: 880, y: 120, s: 1.3 }, { x: 1150, y: 70, s: 0.9 },
    ];
  }

  clear() {
    this.ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  }

  // --- scenery ---

  drawScenery(world, time) {
    const ctx = this.ctx;
    const zone = zoneFor(world.distanceM);
    const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    grad.addColorStop(0, zone.sky[0]);
    grad.addColorStop(1, zone.sky[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 4);

    // Sun and drifting clouds.
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(1120, 96, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const c of this.clouds) {
      const cx = ((c.x - world.distanceM * 2.2) % (VIEW_W + 320) + VIEW_W + 320) % (VIEW_W + 320) - 160;
      ctx.beginPath();
      ctx.ellipse(cx, c.y, 62 * c.s, 20 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 34 * c.s, c.y + 6, 44 * c.s, 16 * c.s, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rolling hills, then the ground.
    ctx.fillStyle = zone.hill;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= VIEW_W; x += 40) {
      const off = (x + world.distanceM * 4) % 640;
      ctx.lineTo(x, GROUND_Y - 46 - Math.sin(off / 90) * 26);
    }
    ctx.lineTo(VIEW_W, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = zone.ground;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(0, GROUND_Y, VIEW_W, 6);

    // Fence posts and grass tufts scrolling past.
    ctx.strokeStyle = 'rgba(90,50,20,0.55)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 14; i++) {
      const px = ((i * 173 - world.distanceM * 8) % (VIEW_W + 200) + VIEW_W + 200) % (VIEW_W + 200) - 100;
      ctx.beginPath();
      ctx.moveTo(px, GROUND_Y + 26);
      ctx.lineTo(px + 8, GROUND_Y + 12);
      ctx.moveTo(px + 14, GROUND_Y + 26);
      ctx.lineTo(px + 6, GROUND_Y + 12);
      ctx.stroke();
    }

    if (zone.name === 'THE KITCHEN') this.drawKitchenWall(ctx, world);
    else this.drawFarmSilhouette(ctx, world);
  }

  drawFarmSilhouette(ctx, world) {
    // A red barn and a windmill drifting past in the distance.
    const bx = ((900 - world.distanceM * 3) % (VIEW_W + 600) + VIEW_W + 600) % (VIEW_W + 600) - 300;
    ctx.fillStyle = '#b0492f';
    ctx.fillRect(bx, GROUND_Y - 150, 150, 150);
    ctx.beginPath();
    ctx.moveTo(bx - 12, GROUND_Y - 150);
    ctx.lineTo(bx + 75, GROUND_Y - 210);
    ctx.lineTo(bx + 162, GROUND_Y - 150);
    ctx.closePath();
    ctx.fillStyle = '#7e2f1d';
    ctx.fill();
    ctx.fillStyle = '#fff2cf';
    ctx.fillRect(bx + 58, GROUND_Y - 84, 34, 84);
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(bx + 20, GROUND_Y - 120, 26, 26);
    ctx.fillRect(bx + 104, GROUND_Y - 120, 26, 26);
    // Windmill blades turning slowly.
    const wx = bx + 260;
    ctx.strokeStyle = '#6e4a26';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(wx, GROUND_Y - 40);
    ctx.lineTo(wx, GROUND_Y - 190);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = world.time * 0.5 + (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(wx, GROUND_Y - 190);
      ctx.lineTo(wx + Math.cos(a) * 62, GROUND_Y - 190 + Math.sin(a) * 62);
      ctx.stroke();
    }
  }

  drawKitchenWall(ctx, world) {
    // Inside the farmhouse: a tiled wall, a window, and a clock that
    // says the turkey has very little time left.
    ctx.fillStyle = 'rgba(120,70,40,0.10)';
    for (let x = 0; x < VIEW_W; x += 90) {
      ctx.fillRect(x, 0, 2, GROUND_Y);
    }
    for (let y = 0; y < GROUND_Y; y += 90) {
      ctx.fillRect(0, y, VIEW_W, 2);
    }
    const wx = ((700 - world.distanceM * 2) % (VIEW_W + 400) + VIEW_W + 400) % (VIEW_W + 400) - 200;
    ctx.fillStyle = '#7fb2d9';
    ctx.fillRect(wx, 120, 150, 150);
    ctx.fillStyle = '#f7ead0';
    ctx.fillRect(wx + 70, 120, 10, 150);
    ctx.fillRect(wx, 120 + 70, 150, 10);
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(wx + 35, 155, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- obstacles and pickups ---

  drawObstacle(ctx, o) {
    switch (o.kind) {
      case 'fence': this.drawFence(ctx, o); break;
      case 'haybale': this.drawHaybale(ctx, o); break;
      case 'pumpkin': this.drawPumpkin(ctx, o); break;
      case 'scarecrow': this.drawScarecrow(ctx, o); break;
      case 'oven': this.drawOven(ctx, o); break;
      case 'knife': this.drawKnife(ctx, o); break;
      case 'pot': this.drawPot(ctx, o); break;
      default: break;
    }
  }

  drawFence(ctx, o) {
    ctx.fillStyle = '#7a4a22';
    ctx.fillRect(o.x, o.y + 8, 8, o.h - 8);
    ctx.fillRect(o.x + o.w - 8, o.y + 8, 8, o.h - 8);
    ctx.fillRect(o.x - 6, o.y + 16, o.w + 12, 12);
    ctx.fillRect(o.x - 6, o.y + 44, o.w + 12, 12);
    ctx.fillStyle = '#9c622e';
    ctx.beginPath();
    ctx.moveTo(o.x, o.y + 8);
    ctx.lineTo(o.x + 4, o.y - 4);
    ctx.lineTo(o.x + 8, o.y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(o.x + o.w - 8, o.y + 8);
    ctx.lineTo(o.x + o.w - 4, o.y - 4);
    ctx.lineTo(o.x + o.w, o.y + 8);
    ctx.closePath();
    ctx.fill();
  }

  drawHaybale(ctx, o) {
    ctx.fillStyle = '#e0aa4e';
    roundRect(ctx, o.x, o.y, o.w, o.h, 18);
    ctx.fill();
    ctx.strokeStyle = '#b9822e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2, o.y + o.h / 2, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2, o.y + o.h / 2, 12, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(o.x + 10 + i * 16, o.y + 6);
      ctx.lineTo(o.x + 14 + i * 16, o.y + o.h - 6);
      ctx.stroke();
    }
  }

  drawPumpkin(ctx, o) {
    const cx = o.x + o.w / 2;
    const cy = o.y + o.h / 2;
    ctx.fillStyle = '#e06a1a';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 32, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c85a12';
    ctx.beginPath();
    ctx.ellipse(cx - 14, cy, 14, 26, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 14, cy, 14, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a7a2a';
    ctx.fillRect(cx - 4, cy - 36, 8, 14);
    ctx.fillStyle = '#2a1a0a';
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy - 8);
    ctx.lineTo(cx - 6, cy - 2);
    ctx.lineTo(cx - 14, cy + 4);
    ctx.closePath();
    ctx.moveTo(cx + 14, cy - 8);
    ctx.lineTo(cx + 6, cy - 2);
    ctx.lineTo(cx + 14, cy + 4);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy + 12);
    ctx.quadraticCurveTo(cx, cy + 22, cx + 16, cy + 12);
    ctx.strokeStyle = '#2a1a0a';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  drawScarecrow(ctx, o) {
    ctx.strokeStyle = '#6e4520';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(o.x + o.w / 2, o.y + 10);
    ctx.lineTo(o.x + o.w / 2, o.y + o.h);
    ctx.moveTo(o.x + 2, o.y + 52);
    ctx.lineTo(o.x + o.w - 2, o.y + 52);
    ctx.stroke();
    ctx.fillStyle = '#3f6fb5';
    roundRect(ctx, o.x + 4, o.y + 44, o.w - 8, 52, 6);
    ctx.fill();
    ctx.fillStyle = '#e8d27a';
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2, o.y + 22, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9a13a';
    ctx.fillRect(o.x + 2, o.y + 8, o.w - 4, 8);
    ctx.fillStyle = '#2a1a0a';
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2 - 6, o.y + 20, 2.5, 0, Math.PI * 2);
    ctx.arc(o.x + o.w / 2 + 6, o.y + 20, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  drawOven(ctx, o) {
    const flick = Math.sin(o.phase * 2 + 1.3) * 8;
    // Flames licking out of the oven door.
    ctx.fillStyle = PALETTE.ovenFire;
    ctx.beginPath();
    ctx.moveTo(o.x + 18, o.y + 66);
    ctx.quadraticCurveTo(o.x + 30, o.y + 20 + flick, o.x + 44, o.y + 66);
    ctx.quadraticCurveTo(o.x + 58, o.y + 30 - flick, o.x + 72, o.y + 66);
    ctx.quadraticCurveTo(o.x + 86, o.y + 26 + flick, o.x + 96, o.y + 66);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffc23d';
    ctx.beginPath();
    ctx.moveTo(o.x + 34, o.y + 66);
    ctx.quadraticCurveTo(o.x + 44, o.y + 44, o.x + 56, o.y + 66);
    ctx.quadraticCurveTo(o.x + 66, o.y + 48, o.x + 78, o.y + 66);
    ctx.closePath();
    ctx.fill();
    // The oven body.
    ctx.fillStyle = PALETTE.ovenBody;
    roundRect(ctx, o.x, o.y + 62, o.w, o.h - 62, 8);
    ctx.fill();
    ctx.fillStyle = '#191920';
    roundRect(ctx, o.x + 12, o.y + 74, o.w - 24, 30, 4);
    ctx.fill();
    ctx.fillStyle = '#ff5a1a';
    ctx.beginPath();
    ctx.arc(o.x + 22, o.y + 89, 4, 0, Math.PI * 2);
    ctx.arc(o.x + 38, o.y + 89, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dfe6ee';
    ctx.fillRect(o.x + 8, o.y + 54, o.w - 16, 8);
  }

  drawKnife(ctx, o) {
    const swing = Math.sin(o.phase) * 34;
    const pivotX = o.x + o.w / 2;
    const pivotY = o.y;
    ctx.fillStyle = '#8a6a3a';
    ctx.beginPath();
    ctx.arc(pivotX, pivotY, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(Math.sin(o.phase) * 0.5);
    // The blade hangs down and swings: duck while it is low.
    ctx.fillStyle = PALETTE.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(-11, 60);
    ctx.lineTo(11, 60);
    ctx.lineTo(4, 150);
    ctx.lineTo(0, 168);
    ctx.lineTo(-4, 150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.knifeHandle;
    roundRect(ctx, -9, 34, 18, 30, 5);
    ctx.fill();
    ctx.restore();
    void swing;
  }

  drawPot(ctx, o) {
    ctx.fillStyle = '#4a4a55';
    roundRect(ctx, o.x, o.y + 10, o.w, o.h - 10, 10);
    ctx.fill();
    ctx.fillStyle = '#2e2e36';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, o.y + 12, o.w / 2, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c96a1a';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, o.y + 10, o.w / 2 - 8, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Steam curls.
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(o.x + 18, o.y - 2);
    ctx.quadraticCurveTo(o.x + 26, o.y - 18, o.x + 18, o.y - 30);
    ctx.moveTo(o.x + 44, o.y - 2);
    ctx.quadraticCurveTo(o.x + 52, o.y - 18, o.x + 44, o.y - 30);
    ctx.stroke();
  }

  drawPickup(ctx, p, time) {
    const bob = Math.sin(time * 4 + p.x * 0.05) * 4;
    if (p.kind === 'corn') {
      ctx.fillStyle = PALETTE.corn;
      ctx.save();
      ctx.translate(p.x + 16, p.y + 16 + bob);
      ctx.rotate(0.5);
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c9a227';
      for (let i = -1; i <= 1; i++) {
        ctx.fillRect(i * 6 - 1, -12, 2, 24);
      }
      ctx.fillStyle = '#5a7a2a';
      ctx.fillRect(-3, 14, 6, 8);
      ctx.restore();
    } else if (p.kind === 'golden') {
      ctx.fillStyle = PALETTE.goldenCorn;
      ctx.save();
      ctx.translate(p.x + 16, p.y + 16 + bob);
      ctx.rotate(0.5);
      ctx.beginPath();
      ctx.ellipse(0, 0, 13, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff3b0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 15, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
      // A soft white feather: one free stumble.
      ctx.fillStyle = PALETTE.feather;
      ctx.save();
      ctx.translate(p.x + 16, p.y + 16 + bob);
      ctx.rotate(-0.4);
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c9b183';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(0, 16);
      ctx.stroke();
      ctx.restore();
    }
  }

  // --- the two stars of the chase ---

  drawTurkey(ctx, world) {
    const ducking = world.ducking;
    const h = ducking ? TURKEY_DUCK_H : TURKEY_H;
    const top = GROUND_Y - h + (GROUND_Y - TURKEY_H - world.turkeyY);
    const y = world.turkeyY;
    const runPhase = world.time * 14;
    const legSwing = world.onGround ? Math.sin(runPhase) * 10 : 6;
    const blink = world.invincibleTime > 0 && Math.floor(world.time * 12) % 2 === 0;
    ctx.save();
    if (blink) ctx.globalAlpha = 0.35;
    if (world.featherShield) {
      ctx.strokeStyle = 'rgba(255,243,214,0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(TURKEY_X + TURKEY_W / 2, y + TURKEY_H / 2, 58, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Tail feathers, fanned behind.
    ctx.fillStyle = PALETTE.turkeyFeather;
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.translate(TURKEY_X + 14, y + 34);
      ctx.rotate(-0.5 + i * 0.32);
      ctx.beginPath();
      ctx.ellipse(-22, 0, 24, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(TURKEY_X + 40, y + 48, 32, ducking ? 22 : 30, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing, flapping while running.
    ctx.fillStyle = PALETTE.turkeyWing;
    ctx.save();
    ctx.translate(TURKEY_X + 36, y + 44);
    ctx.rotate(world.onGround ? Math.sin(runPhase) * 0.35 : -0.5);
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Legs: two little strides on the ground, tucked up while airborne.
    ctx.strokeStyle = '#e8912d';
    ctx.lineWidth = 5;
    if (world.onGround) {
      ctx.beginPath();
      ctx.moveTo(TURKEY_X + 32, y + TURKEY_H - 8);
      ctx.lineTo(TURKEY_X + 32 + legSwing, GROUND_Y + 2);
      ctx.moveTo(TURKEY_X + 48, y + TURKEY_H - 8);
      ctx.lineTo(TURKEY_X + 48 - legSwing, GROUND_Y + 2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(TURKEY_X + 32, y + TURKEY_H - 8);
      ctx.lineTo(TURKEY_X + 36, y + TURKEY_H + 6);
      ctx.moveTo(TURKEY_X + 48, y + TURKEY_H - 8);
      ctx.lineTo(TURKEY_X + 52, y + TURKEY_H + 6);
      ctx.stroke();
    }
    // Head, beak, wattle and a very worried eye.
    const hy = ducking ? y + 6 : y - 2;
    ctx.fillStyle = PALETTE.turkeyHead;
    ctx.beginPath();
    ctx.arc(TURKEY_X + 62, hy + 14, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyBeak;
    ctx.beginPath();
    ctx.moveTo(TURKEY_X + 74, hy + 10);
    ctx.lineTo(TURKEY_X + 90, hy + 16);
    ctx.lineTo(TURKEY_X + 74, hy + 20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyWattle;
    ctx.beginPath();
    ctx.ellipse(TURKEY_X + 72, hy + 24, 5, 8, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(TURKEY_X + 66, hy + 10, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(TURKEY_X + 67, hy + 9, 1.2, 0, Math.PI * 2);
    ctx.fill();
    void top;
    ctx.restore();
  }

  drawFarmer(ctx, world) {
    const gap = world.farmerGap;
    const x = TURKEY_X - gap - 70;
    if (x < -160) return; // off screen far behind: he is still coming
    const runPhase = world.time * 16;
    const bob = Math.abs(Math.sin(runPhase)) * 6;
    const y = GROUND_Y - 150 - bob;
    ctx.save();
    // Legs mid-stride.
    ctx.strokeStyle = PALETTE.farmerOveralls;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(x + 30, y + 96);
    ctx.lineTo(x + 30 + Math.sin(runPhase) * 18, GROUND_Y + 2);
    ctx.moveTo(x + 48, y + 96);
    ctx.lineTo(x + 48 - Math.sin(runPhase) * 18, GROUND_Y + 2);
    ctx.stroke();
    // Overalls and shirt.
    ctx.fillStyle = PALETTE.farmerOveralls;
    roundRect(ctx, x + 18, y + 78, 44, 62, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerShirt;
    roundRect(ctx, x + 12, y + 46, 56, 42, 10);
    ctx.fill();
    // Arms pumping; one hand grips a pitchfork.
    ctx.strokeStyle = PALETTE.farmerShirt;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x + 20, y + 56);
    ctx.lineTo(x + 2, y + 78 + Math.sin(runPhase) * 8);
    ctx.moveTo(x + 60, y + 56);
    ctx.lineTo(x + 82, y + 40);
    ctx.stroke();
    ctx.strokeStyle = '#7a5a30';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + 82, y + 96);
    ctx.lineTo(x + 96, y - 6);
    ctx.stroke();
    ctx.strokeStyle = '#dfe6ee';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 96, y - 6);
    ctx.lineTo(x + 88, y - 26);
    ctx.moveTo(x + 96, y - 6);
    ctx.lineTo(x + 96, y - 28);
    ctx.moveTo(x + 96, y - 6);
    ctx.lineTo(x + 104, y - 26);
    ctx.stroke();
    // Head, moustache, straw hat.
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(x + 40, y + 26, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(x + 28, y + 30, 24, 6);
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.beginPath();
    ctx.ellipse(x + 40, y + 12, 34, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + 22, y - 8, 36, 20);
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(x + 46, y + 22, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // His shout, when he is close enough to smell the gravy.
    if (gap < 150) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      const sx = x + 40;
      ctx.fillText('COME BACK HERE!', sx, y - 44);
    }
  }

  // --- HUD and screens ---

  drawHUD(ctx, world, muted) {
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    roundRect(ctx, 16, 14, 330, 128, 12);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(`SCORE ${Math.floor(world.score)}`, 30, 50);
    ctx.font = '20px sans-serif';
    ctx.fillText(`${Math.floor(world.distanceM)} m  ·  ${world.zone.name}`, 30, 80);
    ctx.fillText(`🌽 ${world.corn}`, 30, 100 - 12 + 12);
    // Lives as hearts.
    for (let i = 0; i < 3; i++) {
      const hx = 380 + i * 44;
      ctx.font = '30px sans-serif';
      ctx.fillText(i < world.lives ? '❤️' : '🤍', hx, 48);
    }
    if (world.featherShield) {
      ctx.font = '20px sans-serif';
      ctx.fillText('🪶 SHIELD', 380, 84);
    }
    // Dash meter.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    roundRect(ctx, 16, 116, 200, 16, 8);
    ctx.fill();
    ctx.fillStyle = world.dashMeter >= 1 ? '#ffd94d' : '#9fc6ff';
    roundRect(ctx, 18, 118, 196 * world.dashMeter, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('DASH', 224, 130);
    // Farmer proximity: how close the chase is.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    roundRect(ctx, VIEW_W - 330, 14, 314, 92, 12);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('THE FARMER', VIEW_W - 314, 40);
    const closeness = 1 - Math.max(0, Math.min(1, world.farmerGap / 260));
    ctx.fillStyle = closeness > 0.66 ? '#e23d2a' : closeness > 0.33 ? '#e8912d' : '#7fce6e';
    roundRect(ctx, VIEW_W - 314, 52, 282 * closeness, 22, 8);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '15px sans-serif';
    ctx.fillText(
      closeness > 0.66 ? 'HE IS RIGHT BEHIND YOU!' : closeness > 0.33 ? 'He is gaining…' : 'You are pulling away',
      VIEW_W - 314, 96,
    );
    // Escape progress: the road to the forest gate.
    const prog = Math.min(1, world.distanceM / 1000);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    roundRect(ctx, VIEW_W / 2 - 210, VIEW_H - 30, 420, 14, 7);
    ctx.fill();
    ctx.fillStyle = '#7fce6e';
    roundRect(ctx, VIEW_W / 2 - 208, VIEW_H - 28, 416 * prog, 10, 5);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🌲 FOREST GATE — FREEDOM', VIEW_W / 2, VIEW_H - 40);
    ctx.textAlign = 'left';
    if (muted) {
      ctx.font = 'bold 16px sans-serif';
      ctx.fillStyle = '#fff';
      ctx.fillText('🔇 MUTED (M)', 16, VIEW_H - 16);
    }
    // Zone banner.
    if (world.zoneBanner) {
      const b = world.zoneBanner;
      const a = b.t < 0.3 ? b.t / 0.3 : b.t > 1.8 ? (2.2 - b.t) / 0.4 : 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, a));
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      roundRect(ctx, VIEW_W / 2 - 260, 150, 520, 96, 16);
      ctx.fill();
      ctx.fillStyle = '#ffd94d';
      ctx.font = 'bold 40px sans-serif';
      ctx.fillText(b.text, VIEW_W / 2, 196);
      ctx.fillStyle = '#fff';
      ctx.font = '20px sans-serif';
      ctx.fillText(b.sub, VIEW_W / 2, 228);
      ctx.restore();
      ctx.textAlign = 'left';
    }
  }

  // The title screen's backdrop: the farmyard at rest, no turkey, no
  // farmer, no HUD — the title art and text carry the screen.
  drawTitleBackdrop(ctx, world) {
    this.drawScenery(world, world.time);
  }

  drawTitle(ctx) {
    ctx.fillStyle = 'rgba(40,20,5,0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 84px sans-serif';
    ctx.fillText('GOBBLE DASH', VIEW_W / 2, 190);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('The Great Turkey Escape', VIEW_W / 2, 240);
    ctx.font = '22px sans-serif';
    ctx.fillStyle = '#ffe9b8';
    ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', VIEW_W / 2, 292);
    ctx.fillText('Outrun him from the farmyard to the forest gate — 1000 m to freedom.', VIEW_W / 2, 324);
    // The turkey, posing on the title screen, off to the left so the
    // barn and the windmill keep the middle of the scene.
    ctx.save();
    ctx.translate(150, 380);
    ctx.scale(1.4, 1.4);
    ctx.save();
    ctx.translate(14, 34);
    ctx.fillStyle = '#5a3a1a';
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate(-0.5 + i * 0.32);
      ctx.beginPath();
      ctx.ellipse(-22, 0, 24, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.ellipse(40, 48, 32, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2e3c6';
    ctx.beginPath();
    ctx.arc(62, 12, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8912d';
    ctx.beginPath();
    ctx.moveTo(74, 8);
    ctx.lineTo(90, 14);
    ctx.lineTo(74, 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d43d2a';
    ctx.beginPath();
    ctx.ellipse(72, 22, 5, 8, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(66, 8, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('SPACE / CLICK — jump (twice for a double jump)', VIEW_W / 2, 540);
    ctx.fillText('↓ DUCK behind hay bales  ·  SHIFT — dash  ·  P — pause  ·  M — mute', VIEW_W / 2, 576);
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('Press SPACE or click to run!', VIEW_W / 2, 640);
    ctx.textAlign = 'left';
  }

  drawPaused(ctx) {
    ctx.fillStyle = 'rgba(40,20,5,0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText('PAUSED', VIEW_W / 2, 340);
    ctx.font = '24px sans-serif';
    ctx.fillText('Press P to keep running.', VIEW_W / 2, 390);
    ctx.textAlign = 'left';
  }

  drawEnd(ctx, world) {
    ctx.fillStyle = 'rgba(40,20,5,0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    if (world.finished === 'escaped') {
      ctx.fillStyle = '#7fce6e';
      ctx.font = 'bold 76px sans-serif';
      ctx.fillText('ESCAPED!', VIEW_W / 2, 200);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText('The turkey made it to the forest. No dinner today!', VIEW_W / 2, 252);
      ctx.font = '24px sans-serif';
      ctx.fillText('The farmer is still looking under the hay bales.', VIEW_W / 2, 292);
    } else {
      ctx.fillStyle = '#e23d2a';
      ctx.font = 'bold 76px sans-serif';
      ctx.fillText('CAUGHT!', VIEW_W / 2, 200);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText('The farmer got his Thanksgiving dinner after all.', VIEW_W / 2, 252);
      ctx.font = '24px sans-serif';
      ctx.fillText('The turkey swears it will run faster next time.', VIEW_W / 2, 292);
    }
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(`SCORE ${Math.floor(world.score)}  ·  ${Math.floor(world.distanceM)} m  ·  🌽 ${world.corn}`, VIEW_W / 2, 380);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('Press R or click to run again', VIEW_W / 2, 460);
    ctx.textAlign = 'left';
  }

  // One full frame of a run in progress.
  drawGame(ctx, world, muted) {
    this.drawScenery(world, world.time);
    for (const p of world.pickups) {
      if (!p.taken) this.drawPickup(ctx, p, world.time);
    }
    for (const o of world.obstacles) this.drawObstacle(ctx, o);
    // The forest gate at the end of the road.
    if (world.distanceM > 880) {
      const gx = TURKEY_X + (1000 - world.distanceM) * 8;
      ctx.fillStyle = '#2e5a2a';
      ctx.fillRect(gx, GROUND_Y - 190, 16, 190);
      ctx.fillRect(gx + 130, GROUND_Y - 190, 16, 190);
      ctx.fillStyle = '#3f7a34';
      ctx.fillRect(gx, GROUND_Y - 190, 146, 22);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🌲 FREEDOM 🌲', gx + 73, GROUND_Y - 200);
      ctx.textAlign = 'left';
    }
    this.drawFarmer(ctx, world);
    this.drawTurkey(ctx, world);
    this.drawHUD(ctx, world, muted);
  }
}
