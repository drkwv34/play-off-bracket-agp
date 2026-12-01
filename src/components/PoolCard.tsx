"use client";

import type { DerivedPool } from "@/lib/engine";
import type { MatchScore, PairId, PoolId, RankedTeam } from "@/lib/types";
import type { GroupStageView } from "./GroupStageTabs";
import { LotteryPanel } from "./LotteryPanel";
import { MatchCard } from "./MatchCard";
import { StandingsTable } from "./StandingsTable";

const ACCENT: Record<string, string> = {
  A: "bg-[var(--group-a)]",
  B: "bg-[var(--group-b)]",
  C: "bg-[var(--group-c)]",
};

export function PoolCard({
  title,
  subtitle,
  pool,
  qualifyCount,
  editing,
  lotteryOrder,
  highlightIds,
  badgeFor,
  view,
  onScore,
  onLottery,
}: {
  title: string;
  subtitle: string;
  pool: DerivedPool;
  qualifyCount: number;
  editing: boolean;
  lotteryOrder: PairId[];
  highlightIds?: PairId[];
  badgeFor?: (row: RankedTeam) => string | null;
  view: GroupStageView;
  onScore: (matchId: string, score: MatchScore) => void;
  onLottery: (poolId: PoolId, order: PairId[]) => void;
}) {
  return (
    <section className="surface-lift min-w-0 rounded-[24px] p-2">
      <div className="min-w-0 rounded-[16px] bg-white">
        <header className="flex items-start justify-between gap-3 px-4 pb-3 pt-4">
          <div>
            <div className="flex items-center gap-2">
              <span className={`size-2.5 rounded-full ${ACCENT[pool.id] ?? "bg-forest-800"}`} />
              <h3 className="font-display text-2xl text-forest-950">{title}</h3>
            </div>
            <p className="mt-1 text-sm text-ink-soft">{subtitle}</p>
          </div>
          <p className="rounded-full bg-cream px-3 py-1 text-xs font-semibold tabular-nums text-forest-800">
            {pool.played}/{pool.expected} partidas
          </p>
        </header>
        <div className="gold-rule mx-4" />
        <div className="space-y-4 px-4 py-4">
          {view === "table" ? (
            <StandingsTable
              ranked={pool.ranked}
              qualifyCount={qualifyCount}
              stageComplete={pool.played === pool.expected && pool.ranked.some((row) => row.played > 0)}
              highlightIds={highlightIds}
              badgeFor={badgeFor}
            />
          ) : (
            <div className="grid min-w-0 gap-3">
              {pool.matches.map((match) => (
                <MatchCard
                  key={`${match.id}-${String(match.score.home)}-${String(match.score.away)}`}
                  match={match}
                  editing={editing}
                  onSave={(score) => onScore(match.id, score)}
                />
              ))}
            </div>
          )}
          {editing && pool.lotteryClusters.length > 0
            ? pool.lotteryClusters.map((cluster) => (
                <LotteryPanel
                  key={cluster.join("-")}
                  cluster={cluster}
                  order={lotteryOrder}
                  settled={pool.lotteryResolved}
                  onChange={(order) => onLottery(pool.id, order)}
                />
              ))
            : null}
          {!editing && pool.needsLottery ? (
            <p className="text-sm text-gold-600">Pendiente de sorteo.</p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
