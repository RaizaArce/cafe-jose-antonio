"use client";

import { useCallback, useId, useState } from "react";
import { PrepReel } from "@/components/prep-reel";
import { coffees, recipes } from "@/data/site";

export function Recipes() {
  const [active, setActive] = useState(recipes[0].id);
  const [liveStep, setLiveStep] = useState<number | null>(null);
  const onStep = useCallback((s: number | null) => setLiveStep(s), []);
  const base = useId();
  const recipe = recipes.find((r) => r.id === active)!;
  const suggested =
    recipe.suggested === "cacao"
      ? "Minitabletas de cacao 70 %"
      : `Café ${coffees.find((c) => c.id === recipe.suggested)?.name}`;

  function onKey(e: React.KeyboardEvent, index: number) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (index + (e.key === "ArrowRight" ? 1 : -1) + recipes.length) % recipes.length;
    setActive(recipes[next].id);
    document.getElementById(`${base}-tab-${recipes[next].id}`)?.focus();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[18rem_1fr] lg:gap-12">
      <div role="tablist" aria-label="Métodos de preparación" aria-orientation="vertical" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-0 lg:overflow-visible">
        {recipes.map((r, i) => {
          const selected = r.id === active;
          return (
            <button
              key={r.id}
              id={`${base}-tab-${r.id}`}
              role="tab"
              aria-selected={selected}
              aria-controls={`${base}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => {
                setActive(r.id);
                setLiveStep(null);
              }}
              onKeyDown={(e) => onKey(e, i)}
              className={`shrink-0 border border-paper/30 px-4 py-3 text-left font-display text-[1.05rem] font-medium uppercase tracking-[0.1em] transition-colors lg:border-x-0 lg:border-t-0 lg:px-0 lg:py-4 ${
                selected ? "bg-paper text-night lg:bg-transparent lg:text-yellow" : "text-paper/80 hover:text-paper"
              }`}
            >
              {r.method}
            </button>
          );
        })}
      </div>

      <div id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-tab-${active}`} className="@container min-w-0">
        <div className="grid gap-8 @[60rem]:grid-cols-[minmax(0,1fr)_minmax(22rem,30rem)] @[60rem]:gap-10">
        <div className="min-w-0">
        <h3 className="font-display text-[2.4rem] font-bold leading-[0.95] text-paper sm:text-[3.4rem]">
          {recipe.method}
        </h3>
        <p className="mt-2 font-script text-[1.7rem] leading-tight text-yellow sm:text-[2rem]">{recipe.forWhat}</p>

        <dl className="mt-7 grid grid-cols-2 border-l border-t border-paper/35 @[72rem]:grid-cols-4">
          {[
            ["Dosis", recipe.dose],
            ["Molienda", recipe.grind],
            ["Agua", recipe.water],
            ["Tiempo", recipe.time],
          ].map(([k, v]) => (
            <div key={k} className="border-b border-r border-paper/35 p-4">
              <dt className="font-display text-[0.8rem] font-medium uppercase tracking-[0.16em] text-paper/75">{k}</dt>
              <dd className="mt-1.5 text-[1.05rem] leading-snug text-paper">{v}</dd>
            </div>
          ))}
        </dl>

        <ol className="mt-7 max-w-[62ch] space-y-3">
          {recipe.steps.map((s, i) => (
            <li
              key={s}
              aria-current={liveStep === i ? "step" : undefined}
              className={`grid grid-cols-[2rem_1fr] gap-2 border-l-2 pl-3 text-[1.08rem] leading-relaxed transition-colors ${
                liveStep === i
                  ? "border-yellow text-paper"
                  : liveStep !== null && i < liveStep
                    ? "border-paper/20 text-paper/50"
                    : "border-transparent text-paper/90"
              }`}
            >
              <span className="tabular font-display font-bold text-yellow">{i + 1}.</span>
              {s}
            </li>
          ))}
        </ol>

        <p className="mt-7 text-paper/85">
          Recomendado: <strong className="font-bold text-paper">{suggested}</strong>
        </p>
        </div>
        <div className="order-first @[60rem]:order-none @[60rem]:self-start">
          <PrepReel key={recipe.id} recipeId={recipe.id} onStep={onStep} />
        </div>
        </div>
      </div>
    </div>
  );
}
