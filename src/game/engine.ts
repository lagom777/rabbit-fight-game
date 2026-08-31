import { loadAssets, type GameAssets } from "./assets";
import { GameAudio } from "./audio";
import { WORLD } from "./content";
import { Input } from "./input";
import { drawStick, drawWorld, viewSize, type Cam } from "./render";
import { loadSave, recordRun, writeSave, type SaveData } from "./save";
import { Sim } from "./sim";
import type { HudSnapshot, Screen, UpgradeDef, UpgradeId } from "./types";

export class Engine {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  assets: GameAssets | null = null;
  sim = new Sim();
  input: Input;
  audio = new GameAudio();
  save: SaveData = loadSave();
  screen: Screen = "boot";
  choices: UpgradeDef[] = [];
  cam: Cam = { x: WORLD / 2, y: WORLD / 2, shakeX: 0, shakeY: 0, shakeRot: 0 };
  raf = 0;
  last = 0;
  running = false;
  onHud: (h: HudSnapshot) => void;
  hudAcc = 0;
  reduced = false;

  constructor(canvas: HTMLCanvasElement, onHud: (h: HudSnapshot) => void) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("canvas");
    this.ctx = ctx;
    this.input = new Input(canvas);
    this.onHud = onHud;
    this.audio.setMuted(this.save.muted);
    this.reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  }

  async boot() {
    this.input.attach();
    this.pushHud();
    try {
      this.assets = await loadAssets();
    } catch (err) {
      console.error(err);
    }
    this.screen = "title";
    this.pushHud();
    this.running = true;
    this.last = performance.now();
    this.loop = this.loop.bind(this);
    this.raf = requestAnimationFrame(this.loop);
    this.wireControlsTest();
  }

  destroy() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.input.detach();
    this.audio.stopDrone();
    if (window.__controlsTest) delete window.__controlsTest;
  }

  startRun() {
    this.audio.unlock();
    this.audio.startDrone();
    this.sim.reset();
    this.cam.x = this.sim.player.x;
    this.cam.y = this.sim.player.y;
    this.screen = "playing";
    this.choices = [];
    this.pushHud();
  }

  pick(id: UpgradeId) {
    this.sim.applyUpgrade(id);
    this.screen = "playing";
    this.choices = [];
    this.pushHud();
  }

  togglePause() {
    if (this.screen === "playing") this.screen = "paused";
    else if (this.screen === "paused") this.screen = "playing";
    this.pushHud();
  }

  goTitle() {
    this.audio.stopDrone();
    this.screen = "title";
    this.pushHud();
  }

  toggleMute() {
    this.save.muted = !this.save.muted;
    this.audio.setMuted(this.save.muted);
    writeSave(this.save);
    this.pushHud();
  }

  toggleShake() {
    this.save.shake = !this.save.shake;
    writeSave(this.save);
    this.pushHud();
  }

  private finish(won: boolean) {
    this.audio.stopDrone();
    if (won) this.audio.win();
    else this.audio.death();
    this.save = recordRun(this.sim.time, this.sim.kills, this.sim.level, this.save.muted);
    this.screen = won ? "won" : "over";
    this.pushHud();
  }

  private loop(now: number) {
    if (!this.running) return;
    const raw = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.tick(raw);
    this.raf = requestAnimationFrame(this.loop);
  }

  private tick(dt: number) {
    this.input.poll();
    if (this.input.wantsPause() && (this.screen === "playing" || this.screen === "paused")) {
      this.input.consumePause();
      this.togglePause();
    }

    if (this.screen === "playing") {
      this.reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
      this.sim.juiceEnabled = this.save.shake !== false && !this.reduced;
      this.sim.step(this.input.moveX, this.input.moveY, dt);
      for (const ev of this.sim.events) {
        if (ev.type === "shoot") this.audio.shoot();
        else if (ev.type === "hit") this.audio.hit();
        else if (ev.type === "pickup") this.audio.pickup();
        else if (ev.type === "hurt") this.audio.hurt();
        else if (ev.type === "level") {
          this.audio.level();
          this.choices = this.sim.rollChoices();
          this.screen = "levelup";
        } else if (ev.type === "death") this.finish(false);
        else if (ev.type === "win") this.finish(true);
      }
    }

    const p = this.sim.player;
    const k = 1 - Math.exp(-10 * dt);
    this.cam.x += (p.x - this.cam.x) * k;
    this.cam.y += (p.y - this.cam.y) * k;
    if (this.sim.juiceEnabled && this.screen === "playing") {
      const shake = this.sim.trauma * this.sim.trauma;
      const t = performance.now() * 0.001;
      this.cam.shakeX = noise1(t * 18.2, 1) * 17 * shake + this.sim.kickX;
      this.cam.shakeY = noise1(t * 16.4, 2) * 15 * shake + this.sim.kickY;
      this.cam.shakeRot = noise1(t * 13.1, 3) * 0.038 * shake;
    } else {
      this.cam.shakeX = 0;
      this.cam.shakeY = 0;
      this.cam.shakeRot = 0;
    }

    const { w, h, dpr } = viewSize(this.canvas);
    this.ctx.imageSmoothingEnabled = false;
    if (this.assets) {
      drawWorld(this.ctx, this.assets, this.sim, this.cam, w, h);
    } else {
      this.ctx.fillStyle = "#0b0c0e";
      this.ctx.fillRect(0, 0, w, h);
    }
    if (this.input.stick.active && this.screen === "playing") {
      drawStick(this.ctx, this.input.stick.ox, this.input.stick.oy, this.input.stick.x, this.input.stick.y, dpr);
    }

    this.hudAcc += dt;
    if (this.hudAcc > 0.12) {
      this.hudAcc = 0;
      this.pushHud();
    }
  }

  hud(): HudSnapshot {
    return {
      screen: this.screen,
      hp: this.sim.player.hp,
      maxHp: this.sim.player.maxHp,
      xp: this.sim.xp,
      xpNext: this.sim.xpNext,
      level: this.sim.level,
      time: this.sim.time,
      kills: this.sim.kills,
      choices: this.choices,
      muted: this.save.muted,
      shake: this.save.shake !== false,
      bestTime: this.save.bestTime,
      bestKills: this.save.bestKills,
      lastTime: this.save.lastTime,
      lastKills: this.save.lastKills,
      lastLevel: this.save.lastLevel,
    };
  }

  private pushHud() {
    this.onHud(this.hud());
  }

  private wireControlsTest() {
    window.__controlsTest = {
      getYaw: () => {
        const p = this.sim.player;
        return Math.atan2(p.vy, p.vx);
      },
      getSpeed: () => Math.hypot(this.sim.player.vx, this.sim.player.vy),
      getPos: () => ({ x: this.sim.player.x, y: this.sim.player.y }),
      setKeys: (codes: string[]) => this.input.setForced(codes),
      setSteer: (v: number) => {
        if (v > 0) this.input.setForced(["KeyA"]);
        else if (v < 0) this.input.setForced(["KeyD"]);
        else this.input.setForced([]);
      },
    };
  }
}

function noise1(t: number, seed: number) {
  const x = Math.sin(t * 12.9898 + seed * 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}
