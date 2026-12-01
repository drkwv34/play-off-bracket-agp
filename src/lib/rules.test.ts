import { describe, expect, it } from "vitest";
import {
  CUARENTA_NOTES,
  CUARENTA_PLAYS,
  CUARENTA_RULES_COLUMNS,
  CUARENTA_RULES_HEADING,
  CUARENTA_RULES_TABLE_CAPTION,
  TOURNAMENT_FORMAT_INTRO,
  TOURNAMENT_FORMAT_ITEMS,
} from "./rules";

describe("reglas oficiales de cuarenta", () => {
  it("usa el título exacto del reglamento de puntuación", () => {
    expect(CUARENTA_RULES_HEADING).toBe(
      "Reglas y puntuación del 40 (Juego tradicional ecuatoriano)",
    );
    expect(CUARENTA_RULES_TABLE_CAPTION).toBe("Tabla de jugadas y puntuación");
    expect(CUARENTA_RULES_COLUMNS).toEqual(["Jugada / Situación", "Puntos", "Descripción"]);
  });

  it("incluye las 7 jugadas con puntos y descripción exactos", () => {
    expect(CUARENTA_PLAYS).toHaveLength(7);
    expect(CUARENTA_PLAYS.map(({ play, points, description }) => ({ play, points, description }))).toEqual([
      {
        play: "Caída",
        points: 2,
        description: "Levantar la carta exacta que el jugador anterior acaba de lanzar a la mesa.",
      },
      {
        play: "Limpia",
        points: 2,
        description: "Recoger todas las cartas de la mesa dejándola completamente vacía.",
      },
      {
        play: "Ronda",
        points: 2,
        description:
          "Recibir 3 cartas del mismo número al momento del reparto (debe anunciarse antes de jugar).",
      },
      {
        play: "Caída y limpia",
        points: 2,
        description: "Hacer caída y dejar la mesa completamente vacía en la misma jugada.",
      },
      {
        play: "Caída a la ronda",
        points: 2,
        description: "Levantar con caída una carta del mismo valor que la ronda anunciada por el rival.",
      },
      {
        play: "Falla / Error ajeno",
        points: 2,
        description: "Penalización cuando el rival lanza fuera de turno, levanta mal o pide tantos sin razón.",
      },
      {
        play: "Cartas mal repartidas",
        points: 10,
        description: "Penalización («un perro») para quien reparte mal las cartas; además pierde la data.",
      },
    ]);
  });

  it("incluye las 5 notas importantes", () => {
    expect(CUARENTA_NOTES).toHaveLength(5);
    expect(CUARENTA_NOTES).toEqual([
      { label: "NOTA 1", text: "Se juegan 3 mesas / gana al que tenga el resultado 2 de 3." },
      { label: "NOTA 2", text: "Recibir 4 cartas iguales en el reparto / gana la partida." },
      { label: "NOTA 3", text: "A partir de 30 ya no vale cartón." },
      { label: "NOTA 4", text: "Cuatro Caídas en limpio / gana la partida." },
      {
        label: "NOTA 5",
        text: "Si se llega al conteo final de cuarenta (19, 6, 7, 8... 15) gana automáticamente la partida.",
      },
    ]);
  });

  it("conserva el formato del campeonato y los desempates", () => {
    expect(TOURNAMENT_FORMAT_INTRO).toContain("12 parejas");
    expect(TOURNAMENT_FORMAT_INTRO).toContain("3 grupos de 4");
    expect(TOURNAMENT_FORMAT_ITEMS).toEqual([
      "Ganador de la partida: 2 puntos. Perdedor: 0 puntos.",
      "En Cuarenta no hay empate: los marcadores de una partida completada no pueden ser iguales.",
      "Desempate, en este orden: 1) enfrentamiento directo (mini-tabla si hay 3 o más); 2) diferencia de puntos (anotados − recibidos); 3) mayor cantidad de puntos anotados; 4) sorteo.",
      "Semifinal 1: 1.° A, 2.° B, 1.° B. Semifinal 2: 1.° C, 2.° A, 2.° C. Cada una es un triangular de 3 partidas.",
      "Gran Final: 1.° SF1 vs 1.° SF2, a una partida. El 3.° puesto (2.° SF1 vs 2.° SF2) es opcional.",
      "Resumen: 18 + 6 + 1 = 25 partidas (+ 1 opcional).",
    ]);
  });
});
