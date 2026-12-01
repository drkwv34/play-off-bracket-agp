import { describe, expect, it } from "vitest";
import { EDIT_PASSWORD, isValidEditPassword } from "./auth";

describe("clave de edición", () => {
  it("acepta la clave quemada exacta", () => {
    expect(EDIT_PASSWORD).toBe("AGP-CUARENTA-2026");
    expect(isValidEditPassword("AGP-CUARENTA-2026")).toBe(true);
  });

  it("rechaza variaciones y espacios distintos a un recorte simple", () => {
    expect(isValidEditPassword("agp-cuarenta-2026")).toBe(false);
    expect(isValidEditPassword("AGP-CUARENTA-2026 ")).toBe(true);
    expect(isValidEditPassword(" AGP-CUARENTA-2026")).toBe(true);
    expect(isValidEditPassword("")).toBe(false);
    expect(isValidEditPassword("AGP")).toBe(false);
  });
});
