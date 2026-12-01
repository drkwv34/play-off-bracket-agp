import type { CompletedResult, PairId, RankedTeam, TeamStats } from "./types";
import { LOSS_POINTS, WIN_POINTS } from "./types";

export function emptyStats(id: PairId): TeamStats {
  return {
    id,
    played: 0,
    wins: 0,
    losses: 0,
    points: 0,
    scored: 0,
    conceded: 0,
    diff: 0,
  };
}

export function applyResult(stats: TeamStats, scored: number, conceded: number): TeamStats {
  const won = scored > conceded;
  return {
    ...stats,
    played: stats.played + 1,
    wins: stats.wins + (won ? 1 : 0),
    losses: stats.losses + (won ? 0 : 1),
    points: stats.points + (won ? WIN_POINTS : LOSS_POINTS),
    scored: stats.scored + scored,
    conceded: stats.conceded + conceded,
    diff: stats.diff + (scored - conceded),
  };
}

export function computeStats(teamIds: PairId[], results: CompletedResult[]): Map<PairId, TeamStats> {
  const allowed = new Set(teamIds);
  const map = new Map<PairId, TeamStats>(teamIds.map((id) => [id, emptyStats(id)]));

  for (const result of results) {
    if (!allowed.has(result.homeId) || !allowed.has(result.awayId)) continue;
    map.set(result.homeId, applyResult(map.get(result.homeId)!, result.homeScore, result.awayScore));
    map.set(result.awayId, applyResult(map.get(result.awayId)!, result.awayScore, result.homeScore));
  }

  return map;
}

export function computeOverallStats(teamIds: PairId[], results: CompletedResult[]): Map<PairId, TeamStats> {
  const allowed = new Set(teamIds);
  const map = new Map<PairId, TeamStats>(teamIds.map((id) => [id, emptyStats(id)]));

  for (const result of results) {
    if (allowed.has(result.homeId)) {
      map.set(result.homeId, applyResult(map.get(result.homeId)!, result.homeScore, result.awayScore));
    }
    if (allowed.has(result.awayId)) {
      map.set(result.awayId, applyResult(map.get(result.awayId)!, result.awayScore, result.homeScore));
    }
  }

  return map;
}

function groupByScore(ids: PairId[], key: (id: PairId) => number): PairId[][] {
  const buckets = new Map<number, PairId[]>();
  const seenKeys: number[] = [];
  for (const id of ids) {
    const score = key(id);
    if (!buckets.has(score)) {
      seenKeys.push(score);
      buckets.set(score, []);
    }
    buckets.get(score)!.push(id);
  }
  seenKeys.sort((a, b) => b - a);
  return seenKeys.map((score) => buckets.get(score)!);
}

type OrderResult = {
  order: PairId[];
  unresolved: PairId[][];
  lotteryClusters: PairId[][];
};

function concatClusters(clusters: PairId[][], resolve: (cluster: PairId[]) => OrderResult): OrderResult {
  const order: PairId[] = [];
  const unresolved: PairId[][] = [];
  const lotteryClusters: PairId[][] = [];
  for (const cluster of clusters) {
    const resolved = resolve(cluster);
    order.push(...resolved.order);
    unresolved.push(...resolved.unresolved);
    lotteryClusters.push(...resolved.lotteryClusters);
  }
  return { order, unresolved, lotteryClusters };
}

export function rankTeams(
  teamIds: PairId[],
  results: CompletedResult[],
  lotteryOrder: PairId[] = [],
): RankedTeam[] {
  const overall = computeOverallStats(teamIds, results);
  const lotteryIndex = new Map(lotteryOrder.map((id, index) => [id, index]));

  function resolveCluster(ids: PairId[]): OrderResult {
    if (ids.length <= 1) {
      return { order: ids, unresolved: [], lotteryClusters: [] };
    }

    const mini = computeStats(ids, results);
    const byHeadToHead = groupByScore(ids, (id) => mini.get(id)!.points);
    if (byHeadToHead.length > 1) {
      return concatClusters(byHeadToHead, resolveCluster);
    }

    const byDiff = groupByScore(ids, (id) => overall.get(id)!.diff);
    if (byDiff.length > 1) {
      return concatClusters(byDiff, resolveCluster);
    }

    const byScored = groupByScore(ids, (id) => overall.get(id)!.scored);
    if (byScored.length > 1) {
      return concatClusters(byScored, resolveCluster);
    }

    const known = ids.filter((id) => lotteryIndex.has(id));
    if (known.length === ids.length) {
      return {
        order: [...ids].sort((a, b) => lotteryIndex.get(a)! - lotteryIndex.get(b)!),
        unresolved: [],
        lotteryClusters: [ids],
      };
    }

    return { order: ids, unresolved: [ids], lotteryClusters: [ids] };
  }

  const byPoints = groupByScore(teamIds, (id) => overall.get(id)!.points);
  const resolved = concatClusters(byPoints, resolveCluster);
  const unresolvedLookup = new Map<PairId, PairId[]>();
  for (const cluster of resolved.unresolved) {
    for (const id of cluster) {
      unresolvedLookup.set(id, cluster);
    }
  }
  const lotteryLookup = new Map<PairId, PairId[]>();
  for (const cluster of resolved.lotteryClusters) {
    for (const id of cluster) {
      lotteryLookup.set(id, cluster);
    }
  }

  return resolved.order.map((id, index) => {
    const cluster = lotteryLookup.get(id) ?? [];
    const pending = (unresolvedLookup.get(id) ?? []).length > 1;
    return {
      ...overall.get(id)!,
      rank: index + 1,
      needsLottery: pending,
      resolvedByLottery: cluster.length > 1 && !pending,
      lotteryTiedWith: cluster,
    };
  });
}

export function uniquePlace(ranked: RankedTeam[], place: number): PairId | null {
  const team = ranked.find((row) => row.rank === place);
  if (!team || team.needsLottery) return null;
  return team.id;
}
