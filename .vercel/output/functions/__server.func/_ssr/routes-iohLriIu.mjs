import { o as __toESM } from "../_runtime.mjs";
import { R as require_react, _ as Link, y as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as Pause, i as Play, n as Volume2, t as VolumeX } from "../_libs/lucide-react.mjs";
import { r as signOut, t as authClient } from "./client-7oDJZjNH.mjs";
import { t as clsx } from "../_libs/clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-iohLriIu.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Current user + loading state. Same behavior in live preview and when deployed:
*   - Auth enabled (default) -> the real signed-in user; `user` is `null` while
*                            the session resolves (`isPending: true`) and when
*                            signed out (`isPending: false`). Session comes from
*                            Better Auth `useSession()` → `/api/auth/get-session`
*                            (cookie when deployed; bearer in live preview).
*   - Auth disabled (`VITE_AUTH_ENABLED=false`) -> `DEV_USER`, never pending.
*
* Protect a route by waiting out `isPending` before acting on `user` —
* redirecting on `user: null` alone bounces signed-in visitors to sign-in on
* every hard reload:
*
*   import { RedirectToSignIn } from "@/lib/auth/gates";
*   const { user, isPending } = useCurrentUserState();
*   if (isPending) return null;              // still resolving — don't redirect yet
*   if (!user) return <RedirectToSignIn />;  // definitely signed out
*
* `authEnabled` is a module-level constant fixed at load, so the guarded hook
* call keeps a stable hook order across every render of a given component.
*/
function useCurrentUserState() {
	const { data, isPending } = authClient.useSession();
	const user = data?.user;
	return {
		user: user ? {
			id: user.id,
			displayName: user.name ?? null,
			primaryEmail: user.email ?? null,
			profileImageUrl: user.image ?? null,
			isDevFallback: false
		} : null,
		isPending
	};
}
/**
* Convenience view of `useCurrentUserState().user` for display (e.g.
* `user?.displayName ?? "Guest"`). NOTE: `null` means *loading OR signed out* —
* for redirects/guards use `useCurrentUserState()` and check `isPending`.
*/
function useCurrentUser() {
	return useCurrentUserState().user;
}
/** Render children only when a user is present (real session, or the disabled-auth dev user). */
function SignedIn({ children }) {
	const { user } = useCurrentUserState();
	return user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children }) : null;
}
/**
* Render children only once we KNOW the visitor is signed out (`isPending` has
* cleared and there is no user). Hidden while the session is still loading.
*/
function SignedOut({ children }) {
	const { user, isPending } = useCurrentUserState();
	if (isPending || user) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
/**
* Minimal signed-in identity chip + sign-out. Restyle freely (see the
* `design-ui` skill). Sign-out is only shown when auth is enabled (the
* disabled-auth dev user has nothing to sign out of).
*/
function UserButton() {
	const user = useCurrentUser();
	if (!user) return null;
	const label = user.displayName ?? user.primaryEmail ?? "Account";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2",
		children: [
			user.profileImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: user.profileImageUrl,
				alt: "",
				className: "h-8 w-8 rounded-full object-cover"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid h-8 w-8 place-items-center rounded-full bg-black/10 text-sm font-medium dark:bg-white/20",
				children: label.charAt(0).toUpperCase()
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-sm font-medium",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => void signOut(),
				className: "cursor-pointer text-sm underline-offset-4 opacity-70 hover:underline",
				children: "Sign out"
			})
		]
	});
}
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
function loadImage(src) {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.crossOrigin = "anonymous";
		img.onload = () => resolve(img);
		img.onerror = () => reject(/* @__PURE__ */ new Error(`failed to load ${src}`));
		img.src = src;
	});
}
function sheet(img, cols, rows) {
	return {
		img,
		cols,
		rows,
		fw: img.width / cols,
		fh: img.height / rows
	};
}
async function loadAssets() {
	const [player, dokkaebi, ghost, fox, boss, projectile, impact, gem, rock, lantern, stump, bush, ground, keyart] = await Promise.all([
		loadImage("/sprites/player.png"),
		loadImage("/sprites/dokkaebi.png"),
		loadImage("/sprites/ghost.png"),
		loadImage("/sprites/fox.png"),
		loadImage("/sprites/boss.png"),
		loadImage("/sprites/projectile.png"),
		loadImage("/sprites/impact.png"),
		loadImage("/sprites/gem.png"),
		loadImage("/sprites/rock.png"),
		loadImage("/sprites/lantern.png"),
		loadImage("/sprites/stump.png"),
		loadImage("/sprites/bush.png"),
		loadImage("/map/ground.png"),
		loadImage("/map/keyart.jpg")
	]);
	return {
		player: sheet(player, 4, 4),
		dokkaebi: sheet(dokkaebi, 2, 2),
		ghost: sheet(ghost, 2, 2),
		fox: sheet(fox, 2, 2),
		boss: sheet(boss, 2, 2),
		projectile: sheet(projectile, 2, 2),
		impact: sheet(impact, 2, 2),
		gem,
		rock,
		lantern,
		stump,
		bush,
		ground,
		keyart
	};
}
function drawSheet(ctx, sheet, frame, x, y, w, h, flipX = false) {
	const n = sheet.cols * sheet.rows;
	const i = (frame % n + n) % n;
	const col = i % sheet.cols;
	const row = Math.floor(i / sheet.cols);
	ctx.save();
	ctx.translate(x, y);
	if (flipX) ctx.scale(-1, 1);
	ctx.drawImage(sheet.img, col * sheet.fw, row * sheet.fh, sheet.fw, sheet.fh, -w / 2, -h / 2, w, h);
	ctx.restore();
}
var GameAudio = class {
	ctx = null;
	master = null;
	sfx = null;
	music = null;
	muted = false;
	drone = null;
	droneGain = null;
	unlock() {
		if (!this.ctx) {
			const C = window.AudioContext || window.webkitAudioContext;
			this.ctx = new C({ latencyHint: "interactive" });
			this.master = this.ctx.createGain();
			this.sfx = this.ctx.createGain();
			this.music = this.ctx.createGain();
			this.sfx.gain.value = .28;
			this.music.gain.value = .12;
			this.master.gain.value = this.muted ? 0 : .7;
			this.sfx.connect(this.master);
			this.music.connect(this.master);
			this.master.connect(this.ctx.destination);
		}
		if (this.ctx.state === "suspended") this.ctx.resume();
	}
	setMuted(v) {
		this.muted = v;
		if (this.master && this.ctx) this.master.gain.setTargetAtTime(v ? 0 : .7, this.ctx.currentTime, .03);
	}
	tone(freq, dur, type, gain, dest) {
		if (!this.ctx || !dest || this.muted) return;
		const t = this.ctx.currentTime;
		const o = this.ctx.createOscillator();
		const g = this.ctx.createGain();
		o.type = type;
		o.frequency.setValueAtTime(freq, t);
		g.gain.setValueAtTime(1e-4, t);
		g.gain.exponentialRampToValueAtTime(gain, t + .012);
		g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
		o.connect(g);
		g.connect(dest);
		o.start(t);
		o.stop(t + dur + .02);
	}
	shoot() {
		const f = 680 + Math.random() * 80;
		this.tone(f, .07, "triangle", .12, this.sfx);
		this.tone(f * .5, .05, "sine", .06, this.sfx);
	}
	hit() {
		this.tone(220 + Math.random() * 40, .06, "square", .07, this.sfx);
	}
	pickup() {
		this.tone(740, .08, "sine", .08, this.sfx);
		this.tone(980, .1, "sine", .06, this.sfx);
	}
	hurt() {
		this.tone(90, .18, "sawtooth", .1, this.sfx);
	}
	level() {
		this.tone(392, .12, "triangle", .1, this.sfx);
		this.tone(523, .16, "triangle", .09, this.sfx);
		this.tone(659, .22, "sine", .08, this.sfx);
	}
	death() {
		this.tone(160, .35, "sawtooth", .12, this.sfx);
		this.tone(80, .45, "sine", .1, this.sfx);
	}
	win() {
		this.tone(523, .2, "triangle", .1, this.sfx);
		this.tone(659, .24, "triangle", .09, this.sfx);
		this.tone(784, .4, "sine", .1, this.sfx);
	}
	startDrone() {
		if (!this.ctx || !this.music || this.drone) return;
		const t = this.ctx.currentTime;
		const o = this.ctx.createOscillator();
		const g = this.ctx.createGain();
		o.type = "sine";
		o.frequency.value = 55;
		g.gain.setValueAtTime(1e-4, t);
		g.gain.exponentialRampToValueAtTime(.18, t + 1.4);
		o.connect(g);
		g.connect(this.music);
		o.start(t);
		this.drone = o;
		this.droneGain = g;
	}
	stopDrone() {
		if (!this.ctx || !this.drone || !this.droneGain) return;
		const t = this.ctx.currentTime;
		this.droneGain.gain.setTargetAtTime(1e-4, t, .2);
		this.drone.stop(t + .6);
		this.drone = null;
		this.droneGain = null;
	}
};
var WORLD = 3200;
var FIXED_DT = 1 / 60;
var UPGRADES = {
	damage: {
		id: "damage",
		title: "달빛 칼날",
		body: "투사체 공격력 증가",
		max: 6
	},
	firerate: {
		id: "firerate",
		title: "빠른 숨결",
		body: "공격 속도 증가",
		max: 6
	},
	speed: {
		id: "speed",
		title: "밤안개 걸음",
		body: "이동 속도 증가",
		max: 5
	},
	maxhp: {
		id: "maxhp",
		title: "두꺼운 털",
		body: "최대 체력과 회복",
		max: 5
	},
	magnet: {
		id: "magnet",
		title: "달의 인력",
		body: "조각 흡인 범위 증가",
		max: 5
	},
	multishot: {
		id: "multishot",
		title: "흩뿌리는 떡",
		body: "추가 투사체",
		max: 4
	},
	pierce: {
		id: "pierce",
		title: "관통하는 빛",
		body: "투사체가 적을 통과",
		max: 4
	},
	orbit: {
		id: "orbit",
		title: "떠도는 등롱",
		body: "주변을 도는 등불",
		max: 4
	},
	nova: {
		id: "nova",
		title: "보름 파동",
		body: "주기적인 범위 폭발",
		max: 4
	},
	regen: {
		id: "regen",
		title: "달빛 이슬",
		body: "천천히 체력 회복",
		max: 4
	},
	armor: {
		id: "armor",
		title: "볏짚 갑옷",
		body: "받는 피해 감소",
		max: 4
	},
	xp: {
		id: "xp",
		title: "욕심쟁이",
		body: "경험치 획득량 증가",
		max: 4
	},
	area: {
		id: "area",
		title: "큰 달떡",
		body: "투사체와 파동 크기",
		max: 4
	}
};
var UPGRADE_POOL = Object.keys(UPGRADES);
var ENEMIES = {
	dokkaebi: {
		kind: "dokkaebi",
		hp: 14,
		speed: 68,
		radius: 16,
		touch: 8,
		xp: 4,
		sheet: "dokkaebi",
		draw: 46
	},
	ghost: {
		kind: "ghost",
		hp: 8,
		speed: 96,
		radius: 14,
		touch: 6,
		xp: 3,
		sheet: "ghost",
		draw: 42
	},
	fox: {
		kind: "fox",
		hp: 18,
		speed: 124,
		radius: 15,
		touch: 9,
		xp: 6,
		sheet: "fox",
		draw: 44
	},
	elite: {
		kind: "elite",
		hp: 70,
		speed: 76,
		radius: 22,
		touch: 14,
		xp: 18,
		sheet: "dokkaebi",
		draw: 68
	},
	boss: {
		kind: "boss",
		hp: 1400,
		speed: 52,
		radius: 38,
		touch: 22,
		xp: 80,
		sheet: "boss",
		draw: 118
	}
};
var PROP_DEFS = {
	rock: {
		r: 28,
		drawW: 72,
		drawH: 64
	},
	lantern: {
		r: 16,
		drawW: 42,
		drawH: 68
	},
	stump: {
		r: 26,
		drawW: 70,
		drawH: 62
	},
	bush: {
		r: 30,
		drawW: 78,
		drawH: 70
	}
};
function xpToNext(level) {
	return Math.round(8 + level * 6 + level * level * 1.15);
}
function spawnBudget(time) {
	const t = Math.max(0, time);
	const interval = Math.max(.14, 1.05 - t / 380);
	const burst = 1 + Math.floor(t / 42) + (t > 240 ? 1 : 0) + (t > 420 ? 2 : 0);
	return {
		interval,
		burst: Math.min(8, burst)
	};
}
function pickKinds(time, rng) {
	const pool = ["dokkaebi"];
	if (time > 45) pool.push("ghost");
	if (time > 110) pool.push("fox");
	if (time > 200 && rng() < .12) return ["elite"];
	if (time > 360 && rng() < .18) return ["elite"];
	return [pool[Math.floor(rng() * pool.length)] ?? "dokkaebi"];
}
var Input = class {
	keys = /* @__PURE__ */ new Set();
	forced = /* @__PURE__ */ new Set();
	moveX = 0;
	moveY = 0;
	touching = false;
	pointerId = null;
	stick = {
		ox: 0,
		oy: 0,
		x: 0,
		y: 0,
		active: false
	};
	canvas;
	constructor(canvas) {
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
	onKey(e) {
		if (e.repeat) return;
		if ([
			"ArrowUp",
			"ArrowDown",
			"ArrowLeft",
			"ArrowRight",
			"Space"
		].includes(e.code)) e.preventDefault();
		if (e.type === "keydown") this.keys.add(e.code);
		else this.keys.delete(e.code);
	}
	onBlur() {
		this.keys.clear();
		this.stick.active = false;
		this.touching = false;
		this.pointerId = null;
		this.moveX = 0;
		this.moveY = 0;
	}
	onPointerDown(e) {
		if (e.button !== 0) return;
		const r = this.canvas.getBoundingClientRect();
		if (e.clientX - r.left > r.width * .55) return;
		this.pointerId = e.pointerId;
		this.touching = true;
		this.stick.ox = e.clientX - r.left;
		this.stick.oy = e.clientY - r.top;
		this.stick.x = this.stick.ox;
		this.stick.y = this.stick.oy;
		this.stick.active = true;
		try {
			this.canvas.setPointerCapture(e.pointerId);
		} catch {}
	}
	onPointerMove(e) {
		if (!this.stick.active || e.pointerId !== this.pointerId) return;
		const r = this.canvas.getBoundingClientRect();
		this.stick.x = e.clientX - r.left;
		this.stick.y = e.clientY - r.top;
	}
	onPointerUp(e) {
		if (e.pointerId !== this.pointerId) return;
		this.stick.active = false;
		this.touching = false;
		this.pointerId = null;
	}
	setForced(codes) {
		this.forced = new Set(codes);
	}
	poll() {
		const down = (c) => this.keys.has(c) || this.forced.has(c);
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
				x += dx / len * n;
				y += dy / len * n;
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
};
function viewSize(canvas) {
	const dpr = Math.min(2, window.devicePixelRatio || 1);
	const cssW = canvas.clientWidth || window.innerWidth;
	const cssH = canvas.clientHeight || window.innerHeight;
	const w = Math.max(1, Math.floor(cssW * dpr));
	const h = Math.max(1, Math.floor(cssH * dpr));
	if (canvas.width !== w || canvas.height !== h) {
		canvas.width = w;
		canvas.height = h;
	}
	return {
		w,
		h,
		dpr,
		cssW,
		cssH
	};
}
function drawWorld(ctx, assets, sim, cam, w, h) {
	ctx.setTransform(1, 0, 0, 1, 0, 0);
	ctx.clearRect(0, 0, w, h);
	ctx.fillStyle = "#0b0c0e";
	ctx.fillRect(0, 0, w, h);
	const ox = Math.floor(w / 2 - cam.x + cam.shakeX);
	const oy = Math.floor(h / 2 - cam.y + cam.shakeY);
	ctx.save();
	ctx.translate(ox, oy);
	const x0 = Math.max(0, (cam.x - w / 2) / 512 | 0);
	const y0 = Math.max(0, (cam.y - h / 2) / 512 | 0);
	const x1 = Math.min(WORLD / 512 | 0, (cam.x + w / 2) / 512 | 0);
	const y1 = Math.min(WORLD / 512 | 0, (cam.y + h / 2) / 512 | 0);
	for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) ctx.drawImage(assets.ground, tx * 512, ty * 512, 512, 512);
	ctx.fillStyle = `rgba(8, 10, 16, ${.18 + Math.max(0, 1 - sim.time / 600) * .12})`;
	ctx.fillRect(cam.x - w, cam.y - h, w * 2, h * 2);
	const items = [];
	for (const pr of sim.props) {
		const def = PROP_DEFS[pr.kind];
		const img = assets[pr.kind];
		items.push({
			y: pr.y + def.drawH * .35,
			draw: () => {
				ctx.save();
				ctx.globalAlpha = .22;
				ctx.fillStyle = "#000";
				ctx.beginPath();
				ctx.ellipse(pr.x, pr.y + def.drawH * .28, def.drawW * .28, 6, 0, 0, Math.PI * 2);
				ctx.fill();
				ctx.restore();
				ctx.drawImage(img, pr.x - def.drawW / 2, pr.y - def.drawH * .78, def.drawW, def.drawH);
			}
		});
	}
	for (const o of sim.orbs) {
		if (!o.alive) continue;
		items.push({
			y: o.y,
			draw: () => {
				const bob = Math.sin(sim.time * 6 + o.x * .05) * 3;
				ctx.drawImage(assets.gem, o.x - 10, o.y - 14 + bob, 20, 20);
			}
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
				} else drawSheet(ctx, assets.projectile, b.frame | 0, b.x, b.y, 22, 22);
			}
		});
	}
	const st = sim.stats();
	if (st.orbit > 0) {
		const n = 2 + st.orbit;
		const rad = 52 + st.area * 10;
		const ang0 = sim.time * 2.4;
		for (let i = 0; i < n; i++) {
			const a = ang0 + i * Math.PI * 2 / n;
			const x = sim.player.x + Math.cos(a) * rad;
			const y = sim.player.y + Math.sin(a) * rad;
			items.push({
				y,
				draw: () => drawSheet(ctx, assets.projectile, sim.time * 8 + i | 0, x, y, 20, 20)
			});
		}
	}
	for (const e of sim.enemies) {
		if (!e.alive) continue;
		const def = ENEMIES[e.kind];
		items.push({
			y: e.y + 10,
			draw: () => {
				ctx.save();
				ctx.globalAlpha = .2;
				ctx.fillStyle = "#000";
				ctx.beginPath();
				ctx.ellipse(e.x, e.y + 10, def.draw * .22, 5, 0, 0, Math.PI * 2);
				ctx.fill();
				ctx.restore();
				if (e.flash > 0) ctx.filter = "brightness(2.4)";
				const sheet = assets[def.sheet];
				const flip = e.x > sim.player.x && e.kind !== "ghost";
				drawSheet(ctx, sheet, e.frame | 0, e.x, e.y - 6, def.draw, def.draw, flip);
				ctx.filter = "none";
				if (e.kind === "boss" || e.kind === "elite") {
					const bw = def.draw * .8;
					ctx.fillStyle = "rgba(0,0,0,0.45)";
					ctx.fillRect(e.x - bw / 2, e.y - def.draw * .62, bw, 4);
					ctx.fillStyle = e.kind === "boss" ? "#c45c4a" : "#d5d0c6";
					ctx.fillRect(e.x - bw / 2, e.y - def.draw * .62, bw * Math.max(0, e.hp / e.maxHp), 4);
				}
			}
		});
	}
	const p = sim.player;
	items.push({
		y: p.y + 12,
		draw: () => {
			ctx.save();
			ctx.globalAlpha = .22;
			ctx.fillStyle = "#000";
			ctx.beginPath();
			ctx.ellipse(p.x, p.y + 12, 12, 5, 0, 0, Math.PI * 2);
			ctx.fill();
			ctx.restore();
			if (p.invuln > 0 && Math.floor(p.invuln * 18) % 2 === 0) ctx.globalAlpha = .45;
			const frame = p.facing * 4 + p.frame;
			drawSheet(ctx, assets.player, frame, p.x, p.y - 8, 52, 52);
			ctx.globalAlpha = 1;
		}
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
		ctx.globalAlpha = Math.max(0, f.life / .55);
		ctx.fillStyle = "#ece8df";
		ctx.fillText(f.text, f.x, f.y);
	}
	ctx.globalAlpha = 1;
	ctx.restore();
}
function drawStick(ctx, ox, oy, x, y, dpr) {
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
var KEY = "moonhare-v1";
var empty = {
	version: 1,
	bestTime: 0,
	bestKills: 0,
	lastTime: 0,
	lastKills: 0,
	lastLevel: 1,
	muted: false
};
function loadSave() {
	try {
		const raw = localStorage.getItem(KEY);
		if (!raw) return { ...empty };
		const parsed = JSON.parse(raw);
		return {
			...empty,
			...parsed,
			version: 1
		};
	} catch {
		return { ...empty };
	}
}
function writeSave(data) {
	try {
		localStorage.setItem(KEY, JSON.stringify(data));
	} catch {}
}
function recordRun(time, kills, level, muted) {
	const prev = loadSave();
	const next = {
		version: 1,
		bestTime: Math.max(prev.bestTime, time),
		bestKills: Math.max(prev.bestKills, kills),
		lastTime: time,
		lastKills: kills,
		lastLevel: level,
		muted
	};
	writeSave(next);
	return next;
}
var HASH = 96;
var HASH_W = Math.ceil(WORLD / HASH);
function mulberry32(seed) {
	let a = seed >>> 0;
	return () => {
		a |= 0;
		a = a + 1831565813 | 0;
		let t = Math.imul(a ^ a >>> 15, 1 | a);
		t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
var Sim = class {
	rng = mulberry32(5369869);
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
	stacks = {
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
		area: 0
	};
	player = this.freshPlayer();
	enemies = [];
	bullets = [];
	orbs = [];
	particles = [];
	floaters = [];
	props = [];
	hash = Array.from({ length: HASH_W * HASH_W }, () => []);
	maxEnemies = 180;
	maxBullets = 200;
	maxOrbs = 220;
	maxParts = 260;
	events = [];
	reset(seed = Math.random() * 1e9 | 0) {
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
	freshPlayer() {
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
			regenAcc: 0
		};
	}
	placeProps() {
		this.props = [];
		const kinds = [
			"rock",
			"lantern",
			"stump",
			"bush"
		];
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
			const kind = kinds[i % kinds.length];
			const def = PROP_DEFS[kind];
			this.props.push({
				x,
				y,
				r: def.r,
				kind
			});
		}
	}
	applyUpgrade(id) {
		this.stacks[id] += 1;
		if (id === "maxhp") {
			this.player.maxHp += 22;
			this.player.hp = Math.min(this.player.maxHp, this.player.hp + 22);
		}
	}
	rollChoices() {
		const avail = UPGRADE_POOL.filter((id) => this.stacks[id] < UPGRADES[id].max);
		const pool = avail.length ? avail : UPGRADE_POOL;
		const out = [];
		const used = /* @__PURE__ */ new Set();
		for (let i = 0; i < 3; i++) {
			let pick = pool[Math.floor(this.rng() * pool.length)];
			let guard = 0;
			while (used.has(pick) && guard++ < 12) pick = pool[Math.floor(this.rng() * pool.length)];
			used.add(pick);
			out.push(UPGRADES[pick]);
		}
		return out;
	}
	stats() {
		const s = this.stacks;
		return {
			dmg: 8 + s.damage * 3.4,
			fire: Math.max(.12, .62 - s.firerate * .07),
			speed: 198 + s.speed * 22,
			magnet: 54 + s.magnet * 28,
			shots: 1 + s.multishot,
			pierce: s.pierce,
			orbit: s.orbit,
			nova: s.nova,
			regen: s.regen * 1.6,
			armor: Math.min(.48, s.armor * .1),
			xp: 1 + s.xp * .18,
			area: 1 + s.area * .16
		};
	}
	step(moveX, moveY, dt) {
		if (this.dead || this.won) return;
		this.events.length = 0;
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
		this.trauma = Math.max(0, this.trauma - dt * 1.8);
	}
	fixed(moveX, moveY, dt) {
		this.time += dt;
		if (this.time >= 600 && !this.won) {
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
		if (Math.abs(moveX) > .15 || Math.abs(moveY) > .15) {
			if (Math.abs(moveX) > Math.abs(moveY)) p.facing = moveX < 0 ? 1 : 2;
			else p.facing = moveY < 0 ? 3 : 0;
			p.anim += dt * 8;
		} else p.anim += dt * 2;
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
	spawn(dt) {
		const { interval, burst } = spawnBudget(this.time);
		this.spawnAcc += dt;
		while (this.spawnAcc >= interval) {
			this.spawnAcc -= interval;
			for (let i = 0; i < burst; i++) this.spawnOne(pickKinds(this.time, this.rng)[0]);
		}
		if (this.time >= 300 && !this.bossSpawned) {
			this.bossSpawned = true;
			this.spawnOne("boss");
		}
	}
	spawnOne(kind) {
		if (this.enemies.reduce((n, e) => n + (e.alive ? 1 : 0), 0) >= this.maxEnemies && kind !== "boss") return;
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
	}
	acquireEnemy() {
		const dead = this.enemies.find((e) => !e.alive);
		if (dead) return dead;
		const e = {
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
			dashT: 0
		};
		this.enemies.push(e);
		return e;
	}
	rebuildHash() {
		for (const cell of this.hash) cell.length = 0;
		for (let i = 0; i < this.enemies.length; i++) {
			const e = this.enemies[i];
			if (!e.alive) continue;
			const cx = Math.max(0, Math.min(HASH_W - 1, e.x / HASH | 0));
			const cy = Math.max(0, Math.min(HASH_W - 1, e.y / HASH | 0));
			this.hash[cy * HASH_W + cx].push(i);
		}
	}
	nearby(x, y, dest) {
		dest.length = 0;
		const cx = x / HASH | 0;
		const cy = y / HASH | 0;
		for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
			const gx = cx + ox;
			const gy = cy + oy;
			if (gx < 0 || gy < 0 || gx >= HASH_W || gy >= HASH_W) continue;
			const cell = this.hash[gy * HASH_W + gx];
			for (const i of cell) dest.push(i);
		}
	}
	tmpNear = [];
	updateEnemies(dt, _playerSpeed) {
		const p = this.player;
		for (let i = 0; i < this.enemies.length; i++) {
			const e = this.enemies[i];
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
					e.dashT = 1.6 + this.rng() * .6;
					spd *= 2.4;
				} else if (e.dashT > 1.15) spd *= 2.1;
			}
			this.nearby(e.x, e.y, this.tmpNear);
			let sx = 0;
			let sy = 0;
			for (const j of this.tmpNear) {
				if (j === i) continue;
				const o = this.enemies[j];
				if (!o.alive) continue;
				const ox = e.x - o.x;
				const oy = e.y - o.y;
				const d2 = ox * ox + oy * oy;
				const min = e.r + o.r;
				if (d2 > 0 && d2 < min * min) {
					const d = Math.sqrt(d2) || .001;
					sx += ox / d * (min - d);
					sy += oy / d * (min - d);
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
	nearestEnemy(x, y) {
		let best = -1;
		let bestD = 0xe8d4a51000;
		for (let i = 0; i < this.enemies.length; i++) {
			const e = this.enemies[i];
			if (!e.alive) continue;
			const d = (e.x - x) * (e.x - x) + (e.y - y) * (e.y - y);
			if (d < bestD) {
				bestD = d;
				best = i;
			}
		}
		return best;
	}
	firePrimary(st) {
		const p = this.player;
		if (p.fireCd > 0) return;
		const idx = this.nearestEnemy(p.x, p.y);
		if (idx < 0) return;
		const e = this.enemies[idx];
		const dx = e.x - p.x;
		const dy = e.y - p.y;
		if ((Math.hypot(dx, dy) || 1) > 420) return;
		p.fireCd = st.fire;
		const base = Math.atan2(dy, dx);
		const n = st.shots;
		for (let i = 0; i < n; i++) {
			const a = base + (n === 1 ? 0 : (i - (n - 1) / 2) * .16);
			this.spawnBullet(p.x, p.y, Math.cos(a) * 420, Math.sin(a) * 420, st.dmg, st.pierce, 7 * st.area, false);
		}
		this.events.push({ type: "shoot" });
	}
	updateOrbit(st) {
		if (st.orbit <= 0) return;
		const p = this.player;
		const n = 2 + st.orbit;
		const rad = 52 + st.area * 10;
		const ang0 = this.time * 2.4;
		const dmg = st.dmg * .45;
		for (let i = 0; i < n; i++) {
			const a = ang0 + i * Math.PI * 2 / n;
			const x = p.x + Math.cos(a) * rad;
			const y = p.y + Math.sin(a) * rad;
			this.nearby(x, y, this.tmpNear);
			for (const j of this.tmpNear) {
				const e = this.enemies[j];
				if (!e.alive) continue;
				if (Math.hypot(e.x - x, e.y - y) < e.r + 10 * st.area) this.hurtEnemy(e, dmg * FIXED_DT * 8, x, y);
			}
		}
	}
	updateNova(st) {
		if (st.nova <= 0) return;
		const p = this.player;
		if (p.novaCd > 0) return;
		p.novaCd = Math.max(2.1, 5.2 - st.nova * .55);
		const rad = 88 + st.nova * 18 + st.area * 16;
		const dmg = st.dmg * (1.4 + st.nova * .35);
		for (const e of this.enemies) {
			if (!e.alive) continue;
			if (Math.hypot(e.x - p.x, e.y - p.y) < rad + e.r) this.hurtEnemy(e, dmg, p.x, p.y);
		}
		this.burst(p.x, p.y, 22, .55);
		this.trauma = Math.min(1, this.trauma + .35);
		this.hitstop = Math.max(this.hitstop, .05);
	}
	spawnBullet(x, y, vx, vy, dmg, pierce, r, fromEnemy) {
		if (this.bullets.reduce((n, b) => n + (b.alive ? 1 : 0), 0) >= this.maxBullets) {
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
				frame: 0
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
	updateBullets(dt) {
		const p = this.player;
		const st = this.stats();
		for (const b of this.bullets) {
			if (!b.alive) continue;
			b.x += b.vx * dt;
			b.y += b.vy * dt;
			b.life -= dt;
			b.frame += dt * 10;
			if (b.life <= 0 || b.x < 0 || b.y < 0 || b.x > 3200 || b.y > 3200) {
				b.alive = false;
				continue;
			}
			if (b.fromEnemy) {
				if (p.invuln <= 0 && Math.hypot(b.x - p.x, b.y - p.y) < b.r + p.r) {
					b.alive = false;
					this.hurtPlayer(b.dmg);
				}
				continue;
			}
			this.nearby(b.x, b.y, this.tmpNear);
			for (const j of this.tmpNear) {
				const e = this.enemies[j];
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
		for (const e of this.enemies) {
			if (!e.alive || e.kind !== "boss") continue;
			e.dashT -= dt;
			if (e.dashT <= 0) {
				e.dashT = 1.55;
				const a = Math.atan2(p.y - e.y, p.x - e.x);
				for (let i = -1; i <= 1; i++) {
					const ang = a + i * .22;
					this.spawnBullet(e.x, e.y, Math.cos(ang) * 210, Math.sin(ang) * 210, 16, 0, 8 * st.area, true);
				}
			}
		}
	}
	hurtEnemy(e, dmg, hx, hy) {
		if (!e.alive) return;
		e.hp -= dmg;
		e.flash = .08;
		const k = Math.hypot(e.x - hx, e.y - hy) || 1;
		e.x += (e.x - hx) / k * 6;
		e.y += (e.y - hy) / k * 6;
		this.float(`${Math.round(dmg)}`, e.x, e.y - 18, false);
		this.events.push({ type: "hit" });
		if (e.hp <= 0) {
			e.alive = false;
			this.kills += 1;
			this.dropXp(e);
			this.burst(e.x, e.y, e.kind === "boss" ? 36 : 10, e.kind === "boss" ? .9 : .35);
			this.trauma = Math.min(1, this.trauma + (e.kind === "boss" ? .7 : .12));
			if (e.kind === "boss" || e.kind === "elite") this.hitstop = Math.max(this.hitstop, .07);
		}
	}
	dropXp(e) {
		const def = ENEMIES[e.kind];
		const n = e.kind === "boss" ? 10 : e.kind === "elite" ? 4 : 1;
		const value = Math.max(1, Math.round(def.xp * this.stats().xp / n));
		for (let i = 0; i < n; i++) {
			if (this.orbs.reduce((c, o) => c + (o.alive ? 1 : 0), 0) >= this.maxOrbs) break;
			let o = this.orbs.find((it) => !it.alive);
			if (!o) {
				o = {
					alive: false,
					x: 0,
					y: 0,
					vx: 0,
					vy: 0,
					r: 8,
					value: 1,
					magnet: false
				};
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
	updateOrbs(dt, magnet) {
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
				o.x += dx / (d || 1) * s * dt;
				o.y += dy / (d || 1) * s * dt;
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
	playerTouch(st) {
		const p = this.player;
		if (p.invuln > 0) return;
		for (const e of this.enemies) {
			if (!e.alive) continue;
			const def = ENEMIES[e.kind];
			if (Math.hypot(e.x - p.x, e.y - p.y) < e.r + p.r - 2) {
				this.hurtPlayer(def.touch * (1 - st.armor));
				return;
			}
		}
	}
	hurtPlayer(raw) {
		const p = this.player;
		if (p.invuln > 0 || this.dead) return;
		p.hp -= Math.max(2, raw);
		p.invuln = .55;
		this.trauma = Math.min(1, this.trauma + .45);
		this.hitstop = Math.max(this.hitstop, .06);
		this.events.push({ type: "hurt" });
		if (p.hp <= 0) {
			p.hp = 0;
			this.dead = true;
			this.events.push({ type: "death" });
		}
	}
	updateFx(dt) {
		for (const q of this.particles) {
			if (!q.alive) continue;
			q.x += q.vx * dt;
			q.y += q.vy * dt;
			q.vx *= .92;
			q.vy *= .92;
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
	spark(x, y, n) {
		this.burst(x, y, n, .22);
	}
	burst(x, y, n, force) {
		for (let i = 0; i < n; i++) {
			if (this.particles.reduce((c, p) => c + (p.alive ? 1 : 0), 0) >= this.maxParts) break;
			let q = this.particles.find((it) => !it.alive);
			if (!q) {
				q = {
					alive: false,
					x: 0,
					y: 0,
					vx: 0,
					vy: 0,
					life: 1,
					max: 1,
					size: 2,
					hue: 40
				};
				this.particles.push(q);
			}
			const a = this.rng() * Math.PI * 2;
			const s = 40 + this.rng() * 180 * force;
			q.alive = true;
			q.x = x;
			q.y = y;
			q.vx = Math.cos(a) * s;
			q.vy = Math.sin(a) * s;
			q.life = .25 + this.rng() * .35;
			q.max = q.life;
			q.size = 2 + this.rng() * 3;
			q.hue = 38 + this.rng() * 20;
		}
	}
	float(text, x, y, crit) {
		let f = this.floaters.find((it) => !it.alive);
		if (!f) {
			if (this.floaters.length > 48) return;
			f = {
				alive: false,
				x: 0,
				y: 0,
				vy: 0,
				life: 1,
				text: "",
				crit: false
			};
			this.floaters.push(f);
		}
		f.alive = true;
		f.x = x + (this.rng() - .5) * 10;
		f.y = y;
		f.vy = -34;
		f.life = .55;
		f.text = text;
		f.crit = crit;
	}
	clampActor(a) {
		a.x = Math.max(a.r + 8, Math.min(WORLD - a.r - 8, a.x));
		a.y = Math.max(a.r + 8, Math.min(WORLD - a.r - 8, a.y));
	}
	resolveProps(a) {
		for (const pr of this.props) {
			const dx = a.x - pr.x;
			const dy = a.y - pr.y;
			const min = a.r + pr.r;
			const d2 = dx * dx + dy * dy;
			if (d2 > 0 && d2 < min * min) {
				const d = Math.sqrt(d2) || .001;
				const push = min - d;
				a.x += dx / d * push;
				a.y += dy / d * push;
			}
		}
	}
};
var Engine = class {
	canvas;
	ctx;
	assets = null;
	sim = new Sim();
	input;
	audio = new GameAudio();
	save = loadSave();
	screen = "boot";
	choices = [];
	cam = {
		x: WORLD / 2,
		y: WORLD / 2,
		shakeX: 0,
		shakeY: 0
	};
	raf = 0;
	last = 0;
	running = false;
	onHud;
	hudAcc = 0;
	reduced = false;
	constructor(canvas, onHud) {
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
	pick(id) {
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
	finish(won) {
		this.audio.stopDrone();
		if (won) this.audio.win();
		else this.audio.death();
		this.save = recordRun(this.sim.time, this.sim.kills, this.sim.level, this.save.muted);
		this.screen = won ? "won" : "over";
		this.pushHud();
	}
	loop(now) {
		if (!this.running) return;
		const raw = Math.min(.05, (now - this.last) / 1e3);
		this.last = now;
		this.tick(raw);
		this.raf = requestAnimationFrame(this.loop);
	}
	tick(dt) {
		this.input.poll();
		if (this.input.wantsPause() && (this.screen === "playing" || this.screen === "paused")) {
			this.input.consumePause();
			this.togglePause();
		}
		if (this.screen === "playing") {
			this.sim.step(this.input.moveX, this.input.moveY, dt);
			for (const ev of this.sim.events) if (ev.type === "shoot") this.audio.shoot();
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
		const p = this.sim.player;
		const k = 1 - Math.exp(-10 * dt);
		this.cam.x += (p.x - this.cam.x) * k;
		this.cam.y += (p.y - this.cam.y) * k;
		if (!this.reduced && this.screen === "playing") {
			const shake = this.sim.trauma * this.sim.trauma;
			this.cam.shakeX = (Math.random() * 2 - 1) * 14 * shake;
			this.cam.shakeY = (Math.random() * 2 - 1) * 14 * shake;
		} else {
			this.cam.shakeX = 0;
			this.cam.shakeY = 0;
		}
		const { w, h, dpr } = viewSize(this.canvas);
		this.ctx.imageSmoothingEnabled = false;
		if (this.assets) drawWorld(this.ctx, this.assets, this.sim, this.cam, w, h);
		else {
			this.ctx.fillStyle = "#0b0c0e";
			this.ctx.fillRect(0, 0, w, h);
		}
		if (this.input.stick.active && this.screen === "playing") drawStick(this.ctx, this.input.stick.ox, this.input.stick.oy, this.input.stick.x, this.input.stick.y, dpr);
		this.hudAcc += dt;
		if (this.hudAcc > .12) {
			this.hudAcc = 0;
			this.pushHud();
		}
	}
	hud() {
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
			bestTime: this.save.bestTime,
			bestKills: this.save.bestKills,
			lastTime: this.save.lastTime,
			lastKills: this.save.lastKills,
			lastLevel: this.save.lastLevel
		};
	}
	pushHud() {
		this.onHud(this.hud());
	}
	wireControlsTest() {
		window.__controlsTest = {
			getYaw: () => {
				const p = this.sim.player;
				return Math.atan2(p.vy, p.vx);
			},
			getSpeed: () => Math.hypot(this.sim.player.vx, this.sim.player.vy),
			getPos: () => ({
				x: this.sim.player.x,
				y: this.sim.player.y
			}),
			setKeys: (codes) => this.input.setForced(codes),
			setSteer: (v) => {
				if (v > 0) this.input.setForced(["KeyA"]);
				else if (v < 0) this.input.setForced(["KeyD"]);
				else this.input.setForced([]);
			}
		};
	}
};
var idleHud = {
	screen: "boot",
	hp: 100,
	maxHp: 100,
	xp: 0,
	xpNext: 8,
	level: 1,
	time: 0,
	kills: 0,
	choices: [],
	muted: false,
	bestTime: 0,
	bestKills: 0,
	lastTime: 0,
	lastKills: 0,
	lastLevel: 1
};
function fmt(t) {
	const s = Math.max(0, Math.floor(t));
	return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
function GameApp() {
	const canvasRef = (0, import_react.useRef)(null);
	const engineRef = (0, import_react.useRef)(null);
	const [hud, setHud] = (0, import_react.useState)(idleHud);
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const engine = new Engine(canvas, setHud);
		engineRef.current = engine;
		engine.boot();
		return () => {
			engine.destroy();
			engineRef.current = null;
		};
	}, []);
	const playing = hud.screen === "playing";
	const menu = hud.screen === "title" || hud.screen === "boot";
	const ended = hud.screen === "over" || hud.screen === "won";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative h-dvh w-full overflow-hidden bg-bg text-fg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
				ref: canvasRef,
				className: "absolute inset-0 h-full w-full touch-none",
				style: { touchAction: "none" }
			}),
			playing || hud.screen === "paused" || hud.screen === "levelup" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HudBar, {
				hud,
				onPause: () => engineRef.current?.togglePause(),
				onMute: () => engineRef.current?.toggleMute()
			}) : null,
			menu ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TitleScreen, {
				hud,
				onStart: () => engineRef.current?.startRun(),
				onMute: () => engineRef.current?.toggleMute()
			}) : null,
			hud.screen === "levelup" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LevelUp, {
				choices: hud.choices,
				level: hud.level,
				onPick: (id) => engineRef.current?.pick(id)
			}) : null,
			hud.screen === "paused" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PauseMenu, {
				onResume: () => engineRef.current?.togglePause(),
				onTitle: () => engineRef.current?.goTitle(),
				muted: hud.muted,
				onMute: () => engineRef.current?.toggleMute()
			}) : null,
			ended ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EndScreen, {
				won: hud.screen === "won",
				hud,
				onAgain: () => engineRef.current?.startRun()
			}) : null
		]
	});
}
function HudBar({ hud, onPause, onMute }) {
	const hp = hud.maxHp <= 0 ? 0 : hud.hp / hud.maxHp;
	const xp = hud.xpNext <= 0 ? 0 : hud.xp / hud.xpNext;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "pointer-events-none absolute inset-x-0 top-0 z-10 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex max-w-3xl items-start gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1 space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3 text-xs font-medium tracking-wide text-muted",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tabular-nums text-fg",
								children: fmt(hud.time)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "tabular-nums",
								children: ["Lv ", hud.level]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "tabular-nums",
								children: [hud.kills, " 처치"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
						value: hp,
						tone: "hp"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
						value: xp,
						tone: "xp"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pointer-events-auto flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconBtn, {
					onClick: onMute,
					label: hud.muted ? "소리 켜기" : "소리 끄기",
					children: hud.muted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "size-4" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconBtn, {
					onClick: onPause,
					label: "일시정지",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "size-4" })
				})]
			})]
		})
	});
}
function Bar({ value, tone }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "h-1.5 overflow-hidden rounded-full bg-surface-2",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: cn("h-full rounded-full transition-[width] duration-150", tone === "hp" ? "bg-danger" : "bg-accent"),
			style: { width: `${Math.max(0, Math.min(1, value)) * 100}%` }
		})
	});
}
function TitleScreen({ hud, onStart, onMute }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "absolute inset-0 z-20 overflow-y-auto bg-bg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pointer-events-none absolute inset-0 bg-cover bg-center opacity-50",
				style: { backgroundImage: "url(/map/keyart.jpg)" }
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-0 bg-linear-to-b from-bg/40 via-bg/70 to-bg" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative mx-auto flex min-h-dvh max-w-lg flex-col justify-between px-5 py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs tracking-[0.22em] text-muted uppercase",
							children: "survive the night"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onMute,
								className: "grid size-11 place-items-center rounded-xl border border-border text-muted",
								"aria-label": hud.muted ? "소리 켜기" : "소리 끄기",
								children: hud.muted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "size-4" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthChip, {})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-5 pt-10",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted",
								children: "달빛토끼"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "font-display text-6xl leading-none tracking-tight text-fg sm:text-7xl",
								children: "Moonhare"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "max-w-sm text-sm leading-relaxed text-muted",
								children: "등불을 든 토끼가 밤을 견딥니다. 도깨비와 원귀를 피하고, 달조각을 모아 강해지세요. 새벽까지 살아남으면 이깁니다."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onStart,
								disabled: hud.screen === "boot",
								className: "h-12 w-full rounded-2xl bg-accent text-sm font-medium text-accent-fg disabled:opacity-50",
								children: hud.screen === "boot" ? "불러오는 중" : "밤 시작"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-3 gap-2 text-center text-xs text-muted",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
										label: "최고 생존",
										value: fmt(hud.bestTime)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
										label: "최고 처치",
										value: String(hud.bestKills)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
										label: "최근 레벨",
										value: String(hud.lastLevel)
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-center text-xs leading-relaxed text-subtle",
								children: "이동 WASD 또는 왼쪽 스틱 · 공격은 자동 · 10분 생존"
							})
						]
					})
				]
			})
		]
	});
}
function AuthChip() {
	const { user, isPending } = useCurrentUserState();
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "size-11 animate-pulse rounded-xl bg-surface-2" });
	if (user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "max-w-[10rem] truncate text-right text-xs text-muted",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedIn, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserButton, {}) })
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedOut, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/login",
		className: "grid h-11 place-items-center rounded-xl border border-border px-3 text-xs text-muted",
		children: "기록하기"
	}) });
}
function Stat({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-border bg-surface/80 px-2 py-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "tabular-nums text-sm text-fg",
			children: value
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-1 text-[10px] tracking-wide text-subtle",
			children: label
		})]
	});
}
function LevelUp({ choices, level, onPick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "absolute inset-0 z-30 grid place-items-center bg-bg/70 px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md space-y-4 rounded-3xl border border-border bg-surface p-5 shadow-lg",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs tracking-wide text-muted",
				children: ["레벨 ", level]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-3xl text-fg",
				children: "빛이 짙어진다"
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-2",
				children: choices.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => onPick(c.id),
					className: "rounded-2xl border border-border bg-surface-2 px-4 py-3 text-left transition-colors duration-150 hover:border-fg/30",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-sm font-medium text-fg",
						children: c.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-1 text-xs text-muted",
						children: c.body
					})]
				}, c.id))
			})]
		})
	});
}
function PauseMenu({ onResume, onTitle, muted, onMute }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "absolute inset-0 z-30 grid place-items-center bg-bg/70 px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm space-y-4 rounded-3xl border border-border bg-surface p-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-3xl",
				children: "잠시 멈춤"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onResume,
						className: "flex h-12 items-center justify-center gap-2 rounded-2xl bg-accent text-sm font-medium text-accent-fg",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-4" }), "이어하기"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onMute,
						className: "h-12 rounded-2xl border border-border text-sm",
						children: muted ? "소리 켜기" : "소리 끄기"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onTitle,
						className: "h-12 rounded-2xl border border-border text-sm text-muted",
						children: "첫 화면"
					})
				]
			})]
		})
	});
}
function EndScreen({ won, hud, onAgain }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "absolute inset-0 z-30 grid place-items-end bg-bg/60 px-4 pb-[max(2rem,env(safe-area-inset-bottom))] sm:place-items-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-6 w-full max-w-md space-y-5 rounded-3xl border border-border bg-surface p-6 sm:mb-0",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs tracking-wide text-muted",
					children: won ? "새벽" : "쓰러짐"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-4xl leading-none",
					children: won ? "밤이 끝났다" : "등불이 꺼졌다"
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-3 gap-2 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "생존",
							value: fmt(hud.time)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "처치",
							value: String(hud.kills)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "레벨",
							value: String(hud.level)
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onAgain,
					className: "h-12 w-full rounded-2xl bg-accent text-sm font-medium text-accent-fg",
					children: "다시 걷기"
				})
			]
		})
	});
}
function IconBtn({ children, onClick, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick,
		"aria-label": label,
		className: "grid size-11 place-items-center rounded-xl border border-border bg-surface/80 text-fg",
		children
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GameApp, {});
}
//#endregion
export { Home as component };
