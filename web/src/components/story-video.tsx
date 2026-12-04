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
    "inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[0.95rem] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dorado-2";

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <div className="relative aspect-[576/1024] w-full max-w-[21rem] bg-black lg:min-h-0 lg:w-auto lg:max-w-full lg:flex-1">
        <video
          ref={ref}
          className="absolute inset-0 h-full w-full cursor-pointer"
          onClick={togglePlay}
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
            className="absolute inset-0 grid place-items-center bg-black/30 transition-colors hover:bg-black/15"
          >
            <span className="grid h-20 w-20 place-items-center rounded-full bg-dorado shadow-lg">
              <svg aria-hidden viewBox="0 0 24 24" className="ml-1 h-8 w-8">
                <path d="M7 4.5 L19 12 L7 19.5 Z" fill="#2a1a10" stroke="#2a1a10" strokeWidth={1.5} strokeLinejoin="round" />
              </svg>
            </span>
          </button>
        )}
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <button type="button" onClick={togglePlay} className={`${btn} bg-cafe text-crema hover:bg-cafe-2`}>
          <PlayIcon playing={playing} />
          {playing ? "Pausar" : "Reproducir"}
        </button>
        <button type="button" onClick={toggleSound} className={`${btn} border-2 border-cafe text-cafe hover:bg-cafe hover:text-crema`} aria-pressed={!muted}>
          <SoundIcon on={!muted} />
          {muted ? "Activar sonido" : "Silenciar"}
        </button>
      </div>
    </div>
  );
}

function PlayIcon({ playing }: { playing: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
      {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5l11 7-11 7z" />}
    </svg>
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
