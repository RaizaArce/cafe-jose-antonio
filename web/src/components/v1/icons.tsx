// Line icons drawn for this site (stroke only, slightly uneven like a pen),
// instead of a generic icon set.
type P = { className?: string };
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const IconMountain = ({ className }: P) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden {...base}>
    <path d="M3 26 L12.5 11 L17 18 L20.5 13 L29 26 Z" />
    <path d="M10.2 14.6 L12.5 16.4 L14.6 14.4" />
    <path d="M23 7.5 c1.6 0 2.8 1.2 2.8 2.7" />
  </svg>
);

export const IconHat = ({ className }: P) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden {...base}>
    <path d="M3 21.5 c4 2.6 22 2.6 26 0" />
    <path d="M8.5 21 c0.4-5 1.3-10.2 3.4-11.6 c1.6-1 3 0.7 4.1 0.7 s2.5-1.7 4.1-0.7 c2.1 1.4 3 6.6 3.4 11.6" />
    <path d="M9.4 17.2 c4 1.3 9.2 1.3 13.2 0" />
  </svg>
);

export const IconShop = ({ className }: P) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden {...base}>
    <path d="M5 13 V27 H27 V13" />
    <path d="M3.5 13 L6.5 5.5 H25.5 L28.5 13 c-1.6 2-4.4 2-6 0 c-1.6 2-4.4 2-6.2 0 c-1.8 2-4.6 2-6.2 0 c-1.6 2-4.4 2-6.6 0 Z" />
    <path d="M13 27 V19.5 H19 V27" />
  </svg>
);

export const IconTruck = ({ className }: P) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden {...base}>
    <path d="M3 8.5 H19 V22 H3 Z" />
    <path d="M19 12.5 H25 L29 17 V22 H19" />
    <circle cx="8.5" cy="23.5" r="2.4" />
    <circle cx="23.5" cy="23.5" r="2.4" />
  </svg>
);

export const IconWallet = ({ className }: P) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden {...base}>
    <path d="M4 9.5 H26 a2 2 0 0 1 2 2 V24 a2 2 0 0 1 -2 2 H6 a2 2 0 0 1 -2 -2 Z" />
    <path d="M4 9.5 L21 5 L22.5 9.5" />
    <path d="M28 15 H22 a2.5 2.5 0 0 0 0 5 H28" />
  </svg>
);

export const IconChat = ({ className }: P) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden {...base}>
    <path d="M5 7 H27 V21 H14 L8 26 V21 H5 Z" />
    <path d="M10 12.5 H22 M10 16 H18" />
  </svg>
);

export const IconWhatsApp = ({ className }: P) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
    <path d="M12 2.2a9.7 9.7 0 0 0-8.3 14.8L2.3 21.8l4.9-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 1 1 12 19.9Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .2-1.2c-.1-.2-.3-.2-.5-.3Z" />
  </svg>
);
