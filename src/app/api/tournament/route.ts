import { list, put } from "@vercel/blob";
import { NextResponse } from "next/server";
import { isAuthorizedEditRequest } from "@/lib/auth";
import { parseImportedState } from "@/lib/engine";
import type { TournamentState } from "@/lib/types";

const BLOB_PATH = "cuarenta-tournament.json";
const KV_KEY = "cuarenta-agp-tournament";

type StorageMode = "blob" | "kv" | "none";

function storageMode(): StorageMode {
  if (process.env.BLOB_READ_WRITE_TOKEN) return "blob";
  if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) return "kv";
  return "none";
}

async function readBlob(): Promise<TournamentState | null> {
  const { blobs } = await list({ prefix: BLOB_PATH, limit: 20 });
  const blob = blobs.find((item) => item.pathname === BLOB_PATH || item.pathname.endsWith(BLOB_PATH));
  if (!blob) return null;
  const response = await fetch(blob.url, { cache: "no-store" });
  if (!response.ok) return null;
  return parseImportedState(await response.json());
}

async function writeBlob(state: TournamentState): Promise<void> {
  await put(BLOB_PATH, JSON.stringify(state), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
  });
}

async function readKv(): Promise<TournamentState | null> {
  const response = await fetch(`${process.env.KV_REST_API_URL}/get/${KV_KEY}`, {
    headers: { Authorization: `Bearer ${process.env.KV_REST_API_TOKEN}` },
    cache: "no-store",
  });
  if (!response.ok) return null;
  const payload = (await response.json()) as { result: string | null };
  if (!payload.result) return null;
  try {
    return parseImportedState(JSON.parse(payload.result));
  } catch {
    return parseImportedState(payload.result);
  }
}

async function writeKv(state: TournamentState): Promise<void> {
  const response = await fetch(process.env.KV_REST_API_URL!, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.KV_REST_API_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(["SET", KV_KEY, JSON.stringify(state)]),
  });
  if (!response.ok) {
    throw new Error("No se pudo guardar en KV");
  }
}

export async function GET() {
  const mode = storageMode();
  if (mode === "none") {
    return NextResponse.json({ enabled: false, state: null, mode });
  }
  try {
    const state = mode === "blob" ? await readBlob() : await readKv();
    return NextResponse.json({ enabled: true, state, mode });
  } catch {
    return NextResponse.json({ enabled: true, state: null, mode, error: "read-failed" }, { status: 200 });
  }
}

export async function PUT(request: Request) {
  if (!isAuthorizedEditRequest(request.headers)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const mode = storageMode();
  if (mode === "none") {
    return NextResponse.json({ enabled: false, saved: false, mode }, { status: 501 });
  }
  const parsed = parseImportedState(await request.json());
  if (!parsed) {
    return NextResponse.json({ error: "Estado inválido" }, { status: 400 });
  }
  try {
    if (mode === "blob") await writeBlob(parsed);
    else await writeKv(parsed);
    return NextResponse.json({ enabled: true, saved: true, mode });
  } catch {
    return NextResponse.json({ enabled: true, saved: false, mode }, { status: 500 });
  }
}
