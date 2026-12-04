// Line icons drawn for this site (stroke only, slightly uneven like a pen),
// instead of a generic icon set.
type P = { className?: string };
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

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

const solid = { fill: "currentColor" } as const;

export const IconFacebook = ({ className }: P) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden {...solid}>
    <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21z" />
  </svg>
);

export const IconInstagram = ({ className }: P) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth={1.5}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.3" cy="6.7" r="0.9" fill="currentColor" stroke="none" />
  </svg>
);

export const IconTikTok = ({ className }: P) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden {...solid}>
    <path d="M16.6 3c.3 2.3 1.7 3.8 4 4v3.1c-1.4.1-2.7-.3-4-1.1v6.1c0 3.6-3.1 6.2-6.6 5.6-2.3-.4-4.1-2.3-4.4-4.6-.5-3.6 2.6-6.6 6.2-6v3.2c-1.5-.5-3.1.5-3.1 2.1 0 1.2 1 2.2 2.2 2.2 1.3 0 2.3-1 2.3-2.4V3z" />
  </svg>
);

const tinted = { ...base, strokeWidth: 1.7 } as const;

// Value-strip icons: coloured stroke with a soft tint of the same colour.
export const IconLeaf = ({ className }: P) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden {...tinted}>
    <path d="M7 25 C5 14 12 5.5 27 4.5 C28 19 20 27 9 25.5 Z" fill="currentColor" fillOpacity={0.16} />
    <path d="M5 28 C9 21 14 15.5 21.5 10.5" />
    <path d="M13 17.5 l-1.2 -4.5 M17 14.2 l3.8 0.6" />
  </svg>
);

export const IconCacao = ({ className }: P) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden {...tinted}>
    <path d="M7 25.5 C3 19.5 8 8 18 5 C25 3 29.5 8 26.5 15 C23.5 23 12.5 29.5 7 25.5 Z" fill="currentColor" fillOpacity={0.16} />
    <path d="M9 23 C12.5 16.5 17.5 11 24.5 8" />
    <path d="M11.5 12.5 c1.2 1.6 1.5 3.6 1 5.6 M16.5 9 c1.2 1.6 1.5 3.6 1 5.6 M15 20.5 c1.6 -.6 3.5 -.4 5 .6" />
  </svg>
);

export const IconDiamond = ({ className }: P) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden {...tinted}>
    <path d="M3.5 12 L9.5 4.5 H22.5 L28.5 12 L16 28 Z" fill="currentColor" fillOpacity={0.16} />
    <path d="M3.5 12 H28.5 M12.5 4.5 L11 12 L16 28 L21 12 L19.5 4.5" />
  </svg>
);

export const IconHandshake = ({ className }: P) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden {...tinted}>
    <path d="M2 11.5 L7 8.5 L11.5 16.5 L7 19.5 Z M30 11.5 L25 8.5 L20.5 16.5 L25 19.5 Z" fill="currentColor" fillOpacity={0.16} />
    <path d="M9.5 10 C12 8 14 8 16.5 9.5 L13 12.5 c-.8 .8 .2 2.3 1.5 1.6 L18 12 L23 16.5" />
    <path d="M9 17.5 L13 21.5 c.8 .8 2 .3 1.8-.8 M12 19 l3.5 3.5 c.8 .8 2 .2 1.8-.9 M15 18.5 l3.5 3 c.9 .7 2-.1 1.6-1.1 M17.5 16.8 l3.2 2.6 c.9 .6 2-.4 1.4-1.3" />
  </svg>
);

export const IconShield = ({ className }: P) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden {...base}>
    <path d="M16 3.5 L27 7.5 V15 C27 21.5 22.5 26.5 16 28.5 C9.5 26.5 5 21.5 5 15 V7.5 Z" />
    <path d="M11 15.5 L14.5 19 L21.5 11.5" />
  </svg>
);

export const IconHeadset = ({ className }: P) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden {...base}>
    <path d="M6 18 V15 C6 9 10.5 5 16 5 S26 9 26 15 V18" />
    <rect x="4" y="17" width="5" height="8" rx="2" />
    <rect x="23" y="17" width="5" height="8" rx="2" />
    <path d="M25.5 25 C25 27.5 22 28.5 18 28.5" />
  </svg>
);

export const IconCart = ({ className }: P) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden {...base}>
    <path d="M3 5 H7 L10.5 20.5 H25 L28 10 H8.5" />
    <circle cx="12.5" cy="25.5" r="2" />
    <circle cx="23" cy="25.5" r="2" />
  </svg>
);

export const IconCup = ({ className }: P) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden {...base}>
    <path d="M5 12 H23 V18 C23 23 19 26 14 26 S5 23 5 18 Z" />
    <path d="M23 14 H25.5 C28 14 28 20 25 20 H22.5" />
    <path d="M3 28.5 H25" />
    <path d="M11 4 c-1.5 2 1.5 3 0 5 M16 4 c-1.5 2 1.5 3 0 5" />
  </svg>
);

export const IconDripper = ({ className }: P) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden {...base}>
    <path d="M5 6 H27 L19 17 H13 Z" />
    <path d="M14 17 V19 H18 V17" />
    <path d="M9 21 H23 V27 H9 Z" />
    <path d="M16 20.5 v2" />
  </svg>
);

export const IconBook = ({ className }: P) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden {...base}>
    <path d="M16 8 C12 5.5 7 5.5 4 7 V26 C7 24.5 12 24.5 16 27 C20 24.5 25 24.5 28 26 V7 C25 5.5 20 5.5 16 8 Z" />
    <path d="M16 8 V27" />
  </svg>
);

export const IconQuestion = ({ className }: P) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden {...base}>
    <circle cx="16" cy="16" r="12" />
    <path d="M12.3 12.5 C12.3 9.5 14 8.3 16 8.3 S19.8 9.6 19.8 12 C19.8 15 16 15.2 16 18.5" />
    <circle cx="16" cy="22.8" r="0.6" fill="currentColor" />
  </svg>
);

export const IconRobot = ({ className }: P) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden {...base}>
    <rect x="6" y="10" width="20" height="14" rx="5" />
    <path d="M16 10 V6 M16 5 m-1.3 0 a1.3 1.3 0 1 0 2.6 0 a1.3 1.3 0 1 0 -2.6 0" />
    <circle cx="12" cy="16.5" r="1.6" />
    <circle cx="20" cy="16.5" r="1.6" />
    <path d="M12.5 20.5 H19.5 M3.5 15 V19 M28.5 15 V19" />
  </svg>
);
