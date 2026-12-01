import { describe, expect, it } from "vitest";
import { GROUP_MATCHES, GROUP_PAIRS, SEMI_MATCHES } from "./catalog";
import {
  deriveTournament,
  emptyState,
  parseImportedState,
  withLottery,
  withThirdPlaceEnabled,
  withUpdatedScore,
} from "./engine";
import type { PairId, TournamentState } from "./types";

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

const GROUP_STRENGTH: Record<string, number> = {
  p7: 4, p2: 3, p11: 2, p5: 1,
  p1: 4, p9: 3, p4: 2, p12: 1,
  p8: 4, p3: 3, p10: 2, p6: 1,
};

function byGroupStrength(home: string, away: string): "home" | "away" {
  return GROUP_STRENGTH[home]! > GROUP_STRENGTH[away]! ? "home" : "away";
}

const SLOT_MAP: Record<string, PairId> = {
  "1A": "p7",
  "2B": "p9",
  "1B": "p1",
  "1C": "p8",
  "2A": "p2",
  "2C": "p3",
};

describe("fase de grupos", () => {
  it("tiene 18 partidas y no clasifica hasta completar los 6 de cada grupo", () => {
    let state = emptyState();
    const groupA = GROUP_MATCHES.filter((match) => match.poolId === "A");
    expect(GROUP_MATCHES).toHaveLength(18);
    expect(groupA).toHaveLength(6);
    state = fill(state, groupA[0]!.id, 40, 10);
    const view = deriveTournament(state);
    expect(view.groups.A.played).toBe(1);
    expect(view.groups.A.first).toBeNull();
    expect(view.slots["1A"]).toBeUndefined();
    expect(view.semifinals.SF1.teamIds[0]).toBeNull();
    expect(view.requiredTotal).toBe(25);
  });

  it("clasifica las 6 parejas (1.° y 2.° de A, B y C) y arma el cruce exacto", () => {
    const state = completeRoundRobin(emptyState(), GROUP_MATCHES, byGroupStrength);
    const view = deriveTournament(state);

    expect(view.groups.A.first).toBe("p7");
    expect(view.groups.A.second).toBe("p2");
    expect(view.groups.B.first).toBe("p1");
    expect(view.groups.B.second).toBe("p9");
    expect(view.groups.C.first).toBe("p8");
    expect(view.groups.C.second).toBe("p3");

    expect(view.semifinals.SF1.teamIds).toEqual(["p7", "p9", "p1"]);
    expect(view.semifinals.SF2.teamIds).toEqual(["p8", "p2", "p3"]);
    expect(view.semifinals.SF1.placeholders).toEqual(["1A", "2B", "1B"]);
    expect(view.semifinals.SF2.placeholders).toEqual(["1C", "2A", "2C"]);
    expect(view.semifinals.SF1.matches).toHaveLength(3);
    expect(view.semifinals.SF2.matches).toHaveLength(3);
    expect(view.requiredPlayed).toBe(18);
  });
});

describe("semifinales triangulares y gran final", () => {
  const playoffStrength: Record<string, number> = {
    p7: 8, p2: 6, p11: 2, p5: 1,
    p1: 5, p9: 3, p4: 2, p12: 1,
    p8: 8, p3: 4, p10: 2, p6: 1,
  };

  function fillPlayoffs(state: TournamentState): TournamentState {
    let next = completeRoundRobin(state, GROUP_MATCHES, (home, away) =>
      playoffStrength[home]! > playoffStrength[away]! ? "home" : "away",
    );
    next = completeRoundRobin(next, SEMI_MATCHES, (home, away) => {
      const homePair = SLOT_MAP[home] ?? home;
      const awayPair = SLOT_MAP[away] ?? away;
      return playoffStrength[homePair]! > playoffStrength[awayPair]! ? "home" : "away";
    });
    return next;
  }

  it("clasifica el 1.° de cada triangular a la Gran Final y el 2.° al tercer puesto", () => {
    const view = deriveTournament(fillPlayoffs(emptyState()));
    expect(view.semifinals.SF1.first).toBe("p7");
    expect(view.semifinals.SF1.second).toBe("p1");
    expect(view.semifinals.SF2.first).toBe("p8");
    expect(view.semifinals.SF2.second).toBe("p2");
    expect(view.final.homeId).toBe("p7");
    expect(view.final.awayId).toBe("p8");
    expect(view.third.homeId).toBe("p1");
    expect(view.third.awayId).toBe("p2");
    expect(view.final.stage).toBe("final");
    expect(view.requiredPlayed).toBe(24);
  });

  it("define campeones con una sola partida de Gran Final", () => {
    let state = fillPlayoffs(emptyState());
    state = fill(state, "final-1SF1-1SF2", 40, 28);
    const view = deriveTournament(state);
    expect(view.podium.first).toBe("p7");
    expect(view.podium.second).toBe("p8");
    expect(view.podium.third).toBeNull();
    expect(view.requiredPlayed).toBe(25);
    expect(view.requiredTotal).toBe(25);
    expect(view.optionalPlayed).toBe(0);
    expect(view.thirdPlaceEnabled).toBe(false);
  });

  it("activa el 3.° puesto opcional y lo desactiva limpiando el marcador", () => {
    let state = fillPlayoffs(emptyState());
    state = fill(state, "final-1SF1-1SF2", 40, 28);
    expect(deriveTournament(state).thirdPlaceEnabled).toBe(false);

    state = withThirdPlaceEnabled(state, true);
    state = fill(state, "third-2SF1-2SF2", 21, 40);
    let view = deriveTournament(state);
    expect(view.thirdPlaceEnabled).toBe(true);
    expect(view.podium.third).toBe("p2");
    expect(view.optionalPlayed).toBe(1);
    expect(view.requiredPlayed).toBe(26);
    expect(view.requiredTotal).toBe(26);

    state = withThirdPlaceEnabled(state, false);
    view = deriveTournament(state);
    expect(view.thirdPlaceEnabled).toBe(false);
    expect(view.third.complete).toBe(false);
    expect(view.podium.third).toBeNull();
    expect(view.optionalPlayed).toBe(0);
    expect(view.final.complete).toBe(true);
  });

  describe("contador de partidas con 3.° puesto", () => {
    it("cuenta 25 / 25 cuando el 3.° puesto está apagado", () => {
      let state = fillPlayoffs(emptyState());
      state = fill(state, "final-1SF1-1SF2", 40, 28);
      const view = deriveTournament(state);
      expect(view.thirdPlaceEnabled).toBe(false);
      expect(view.requiredPlayed).toBe(25);
      expect(view.requiredTotal).toBe(25);
    });

    it("cuenta 25 / 26 al activar el 3.° puesto sin jugarlo", () => {
      let state = fillPlayoffs(emptyState());
      state = fill(state, "final-1SF1-1SF2", 40, 28);
      state = withThirdPlaceEnabled(state, true);
      const view = deriveTournament(state);
      expect(view.thirdPlaceEnabled).toBe(true);
      expect(view.optionalPlayed).toBe(0);
      expect(view.requiredPlayed).toBe(25);
      expect(view.requiredTotal).toBe(26);
    });

    it("cuenta 26 / 26 cuando también se juega el 3.° puesto", () => {
      let state = fillPlayoffs(emptyState());
      state = fill(state, "final-1SF1-1SF2", 40, 28);
      state = withThirdPlaceEnabled(state, true);
      state = fill(state, "third-2SF1-2SF2", 21, 40);
      const view = deriveTournament(state);
      expect(view.thirdPlaceEnabled).toBe(true);
      expect(view.optionalPlayed).toBe(1);
      expect(view.requiredPlayed).toBe(26);
      expect(view.requiredTotal).toBe(26);
    });
  });

  it("limpia semifinales si cambia un clasificado de fase de grupos", () => {
    let state = completeRoundRobin(emptyState(), GROUP_MATCHES, byGroupStrength);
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
});

describe("desempate por los 4 criterios", () => {
  it("resuelve un triple empate de grupos con sorteo editable", () => {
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
    expect(view.groups.A.first).toBeNull();
    expect(view.groups.A.ranked.slice(0, 3).every((row) => row.points === 4 && row.scored === 110 && row.diff === 20)).toBe(true);
    const cluster = view.groups.A.lotteryClusters[0]!;
    expect(cluster).toEqual(["p7", "p2", "p11"]);

    const afterFirst = moveOrder(cluster, 2, -1);
    state = withLottery(state, "A", afterFirst);
    view = deriveTournament(state);
    expect(view.groups.A.lotteryResolved).toBe(true);
    expect(view.groups.A.first).toBe("p7");
    expect(view.groups.A.second).toBe("p11");
    expect(view.semifinals.SF1.teamIds[0]).toBe("p7");
    expect(view.semifinals.SF2.teamIds[1]).toBe("p11");

    const afterSecond = moveOrder(afterFirst, 1, -1);
    state = withLottery(state, "A", afterSecond);
    view = deriveTournament(state);
    expect(view.groups.A.first).toBe("p11");
    expect(view.groups.A.second).toBe("p7");
    expect(view.semifinals.SF1.teamIds[0]).toBe("p11");
    expect(view.semifinals.SF2.teamIds[1]).toBe("p7");
  });

  it("resuelve un ciclo de semifinal por sorteo y lo deja reordenable", () => {
    let state = completeRoundRobin(emptyState(), GROUP_MATCHES, byGroupStrength);
    const sfMatches = SEMI_MATCHES.filter((match) => match.poolId === "SF1");
    const m1 = sfMatches.find((match) => match.homeRef === "1A" && match.awayRef === "2B")!;
    const m2 = sfMatches.find((match) => match.homeRef === "1A" && match.awayRef === "1B")!;
    const m3 = sfMatches.find((match) => match.homeRef === "2B" && match.awayRef === "1B")!;
    state = fill(state, m1.id, 40, 20);
    state = fill(state, m2.id, 20, 40);
    state = fill(state, m3.id, 40, 20);

    let view = deriveTournament(state);
    expect(view.semifinals.SF1.needsLottery).toBe(true);
    expect(view.semifinals.SF1.ranked.every((row) => row.points === 2 && row.diff === 0 && row.scored === 60)).toBe(true);
    expect(view.final.homeId).toBeNull();

    state = withLottery(state, "SF1", ["p1", "p7", "p9"]);
    view = deriveTournament(state);
    expect(view.semifinals.SF1.first).toBe("p1");
    expect(view.semifinals.SF1.second).toBe("p7");
    expect(view.final.homeId).toBe("p1");
    expect(view.semifinals.SF1.lotteryResolved).toBe(true);

    state = withLottery(state, "SF1", ["p9", "p1", "p7"]);
    view = deriveTournament(state);
    expect(view.semifinals.SF1.first).toBe("p9");
    expect(view.semifinals.SF1.second).toBe("p1");
    expect(view.final.homeId).toBe("p9");
    expect(view.third.homeId).toBe("p1");
  });
});

describe("hidratación de estados heredados", () => {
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
    expect(parsed?.thirdPlaceEnabled).toBe(false);
    expect(GROUP_PAIRS.A).toEqual(["p7", "p2", "p11", "p5"]);
  });

  it("descarta series ida/vuelta y sorteos incompatibles sin lanzar", () => {
    const payload = {
      version: 1 as const,
      scores: {
        "gA-r1-p7-p2": { home: 40, away: 12 },
        "sf1-ida": { home: 40, away: 18 },
        "sf1-vuelta": { home: 22, away: 40 },
        "sf2-ida": { home: 10, away: 40 },
        "final-ida": { home: 40, away: 21 },
        "final-vuelta": { home: 18, away: 40 },
        "sf1-r1-1A-2B": { home: 40, away: 20 },
      },
      lottery: {
        A: ["p7", "p2"],
        BEST2: ["p2", "p9", "p3"],
        FINAL: ["p7", "p8"],
        SF1: ["p7", "p9", "p1"],
      },
      thirdPlaceEnabled: true,
      updatedAt: "2026-01-01T00:00:00.000Z",
    };

    expect(() => parseImportedState(payload)).not.toThrow();
    const parsed = parseImportedState(payload);
    expect(parsed).not.toBeNull();
    expect(parsed?.scores["gA-r1-p7-p2"]).toEqual({ home: 40, away: 12 });
    expect(parsed?.scores["sf1-r1-1A-2B"]).toEqual({ home: 40, away: 20 });
    expect(parsed?.scores["sf1-ida"]).toBeUndefined();
    expect(parsed?.scores["final-vuelta"]).toBeUndefined();
    expect(parsed?.lottery.A).toEqual(["p7", "p2"]);
    expect(parsed?.lottery.SF1).toEqual(["p7", "p9", "p1"]);
    expect((parsed?.lottery as Record<string, unknown>).BEST2).toBeUndefined();
    expect((parsed?.lottery as Record<string, unknown>).FINAL).toBeUndefined();
    expect(parsed?.thirdPlaceEnabled).toBe(true);

    expect(() => deriveTournament(parsed!)).not.toThrow();
    const view = deriveTournament(parsed!);
    expect(view.groups.A.played).toBe(1);
    expect(view.semifinals.SF1.teamIds[0]).toBeNull();
    expect(view.final.complete).toBe(false);
  });

  it("no rompe la UI si el JSON trae campos sucios o marcadores incompletos", () => {
    const dirty = {
      version: 1,
      scores: {
        "gB-r1-p1-p9": { home: 40, away: null },
        extra: "no-match",
        "sf2-ida": { home: "40", away: 12 },
      },
      lottery: { BEST2: "p2", A: ["p7"] },
      unknown: { nested: true },
    };
    expect(() => parseImportedState(dirty)).not.toThrow();
    const parsed = parseImportedState(dirty);
    expect(parsed?.scores["gB-r1-p1-p9"]).toEqual({ home: 40, away: null });
    expect(parsed?.scores.extra).toBeUndefined();
    expect(parsed?.lottery.A).toEqual(["p7"]);
    expect(() => deriveTournament(parsed ?? emptyState())).not.toThrow();
  });
});
