import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EDIT_PASSWORD } from "@/lib/auth";
import { emptyState } from "@/lib/engine";
import { GET, PUT } from "./route";

const blob = vi.hoisted(() => ({
  list: vi.fn(),
  put: vi.fn(),
}));

vi.mock("@vercel/blob", () => ({
  list: blob.list,
  put: blob.put,
}));

function jsonRequest(init?: RequestInit): Request {
  return new Request("http://localhost/api/tournament", {
    method: "PUT",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    body: init?.body ?? JSON.stringify(emptyState()),
  });
}

describe("GET/PUT /api/tournament", () => {
  beforeEach(() => {
    blob.list.mockReset();
    blob.put.mockReset();
    blob.list.mockResolvedValue({ blobs: [] });
    blob.put.mockResolvedValue({});
    vi.stubEnv("BLOB_READ_WRITE_TOKEN", "test-token");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("deja GET público sin clave de edición", async () => {
    const response = await GET();
    expect(response.status).toBe(200);
    const payload = (await response.json()) as { enabled: boolean };
    expect(payload.enabled).toBe(true);
    expect(blob.put).not.toHaveBeenCalled();
  });

  it("rechaza PUT sin header con 401 y no escribe", async () => {
    const response = await PUT(jsonRequest());
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "No autorizado" });
    expect(blob.put).not.toHaveBeenCalled();
  });

  it("rechaza PUT con clave incorrecta con 401 y no escribe", async () => {
    const response = await PUT(
      jsonRequest({
        headers: { "x-edit-password": "clave-incorrecta" },
      }),
    );
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "No autorizado" });
    expect(blob.put).not.toHaveBeenCalled();
  });

  it("acepta PUT con la clave válida en x-edit-password", async () => {
    const response = await PUT(
      jsonRequest({
        headers: { "x-edit-password": EDIT_PASSWORD },
      }),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ enabled: true, saved: true });
    expect(blob.put).toHaveBeenCalledTimes(1);
  });

  it("acepta PUT con Authorization Bearer de la clave válida", async () => {
    const response = await PUT(
      jsonRequest({
        headers: { authorization: `Bearer ${EDIT_PASSWORD}` },
      }),
    );
    expect(response.status).toBe(200);
    expect(blob.put).toHaveBeenCalledTimes(1);
  });
});
