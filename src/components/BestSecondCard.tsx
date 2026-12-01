"use client";

import type { BestSecond } from "@/lib/engine";
import type { PairId } from "@/lib/types";
import { LotteryPanel } from "./LotteryPanel";
import { StandingsTable } from "./StandingsTable";

export function BestSecondCard({
  bestSecond,
  editing,
  lotteryOrder,
  onLottery,
}: {
  bestSecond: BestSecond;
  editing: boolean;
  lotteryOrder: PairId[];
  onLottery: (order: PairId[]) => void;
}) {
  return (
    <section className="surface-lift rounded-[24px] p-2">
      <div className="rounded-[16px] bg-white px-4 py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-600">Cruce de playoffs</p>
            <h3 className="font-display text-2xl text-forest-950">Mejor segundo</h3>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-ink-soft">
              Entre los 2.° de A, B y C. El primero de esta tabla entra a la Semifinal 1 contra el 1° A.
            </p>
          </div>
        </div>
        <div className="mt-4">
          <StandingsTable
            ranked={bestSecond.ranked}
            qualifyCount={1}
            stageComplete={bestSecond.ranked.length === 3}
            badgeFor={(row) => (row.rank === 1 && !row.needsLottery ? "Mejor 2°" : null)}
          />
        </div>
        {editing && bestSecond.lotteryClusters.length > 0
          ? bestSecond.lotteryClusters.map((cluster) => (
              <div key={cluster.join("-")} className="mt-4">
                <LotteryPanel
                  cluster={cluster}
                  order={lotteryOrder}
                  settled={bestSecond.lotteryResolved}
                  onChange={onLottery}
                />
              </div>
            ))
          : null}
        {!editing && bestSecond.needsLottery ? (
          <p className="mt-3 text-sm text-gold-600">Pendiente de sorteo del Mejor 2°.</p>
        ) : null}
      </div>
    </section>
  );
}
