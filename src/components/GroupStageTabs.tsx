"use client";

export type GroupStageView = "table" | "matches";

const TABS: Array<{ id: GroupStageView; label: string }> = [
  { id: "table", label: "Tabla" },
  { id: "matches", label: "Partidas" },
];

export function GroupStageTabs({
  value,
  onChange,
}: {
  value: GroupStageView;
  onChange: (next: GroupStageView) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="Vista de la fase de grupos"
      className="shadow-ring mt-5 inline-flex rounded-full bg-white p-1"
    >
      {TABS.map((tab) => {
        const selected = value === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`group-tab-${tab.id}`}
            aria-selected={selected}
            aria-controls="group-stage-panel"
            className={`h-9 rounded-full px-4 text-sm font-semibold transition-colors duration-150 ease-out ${
              selected ? "bg-forest-950 text-[#f6f4ef]" : "text-ink-soft hover:text-forest-900"
            }`}
            onClick={() => onChange(tab.id)}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
