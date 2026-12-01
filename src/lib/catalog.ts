import type { GroupId, GroupSlot, MatchDef, Pair, PairId, PoolId, SemiId } from "./types";
import { VALID_POOL_IDS } from "./types";

export const PAIRS: Pair[] = [
  {
    id: "p1",
    label: "Grupo 1",
    players: ["Jorge Paredes", "Diego Oña"],
    fullNames: ["Jorge Luis Paredes Almachi", "Diego David Oña Gualotuña"],
  },
  {
    id: "p2",
    label: "Grupo 2",
    players: ["Denisse Aguirre", "Gonzalo Chamba"],
    fullNames: ["Denisse Carolina Aguirre Imbaquingo", "Gonzalo Rodrigo Chamba Díaz"],
  },
  {
    id: "p3",
    label: "Grupo 3",
    players: ["Samir De La Torre", "Christian Agila"],
    fullNames: ["Samir Andrés De La Torre Davil", "Christian Manuel Agila Vivanco"],
  },
  {
    id: "p4",
    label: "Grupo 4",
    players: ["Myrian Mejía", "Rafaela Do Carmo"],
    fullNames: ["Myrian Elena Mejía Basantes", "Rafaela Dennisse Do Carmo Romero"],
  },
  {
    id: "p5",
    label: "Grupo 5",
    players: ["Pablo Ordóñez", "Sofi Sulca"],
    fullNames: ["Pablo Andrés Ordóñez Muela", "Sofi Sulca"],
  },
  {
    id: "p6",
    label: "Grupo 6",
    players: ["Walter Narváez", "Santiago Flores"],
    fullNames: ["Walter Israel Narváez Obando", "Santiago Gabriel Flores Ramírez"],
  },
  {
    id: "p7",
    label: "Grupo 7",
    players: ["Martín Ochoa", "Ana Joselyne Pérez"],
    fullNames: ["Martín Ismael Ochoa Guarderas", "Ana Joselyne Pérez Izurieta"],
  },
  {
    id: "p8",
    label: "Grupo 8",
    players: ["Dennys López", "Teresa Villa"],
    fullNames: ["Dennys López", "Teresa Alexandra Villacís"],
  },
  {
    id: "p9",
    label: "Grupo 9",
    players: ["Joel Guzmán", "Gabriel Jima"],
    fullNames: ["Juan Joel Guzmán Intriago", "José Gabriel Jima Narváez"],
  },
  {
    id: "p10",
    label: "Grupo 10",
    players: ["Gabriela Gallardo", "Fernanda Farinango"],
    fullNames: ["María Gabriela Gallardo Reinoso", "María Fernanda Farinango Maisincho"],
  },
  {
    id: "p11",
    label: "Grupo 11",
    players: ["Fabricio Borja", "Fernando Rivera"],
    fullNames: ["Ronald Fabricio Borja Barragán", "Fernando Xavier Rivera Tayo"],
  },
  {
    id: "p12",
    label: "Grupo 12",
    players: ["Jorge Pilataxi", "David Apolo"],
    fullNames: ["Jorge Eduardo Pilataxi Ramírez", "Christian David Apolo Carrión"],
  },
];

export const PAIR_BY_ID: Record<PairId, Pair> = Object.fromEntries(
  PAIRS.map((pair) => [pair.id, pair]),
) as Record<PairId, Pair>;

export const GROUP_PAIRS: Record<GroupId, PairId[]> = {
  A: ["p7", "p2", "p11", "p5"],
  B: ["p1", "p9", "p4", "p12"],
  C: ["p8", "p3", "p10", "p6"],
};

export const GROUP_META: Record<GroupId, { title: string }> = {
  A: { title: "Grupo A" },
  B: { title: "Grupo B" },
  C: { title: "Grupo C" },
};

export const SEMI_META: Record<SemiId, { title: string; slots: string[] }> = {
  SF1: { title: "Semifinal 1", slots: ["1.° A", "2.° B", "1.° B"] },
  SF2: { title: "Semifinal 2", slots: ["1.° C", "2.° A", "2.° C"] },
};

export const SEMI_SLOT_ORDER: Record<SemiId, GroupSlot[]> = {
  SF1: ["1A", "2B", "1B"],
  SF2: ["1C", "2A", "2C"],
};

export const GROUP_QUALIFIER_DESTINATION: Record<GroupSlot, "SF 1" | "SF 2"> = {
  "1A": "SF 1",
  "1B": "SF 1",
  "2B": "SF 1",
  "1C": "SF 2",
  "2A": "SF 2",
  "2C": "SF 2",
};

export const SLOT_LABEL: Record<string, string> = {
  "1A": "1.° A",
  "2A": "2.° A",
  "1B": "1.° B",
  "2B": "2.° B",
  "1C": "1.° C",
  "2C": "2.° C",
  "1SF1": "1.° Semifinal 1",
  "2SF1": "2.° Semifinal 1",
  "1SF2": "1.° Semifinal 2",
  "2SF2": "2.° Semifinal 2",
};

function fourTeamRoundRobin(poolId: PoolId, ids: PairId[]): MatchDef[] {
  const [a, b, c, d] = ids;
  const rows: Array<{ round: number; home: PairId; away: PairId }> = [
    { round: 1, home: a, away: b },
    { round: 1, home: c, away: d },
    { round: 2, home: a, away: c },
    { round: 2, home: b, away: d },
    { round: 3, home: a, away: d },
    { round: 3, home: b, away: c },
  ];
  return rows.map((row) => ({
    id: `g${poolId}-r${row.round}-${row.home}-${row.away}`,
    stage: "group" as const,
    poolId,
    round: row.round,
    homeRef: row.home,
    awayRef: row.away,
  }));
}

function threeTeamRoundRobin(poolId: SemiId, refs: GroupSlot[]): MatchDef[] {
  const [a, b, c] = refs;
  const rows = [
    { round: 1, home: a, away: b },
    { round: 2, home: a, away: c },
    { round: 3, home: b, away: c },
  ];
  return rows.map((row) => ({
    id: `${poolId.toLowerCase()}-r${row.round}-${row.home}-${row.away}`,
    stage: "semifinal" as const,
    poolId,
    round: row.round,
    homeRef: row.home,
    awayRef: row.away,
  }));
}

export const GROUP_MATCHES: MatchDef[] = [
  ...fourTeamRoundRobin("A", GROUP_PAIRS.A),
  ...fourTeamRoundRobin("B", GROUP_PAIRS.B),
  ...fourTeamRoundRobin("C", GROUP_PAIRS.C),
];

export const SEMI_MATCHES: MatchDef[] = [
  ...threeTeamRoundRobin("SF1", SEMI_SLOT_ORDER.SF1),
  ...threeTeamRoundRobin("SF2", SEMI_SLOT_ORDER.SF2),
];

export const FINAL_MATCH: MatchDef = {
  id: "final-1SF1-1SF2",
  stage: "final",
  round: 1,
  homeRef: "1SF1",
  awayRef: "1SF2",
};

export const THIRD_MATCH: MatchDef = {
  id: "third-2SF1-2SF2",
  stage: "third",
  round: 1,
  homeRef: "2SF1",
  awayRef: "2SF2",
};

export const ALL_MATCHES: MatchDef[] = [...GROUP_MATCHES, ...SEMI_MATCHES, FINAL_MATCH, THIRD_MATCH];

export const REQUIRED_MATCH_DEFS: MatchDef[] = [...GROUP_MATCHES, ...SEMI_MATCHES, FINAL_MATCH];

export const OBSOLETE_MATCH_IDS = [
  "sf1-ida",
  "sf1-vuelta",
  "sf2-ida",
  "sf2-vuelta",
  "final-ida",
  "final-vuelta",
];

export function getPair(id: PairId): Pair {
  return PAIR_BY_ID[id];
}

export function matchesForPool(poolId: PoolId): MatchDef[] {
  return ALL_MATCHES.filter((match) => match.poolId === poolId);
}

export function isPoolId(value: string): value is PoolId {
  return (VALID_POOL_IDS as string[]).includes(value);
}

export function isObsoleteMatchId(id: string): boolean {
  return OBSOLETE_MATCH_IDS.includes(id) || id.endsWith("-ida") || id.endsWith("-vuelta");
}

export function qualifierDestination(groupId: GroupId, rank: 1 | 2): "SF 1" | "SF 2" {
  return GROUP_QUALIFIER_DESTINATION[`${rank}${groupId}` as GroupSlot];
}
