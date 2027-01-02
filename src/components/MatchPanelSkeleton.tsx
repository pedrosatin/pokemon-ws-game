import { STAT_KEYS } from "../../shared/protocol";

type Props = {
  phase?: "playing" | "finished";
  showCountdown?: boolean;
};

function PokemonCardSkeleton({
  labelWidth,
  titleWidth,
}: {
  labelWidth: string;
  titleWidth: string;
}) {
  return (
    <div
      aria-hidden="true"
      data-skeleton-slot="card"
      className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80"
    >
      <div className="border-b border-slate-800 px-3 py-2">
        <div className={`h-4 ${labelWidth} rounded bg-slate-800`} />
      </div>
      <div className="flex flex-col items-center gap-2 p-4">
        <div className="h-36 w-36 rounded-xl bg-slate-950" />
        <div className={`h-7 ${titleWidth} rounded bg-slate-800`} />
      </div>
    </div>
  );
}

export function MatchPanelSkeleton({
  phase = "playing",
  showCountdown = true,
}: Props) {
  if (phase === "finished") {
    return (
      <section
        className="flex flex-1 flex-col gap-4 motion-safe:animate-pulse"
        role="status"
        aria-live="polite"
      >
        <span className="sr-only">Carregando resultado da partida…</span>

        <div
          aria-hidden="true"
          data-skeleton-slot="finished-summary"
          className="flex flex-col items-center rounded-2xl border border-slate-800 bg-slate-900/70 p-4"
        >
          <div className="h-4 w-24 rounded bg-slate-800" />
          <div className="mt-2 h-8 w-44 rounded bg-slate-800" />
          <div className="mt-2 h-5 w-40 rounded bg-slate-800" />
        </div>

        <div
          aria-hidden="true"
          data-skeleton-slot="finished-rematch"
          className="min-h-12 rounded-xl bg-slate-800"
        />

        <div
          aria-hidden="true"
          data-skeleton-slot="finished-leave"
          className="min-h-11 rounded-xl border border-slate-700 bg-slate-900"
        />
      </section>
    );
  }

  return (
    <section
      className="flex flex-1 flex-col gap-4 motion-safe:animate-pulse"
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">Carregando partida…</span>

      <div
        aria-hidden="true"
        data-skeleton-slot="round-header"
        className="flex items-center justify-between gap-2"
      >
        <div className="h-5 w-20 rounded bg-slate-800" />
        <div className="h-4 w-36 rounded bg-slate-800" />
      </div>

      {showCountdown ? (
        <div
          aria-hidden="true"
          data-skeleton-slot="countdown"
          className="mx-auto h-5 w-32 rounded bg-slate-800"
        />
      ) : null}

      <PokemonCardSkeleton labelWidth="w-20" titleWidth="w-24" />

      <div
        aria-hidden="true"
        data-skeleton-slot="stat-buttons"
        className="grid grid-cols-2 gap-2"
      >
        {STAT_KEYS.map((key) => (
          <div
            key={key}
            data-skeleton-slot="stat-button"
            className="min-h-12 rounded-xl border border-slate-700 bg-slate-900"
          />
        ))}
      </div>

      <div
        aria-hidden="true"
        data-skeleton-slot="outcome-banner"
        className="min-h-10"
      />

      <PokemonCardSkeleton labelWidth="w-32" titleWidth="w-20" />
    </section>
  );
}
