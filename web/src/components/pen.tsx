// The catador's pen: strokes that draw themselves when their parent is marked.

export function PenCircle({ className = "", drawn = false }: { className?: string; drawn?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 220 64"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute ${className}`}
    >
      <path
        className={`pen-stroke ${drawn ? "pen-draw-once" : ""}`}
        style={{ ["--len" as string]: 560 }}
        d="M14 34 C10 14 70 5 124 6 C182 8 214 18 211 33 C208 50 150 59 98 57 C46 55 8 48 9 31 C10 20 32 13 52 11"
      />
    </svg>
  );
}

export function PenCheck({ on, className = "" }: { on: boolean; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 40 36" className={`pointer-events-none ${className}`}>
      <path
        className="pen-stroke"
        data-on={on}
        style={{ ["--len" as string]: 70 }}
        d="M4 20 C8 23 12 27 15 31 C21 20 28 11 37 4"
      />
    </svg>
  );
}

// A margin note's arrow, drawn once on load.
export function PenArrow({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 90 40" className={`pointer-events-none ${className}`}>
      <path
        className="pen-stroke pen-draw-once"
        style={{ ["--len" as string]: 140 }}
        d="M86 30 C66 34 34 30 10 12 M10 12 L22 13 M10 12 L13 23"
      />
    </svg>
  );
}

export function PenUnderline({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 300 14"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute ${className}`}
    >
      <path
        className="pen-stroke pen-draw-once"
        style={{ ["--len" as string]: 320 }}
        d="M3 9 C60 4 120 11 180 7 C220 5 260 6 297 8"
      />
    </svg>
  );
}
