import { STAGE_PILLS, stageIndex, type ActiveTournamentStage } from "@/lib/tournament";
import { CheckIcon } from "./icons";

export function StageRail({ active }: { active: ActiveTournamentStage }) {
  const current = stageIndex(active);

  return (
    <nav aria-label="Etapa del campeonato" className="flex flex-wrap items-center gap-1.5">
      {STAGE_PILLS.map((pill, index) => {
        const done = index < current;
        const currentStep = index === current;
        return (
          <span key={pill.stage} className="inline-flex shrink-0 items-center gap-1">
            {index > 0 ? (
              <span className="mx-0.5 hidden h-px w-3 bg-white/25 sm:block" aria-hidden="true" />
            ) : null}
            <a
              href={pill.href}
              aria-current={currentStep ? "step" : undefined}
              className={`inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 pe-2.5 text-[13px] font-medium transition-colors duration-150 ease-out ${
                currentStep
                  ? "bg-gold-500 text-forest-950"
                  : done
                    ? "bg-white/10 text-gold-400 hover:bg-white/14"
                    : "text-white/65 hover:bg-white/10 hover:text-white"
              }`}
            >
              {done ? <CheckIcon size={13} strokeWidth={2} /> : null}
              {pill.label}
            </a>
          </span>
        );
      })}
    </nav>
  );
}
