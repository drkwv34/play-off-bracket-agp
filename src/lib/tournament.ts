import { deriveTournament, type DerivedPool, type DerivedTournament } from "./engine";
import type { TournamentState } from "./types";

export type ActiveTournamentStage = "groups" | "semifinals" | "final" | "podium";

export type PageSectionId = "groups" | "playoffs" | "grandFinal" | "podium";

export type StagePill = {
  stage: ActiveTournamentStage;
  href: "#fase-grupos" | "#fase-final" | "#gran-final" | "#podio";
  label: string;
};

export const STAGE_PILLS: readonly StagePill[] = [
  { stage: "groups", href: "#fase-grupos", label: "Fase de Grupos" },
  { stage: "semifinals", href: "#fase-final", label: "Semifinales" },
  { stage: "final", href: "#gran-final", label: "Gran Final" },
  { stage: "podium", href: "#podio", label: "Podio" },
] as const;

const STAGE_ORDER: readonly ActiveTournamentStage[] = [
  "groups",
  "semifinals",
  "final",
  "podium",
];

function poolSettled(pool: DerivedPool): boolean {
  return pool.complete && !pool.needsLottery;
}

function groupsSettled(view: DerivedTournament): boolean {
  return poolSettled(view.groups.A) && poolSettled(view.groups.B) && poolSettled(view.groups.C);
}

function semisSettled(view: DerivedTournament): boolean {
  return poolSettled(view.semifinals.SF1) && poolSettled(view.semifinals.SF2);
}

function finalsSettled(view: DerivedTournament): boolean {
  if (!view.final.complete || !view.podium.first) return false;
  if (view.thirdPlaceEnabled) return view.third.complete;
  return true;
}

export function activeStageFromView(view: DerivedTournament): ActiveTournamentStage {
  if (!groupsSettled(view)) return "groups";
  if (!semisSettled(view)) return "semifinals";
  if (!finalsSettled(view)) return "final";
  return "podium";
}

export function getActiveTournamentStage(state: TournamentState): ActiveTournamentStage {
  return activeStageFromView(deriveTournament(state));
}

export function orderedSectionsFromStage(stage: ActiveTournamentStage): PageSectionId[] {
  switch (stage) {
    case "groups":
      return ["groups", "playoffs", "podium"];
    case "semifinals":
      return ["playoffs", "groups", "podium"];
    case "final":
      return ["grandFinal", "playoffs", "groups", "podium"];
    case "podium":
      return ["podium", "playoffs", "groups"];
  }
}

export function getOrderedSections(state: TournamentState): PageSectionId[] {
  return orderedSectionsFromStage(getActiveTournamentStage(state));
}

export function stageIndex(stage: ActiveTournamentStage): number {
  return STAGE_ORDER.indexOf(stage);
}
