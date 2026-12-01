export const CUARENTA_RULES_HEADING =
  "Reglas y puntuación del 40 (Juego tradicional ecuatoriano)";

export const CUARENTA_RULES_TABLE_CAPTION = "Tabla de jugadas y puntuación";

export const CUARENTA_RULES_COLUMNS = ["Jugada / Situación", "Puntos", "Descripción"] as const;

export type CuarentaPlayKind = "score" | "penalty";

export type CuarentaPlay = {
  play: string;
  points: number;
  description: string;
  kind: CuarentaPlayKind;
};

export const CUARENTA_PLAYS: readonly CuarentaPlay[] = [
  {
    play: "Caída",
    points: 2,
    description: "Levantar la carta exacta que el jugador anterior acaba de lanzar a la mesa.",
    kind: "score",
  },
  {
    play: "Limpia",
    points: 2,
    description: "Recoger todas las cartas de la mesa dejándola completamente vacía.",
    kind: "score",
  },
  {
    play: "Ronda",
    points: 2,
    description: "Recibir 3 cartas del mismo número al momento del reparto (debe anunciarse antes de jugar).",
    kind: "score",
  },
  {
    play: "Caída y limpia",
    points: 2,
    description: "Hacer caída y dejar la mesa completamente vacía en la misma jugada.",
    kind: "score",
  },
  {
    play: "Caída a la ronda",
    points: 2,
    description: "Levantar con caída una carta del mismo valor que la ronda anunciada por el rival.",
    kind: "score",
  },
  {
    play: "Falla / Error ajeno",
    points: 2,
    description: "Penalización cuando el rival lanza fuera de turno, levanta mal o pide tantos sin razón.",
    kind: "penalty",
  },
  {
    play: "Cartas mal repartidas",
    points: 10,
    description: "Penalización («un perro») para quien reparte mal las cartas; además pierde la data.",
    kind: "penalty",
  },
] as const;

export type CuarentaNote = {
  label: string;
  text: string;
};

export const CUARENTA_NOTES: readonly CuarentaNote[] = [
  {
    label: "NOTA 1",
    text: "Se juegan 3 mesas / gana al que tenga el resultado 2 de 3.",
  },
  {
    label: "NOTA 2",
    text: "Recibir 4 cartas iguales en el reparto / gana la partida.",
  },
  {
    label: "NOTA 3",
    text: "A partir de 30 ya no vale cartón.",
  },
  {
    label: "NOTA 4",
    text: "Cuatro Caídas en limpio / gana la partida.",
  },
  {
    label: "NOTA 5",
    text: "Si se llega al conteo final de cuarenta (19, 6, 7, 8... 15) gana automáticamente la partida.",
  },
] as const;

export const TOURNAMENT_FORMAT_INTRO =
  "El campeonato reúne 12 parejas en 3 grupos de 4. Se juega todos contra todos (3 rondas, 6 partidas por grupo, 18 en total). Clasifican las 2 mejores de cada grupo.";

export const TOURNAMENT_FORMAT_ITEMS = [
  "Ganador de la partida: 2 puntos. Perdedor: 0 puntos.",
  "En Cuarenta no hay empate: los marcadores de una partida completada no pueden ser iguales.",
  "Desempate, en este orden: 1) enfrentamiento directo (mini-tabla si hay 3 o más); 2) diferencia de puntos (anotados − recibidos); 3) mayor cantidad de puntos anotados; 4) sorteo.",
  "Semifinal 1: 1.° A, 2.° B, 1.° B. Semifinal 2: 1.° C, 2.° A, 2.° C. Cada una es un triangular de 3 partidas.",
  "Gran Final: 1.° SF1 vs 1.° SF2, a una partida. El 3.° puesto (2.° SF1 vs 2.° SF2) es opcional.",
  "Resumen: 18 + 6 + 1 = 25 partidas (+ 1 opcional).",
] as const;
