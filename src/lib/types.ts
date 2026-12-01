export type PairId =
  | "p1"
  | "p2"
  | "p3"
  | "p4"
  | "p5"
  | "p6"
  | "p7"
  | "p8"
  | "p9"
  | "p10"
  | "p11"
  | "p12";

export type GroupId = "A" | "B" | "C";
export type SemiId = "SF1" | "SF2";
export type PoolId = GroupId | SemiId;

export type GroupSlot = "1A" | "2A" | "1B" | "2B" | "1C" | "2C";
export type SemiSlot = "1SF1" | "2SF1" | "1SF2" | "2SF2";
export type SlotId = GroupSlot | SemiSlot;

export type Stage = "group" | "semifinal" | "final" | "third";

export type Pair = {
  id: PairId;
  label: string;
  players: [string, string];
  fullNames: [string, string];
};

export type MatchScore = {
  home: number | null;
  away: number | null;
};

export type MatchDef = {
  id: string;
  stage: Stage;
  poolId?: PoolId;
  round: number;
  homeRef: PairId | SlotId;
  awayRef: PairId | SlotId;
};

export type CompletedResult = {
  homeId: PairId;
  awayId: PairId;
  homeScore: number;
  awayScore: number;
};

export type TeamStats = {
  id: PairId;
  played: number;
  wins: number;
  losses: number;
  points: number;
  scored: number;
  conceded: number;
  diff: number;
};

export type RankedTeam = TeamStats & {
  rank: number;
  needsLottery: boolean;
  resolvedByLottery: boolean;
  lotteryTiedWith: PairId[];
};

export type TournamentState = {
  version: 1;
  scores: Record<string, MatchScore>;
  lottery: Partial<Record<PoolId, PairId[]>>;
  thirdPlaceEnabled: boolean;
  updatedAt: string;
};

export type ScoreIssue =
  | { ok: true }
  | { ok: false; code: "tie" | "negative" | "not-integer" | "incomplete" | "empty" };

export const STORAGE_KEY = "agp-cuarenta-tournament-v1";
export const REQUIRED_MATCHES = 25;
export const OPTIONAL_MATCHES = 1;
export const WIN_POINTS = 2;
export const LOSS_POINTS = 0;
export const VALID_POOL_IDS: PoolId[] = ["A", "B", "C", "SF1", "SF2"];
