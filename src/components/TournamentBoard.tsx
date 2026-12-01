"use client";

import { useRef, useState } from "react";
import { GROUP_META, SEMI_META } from "@/lib/catalog";
import { useTournament } from "@/hooks/useTournament";
import {
  CardsMark,
  DownloadIcon,
  LockIcon,
  ResetIcon,
  ScrollIcon,
  TrophyIcon,
  UnlockIcon,
  UploadIcon,
} from "./icons";
import { Dialog } from "./Dialog";
import { MatchCard } from "./MatchCard";
import { Podium } from "./Podium";
import { PoolCard } from "./PoolCard";

const NAV = [
  { href: "#grupos", label: "Fase de grupos" },
  { href: "#semifinales", label: "Semifinales" },
  { href: "#final", label: "Gran Final" },
  { href: "#podio", label: "Podio" },
];

export function TournamentBoard() {
  const app = useTournament();
  const [rulesOpen, setRulesOpen] = useState(false);
  const [unlockOpen, setUnlockOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const { view } = app;

  const progress = Math.round((view.requiredPlayed / view.requiredTotal) * 100);

  return (
    <div className="relative z-10">
      <a
        href="#grupos"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2"
      >
        Saltar al tablero
      </a>

      <header className="border-b border-transparent bg-forest-950 text-[#f6f4ef]">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:py-8">
          <div className="flex items-start gap-4">
            <CardsMark className="mt-1 hidden h-14 w-[72px] sm:block" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-400">
                Agroprotege · Seguro agrícola
              </p>
              <h1 className="font-display text-3xl leading-tight sm:text-5xl">Campeonato de Cuarenta</h1>
              <p className="mt-1 text-sm text-white/70">Tablero oficial · 12 parejas · Play-off 2026</p>
            </div>
          </div>
          <div className="w-full max-w-sm">
            <div className="flex items-center justify-between text-sm">
              <span className="text-white/75">Progreso del campeonato</span>
              <span className="font-semibold tabular-nums text-gold-400">
                {view.requiredPlayed} / {view.requiredTotal} partidos
              </span>
            </div>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-gold-600 to-gold-400 transition-[width] duration-300 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-white/55">
              18 grupos + 6 semifinales + 1 gran final
              {view.optionalPlayed ? " · 3.° puesto jugado" : ""}
            </p>
          </div>
        </div>
        <div className="gold-rule" />
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-3 sm:px-6">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-full px-3 py-1.5 text-sm text-white/80 hover:bg-white/10 hover:text-white"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => setRulesOpen(true)}
            className="ms-auto inline-flex h-9 items-center gap-2 rounded-full bg-white/8 px-3.5 pe-3 text-sm font-medium text-gold-400"
          >
            <ScrollIcon size={16} strokeWidth={1.5} />
            Reglamento
          </button>
          {app.editing ? (
            <button
              type="button"
              onClick={app.lock}
              className="inline-flex h-9 items-center gap-2 rounded-full bg-gold-500 px-3.5 pe-3 text-sm font-semibold text-forest-950"
            >
              <UnlockIcon size={16} strokeWidth={2} />
              Bloquear edición
            </button>
          ) : null}
        </div>
      </header>

      {app.editing ? (
        <div className="border-b border-linen bg-[color-mix(in_oklab,var(--gold-500)_14%,white)]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-2 sm:px-6">
            <p className="me-auto text-sm font-medium text-forest-900">
              Modo edición activo. Los marcadores se guardan al instante.
            </p>
            <button
              type="button"
              onClick={app.exportJson}
              className="inline-flex h-9 items-center gap-2 rounded-full px-3 pe-2.5 text-sm text-forest-900"
            >
              <DownloadIcon size={16} strokeWidth={1.5} />
              Exportar JSON
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex h-9 items-center gap-2 rounded-full px-3 pe-2.5 text-sm text-forest-900"
            >
              <UploadIcon size={16} strokeWidth={1.5} />
              Importar JSON
            </button>
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              className="inline-flex h-9 items-center gap-2 rounded-full px-3 pe-2.5 text-sm text-red-900"
            >
              <ResetIcon size={16} strokeWidth={1.5} />
              Reiniciar
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void app.importJson(file);
                event.target.value = "";
              }}
            />
          </div>
        </div>
      ) : null}

      <main className="mx-auto max-w-7xl space-y-12 overflow-x-hidden px-4 py-8 sm:px-6 sm:py-12">
        {!app.hydrated ? (
          <p className="text-sm text-muted">Cargando tablero…</p>
        ) : null}

        <section id="grupos" className="scroll-mt-6">
          <SectionTitle
            step="01"
            title="Fase de grupos"
            text="Tres grupos de 4 parejas. Todos contra todos: 6 partidos por grupo, 18 en total. Clasifican el 1.° y 2.° de cada grupo."
          />
          <div className="mt-6 grid min-w-0 gap-6 xl:grid-cols-3">
            {(["A", "B", "C"] as const).map((id) => (
              <PoolCard
                key={id}
                title={GROUP_META[id].title}
                subtitle="4 parejas · todos contra todos"
                pool={view.groups[id]}
                qualifyCount={2}
                editing={app.editing}
                lotteryOrder={app.state.lottery[id] ?? []}
                onScore={app.saveScore}
                onLottery={app.saveLottery}
              />
            ))}
          </div>
        </section>

        <FlowNote>
          Clasifican 6 parejas: 1.° y 2.° de A, B y C. El cruce de semifinales se llena solo cuando cada grupo completa sus 6 partidos.
        </FlowNote>

        <section id="semifinales" className="scroll-mt-6">
          <SectionTitle
            step="02"
            title="Semifinales"
            text="Dos grupos de 3. Todos contra todos (3 partidos por semifinal). El 1.° va a la Gran Final y el 2.° al partido opcional por el 3.° puesto."
          />
          <div className="mt-6 grid min-w-0 gap-6 lg:grid-cols-2">
            {(["SF1", "SF2"] as const).map((id) => (
              <PoolCard
                key={id}
                title={SEMI_META[id].title}
                subtitle={SEMI_META[id].slots.join(" · ")}
                pool={view.semifinals[id]}
                qualifyCount={1}
                editing={app.editing}
                lotteryOrder={app.state.lottery[id] ?? []}
                onScore={app.saveScore}
                onLottery={app.saveLottery}
              />
            ))}
          </div>
        </section>

        <FlowNote>
          Gran Final: 1.° Semifinal 1 vs 1.° Semifinal 2. El 2.° de cada semifinal puede disputar el tercer puesto.
        </FlowNote>

        <section id="final" className="scroll-mt-6">
          <SectionTitle
            step="03"
            title="Gran Final y tercer puesto"
            text="La final define campeones y subcampeones, ambos con premio. El 3.° puesto es opcional y no tiene premio."
          />
          <div className="mt-6 grid min-w-0 gap-6 lg:grid-cols-2">
            <div className="surface-lift rounded-[24px] p-2">
              <div className="rounded-[16px] bg-forest-950 px-5 py-5 text-[#f6f4ef]">
                <div className="flex items-center gap-2 text-gold-400">
                  <TrophyIcon size={20} strokeWidth={2} />
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em]">Gran Final</p>
                </div>
                <h3 className="mt-2 font-display text-3xl">Campeones del Torneo</h3>
                <p className="mt-1 text-sm text-white/65">1.° Semifinal 1 vs 1.° Semifinal 2</p>
                <div className="mt-4">
                  <MatchCard
                    key={`${view.final.id}-${String(view.final.score.home)}-${String(view.final.score.away)}`}
                    match={view.final}
                    editing={app.editing}
                    onSave={(score) => app.saveScore(view.final.id, score)}
                  />
                </div>
              </div>
            </div>
            <div className="surface-lift rounded-[24px] p-2">
              <div className="rounded-[16px] bg-white px-5 py-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                  Partido por el tercer puesto · opcional
                </p>
                <h3 className="mt-2 font-display text-3xl text-forest-950">3.° Lugar</h3>
                <p className="mt-1 text-sm text-ink-soft">2.° Semifinal 1 vs 2.° Semifinal 2 · sin premio</p>
                <div className="mt-4">
                  <MatchCard
                    key={`${view.third.id}-${String(view.third.score.home)}-${String(view.third.score.away)}`}
                    match={view.third}
                    editing={app.editing}
                    onSave={(score) => app.saveScore(view.third.id, score)}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="podio" className="scroll-mt-6">
          <SectionTitle step="04" title="Podio con premios" text="El 1.° y 2.° lugar tienen premio. El tercer puesto, si se juega, es honorífico." />
          <div className="mt-6">
            <Podium podium={view.podium} />
          </div>
        </section>
      </main>

      <footer className="border-t border-linen">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-5 sm:px-6">
          <p className="text-xs text-muted">
            Campeonato de Cuarenta · Agroprotege
            {app.remoteEnabled ? (app.remoteOk ? " · sincronizado" : " · guardado local y en la nube") : " · guardado en este dispositivo"}
          </p>
          <button
            type="button"
            onClick={() => (app.editing ? app.lock() : setUnlockOpen(true))}
            className="inline-flex size-8 items-center justify-center rounded-full text-muted/45"
            aria-label={app.editing ? "Bloquear edición" : "Desbloquear edición"}
          >
            {app.editing ? <UnlockIcon size={14} strokeWidth={1.5} /> : <LockIcon size={14} strokeWidth={1.5} />}
          </button>
        </div>
      </footer>

      <Dialog open={rulesOpen} title="Reglamento y puntuación" onClose={() => setRulesOpen(false)} wide>
        <div className="space-y-4 text-sm leading-6 text-ink-soft">
          <p>
            El campeonato reúne 12 parejas en 3 grupos de 4. Se juega todos contra todos (3 rondas, 6 partidos por grupo, 18 en total). Clasifican las 2 mejores de cada grupo.
          </p>
          <ul className="list-disc space-y-1 ps-5">
            <li>Ganador del partido: <strong>2 puntos</strong>. Perdedor: <strong>0 puntos</strong>.</li>
            <li>En Cuarenta no hay empate: los marcadores de un partido completado no pueden ser iguales.</li>
            <li>
              Desempate, en este orden: 1) enfrentamiento directo (mini-tabla si hay 3 o más); 2) diferencia de puntos (anotados − recibidos); 3) mayor cantidad de puntos anotados; 4) sorteo.
            </li>
            <li>Semifinal 1: 1.° A, 2.° B, 1.° B. Semifinal 2: 1.° C, 2.° A, 2.° C.</li>
            <li>Gran Final: 1.° SF1 vs 1.° SF2. 3.° puesto opcional: 2.° SF1 vs 2.° SF2.</li>
            <li>Resumen: 18 + 6 + 1 = <strong>25 partidos</strong> (+ 1 opcional).</li>
          </ul>
        </div>
      </Dialog>

      <Dialog open={unlockOpen} title="Desbloquear edición" onClose={() => setUnlockOpen(false)}>
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (app.unlock(password)) {
              setPassword("");
              setUnlockError(null);
              setUnlockOpen(false);
            } else {
              setUnlockError("Clave incorrecta.");
            }
          }}
        >
          <p className="text-sm text-ink-soft">Ingresa la clave de organización para cargar marcadores en el tablero.</p>
          <input type="text" name="username" autoComplete="username" className="sr-only" defaultValue="agroprotege" tabIndex={-1} />
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="h-11 w-full rounded-[12px] border border-linen bg-cream px-3 text-sm"
            placeholder="Clave"
          />
          {unlockError ? <p className="text-sm text-red-800">{unlockError}</p> : null}
          <button
            type="submit"
            className="inline-flex h-10 items-center rounded-full bg-forest-800 px-4 pe-3.5 text-sm font-semibold text-white"
          >
            Entrar
          </button>
        </form>
      </Dialog>

      <Dialog open={resetOpen} title="Reiniciar resultados" onClose={() => setResetOpen(false)}>
        <p className="text-sm text-ink-soft">
          Se borrarán todos los marcadores y sorteos. Las parejas y el cuadro se mantienen. Esta acción no se puede deshacer.
        </p>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            className="inline-flex h-10 items-center rounded-full bg-red-900 px-4 text-sm font-semibold text-white"
            onClick={() => {
              app.reset();
              setResetOpen(false);
            }}
          >
            Sí, reiniciar
          </button>
          <button type="button" className="inline-flex h-10 items-center rounded-full px-4 text-sm" onClick={() => setResetOpen(false)}>
            Cancelar
          </button>
        </div>
      </Dialog>
    </div>
  );
}

function SectionTitle({ step, title, text }: { step: string; title: string; text: string }) {
  return (
    <div className="max-w-3xl">
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-600">{step}</p>
      <h2 className="font-display text-3xl text-forest-950 sm:text-4xl">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-ink-soft sm:text-base">{text}</p>
    </div>
  );
}

function FlowNote({ children }: { children: string }) {
  return (
    <p className="rounded-[16px] bg-forest-950 px-4 py-3 text-center text-sm text-gold-400">{children}</p>
  );
}
