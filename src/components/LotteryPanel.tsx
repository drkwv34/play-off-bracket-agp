"use client";

import { PAIR_BY_ID } from "@/lib/catalog";
import { pairLine } from "@/lib/format";
import type { PairId } from "@/lib/types";
import { ChevronDownIcon, ChevronUpIcon } from "./icons";

export function LotteryPanel({
  cluster,
  order,
  settled,
  onChange,
}: {
  cluster: PairId[];
  order: PairId[];
  settled: boolean;
  onChange: (next: PairId[]) => void;
}) {
  const ranked = [
    ...order.filter((id) => cluster.includes(id)),
    ...cluster.filter((id) => !order.includes(id)),
  ];

  function move(index: number, direction: -1 | 1) {
    const next = [...ranked];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target]!, next[index]!];
    onChange(next);
  }

  return (
    <div className="rounded-[12px] bg-[color-mix(in_oklab,var(--gold-500)_10%,white)] px-3 py-3">
      <p className="text-sm font-semibold text-forest-950">Sorteo de desempate</p>
      <p
        className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
          settled ? "bg-forest-900 text-gold-400" : "bg-cream-dark text-ink-soft"
        }`}
      >
        {settled ? "Orden definido por sorteo · editable" : "Pendiente de sorteo"}
      </p>
      <p className="mt-2 text-xs text-ink-soft">
        El empate no se resuelve con enfrentamiento directo, diferencia ni puntos anotados.
        Reordena las parejas tantas veces como haga falta (arriba clasifica mejor).
      </p>
      <ol className="mt-3 space-y-2">
        {ranked.map((id, index) => (
          <li key={id} className="flex items-center gap-2 rounded-[10px] bg-white px-2 py-2">
            <span className="w-6 font-display text-lg text-gold-600">{index + 1}</span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{PAIR_BY_ID[id].label}</p>
              <p className="truncate text-xs text-muted">{pairLine(id)}</p>
            </div>
            <div className="flex flex-col">
              <button
                type="button"
                className="inline-flex size-8 items-center justify-center text-ink-soft disabled:opacity-30"
                aria-label="Subir"
                disabled={index === 0}
                onClick={() => move(index, -1)}
              >
                <ChevronUpIcon size={16} strokeWidth={2} />
              </button>
              <button
                type="button"
                className="inline-flex size-8 items-center justify-center text-ink-soft disabled:opacity-30"
                aria-label="Bajar"
                disabled={index === ranked.length - 1}
                onClick={() => move(index, 1)}
              >
                <ChevronDownIcon size={16} strokeWidth={2} />
              </button>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
