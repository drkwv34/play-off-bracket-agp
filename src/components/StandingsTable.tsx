import { PAIR_BY_ID } from "@/lib/catalog";
import { pairLine, signedDiff } from "@/lib/format";
import type { PairId, RankedTeam } from "@/lib/types";

export function StandingsTable({
  ranked,
  qualifyCount,
  stageComplete,
  highlightIds = [],
  badgeFor,
}: {
  ranked: RankedTeam[];
  qualifyCount: number;
  stageComplete: boolean;
  highlightIds?: PairId[];
  badgeFor?: (row: RankedTeam) => string | null;
}) {
  if (ranked.length === 0) {
    return (
      <p className="rounded-[12px] bg-cream px-3 py-4 text-sm text-muted">
        La tabla se calcula al registrar las partidas de este grupo.
      </p>
    );
  }

  return (
    <ol className="space-y-2">
      {ranked.map((row) => {
        const pair = PAIR_BY_ID[row.id];
        const qualified =
          stageComplete &&
          !row.needsLottery &&
          (row.rank <= qualifyCount || highlightIds.includes(row.id));
        const showPendingLottery = stageComplete && row.needsLottery;
        const showSettledLottery = stageComplete && row.resolvedByLottery;
        const badge = stageComplete
          ? (badgeFor?.(row) ?? (qualified ? "Clasificado" : null))
          : null;
        return (
          <li
            key={row.id}
            className={`rounded-[12px] px-3 py-2.5 ${
              qualified
                ? "bg-[color-mix(in_oklab,var(--gold-500)_14%,white)]"
                : "bg-cream/70"
            }`}
          >
            <div className="flex items-start gap-3">
              <span className="font-display text-xl tabular-nums text-forest-800">{row.rank}°</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start gap-2">
                  <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                    <span className="font-semibold text-ink">{pair.label}</span>
                    {badge && !showPendingLottery ? (
                      <span className="rounded-full bg-gold-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-gold-600">
                        {badge}
                      </span>
                    ) : null}
                    {showPendingLottery ? (
                      <span className="rounded-full bg-cream-dark px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink-soft">
                        Pendiente de sorteo
                      </span>
                    ) : null}
                    {showSettledLottery ? (
                      <span className="rounded-full bg-[color-mix(in_oklab,var(--forest-800)_12%,white)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-forest-800">
                        Por sorteo
                      </span>
                    ) : null}
                  </div>
                  <span className="shrink-0 font-display text-lg tabular-nums text-forest-900">
                    {row.points} pts
                  </span>
                </div>
                <p className="text-sm text-ink-soft">{pairLine(row.id)}</p>
                <p className="mt-1 text-xs tabular-nums text-ink-soft">
                  {row.played} PJ · {row.wins} G · {row.losses} P · PF {row.scored} · PC {row.conceded} · Dif{" "}
                  {signedDiff(row.diff)}
                </p>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
