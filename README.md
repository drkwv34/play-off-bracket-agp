# Campeonato de Cuarenta · Agroprotege

Tablero interactivo y play-off bracket del Campeonato de Cuarenta de Agroprotege: 12 parejas, fase de grupos, series de ida y vuelta y Gran Final.

## Uso

```bash
npm install
npm run dev
```

- `npm run lint` — ESLint
- `npx tsc --noEmit` — TypeScript
- `npm test` — Vitest (puntos, desempates, clasificación, marcadores y clave)
- `npm run build` — build de producción

## Edición de marcadores

El tablero es de solo lectura por defecto. En el pie hay un candado discreto. La clave de organización está en `src/lib/auth.ts`:

`AGP-CUARENTA-2026`

Con el modo edición se cargan marcadores en línea, se limpia una partida, se resuelve un sorteo, y se puede exportar / importar JSON o reiniciar resultados. Las series de playoffs se editan en un modal, sin alterar la geometría del cuadro.

## Persistencia

- Siempre guarda en `localStorage` (sirve para QA local y proyectar en un solo dispositivo).
- Si existe `BLOB_READ_WRITE_TOKEN` (Vercel Blob) o `KV_REST_API_URL` + `KV_REST_API_TOKEN` (Upstash / Vercel KV), también sincroniza por `GET`/`PUT` `/api/tournament`.

## Dinámica

18 partidas de grupos + 6 de series (ida y vuelta) = **24 partidas**. Ganador 2 pts, perdedor 0. Sin empates en una partida.

- Clasifican el 1° de A, B y C, más el Mejor 2° entre los tres segundos.
- Semifinal 1: 1° A vs Mejor 2°. Semifinal 2: 1° B vs 1° C.
- Gran Final: ganador SF1 vs ganador SF2. No hay tercer puesto.
- Un empate en el total de una serie se resuelve por sorteo.
