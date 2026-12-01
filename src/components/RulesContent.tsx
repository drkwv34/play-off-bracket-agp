import {
  CUARENTA_NOTES,
  CUARENTA_PLAYS,
  CUARENTA_RULES_COLUMNS,
  CUARENTA_RULES_HEADING,
  CUARENTA_RULES_TABLE_CAPTION,
  TOURNAMENT_FORMAT_INTRO,
  TOURNAMENT_FORMAT_ITEMS,
  type CuarentaPlay,
} from "@/lib/rules";

function PointsBadge({ play }: { play: CuarentaPlay }) {
  const penalty = play.kind === "penalty";
  return (
    <span
      className={`inline-flex min-h-8 min-w-10 items-center justify-center rounded-full px-2.5 font-display text-lg tabular-nums ${
        penalty
          ? "bg-[color-mix(in_oklab,var(--danger)_14%,white)] text-[color:var(--danger)]"
          : "bg-[color-mix(in_oklab,var(--gold-500)_16%,white)] text-forest-900"
      }`}
    >
      {play.points}
    </span>
  );
}

function PlayRow({ play }: { play: CuarentaPlay }) {
  return (
    <div
      role="row"
      className="flex flex-col gap-1 rounded-[12px] bg-white px-3 py-2.5 sm:grid sm:grid-cols-[minmax(7.5rem,0.9fr)_4.5rem_minmax(0,1.55fr)] sm:items-start sm:gap-x-3"
    >
      <div className="flex items-start justify-between gap-3 sm:contents">
        <p role="cell" className="min-w-0 font-semibold text-ink">
          {play.play}
        </p>
        <p role="cell" className="shrink-0 sm:flex sm:justify-center">
          <span className="sr-only">{CUARENTA_RULES_COLUMNS[1]}: </span>
          <PointsBadge play={play} />
        </p>
      </div>
      <p role="cell" className="min-w-0 text-sm leading-6 text-ink-soft">
        {play.description}
      </p>
    </div>
  );
}

export function RulesContent() {
  return (
    <div className="space-y-6 text-sm leading-6 text-ink-soft">
      <section>
        <h3 className="font-display text-lg text-forest-950 sm:text-xl">Formato del campeonato</h3>
        <p className="mt-2">{TOURNAMENT_FORMAT_INTRO}</p>
        <ul className="mt-3 list-disc space-y-1 ps-5">
          {TOURNAMENT_FORMAT_ITEMS.map((item) => {
            if (item.startsWith("Ganador de la partida:")) {
              return (
                <li key={item}>
                  Ganador de la partida: <strong className="text-ink">2 puntos</strong>. Perdedor:{" "}
                  <strong className="text-ink">0 puntos</strong>.
                </li>
              );
            }
            if (item.startsWith("Resumen:")) {
              return (
                <li key={item}>
                  Resumen: 18 + 6 + 1 = <strong className="text-ink">25 partidas</strong> (+ 1 opcional).
                </li>
              );
            }
            return <li key={item}>{item}</li>;
          })}
        </ul>
      </section>

      <div className="gold-rule" />

      <section>
        <h3
          className="font-display text-xl leading-tight text-forest-950 sm:text-2xl"
          aria-label={CUARENTA_RULES_HEADING}
        >
          Reglas y puntuación del 40
          <span className="mt-1 block font-sans text-sm font-medium leading-6 tracking-normal text-ink-soft">
            (Juego tradicional ecuatoriano)
          </span>
        </h3>

        <div className="mt-4 min-w-0 overflow-hidden rounded-[18px] bg-cream p-1.5">
          <p className="px-2 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-600">
            {CUARENTA_RULES_TABLE_CAPTION}
          </p>
          <div role="table" aria-label={CUARENTA_RULES_TABLE_CAPTION} className="min-w-0">
            <div
              role="row"
              className="hidden px-3 py-2 sm:grid sm:grid-cols-[minmax(7.5rem,0.9fr)_4.5rem_minmax(0,1.55fr)] sm:gap-x-3"
            >
              {CUARENTA_RULES_COLUMNS.map((column) => (
                <div
                  key={column}
                  role="columnheader"
                  className={`text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-600 ${
                    column === "Puntos" ? "text-center" : ""
                  }`}
                >
                  {column}
                </div>
              ))}
            </div>
            <div role="rowgroup" className="space-y-1.5">
              {CUARENTA_PLAYS.map((play) => (
                <PlayRow key={play.play} play={play} />
              ))}
            </div>
          </div>
        </div>

        <h4 className="mt-5 font-display text-lg text-forest-950">Notas importantes</h4>
        <ol className="mt-3 space-y-2">
          {CUARENTA_NOTES.map((note) => (
            <li
              key={note.label}
              className="rounded-[12px] bg-[color-mix(in_oklab,var(--gold-500)_10%,white)] px-3 py-2.5"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-600">{note.label}</p>
              <p className="mt-1 min-w-0 text-sm leading-6 text-ink">{note.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
