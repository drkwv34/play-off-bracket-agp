import { describe, expect, it } from "vitest";
import {
  ALL_MATCHES,
  FINAL_MATCH,
  GROUP_MATCHES,
  GROUP_PAIRS,
  GROUP_QUALIFIER_DESTINATION,
  REQUIRED_MATCH_DEFS,
  SEMI_MATCHES,
  SEMI_SLOT_ORDER,
  THIRD_MATCH,
  matchesForPool,
} from "./catalog";

describe("estructura oficial del campeonato", () => {
  it("tiene 12 parejas en la distribución real A / B / C", () => {
    expect(GROUP_PAIRS.A).toEqual(["p7", "p2", "p11", "p5"]);
    expect(GROUP_PAIRS.B).toEqual(["p1", "p9", "p4", "p12"]);
    expect(GROUP_PAIRS.C).toEqual(["p8", "p3", "p10", "p6"]);
  });

  it("suma 18 + 6 + 1 = 25 partidas obligatorias y una opcional", () => {
    expect(GROUP_MATCHES).toHaveLength(18);
    expect(SEMI_MATCHES).toHaveLength(6);
    expect(matchesForPool("SF1")).toHaveLength(3);
    expect(matchesForPool("SF2")).toHaveLength(3);
    expect(REQUIRED_MATCH_DEFS).toHaveLength(25);
    expect(ALL_MATCHES).toHaveLength(26);
    expect(FINAL_MATCH.homeRef).toBe("1SF1");
    expect(FINAL_MATCH.awayRef).toBe("1SF2");
    expect(THIRD_MATCH.homeRef).toBe("2SF1");
    expect(THIRD_MATCH.awayRef).toBe("2SF2");
  });

  it("respeta el cruce triangular de semifinales", () => {
    expect(SEMI_SLOT_ORDER.SF1).toEqual(["1A", "2B", "1B"]);
    expect(SEMI_SLOT_ORDER.SF2).toEqual(["1C", "2A", "2C"]);
    expect(GROUP_QUALIFIER_DESTINATION["1A"]).toBe("SF 1");
    expect(GROUP_QUALIFIER_DESTINATION["1B"]).toBe("SF 1");
    expect(GROUP_QUALIFIER_DESTINATION["2B"]).toBe("SF 1");
    expect(GROUP_QUALIFIER_DESTINATION["1C"]).toBe("SF 2");
    expect(GROUP_QUALIFIER_DESTINATION["2A"]).toBe("SF 2");
    expect(GROUP_QUALIFIER_DESTINATION["2C"]).toBe("SF 2");
  });
});
