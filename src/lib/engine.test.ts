import { describe, expect, it } from "vitest";
import { GROUP_MATCHES, GROUP_PAIRS, SERIES_MATCHES } from "./catalog";
import {
  deriveTournament,
  emptyState,
  parseImportedState,
  withLottery,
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
  margin: [number, number] = [40, 15],
): TournamentState {
  let next = state;
  for (const match of matches) {
    const side = winner(match.homeRef, match.awayRef);
    next = fill(next, match.id, side === "home" ? margin[0] : margin[1], side === "away" ? margin[0] : margin[1]);
  }
  return next;
}

const STRENGTH: Record<string, number> = {
  p7: 4, p2: 3, p11: 2, p5: 1,
  p1: 4, p9: 3, p4: 2, p12: 1,
  p8: 4, p3: 3, p10: 2, p6: 1,
};

function byStrength(home: string, away: string): "home" | "away" {
  return STRENGTH[home]! > STRENGTH[away]! ? "home" : "away";
}

describe("fase de grupos y llaves", () => {
  it("no propaga la Semifinal 1 hasta tener 1° A y Mejor 2°", () => {
    let state = emptyState();
    const groupA = GROUP_MATCHES.filter((match) => match.poolId === "A");
    state = fill(state, groupA[0]!.id, 40, 10);
    const view = deriveTournament(state);
    expect(view.groups.A.played).toBe(1);
    expect(view.groups.A.first).toBeNull();
    expect(view.slots["1A"]).toBeUndefined();
    expect(view.series.SF1.homeId).toBeNull();
    expect(view.series.SF1.awayId).toBeNull();
  });

  it("clasifica 1° A/B/C y el Mejor 2° hacia las llaves de semifinal", () => {
    let state = completeRoundRobin(emptyState(), GROUP_MATCHES, byStrength);
    state = fill(state, "gA-r2-p2-p5", 50, 8);

    const view = deriveTournament(state);
    expect(view.groups.A.first).toBe("p7");
    expect(view.groups.A.second).toBe("p2");
    expect(view.groups.B.first).toBe("p1");
    expect(view.groups.B.second).toBe("p9");
    expect(view.groups.C.first).toBe("p8");
    expect(view.groups.C.second).toBe("p3");
    expect(view.bestSecond.id).toBe("p2");
    expect(view.series.SF1.homeId).toBe("p7");
    expect(view.series.SF1.awayId).toBe("p2");
    expect(view.series.SF2.homeId).toBe("p1");
    expect(view.series.SF2.awayId).toBe("p8");
    expect(view.requiredPlayed).toBe(18);
    expect(view.requiredTotal).toBe(24);
  });

  it("deja el Mejor 2° en sorteo si los tres segundos empatan", () => {
    const view = deriveTournament(completeRoundRobin(emptyState(), GROUP_MATCHES, byStrength));
    expect(view.bestSecond.needsLottery).toBe(true);
    expect(view.bestSecond.id).toBeNull();
    expect(view.series.SF1.homeId).toBe("p7");
    expect(view.series.SF1.awayId).toBeNull();
  });

  it("resuelve una serie ida y vuelta por el total y no tiene tercer puesto", () => {
    let state = completeRoundRobin(emptyState(), GROUP_MATCHES, byStrength);
    state = fill(state, "gA-r2-p2-p5", 50, 8);
    state = fill(state, "sf1-ida", 40, 22);
    state = fill(state, "sf1-vuelta", 30, 40);
    state = fill(state, "sf2-ida", 20, 40);
    state = fill(state, "sf2-vuelta", 40, 18);

    const view = deriveTournament(state);
    expect(view.series.SF1.homeTotal).toBe(80);
    expect(view.series.SF1.awayTotal).toBe(52);
    expect(view.series.SF1.winnerId).toBe("p7");
    expect(view.series.SF2.winnerId).toBe("p8");
    expect(view.series.FINAL.homeId).toBe("p7");
    expect(view.series.FINAL.awayId).toBe("p8");
    expect(view.podium.first).toBeNull();
    expect(SERIES_MATCHES.some((match) => match.id.startsWith("third-"))).toBe(false);
  });

  it("define campeón y subcampeón al completar la Gran Final", () => {
    let state = completeRoundRobin(emptyState(), GROUP_MATCHES, byStrength);
    state = fill(state, "gA-r2-p2-p5", 50, 8);
    state = fill(state, "sf1-ida", 40, 22);
    state = fill(state, "sf1-vuelta", 30, 40);
    state = fill(state, "sf2-ida", 20, 40);
    state = fill(state, "sf2-vuelta", 40, 18);
    state = fill(state, "final-ida", 40, 25);
    state = fill(state, "final-vuelta", 18, 40);

    const view = deriveTournament(state);
    expect(view.series.FINAL.homeTotal).toBe(80);
    expect(view.series.FINAL.awayTotal).toBe(43);
    expect(view.podium.first).toBe("p7");
    expect(view.podium.second).toBe("p8");
    expect(view.requiredPlayed).toBe(24);
  });

  it("limpia las series si cambia un clasificado de grupos", () => {
    let state = completeRoundRobin(emptyState(), GROUP_MATCHES, byStrength);
    state = fill(state, "gA-r2-p2-p5", 50, 8);
    state = fill(state, "sf1-ida", 40, 11);
    expect(deriveTournament(state).series.SF1.played).toBe(1);

    const upset = GROUP_MATCHES.find(
      (match) => match.poolId === "A" && match.homeRef === "p2" && match.awayRef === "p11",
    )!;
    state = fill(state, upset.id, 10, 40);
    const view = deriveTournament(state);
    expect(view.series.SF1.played).toBe(0);
    expect(view.series.FINAL.played).toBe(0);
  });

  it("desempata una serie con total igual mediante sorteo", () => {
    let state = completeRoundRobin(emptyState(), GROUP_MATCHES, byStrength);
    state = fill(state, "gA-r2-p2-p5", 50, 8);
    state = fill(state, "sf1-ida", 40, 30);
    state = fill(state, "sf1-vuelta", 40, 30);

    let view = deriveTournament(state);
    expect(view.series.SF1.homeTotal).toBe(70);
    expect(view.series.SF1.awayTotal).toBe(70);
    expect(view.series.SF1.needsLottery).toBe(true);
    expect(view.series.SF1.winnerId).toBeNull();

    state = withLottery(state, "SF1", ["p2", "p7"]);
    view = deriveTournament(state);
    expect(view.series.SF1.winnerId).toBe("p2");
    expect(view.series.SF1.lotteryResolved).toBe(true);
    expect(view.series.FINAL.homeId).toBe("p2");
  });

  it("mantiene el sorteo de grupos editable y propaga el 1° A tras dos movimientos", () => {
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
    expect(view.groups.A.needsLottery).toBe(true);
    const cluster = view.groups.A.lotteryClusters[0]!;
    expect(cluster).toEqual(["p7", "p2", "p11"]);

    const afterFirst = moveOrder(cluster, 2, -1);
    state = withLottery(state, "A", afterFirst);
    view = deriveTournament(state);
    expect(view.groups.A.lotteryResolved).toBe(true);
    expect(view.groups.A.lotteryClusters[0]).toEqual(["p7", "p2", "p11"]);
    expect(view.groups.A.first).toBe("p7");
    expect(view.slots["1A"]).toBe("p7");
    expect(view.series.SF1.homeId).toBe("p7");

    const afterSecond = moveOrder(afterFirst, 1, -1);
    state = withLottery(state, "A", afterSecond);
    view = deriveTournament(state);
    expect(view.groups.A.first).toBe("p11");
    expect(view.groups.A.second).toBe("p7");
    expect(view.slots["1A"]).toBe("p11");
    expect(view.series.SF1.homeId).toBe("p11");
  });

  it("ignora marcadores viejos del tercer puesto al importar", () => {
    const parsed = parseImportedState({
      version: 1,
      scores: {
        "gA-r1-p7-p2": { home: 40, away: 12 },
        "third-2SF1-2SF2": { home: 21, away: 40 },
      },
      lottery: { A: ["p7", "p2"] },
      updatedAt: "2026-01-01T00:00:00.000Z",
    });
    expect(parsed?.scores["gA-r1-p7-p2"]).toEqual({ home: 40, away: 12 });
    expect(parsed?.scores["third-2SF1-2SF2"]).toBeUndefined();
    expect(GROUP_PAIRS.A).toEqual(["p7", "p2", "p11", "p5"]);
  });
});
