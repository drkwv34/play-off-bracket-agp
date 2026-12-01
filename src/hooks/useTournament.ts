"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EDIT_SESSION_KEY, isValidEditPassword } from "@/lib/auth";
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

export function useTournament() {
  const [state, setState] = useState<TournamentState>(emptyState);
  const [hydrated, setHydrated] = useState(false);
  const [editing, setEditing] = useState(false);
  const [remoteEnabled, setRemoteEnabled] = useState(false);
  const [remoteOk, setRemoteOk] = useState(false);
  const remoteRef = useRef(false);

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
      setEditing(sessionStorage.getItem(EDIT_SESSION_KEY) === "1");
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
      void pushRemoteState(next).then((ok) => setRemoteOk(ok));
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
    sessionStorage.setItem(EDIT_SESSION_KEY, "1");
    setEditing(true);
    return true;
  }, []);

  const lock = useCallback(() => {
    sessionStorage.removeItem(EDIT_SESSION_KEY);
    setEditing(false);
  }, []);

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
