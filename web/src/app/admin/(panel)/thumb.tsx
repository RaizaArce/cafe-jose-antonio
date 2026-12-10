/** Small product photo for panel lists; an empty box when there is none. */
export function Thumb({ src, size = "h-10 w-10" }: { src: string | null | undefined; size?: string }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" loading="lazy" className={`${size} shrink-0 border border-ink/30 bg-paper-deep object-contain`} />
  ) : (
    <span aria-hidden className={`${size} inline-block shrink-0 border border-dashed border-ink/30`} />
  );
}
