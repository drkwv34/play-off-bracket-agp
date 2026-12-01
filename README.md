# Campeonato de Cuarenta · Agroprotege

Tablero interactivo y play-off bracket del Campeonato de Cuarenta de Agroprotege: 12 parejas, fase de grupos, semifinales triangulares, gran final y tercer puesto opcional.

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

Con el modo edición se cargan marcadores en línea, se limpia una partida, se resuelve un sorteo, y se puede exportar / importar JSON o reiniciar resultados. Las partidas de la fase final se editan en un modal, sin alterar la geometría de la llave.

## Persistencia

- Siempre guarda en `localStorage` (sirve para QA local y proyectar en un solo dispositivo).
- Si existe `BLOB_READ_WRITE_TOKEN` (Vercel Blob) o `KV_REST_API_URL` + `KV_REST_API_TOKEN` (Upstash / Vercel KV), también sincroniza por `GET`/`PUT` `/api/tournament`.

## Dinámica

18 partidas de grupos + 6 semifinales + 1 gran final = **25 partidas** (+ 1 opcional por el 3.° puesto). Ganador 2 pts, perdedor 0. Sin empates en una partida.

- Clasifican el 1.° y 2.° de A, B y C (6 parejas).
- Semifinal 1: 1.° A, 2.° B, 1.° B. Semifinal 2: 1.° C, 2.° A, 2.° C. Cada una es un triangular todos contra todos.
- Gran Final: 1.° SF1 vs 1.° SF2, a una partida.
- El 3.° puesto (2.° SF1 vs 2.° SF2) se activa o se mantiene desactivado con un interruptor de administrador.
