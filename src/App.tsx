import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { ChunkLoadBoundary } from "./components/ChunkLoadBoundary";
import { ConnectionBanner } from "./components/ConnectionBanner";
import { InstallHint } from "./components/InstallHint";
import { OfflineBanner } from "./components/OfflineBanner";
import { useGameSocket } from "./hooks/useGameSocket";

function loadMatchPanel() {
  return import("./components/MatchPanel").then((mod) => ({
    default: mod.MatchPanel,
  }));
}

const MatchPanel = lazy(loadMatchPanel);

type Mode = "home" | "room";

function prefetchMatchPanel() {
  void loadMatchPanel().catch(() => {});
}

export default function App() {
  const [mode, setMode] = useState<Mode>("home");
  const [displayName, setDisplayName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyHint, setCopyHint] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const copiedTimerRef = useRef<number | null>(null);
  const {
    status,
    room,
    match,
    connect,
    disconnect,
    setReady,
    selectStat,
    requestRematch,
  } = useGameSocket();

  const me = useMemo(
    () => room.players.find((p) => p.playerId === room.youAre) ?? null,
    [room.players, room.youAre],
  );

  const inMatch = room.phase === "playing" || room.phase === "finished";

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get("room");
    if (roomParam) {
      setJoinCode(roomParam.toUpperCase());
    }
  }, []);

  useEffect(() => () => clearCopiedTimer(), []);

  useEffect(() => {
    if (mode === "room") prefetchMatchPanel();
  }, [mode]);

  async function createRoom() {
    prefetchMatchPanel();
    setBusy(true);
    setFormError(null);
    try {
      const res = await fetch("/api/room", { method: "POST" });
      if (!res.ok) throw new Error("Falha ao criar sala");
      const data = (await res.json()) as { code: string };
      const code = data.code.toUpperCase();
      const url = new URL(window.location.href);
      url.searchParams.set("room", code);
      window.history.replaceState({}, "", url);
      setMode("room");
      connect(code, displayName || "Jogador");
    } catch (err) {
      console.error(err);
      setFormError("Não foi possível criar a sala. Tente de novo.");
    } finally {
      setBusy(false);
    }
  }

  function enterRoom() {
    const code = joinCode.trim().toUpperCase();
    if (!code) return;
    prefetchMatchPanel();
    setFormError(null);
    const url = new URL(window.location.href);
    url.searchParams.set("room", code);
    window.history.replaceState({}, "", url);
    setMode("room");
    connect(code, displayName || "Jogador");
  }

  function clearCopiedTimer() {
    if (copiedTimerRef.current !== null) {
      window.clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = null;
    }
  }

  function leaveRoom() {
    clearCopiedTimer();
    disconnect();
    setMode("home");
    setCopied(false);
    setCopyHint(null);
    const url = new URL(window.location.href);
    url.searchParams.delete("room");
    window.history.replaceState({}, "", url);
  }

  async function copyInvite() {
    const url = new URL(window.location.href);
    url.searchParams.set("room", room.code);
    setCopyHint(null);
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
      clearCopiedTimer();
      copiedTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copiedTimerRef.current = null;
      }, 2000);
    } catch {
      setCopyHint(url.toString());
    }
  }

  return (
    <div className="min-h-dvh bg-slate-950 text-slate-100">
      <div className="mx-auto flex min-h-dvh max-w-md flex-col pb-[max(1.5rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-[max(1rem,env(safe-area-inset-top))]">
        <header className="mb-4">
          <h1 className="text-2xl font-bold text-balance">
            Super Trunfo de Stats
          </h1>
        </header>

        <OfflineBanner />
        <InstallHint />
        {mode === "room" ? <ConnectionBanner status={status} /> : null}

        {mode === "home" ? (
          <main className="flex flex-1 flex-col gap-4">
            <label className="block">
              <span className="mb-1 block text-sm text-slate-300">Apelido</span>
              <input
                className="min-h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-base outline-none ring-amber-400 focus:ring-2"
                maxLength={16}
                placeholder="Ex.: Ash"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                autoComplete="nickname"
              />
            </label>

            <button
              type="button"
              disabled={busy}
              onClick={() => void createRoom()}
              onPointerEnter={prefetchMatchPanel}
              onFocus={prefetchMatchPanel}
              className="min-h-12 rounded-xl bg-amber-400 px-4 text-base font-semibold text-slate-950 disabled:opacity-60"
            >
              {busy ? "Criando sala…" : "Criar sala"}
            </button>

            <div className="relative my-2 text-center text-xs text-slate-500">
              <span className="bg-slate-950 px-2">ou entrar</span>
              <div className="absolute inset-x-0 top-1/2 -z-10 h-px bg-slate-800" />
            </div>

            <label className="block">
              <span className="mb-1 block text-sm text-slate-300">Código</span>
              <input
                className="min-h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 font-mono text-base tracking-widest uppercase outline-none ring-amber-400 focus:ring-2"
                maxLength={8}
                placeholder="ABCD2345"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                autoCapitalize="characters"
                autoCorrect="off"
              />
            </label>

            <button
              type="button"
              onClick={enterRoom}
              onPointerEnter={prefetchMatchPanel}
              onFocus={prefetchMatchPanel}
              className="min-h-12 rounded-xl border border-slate-600 px-4 text-base font-semibold"
            >
              Entrar na sala
            </button>

            {formError ? (
              <p className="text-sm text-red-300" role="alert">
                {formError}
              </p>
            ) : null}
          </main>
        ) : (
          <main className="flex flex-1 flex-col gap-4">
            <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-slate-400">Sala</p>
                  <p className="min-h-[2rem] min-w-[8ch] font-mono text-2xl tracking-[0.2em] tabular-nums">
                    {room.code}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => void copyInvite()}
                  className="min-h-11 flex-1 rounded-xl bg-slate-800 text-sm font-medium"
                >
                  {copied ? "Copiado!" : "Copiar link"}
                </button>
                <button
                  type="button"
                  onClick={leaveRoom}
                  className="min-h-11 rounded-xl px-4 text-sm text-slate-300"
                >
                  Sair
                </button>
              </div>
              <span className="sr-only" role="status">
                {copied ? "Link copiado" : ""}
              </span>
              {copyHint ? (
                <p className="mt-2 break-all text-xs text-slate-400" role="status">
                  Copie: {copyHint}
                </p>
              ) : null}
            </section>

            {inMatch ? (
              <ChunkLoadBoundary>
                <Suspense
                  fallback={
                    <section
                      className="flex flex-1 animate-pulse flex-col gap-4"
                      role="status"
                      aria-live="polite"
                    >
                      <span className="sr-only">Carregando partida…</span>
                      <div className="flex items-center justify-between gap-2">
                        <div className="h-4 w-24 rounded bg-slate-800" />
                        <div className="h-4 w-32 rounded bg-slate-800" />
                      </div>
                      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80">
                        <div className="flex flex-col items-center gap-2 p-4">
                          <div className="h-36 w-36 rounded-xl bg-slate-950" />
                          <div className="h-6 w-20 rounded bg-slate-800" />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {[0, 1, 2, 3].map((i) => (
                          <div
                            key={i}
                            className="min-h-12 rounded-xl border border-slate-700 bg-slate-900"
                          />
                        ))}
                      </div>
                      <div className="min-h-10" />
                      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80">
                        <div className="flex flex-col items-center gap-2 p-4">
                          <div className="h-36 w-36 rounded-xl bg-slate-950" />
                          <div className="h-6 w-20 rounded bg-slate-800" />
                        </div>
                      </div>
                    </section>
                  }
                >
                  <MatchPanel
                    room={room}
                    match={match}
                    selectStat={selectStat}
                    requestRematch={requestRematch}
                    onLeave={leaveRoom}
                  />
                </Suspense>
              </ChunkLoadBoundary>
            ) : (
              <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <h2 className="text-sm font-semibold text-slate-200">Jogadores</h2>
                <ul className="mt-3 space-y-2">
                  {[0, 1].map((slot) => {
                    const player = room.players[slot];
                    return (
                      <li
                        key={slot}
                        className="flex min-h-12 items-center justify-between rounded-xl bg-slate-950/80 px-3"
                      >
                        {player ? (
                          <>
                            <span>
                              {player.displayName}
                              {player.playerId === room.youAre ? " (você)" : ""}
                            </span>
                            <span
                              className={`text-xs ${player.ready ? "text-emerald-300" : "text-slate-500"}`}
                            >
                              {player.ready ? "Pronto" : "Aguardando"}
                            </span>
                          </>
                        ) : (
                          <span className="text-slate-500">
                            Aguardando oponente
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>

                {me ? (
                  <button
                    type="button"
                    onClick={() => setReady(!me.ready)}
                    className="mt-4 min-h-12 w-full rounded-xl bg-amber-400 text-base font-semibold text-slate-950"
                  >
                    {me.ready ? "Cancelar pronto" : "Estou pronto"}
                  </button>
                ) : null}

                {room.lastError ? (
                  <p className="mt-3 text-sm text-red-300" role="alert">
                    {room.lastError}
                  </p>
                ) : null}
              </section>
            )}
          </main>
        )}

        <footer className="mt-auto space-y-2 pt-8 text-center text-[11px] leading-relaxed text-slate-500">
          <p>
            Projeto fan/educacional. Sem afiliação à Nintendo, Game Freak,
            Creatures ou The Pokémon Company. Nomes e sprites via PokéAPI; stats
            resolvidos no servidor a partir de um seed local.
          </p>
          <p className="text-slate-600">
            Criado por{" "}
            <a
              href="https://github.com/pedrosatin"
              className="underline hover:text-slate-400"
            >
              @pedrosatin
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
