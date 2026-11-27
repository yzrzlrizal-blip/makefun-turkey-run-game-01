// Gobble Dash — keyboard, mouse and touch input in one place.
// The game reads only this class: it turns raw events into the four
// things a turkey can do (jump, duck, dash, pause) plus menu taps.

// Keys the game listens to, by what they do.
const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW']);
const DUCK_KEYS = new Set(['ArrowDown', 'KeyS']);
const DASH_KEYS = new Set(['ShiftLeft', 'ShiftRight', 'ArrowRight', 'KeyD']);
const RESTART_KEYS = new Set(['KeyR', 'Enter']);
const PAUSE_KEYS = new Set(['KeyP', 'Escape']);
const MUTE_KEYS = new Set(['KeyM']);

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.jumpQueued = false;
    this.dashQueued = false;
    this.restartQueued = false;
    this.pauseQueued = false;
    this.muteQueued = false;
    this.duckHeld = false;
    this.pointerDown = false;
    this.pointerX = 0;
    this.pointerY = 0;
    this.pointerTapped = false;
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    canvas.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointerup', this._onPointerUp);
  }

  _onKeyDown(e) {
    if (JUMP_KEYS.has(e.code)) {
      if (!e.repeat) this.jumpQueued = true;
      e.preventDefault();
    } else if (DUCK_KEYS.has(e.code)) {
      this.duckHeld = true;
      e.preventDefault();
    } else if (DASH_KEYS.has(e.code)) {
      if (!e.repeat) this.dashQueued = true;
      e.preventDefault();
    } else if (RESTART_KEYS.has(e.code)) {
      if (!e.repeat) this.restartQueued = true;
    } else if (PAUSE_KEYS.has(e.code)) {
      if (!e.repeat) this.pauseQueued = true;
    } else if (MUTE_KEYS.has(e.code)) {
      if (!e.repeat) this.muteQueued = true;
    }
  }

  _onKeyUp(e) {
    if (DUCK_KEYS.has(e.code)) this.duckHeld = false;
  }

  _onPointerDown(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointerX = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
    this.pointerY = ((e.clientY - rect.top) / rect.height) * this.canvas.height;
    this.pointerDown = true;
    this.pointerTapped = true;
    // A tap low on the screen ducks; anywhere else jumps.
    if (this.pointerY > this.canvas.height * 0.72) {
      this.duckHeld = true;
    } else {
      this.jumpQueued = true;
    }
    e.preventDefault();
  }

  _onPointerUp() {
    this.pointerDown = false;
    this.duckHeld = false;
  }

  // The game loop drains the one-shot queues once a frame, so a press
  // is never eaten twice and never lingers into the next frame.
  consumeJump() {
    const v = this.jumpQueued;
    this.jumpQueued = false;
    return v;
  }

  consumeDash() {
    const v = this.dashQueued;
    this.dashQueued = false;
    return v;
  }

  consumeRestart() {
    const v = this.restartQueued;
    this.restartQueued = false;
    return v;
  }

  consumePause() {
    const v = this.pauseQueued;
    this.pauseQueued = false;
    return v;
  }

  consumeMute() {
    const v = this.muteQueued;
    this.muteQueued = false;
    return v;
  }

  consumeTap() {
    const v = this.pointerTapped;
    this.pointerTapped = false;
    return v;
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointerup', this._onPointerUp);
  }
}
