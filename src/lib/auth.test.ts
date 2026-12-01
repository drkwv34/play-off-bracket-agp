import { afterEach, describe, expect, it, vi } from "vitest";
import {
  EDIT_PASSWORD,
  isAuthorizedEditRequest,
  isValidEditPassword,
  passwordFromHeaders,
} from "./auth";

describe("clave de edición", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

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

  it("respeta process.env.EDIT_PASSWORD cuando está configurada", () => {
    vi.stubEnv("EDIT_PASSWORD", "CLAVE-DE-ENTORNO");
    expect(isValidEditPassword("CLAVE-DE-ENTORNO")).toBe(true);
    expect(isValidEditPassword("AGP-CUARENTA-2026")).toBe(false);
  });

  it("lee x-edit-password o Authorization Bearer", () => {
    expect(passwordFromHeaders(new Headers())).toBeNull();
    expect(passwordFromHeaders(new Headers({ "x-edit-password": "AGP-CUARENTA-2026" }))).toBe(
      "AGP-CUARENTA-2026",
    );
    expect(passwordFromHeaders(new Headers({ authorization: "Bearer AGP-CUARENTA-2026" }))).toBe(
      "AGP-CUARENTA-2026",
    );
    expect(isAuthorizedEditRequest(new Headers({ "x-edit-password": "AGP-CUARENTA-2026" }))).toBe(
      true,
    );
    expect(isAuthorizedEditRequest(new Headers({ authorization: "Bearer mala" }))).toBe(false);
  });
});
