import { PAIR_BY_ID, SLOT_LABEL } from "./catalog";
import type { PairId } from "./types";

export function pairLine(id: PairId): string {
  const pair = PAIR_BY_ID[id];
  return `${pair.players[0]} & ${pair.players[1]}`;
}

export function slotOrPairLabel(ref: string, resolved: PairId | null): string {
  if (resolved) return PAIR_BY_ID[resolved].label;
  return SLOT_LABEL[ref] ?? ref;
}

export function signedDiff(value: number): string {
  if (value > 0) return `+${value}`;
  return String(value);
}
