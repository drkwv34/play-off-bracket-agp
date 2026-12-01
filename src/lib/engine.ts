import {
  FINAL_MATCHES,
  GROUP_MATCHES,
  GROUP_PAIRS,
  SERIES_MATCHES,
  isObsoleteMatchId,
  matchesForSeries,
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
  SeriesId,
  SlotId,
  TournamentState,
} from "./types";
import { REQUIRED_MATCHES } from "./types";
import { isCompleteScore } from "./validation";

export function emptyState(): TournamentState {
  return {
    version: 1,
    scores: {},
    lottery: {},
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

export type DerivedSeries = {
  id: SeriesId;
  title: string;
  homeSlot: SlotId;
  awaySlot: SlotId;
  homeId: PairId | null;
  awayId: PairId | null;
  ida: ResolvedMatch;
  vuelta: ResolvedMatch;
  homeIda: number | null;
  homeVuelta: number | null;
  awayIda: number | null;
  awayVuelta: number | null;
  homeTotal: number | null;
  awayTotal: number | null;
  winnerId: PairId | null;
  played: number;
  complete: boolean;
  needsLottery: boolean;
  lotteryResolved: boolean;
  lotteryCluster: PairId[];
};

export type BestSecond = {
  ranked: RankedTeam[];
  id: PairId | null;
  needsLottery: boolean;
  lotteryResolved: boolean;
  lotteryClusters: PairId[][];
};

export type Podium = {
  first: PairId | null;
  second: PairId | null;
};

export type DerivedTournament = {
  state: TournamentState;
  groups: Record<GroupId, DerivedPool>;
  bestSecond: BestSecond;
  series: Record<SeriesId, DerivedSeries>;
  slots: Partial<Record<SlotId, PairId>>;
  podium: Podium;
  requiredPlayed: number;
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

export function pointsForPair(match: ResolvedMatch, pairId: PairId): number | null {
  if (!match.complete || match.score.home === null || match.score.away === null) return null;
  if (match.homeId === pairId) return match.score.home;
  if (match.awayId === pairId) return match.score.away;
  return null;
}

function deriveSeries(
  id: SeriesId,
  title: string,
  homeSlot: SlotId,
  awaySlot: SlotId,
  state: TournamentState,
  slots: Partial<Record<SlotId, PairId>>,
): DerivedSeries {
  const [idaDef, vueltaDef] = matchesForSeries(id);
  const ida = resolveMatch(idaDef!, state.scores, slots);
  const vuelta = resolveMatch(vueltaDef!, state.scores, slots);
  const homeId = slots[homeSlot] ?? null;
  const awayId = slots[awaySlot] ?? null;
  const homeIda = homeId ? pointsForPair(ida, homeId) : null;
  const homeVuelta = homeId ? pointsForPair(vuelta, homeId) : null;
  const awayIda = awayId ? pointsForPair(ida, awayId) : null;
  const awayVuelta = awayId ? pointsForPair(vuelta, awayId) : null;
  const homeTotal =
    homeIda !== null && homeVuelta !== null ? homeIda + homeVuelta : null;
  const awayTotal =
    awayIda !== null && awayVuelta !== null ? awayIda + awayVuelta : null;

  const cluster = homeId && awayId ? [homeId, awayId] : [];
  const lotteryOrder = (state.lottery[id] ?? []).filter((pairId) => cluster.includes(pairId));
  let winnerId: PairId | null = null;
  let needsLottery = false;
  let lotteryResolved = false;

  if (homeId && awayId && homeTotal !== null && awayTotal !== null) {
    if (homeTotal > awayTotal) {
      winnerId = homeId;
    } else if (awayTotal > homeTotal) {
      winnerId = awayId;
    } else if (lotteryOrder.length === 2) {
      winnerId = lotteryOrder[0]!;
      lotteryResolved = true;
    } else {
      needsLottery = true;
    }
  }

  return {
    id,
    title,
    homeSlot,
    awaySlot,
    homeId,
    awayId,
    ida,
    vuelta,
    homeIda,
    homeVuelta,
    awayIda,
    awayVuelta,
    homeTotal,
    awayTotal,
    winnerId,
    played: [ida, vuelta].filter((match) => match.complete).length,
    complete: Boolean(winnerId),
    needsLottery,
    lotteryResolved,
    lotteryCluster: needsLottery || lotteryResolved ? cluster : [],
  };
}

function deriveBestSecond(
  groups: Record<GroupId, DerivedPool>,
  state: TournamentState,
): BestSecond {
  const seconds = [groups.A.second, groups.B.second, groups.C.second];
  const ready = seconds.every((id): id is PairId => Boolean(id));
  if (!ready) {
    return {
      ranked: [],
      id: null,
      needsLottery: false,
      lotteryResolved: false,
      lotteryClusters: [],
    };
  }

  const results = completedResults(GROUP_MATCHES, state.scores, (ref) =>
    isPairId(ref) ? ref : null,
  );
  const ranked = rankTeams(seconds, results, state.lottery.BEST2 ?? []);
  const id = uniquePlace(ranked, 1);
  const lotteryClusters = uniqueClusters(ranked).filter((cluster) =>
    cluster.some((teamId) => {
      const row = ranked.find((item) => item.id === teamId);
      return Boolean(row && row.rank === 1);
    }),
  );
  const needsLottery = !id && lotteryClusters.length > 0;
  return {
    ranked,
    id,
    needsLottery,
    lotteryResolved: Boolean(id) && lotteryClusters.length > 0,
    lotteryClusters,
  };
}

export function deriveTournament(state: TournamentState): DerivedTournament {
  const groupA = derivePool("A", GROUP_PAIRS.A, GROUP_PAIRS.A, GROUP_MATCHES.filter((m) => m.poolId === "A"), state, {});
  const groupB = derivePool("B", GROUP_PAIRS.B, GROUP_PAIRS.B, GROUP_MATCHES.filter((m) => m.poolId === "B"), state, {});
  const groupC = derivePool("C", GROUP_PAIRS.C, GROUP_PAIRS.C, GROUP_MATCHES.filter((m) => m.poolId === "C"), state, {});
  const groups = { A: groupA, B: groupB, C: groupC };

  const slots: Partial<Record<SlotId, PairId>> = {};
  if (groupA.first) slots["1A"] = groupA.first;
  if (groupA.second) slots["2A"] = groupA.second;
  if (groupB.first) slots["1B"] = groupB.first;
  if (groupB.second) slots["2B"] = groupB.second;
  if (groupC.first) slots["1C"] = groupC.first;
  if (groupC.second) slots["2C"] = groupC.second;

  const bestSecond = deriveBestSecond(groups, state);
  if (bestSecond.id) slots.BEST2 = bestSecond.id;

  const sf1 = deriveSeries("SF1", "Semifinal 1", "1A", "BEST2", state, slots);
  const sf2 = deriveSeries("SF2", "Semifinal 2", "1B", "1C", state, slots);
  if (sf1.winnerId) slots.WSF1 = sf1.winnerId;
  if (sf2.winnerId) slots.WSF2 = sf2.winnerId;

  const final = deriveSeries("FINAL", "Gran Final", "WSF1", "WSF2", state, slots);

  const podium: Podium = {
    first: final.winnerId,
    second:
      final.winnerId && final.homeId && final.awayId
        ? final.winnerId === final.homeId
          ? final.awayId
          : final.homeId
        : null,
  };

  return {
    state,
    groups,
    bestSecond,
    series: { SF1: sf1, SF2: sf2, FINAL: final },
    slots,
    podium,
    requiredPlayed: playedCount([...GROUP_MATCHES, ...SERIES_MATCHES], state.scores),
    requiredTotal: REQUIRED_MATCHES,
  };
}

export function withUpdatedScore(
  state: TournamentState,
  matchId: string,
  score: MatchScore,
): TournamentState {
  const scores = { ...state.scores };
  if (score.home === null && score.away === null) {
    delete scores[matchId];
  } else {
    scores[matchId] = score;
  }

  const next: TournamentState = {
    version: 1,
    scores,
    lottery: { ...state.lottery },
    updatedAt: new Date().toISOString(),
  };

  return sanitizeDownstream(state, next);
}

export function withLottery(
  state: TournamentState,
  poolId: PoolId,
  order: PairId[],
): TournamentState {
  const next: TournamentState = {
    version: 1,
    scores: { ...state.scores },
    lottery: { ...state.lottery, [poolId]: order },
    updatedAt: new Date().toISOString(),
  };
  return sanitizeDownstream(state, next);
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

  const prevQualifiers = JSON.stringify({
    A: [prevView.groups.A.first, prevView.groups.A.second],
    B: [prevView.groups.B.first, prevView.groups.B.second],
    C: [prevView.groups.C.first, prevView.groups.C.second],
    BEST2: prevView.bestSecond.id,
  });
  const nextQualifiers = JSON.stringify({
    A: [view.groups.A.first, view.groups.A.second],
    B: [view.groups.B.first, view.groups.B.second],
    C: [view.groups.C.first, view.groups.C.second],
    BEST2: view.bestSecond.id,
  });

  if (prevQualifiers !== nextQualifiers) {
    sanitized = clearMatchIds(sanitized, SERIES_MATCHES.map((match) => match.id));
    sanitized = {
      ...sanitized,
      lottery: {
        A: sanitized.lottery.A,
        B: sanitized.lottery.B,
        C: sanitized.lottery.C,
        BEST2: sanitized.lottery.BEST2,
      },
    };
    view = deriveTournament(sanitized);
  }

  const prevWinners = JSON.stringify({
    SF1: prevView.series.SF1.winnerId,
    SF2: prevView.series.SF2.winnerId,
  });
  const nextWinners = JSON.stringify({
    SF1: view.series.SF1.winnerId,
    SF2: view.series.SF2.winnerId,
  });

  if (prevWinners !== nextWinners) {
    sanitized = clearMatchIds(sanitized, FINAL_MATCHES.map((match) => match.id));
    const lottery = { ...sanitized.lottery };
    delete lottery.FINAL;
    sanitized = { ...sanitized, lottery };
  }

  return sanitized;
}

export function parseImportedState(value: unknown): TournamentState | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Partial<TournamentState>;
  if (record.version !== 1) return null;
  if (!record.scores || typeof record.scores !== "object") return null;
  const scores: Record<string, MatchScore> = {};
  for (const [id, score] of Object.entries(record.scores)) {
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
    for (const [pool, order] of Object.entries(record.lottery)) {
      if (Array.isArray(order) && order.every((id) => typeof id === "string" && isPairId(id))) {
        lottery[pool as PoolId] = order as PairId[];
      }
    }
  }
  return {
    version: 1,
    scores,
    lottery,
    updatedAt: typeof record.updatedAt === "string" ? record.updatedAt : new Date().toISOString(),
  };
}
