import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Pause, Play, Vibrate, VibrateOff, Volume2, VolumeX } from "lucide-react";
import { SignedIn, SignedOut, UserButton } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { cn } from "@/lib/utils";
import { Engine } from "./engine";
import type { HudSnapshot } from "./types";

const idleHud: HudSnapshot = {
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
  shake: true,
  bestTime: 0,
  bestKills: 0,
  lastTime: 0,
  lastKills: 0,
  lastLevel: 1,
};

function fmt(t: number) {
  const s = Math.max(0, Math.floor(t));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}

export function GameApp() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(idleHud);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new Engine(canvas, setHud);
    engineRef.current = engine;
    void engine.boot();
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const playing = hud.screen === "playing";
  const menu = hud.screen === "title" || hud.screen === "boot";
  const ended = hud.screen === "over" || hud.screen === "won";

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-bg text-fg">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full touch-none"
        style={{ touchAction: "none" }}
      />

      {playing || hud.screen === "paused" || hud.screen === "levelup" ? (
        <HudBar hud={hud} onPause={() => engineRef.current?.togglePause()} onMute={() => engineRef.current?.toggleMute()} />
      ) : null}

      {menu ? (
        <TitleScreen
          hud={hud}
          onStart={() => engineRef.current?.startRun()}
          onMute={() => engineRef.current?.toggleMute()}
          onShake={() => engineRef.current?.toggleShake()}
        />
      ) : null}

      {hud.screen === "levelup" ? (
        <LevelUp
          choices={hud.choices}
          level={hud.level}
          onPick={(id) => engineRef.current?.pick(id)}
        />
      ) : null}

      {hud.screen === "paused" ? (
        <PauseMenu
          onResume={() => engineRef.current?.togglePause()}
          onTitle={() => engineRef.current?.goTitle()}
          muted={hud.muted}
          shake={hud.shake}
          onMute={() => engineRef.current?.toggleMute()}
          onShake={() => engineRef.current?.toggleShake()}
        />
      ) : null}

      {ended ? (
        <EndScreen
          won={hud.screen === "won"}
          hud={hud}
          onAgain={() => engineRef.current?.startRun()}
        />
      ) : null}
    </div>
  );
}

function HudBar({
  hud,
  onPause,
  onMute,
}: {
  hud: HudSnapshot;
  onPause: () => void;
  onMute: () => void;
}) {
  const hp = hud.maxHp <= 0 ? 0 : hud.hp / hud.maxHp;
  const xp = hud.xpNext <= 0 ? 0 : hud.xp / hud.xpNext;
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:p-4">
      <div className="mx-auto flex max-w-3xl items-start gap-3">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-center justify-between gap-3 text-xs font-medium tracking-wide text-muted">
            <span className="tabular-nums text-fg">{fmt(hud.time)}</span>
            <span className="tabular-nums">Lv {hud.level}</span>
            <span className="tabular-nums">{hud.kills} 처치</span>
          </div>
          <Bar value={hp} tone="hp" />
          <Bar value={xp} tone="xp" />
        </div>
        <div className="pointer-events-auto flex gap-2">
          <IconBtn onClick={onMute} label={hud.muted ? "소리 켜기" : "소리 끄기"}>
            {hud.muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
          </IconBtn>
          <IconBtn onClick={onPause} label="일시정지">
            <Pause className="size-4" />
          </IconBtn>
        </div>
      </div>
    </div>
  );
}

function Bar({ value, tone }: { value: number; tone: "hp" | "xp" }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
      <div
        className={cn("h-full rounded-full transition-[width] duration-150", tone === "hp" ? "bg-danger" : "bg-accent")}
        style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }}
      />
    </div>
  );
}

function TitleScreen({
  hud,
  onStart,
  onMute,
  onShake,
}: {
  hud: HudSnapshot;
  onStart: () => void;
  onMute: () => void;
  onShake: () => void;
}) {
  return (
    <div className="absolute inset-0 z-20 overflow-y-auto bg-bg">
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-50"
        style={{ backgroundImage: "url(/map/keyart.jpg)" }}
      />
      <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-bg/40 via-bg/70 to-bg" />
      <div className="relative mx-auto flex min-h-dvh max-w-lg flex-col justify-between px-5 py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <header className="flex items-center justify-between">
          <p className="text-xs tracking-[0.22em] text-muted uppercase">survive the night</p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onShake}
              className="grid size-11 place-items-center rounded-xl border border-border text-muted"
              aria-label={hud.shake ? "화면 흔들림 끄기" : "화면 흔들림 켜기"}
            >
              {hud.shake ? <Vibrate className="size-4" /> : <VibrateOff className="size-4" />}
            </button>
            <button
              type="button"
              onClick={onMute}
              className="grid size-11 place-items-center rounded-xl border border-border text-muted"
              aria-label={hud.muted ? "소리 켜기" : "소리 끄기"}
            >
              {hud.muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
            </button>
            <AuthChip />
          </div>
        </header>

        <div className="space-y-5 pt-10">
          <p className="text-sm text-muted">달빛토끼</p>
          <h1 className="font-display text-6xl leading-none tracking-tight text-fg sm:text-7xl">
            Moonhare
          </h1>
          <p className="max-w-sm text-sm leading-relaxed text-muted">
            등불을 든 토끼가 밤을 견딥니다. 도깨비와 원귀를 피하고, 달조각을 모아 강해지세요. 새벽까지 살아남으면 이깁니다.
          </p>
        </div>

        <div className="space-y-4">
          <button
            type="button"
            onClick={onStart}
            disabled={hud.screen === "boot"}
            className="h-12 w-full rounded-2xl bg-accent text-sm font-medium text-accent-fg disabled:opacity-50"
          >
            {hud.screen === "boot" ? "불러오는 중" : "밤 시작"}
          </button>
          <div className="grid grid-cols-3 gap-2 text-center text-xs text-muted">
            <Stat label="최고 생존" value={fmt(hud.bestTime)} />
            <Stat label="최고 처치" value={String(hud.bestKills)} />
            <Stat label="최근 레벨" value={String(hud.lastLevel)} />
          </div>
          <p className="text-center text-xs leading-relaxed text-subtle">
            이동 WASD 또는 왼쪽 스틱 · 공격은 자동 · 10분 생존
          </p>
        </div>
      </div>
    </div>
  );
}

function AuthChip() {
  const { user, isPending } = useCurrentUserState();
  if (isPending) return <div className="size-11 animate-pulse rounded-xl bg-surface-2" />;
  if (user) {
    return (
      <div className="max-w-[10rem] truncate text-right text-xs text-muted">
        <SignedIn>
          <UserButton />
        </SignedIn>
      </div>
    );
  }
  return (
    <SignedOut>
      <Link
        to="/login"
        className="grid h-11 place-items-center rounded-xl border border-border px-3 text-xs text-muted"
      >
        기록하기
      </Link>
    </SignedOut>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface/80 px-2 py-3">
      <div className="tabular-nums text-sm text-fg">{value}</div>
      <div className="mt-1 text-xs tracking-wide text-subtle">{label}</div>
    </div>
  );
}

function LevelUp({
  choices,
  level,
  onPick,
}: {
  choices: HudSnapshot["choices"];
  level: number;
  onPick: (id: HudSnapshot["choices"][number]["id"]) => void;
}) {
  return (
    <div className="absolute inset-0 z-30 grid place-items-center bg-bg/70 px-4">
      <div className="w-full max-w-md space-y-4 rounded-3xl border border-border bg-surface p-5 shadow-lg">
        <div>
          <p className="text-xs tracking-wide text-muted">레벨 {level}</p>
          <h2 className="font-display text-3xl text-fg">빛이 짙어진다</h2>
        </div>
        <div className="grid gap-2">
          {choices.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onPick(c.id)}
              className="rounded-2xl border border-border bg-surface-2 px-4 py-3 text-left transition-colors duration-150 hover:border-fg/30"
            >
              <div className="text-sm font-medium text-fg">{c.title}</div>
              <div className="mt-1 text-xs text-muted">{c.body}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function PauseMenu({
  onResume,
  onTitle,
  muted,
  shake,
  onMute,
  onShake,
}: {
  onResume: () => void;
  onTitle: () => void;
  muted: boolean;
  shake: boolean;
  onMute: () => void;
  onShake: () => void;
}) {
  return (
    <div className="absolute inset-0 z-30 grid place-items-center bg-bg/70 px-4">
      <div className="w-full max-w-sm space-y-4 rounded-3xl border border-border bg-surface p-6">
        <h2 className="font-display text-3xl">잠시 멈춤</h2>
        <div className="grid gap-2">
          <button type="button" onClick={onResume} className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-accent text-sm font-medium text-accent-fg">
            <Play className="size-4" />
            이어하기
          </button>
          <button type="button" onClick={onMute} className="h-12 rounded-2xl border border-border text-sm">
            {muted ? "소리 켜기" : "소리 끄기"}
          </button>
          <button type="button" onClick={onShake} className="h-12 rounded-2xl border border-border text-sm">
            {shake ? "화면 흔들림 끄기" : "화면 흔들림 켜기"}
          </button>
          <button type="button" onClick={onTitle} className="h-12 rounded-2xl border border-border text-sm text-muted">
            첫 화면
          </button>
        </div>
      </div>
    </div>
  );
}

function EndScreen({ won, hud, onAgain }: { won: boolean; hud: HudSnapshot; onAgain: () => void }) {
  return (
    <div className="absolute inset-0 z-30 grid place-items-end bg-bg/60 px-4 pb-[max(2rem,env(safe-area-inset-bottom))] sm:place-items-center">
      <div className="mb-6 w-full max-w-md space-y-5 rounded-3xl border border-border bg-surface p-6 sm:mb-0">
        <div>
          <p className="text-xs tracking-wide text-muted">{won ? "새벽" : "쓰러짐"}</p>
          <h2 className="font-display text-4xl leading-none">{won ? "밤이 끝났다" : "등불이 꺼졌다"}</h2>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <Stat label="생존" value={fmt(hud.time)} />
          <Stat label="처치" value={String(hud.kills)} />
          <Stat label="레벨" value={String(hud.level)} />
        </div>
        <button type="button" onClick={onAgain} className="h-12 w-full rounded-2xl bg-accent text-sm font-medium text-accent-fg">
          다시 걷기
        </button>
      </div>
    </div>
  );
}

function IconBtn({
  children,
  onClick,
  label,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid size-11 place-items-center rounded-xl border border-border bg-surface/80 text-fg"
    >
      {children}
    </button>
  );
}
