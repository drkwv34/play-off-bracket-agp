import { emptyState, parseImportedState } from "./engine";
import type { TournamentState } from "./types";
import { STORAGE_KEY } from "./types";

export function readLocalState(): TournamentState {
  if (typeof window === "undefined") return emptyState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    return parseImportedState(JSON.parse(raw)) ?? emptyState();
  } catch {
    return emptyState();
  }
}

export function writeLocalState(state: TournamentState): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function downloadState(state: TournamentState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "campeonato-cuarenta-agroprotege.json";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export async function fetchRemoteState(): Promise<{ enabled: boolean; state: TournamentState | null }> {
  try {
    const response = await fetch("/api/tournament", { cache: "no-store" });
    if (!response.ok) return { enabled: false, state: null };
    const payload = (await response.json()) as { enabled?: boolean; state?: unknown };
    if (!payload.enabled) return { enabled: false, state: null };
    return { enabled: true, state: parseImportedState(payload.state) };
  } catch {
    return { enabled: false, state: null };
  }
}

export async function pushRemoteState(state: TournamentState): Promise<boolean> {
  try {
    const response = await fetch("/api/tournament", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(state),
    });
    return response.ok;
  } catch {
    return false;
  }
}
