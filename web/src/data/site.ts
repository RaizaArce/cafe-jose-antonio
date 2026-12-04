// Business data for the prototype. Prices, scores, weights and origins come
// from the shop's WhatsApp Business catalogue (read 21 Oct 2026, copy in
// assets/fotos/whatsapp/catalogo.json). Anything still marked `referential`
// is a placeholder agreed with the owner for the demo; phase 2 moves this
// into the database and the admin panel.

export const business = {
  name: "Café & Cacao José Antonio",
  slogan: "Donde cada taza cuenta una historia.",
  city: "Chiclayo",
  region: "Lambayeque",
  address: "Calle Torres Paz 792, Chiclayo",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Torres+Paz+792+Chiclayo",
  mapsEmbed:
    "https://www.google.com/maps?q=Torres+Paz+792,+Chiclayo,+Peru&output=embed",
  whatsapp: "51949854948",
  phoneDisplay: "949 854 948",
  instagram: "https://www.instagram.com/cafeycacaojoseantonio/",
  facebook: "https://www.facebook.com/CafeJoseAntonio",
  tiktok: "https://www.tiktok.com/@cafeycacaojoseantonio",
  timeZone: "America/Lima",
} as const;

// Monday = 1 … Sunday = 7. Two shifts with a midday break.
export const openingHours: Record<number, [string, string][]> = {
  1: [["08:00", "13:00"], ["15:00", "20:00"]],
  2: [["08:00", "13:00"], ["15:00", "20:00"]],
  3: [["08:00", "13:00"], ["15:00", "20:00"]],
  4: [["08:00", "13:00"], ["15:00", "20:00"]],
  5: [["08:00", "13:00"], ["15:00", "20:00"]],
  6: [["08:00", "13:00"], ["15:00", "20:00"]],
  7: [],
};

export const dayNames = [
  "",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
] as const;

export type Grind = "grano" | "molido";

export type Profile = {
  label: string;
  value: number; // 0–10 on the sheet's scale
};

export type Coffee = {
  id: string;
  name: string;
  line: string;
  image: string;
  swatch: string;
  score: number; // cupping score from the catalogue
  origin?: string; // only where the catalogue states it
  notes: string;
  weight: string;
  price: number;
  grinds: Grind[];
  profile: Profile[];
  // The catalogue has no tasting notes or cup profile: `notes` and `profile`
  // stay as demo placeholders until the owner supplies the cupping sheets.
  referential: boolean;
};

export const coffees: Coffee[] = [
  {
    id: "clasico",
    name: "Clásico",
    line: "Bolsa negra",
    image: "/img/bolsa-clasico.jpg",
    swatch: "#1d120b",
    score: 80,
    notes: "Chocolate, nuez, cuerpo redondo",
    weight: "250 g",
    price: 23,
    // Catalogue does not say; kept both until the owner confirms.
    grinds: ["grano", "molido"],
    profile: [
      { label: "Cuerpo", value: 8 },
      { label: "Acidez", value: 4 },
      { label: "Dulzor", value: 6 },
    ],
    referential: true,
  },
  {
    id: "gourmet",
    name: "Gourmet",
    line: "Bolsa roja",
    image: "/img/bolsa-gourmet.jpg",
    swatch: "#d21111",
    score: 83,
    origin: "San Ignacio, Cajamarca",
    notes: "Panela, cacao, final largo",
    weight: "250 g",
    price: 27,
    grinds: ["grano", "molido"],
    profile: [
      { label: "Cuerpo", value: 7 },
      { label: "Acidez", value: 6 },
      { label: "Dulzor", value: 7 },
    ],
    referential: true,
  },
  {
    id: "premium",
    name: "Premium",
    line: "Bolsa dorada",
    image: "/img/bolsa-premium.jpg",
    swatch: "#e1b57d",
    score: 85,
    notes: "Frutos rojos, miel, acidez brillante",
    weight: "250 g",
    price: 33,
    grinds: ["grano", "molido"],
    profile: [
      { label: "Cuerpo", value: 6 },
      { label: "Acidez", value: 8 },
      { label: "Dulzor", value: 8 },
    ],
    referential: true,
  },
  {
    id: "leon-xiv",
    name: "Edición Papa León XIV",
    line: "Edición especial",
    image: "/img/bolsa-edicion-leon-xiv.jpg",
    swatch: "#ffffff",
    score: 83,
    origin: "San Ignacio, Cajamarca",
    notes: "Un café con sabor a fe, en homenaje al obispo de Chiclayo",
    weight: "250 g",
    price: 27,
    grinds: ["molido"],
    profile: [
      { label: "Cuerpo", value: 7 },
      { label: "Acidez", value: 5 },
      { label: "Dulzor", value: 7 },
    ],
    referential: true,
  },
];

export type Cacao = {
  id: string;
  flavor: string;
  image: string;
  price: number;
};

// Real price and spec from the 15 Oct 2026 Instagram post and the packaging.
export const minitabletas = {
  title: "Minitabletas de chocolate 70 % cacao",
  detail: "10 g cada una · endulzadas con panela",
  price: 3.5,
  flavors: [
    { id: "cacao-almendra", flavor: "Almendra", image: "/img/minitabletas-almendra.jpg", price: 3.5 },
    { id: "cacao-pistacho", flavor: "Pistacho", image: "/img/minitabletas-pistacho.jpg", price: 3.5 },
    { id: "cacao-pecana", flavor: "Pecana", image: "/img/minitabletas-pecana.jpg", price: 3.5 },
    { id: "cacao-arandano", flavor: "Arándano", image: "/img/minitabletas-arandano.jpg", price: 3.5 },
  ] satisfies Cacao[],
};

// Real "desde S/ 6.90" from the 31 Aug 2026 post.
export const alPaso = {
  from: 6.9,
  items: ["Sándwich", "Empanada", "Alfajor", "King kong", "Brownie", "Tortas"],
};

export type MenuItem = { name: string; price: number; detail?: string };

export const bebidasDestacadas = [
  { name: "Iced coffee", image: "/img/bebida-iced-coffee.jpg", kind: "Bebida fría", price: 6, note: "cold brew con hielo, para el calor de Chiclayo" },
  { name: "Milk coffee", image: "/img/bebida-milk-coffee.jpg", kind: "Bebida fría", price: 8, note: "café con leche frío, suave y cremoso" },
  { name: "Alfajores", image: "/img/acompana-alfajores.jpg", kind: "Para acompañar", price: 3, note: "con nuestro cacao 70 %" },
  { name: "Majitos x 3", image: "/img/acompana-majitos.jpg", kind: "Para acompañar", price: 5.5, note: "cacao 70 % relleno de maní" },
];

// In-store menu: "Coffee Menú" card from the WhatsApp catalogue.
export const carta: { id: string; title: string; items: MenuItem[] }[] = [
  {
    id: "calientes",
    title: "Bebidas calientes",
    items: [
      { name: "Café americano", price: 5 },
      { name: "Capuchino clásico", price: 8 },
      { name: "Mocaccino", price: 10 },
      { name: "Chocolate caliente", price: 7 },
      { name: "Chocolate con leche", price: 9 },
    ],
  },
  {
    id: "frias",
    title: "Bebidas frías",
    items: [
      { name: "Iced coffee", price: 6, detail: "Cold brew" },
      { name: "Orange coffee", price: 7, detail: "Cold brew con jugo de naranja" },
      { name: "Milk coffee", price: 8, detail: "Café con leche frío" },
      { name: "Mocaccino", price: 10 },
    ],
  },
  {
    id: "metodos",
    title: "Cafés con métodos",
    items: [
      { name: "Prensa francesa", price: 8 },
      { name: "V60", price: 9 },
      { name: "Drip coffee", price: 7 },
      { name: "Cafetera italiana", price: 8 },
    ],
  },
  {
    id: "acompanar",
    title: "Para acompañar",
    items: [
      { name: "Alfajor con cacao 70 %", price: 3 },
      { name: "Galletón con chispas de cacao 70 %", price: 5 },
      { name: "Majitos x 3", price: 5.5, detail: "Cacao 70 % relleno de maní y chocolate blanco" },
      { name: "Agua de mesa sin gas 600 ml", price: 2 },
    ],
  },
];

export type Gift = { id: string; name: string; price: number; contents: string; image?: string };

// Gift boxes from the WhatsApp catalogue.
export const regalos: Gift[] = [
  {
    id: "box-catedral",
    name: "Box Catedral Chiclayo",
    price: 70,
    contents: "Café edición Papa León XIV 250 g, taza personalizada y caja de trupán en forma de catedral",
    image: "/img/box-catedral.jpg",
  },
  {
    id: "box-catacion",
    name: "Box Catación",
    price: 119,
    contents: "Café Gourmet 83, Premium 85 y Gold 90 en grano, con molino manual de acero",
    image: "/img/box-catacion.jpg",
  },
  { id: "box-gold-prensa", name: "Box Café Gold y prensa", price: 57, contents: "Café Gold 90 puntos 150 g y prensa francesa 350 ml", image: "/img/box-gold-prensa.jpg" },
  { id: "box-premium-prensa", name: "Box Café Premium y prensa", price: 50, contents: "Café Premium 85 puntos 150 g y prensa francesa 350 ml", image: "/img/box-premium-prensa.jpg" },
  { id: "box-gourmet-prensa", name: "Box Café Gourmet y prensa", price: 47, contents: "Café Gourmet 83 puntos 150 g y prensa francesa 350 ml", image: "/img/box-gourmet-prensa.jpg" },
  { id: "box-drip-taza", name: "Box Drip Coffee y taza personalizada", price: 26, contents: "Filtros de café de especialidad y taza", image: "/img/box-drip-taza.jpg" },
  { id: "caja-coffee-energy", name: "Caja Coffee Energy", price: 23, contents: "10 filtros rellenos de café de especialidad", image: "/img/caja-coffee-energy.jpg" },
];

export type Recipe = {
  id: string;
  image: string;
  method: string;
  forWhat: string;
  dose: string;
  grind: string;
  water: string;
  time: string;
  suggested: string;
  steps: string[];
};

export const recipes: Recipe[] = [
  {
    id: "pasado",
    image: "/img/metodo-v60.jpg",
    method: "Pasado / V60",
    forWhat: "Una taza limpia que deja ver las notas del grano",
    dose: "15 g de café",
    grind: "Media-fina, como sal de mesa",
    water: "250 ml a 92–94 °C",
    time: "2:30 a 3:00 min",
    suggested: "premium",
    steps: [
      "Enjuaga el filtro con agua caliente y descarta esa agua.",
      "Agrega el café y vierte 40 ml de agua. Espera 30 segundos a que florezca.",
      "Vierte el resto en círculos lentos, en tres tandas.",
      "Retira cuando termine de gotear. Sirve de inmediato.",
    ],
  },
  {
    id: "prensa",
    image: "/img/metodo-prensa.jpg",
    method: "Prensa francesa",
    forWhat: "Más cuerpo, ideal para la mañana",
    dose: "30 g de café",
    grind: "Gruesa, como sal marina",
    water: "500 ml a 93 °C",
    time: "4:00 min",
    suggested: "clasico",
    steps: [
      "Calienta la prensa con agua y descártala.",
      "Agrega el café y toda el agua. Revuelve suave.",
      "Tapa sin presionar y espera 4 minutos.",
      "Baja el émbolo despacio y sirve todo, para que no se sobreextraiga.",
    ],
  },
  {
    id: "moka",
    image: "/img/metodo-moka.jpg",
    method: "Cafetera moka",
    forWhat: "Intenso y aromático, el de casa de la abuela",
    dose: "Filtro lleno, sin apretar",
    grind: "Media-fina",
    water: "Agua caliente hasta la válvula",
    time: "4 a 5 min a fuego medio",
    suggested: "gourmet",
    steps: [
      "Llena la base con agua ya caliente hasta la válvula.",
      "Coloca el café en el filtro y nivélalo sin presionar.",
      "Fuego medio con la tapa abierta.",
      "Cuando empiece a burbujear, retira del fuego y sirve.",
    ],
  },
  {
    id: "espresso",
    image: "/img/metodo-espresso.jpg",
    method: "Espresso",
    forWhat: "La base del americano, el capuchino y el latte",
    dose: "18 g de café",
    grind: "Fina",
    water: "36 g de bebida",
    time: "25 a 30 s",
    suggested: "gourmet",
    steps: [
      "Distribuye y compacta el café con presión pareja.",
      "Extrae hasta obtener el doble del peso del café.",
      "Si sale muy rápido, muele más fino; si tarda, más grueso.",
    ],
  },
  {
    id: "frio",
    image: "/img/metodo-cold-brew.jpg",
    method: "Cold brew",
    forWhat: "Frío, suave y dulce para el calor de Chiclayo",
    dose: "100 g de café",
    grind: "Gruesa",
    water: "800 ml de agua fría",
    time: "14 a 16 h en refrigeración",
    suggested: "premium",
    steps: [
      "Mezcla el café con el agua fría en una jarra.",
      "Tapa y deja reposar en la refrigeradora toda la noche.",
      "Cuela con filtro de tela o de papel.",
      "Sirve con hielo; dura hasta 5 días refrigerado.",
    ],
  },
  {
    id: "chocolate",
    image: "/img/metodo-chocolate.jpg",
    method: "Chocolate caliente",
    forWhat: "Con nuestro cacao 70 %, para la tarde",
    dose: "3 minitabletas (30 g)",
    grind: "Picadas finamente",
    water: "250 ml de leche",
    time: "5 min a fuego bajo",
    suggested: "cacao",
    steps: [
      "Calienta la leche sin que hierva.",
      "Agrega el cacao picado y bate hasta disolver.",
      "Endulza al gusto; la panela ya aporta un poco.",
      "Opcional: una pizca de canela o un shot de espresso.",
    ],
  },
];

export function formatPEN(value: number) {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
    minimumFractionDigits: 2,
  }).format(value);
}
