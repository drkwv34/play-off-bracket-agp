"use client";

import { useState, type ReactNode } from "react";
import { PAIR_BY_ID, SLOT_LABEL } from "@/lib/catalog";
import type { DerivedSeries, DerivedTournament } from "@/lib/engine";
import { pairLine, scoreOrDash } from "@/lib/format";
import type { MatchScore, PairId, PoolId, SeriesId } from "@/lib/types";
import { Dialog } from "./Dialog";
import { HorizontalScroller } from "./HorizontalScroller";
import { LotteryPanel } from "./LotteryPanel";
import { MatchCard } from "./MatchCard";
import { TrophyIcon } from "./icons";

function TeamBar({
  seed,
  pairId,
  ida,
  vuelta,
  total,
  winner,
  mirror,
}: {
  seed: string;
  pairId: PairId | null;
  ida: number | null;
  vuelta: number | null;
  total: number | null;
  winner: boolean;
  mirror?: boolean;
}) {
  const pair = pairId ? PAIR_BY_ID[pairId] : null;
  const seedBox = (
    <span
      className={`flex h-[3.75rem] w-14 shrink-0 items-center justify-center px-1 text-center text-[10px] font-semibold uppercase leading-tight tracking-[0.08em] ${
        winner ? "bg-gold-500 text-forest-950" : "bg-forest-950 text-gold-400"
      }`}
    >
      {seed}
    </span>
  );
  const scores = (
    <div className="flex h-[3.75rem] w-[4.75rem] shrink-0 flex-col items-end justify-center px-2.5 tabular-nums">
      <span className="font-display text-xl leading-none text-forest-950">{scoreOrDash(total)}</span>
      <span className="mt-1 text-[10px] text-muted">
        {scoreOrDash(ida)} · {scoreOrDash(vuelta)}
      </span>
    </div>
  );

  return (
    <div
      className={`shadow-ring flex overflow-clip rounded-[12px] ${
        winner ? "bg-[color-mix(in_oklab,var(--gold-500)_16%,white)]" : "bg-white"
      }`}
    >
      {mirror ? scores : seedBox}
      <div className={`flex min-w-0 flex-1 flex-col justify-center px-3 ${mirror ? "text-right" : ""}`}>
        {pair ? (
          <>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-600">{pair.label}</p>
            <p className="truncate text-sm font-semibold leading-snug text-ink">{pairLine(pair.id)}</p>
          </>
        ) : (
          <p className="text-sm text-muted">Por definirse</p>
        )}
      </div>
      {mirror ? seedBox : scores}
    </div>
  );
}

function Elbow({ side }: { side: "left" | "right" }) {
  const start = side === "left" ? 4 : 68;
  const mid = 36;
  const end = side === "left" ? 68 : 4;
  return (
    <svg
      viewBox="0 0 72 280"
      className="h-full w-full text-gold-600"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d={`M ${start} 52 H ${mid} V 140 H ${end}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="miter"
      />
      <path
        d={`M ${start} 228 H ${mid} V 140`}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

function SeriesShell({
  editing,
  label,
  onOpen,
  children,
  dark,
}: {
  editing: boolean;
  label: string;
  onOpen: () => void;
  children: ReactNode;
  dark?: boolean;
}) {
  const shared =
    "shadow-ring flex min-h-0 flex-1 flex-col justify-between rounded-[20px] p-2 text-left";
  const tone = dark
    ? "bg-forest-950 text-[#f6f4ef]"
    : "bg-[color-mix(in_oklab,var(--cream)_70%,white)]";

  if (!editing) {
    return <div className={`${shared} ${tone}`}>{children}</div>;
  }

  return (
    <button
      type="button"
      onClick={onOpen}
      className={`${shared} ${tone} shadow-ring-hover cursor-pointer`}
      aria-label={`Editar ${label}`}
    >
      {children}
    </button>
  );
}

function SeriesBlock({
  series,
  mirror,
  editing,
  onOpen,
}: {
  series: DerivedSeries;
  mirror?: boolean;
  editing: boolean;
  onOpen: () => void;
}) {
  return (
    <div className="flex h-full min-h-[280px] flex-col">
      <p
        className={`mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-600 ${
          mirror ? "text-right" : ""
        }`}
      >
        {series.title}
      </p>
      <SeriesShell editing={editing} label={series.title} onOpen={onOpen}>
        <TeamBar
          seed={SLOT_LABEL[series.homeSlot]}
          pairId={series.homeId}
          ida={series.homeIda}
          vuelta={series.homeVuelta}
          total={series.homeTotal}
          winner={Boolean(series.winnerId && series.winnerId === series.homeId)}
          mirror={mirror}
        />
        <p className="py-2 text-center text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
          Ida · Vuelta
        </p>
        <TeamBar
          seed={SLOT_LABEL[series.awaySlot]}
          pairId={series.awayId}
          ida={series.awayIda}
          vuelta={series.awayVuelta}
          total={series.awayTotal}
          winner={Boolean(series.winnerId && series.winnerId === series.awayId)}
          mirror={mirror}
        />
      </SeriesShell>
    </div>
  );
}

export function PlayoffBracket({
  view,
  editing,
  onScore,
  onLottery,
}: {
  view: DerivedTournament;
  editing: boolean;
  onScore: (matchId: string, score: MatchScore) => void;
  onLottery: (poolId: PoolId, order: PairId[]) => void;
}) {
  const [open, setOpen] = useState<SeriesId | null>(null);
  const series = open ? view.series[open] : null;
  const champion = view.podium.first ? PAIR_BY_ID[view.podium.first] : null;
  const runnerUp = view.podium.second ? PAIR_BY_ID[view.podium.second] : null;

  return (
    <section id="playoffs" className="scroll-mt-6">
      <HorizontalScroller>
        <div className="min-w-[1024px] px-1 py-2">
          <div className="mb-6 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-600">Playoffs</p>
            <h2 className="font-display text-3xl text-forest-950 sm:text-4xl">Cuadro de eliminación</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Semifinal 1: 1° A vs Mejor 2° · Semifinal 2: 1° B vs 1° C · series a ida y vuelta
            </p>
          </div>

          <div
            className="grid items-stretch gap-0"
            style={{
              gridTemplateColumns: "minmax(260px,1fr) 72px minmax(280px,340px) 72px minmax(260px,1fr)",
              minHeight: 320,
            }}
          >
            <SeriesBlock series={view.series.SF1} editing={editing} onOpen={() => setOpen("SF1")} />
            <div className="px-1 py-10">
              <Elbow side="left" />
            </div>
            <div className="flex min-h-[280px] flex-col">
              <p className="mb-3 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-600">
                Gran Final
              </p>
              <SeriesShell editing={editing} label="Gran Final" onOpen={() => setOpen("FINAL")} dark>
                <TeamBar
                  seed="SF1"
                  pairId={view.series.FINAL.homeId}
                  ida={view.series.FINAL.homeIda}
                  vuelta={view.series.FINAL.homeVuelta}
                  total={view.series.FINAL.homeTotal}
                  winner={Boolean(
                    view.series.FINAL.winnerId && view.series.FINAL.winnerId === view.series.FINAL.homeId,
                  )}
                />
                <p className="py-2 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-400">
                  vs
                </p>
                <TeamBar
                  seed="SF2"
                  pairId={view.series.FINAL.awayId}
                  ida={view.series.FINAL.awayIda}
                  vuelta={view.series.FINAL.awayVuelta}
                  total={view.series.FINAL.awayTotal}
                  winner={Boolean(
                    view.series.FINAL.winnerId && view.series.FINAL.winnerId === view.series.FINAL.awayId,
                  )}
                />
              </SeriesShell>
            </div>
            <div className="px-1 py-10">
              <Elbow side="right" />
            </div>
            <SeriesBlock series={view.series.SF2} mirror editing={editing} onOpen={() => setOpen("SF2")} />
          </div>

          {champion ? (
            <div className="shadow-ring mx-auto mt-6 max-w-xl rounded-[20px] bg-[color-mix(in_oklab,var(--gold-500)_16%,white)] p-2 text-center">
              <div className="rounded-[12px] bg-white/70 px-5 py-4">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-forest-900">
                  <TrophyIcon size={14} strokeWidth={2.5} />
                  Campeón · Con premio
                </p>
                <p className="mt-1 font-display text-2xl text-forest-950">{pairLine(champion.id)}</p>
                <p className="text-sm text-ink-soft">
                  {champion.players[0]} · {champion.players[1]}
                </p>
                {runnerUp ? (
                  <p className="mt-2 text-sm text-ink-soft">
                    Subcampeón · Con premio · {pairLine(runnerUp.id)}
                  </p>
                ) : null}
              </div>
            </div>
          ) : (
            <p className="mt-5 text-center text-sm text-muted">
              El campeón se define en la Gran Final, a ida y vuelta.
            </p>
          )}
        </div>
      </HorizontalScroller>

      <Dialog open={Boolean(series)} title={series?.title ?? "Serie"} onClose={() => setOpen(null)} wide>
        {series ? (
          <div className="space-y-4">
            <p className="text-sm leading-6 text-ink-soft">
              Ida y vuelta. Gana la pareja con más puntos en el total de la serie. Un empate en el total se
              resuelve por sorteo.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                  Partida de ida
                </p>
                <MatchCard
                  key={`${series.ida.id}-${String(series.ida.score.home)}-${String(series.ida.score.away)}`}
                  match={series.ida}
                  editing={editing}
                  onSave={(score) => onScore(series.ida.id, score)}
                />
              </div>
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                  Partida de vuelta
                </p>
                <MatchCard
                  key={`${series.vuelta.id}-${String(series.vuelta.score.home)}-${String(series.vuelta.score.away)}`}
                  match={series.vuelta}
                  editing={editing}
                  onSave={(score) => onScore(series.vuelta.id, score)}
                />
              </div>
            </div>
            <p className="text-sm tabular-nums text-forest-900">
              Total de la serie: {scoreOrDash(series.homeTotal)} — {scoreOrDash(series.awayTotal)}
            </p>
            {editing && series.lotteryCluster.length > 0 ? (
              <LotteryPanel
                cluster={series.lotteryCluster}
                order={view.state.lottery[series.id] ?? []}
                settled={series.lotteryResolved}
                onChange={(order) => onLottery(series.id, order)}
              />
            ) : null}
            {!editing && series.needsLottery ? (
              <p className="text-sm text-gold-600">Pendiente de sorteo.</p>
            ) : null}
          </div>
        ) : null}
      </Dialog>
    </section>
  );
}
