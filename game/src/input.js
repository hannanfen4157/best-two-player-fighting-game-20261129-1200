// Ember Clash — input: keyboard state with edge detection, plus mouse
// clicks over the canvas (menu buttons). One clear job: turn raw events
// into "held" and "just pressed" answers the game asks about each frame.

export class Input {
  constructor(canvas) {
    this.held = new Set();
    this.pressed = new Set();
    this.mouse = { x: 0, y: 0, clicked: false, down: false };
    this.canvas = canvas;
    this.onKeyDown = (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.code);
      this.held.add(e.code);
    };
    this.onKeyUp = (e) => this.held.delete(e.code);
    this.onMouseMove = (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
      this.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
    };
    this.onMouseDown = (e) => {
      this.onMouseMove(e);
      this.mouse.down = true;
      this.mouse.clicked = true;
    };
    this.onMouseUp = () => { this.mouse.down = false; };
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    canvas.addEventListener('mousemove', this.onMouseMove);
    canvas.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mouseup', this.onMouseUp);
  }

  /** True while the key is held down. */
  isHeld(code) { return this.held.has(code); }

  /** True only on the frame the key went down. */
  wasPressed(code) { return this.pressed.has(code); }

  /** True only on the frame the mouse was clicked. */
  wasClicked() { return this.mouse.clicked; }

  /** Was the click inside this canvas rectangle? */
  clickedIn(rect) {
    return this.mouse.clicked
      && this.mouse.x >= rect.x && this.mouse.x <= rect.x + rect.w
      && this.mouse.y >= rect.y && this.mouse.y <= rect.y + rect.h;
  }

  /** Call at the end of each frame: edges live for one frame only. */
  endFrame() {
    this.pressed.clear();
    this.mouse.clicked = false;
  }
}
