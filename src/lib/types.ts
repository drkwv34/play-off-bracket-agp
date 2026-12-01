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
export type SeriesId = "SF1" | "SF2" | "FINAL";
export type PoolId = GroupId | "BEST2" | SeriesId;

export type SlotId = "1A" | "2A" | "1B" | "2B" | "1C" | "2C" | "BEST2" | "WSF1" | "WSF2";
export type Stage = "group" | "semifinal" | "final";
export type SeriesLeg = "ida" | "vuelta";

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
  seriesId?: SeriesId;
  leg?: SeriesLeg;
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
  updatedAt: string;
};

export type ScoreIssue =
  | { ok: true }
  | { ok: false; code: "tie" | "negative" | "not-integer" | "incomplete" | "empty" };

export const STORAGE_KEY = "agp-cuarenta-tournament-v1";
export const REQUIRED_MATCHES = 24;
export const WIN_POINTS = 2;
export const LOSS_POINTS = 0;
