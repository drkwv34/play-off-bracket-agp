"use client";

import { useState } from "react";
import { PAIR_BY_ID } from "@/lib/catalog";
import type { ResolvedMatch } from "@/lib/engine";
import { pairLine, slotOrPairLabel } from "@/lib/format";
import type { MatchScore } from "@/lib/types";
import { parseScoreInput, scoreIssueMessage, validateScores } from "@/lib/validation";

type MatchCardProps = {
  match: ResolvedMatch;
  editing: boolean;
  onSave: (score: MatchScore) => void;
};

function ScoreField({
  value,
  disabled,
  winner,
  ariaLabel,
  onChange,
}: {
  value: string;
  disabled: boolean;
  winner: boolean;
  ariaLabel: string;
  onChange: (value: string) => void;
}) {
  if (disabled) {
    return (
      <span
        className={`inline-flex min-w-12 justify-end font-display text-2xl tabular-nums ${
          winner ? "text-forest-800" : "text-ink"
        }`}
      >
        {value === "" ? "—" : value}
      </span>
    );
  }
  return (
    <input
      inputMode="numeric"
      aria-label={ariaLabel}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-11 w-16 rounded-[10px] border border-linen bg-cream text-center font-display text-xl tabular-nums text-ink"
      placeholder="—"
    />
  );
}

function PairSide({
  refId,
  pairId,
  winner,
}: {
  refId: string;
  pairId: ResolvedMatch["homeId"];
  winner: boolean;
}) {
  const pair = pairId ? PAIR_BY_ID[pairId] : null;
  return (
    <div className={`min-w-0 flex-1 ${winner ? "text-forest-900" : ""}`}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-600">
        {slotOrPairLabel(refId, pairId)}
      </p>
      {pair ? (
        <>
          <p className="text-sm font-semibold leading-snug text-ink">{pairLine(pair.id)}</p>
          <p className="text-xs leading-snug text-muted">
            {pair.players[0]} · {pair.players[1]}
          </p>
        </>
      ) : (
        <p className="text-sm text-muted">Por definirse</p>
      )}
    </div>
  );
}

export function MatchCard({ match, editing, onSave }: MatchCardProps) {
  const [home, setHome] = useState(match.score.home?.toString() ?? "");
  const [away, setAway] = useState(match.score.away?.toString() ?? "");
  const [error, setError] = useState<string | null>(null);

  function parseField(value: string): number | null {
    const parsed = parseScoreInput(value);
    return Number.isNaN(parsed as number) ? Number.NaN : parsed;
  }

  function commit(nextHome: number | null, nextAway: number | null) {
    if (nextHome === null && nextAway === null) {
      setError(null);
      onSave({ home: null, away: null });
      return;
    }
    const issue = validateScores(nextHome, nextAway);
    if (!issue.ok) {
      setError(scoreIssueMessage(issue.code));
      return;
    }
    setError(null);
    onSave({ home: nextHome, away: nextAway });
  }

  const ready = Boolean(match.homeId && match.awayId);

  return (
    <article className="surface surface-hover rounded-[20px] p-2 transition-[box-shadow] duration-150 ease-out">
      <div className="rounded-[12px] px-3 py-3">
        <div className="mb-2 flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.16em] text-muted">
          <span className="whitespace-nowrap">Ronda {match.round}</span>
          <span className={`whitespace-nowrap ${match.complete ? "text-forest-800" : "text-gold-600"}`}>
            {match.complete ? "Jugado" : ready ? "Por jugar" : "En espera"}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <PairSide refId={match.homeRef} pairId={match.homeId} winner={match.winnerId === match.homeId} />
          <ScoreField
            value={home}
            disabled={!editing || !ready}
            winner={match.winnerId === match.homeId}
            ariaLabel={`Puntos de ${slotOrPairLabel(match.homeRef, match.homeId)}`}
            onChange={setHome}
          />
        </div>
        <div className="my-2 h-px bg-linen" />
        <div className="flex items-center gap-3">
          <PairSide refId={match.awayRef} pairId={match.awayId} winner={match.winnerId === match.awayId} />
          <ScoreField
            value={away}
            disabled={!editing || !ready}
            winner={match.winnerId === match.awayId}
            ariaLabel={`Puntos de ${slotOrPairLabel(match.awayRef, match.awayId)}`}
            onChange={setAway}
          />
        </div>
        {editing && ready ? (
          <div className="mt-3 space-y-2">
            {error ? (
              <p className="rounded-[10px] bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
                {error}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="inline-flex h-9 items-center rounded-full bg-forest-800 px-3.5 pe-3 text-sm font-semibold text-white"
                onClick={() => commit(parseField(home), parseField(away))}
              >
                Guardar
              </button>
              <button
                type="button"
                className="inline-flex h-9 items-center rounded-full px-3 text-sm font-medium text-ink-soft"
                onClick={() => {
                  setHome("");
                  setAway("");
                  commit(null, null);
                }}
              >
                Limpiar
              </button>
            </div>
          </div>
        ) : null}
        {!editing && match.complete && match.winnerId ? (
          <p className="mt-2 text-xs font-medium text-forest-800">
            Ganador: {PAIR_BY_ID[match.winnerId].label} · 2 pts
          </p>
        ) : null}
      </div>
    </article>
  );
}
