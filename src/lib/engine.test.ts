import { describe, expect, it } from "vitest";
import { GROUP_MATCHES, GROUP_PAIRS, SEMI_MATCHES } from "./catalog";
import {
  deriveTournament,
  emptyState,
  parseImportedState,
  withLottery,
  withUpdatedScore,
} from "./engine";
import type { MatchScore, PairId, TournamentState } from "./types";

function fill(state: TournamentState, id: string, home: number, away: number): TournamentState {
  return withUpdatedScore(state, id, { home, away });
}

function completeRoundRobin(
  state: TournamentState,
  matches: { id: string; homeRef: string; awayRef: string }[],
  winner: (home: string, away: string) => "home" | "away",
): TournamentState {
  let next = state;
  for (const match of matches) {
    const side = winner(match.homeRef, match.awayRef);
    next = fill(next, match.id, side === "home" ? 40 : 15, side === "away" ? 40 : 15);
  }
  return next;
}

describe("clasificación automática", () => {
  it("no propaga semifinales hasta completar los 6 partidos del grupo", () => {
    let state = emptyState();
    const groupA = GROUP_MATCHES.filter((match) => match.poolId === "A");
    state = fill(state, groupA[0]!.id, 40, 10);
    const view = deriveTournament(state);
    expect(view.groups.A.played).toBe(1);
    expect(view.groups.A.first).toBeNull();
    expect(view.slots["1A"]).toBeUndefined();
    expect(view.semifinals.SF1.teamIds[0]).toBeNull();
  });

  it("clasifica 1.° y 2.° de cada grupo y arma el cruce exacto de semifinales", () => {
    let state = emptyState();

    const winners: Record<string, PairId> = {
      A: "p7",
      A2: "p2",
      B: "p1",
      B2: "p9",
      C: "p8",
      C2: "p3",
    };

    const strength: Record<PairId, number> = {
      p7: 4, p2: 3, p11: 2, p5: 1,
      p1: 4, p9: 3, p4: 2, p12: 1,
      p8: 4, p3: 3, p10: 2, p6: 1,
    };

    state = completeRoundRobin(state, GROUP_MATCHES, (home, away) =>
      strength[home as PairId] > strength[away as PairId] ? "home" : "away",
    );

    const view = deriveTournament(state);
    expect(view.groups.A.first).toBe(winners.A);
    expect(view.groups.A.second).toBe(winners.A2);
    expect(view.groups.B.first).toBe(winners.B);
    expect(view.groups.B.second).toBe(winners.B2);
    expect(view.groups.C.first).toBe(winners.C);
    expect(view.groups.C.second).toBe(winners.C2);

    expect(view.semifinals.SF1.teamIds).toEqual([winners.A, winners.B2, winners.B]);
    expect(view.semifinals.SF2.teamIds).toEqual([winners.C, winners.A2, winners.C2]);
    expect(view.requiredPlayed).toBe(18);
  });

  it("clasifica 1.° de cada semifinal a la Gran Final y 2.° al tercer puesto", () => {
    const strength: Record<string, number> = {
      p7: 8, p2: 6, p11: 2, p5: 1,
      p1: 5, p9: 3, p4: 2, p12: 1,
      p8: 8, p3: 4, p10: 2, p6: 1,
    };
    let state = completeRoundRobin(emptyState(), GROUP_MATCHES, (home, away) =>
      strength[home] > strength[away] ? "home" : "away",
    );
    state = completeRoundRobin(state, SEMI_MATCHES, (home, away) => {
      const homeId = home.startsWith("p") ? home : undefined;
      void homeId;
      const slotMap: Record<string, string> = {
        "1A": "p7",
        "2B": "p9",
        "1B": "p1",
        "1C": "p8",
        "2A": "p2",
        "2C": "p3",
      };
      const homePair = slotMap[home] ?? home;
      const awayPair = slotMap[away] ?? away;
      return strength[homePair] > strength[awayPair] ? "home" : "away";
    });

    const view = deriveTournament(state);
    expect(view.semifinals.SF1.first).toBe("p7");
    expect(view.semifinals.SF1.second).toBe("p1");
    expect(view.semifinals.SF2.first).toBe("p8");
    expect(view.semifinals.SF2.second).toBe("p2");
    expect(view.final.homeId).toBe("p7");
    expect(view.final.awayId).toBe("p8");
    expect(view.third.homeId).toBe("p1");
    expect(view.third.awayId).toBe("p2");
  });

  it("define campeones y subcampeones con premio al completar la final", () => {
    const strength: Record<string, number> = {
      p7: 8, p2: 6, p11: 2, p5: 1,
      p1: 5, p9: 3, p4: 2, p12: 1,
      p8: 7, p3: 4, p10: 2, p6: 1,
    };
    let state = completeRoundRobin(emptyState(), GROUP_MATCHES, (home, away) =>
      strength[home] > strength[away] ? "home" : "away",
    );
    const slotMap: Record<string, string> = {
      "1A": "p7", "2B": "p9", "1B": "p1", "1C": "p8", "2A": "p2", "2C": "p3",
    };
    state = completeRoundRobin(state, SEMI_MATCHES, (home, away) => {
      const homePair = slotMap[home] ?? home;
      const awayPair = slotMap[away] ?? away;
      return strength[homePair] > strength[awayPair] ? "home" : "away";
    });
    state = fill(state, "final-1SF1-1SF2", 40, 28);
    state = fill(state, "third-2SF1-2SF2", 21, 40);

    const view = deriveTournament(state);
    expect(view.podium.first).toBe("p7");
    expect(view.podium.second).toBe("p8");
    expect(view.podium.third).toBe("p2");
    expect(view.requiredPlayed).toBe(25);
    expect(view.optionalPlayed).toBe(1);
  });

  it("limpia semifinales si cambia un clasificado de fase de grupos", () => {
    const strength: Record<string, number> = {
      p7: 4, p2: 3, p11: 2, p5: 1,
      p1: 4, p9: 3, p4: 2, p12: 1,
      p8: 4, p3: 3, p10: 2, p6: 1,
    };
    let state = completeRoundRobin(emptyState(), GROUP_MATCHES, (home, away) =>
      strength[home] > strength[away] ? "home" : "away",
    );
    const firstSemi = SEMI_MATCHES[0]!;
    state = fill(state, firstSemi.id, 40, 11);
    expect(deriveTournament(state).semifinals.SF1.played).toBe(1);

    const upset = GROUP_MATCHES.find(
      (match) => match.poolId === "A" && match.homeRef === "p2" && match.awayRef === "p11",
    )!;
    state = fill(state, upset.id, 10, 40);
    const view = deriveTournament(state);
    expect(view.semifinals.SF1.played).toBe(0);
    expect(view.final.complete).toBe(false);
  });

  it("permite resolver un sorteo para clasificar", () => {
    let state = emptyState();
    const groupA = GROUP_MATCHES.filter((match) => match.poolId === "A");
    // Perfect cycle among first three, fourth always loses — still not a 3-way on 4 teams.
    // Force a 2-way tie on 1st by giving p7 and p2 identical records.
    for (const match of groupA) {
      const ids = [match.homeRef, match.awayRef].sort().join("-");
      const scores: Record<string, MatchScore> = {
        "p2-p7": { home: match.homeRef === "p7" ? 40 : 20, away: match.homeRef === "p7" ? 20 : 40 },
      };
      void ids;
      void scores;
    }
    // Manual: p7 beats p11, p5; p2 beats p11, p5; p7 vs p2 40-20; p11 vs p5 40-10
    // Then p7 6 pts, p2 4 pts — not a tie.
    // Make p7 vs p2 a win for p2, and each split the rest equally... 
    // p7: beat p11 and p5, lose to p2 → 4 pts
    // p2: beat p7 and p5, lose to p11 → 4 pts
    // H2H: p2 beat p7 so p2 is 1st. That's resolved without lottery.

    // True lottery: p7 vs p2 identical everything.
    // Impossible with a played H2H unless they didn't play — they always play in round robin.
    // Lottery happens in 3-way cycle of a semifinal (3 teams).
    const sfMatches = SEMI_MATCHES.filter((match) => match.poolId === "SF1");
    // First fill groups so SF slots exist
    const gStrength: Record<string, number> = {
      p7: 4, p2: 3, p11: 2, p5: 1, p1: 4, p9: 3, p4: 2, p12: 1, p8: 4, p3: 3, p10: 2, p6: 1,
    };
    state = completeRoundRobin(emptyState(), GROUP_MATCHES, (home, away) =>
      gStrength[home] > gStrength[away] ? "home" : "away",
    );
    state = completeRoundRobin(state, sfMatches, () => "home");
    // That won't be a cycle. Build a cycle: 1A(p7) vs 2B(p9) 40-20, 1A vs 1B(p1) 20-40, 2B vs 1B 40-20
    // p7: win vs p9, lose vs p1
    // p9: lose vs p7, win vs p1
    // p1: win vs p7, lose vs p9
    const m1 = sfMatches.find((m) => m.homeRef === "1A" && m.awayRef === "2B")!;
    const m2 = sfMatches.find((m) => m.homeRef === "1A" && m.awayRef === "1B")!;
    const m3 = sfMatches.find((m) => m.homeRef === "2B" && m.awayRef === "1B")!;
    state = fill(state, m1.id, 40, 20);
    state = fill(state, m2.id, 20, 40);
    state = fill(state, m3.id, 40, 20);

    let view = deriveTournament(state);
    expect(view.semifinals.SF1.needsLottery).toBe(true);
    expect(view.final.homeId).toBeNull();

    state = withLottery(state, "SF1", ["p1", "p7", "p9"]);
    view = deriveTournament(state);
    expect(view.semifinals.SF1.first).toBe("p1");
    expect(view.semifinals.SF1.second).toBe("p7");
    expect(view.final.homeId).toBe("p1");
    expect(view.semifinals.SF1.lotteryResolved).toBe(true);
    expect(view.semifinals.SF1.lotteryClusters[0]?.sort()).toEqual(["p1", "p7", "p9"].sort());
  });

  it("mantiene el sorteo editable y propaga tras dos movimientos en un triple empate", () => {
    function moveOrder(order: PairId[], index: number, direction: -1 | 1): PairId[] {
      const next = [...order];
      const target = index + direction;
      [next[index], next[target]] = [next[target]!, next[index]!];
      return next;
    }

    let state = emptyState();
    const scores: Array<[string, number, number]> = [
      ["gA-r1-p7-p2", 40, 30],
      ["gA-r1-p11-p5", 40, 20],
      ["gA-r2-p7-p11", 30, 40],
      ["gA-r2-p2-p5", 40, 20],
      ["gA-r3-p7-p5", 40, 20],
      ["gA-r3-p2-p11", 40, 30],
    ];
    for (const [id, home, away] of scores) {
      state = fill(state, id, home, away);
    }

    let view = deriveTournament(state);
    expect(view.groups.A.played).toBe(6);
    expect(view.groups.A.needsLottery).toBe(true);
    expect(view.groups.A.lotteryResolved).toBe(false);
    expect(view.groups.A.first).toBeNull();
    expect(view.groups.A.second).toBeNull();
    expect(view.slots["1A"]).toBeUndefined();
    expect(view.groups.A.ranked.slice(0, 3).every((row) => row.points === 4 && row.scored === 110 && row.diff === 20)).toBe(true);
    const cluster = view.groups.A.lotteryClusters[0]!;
    expect(cluster).toEqual(["p7", "p2", "p11"]);

    const afterFirst = moveOrder(cluster, 2, -1);
    expect(afterFirst).toEqual(["p7", "p11", "p2"]);
    state = withLottery(state, "A", afterFirst);
    view = deriveTournament(state);
    expect(view.groups.A.lotteryClusters[0]).toEqual(["p7", "p2", "p11"]);
    expect(view.groups.A.lotteryResolved).toBe(true);
    expect(view.groups.A.needsLottery).toBe(false);
    expect(view.groups.A.ranked.slice(0, 3).map((row) => row.id)).toEqual(["p7", "p11", "p2"]);
    expect(view.groups.A.first).toBe("p7");
    expect(view.groups.A.second).toBe("p11");
    expect(view.slots["1A"]).toBe("p7");
    expect(view.slots["2A"]).toBe("p11");
    expect(view.semifinals.SF1.teamIds[0]).toBe("p7");
    expect(view.semifinals.SF2.teamIds[1]).toBe("p11");

    const afterSecond = moveOrder(afterFirst, 1, -1);
    expect(afterSecond).toEqual(["p11", "p7", "p2"]);
    state = withLottery(state, "A", afterSecond);
    view = deriveTournament(state);
    expect(view.groups.A.lotteryClusters.length).toBe(1);
    expect(view.groups.A.lotteryResolved).toBe(true);
    expect(view.groups.A.ranked.slice(0, 3).map((row) => row.id)).toEqual(["p11", "p7", "p2"]);
    expect(view.groups.A.first).toBe("p11");
    expect(view.groups.A.second).toBe("p7");
    expect(view.slots["1A"]).toBe("p11");
    expect(view.slots["2A"]).toBe("p7");
    expect(view.semifinals.SF1.teamIds[0]).toBe("p11");
    expect(view.semifinals.SF2.teamIds[1]).toBe("p7");
  });
});

describe("importación JSON", () => {
  it("rechaza payloads inválidos y acepta el estado v1", () => {
    expect(parseImportedState(null)).toBeNull();
    expect(parseImportedState({ version: 2, scores: {} })).toBeNull();
    const parsed = parseImportedState({
      version: 1,
      scores: { "gA-r1-p7-p2": { home: 40, away: 12 } },
      lottery: { A: ["p7", "p2"] },
      updatedAt: "2026-01-01T00:00:00.000Z",
    });
    expect(parsed?.scores["gA-r1-p7-p2"]).toEqual({ home: 40, away: 12 });
    expect(GROUP_PAIRS.A).toEqual(["p7", "p2", "p11", "p5"]);
  });
});
