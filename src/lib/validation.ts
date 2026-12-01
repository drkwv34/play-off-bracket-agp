import type { MatchScore, ScoreIssue } from "./types";

export function parseScoreInput(value: string): number | null {
  const trimmed = value.trim();
  if (trimmed === "") return null;
  if (!/^\d+$/.test(trimmed)) return NaN;
  return Number.parseInt(trimmed, 10);
}

export function validateScores(home: number | null, away: number | null): ScoreIssue {
  if (home === null && away === null) {
    return { ok: false, code: "empty" };
  }
  if (home === null || away === null) {
    return { ok: false, code: "incomplete" };
  }
  if (!Number.isInteger(home) || !Number.isInteger(away) || Number.isNaN(home) || Number.isNaN(away)) {
    return { ok: false, code: "not-integer" };
  }
  if (home < 0 || away < 0) {
    return { ok: false, code: "negative" };
  }
  if (home === away) {
    return { ok: false, code: "tie" };
  }
  return { ok: true };
}

export function isCompleteScore(score: MatchScore | undefined): score is {
  home: number;
  away: number;
} {
  if (!score) return false;
  return validateScores(score.home, score.away).ok;
}

export function scoreIssueMessage(
  code: "tie" | "negative" | "not-integer" | "incomplete" | "empty",
): string {
  switch (code) {
    case "tie":
      return "En Cuarenta no hay empate: los marcadores deben ser distintos.";
    case "negative":
      return "Los puntos no pueden ser negativos.";
    case "not-integer":
      return "Ingresa solo números enteros.";
    case "incomplete":
      return "Completa los puntos de ambas parejas o deja el partido vacío.";
    case "empty":
      return "Partido sin jugar.";
    default:
      return "Marcador no válido.";
  }
}

export function emptyScore(): MatchScore {
  return { home: null, away: null };
}
