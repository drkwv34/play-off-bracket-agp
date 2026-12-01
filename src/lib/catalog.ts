import type { GroupId, MatchDef, Pair, PairId, PoolId, SeriesId, SlotId } from "./types";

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

export const GROUP_META: Record<GroupId, { title: string; seed: string }> = {
  A: { title: "Grupo A", seed: "1° A" },
  B: { title: "Grupo B", seed: "1° B" },
  C: { title: "Grupo C", seed: "1° C" },
};

export const SLOT_LABEL: Record<SlotId, string> = {
  "1A": "1° A",
  "2A": "2° A",
  "1B": "1° B",
  "2B": "2° B",
  "1C": "1° C",
  "2C": "2° C",
  BEST2: "Mejor 2°",
  WSF1: "Ganador Semifinal 1",
  WSF2: "Ganador Semifinal 2",
};

export type SeriesMeta = {
  id: SeriesId;
  title: string;
  homeSlot: SlotId;
  awaySlot: SlotId;
  stage: "semifinal" | "final";
};

export const SERIES_META: Record<SeriesId, SeriesMeta> = {
  SF1: { id: "SF1", title: "Semifinal 1", homeSlot: "1A", awaySlot: "BEST2", stage: "semifinal" },
  SF2: { id: "SF2", title: "Semifinal 2", homeSlot: "1B", awaySlot: "1C", stage: "semifinal" },
  FINAL: { id: "FINAL", title: "Gran Final", homeSlot: "WSF1", awaySlot: "WSF2", stage: "final" },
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

function seriesLegs(meta: SeriesMeta): MatchDef[] {
  return [
    {
      id: `${meta.id.toLowerCase()}-ida`,
      stage: meta.stage,
      seriesId: meta.id,
      poolId: meta.id,
      leg: "ida",
      round: 1,
      homeRef: meta.homeSlot,
      awayRef: meta.awaySlot,
    },
    {
      id: `${meta.id.toLowerCase()}-vuelta`,
      stage: meta.stage,
      seriesId: meta.id,
      poolId: meta.id,
      leg: "vuelta",
      round: 2,
      homeRef: meta.awaySlot,
      awayRef: meta.homeSlot,
    },
  ];
}

export const GROUP_MATCHES: MatchDef[] = [
  ...fourTeamRoundRobin("A", GROUP_PAIRS.A),
  ...fourTeamRoundRobin("B", GROUP_PAIRS.B),
  ...fourTeamRoundRobin("C", GROUP_PAIRS.C),
];

export const SF1_MATCHES = seriesLegs(SERIES_META.SF1);
export const SF2_MATCHES = seriesLegs(SERIES_META.SF2);
export const FINAL_MATCHES = seriesLegs(SERIES_META.FINAL);
export const SERIES_MATCHES: MatchDef[] = [...SF1_MATCHES, ...SF2_MATCHES, ...FINAL_MATCHES];

export const ALL_MATCHES: MatchDef[] = [...GROUP_MATCHES, ...SERIES_MATCHES];
export const REQUIRED_MATCH_DEFS = ALL_MATCHES;

export const OBSOLETE_MATCH_PREFIXES = ["third-", "sf1-r", "sf2-r", "final-1SF"];

export function getPair(id: PairId): Pair {
  return PAIR_BY_ID[id];
}

export function matchesForSeries(id: SeriesId): MatchDef[] {
  return SERIES_MATCHES.filter((match) => match.seriesId === id);
}

export function isObsoleteMatchId(id: string): boolean {
  return OBSOLETE_MATCH_PREFIXES.some((prefix) => id.startsWith(prefix));
}
