import { describe, expect, it } from "vitest";
import { isCompleteScore, parseScoreInput, validateScores } from "./validation";

describe("validación de marcadores", () => {
  it("acepta enteros distintos y no negativos", () => {
    expect(validateScores(40, 25)).toEqual({ ok: true });
    expect(validateScores(0, 1)).toEqual({ ok: true });
  });

  it("rechaza empates de una partida completada", () => {
    expect(validateScores(40, 40)).toEqual({ ok: false, code: "tie" });
    expect(validateScores(0, 0)).toEqual({ ok: false, code: "tie" });
  });

  it("rechaza negativos y no enteros", () => {
    expect(validateScores(-1, 10)).toEqual({ ok: false, code: "negative" });
    expect(validateScores(10.5, 3)).toEqual({ ok: false, code: "not-integer" });
  });

  it("distingue vacío, incompleto y completo", () => {
    expect(validateScores(null, null)).toEqual({ ok: false, code: "empty" });
    expect(validateScores(40, null)).toEqual({ ok: false, code: "incomplete" });
    expect(isCompleteScore({ home: 40, away: 21 })).toBe(true);
    expect(isCompleteScore({ home: 40, away: 40 })).toBe(false);
    expect(isCompleteScore({ home: null, away: null })).toBe(false);
  });

  it("parsea entradas de texto", () => {
    expect(parseScoreInput("40")).toBe(40);
    expect(parseScoreInput("")).toBeNull();
    expect(parseScoreInput(" 08 ")).toBe(8);
    expect(Number.isNaN(parseScoreInput("4.2"))).toBe(true);
    expect(Number.isNaN(parseScoreInput("-3"))).toBe(true);
  });
});
