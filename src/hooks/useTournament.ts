"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EDIT_PASSWORD_SESSION_KEY, EDIT_SESSION_KEY, isValidEditPassword } from "@/lib/auth";
import {
  deriveTournament,
  emptyState,
  parseImportedState,
  withLottery,
  withThirdPlaceEnabled,
  withUpdatedScore,
} from "@/lib/engine";
import { downloadState, fetchRemoteState, readLocalState, writeLocalState, pushRemoteState } from "@/lib/storage";
import type { MatchScore, PairId, PoolId, TournamentState } from "@/lib/types";

function readStoredEditPassword(): string | null {
  if (typeof window === "undefined") return null;
  const stored = sessionStorage.getItem(EDIT_PASSWORD_SESSION_KEY);
  return stored && isValidEditPassword(stored) ? stored.trim() : null;
}

export function useTournament() {
  const [state, setState] = useState<TournamentState>(emptyState);
  const [hydrated, setHydrated] = useState(false);
  const [editing, setEditing] = useState(false);
  const [remoteEnabled, setRemoteEnabled] = useState(false);
  const [remoteOk, setRemoteOk] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const remoteRef = useRef(false);
  const passwordRef = useRef<string | null>(null);

  const clearEditSession = useCallback(() => {
    sessionStorage.removeItem(EDIT_SESSION_KEY);
    sessionStorage.removeItem(EDIT_PASSWORD_SESSION_KEY);
    passwordRef.current = null;
    setEditing(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const local = readLocalState();
      const remote = await fetchRemoteState();
      if (cancelled) return;
      const next = remote.state ?? local;
      setRemoteEnabled(remote.enabled);
      setRemoteOk(remote.enabled && Boolean(remote.state));
      remoteRef.current = remote.enabled;
      setState(next);
      writeLocalState(next);
      const storedPassword = readStoredEditPassword();
      passwordRef.current = storedPassword;
      setEditing(Boolean(storedPassword));
      if (!storedPassword) {
        sessionStorage.removeItem(EDIT_SESSION_KEY);
        sessionStorage.removeItem(EDIT_PASSWORD_SESSION_KEY);
      }
      setHydrated(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const persist = useCallback((next: TournamentState) => {
    setState(next);
    writeLocalState(next);
    if (remoteRef.current) {
      void pushRemoteState(next, passwordRef.current).then((result) => {
        if (result === "unauthorized") {
          sessionStorage.removeItem(EDIT_SESSION_KEY);
          sessionStorage.removeItem(EDIT_PASSWORD_SESSION_KEY);
          passwordRef.current = null;
          setEditing(false);
          setSaveError("No autorizado. Vuelve a desbloquear el modo edición.");
          setRemoteOk(false);
          return;
        }
        setRemoteOk(result === "ok");
        if (result === "ok") setSaveError(null);
      });
    }
  }, []);

  const view = useMemo(() => deriveTournament(state), [state]);

  const saveScore = useCallback(
    (matchId: string, score: MatchScore) => {
      persist(withUpdatedScore(state, matchId, score));
    },
    [persist, state],
  );

  const saveLottery = useCallback(
    (poolId: PoolId, order: PairId[]) => {
      persist(withLottery(state, poolId, order));
    },
    [persist, state],
  );

  const saveThirdPlaceEnabled = useCallback(
    (enabled: boolean) => {
      persist(withThirdPlaceEnabled(state, enabled));
    },
    [persist, state],
  );

  const unlock = useCallback((password: string) => {
    if (!isValidEditPassword(password)) return false;
    const trimmed = password.trim();
    sessionStorage.setItem(EDIT_SESSION_KEY, "1");
    sessionStorage.setItem(EDIT_PASSWORD_SESSION_KEY, trimmed);
    passwordRef.current = trimmed;
    setEditing(true);
    setSaveError(null);
    return true;
  }, []);

  const lock = useCallback(() => {
    clearEditSession();
  }, [clearEditSession]);

  const reset = useCallback(() => {
    persist({ ...emptyState(), updatedAt: new Date().toISOString() });
  }, [persist]);

  const exportJson = useCallback(() => {
    downloadState(state);
  }, [state]);

  const importJson = useCallback(
    async (file: File) => {
      const parsed = parseImportedState(JSON.parse(await file.text()));
      if (!parsed) return false;
      persist(parsed);
      return true;
    },
    [persist],
  );

  return {
    state,
    view,
    hydrated,
    editing,
    remoteEnabled,
    remoteOk,
    saveError,
    saveScore,
    saveLottery,
    saveThirdPlaceEnabled,
    unlock,
    lock,
    reset,
    exportJson,
    importJson,
  };
}
