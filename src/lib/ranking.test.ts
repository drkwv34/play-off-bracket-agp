import { describe, expect, it } from "vitest";
import { computeStats, rankTeams, uniquePlace } from "./ranking";
import type { CompletedResult, PairId } from "./types";

const A = "p1" as PairId;
const B = "p2" as PairId;
const C = "p3" as PairId;
const D = "p4" as PairId;

function result(home: PairId, away: PairId, homeScore: number, awayScore: number): CompletedResult {
  return { homeId: home, awayId: away, homeScore, awayScore };
}

describe("cálculo de puntos 2 / 0", () => {
  it("asigna 2 puntos al ganador y 0 al perdedor", () => {
    const stats = computeStats(
      [A, B],
      [result(A, B, 40, 18)],
    );
    expect(stats.get(A)).toMatchObject({ points: 2, wins: 1, losses: 0, scored: 40, conceded: 18, diff: 22 });
    expect(stats.get(B)).toMatchObject({ points: 0, wins: 0, losses: 1, scored: 18, conceded: 40, diff: -22 });
  });
});

describe("criterios de desempate", () => {
  it("1. usa el enfrentamiento directo entre dos parejas empatadas", () => {
    const ranked = rankTeams(
      [A, B, C, D],
      [
        result(A, B, 21, 40),
        result(A, C, 40, 10),
        result(A, D, 40, 5),
        result(B, C, 40, 30),
        result(B, D, 12, 40),
        result(C, D, 40, 8),
      ],
    );
    // A: wins vs C,D  (4 pts)  lost to B
    // B: wins vs A,C  (4 pts)  lost to D
    // C: win vs D (2 pts)
    // D: win vs B (2 pts)
    expect(ranked.map((row) => row.id)).toEqual([B, A, C, D]);
    expect(ranked[0]?.points).toBe(4);
    expect(ranked[1]?.points).toBe(4);
  });

  it("1. arma mini-tabla entre tres empatadas y luego aplica diferencia", () => {
    const ranked = rankTeams(
      [A, B, C, D],
      [
        result(D, A, 40, 10),
        result(D, B, 40, 10),
        result(D, C, 40, 10),
        result(A, B, 40, 10),
        result(B, C, 40, 30),
        result(C, A, 40, 35),
      ],
    );
    expect(ranked[0]?.id).toBe(D);
    expect(ranked[0]?.points).toBe(6);
    expect(ranked.slice(1).map((row) => row.id)).toEqual([A, C, B]);
    expect(ranked.slice(1).every((row) => row.points === 2)).toBe(true);
  });

  it("usa el récord completo cuando las parejas no se enfrentaron entre sí", () => {
    const E = "p5" as PairId;
    const F = "p6" as PairId;
    const ranked = rankTeams(
      [A, B],
      [
        result(A, C, 50, 8),
        result(A, D, 40, 15),
        result(B, E, 40, 15),
        result(B, F, 40, 15),
      ],
    );
    expect(ranked[0]?.id).toBe(A);
    expect(ranked[0]?.diff).toBeGreaterThan(ranked[1]!.diff);
    expect(ranked[0]?.scored).toBe(90);
  });

  it("2. usa diferencia de puntos cuando el head-to-head no decide", () => {
    const ranked = rankTeams(
      [A, B, C],
      [
        result(A, B, 40, 20),
        result(B, C, 40, 20),
        result(C, A, 40, 30),
      ],
    );
    // Cycle, all 2 pts.
    // A: +20 -10 = +10 scored 70
    // B: -20 +20 = 0 scored 60
    // C: -20 +10 = -10 scored 60
    expect(ranked.map((row) => row.id)).toEqual([A, B, C]);
    expect(ranked.every((row) => row.points === 2)).toBe(true);
    expect(ranked[0]?.diff).toBe(10);
  });

  it("3. usa mayor cantidad de puntos anotados si la diferencia empata", () => {
    const ranked = rankTeams(
      [A, B, C],
      [
        result(A, B, 50, 40),
        result(B, C, 40, 30),
        result(C, A, 20, 10),
      ],
    );
    // Cycle, all 2 pts.
    // A: +10 -10 = 0, scored 60
    // B: -10 +10 = 0, scored 80
    // C: -10 +10 = 0, scored 50
    expect(ranked.map((row) => row.id)).toEqual([B, A, C]);
    expect(ranked.every((row) => row.diff === 0)).toBe(true);
  });

  it("conserva el orden del grupo cuando nadie ha jugado", () => {
    const ranked = rankTeams([A, B, C, D], []);
    expect(ranked.map((row) => row.id)).toEqual([A, B, C, D]);
    expect(ranked.every((row) => row.points === 0)).toBe(true);
  });

  it("4. marca sorteo si persiste el empate exacto", () => {
    const ranked = rankTeams(
      [A, B, C],
      [
        result(A, B, 40, 20),
        result(B, C, 40, 20),
        result(C, A, 40, 20),
      ],
    );
    expect(ranked.every((row) => row.points === 2 && row.diff === 0 && row.scored === 60)).toBe(true);
    expect(ranked.every((row) => row.needsLottery)).toBe(true);
    expect(ranked.every((row) => row.resolvedByLottery)).toBe(false);
    expect(ranked[0]?.lotteryTiedWith).toEqual([A, B, C]);
    expect(uniquePlace(ranked, 1)).toBeNull();
  });

  it("4. aplica el orden del sorteo cuando se define", () => {
    const ranked = rankTeams(
      [A, B, C],
      [
        result(A, B, 40, 20),
        result(B, C, 40, 20),
        result(C, A, 40, 20),
      ],
      [C, A, B],
    );
    expect(ranked.map((row) => row.id)).toEqual([C, A, B]);
    expect(ranked.every((row) => row.needsLottery)).toBe(false);
    expect(ranked.every((row) => row.resolvedByLottery)).toBe(true);
    expect(ranked.every((row) => row.lotteryTiedWith.join() === [A, B, C].join())).toBe(true);
    expect(uniquePlace(ranked, 1)).toBe(C);
  });

  it("4. permite reordenar un sorteo ya definido", () => {
    const results = [
      result(A, B, 40, 20),
      result(B, C, 40, 20),
      result(C, A, 40, 20),
    ];
    const afterFirstMove = rankTeams([A, B, C], results, [A, C, B]);
    expect(afterFirstMove.map((row) => row.id)).toEqual([A, C, B]);
    expect(afterFirstMove.every((row) => row.resolvedByLottery)).toBe(true);
    expect(afterFirstMove.every((row) => row.lotteryTiedWith.length === 3)).toBe(true);

    const afterSecondMove = rankTeams([A, B, C], results, [C, A, B]);
    expect(afterSecondMove.map((row) => row.id)).toEqual([C, A, B]);
    expect(uniquePlace(afterSecondMove, 1)).toBe(C);
    expect(uniquePlace(afterSecondMove, 2)).toBe(A);
  });
});
