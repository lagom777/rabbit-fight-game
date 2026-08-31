import {
  BOSS_TIME,
  ENEMIES,
  FIXED_DT,
  PROP_DEFS,
  UPGRADES,
  UPGRADE_POOL,
  WIN_TIME,
  WORLD,
  pickKinds,
  spawnBudget,
  xpToNext,
  type PropKind,
} from "./content";
import type { EnemyKind, UpgradeDef, UpgradeId } from "./types";

export type Actor = {
  alive: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hp: number;
  maxHp: number;
  kind: EnemyKind;
  flash: number;
  frame: number;
  hurt: number;
  sepX: number;
  sepY: number;
  dashT: number;
  kbX: number;
  kbY: number;
};

export type Bullet = {
  alive: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  dmg: number;
  life: number;
  pierce: number;
  fromEnemy: boolean;
  frame: number;
};

export type Orb = {
  alive: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  value: number;
  magnet: boolean;
};

export type Prop = {
  x: number;
  y: number;
  r: number;
  kind: PropKind;
};

export type Particle = {
  alive: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  hue: number;
};

export type Floater = {
  alive: boolean;
  x: number;
  y: number;
  vy: number;
  life: number;
  text: string;
  crit: boolean;
};

export type Player = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hp: number;
  maxHp: number;
  invuln: number;
  facing: 0 | 1 | 2 | 3;
  frame: number;
  anim: number;
  fireCd: number;
  novaCd: number;
  regenAcc: number;
  flash: number;
  kbX: number;
  kbY: number;
};

const HASH = 96;
const HASH_W = Math.ceil(WORLD / HASH);

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Sim {
  rng = mulberry32(0x51f00d);
  time = 0;
  kills = 0;
  level = 1;
  xp = 0;
  xpNext = xpToNext(1);
  spawnAcc = 0;
  bossSpawned = false;
  won = false;
  dead = false;
  hitstop = 0;
  trauma = 0;
  kickX = 0;
  kickY = 0;
  juiceEnabled = true;
  stacks: Record<UpgradeId, number> = {
    damage: 0,
    firerate: 0,
    speed: 0,
    maxhp: 0,
    magnet: 0,
    multishot: 0,
    pierce: 0,
    orbit: 0,
    nova: 0,
    regen: 0,
    armor: 0,
    xp: 0,
    area: 0,
  };

  player: Player = this.freshPlayer();
  enemies: Actor[] = [];
  bullets: Bullet[] = [];
  orbs: Orb[] = [];
  particles: Particle[] = [];
  floaters: Floater[] = [];
  props: Prop[] = [];
  hash: number[][] = Array.from({ length: HASH_W * HASH_W }, () => []);

  maxEnemies = 180;
  maxBullets = 200;
  maxOrbs = 220;
  maxParts = 260;

  events: { type: "shoot" | "hit" | "pickup" | "hurt" | "level" | "death" | "win" }[] = [];

  reset(seed = (Math.random() * 1e9) | 0) {
    this.rng = mulberry32(seed);
    this.time = 0;
    this.kills = 0;
    this.level = 1;
    this.xp = 0;
    this.xpNext = xpToNext(1);
    this.spawnAcc = 0;
    this.bossSpawned = false;
    this.won = false;
    this.dead = false;
    this.hitstop = 0;
    this.trauma = 0;
    this.kickX = 0;
    this.kickY = 0;
    for (const k of UPGRADE_POOL) this.stacks[k] = 0;
    this.player = this.freshPlayer();
    this.enemies = [];
    this.bullets = [];
    this.orbs = [];
    this.particles = [];
    this.floaters = [];
    this.events = [];
    this.placeProps();
  }

  private freshPlayer(): Player {
    return {
      x: WORLD / 2,
      y: WORLD / 2,
      vx: 0,
      vy: 0,
      r: 14,
      hp: 100,
      maxHp: 100,
      invuln: 0,
      facing: 0,
      frame: 0,
      anim: 0,
      fireCd: 0,
      novaCd: 2.4,
      regenAcc: 0,
      flash: 0,
      kbX: 0,
      kbY: 0,
    };
  }

  private placeProps() {
    this.props = [];
    const kinds: PropKind[] = ["rock", "lantern", "stump", "bush"];
    const cx = WORLD / 2;
    const cy = WORLD / 2;
    for (let i = 0; i < 22; i++) {
      let x = 0;
      let y = 0;
      let ok = false;
      for (let t = 0; t < 20 && !ok; t++) {
        x = 180 + this.rng() * (WORLD - 360);
        y = 180 + this.rng() * (WORLD - 360);
        if (Math.hypot(x - cx, y - cy) < 180) continue;
        ok = this.props.every((p) => Math.hypot(p.x - x, p.y - y) > 110);
      }
      const kind = kinds[i % kinds.length]!;
      const def = PROP_DEFS[kind];
      this.props.push({ x, y, r: def.r, kind });
    }
  }

  applyUpgrade(id: UpgradeId) {
    this.stacks[id] += 1;
    if (id === "maxhp") {
      this.player.maxHp += 22;
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + 22);
    }
  }

  rollChoices(): UpgradeDef[] {
    const avail = UPGRADE_POOL.filter((id) => this.stacks[id] < UPGRADES[id].max);
    const pool = avail.length ? avail : UPGRADE_POOL;
    const out: UpgradeDef[] = [];
    const used = new Set<UpgradeId>();
    for (let i = 0; i < 3; i++) {
      let pick = pool[Math.floor(this.rng() * pool.length)]!;
      let guard = 0;
      while (used.has(pick) && guard++ < 12) {
        pick = pool[Math.floor(this.rng() * pool.length)]!;
      }
      used.add(pick);
      out.push(UPGRADES[pick]);
    }
    return out;
  }

  stats() {
    const s = this.stacks;
    return {
      dmg: 8 + s.damage * 3.4,
      fire: Math.max(0.12, 0.62 - s.firerate * 0.07),
      speed: 198 + s.speed * 22,
      magnet: 54 + s.magnet * 28,
      shots: 1 + s.multishot,
      pierce: s.pierce,
      orbit: s.orbit,
      nova: s.nova,
      regen: s.regen * 1.6,
      armor: Math.min(0.48, s.armor * 0.1),
      xp: 1 + s.xp * 0.18,
      area: 1 + s.area * 0.16,
    };
  }

  step(moveX: number, moveY: number, dt: number) {
    if (this.dead || this.won) return;
    this.events.length = 0;
    this.present(dt);
    if (!this.juiceEnabled) this.hitstop = 0;
    if (this.hitstop > 0) {
      this.hitstop = Math.max(0, this.hitstop - dt);
      return;
    }
    let acc = dt;
    while (acc > 0) {
      const step = Math.min(FIXED_DT, acc);
      this.fixed(moveX, moveY, step);
      acc -= step;
    }
    this.trauma = Math.max(0, this.trauma - dt * 1.85);
  }

  private present(dt: number) {
    const p = this.player;
    p.flash = Math.max(0, p.flash - dt);
    const damp = Math.exp(-14 * dt);
    p.kbX *= damp;
    p.kbY *= damp;
    this.kickX *= Math.exp(-9 * dt);
    this.kickY *= Math.exp(-9 * dt);
    for (const e of this.enemies) {
      if (!e.alive) continue;
      e.kbX *= damp;
      e.kbY *= damp;
    }
  }

  private fixed(moveX: number, moveY: number, dt: number) {
    this.time += dt;
    if (this.time >= WIN_TIME && !this.won) {
      this.won = true;
      this.events.push({ type: "win" });
      return;
    }

    const st = this.stats();
    const p = this.player;
    p.vx = moveX * st.speed;
    p.vy = moveY * st.speed;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    this.clampActor(p);
    this.resolveProps(p);

    if (Math.abs(moveX) > 0.15 || Math.abs(moveY) > 0.15) {
      if (Math.abs(moveX) > Math.abs(moveY)) p.facing = moveX < 0 ? 1 : 2;
      else p.facing = moveY < 0 ? 3 : 0;
      p.anim += dt * 8;
    } else {
      p.anim += dt * 2;
    }
    p.frame = Math.floor(p.anim) % 4;
    p.invuln = Math.max(0, p.invuln - dt);
    p.fireCd = Math.max(0, p.fireCd - dt);
    p.novaCd = Math.max(0, p.novaCd - dt);

    if (st.regen > 0) {
      p.regenAcc += st.regen * dt;
      if (p.regenAcc >= 1) {
        const n = Math.floor(p.regenAcc);
        p.hp = Math.min(p.maxHp, p.hp + n);
        p.regenAcc -= n;
      }
    }

    this.rebuildHash();
    this.spawn(dt);
    this.updateEnemies(dt, st.speed);
    this.firePrimary(st);
    this.updateOrbit(st);
    this.updateNova(st);
    this.updateBullets(dt);
    this.updateOrbs(dt, st.magnet);
    this.updateFx(dt);
    this.playerTouch(st);
  }

  private spawn(dt: number) {
    const { interval, burst } = spawnBudget(this.time);
    this.spawnAcc += dt;
    while (this.spawnAcc >= interval) {
      this.spawnAcc -= interval;
      for (let i = 0; i < burst; i++) this.spawnOne(pickKinds(this.time, this.rng)[0]!);
    }
    if (this.time >= BOSS_TIME && !this.bossSpawned) {
      this.bossSpawned = true;
      this.spawnOne("boss");
    }
  }

  private spawnOne(kind: EnemyKind) {
    const live = this.enemies.reduce((n, e) => n + (e.alive ? 1 : 0), 0);
    if (live >= this.maxEnemies && kind !== "boss") return;
    const def = ENEMIES[kind];
    const p = this.player;
    const ang = this.rng() * Math.PI * 2;
    const dist = 520 + this.rng() * 220;
    let x = p.x + Math.cos(ang) * dist;
    let y = p.y + Math.sin(ang) * dist;
    x = Math.max(40, Math.min(WORLD - 40, x));
    y = Math.max(40, Math.min(WORLD - 40, y));
    const e = this.acquireEnemy();
    e.alive = true;
    e.x = x;
    e.y = y;
    e.vx = 0;
    e.vy = 0;
    e.r = def.radius;
    e.hp = def.hp * (1 + this.time / 240);
    e.maxHp = e.hp;
    e.kind = kind;
    e.flash = 0;
    e.frame = 0;
    e.hurt = 0;
    e.sepX = 0;
    e.sepY = 0;
    e.dashT = 0;
    e.kbX = 0;
    e.kbY = 0;
  }

  private acquireEnemy(): Actor {
    const dead = this.enemies.find((e) => !e.alive);
    if (dead) return dead;
    const e: Actor = {
      alive: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      r: 12,
      hp: 1,
      maxHp: 1,
      kind: "dokkaebi",
      flash: 0,
      frame: 0,
      hurt: 0,
      sepX: 0,
      sepY: 0,
      dashT: 0,
      kbX: 0,
      kbY: 0,
    };
    this.enemies.push(e);
    return e;
  }

  private rebuildHash() {
    for (const cell of this.hash) cell.length = 0;
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i]!;
      if (!e.alive) continue;
      const cx = Math.max(0, Math.min(HASH_W - 1, (e.x / HASH) | 0));
      const cy = Math.max(0, Math.min(HASH_W - 1, (e.y / HASH) | 0));
      this.hash[cy * HASH_W + cx]!.push(i);
    }
  }

  private nearby(x: number, y: number, dest: number[]) {
    dest.length = 0;
    const cx = (x / HASH) | 0;
    const cy = (y / HASH) | 0;
    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        const gx = cx + ox;
        const gy = cy + oy;
        if (gx < 0 || gy < 0 || gx >= HASH_W || gy >= HASH_W) continue;
        const cell = this.hash[gy * HASH_W + gx]!;
        for (const i of cell) dest.push(i);
      }
    }
  }

  private tmpNear: number[] = [];

  private updateEnemies(dt: number, _playerSpeed: number) {
    const p = this.player;
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i]!;
      if (!e.alive) continue;
      const def = ENEMIES[e.kind];
      e.flash = Math.max(0, e.flash - dt);
      e.hurt = Math.max(0, e.hurt - dt);
      e.frame += dt * (e.kind === "ghost" ? 6 : 7);

      let dx = p.x - e.x;
      let dy = p.y - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      dx /= dist;
      dy /= dist;

      let spd = def.speed * (1 + this.time / 900);
      if (e.kind === "fox") {
        e.dashT -= dt;
        if (e.dashT <= 0 && dist < 280) {
          e.dashT = 1.6 + this.rng() * 0.6;
          spd *= 2.4;
        } else if (e.dashT > 1.15) {
          spd *= 2.1;
        }
      }

      this.nearby(e.x, e.y, this.tmpNear);
      let sx = 0;
      let sy = 0;
      for (const j of this.tmpNear) {
        if (j === i) continue;
        const o = this.enemies[j]!;
        if (!o.alive) continue;
        const ox = e.x - o.x;
        const oy = e.y - o.y;
        const d2 = ox * ox + oy * oy;
        const min = e.r + o.r;
        if (d2 > 0 && d2 < min * min) {
          const d = Math.sqrt(d2) || 0.001;
          sx += (ox / d) * (min - d);
          sy += (oy / d) * (min - d);
        }
      }

      e.vx = dx * spd + sx * 18;
      e.vy = dy * spd + sy * 18;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      this.clampActor(e);
      this.resolveProps(e);
    }
  }

  private nearestEnemy(x: number, y: number) {
    let best = -1;
    let bestD = 1e12;
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i]!;
      if (!e.alive) continue;
      const d = (e.x - x) * (e.x - x) + (e.y - y) * (e.y - y);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    return best;
  }

  private firePrimary(st: ReturnType<Sim["stats"]>) {
    const p = this.player;
    if (p.fireCd > 0) return;
    const idx = this.nearestEnemy(p.x, p.y);
    if (idx < 0) return;
    const e = this.enemies[idx]!;
    const dx = e.x - p.x;
    const dy = e.y - p.y;
    const dist = Math.hypot(dx, dy) || 1;
    if (dist > 420) return;
    p.fireCd = st.fire;
    const base = Math.atan2(dy, dx);
    const n = st.shots;
    for (let i = 0; i < n; i++) {
      const spread = n === 1 ? 0 : (i - (n - 1) / 2) * 0.16;
      const a = base + spread;
      this.spawnBullet(p.x, p.y, Math.cos(a) * 420, Math.sin(a) * 420, st.dmg, st.pierce, 7 * st.area, false);
    }
    this.events.push({ type: "shoot" });
  }

  private updateOrbit(st: ReturnType<Sim["stats"]>) {
    if (st.orbit <= 0) return;
    const p = this.player;
    const n = 2 + st.orbit;
    const rad = 52 + st.area * 10;
    const ang0 = this.time * 2.4;
    const dmg = st.dmg * 0.45;
    for (let i = 0; i < n; i++) {
      const a = ang0 + (i * Math.PI * 2) / n;
      const x = p.x + Math.cos(a) * rad;
      const y = p.y + Math.sin(a) * rad;
      this.nearby(x, y, this.tmpNear);
      for (const j of this.tmpNear) {
        const e = this.enemies[j]!;
        if (!e.alive) continue;
        if (Math.hypot(e.x - x, e.y - y) < e.r + 10 * st.area) {
          this.hurtEnemy(e, dmg * FIXED_DT * 8, x, y, false);
        }
      }
    }
  }

  private updateNova(st: ReturnType<Sim["stats"]>) {
    if (st.nova <= 0) return;
    const p = this.player;
    if (p.novaCd > 0) return;
    p.novaCd = Math.max(2.1, 5.2 - st.nova * 0.55);
    const rad = 88 + st.nova * 18 + st.area * 16;
    const dmg = st.dmg * (1.4 + st.nova * 0.35);
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (Math.hypot(e.x - p.x, e.y - p.y) < rad + e.r) {
        this.hurtEnemy(e, dmg, p.x, p.y);
      }
    }
    this.burst(p.x, p.y, 22, 0.55);
    this.addTrauma(0.38, 0, 1);
    this.freeze(0.055);
  }

  private spawnBullet(
    x: number,
    y: number,
    vx: number,
    vy: number,
    dmg: number,
    pierce: number,
    r: number,
    fromEnemy: boolean,
  ) {
    const live = this.bullets.reduce((n, b) => n + (b.alive ? 1 : 0), 0);
    if (live >= this.maxBullets) {
      const old = this.bullets.find((b) => b.alive && b.fromEnemy === fromEnemy);
      if (old) old.alive = false;
      else return;
    }
    let b = this.bullets.find((it) => !it.alive);
    if (!b) {
      b = {
        alive: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        r: 6,
        dmg: 1,
        life: 1,
        pierce: 0,
        fromEnemy: false,
        frame: 0,
      };
      this.bullets.push(b);
    }
    b.alive = true;
    b.x = x;
    b.y = y;
    b.vx = vx;
    b.vy = vy;
    b.r = r;
    b.dmg = dmg;
    b.life = fromEnemy ? 2.2 : 1.35;
    b.pierce = pierce;
    b.fromEnemy = fromEnemy;
    b.frame = 0;
  }

  private updateBullets(dt: number) {
    const p = this.player;
    const st = this.stats();
    for (const b of this.bullets) {
      if (!b.alive) continue;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      b.frame += dt * 10;
      if (b.life <= 0 || b.x < 0 || b.y < 0 || b.x > WORLD || b.y > WORLD) {
        b.alive = false;
        continue;
      }
      if (b.fromEnemy) {
        if (p.invuln <= 0 && Math.hypot(b.x - p.x, b.y - p.y) < b.r + p.r) {
          b.alive = false;
          this.hurtPlayer(b.dmg, b.x, b.y);
        }
        continue;
      }
      this.nearby(b.x, b.y, this.tmpNear);
      for (const j of this.tmpNear) {
        const e = this.enemies[j]!;
        if (!e.alive) continue;
        if (Math.hypot(e.x - b.x, e.y - b.y) < e.r + b.r) {
          this.hurtEnemy(e, b.dmg, b.x, b.y);
          if (b.pierce > 0) b.pierce -= 1;
          else {
            b.alive = false;
            this.spark(b.x, b.y, 6);
            break;
          }
        }
      }
    }

    // boss shots
    for (const e of this.enemies) {
      if (!e.alive || e.kind !== "boss") continue;
      e.dashT -= dt;
      if (e.dashT <= 0) {
        e.dashT = 1.55;
        const a = Math.atan2(p.y - e.y, p.x - e.x);
        for (let i = -1; i <= 1; i++) {
          const ang = a + i * 0.22;
          this.spawnBullet(
            e.x,
            e.y,
            Math.cos(ang) * 210,
            Math.sin(ang) * 210,
            16,
            0,
            8 * st.area,
            true,
          );
        }
      }
    }
  }

  private hurtEnemy(e: Actor, dmg: number, hx: number, hy: number, juice = true) {
    if (!e.alive) return;
    e.hp -= dmg;
    const k = Math.hypot(e.x - hx, e.y - hy) || 1;
    const nx = (e.x - hx) / k;
    const ny = (e.y - hy) / k;
    if (juice) {
      e.flash = 0.1;
      this.nudgeKb(e, nx * 13, ny * 13, 24);
      this.float(`${Math.max(1, Math.round(dmg))}`, e.x, e.y - 18, dmg > 22);
      this.events.push({ type: "hit" });
      const heavy = e.kind === "boss" || e.kind === "elite";
      this.addTrauma(heavy ? 0.18 : 0.08, nx, ny);
      if (heavy) this.freeze(0.045);
    } else {
      e.flash = Math.max(e.flash, 0.05);
    }
    if (e.hp <= 0) {
      e.alive = false;
      this.kills += 1;
      this.dropXp(e);
      this.burst(e.x, e.y, e.kind === "boss" ? 36 : 10, e.kind === "boss" ? 0.9 : 0.35);
      this.addTrauma(e.kind === "boss" ? 0.72 : e.kind === "elite" ? 0.32 : 0.14, nx, ny);
      this.freeze(e.kind === "boss" ? 0.1 : e.kind === "elite" ? 0.07 : 0.04);
    }
  }

  private addTrauma(amount: number, nx: number, ny: number) {
    if (!this.juiceEnabled) return;
    this.trauma = Math.min(1, this.trauma + amount);
    this.kickX += -nx * amount * 20;
    this.kickY += -ny * amount * 20;
    const m = Math.hypot(this.kickX, this.kickY);
    if (m > 16) {
      this.kickX = (this.kickX / m) * 16;
      this.kickY = (this.kickY / m) * 16;
    }
  }

  private freeze(seconds: number) {
    if (!this.juiceEnabled) return;
    this.hitstop = Math.max(this.hitstop, seconds);
  }

  private nudgeKb(a: { kbX: number; kbY: number }, dx: number, dy: number, cap: number) {
    a.kbX += dx;
    a.kbY += dy;
    const m = Math.hypot(a.kbX, a.kbY);
    if (m > cap) {
      a.kbX = (a.kbX / m) * cap;
      a.kbY = (a.kbY / m) * cap;
    }
  }

  private dropXp(e: Actor) {
    const def = ENEMIES[e.kind];
    const n = e.kind === "boss" ? 10 : e.kind === "elite" ? 4 : 1;
    const value = Math.max(1, Math.round((def.xp * this.stats().xp) / n));
    for (let i = 0; i < n; i++) {
      const live = this.orbs.reduce((c, o) => c + (o.alive ? 1 : 0), 0);
      if (live >= this.maxOrbs) break;
      let o = this.orbs.find((it) => !it.alive);
      if (!o) {
        o = { alive: false, x: 0, y: 0, vx: 0, vy: 0, r: 8, value: 1, magnet: false };
        this.orbs.push(o);
      }
      const a = this.rng() * Math.PI * 2;
      const d = i === 0 ? 0 : 12 + this.rng() * 18;
      o.alive = true;
      o.x = e.x + Math.cos(a) * d;
      o.y = e.y + Math.sin(a) * d;
      o.vx = 0;
      o.vy = 0;
      o.r = 8;
      o.value = value;
      o.magnet = false;
    }
  }

  private updateOrbs(dt: number, magnet: number) {
    const p = this.player;
    let leveled = false;
    for (const o of this.orbs) {
      if (!o.alive) continue;
      const dx = p.x - o.x;
      const dy = p.y - o.y;
      const d = Math.hypot(dx, dy);
      if (d < magnet || o.magnet) {
        o.magnet = true;
        const s = 420 + (magnet - d) * 2;
        o.x += (dx / (d || 1)) * s * dt;
        o.y += (dy / (d || 1)) * s * dt;
      }
      if (Math.hypot(p.x - o.x, p.y - o.y) < p.r + o.r + 6) {
        o.alive = false;
        this.xp += o.value;
        this.events.push({ type: "pickup" });
        while (this.xp >= this.xpNext) {
          this.xp -= this.xpNext;
          this.level += 1;
          this.xpNext = xpToNext(this.level);
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + 8);
          leveled = true;
        }
      }
    }
    if (leveled) this.events.push({ type: "level" });
  }

  private playerTouch(st: ReturnType<Sim["stats"]>) {
    const p = this.player;
    if (p.invuln > 0) return;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const def = ENEMIES[e.kind];
      if (Math.hypot(e.x - p.x, e.y - p.y) < e.r + p.r - 2) {
        this.hurtPlayer(def.touch * (1 - st.armor), e.x, e.y);
        return;
      }
    }
  }

  private hurtPlayer(raw: number, hx: number, hy: number) {
    const p = this.player;
    if (p.invuln > 0 || this.dead) return;
    const dmg = Math.max(2, raw);
    p.hp -= dmg;
    p.invuln = 0.55;
    p.flash = 0.14;
    const k = Math.hypot(p.x - hx, p.y - hy) || 1;
    const nx = (p.x - hx) / k;
    const ny = (p.y - hy) / k;
    this.nudgeKb(p, nx * 18, ny * 18, 28);
    this.addTrauma(0.52, -nx, -ny);
    this.freeze(0.07);
    this.events.push({ type: "hurt" });
    if (p.hp <= 0) {
      p.hp = 0;
      this.dead = true;
      this.events.push({ type: "death" });
    }
  }

  private updateFx(dt: number) {
    for (const q of this.particles) {
      if (!q.alive) continue;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.vx *= 0.92;
      q.vy *= 0.92;
      q.life -= dt;
      if (q.life <= 0) q.alive = false;
    }
    for (const f of this.floaters) {
      if (!f.alive) continue;
      f.y += f.vy * dt;
      f.life -= dt;
      if (f.life <= 0) f.alive = false;
    }
  }

  private spark(x: number, y: number, n: number) {
    this.burst(x, y, n, 0.22);
  }

  burst(x: number, y: number, n: number, force: number) {
    for (let i = 0; i < n; i++) {
      const live = this.particles.reduce((c, p) => c + (p.alive ? 1 : 0), 0);
      if (live >= this.maxParts) break;
      let q = this.particles.find((it) => !it.alive);
      if (!q) {
        q = { alive: false, x: 0, y: 0, vx: 0, vy: 0, life: 1, max: 1, size: 2, hue: 40 };
        this.particles.push(q);
      }
      const a = this.rng() * Math.PI * 2;
      const s = 40 + this.rng() * 180 * force;
      q.alive = true;
      q.x = x;
      q.y = y;
      q.vx = Math.cos(a) * s;
      q.vy = Math.sin(a) * s;
      q.life = 0.25 + this.rng() * 0.35;
      q.max = q.life;
      q.size = 2 + this.rng() * 3;
      q.hue = 38 + this.rng() * 20;
    }
  }

  private float(text: string, x: number, y: number, crit: boolean) {
    let f = this.floaters.find((it) => !it.alive);
    if (!f) {
      if (this.floaters.length > 48) return;
      f = { alive: false, x: 0, y: 0, vy: 0, life: 1, text: "", crit: false };
      this.floaters.push(f);
    }
    f.alive = true;
    f.x = x + (this.rng() - 0.5) * 10;
    f.y = y;
    f.vy = -34;
    f.life = 0.55;
    f.text = text;
    f.crit = crit;
  }

  private clampActor(a: { x: number; y: number; r: number }) {
    a.x = Math.max(a.r + 8, Math.min(WORLD - a.r - 8, a.x));
    a.y = Math.max(a.r + 8, Math.min(WORLD - a.r - 8, a.y));
  }

  private resolveProps(a: { x: number; y: number; r: number }) {
    for (const pr of this.props) {
      const dx = a.x - pr.x;
      const dy = a.y - pr.y;
      const min = a.r + pr.r;
      const d2 = dx * dx + dy * dy;
      if (d2 > 0 && d2 < min * min) {
        const d = Math.sqrt(d2) || 0.001;
        const push = min - d;
        a.x += (dx / d) * push;
        a.y += (dy / d) * push;
      }
    }
  }
}
