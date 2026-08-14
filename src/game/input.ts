export class Input {
  keys = new Set<string>();
  forced = new Set<string>();
  moveX = 0;
  moveY = 0;
  touching = false;
  pointerId: number | null = null;
  stick = { ox: 0, oy: 0, x: 0, y: 0, active: false };
  private canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.onKey = this.onKey.bind(this);
    this.onBlur = this.onBlur.bind(this);
    this.onPointerDown = this.onPointerDown.bind(this);
    this.onPointerMove = this.onPointerMove.bind(this);
    this.onPointerUp = this.onPointerUp.bind(this);
  }

  attach() {
    window.addEventListener("keydown", this.onKey);
    window.addEventListener("keyup", this.onKey);
    window.addEventListener("blur", this.onBlur);
    document.addEventListener("visibilitychange", this.onBlur);
    this.canvas.addEventListener("pointerdown", this.onPointerDown);
    window.addEventListener("pointermove", this.onPointerMove);
    window.addEventListener("pointerup", this.onPointerUp);
    window.addEventListener("pointercancel", this.onPointerUp);
  }

  detach() {
    window.removeEventListener("keydown", this.onKey);
    window.removeEventListener("keyup", this.onKey);
    window.removeEventListener("blur", this.onBlur);
    document.removeEventListener("visibilitychange", this.onBlur);
    this.canvas.removeEventListener("pointerdown", this.onPointerDown);
    window.removeEventListener("pointermove", this.onPointerMove);
    window.removeEventListener("pointerup", this.onPointerUp);
    window.removeEventListener("pointercancel", this.onPointerUp);
  }

  private onKey(e: KeyboardEvent) {
    if (e.repeat) return;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      e.preventDefault();
    }
    if (e.type === "keydown") this.keys.add(e.code);
    else this.keys.delete(e.code);
  }

  private onBlur() {
    this.keys.clear();
    this.stick.active = false;
    this.touching = false;
    this.pointerId = null;
    this.moveX = 0;
    this.moveY = 0;
  }

  private onPointerDown(e: PointerEvent) {
    if (e.button !== 0) return;
    const r = this.canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    if (x > r.width * 0.55) return;
    this.pointerId = e.pointerId;
    this.touching = true;
    this.stick.ox = e.clientX - r.left;
    this.stick.oy = e.clientY - r.top;
    this.stick.x = this.stick.ox;
    this.stick.y = this.stick.oy;
    this.stick.active = true;
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  }

  private onPointerMove(e: PointerEvent) {
    if (!this.stick.active || e.pointerId !== this.pointerId) return;
    const r = this.canvas.getBoundingClientRect();
    this.stick.x = e.clientX - r.left;
    this.stick.y = e.clientY - r.top;
  }

  private onPointerUp(e: PointerEvent) {
    if (e.pointerId !== this.pointerId) return;
    this.stick.active = false;
    this.touching = false;
    this.pointerId = null;
  }

  setForced(codes: string[]) {
    this.forced = new Set(codes);
  }

  poll() {
    const down = (c: string) => this.keys.has(c) || this.forced.has(c);
    let x = 0;
    let y = 0;
    if (down("KeyA") || down("ArrowLeft")) x -= 1;
    if (down("KeyD") || down("ArrowRight")) x += 1;
    if (down("KeyW") || down("ArrowUp")) y -= 1;
    if (down("KeyS") || down("ArrowDown")) y += 1;

    if (this.stick.active) {
      const dx = this.stick.x - this.stick.ox;
      const dy = this.stick.y - this.stick.oy;
      const len = Math.hypot(dx, dy);
      const dead = 18;
      if (len > dead) {
        const n = Math.min(1, (len - dead) / 52);
        x += (dx / len) * n;
        y += (dy / len) * n;
      }
    }

    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }
    this.moveX = x;
    this.moveY = y;
  }

  wantsPause() {
    return this.keys.has("Escape") || this.keys.has("KeyP");
  }

  consumePause() {
    this.keys.delete("Escape");
    this.keys.delete("KeyP");
  }
}
