import { describe, expect, it } from "vitest";
import { GROUP_MATCHES, SEMI_MATCHES } from "./catalog";
import { emptyState, withLottery, withThirdPlaceEnabled, withUpdatedScore } from "./engine";
import {
  getActiveTournamentStage,
  getOrderedSections,
} from "./tournament";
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

const PLAYOFF_STRENGTH: Record<string, number> = {
  p7: 8, p2: 6, p11: 2, p5: 1,
  p1: 5, p9: 3, p4: 2, p12: 1,
  p8: 8, p3: 4, p10: 2, p6: 1,
};

function completeGroups(state: TournamentState = emptyState()): TournamentState {
  return completeRoundRobin(state, GROUP_MATCHES, byGroupStrength);
}

function completeSemis(state: TournamentState): TournamentState {
  return completeRoundRobin(state, SEMI_MATCHES, (home, away) => {
    const homePair = SLOT_MAP[home] ?? home;
    const awayPair = SLOT_MAP[away] ?? away;
    return PLAYOFF_STRENGTH[homePair]! > PLAYOFF_STRENGTH[awayPair]! ? "home" : "away";
  });
}

function completeGroupsAndSemis(): TournamentState {
  return completeSemis(completeRoundRobin(emptyState(), GROUP_MATCHES, (home, away) =>
    PLAYOFF_STRENGTH[home]! > PLAYOFF_STRENGTH[away]! ? "home" : "away",
  ));
}

function groupsWithPendingLottery(): TournamentState {
  let state = emptyState();
  const groupA = [
    ["gA-r1-p7-p2", 40, 30],
    ["gA-r1-p11-p5", 40, 20],
    ["gA-r2-p7-p11", 30, 40],
    ["gA-r2-p2-p5", 40, 20],
    ["gA-r3-p7-p5", 40, 20],
    ["gA-r3-p2-p11", 40, 30],
  ] as const;
  for (const [id, home, away] of groupA) {
    state = fill(state, id, home, away);
  }
  const rest = GROUP_MATCHES.filter((match) => match.poolId !== "A");
  return completeRoundRobin(state, rest, byGroupStrength);
}

function semisWithPendingLottery(): TournamentState {
  let state = completeGroups();
  const sf1 = SEMI_MATCHES.filter((match) => match.poolId === "SF1");
  const m1 = sf1.find((match) => match.homeRef === "1A" && match.awayRef === "2B")!;
  const m2 = sf1.find((match) => match.homeRef === "1A" && match.awayRef === "1B")!;
  const m3 = sf1.find((match) => match.homeRef === "2B" && match.awayRef === "1B")!;
  state = fill(state, m1.id, 40, 20);
  state = fill(state, m2.id, 20, 40);
  state = fill(state, m3.id, 40, 20);

  const sf2 = SEMI_MATCHES.filter((match) => match.poolId === "SF2");
  return completeRoundRobin(state, sf2, (home, away) => {
    const homePair = SLOT_MAP[home] ?? home;
    const awayPair = SLOT_MAP[away] ?? away;
    return PLAYOFF_STRENGTH[homePair]! > PLAYOFF_STRENGTH[awayPair]! ? "home" : "away";
  });
}

describe("getActiveTournamentStage", () => {
  it("empieza en groups y permanece ahí con partidas de grupos incompletas", () => {
    expect(getActiveTournamentStage(emptyState())).toBe("groups");
    const groupA = GROUP_MATCHES.filter((match) => match.poolId === "A");
    const partial = fill(emptyState(), groupA[0]!.id, 40, 10);
    expect(getActiveTournamentStage(partial)).toBe("groups");
    expect(getOrderedSections(partial)).toEqual(["groups", "playoffs", "podium"]);
  });

  it("sigue en groups si las 18 partidas están jugadas pero hay sorteo pendiente", () => {
    const state = groupsWithPendingLottery();
    expect(getActiveTournamentStage(state)).toBe("groups");
    expect(getOrderedSections(state)).toEqual(["groups", "playoffs", "podium"]);
  });

  it("pasa a semifinals al completar grupos y resolver el sorteo pendiente", () => {
    let state = groupsWithPendingLottery();
    expect(getActiveTournamentStage(state)).toBe("groups");

    state = withLottery(state, "A", ["p7", "p2", "p11"]);
    expect(getActiveTournamentStage(state)).toBe("semifinals");
    expect(getOrderedSections(state)).toEqual(["playoffs", "groups", "podium"]);
  });

  it("pasa de groups a semifinals al completar las 18 partidas sin desempate", () => {
    const state = completeGroups();
    expect(getActiveTournamentStage(state)).toBe("semifinals");
    expect(getOrderedSections(state)).toEqual(["playoffs", "groups", "podium"]);
  });

  it("permanece en semifinals mientras faltan partidas o hay sorteo pendiente", () => {
    const groupsDone = completeGroups();
    const firstSemi = SEMI_MATCHES[0]!;
    const partialSemis = fill(groupsDone, firstSemi.id, 40, 11);
    expect(getActiveTournamentStage(partialSemis)).toBe("semifinals");

    const lotteryPending = semisWithPendingLottery();
    expect(getActiveTournamentStage(lotteryPending)).toBe("semifinals");
    expect(getOrderedSections(lotteryPending)).toEqual(["playoffs", "groups", "podium"]);
  });

  it("pasa a final al completar las 6 semifinales y resolver el sorteo", () => {
    let state = semisWithPendingLottery();
    expect(getActiveTournamentStage(state)).toBe("semifinals");

    state = withLottery(state, "SF1", ["p1", "p7", "p9"]);
    expect(getActiveTournamentStage(state)).toBe("final");
    expect(getOrderedSections(state)).toEqual(["grandFinal", "playoffs", "groups", "podium"]);
  });

  it("pasa de semifinals a final al completar ambos triangulares sin desempate", () => {
    const state = completeGroupsAndSemis();
    expect(getActiveTournamentStage(state)).toBe("final");
    expect(getOrderedSections(state)).toEqual(["grandFinal", "playoffs", "groups", "podium"]);
  });

  it("con 3.° puesto desactivado, pasa a podium al completar la Gran Final", () => {
    let state = completeGroupsAndSemis();
    expect(getActiveTournamentStage(state)).toBe("final");

    state = fill(state, "final-1SF1-1SF2", 40, 28);
    expect(getActiveTournamentStage(state)).toBe("podium");
    expect(getOrderedSections(state)).toEqual(["podium", "playoffs", "groups"]);
  });

  it("con 3.° puesto activado, permanece en final hasta completar Gran Final y 3.° puesto", () => {
    let state = withThirdPlaceEnabled(completeGroupsAndSemis(), true);
    expect(getActiveTournamentStage(state)).toBe("final");

    state = fill(state, "final-1SF1-1SF2", 40, 28);
    expect(getActiveTournamentStage(state)).toBe("final");
    expect(getOrderedSections(state)).toEqual(["grandFinal", "playoffs", "groups", "podium"]);

    state = fill(state, "third-2SF1-2SF2", 21, 40);
    expect(getActiveTournamentStage(state)).toBe("podium");
    expect(getOrderedSections(state)).toEqual(["podium", "playoffs", "groups"]);
  });

  it("vuelve de podium a final si se activa el 3.° puesto pendiente", () => {
    let state = fill(completeGroupsAndSemis(), "final-1SF1-1SF2", 40, 28);
    expect(getActiveTournamentStage(state)).toBe("podium");

    state = withThirdPlaceEnabled(state, true);
    expect(getActiveTournamentStage(state)).toBe("final");

    state = fill(state, "third-2SF1-2SF2", 40, 18);
    expect(getActiveTournamentStage(state)).toBe("podium");

    state = withThirdPlaceEnabled(state, false);
    expect(getActiveTournamentStage(state)).toBe("podium");
  });
});
