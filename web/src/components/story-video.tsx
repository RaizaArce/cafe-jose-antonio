"use client";

import { useRef, useState } from "react";

// The family's own montage. Never autoplays: it starts only when the
// visitor presses play, on every visit and reload.
export function StoryVideo({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);

  function togglePlay() {
    const video = ref.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }

  function toggleSound() {
    const video = ref.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  }

  const btn =
    "inline-flex min-h-11 items-center gap-2 border-2 border-paper/60 px-4 font-display text-[0.9rem] font-medium uppercase tracking-[0.12em] text-paper hover:border-paper hover:bg-paper hover:text-night";

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <div className="relative aspect-[576/1024] w-full max-w-[21rem] bg-black lg:min-h-0 lg:w-auto lg:max-w-full lg:flex-1">
        <video
          ref={ref}
          className="absolute inset-0 h-full w-full"
          poster="/img/historia-poster.jpg"
          preload="none"
          playsInline
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          aria-label="Video: Legado de café y cacao José Antonio. Fotos de la familia, el abuelo, el saco de yute y las bolsas de café."
        >
          <source src="/video/historia-jose-antonio.webm" type="video/webm" />
          <source src="/video/historia-jose-antonio.mp4" type="video/mp4" />
        </video>
        {!playing && (
          <button
            type="button"
            onClick={togglePlay}
            aria-label="Reproducir el video de la historia"
            className="absolute inset-0 grid place-items-center bg-black/25 transition-colors hover:bg-black/10"
          >
            <span className="grid h-20 w-20 place-items-center rounded-full border-2 border-paper bg-night/80">
              <svg aria-hidden viewBox="0 0 24 24" className="ml-1 h-8 w-8">
                <path d="M7 4.5 L19 12 L7 19.5 Z" fill="var(--paper)" stroke="var(--paper)" strokeWidth={1.5} strokeLinejoin="round" />
              </svg>
            </span>
          </button>
        )}
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <button type="button" onClick={togglePlay} className={btn}>
          {playing ? "Pausar" : "Reproducir"}
        </button>
        <button type="button" onClick={toggleSound} className={btn} aria-pressed={!muted}>
          <SoundIcon on={!muted} />
          {muted ? "Activar sonido" : "Silenciar"}
        </button>
      </div>
    </div>
  );
}

function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4">
      <path
        d="M4 9.5 L8 9.5 L13 5 L13 19 L8 14.5 L4 14.5 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {on ? (
        <path d="M16.5 8.5 C18.2 10.5 18.2 13.5 16.5 15.5 M19 6 C22 9.5 22 14.5 19 18" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
      ) : (
        <path d="M16.5 9.5 L21 14.5 M21 9.5 L16.5 14.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
      )}
    </svg>
  );
}
