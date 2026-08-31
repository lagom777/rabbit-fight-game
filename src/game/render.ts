import { drawSheet, type GameAssets } from "./assets";
import { ENEMIES, PROP_DEFS, TILE, WORLD } from "./content";
import type { Sim } from "./sim";

export type Cam = { x: number; y: number; shakeX: number; shakeY: number; shakeRot: number };

export function viewSize(canvas: HTMLCanvasElement) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cssW = canvas.clientWidth || window.innerWidth;
  const cssH = canvas.clientHeight || window.innerHeight;
  const w = Math.max(1, Math.floor(cssW * dpr));
  const h = Math.max(1, Math.floor(cssH * dpr));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  return { w, h, dpr, cssW, cssH };
}

export function drawWorld(
  ctx: CanvasRenderingContext2D,
  assets: GameAssets,
  sim: Sim,
  cam: Cam,
  w: number,
  h: number,
) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#0b0c0e";
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.translate(w / 2, h / 2);
  if (cam.shakeRot) ctx.rotate(cam.shakeRot);
  ctx.translate(-Math.floor(cam.x) + cam.shakeX, -Math.floor(cam.y) + cam.shakeY);

  const x0 = Math.max(0, ((cam.x - w / 2) / TILE) | 0);
  const y0 = Math.max(0, ((cam.y - h / 2) / TILE) | 0);
  const x1 = Math.min((WORLD / TILE) | 0, ((cam.x + w / 2) / TILE) | 0);
  const y1 = Math.min((WORLD / TILE) | 0, ((cam.y + h / 2) / TILE) | 0);
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) {
      ctx.drawImage(assets.ground, tx * TILE, ty * TILE, TILE, TILE);
    }
  }

  const night = Math.max(0, 1 - sim.time / 600);
  ctx.fillStyle = `rgba(8, 10, 16, ${0.18 + night * 0.12})`;
  ctx.fillRect(cam.x - w, cam.y - h, w * 2, h * 2);

  type DrawItem = { y: number; draw: () => void };
  const items: DrawItem[] = [];

  for (const pr of sim.props) {
    const def = PROP_DEFS[pr.kind];
    const img = assets[pr.kind];
    items.push({
      y: pr.y + def.drawH * 0.35,
      draw: () => {
        ctx.save();
        ctx.globalAlpha = 0.22;
        ctx.fillStyle = "#000";
        ctx.beginPath();
        ctx.ellipse(pr.x, pr.y + def.drawH * 0.28, def.drawW * 0.28, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.drawImage(img, pr.x - def.drawW / 2, pr.y - def.drawH * 0.78, def.drawW, def.drawH);
      },
    });
  }

  for (const o of sim.orbs) {
    if (!o.alive) continue;
    items.push({
      y: o.y,
      draw: () => {
        const bob = Math.sin(sim.time * 6 + o.x * 0.05) * 3;
        ctx.drawImage(assets.gem, o.x - 10, o.y - 14 + bob, 20, 20);
      },
    });
  }

  for (const b of sim.bullets) {
    if (!b.alive) continue;
    items.push({
      y: b.y,
      draw: () => {
        if (b.fromEnemy) {
          ctx.fillStyle = "#c45c4a";
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          drawSheet(ctx, assets.projectile, b.frame | 0, b.x, b.y, 22, 22);
        }
      },
    });
  }

  const st = sim.stats();
  if (st.orbit > 0) {
    const n = 2 + st.orbit;
    const rad = 52 + st.area * 10;
    const ang0 = sim.time * 2.4;
    for (let i = 0; i < n; i++) {
      const a = ang0 + (i * Math.PI * 2) / n;
      const x = sim.player.x + Math.cos(a) * rad;
      const y = sim.player.y + Math.sin(a) * rad;
      items.push({
        y,
        draw: () => drawSheet(ctx, assets.projectile, (sim.time * 8 + i) | 0, x, y, 20, 20),
      });
    }
  }

  for (const e of sim.enemies) {
    if (!e.alive) continue;
    const def = ENEMIES[e.kind];
    items.push({
      y: e.y + 10,
      draw: () => {
        const ex = e.x + e.kbX;
        const ey = e.y + e.kbY;
        ctx.save();
        ctx.globalAlpha = 0.2;
        ctx.fillStyle = "#000";
        ctx.beginPath();
        ctx.ellipse(ex, ey + 10, def.draw * 0.22, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        if (e.flash > 0) ctx.filter = "brightness(2.6) saturate(0.4)";
        const sheet = assets[def.sheet];
        const flip = e.x > sim.player.x && e.kind !== "ghost";
        drawSheet(ctx, sheet, e.frame | 0, ex, ey - 6, def.draw, def.draw, flip);
        ctx.filter = "none";
        if (e.kind === "boss" || e.kind === "elite") {
          const bw = def.draw * 0.8;
          ctx.fillStyle = "rgba(0,0,0,0.45)";
          ctx.fillRect(ex - bw / 2, ey - def.draw * 0.62, bw, 4);
          ctx.fillStyle = e.kind === "boss" ? "#c45c4a" : "#d5d0c6";
          ctx.fillRect(ex - bw / 2, ey - def.draw * 0.62, bw * Math.max(0, e.hp / e.maxHp), 4);
        }
      },
    });
  }

  const p = sim.player;
  items.push({
    y: p.y + 12,
    draw: () => {
      const px = p.x + p.kbX;
      const py = p.y + p.kbY;
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = "#000";
      ctx.beginPath();
      ctx.ellipse(px, py + 12, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (p.invuln > 0 && Math.floor(p.invuln * 18) % 2 === 0) ctx.globalAlpha = 0.45;
      if (p.flash > 0) ctx.filter = "brightness(2.8) saturate(0.2)";
      const row = p.facing;
      const frame = row * 4 + p.frame;
      drawSheet(ctx, assets.player, frame, px, py - 8, 52, 52);
      ctx.filter = "none";
      ctx.globalAlpha = 1;
    },
  });

  items.sort((a, b) => a.y - b.y);
  for (const it of items) it.draw();

  for (const q of sim.particles) {
    if (!q.alive) continue;
    ctx.globalAlpha = Math.max(0, q.life / q.max);
    ctx.fillStyle = `hsl(${q.hue} 40% 78%)`;
    ctx.fillRect(q.x, q.y, q.size, q.size);
  }
  ctx.globalAlpha = 1;

  ctx.font = "600 12px Figtree, Noto Sans KR, sans-serif";
  ctx.textAlign = "center";
  for (const f of sim.floaters) {
    if (!f.alive) continue;
    ctx.globalAlpha = Math.max(0, f.life / 0.55);
    ctx.fillStyle = "#ece8df";
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;

  ctx.restore();

  if (sim.player.flash > 0) {
    ctx.fillStyle = `rgba(196, 92, 74, ${Math.min(0.2, sim.player.flash * 1.6)})`;
    ctx.fillRect(0, 0, w, h);
  }
}

export function drawStick(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  x: number,
  y: number,
  dpr: number,
) {
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.beginPath();
  ctx.arc(ox, oy, 56, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(236,232,223,0.08)";
  ctx.fill();
  ctx.strokeStyle = "rgba(236,232,223,0.22)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  const dx = x - ox;
  const dy = y - oy;
  const len = Math.hypot(dx, dy);
  const max = 34;
  const k = len > max ? max / len : 1;
  ctx.beginPath();
  ctx.arc(ox + dx * k, oy + dy * k, 18, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(236,232,223,0.28)";
  ctx.fill();
  ctx.restore();
}
