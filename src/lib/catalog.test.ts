import { describe, expect, it } from "vitest";
import {
  ALL_MATCHES,
  FINAL_MATCHES,
  GROUP_MATCHES,
  GROUP_PAIRS,
  REQUIRED_MATCH_DEFS,
  SERIES_MATCHES,
  SERIES_META,
  SF1_MATCHES,
  SF2_MATCHES,
} from "./catalog";

describe("estructura del campeonato", () => {
  it("tiene 12 parejas en la distribución real A / B / C", () => {
    expect(GROUP_PAIRS.A).toEqual(["p7", "p2", "p11", "p5"]);
    expect(GROUP_PAIRS.B).toEqual(["p1", "p9", "p4", "p12"]);
    expect(GROUP_PAIRS.C).toEqual(["p8", "p3", "p10", "p6"]);
  });

  it("suma 18 grupos + 4 semifinales + 2 de gran final = 24 partidos, sin tercer puesto", () => {
    expect(GROUP_MATCHES).toHaveLength(18);
    expect(SF1_MATCHES).toHaveLength(2);
    expect(SF2_MATCHES).toHaveLength(2);
    expect(FINAL_MATCHES).toHaveLength(2);
    expect(SERIES_MATCHES).toHaveLength(6);
    expect(REQUIRED_MATCH_DEFS).toHaveLength(24);
    expect(ALL_MATCHES).toHaveLength(24);
    expect(ALL_MATCHES.some((match) => match.id.startsWith("third-"))).toBe(false);
  });

  it("arma las llaves 1° A vs Mejor 2° y 1° B vs 1° C", () => {
    expect(SERIES_META.SF1.homeSlot).toBe("1A");
    expect(SERIES_META.SF1.awaySlot).toBe("BEST2");
    expect(SERIES_META.SF2.homeSlot).toBe("1B");
    expect(SERIES_META.SF2.awaySlot).toBe("1C");
    expect(SERIES_META.FINAL.homeSlot).toBe("WSF1");
    expect(SERIES_META.FINAL.awaySlot).toBe("WSF2");
  });
});
