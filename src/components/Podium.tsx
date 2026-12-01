import { PAIR_BY_ID } from "@/lib/catalog";
import type { Podium as PodiumData } from "@/lib/engine";
import { pairLine } from "@/lib/format";
import { MedalIcon, TrophyIcon } from "./icons";

function PlaceCard({
  place,
  title,
  pairId,
  prize,
  tone,
}: {
  place: string;
  title: string;
  pairId: PodiumData["first"];
  prize: boolean;
  tone: "gold" | "silver" | "bronze";
}) {
  const pair = pairId ? PAIR_BY_ID[pairId] : null;
  const tones = {
    gold: "from-[#f8e7b5] to-[#e8c56b] text-forest-950",
    silver: "from-[#eef2f4] to-[#c9d1d7] text-forest-950",
    bronze: "from-[#f3e6d6] to-[#d7b48a] text-forest-950",
  };

  return (
    <article className={`relative overflow-clip rounded-[24px] bg-gradient-to-b p-2 ${tones[tone]}`}>
      <div className="rounded-[16px] bg-white/70 px-4 py-5 backdrop-blur-[2px]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em]">{place}</p>
            <h3 className="font-display text-2xl">{title}</h3>
          </div>
          {tone === "gold" ? (
            <TrophyIcon size={28} strokeWidth={2} className="text-gold-600" />
          ) : (
            <MedalIcon size={26} strokeWidth={2} className={tone === "silver" ? "text-slate-500" : "text-amber-800"} />
          )}
        </div>
        {prize ? (
          <p className="mt-3 inline-flex items-center gap-1 rounded-full bg-forest-900 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-400">
            <TrophyIcon size={12} strokeWidth={2.5} />
            Con premio
          </p>
        ) : (
          <p className="mt-3 inline-flex rounded-full bg-white/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
            Sin premio
          </p>
        )}
        <div className="mt-4">
          {pair ? (
            <>
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-gold-600">{pair.label}</p>
              <p className="font-display text-xl leading-tight">{pairLine(pair.id)}</p>
              <p className="mt-1 text-sm text-ink-soft">
                {pair.players[0]} · {pair.players[1]}
              </p>
            </>
          ) : (
            <p className="text-sm text-ink-soft">Se define al terminar la llave.</p>
          )}
        </div>
      </div>
    </article>
  );
}

export function Podium({ podium, showThird }: { podium: PodiumData; showThird: boolean }) {
  return (
    <div className={`grid gap-4 ${showThird ? "lg:grid-cols-3" : "md:grid-cols-2"}`}>
      <div className={showThird ? "lg:order-2 lg:-mt-4" : "md:order-2 md:-mt-2"}>
        <PlaceCard place="1.° Lugar" title="Campeones del Torneo" pairId={podium.first} prize tone="gold" />
      </div>
      <div className={showThird ? "lg:order-1" : "md:order-1"}>
        <PlaceCard place="2.° Lugar" title="Subcampeones" pairId={podium.second} prize tone="silver" />
      </div>
      {showThird ? (
        <div className="lg:order-3">
          <PlaceCard place="3.° Lugar" title="Tercer puesto" pairId={podium.third} prize={false} tone="bronze" />
        </div>
      ) : null}
    </div>
  );
}
