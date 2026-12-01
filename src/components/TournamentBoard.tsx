"use client";

import { Fragment, useRef, useState, type ReactNode } from "react";
import { GROUP_META, qualifierDestination } from "@/lib/catalog";
import { useTournament } from "@/hooks/useTournament";
import {
  activeStageFromView,
  orderedSectionsFromStage,
  STAGE_PILLS,
  type PageSectionId,
} from "@/lib/tournament";
import type { GroupId, RankedTeam } from "@/lib/types";
import {
  CardsMark,
  DownloadIcon,
  LockIcon,
  ResetIcon,
  ScrollIcon,
  UnlockIcon,
  UploadIcon,
} from "./icons";
import { Dialog } from "./Dialog";
import { GroupStageTabs, type GroupStageView } from "./GroupStageTabs";
import { HorizontalScroller } from "./HorizontalScroller";
import { GrandFinalHero, PlayoffBracket } from "./PlayoffBracket";
import { Podium } from "./Podium";
import { PoolCard } from "./PoolCard";
import { StageRail } from "./StageRail";

function groupBadge(groupId: GroupId) {
  return (row: RankedTeam) => {
    if (row.needsLottery) return null;
    if (row.rank === 1 || row.rank === 2) {
      return `→ ${qualifierDestination(groupId, row.rank)}`;
    }
    return null;
  };
}

export function TournamentBoard() {
  const app = useTournament();
  const [rulesOpen, setRulesOpen] = useState(false);
  const [unlockOpen, setUnlockOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [groupView, setGroupView] = useState<GroupStageView>("table");
  const fileRef = useRef<HTMLInputElement>(null);
  const { view } = app;
  const progress = Math.round((view.requiredPlayed / view.requiredTotal) * 100);
  const stage = activeStageFromView(view);
  const sections = orderedSectionsFromStage(stage);
  const skipHref = STAGE_PILLS.find((pill) => pill.stage === stage)?.href ?? "#fase-grupos";

  const sectionStep = (id: PageSectionId) =>
    String(sections.indexOf(id) + 1).padStart(2, "0");

  const groupsSection = (
    <section id="fase-grupos" className="scroll-mt-6">
      <SectionTitle
        step={sectionStep("groups")}
        title="Fase de grupos"
        text="Tres grupos de 4 parejas. Todos contra todos: 6 partidas por grupo, 18 en total. Clasifican el 1.° y 2.° de cada grupo."
      />
      <p className="mt-4 rounded-[16px] bg-forest-950 px-4 py-3 text-center text-sm text-gold-400">
        Clasifican 6 parejas: 1.° y 2.° de A, B y C. Semifinal 1 espera a 1.° A, 2.° B y 1.° B; Semifinal 2 espera a
        1.° C, 2.° A y 2.° C.
      </p>
      <div className="mt-6">
        <GroupStageTabs value={groupView} onChange={setGroupView} />
      </div>
      <p className="mt-3 text-xs text-muted sm:hidden">Desliza en horizontal para ver los tres grupos a la vez.</p>
      <HorizontalScroller className="mt-6">
        <div
          role="tabpanel"
          id="group-stage-panel"
          aria-labelledby={`group-tab-${groupView}`}
          className="grid min-w-[1024px] grid-cols-3 gap-6"
        >
          {(["A", "B", "C"] as const).map((id) => (
            <PoolCard
              key={id}
              title={GROUP_META[id].title}
              subtitle="4 parejas · todos contra todos"
              pool={view.groups[id]}
              qualifyCount={2}
              badgeFor={groupBadge(id)}
              view={groupView}
              editing={app.editing}
              lotteryOrder={app.state.lottery[id] ?? []}
              onScore={app.saveScore}
              onLottery={app.saveLottery}
            />
          ))}
        </div>
      </HorizontalScroller>
    </section>
  );

  const playoffsSection = (
    <PlayoffBracket
      view={view}
      editing={app.editing}
      onScore={app.saveScore}
      onLottery={app.saveLottery}
      onThirdPlaceEnabled={app.saveThirdPlaceEnabled}
      mode={stage === "final" ? "semis" : "full"}
      emphasizeSemis={stage === "semifinals"}
      step={sectionStep("playoffs")}
    />
  );

  const grandFinalSection = (
    <GrandFinalHero
      view={view}
      editing={app.editing}
      onScore={app.saveScore}
      onLottery={app.saveLottery}
      onThirdPlaceEnabled={app.saveThirdPlaceEnabled}
      step={sectionStep("grandFinal")}
    />
  );

  const podiumSection = (
    <section id="podio" className="scroll-mt-6">
      <SectionTitle
        step={sectionStep("podium")}
        title="Podio con premios"
        text={
          view.thirdPlaceEnabled
            ? "El 1.° y 2.° lugar tienen premio. El tercer puesto, si se juega, es honorífico."
            : "Campeón y subcampeón se definen en la Gran Final. Ambos tienen premio."
        }
      />
      <div className="mt-6">
        <Podium podium={view.podium} showThird={view.thirdPlaceEnabled} />
      </div>
    </section>
  );

  const sectionNodes: Record<PageSectionId, ReactNode> = {
    groups: groupsSection,
    playoffs: playoffsSection,
    grandFinal: grandFinalSection,
    podium: podiumSection,
  };

  return (
    <div className="relative z-10">
      <a
        href={skipHref}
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
                {view.requiredPlayed} / {view.requiredTotal} partidas
              </span>
            </div>
            <div className="mt-2 h-2.5 overflow-clip rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-gold-600 to-gold-400 transition-[width] duration-300 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-white/55">
              18 grupos + 6 semifinales + 1 gran final
              {view.thirdPlaceEnabled ? (view.optionalPlayed ? " · 3.° puesto jugado" : " · 3.° puesto activo") : ""}
            </p>
          </div>
        </div>
        <div className="gold-rule" />
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-3 sm:px-6">
          <StageRail active={stage} />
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

      {app.saveError ? (
        <div className="border-b border-red-200 bg-red-50">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-2 sm:px-6">
            <p className="me-auto text-sm text-red-900">{app.saveError}</p>
            <button
              type="button"
              onClick={() => {
                setUnlockError(null);
                setUnlockOpen(true);
              }}
              className="inline-flex h-9 items-center rounded-full bg-red-900 px-3.5 text-sm font-semibold text-white"
            >
              Desbloquear edición
            </button>
          </div>
        </div>
      ) : null}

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

      <main className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 sm:py-12">
        {!app.hydrated ? <p className="text-sm text-muted">Cargando tablero…</p> : null}
        {sections.map((id) => (
          <Fragment key={id}>{sectionNodes[id]}</Fragment>
        ))}
      </main>

      <footer className="border-t border-linen">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-5 sm:px-6">
          <p className="text-xs text-muted">
            Campeonato de Cuarenta · Agroprotege
            {app.remoteEnabled
              ? app.remoteOk
                ? " · sincronizado"
                : " · guardado local y en la nube"
              : " · guardado en este dispositivo"}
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
            El campeonato reúne 12 parejas en 3 grupos de 4. Se juega todos contra todos (3 rondas, 6 partidas por
            grupo, 18 en total). Clasifican las 2 mejores de cada grupo.
          </p>
          <ul className="list-disc space-y-1 ps-5">
            <li>
              Ganador de la partida: <strong>2 puntos</strong>. Perdedor: <strong>0 puntos</strong>.
            </li>
            <li>En Cuarenta no hay empate: los marcadores de una partida completada no pueden ser iguales.</li>
            <li>
              Desempate, en este orden: 1) enfrentamiento directo (mini-tabla si hay 3 o más); 2) diferencia de puntos
              (anotados − recibidos); 3) mayor cantidad de puntos anotados; 4) sorteo.
            </li>
            <li>Semifinal 1: 1.° A, 2.° B, 1.° B. Semifinal 2: 1.° C, 2.° A, 2.° C. Cada una es un triangular de 3 partidas.</li>
            <li>
              Gran Final: 1.° SF1 vs 1.° SF2, a una partida. El 3.° puesto (2.° SF1 vs 2.° SF2) es opcional.
            </li>
            <li>
              Resumen: 18 + 6 + 1 = <strong>25 partidas</strong> (+ 1 opcional).
            </li>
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
          <input
            type="text"
            name="username"
            autoComplete="username"
            className="sr-only"
            defaultValue="agroprotege"
            tabIndex={-1}
          />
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
          Se borrarán todos los marcadores y sorteos. Las parejas y el cuadro se mantienen. Esta acción no se puede
          deshacer.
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
