"use client";

import { useState, type ReactNode } from "react";
import { PAIR_BY_ID, SEMI_META, SLOT_LABEL } from "@/lib/catalog";
import type { DerivedPool, DerivedTournament, ResolvedMatch } from "@/lib/engine";
import { pairLine, signedDiff, slotOrPairLabel } from "@/lib/format";
import type { MatchScore, PairId, PoolId, SemiId } from "@/lib/types";
import { Dialog } from "./Dialog";
import { LotteryPanel } from "./LotteryPanel";
import { MatchCard } from "./MatchCard";
import { CrownIcon, TrophyIcon } from "./icons";

type EditorTarget = SemiId | "FINAL" | "THIRD";

function Connector({ side }: { side: "left" | "right" }) {
  const start = side === "left" ? 2 : 54;
  const end = side === "left" ? 54 : 2;
  return (
    <div className="relative hidden min-h-[12rem] lg:block" aria-hidden="true">
      <svg viewBox="0 0 56 240" className="absolute inset-0 h-full w-full text-gold-600" preserveAspectRatio="none">
        <path
          d={`M ${start} 96 C 28 96, 28 96, ${end} 96`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        />
        <circle cx={end} cy="96" r="3.5" fill="currentColor" />
      </svg>
    </div>
  );
}

function CompactStandings({
  pool,
  thirdPlaceEnabled,
}: {
  pool: DerivedPool;
  thirdPlaceEnabled: boolean;
}) {
  if (pool.ranked.length === 0) {
    return (
      <p className="rounded-[12px] bg-cream px-3 py-3 text-sm text-muted">
        La mini tabla aparece al definir las tres parejas y cargar partidas.
      </p>
    );
  }

  return (
    <div className="overflow-clip rounded-[12px] bg-cream/80">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
            <th className="px-2.5 py-2 text-left">Pos</th>
            <th className="px-2 py-2 text-left">Pareja</th>
            <th className="px-2 py-2 text-right">PJ</th>
            <th className="px-2 py-2 text-right">Dif</th>
            <th className="px-2.5 py-2 text-right">Pts</th>
          </tr>
        </thead>
        <tbody>
          {pool.ranked.map((row) => {
            const pair = PAIR_BY_ID[row.id];
            const isFirst = pool.first === row.id;
            const isSecond = Boolean(pool.second === row.id && thirdPlaceEnabled);
            const highlight = isFirst || isSecond;
            return (
              <tr
                key={row.id}
                className={highlight ? "bg-[color-mix(in_oklab,var(--gold-500)_16%,white)]" : ""}
              >
                <td className="px-2.5 py-2 font-display text-base tabular-nums text-forest-800">{row.rank}°</td>
                <td className="min-w-0 px-2 py-2">
                  <p className="truncate font-semibold text-ink">{pair.label}</p>
                  {isFirst ? (
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-gold-600">1.° · Final</p>
                  ) : null}
                  {isSecond ? (
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-gold-600">2.° · 3.° puesto</p>
                  ) : null}
                </td>
                <td className="px-2 py-2 text-right tabular-nums text-ink-soft">{row.played}</td>
                <td className="px-2 py-2 text-right tabular-nums text-ink-soft">{signedDiff(row.diff)}</td>
                <td className="px-2.5 py-2 text-right font-display text-base tabular-nums text-forest-900">
                  {row.points}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function MatchPeek({
  match,
  interactive,
  onOpen,
}: {
  match: ResolvedMatch;
  interactive: boolean;
  onOpen: () => void;
}) {
  const ready = Boolean(match.homeId && match.awayId);
  const status = match.complete ? "Jugado" : ready ? "Por jugar" : "En espera";
  const className =
    "shadow-ring w-full rounded-[14px] bg-white p-2 text-left transition-[box-shadow] duration-150 ease-out";

  const body = (
    <div className="rounded-[8px] px-2.5 py-2">
      <div className="mb-1.5 flex items-center justify-between text-[10px] uppercase tracking-[0.14em] text-muted">
        <span>Ronda {match.round}</span>
        <span className={match.complete ? "text-forest-800" : "text-gold-600"}>{status}</span>
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className={`min-w-0 truncate text-sm ${match.winnerId === match.homeId ? "font-semibold text-forest-900" : "text-ink"}`}>
          {slotOrPairLabel(match.homeRef, match.homeId)}
        </p>
        <span className="font-display text-lg tabular-nums text-forest-950">
          {match.score.home === null ? "—" : match.score.home}
        </span>
      </div>
      <div className="my-1 h-px bg-linen" />
      <div className="flex items-center justify-between gap-3">
        <p className={`min-w-0 truncate text-sm ${match.winnerId === match.awayId ? "font-semibold text-forest-900" : "text-ink"}`}>
          {slotOrPairLabel(match.awayRef, match.awayId)}
        </p>
        <span className="font-display text-lg tabular-nums text-forest-950">
          {match.score.away === null ? "—" : match.score.away}
        </span>
      </div>
    </div>
  );

  if (!interactive) {
    return <div className={className}>{body}</div>;
  }

  return (
    <button
      type="button"
      onClick={onOpen}
      className={`${className} shadow-ring-hover cursor-pointer`}
      aria-label={`Editar ${slotOrPairLabel(match.homeRef, match.homeId)} vs ${slotOrPairLabel(match.awayRef, match.awayId)}`}
    >
      {body}
    </button>
  );
}

function SlotChips({ pool }: { pool: DerivedPool }) {
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {pool.placeholders.map((slot, index) => {
        const pairId = pool.teamIds[index];
        const pair = pairId ? PAIR_BY_ID[pairId] : null;
        return (
          <span
            key={slot}
            className="inline-flex max-w-full items-center rounded-full bg-forest-950 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-gold-400"
          >
            {SLOT_LABEL[slot] ?? slot}
            {pair ? <span className="ms-1 font-medium normal-case tracking-normal text-white/80">· {pair.label}</span> : null}
          </span>
        );
      })}
    </div>
  );
}

function SemiCard({
  pool,
  title,
  thirdPlaceEnabled,
  editing,
  lotteryOrder,
  emphasized,
  onOpen,
  onLottery,
}: {
  pool: DerivedPool;
  title: string;
  thirdPlaceEnabled: boolean;
  editing: boolean;
  lotteryOrder: PairId[];
  emphasized?: boolean;
  onOpen: () => void;
  onLottery: (poolId: PoolId, order: PairId[]) => void;
}) {
  return (
    <article
      className={`surface-lift min-w-0 rounded-[24px] p-2 ${
        emphasized ? "outline outline-2 outline-offset-2 outline-gold-500" : ""
      }`}
    >
      <div className="rounded-[16px] bg-white px-4 py-4">
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-600">
              {emphasized ? "En juego" : "Triangular"}
            </p>
            <h3 className="font-display text-2xl text-forest-950">{title}</h3>
            <SlotChips pool={pool} />
          </div>
          <p className="shrink-0 rounded-full bg-cream px-3 py-1 text-xs font-semibold tabular-nums text-forest-800">
            {pool.played}/{pool.expected} partidas
          </p>
        </header>
        <div className="gold-rule my-3" />
        <CompactStandings pool={pool} thirdPlaceEnabled={thirdPlaceEnabled} />
        {editing && pool.lotteryClusters.length > 0
          ? pool.lotteryClusters.map((cluster) => (
              <div key={cluster.join("-")} className="mt-3">
                <LotteryPanel
                  cluster={cluster}
                  order={lotteryOrder}
                  settled={pool.lotteryResolved}
                  onChange={(order) => onLottery(pool.id, order)}
                />
              </div>
            ))
          : null}
        {!editing && pool.needsLottery ? (
          <p className="mt-3 text-sm text-gold-600">Pendiente de sorteo.</p>
        ) : null}
        <div className="mt-3 grid gap-2">
          {pool.matches.map((match) => (
            <MatchPeek
              key={`${match.id}-${String(match.score.home)}-${String(match.score.away)}`}
              match={match}
              interactive={editing}
              onOpen={onOpen}
            />
          ))}
        </div>
      </div>
    </article>
  );
}

function ChampionBanner({ pairId }: { pairId: PairId | null }) {
  if (!pairId) return null;
  const pair = PAIR_BY_ID[pairId];
  return (
    <div className="mt-3 rounded-[14px] bg-[color-mix(in_oklab,var(--gold-500)_22%,transparent)] px-3 py-3 text-center">
      <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-400">
        <CrownIcon size={14} strokeWidth={2} />
        Campeones del Torneo
      </p>
      <p className="mt-1 font-display text-xl leading-tight text-[#f6f4ef]">{pairLine(pair.id)}</p>
      <p className="text-xs text-white/70">
        {pair.players[0]} · {pair.players[1]}
      </p>
    </div>
  );
}

function FinalCard({
  match,
  championId,
  editing,
  onOpen,
  anchor,
  muted,
}: {
  match: ResolvedMatch;
  championId: PairId | null;
  editing: boolean;
  onOpen: () => void;
  anchor?: boolean;
  muted?: boolean;
}) {
  return (
    <article id={anchor ? "gran-final" : undefined} className={`surface-lift scroll-mt-6 rounded-[24px] p-2 ${muted ? "opacity-70" : ""}`}>
      <div className="rounded-[16px] bg-forest-950 px-4 py-5 text-[#f6f4ef]">
        <div className="flex items-center justify-center gap-2 text-gold-400">
          <TrophyIcon size={22} strokeWidth={2} />
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em]">Gran Final</p>
        </div>
        <h3 className="mt-2 text-center font-display text-3xl">1 partida decisiva</h3>
        <p className="mt-1 text-center text-sm text-white/65">1.° Semifinal 1 vs 1.° Semifinal 2</p>
        <div className="mt-4">
          <MatchPeek match={match} interactive={editing} onOpen={onOpen} />
        </div>
        <ChampionBanner pairId={championId} />
      </div>
    </article>
  );
}

function ThirdPlaceBlock({
  enabled,
  editing,
  match,
  onToggle,
  onOpen,
}: {
  enabled: boolean;
  editing: boolean;
  match: ResolvedMatch;
  onToggle: (enabled: boolean) => void;
  onOpen: () => void;
}) {
  return (
    <div className="shadow-ring mt-4 rounded-[20px] bg-white p-2">
      <div className="rounded-[12px] px-4 py-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Opcional</p>
            <h4 className="font-display text-xl text-forest-950">3.° Puesto</h4>
            <p className="mt-0.5 text-xs text-ink-soft">2.° Semifinal 1 vs 2.° Semifinal 2</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            disabled={!editing}
            onClick={() => onToggle(!enabled)}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-150 ease-out ${
              enabled ? "bg-forest-800" : "bg-linen"
            } ${editing ? "cursor-pointer" : "cursor-default opacity-80"}`}
            aria-label="Activar partida por el tercer puesto"
          >
            <span
              className={`absolute top-0.5 size-6 rounded-full bg-white shadow-sm transition-[left] duration-150 ease-out ${
                enabled ? "left-[1.35rem]" : "left-0.5"
              }`}
            />
          </button>
        </div>
        {enabled ? (
          <div className="mt-3">
            <MatchPeek match={match} interactive={editing} onOpen={onOpen} />
          </div>
        ) : (
          <p className="mt-2 text-xs text-muted">Desactivado. El administrador puede habilitar esta partida.</p>
        )}
      </div>
    </div>
  );
}

function FinalLinkCard({ match }: { match: ResolvedMatch }) {
  const home = match.homeId ? PAIR_BY_ID[match.homeId] : null;
  const away = match.awayId ? PAIR_BY_ID[match.awayId] : null;
  return (
    <a href="#gran-final" className="surface-lift block rounded-[24px] p-2 text-center no-underline">
      <div className="rounded-[16px] bg-forest-950 px-4 py-5 text-[#f6f4ef]">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-400">Gran Final</p>
        <p className="mt-2 font-display text-2xl leading-tight">Arriba del tablero</p>
        <p className="mt-2 text-sm text-white/70">
          {home ? home.label : "1.° Semifinal 1"} vs {away ? away.label : "1.° Semifinal 2"}
        </p>
        <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-gold-400">Ver enfrentamiento</p>
      </div>
    </a>
  );
}

function FeaturedFinalist({
  seed,
  pairId,
  score,
  winner,
  align,
}: {
  seed: string;
  pairId: PairId | null;
  score: number | null;
  winner: boolean;
  align: "left" | "right";
}) {
  const pair = pairId ? PAIR_BY_ID[pairId] : null;
  return (
    <div className={align === "right" ? "text-right" : "text-left"}>
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-400">{seed}</p>
      {pair ? (
        <>
          <p className="mt-1 font-display text-2xl leading-tight">{pairLine(pair.id)}</p>
          <p className="text-sm text-white/70">
            {pair.players[0]} · {pair.players[1]}
          </p>
        </>
      ) : (
        <p className="mt-1 text-sm text-white/55">Por definirse</p>
      )}
      <p className={`mt-3 font-display text-4xl tabular-nums ${winner ? "text-gold-400" : "text-[#f6f4ef]"}`}>
        {score === null ? "—" : score}
      </p>
    </div>
  );
}

function EditorDialog({
  target,
  view,
  editing,
  onClose,
  onScore,
  onLottery,
}: {
  target: EditorTarget | null;
  view: DerivedTournament;
  editing: boolean;
  onClose: () => void;
  onScore: (matchId: string, score: MatchScore) => void;
  onLottery: (poolId: PoolId, order: PairId[]) => void;
}) {
  let title = "Partida";
  let body: ReactNode = null;

  if (target === "SF1" || target === "SF2") {
    const pool = view.semifinals[target];
    const meta = SEMI_META[target];
    title = `${meta.title} — Triangular`;
    body = (
      <div className="space-y-4">
        <p className="text-sm leading-6 text-ink-soft">
          Todos contra todos: 3 partidas. Gana 2 puntos el ganador. El 1.° clasifica a la Gran Final
          {view.thirdPlaceEnabled ? " y el 2.° al 3.° puesto." : "."}
        </p>
        <CompactStandings pool={pool} thirdPlaceEnabled={view.thirdPlaceEnabled} />
        {editing && pool.lotteryClusters.length > 0
          ? pool.lotteryClusters.map((cluster) => (
              <LotteryPanel
                key={cluster.join("-")}
                cluster={cluster}
                order={view.state.lottery[pool.id] ?? []}
                settled={pool.lotteryResolved}
                onChange={(order) => onLottery(pool.id, order)}
              />
            ))
          : null}
        <div className="grid gap-3">
          {pool.matches.map((match) => (
            <MatchCard
              key={`${match.id}-${String(match.score.home)}-${String(match.score.away)}`}
              match={match}
              editing={editing}
              onSave={(score) => onScore(match.id, score)}
            />
          ))}
        </div>
      </div>
    );
  } else if (target === "FINAL") {
    title = "Gran Final";
    body = (
      <div className="space-y-4">
        <p className="text-sm leading-6 text-ink-soft">
          Una sola partida decisiva. El ganador es Campeón del Torneo; el perdedor, subcampeón. Ambos tienen premio.
        </p>
        <MatchCard
          key={`${view.final.id}-${String(view.final.score.home)}-${String(view.final.score.away)}`}
          match={view.final}
          editing={editing}
          onSave={(score) => onScore(view.final.id, score)}
        />
      </div>
    );
  } else if (target === "THIRD") {
    title = "3.° Puesto (opcional)";
    body = (
      <div className="space-y-4">
        <p className="text-sm leading-6 text-ink-soft">
          Partida honorífica entre los 2.° de cada semifinal. Sin premio.
        </p>
        <MatchCard
          key={`${view.third.id}-${String(view.third.score.home)}-${String(view.third.score.away)}`}
          match={view.third}
          editing={editing}
          onSave={(score) => onScore(view.third.id, score)}
        />
      </div>
    );
  }

  return (
    <Dialog open={Boolean(target)} title={title} onClose={onClose} wide>
      {body}
    </Dialog>
  );
}

export function PlayoffBracket({
  view,
  editing,
  onScore,
  onLottery,
  onThirdPlaceEnabled,
  mode = "full",
  emphasizeSemis = false,
  step,
}: {
  view: DerivedTournament;
  editing: boolean;
  onScore: (matchId: string, score: MatchScore) => void;
  onLottery: (poolId: PoolId, order: PairId[]) => void;
  onThirdPlaceEnabled: (enabled: boolean) => void;
  mode?: "full" | "semis";
  emphasizeSemis?: boolean;
  step?: string;
}) {
  const [open, setOpen] = useState<EditorTarget | null>(null);
  const semisOnly = mode === "semis";

  return (
    <section id="fase-final" className="scroll-mt-6">
      <div className="mb-6 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-600">
          {`${step ? `${step} · ` : ""}${semisOnly ? "Fase final / Semifinales" : "Fase final"}`}
        </p>
        <h2 className="font-display text-3xl text-forest-950 sm:text-4xl">
          {semisOnly ? "Resultados de las semifinales" : "Llave convergente"}
        </h2>
        <p className="mx-auto mt-1 max-w-2xl text-sm text-ink-soft">
          {semisOnly
            ? "Semifinal 1 y Semifinal 2 ya definieron a sus finalistas. La Gran Final está destacada arriba."
            : "Semifinal 1: 1.° A · 2.° B · 1.° B · Semifinal 2: 1.° C · 2.° A · 2.° C · Gran Final a una partida"}
        </p>
      </div>

      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,1.05fr)_56px_minmax(260px,340px)_56px_minmax(0,1.05fr)] lg:items-start lg:gap-0">
        <SemiCard
          pool={view.semifinals.SF1}
          title={SEMI_META.SF1.title}
          thirdPlaceEnabled={view.thirdPlaceEnabled}
          editing={editing}
          lotteryOrder={view.state.lottery.SF1 ?? []}
          emphasized={emphasizeSemis}
          onOpen={() => setOpen("SF1")}
          onLottery={onLottery}
        />
        <Connector side="left" />
        <div>
          {semisOnly ? (
            <FinalLinkCard match={view.final} />
          ) : (
            <>
              <FinalCard
                match={view.final}
                championId={view.podium.first}
                editing={editing}
                muted={emphasizeSemis}
                anchor
                onOpen={() => setOpen("FINAL")}
              />
              <ThirdPlaceBlock
                enabled={view.thirdPlaceEnabled}
                editing={editing}
                match={view.third}
                onToggle={onThirdPlaceEnabled}
                onOpen={() => setOpen("THIRD")}
              />
            </>
          )}
        </div>
        <Connector side="right" />
        <SemiCard
          pool={view.semifinals.SF2}
          title={SEMI_META.SF2.title}
          thirdPlaceEnabled={view.thirdPlaceEnabled}
          editing={editing}
          lotteryOrder={view.state.lottery.SF2 ?? []}
          emphasized={emphasizeSemis}
          onOpen={() => setOpen("SF2")}
          onLottery={onLottery}
        />
      </div>

      <EditorDialog
        target={open}
        view={view}
        editing={editing}
        onClose={() => setOpen(null)}
        onScore={onScore}
        onLottery={onLottery}
      />
    </section>
  );
}

export function GrandFinalHero({
  view,
  editing,
  onScore,
  onLottery,
  onThirdPlaceEnabled,
  step,
}: {
  view: DerivedTournament;
  editing: boolean;
  onScore: (matchId: string, score: MatchScore) => void;
  onLottery: (poolId: PoolId, order: PairId[]) => void;
  onThirdPlaceEnabled: (enabled: boolean) => void;
  step?: string;
}) {
  const [open, setOpen] = useState<EditorTarget | null>(null);
  const match = view.final;
  const homeWins = Boolean(match.winnerId && match.winnerId === match.homeId);
  const awayWins = Boolean(match.winnerId && match.winnerId === match.awayId);
  const shell = (
    <div className="rounded-[16px] bg-forest-950 px-5 py-6 text-[#f6f4ef] sm:px-8 sm:py-8">
      <div className="flex items-center justify-center gap-2 text-gold-400">
        <TrophyIcon size={22} strokeWidth={2} />
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em]">Gran Final</p>
      </div>
      <p className="mt-2 text-center text-sm text-white/65">1.° Semifinal 1 vs 1.° Semifinal 2 · 1 partida decisiva</p>
      <div className="mt-6 grid items-center gap-4 sm:grid-cols-[1fr_auto_1fr]">
        <FeaturedFinalist
          seed="1.° Semifinal 1"
          pairId={match.homeId}
          score={match.score.home}
          winner={homeWins}
          align="left"
        />
        <p className="text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-400">vs</p>
        <FeaturedFinalist
          seed="1.° Semifinal 2"
          pairId={match.awayId}
          score={match.score.away}
          winner={awayWins}
          align="right"
        />
      </div>
      <ChampionBanner pairId={view.podium.first} />
      {editing ? (
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={() => setOpen("FINAL")}
            className="inline-flex h-10 items-center rounded-full bg-gold-500 px-4 text-sm font-semibold text-forest-950"
          >
            Editar partida
          </button>
        </div>
      ) : null}
    </div>
  );

  return (
    <section id="gran-final" className="scroll-mt-6">
      <div className="mb-6 max-w-3xl">
        {step ? (
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-600">{step}</p>
        ) : null}
        <h2 className="font-display text-3xl text-forest-950 sm:text-4xl">Gran Final</h2>
        <p className="mt-2 text-sm leading-6 text-ink-soft sm:text-base">
          El 1.° de cada semifinal define al campeón en una sola partida. El 3.° puesto es opcional y honorífico.
        </p>
      </div>
      <article className="surface-lift rounded-[24px] p-2">{shell}</article>
      <ThirdPlaceBlock
        enabled={view.thirdPlaceEnabled}
        editing={editing}
        match={view.third}
        onToggle={onThirdPlaceEnabled}
        onOpen={() => setOpen("THIRD")}
      />
      <EditorDialog
        target={open}
        view={view}
        editing={editing}
        onClose={() => setOpen(null)}
        onScore={onScore}
        onLottery={onLottery}
      />
    </section>
  );
}
