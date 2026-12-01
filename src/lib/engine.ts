import {
  FINAL_MATCH,
  GROUP_MATCHES,
  GROUP_PAIRS,
  SEMI_MATCHES,
  SEMI_SLOT_ORDER,
  THIRD_MATCH,
  isObsoleteMatchId,
  isPoolId,
  matchesForPool,
} from "./catalog";
import { rankTeams, uniquePlace } from "./ranking";
import type {
  CompletedResult,
  GroupId,
  MatchDef,
  MatchScore,
  PairId,
  PoolId,
  RankedTeam,
  SemiId,
  SlotId,
  TournamentState,
} from "./types";
import { OPTIONAL_MATCHES, REQUIRED_MATCHES } from "./types";
import { isCompleteScore } from "./validation";

export function emptyState(): TournamentState {
  return {
    version: 1,
    scores: {},
    lottery: {},
    thirdPlaceEnabled: false,
    updatedAt: new Date(0).toISOString(),
  };
}

export function isPairId(value: string): value is PairId {
  return /^p(?:1[0-2]|[1-9])$/.test(value);
}

export function completedResults(
  matches: MatchDef[],
  scores: Record<string, MatchScore>,
  resolve: (ref: MatchDef["homeRef"]) => PairId | null,
): CompletedResult[] {
  const results: CompletedResult[] = [];
  for (const match of matches) {
    const score = scores[match.id];
    if (!isCompleteScore(score)) continue;
    const homeId = resolve(match.homeRef);
    const awayId = resolve(match.awayRef);
    if (!homeId || !awayId) continue;
    results.push({
      homeId,
      awayId,
      homeScore: score.home,
      awayScore: score.away,
    });
  }
  return results;
}

export function playedCount(matches: MatchDef[], scores: Record<string, MatchScore>): number {
  return matches.filter((match) => isCompleteScore(scores[match.id])).length;
}

export type ResolvedMatch = MatchDef & {
  homeId: PairId | null;
  awayId: PairId | null;
  score: MatchScore;
  complete: boolean;
  winnerId: PairId | null;
};

export type DerivedPool = {
  id: PoolId;
  teamIds: Array<PairId | null>;
  placeholders: string[];
  ranked: RankedTeam[];
  matches: ResolvedMatch[];
  played: number;
  expected: number;
  complete: boolean;
  first: PairId | null;
  second: PairId | null;
  needsLottery: boolean;
  lotteryResolved: boolean;
  lotteryClusters: PairId[][];
};

export type Podium = {
  first: PairId | null;
  second: PairId | null;
  third: PairId | null;
};

export type DerivedTournament = {
  state: TournamentState;
  groups: Record<GroupId, DerivedPool>;
  semifinals: Record<SemiId, DerivedPool>;
  slots: Partial<Record<SlotId, PairId>>;
  final: ResolvedMatch;
  third: ResolvedMatch;
  podium: Podium;
  thirdPlaceEnabled: boolean;
  requiredPlayed: number;
  optionalPlayed: number;
  requiredTotal: number;
};

function resolveMatch(
  match: MatchDef,
  scores: Record<string, MatchScore>,
  slots: Partial<Record<SlotId, PairId>>,
): ResolvedMatch {
  const homeId = isPairId(match.homeRef) ? match.homeRef : (slots[match.homeRef] ?? null);
  const awayId = isPairId(match.awayRef) ? match.awayRef : (slots[match.awayRef] ?? null);
  const score = scores[match.id] ?? { home: null, away: null };
  const complete = isCompleteScore(score) && Boolean(homeId && awayId);
  let winnerId: PairId | null = null;
  if (complete && homeId && awayId) {
    winnerId = score.home > score.away ? homeId : awayId;
  }
  return { ...match, homeId, awayId, score, complete, winnerId };
}

function uniqueClusters(ranked: RankedTeam[]): PairId[][] {
  const seen = new Set<string>();
  const clusters: PairId[][] = [];
  for (const row of ranked) {
    if (row.lotteryTiedWith.length <= 1) continue;
    const key = [...row.lotteryTiedWith].sort().join(",");
    if (seen.has(key)) continue;
    seen.add(key);
    clusters.push(row.lotteryTiedWith);
  }
  return clusters;
}

function derivePool(
  id: PoolId,
  teamIds: Array<PairId | null>,
  placeholders: string[],
  matches: MatchDef[],
  state: TournamentState,
  slots: Partial<Record<SlotId, PairId>>,
): DerivedPool {
  const resolved = matches.map((match) => resolveMatch(match, state.scores, slots));
  const knownTeams = teamIds.filter((team): team is PairId => team !== null);
  const ready = knownTeams.length === teamIds.length;
  const results = ready
    ? completedResults(matches, state.scores, (ref) =>
        isPairId(ref) ? ref : (slots[ref] ?? null),
      )
    : [];
  const ranked = ready ? rankTeams(knownTeams, results, state.lottery[id] ?? []) : [];
  const played = playedCount(matches, state.scores);
  const expected = matches.length;
  const first = ready && played === expected ? uniquePlace(ranked, 1) : null;
  const second = ready && played === expected ? uniquePlace(ranked, 2) : null;
  const stageComplete = ready && played === expected;
  const lotteryClusters = stageComplete
    ? uniqueClusters(ranked).filter((cluster) =>
        cluster.some((teamId) => {
          const row = ranked.find((item) => item.id === teamId);
          return Boolean(row && row.rank <= 2);
        }),
      )
    : [];
  const needsLottery = stageComplete && (!first || !second) && lotteryClusters.length > 0;
  const lotteryResolved = stageComplete && lotteryClusters.length > 0 && !needsLottery;

  return {
    id,
    teamIds,
    placeholders,
    ranked,
    matches: resolved,
    played,
    expected,
    complete: Boolean(first && second),
    first,
    second,
    needsLottery,
    lotteryResolved,
    lotteryClusters,
  };
}

export function deriveTournament(state: TournamentState): DerivedTournament {
  const groupA = derivePool(
    "A",
    GROUP_PAIRS.A,
    GROUP_PAIRS.A,
    GROUP_MATCHES.filter((match) => match.poolId === "A"),
    state,
    {},
  );
  const groupB = derivePool(
    "B",
    GROUP_PAIRS.B,
    GROUP_PAIRS.B,
    GROUP_MATCHES.filter((match) => match.poolId === "B"),
    state,
    {},
  );
  const groupC = derivePool(
    "C",
    GROUP_PAIRS.C,
    GROUP_PAIRS.C,
    GROUP_MATCHES.filter((match) => match.poolId === "C"),
    state,
    {},
  );

  const slots: Partial<Record<SlotId, PairId>> = {};
  if (groupA.first) slots["1A"] = groupA.first;
  if (groupA.second) slots["2A"] = groupA.second;
  if (groupB.first) slots["1B"] = groupB.first;
  if (groupB.second) slots["2B"] = groupB.second;
  if (groupC.first) slots["1C"] = groupC.first;
  if (groupC.second) slots["2C"] = groupC.second;

  const sf1Teams = SEMI_SLOT_ORDER.SF1.map((slot) => slots[slot] ?? null);
  const sf2Teams = SEMI_SLOT_ORDER.SF2.map((slot) => slots[slot] ?? null);

  const sf1 = derivePool("SF1", sf1Teams, SEMI_SLOT_ORDER.SF1, matchesForPool("SF1"), state, slots);
  const sf2 = derivePool("SF2", sf2Teams, SEMI_SLOT_ORDER.SF2, matchesForPool("SF2"), state, slots);

  if (sf1.first) slots["1SF1"] = sf1.first;
  if (sf1.second) slots["2SF1"] = sf1.second;
  if (sf2.first) slots["1SF2"] = sf2.first;
  if (sf2.second) slots["2SF2"] = sf2.second;

  const final = resolveMatch(FINAL_MATCH, state.scores, slots);
  const third = resolveMatch(THIRD_MATCH, state.scores, slots);
  const thirdPlaceEnabled = state.thirdPlaceEnabled === true;

  const podium: Podium = {
    first: final.winnerId,
    second:
      final.complete && final.homeId && final.awayId && final.winnerId
        ? final.winnerId === final.homeId
          ? final.awayId
          : final.homeId
        : null,
    third: thirdPlaceEnabled ? third.winnerId : null,
  };

  const countedMatches = thirdPlaceEnabled
    ? [...GROUP_MATCHES, ...SEMI_MATCHES, FINAL_MATCH, THIRD_MATCH]
    : [...GROUP_MATCHES, ...SEMI_MATCHES, FINAL_MATCH];
  const requiredPlayed = playedCount(countedMatches, state.scores);

  return {
    state,
    groups: { A: groupA, B: groupB, C: groupC },
    semifinals: { SF1: sf1, SF2: sf2 },
    slots,
    final,
    third,
    podium,
    thirdPlaceEnabled,
    requiredPlayed,
    optionalPlayed: thirdPlaceEnabled && third.complete ? 1 : 0,
    requiredTotal: thirdPlaceEnabled ? REQUIRED_MATCHES + OPTIONAL_MATCHES : REQUIRED_MATCHES,
  };
}

function snapshot(state: TournamentState): TournamentState {
  return {
    version: 1,
    scores: { ...state.scores },
    lottery: { ...state.lottery },
    thirdPlaceEnabled: state.thirdPlaceEnabled === true,
    updatedAt: new Date().toISOString(),
  };
}

export function withUpdatedScore(
  state: TournamentState,
  matchId: string,
  score: MatchScore,
): TournamentState {
  const next = snapshot(state);
  if (score.home === null && score.away === null) {
    delete next.scores[matchId];
  } else {
    next.scores[matchId] = score;
  }
  return sanitizeDownstream(state, next);
}

export function withLottery(state: TournamentState, poolId: PoolId, order: PairId[]): TournamentState {
  const next = snapshot(state);
  next.lottery = { ...state.lottery, [poolId]: order };
  return sanitizeDownstream(state, next);
}

export function withThirdPlaceEnabled(state: TournamentState, enabled: boolean): TournamentState {
  const next = snapshot(state);
  next.thirdPlaceEnabled = enabled;
  if (!enabled) {
    delete next.scores[THIRD_MATCH.id];
  }
  return next;
}

function clearMatchIds(state: TournamentState, ids: string[]): TournamentState {
  const scores = { ...state.scores };
  for (const id of ids) {
    delete scores[id];
  }
  return { ...state, scores };
}

export function sanitizeDownstream(previous: TournamentState, next: TournamentState): TournamentState {
  const prevView = deriveTournament(previous);
  let view = deriveTournament(next);
  let sanitized = next;

  const prevGroups = JSON.stringify({
    A: [prevView.groups.A.first, prevView.groups.A.second],
    B: [prevView.groups.B.first, prevView.groups.B.second],
    C: [prevView.groups.C.first, prevView.groups.C.second],
  });
  const nextGroups = JSON.stringify({
    A: [view.groups.A.first, view.groups.A.second],
    B: [view.groups.B.first, view.groups.B.second],
    C: [view.groups.C.first, view.groups.C.second],
  });

  if (prevGroups !== nextGroups) {
    sanitized = clearMatchIds(sanitized, [...SEMI_MATCHES, FINAL_MATCH, THIRD_MATCH].map((match) => match.id));
    sanitized = {
      ...sanitized,
      lottery: {
        A: sanitized.lottery.A,
        B: sanitized.lottery.B,
        C: sanitized.lottery.C,
      },
    };
    view = deriveTournament(sanitized);
  }

  const prevSemis = JSON.stringify({
    SF1: [prevView.semifinals.SF1.first, prevView.semifinals.SF1.second],
    SF2: [prevView.semifinals.SF2.first, prevView.semifinals.SF2.second],
  });
  const nextSemis = JSON.stringify({
    SF1: [view.semifinals.SF1.first, view.semifinals.SF1.second],
    SF2: [view.semifinals.SF2.first, view.semifinals.SF2.second],
  });

  if (prevSemis !== nextSemis) {
    sanitized = clearMatchIds(sanitized, [FINAL_MATCH.id, THIRD_MATCH.id]);
  }

  return sanitized;
}

export function parseImportedState(value: unknown): TournamentState | null {
  try {
    if (!value || typeof value !== "object") return null;
    const record = value as Partial<TournamentState> & { scores?: unknown; lottery?: unknown };
    if (record.version !== 1) return null;
    if (!record.scores || typeof record.scores !== "object") return null;
    const scores: Record<string, MatchScore> = {};
    for (const [id, score] of Object.entries(record.scores as Record<string, unknown>)) {
      if (isObsoleteMatchId(id)) continue;
      if (!score || typeof score !== "object") continue;
      const home = (score as MatchScore).home;
      const away = (score as MatchScore).away;
      if (
        (home === null || (typeof home === "number" && Number.isInteger(home))) &&
        (away === null || (typeof away === "number" && Number.isInteger(away)))
      ) {
        scores[id] = { home, away };
      }
    }
    const lottery: TournamentState["lottery"] = {};
    if (record.lottery && typeof record.lottery === "object") {
      for (const [pool, order] of Object.entries(record.lottery as Record<string, unknown>)) {
        if (!isPoolId(pool)) continue;
        if (Array.isArray(order) && order.every((id) => typeof id === "string" && isPairId(id))) {
          lottery[pool] = order as PairId[];
        }
      }
    }
    return {
      version: 1,
      scores,
      lottery,
      thirdPlaceEnabled: record.thirdPlaceEnabled === true,
      updatedAt: typeof record.updatedAt === "string" ? record.updatedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}
