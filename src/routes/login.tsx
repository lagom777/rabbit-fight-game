import { createFileRoute, Link } from "@tanstack/react-router";
import { GROK_PROVIDERS, authEnabled, signIn } from "@/lib/auth/client";

export const Route = createFileRoute("/login")({ component: Login });

function Login() {
  return (
    <main className="grid min-h-dvh place-items-center bg-bg px-6 text-fg">
      <div className="w-full max-w-sm space-y-6">
        <div className="space-y-2">
          <p className="text-xs tracking-[0.2em] text-muted uppercase">Moonhare</p>
          <h1 className="font-display text-4xl">기록하기</h1>
          <p className="text-sm leading-relaxed text-muted">
            계정은 선택입니다. 로그인하지 않아도 바로 플레이할 수 있습니다.
          </p>
        </div>
        {authEnabled ? (
          <div className="space-y-2">
            {GROK_PROVIDERS.map((p) => (
              <button
                key={p.providerId}
                type="button"
                onClick={() => signIn(p.providerId, { callbackURL: "/" })}
                className="h-12 w-full rounded-2xl border border-border bg-surface text-sm font-medium"
              >
                {p.label}로 계속
              </button>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">로그인이 꺼져 있습니다.</p>
        )}
        <Link to="/" className="block text-center text-sm text-muted">
          게임으로 돌아가기
        </Link>
      </div>
    </main>
  );
}
