// A printed 1–10 scale with hand pen marks in the scored boxes.
// Static on purpose: the value must read without any script or motion.
export function TickScale({ value, label }: { value: number; label: string }) {
  const cell = 14;
  const gap = 3;
  return (
    <svg
      viewBox={`0 0 ${10 * cell + 9 * gap} ${cell}`}
      role="img"
      aria-label={`${label}: ${value} de 10`}
      className="block h-[0.95rem] w-full max-w-[11rem]"
    >
      {Array.from({ length: 10 }, (_, i) => {
        const x = i * (cell + gap);
        const filled = i < value;
        // Slight per-box wobble so the marks read as handwritten.
        const w = ((i * 7) % 5) - 2;
        return (
          <g key={i}>
            <rect
              x={x + 0.5}
              y={0.5}
              width={cell - 1}
              height={cell - 1}
              fill="none"
              stroke="var(--ink)"
              strokeOpacity={0.4}
              strokeWidth={1}
            />
            {filled && (
              <path
                d={`M${x + 2.5} ${cell - 3 + w * 0.3} L${x + cell - 2.5} ${2.5 - w * 0.3} M${x + 3.5} ${cell - 1.5} L${x + cell - 1.5} ${4 + w * 0.2}`}
                fill="none"
                stroke="var(--pen)"
                strokeWidth={2}
                strokeLinecap="round"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}
