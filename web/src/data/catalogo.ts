// Photos: the shop's own WhatsApp photos, unedited (no upscaling or AI).
// Official catalogue from the company's list (received 01/12/2026, copy in
// docs/catalogo-oficial.md). This file only seeds the database: the pages read
// products and prices from the database, never from here (spec, section 5).
//
// Prices come from the WhatsApp catalogue (21/10/2026) and are NOT validated
// yet; `null` means the company has not given one. Lot scores are kept for the
// admin but stay hidden until the company validates each lot.

import type { ProductCategory } from "@/db/schema";

export type SeedPresentation = { label: string; price: number | null };

export type SeedProduct = {
  id: string; // stable slug; existing ids are kept so past orders still match
  code: string;
  name: string;
  category: ProductCategory;
  image: string | null;
  presentations: SeedPresentation[];
  options?: string[]; // grind, coffee only
  description?: string;
  features?: string;
  lots?: { code: string; origin?: string; score?: number }[];
};

const coffeeSizes = (p250: number): SeedPresentation[] => [
  { label: "250 g", price: p250 },
  { label: "500 g", price: null },
  { label: "1 kg", price: null },
];

export const catalogo: SeedProduct[] = [
  {
    id: "clasico", code: "CAF-001", name: "Café de especialidad Clásico orgánico", category: "cafe",
    image: "/img/recorte/cafe-clasico-v2.webp", presentations: coffeeSizes(23), options: ["grano", "molido"],
    lots: [{ code: "LOTE-CAF-001", score: 80 }],
  },
  {
    id: "gourmet", code: "CAF-002", name: "Café de especialidad Gourmet orgánico", category: "cafe",
    image: "/img/recorte/cafe-gourmet-v2.webp", presentations: coffeeSizes(27), options: ["grano", "molido"],
    lots: [{ code: "LOTE-CAF-002", origin: "San Ignacio, Cajamarca", score: 83 }],
  },
  {
    id: "premium", code: "CAF-003", name: "Café de especialidad Premium orgánico", category: "cafe",
    image: "/img/recorte/cafe-premium-v2.webp", presentations: coffeeSizes(33), options: ["grano", "molido"],
    lots: [{ code: "LOTE-CAF-003", score: 85 }],
  },
  {
    id: "polvo-cacao", code: "CAC-001", name: "Polvo de cacao orgánico", category: "cacao",
    image: "/img/recorte/polvo-cacao-v2.webp", presentations: [{ label: "250 g", price: 26 }],
  },
  {
    id: "tableta-100", code: "CHO-001", name: "Tableta de chocolate 100 % cacao orgánico", category: "chocolate",
    image: "/img/producto-tableta-100.jpg", presentations: [{ label: "90 g", price: 18 }],
  },
  {
    id: "tableta-70", code: "CHO-002", name: "Tableta de chocolate 70 % cacao orgánico", category: "chocolate",
    image: "/img/recorte/tableta-70-v2.webp", presentations: [{ label: "90 g", price: 20 }],
  },
  {
    id: "tableta-55", code: "CHO-003", name: "Tableta de chocolate 55 % cacao orgánico", category: "chocolate",
    image: "/img/producto-tableta-55.jpg",
    presentations: [{ label: "90 g", price: 20 }, { label: "50 g", price: null }],
  },
  ...(
    [
      ["cacao-almendra", "CHO-004", "almendras", "/img/minitabletas-almendra.jpg"],
      ["cacao-arandano", "CHO-005", "arándanos", "/img/minitabletas-arandano.jpg"],
      ["cacao-pistacho", "CHO-006", "pistacho", "/img/minitabletas-pistacho.jpg"],
      ["cacao-pecana", "CHO-007", "pecanas", "/img/minitabletas-pecana.jpg"],
    ] as const
  ).map(([id, code, flavor, image]) => ({
    id, code, name: `Minitableta de chocolate 70 % cacao con ${flavor}`, category: "chocolate" as const,
    image, presentations: [{ label: "10 g", price: 3.5 }],
  })),
  {
    id: "majitos", code: "CHO-008", name: "Majitos rellenos con pasta de maní, 70 % cacao", category: "chocolate",
    image: "/img/producto-majitos.jpg",
    presentations: [{ label: "Unidad", price: null }, { label: "x 6 und.", price: null }, { label: "x 12 und.", price: null }],
  },
  {
    id: "miel", code: "OTR-001", name: "Miel de abeja", category: "otros", image: null,
    presentations: [{ label: "250 g", price: null }, { label: "500 g", price: null }, { label: "1 kg", price: null }],
  },
  {
    id: "algarrobina", code: "OTR-002", name: "Algarrobina", category: "otros", image: null,
    presentations: [{ label: "250 g", price: null }, { label: "500 g", price: null }, { label: "1 kg", price: null }],
  },
];

/** Products of the prototype that are not in the official list: kept, unpublished. */
export const unpublishedIds = [
  "leon-xiv", "box-catedral", "box-catacion", "box-gold-prensa", "box-premium-prensa",
  "box-gourmet-prensa", "box-drip-taza", "caja-coffee-energy",
];
