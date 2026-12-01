"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { prepReels, type Shot } from "@/data/prep-reel";

const SHOT_MS = 4200;

type Phase = "idle" | "playing" | "done";

function Steam({ at }: { at: [number, number] }) {
  return (
    <span aria-hidden className="pointer-events-none absolute" style={{ left: `${at[0]}%`, top: `${at[1]}%` }}>
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="prep-steam" style={{ animationDelay: `${i * 0.85}s`, left: `${(i % 2 ? 1 : -1) * 0.6}rem` }} />
      ))}
    </span>
  );
}

// A short, silent reel of the preparation that ends on the served drink.
// At rest it shows the result ("Así lo recibes"); it plays only on request.
export function PrepReel({ recipeId, onStep }: { recipeId: string; onStep?: (step: number | null) => void }) {
  const reel = prepReels[recipeId];
  const [phase, setPhase] = useState<Phase>("idle");
  const [index, setIndex] = useState(0);
  const [run, setRun] = useState(0);

  const frames: (Shot | (typeof reel)["served"])[] = [...reel.shots, reel.served];
  const servedIndex = reel.shots.length;
  const active = phase === "playing" ? index : servedIndex;
  const isServed = active === servedIndex;
  const lastStep = reel.shots.at(-1)?.step ?? null;

  useEffect(() => {
    if (phase !== "playing") return;
    const t = setTimeout(() => {
      if (index + 1 >= servedIndex) {
        setPhase("done");
      } else {
        setIndex(index + 1);
      }
    }, SHOT_MS);
    return () => clearTimeout(t);
  }, [phase, index, servedIndex]);

  useEffect(() => {
    if (phase === "idle") onStep?.(null);
    else if (phase === "done") onStep?.(lastStep);
    else onStep?.(reel.shots[index].step);
  }, [phase, index, reel, lastStep, onStep]);

  function play() {
    setIndex(0);
    setRun((r) => r + 1);
    setPhase("playing");
  }

  const shot = !isServed ? reel.shots[active] : null;

  return (
    <figure className="m-0 border border-paper/35 bg-night-deep">
      <div className="relative aspect-[16/10] w-full overflow-hidden">
        {frames.map((f, i) => {
          const on = i === active;
          return (
            <div
              key={i}
              aria-hidden={!on}
              className="absolute inset-0 transition-opacity duration-700 ease-out"
              style={{ opacity: on ? 1 : 0 }}
            >
              <Image
                key={on ? `${run}-${phase}` : "rest"}
                src={f.src}
                alt={on ? ("title" in f ? f.title : f.caption) : ""}
                fill
                quality={85}
                sizes="(min-width: 80rem) 36rem, (min-width: 60rem) 45vw, 100vw"
                className={`object-cover ${on ? "prep-push" : ""}`}
                style={{ transformOrigin: `${f.focus[0]}% ${f.focus[1]}%` }}
                priority={i === servedIndex}
              />
              {on && f.steam && <Steam at={f.steam} />}
            </div>
          );
        })}

        <div aria-hidden className="prep-light pointer-events-none absolute inset-0" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-night-deep/90 via-night-deep/40 to-transparent" />

        {phase === "playing" && (
          <div aria-hidden className="absolute inset-x-3 top-3 flex gap-1">
            {reel.shots.map((_, i) => (
              <span key={i} className="h-[3px] flex-1 overflow-hidden bg-paper/30">
                <span
                  key={`${run}-${i}-${i === index}`}
                  className={`block h-full bg-yellow ${i < index ? "w-full" : i === index ? "prep-bar" : "w-0"}`}
                  style={{ animationDuration: `${SHOT_MS}ms` }}
                />
              </span>
            ))}
          </div>
        )}

        <figcaption aria-live="polite" className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
          {shot ? (
            <p key={`${run}-${active}`} className="barista-say">
              <span className="font-display text-[0.75rem] font-medium uppercase tracking-[0.16em] text-paper/75">
                Paso {shot.step + 1}
              </span>
              <span className="mt-1 block font-display text-[clamp(1.15rem,2.2vw,1.5rem)] font-medium leading-tight text-paper">
                {shot.caption}
              </span>
            </p>
          ) : (
            <p key={`served-${run}-${phase}`} className="barista-say">
              <span className="block font-script text-[clamp(1.9rem,3.6vw,2.6rem)] leading-none text-yellow">
                Así lo recibes
              </span>
              <span className="mt-1 block font-display text-[clamp(1rem,1.8vw,1.2rem)] font-medium uppercase tracking-[0.1em] text-paper">
                {reel.served.title}
              </span>
            </p>
          )}
        </figcaption>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-paper/35 p-3">
        <p className="font-display text-[0.75rem] uppercase tracking-[0.16em] text-paper/70">
          {phase === "playing" ? "Preparando…" : `Preparación rápida · ${Math.round(((reel.shots.length + 1) * SHOT_MS) / 1000)} s`}
        </p>
        <button
          type="button"
          onClick={play}
          disabled={phase === "playing"}
          className="inline-flex min-h-11 items-center justify-center gap-2 border-2 border-yellow bg-yellow px-4 font-display text-[0.9rem] font-medium uppercase tracking-[0.12em] text-night transition-colors hover:border-orange hover:bg-orange disabled:opacity-50"
        >
          <svg aria-hidden viewBox="0 0 12 12" className="h-3 w-3 fill-current">
            <path d="M2 1l9 5-9 5z" />
          </svg>
          {phase === "done" ? "Ver otra vez" : "Ver cómo se prepara"}
        </button>
      </div>
    </figure>
  );
}
