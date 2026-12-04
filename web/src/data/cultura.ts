import type { ArticleCategory } from "@/db/schema";

// Starting content for "Cultura del café y cacao" (spec 4.4), loaded into the
// `articles` table by src/db/seed.ts. Bump CULTURA_VERSION there when it changes.
// Rules: no producer names, no unvalidated origins or scores; anything about
// health stays "borrador" with needsReview until the company validates it.
// Photos: /img/metodo-* and /img/real/* are the shop's own photos.

export const categoryLabels: Record<ArticleCategory, { label: string; blurb: string }> = {
  cafe: { label: "Café", blurb: "Del grano a la taza." },
  cacao: { label: "Cacao", blurb: "Del fruto al chocolate." },
  metodos: { label: "Métodos", blurb: "Cómo prepararlo en casa." },
  recetas: { label: "Recetas", blurb: "Bebidas y postres con café y cacao." },
  mitos: { label: "Mitos", blurb: "Lo que dice la evidencia." },
};

export type SeedArticle = {
  id: string;
  category: ArticleCategory;
  title: string;
  summary: string;
  cover?: string;
  coverIsAi?: boolean;
  body: string;
  relatedProducts?: string[];
  sources?: string[];
  status: "borrador" | "publicado";
  needsReview?: boolean;
};

const method = (o: { dose: string; grind: string; water: string; time: string }, intro: string, steps: string[], tip: string) =>
  [
    intro,
    "## Lo que necesitas",
    `- Café: ${o.dose}`,
    `- Molienda: ${o.grind}`,
    `- Agua: ${o.water}`,
    `- Tiempo: ${o.time}`,
    "## Paso a paso",
    steps.map((s, i) => `${i + 1}. ${s}`).join("\n"),
    "## Consejo",
    tip,
  ].join("\n\n");

export const articulos: SeedArticle[] = [
  // ── Métodos (8) ─────────────────────────────────────────────
  {
    id: "v60",
    category: "metodos",
    title: "Cómo preparar café en V60",
    summary: "Una taza limpia que deja ver las notas del grano.",
    cover: "/img/real/v60.jpg",
    relatedProducts: ["premium", "gourmet"],
    status: "publicado",
    body: method(
      { dose: "15 g", grind: "media-fina, como sal de mesa", water: "250 ml a 92–94 °C", time: "2:30 a 3:00 min" },
      "El V60 es un gotero cónico. El agua pasa una sola vez por el café, por eso la taza sale limpia y ligera.",
      [
        "Enjuaga el filtro de papel con agua caliente y descarta esa agua.",
        "Agrega el café y vierte 40 ml de agua. Espera 30 segundos a que florezca.",
        "Vierte el resto en círculos lentos, en tres tandas.",
        "Retira cuando termine de gotear y sirve de inmediato.",
      ],
      "Si la taza sale amarga, muele un poco más grueso; si sale aguada o ácida, un poco más fino.",
    ),
  },
  {
    id: "prensa-francesa",
    category: "metodos",
    title: "Cómo preparar café en prensa francesa",
    summary: "Más cuerpo, ideal para la mañana.",
    cover: "/img/real/prensa.jpg",
    relatedProducts: ["clasico"],
    status: "publicado",
    body: method(
      { dose: "30 g", grind: "gruesa, como sal marina", water: "500 ml a 93 °C", time: "4:00 min" },
      "En la prensa el café reposa en el agua y luego se filtra con una malla metálica. Por eso conserva aceites y cuerpo.",
      [
        "Calienta la prensa con agua y descártala.",
        "Agrega el café y toda el agua. Revuelve suave.",
        "Tapa sin presionar y espera 4 minutos.",
        "Baja el émbolo despacio y sirve todo, para que no se sobreextraiga.",
      ],
      "Una molienda fina tapa la malla y deja borra en la taza: para prensa, siempre gruesa.",
    ),
  },
  {
    id: "moka",
    category: "metodos",
    title: "Cómo preparar café en cafetera moka",
    summary: "Intenso y aromático, el café de casa.",
    cover: "/img/metodo-moka.jpg",
    relatedProducts: ["gourmet"],
    status: "publicado",
    body: method(
      { dose: "el filtro lleno, sin apretar", grind: "media-fina", water: "caliente, hasta la válvula", time: "4 a 5 min a fuego medio" },
      "La moka hace subir el agua caliente a presión a través del café. El resultado es concentrado, cercano al espresso.",
      [
        "Llena la base con agua ya caliente hasta la válvula.",
        "Coloca el café en el filtro y nivélalo sin presionar.",
        "Arma la cafetera y ponla a fuego medio con la tapa abierta.",
        "Cuando empiece a burbujear, retírala del fuego y sirve.",
      ],
      "Usar agua ya caliente acorta el tiempo al fuego y evita el sabor a quemado.",
    ),
  },
  {
    id: "espresso",
    category: "metodos",
    title: "Cómo preparar un espresso",
    summary: "La base del americano, el capuchino y el latte.",
    cover: "/img/metodo-espresso.jpg",
    relatedProducts: ["gourmet", "premium"],
    status: "publicado",
    body: method(
      { dose: "18 g", grind: "fina", water: "36 g de bebida en la taza", time: "25 a 30 s" },
      "El espresso necesita una máquina que empuje el agua a alta presión. Es corto, denso y con crema.",
      [
        "Distribuye el café en el portafiltro y compáctalo con presión pareja.",
        "Coloca el portafiltro y empieza la extracción.",
        "Detén cuando en la taza tengas el doble del peso del café.",
      ],
      "Si sale muy rápido, muele más fino; si tarda demasiado, más grueso.",
    ),
  },
  {
    id: "cold-brew",
    category: "metodos",
    title: "Cómo preparar cold brew",
    summary: "Café frío, suave y dulce para el calor de Chiclayo.",
    cover: "/img/metodo-cold-brew.jpg",
    relatedProducts: ["premium"],
    status: "publicado",
    body: method(
      { dose: "100 g", grind: "gruesa", water: "800 ml de agua fría", time: "14 a 16 h en refrigeración" },
      "El cold brew se extrae con agua fría durante muchas horas. Sale menos ácido y muy suave.",
      [
        "Mezcla el café con el agua fría en una jarra.",
        "Tapa y deja reposar en la refrigeradora toda la noche.",
        "Cuela con un filtro de tela o de papel.",
        "Sirve con hielo. Refrigerado dura hasta 5 días.",
      ],
      "Es un concentrado: puedes servirlo mitad café y mitad agua o leche.",
    ),
  },
  {
    id: "chemex",
    category: "metodos",
    title: "Cómo preparar café en Chemex",
    summary: "Para compartir: una jarra de café limpio y brillante.",
    relatedProducts: ["premium"],
    status: "publicado",
    body: method(
      { dose: "30 g", grind: "media-gruesa", water: "500 ml a 93 °C", time: "4:00 a 4:30 min" },
      "La Chemex es una jarra de vidrio con un filtro de papel grueso, que retiene más aceites que otros filtros.",
      [
        "Coloca el filtro con la parte de tres capas hacia el pico y enjuágalo con agua caliente.",
        "Agrega el café y vierte 60 ml de agua. Espera 40 segundos.",
        "Vierte el resto en tandas, sin llenar más de un dedo bajo el borde.",
        "Retira el filtro cuando termine de gotear y sirve.",
      ],
      "Por el filtro grueso, conviene una molienda algo más gruesa que en el V60.",
    ),
  },
  {
    id: "aeropress",
    category: "metodos",
    title: "Cómo preparar café en AeroPress",
    summary: "Rápido, portátil y fácil de ajustar.",
    relatedProducts: ["gourmet"],
    status: "publicado",
    body: method(
      { dose: "15 g", grind: "media-fina", water: "220 ml a 85–90 °C", time: "2:00 min" },
      "La AeroPress combina reposo y presión: el café se infusiona y luego se empuja a través de un filtro.",
      [
        "Coloca el filtro en la tapa y enjuágalo con agua caliente.",
        "Arma la AeroPress sobre la taza, agrega el café y toda el agua.",
        "Revuelve 10 segundos y espera hasta el minuto y medio.",
        "Presiona el émbolo despacio durante unos 30 segundos.",
      ],
      "Con menos agua obtienes un concentrado que puedes alargar con agua caliente o leche.",
    ),
  },
  {
    id: "pasado-tradicional",
    category: "metodos",
    title: "Café pasado, como en casa",
    summary: "El método de siempre en el Perú, con colador de tela o filtro.",
    relatedProducts: ["clasico"],
    status: "publicado",
    body: method(
      { dose: "2 cucharadas colmadas por taza", grind: "media", water: "agua recién hervida, reposada 30 s", time: "3 a 4 min" },
      "El café pasado es el de muchas casas peruanas: agua caliente que cae poco a poco sobre el café en un colador de tela o en una cafetera de goteo.",
      [
        "Coloca el café en el colador o en el filtro.",
        "Humedécelo con un chorrito de agua y espera unos segundos.",
        "Vierte el resto del agua de a pocos.",
        "Sirve al momento o guárdalo como esencia para mezclar con agua o leche.",
      ],
      "Lava el colador de tela solo con agua caliente, sin jabón, para que no deje sabores.",
    ),
  },

  // ── Recetas (4) ─────────────────────────────────────────────
  {
    id: "chocolate-caliente",
    category: "recetas",
    title: "Chocolate caliente con cacao 70 %",
    summary: "Espeso y aromático, para la tarde.",
    cover: "/img/metodo-chocolate.jpg",
    relatedProducts: ["tableta-70"],
    status: "publicado",
    body: [
      "Una taza de chocolate de verdad, hecha con tableta y no con polvo azucarado.",
      "## Ingredientes",
      "- 30 g de chocolate 70 % picado finamente\n- 250 ml de leche\n- Azúcar o panela al gusto\n- Opcional: una pizca de canela",
      "## Preparación",
      "1. Calienta la leche a fuego bajo, sin que hierva.\n2. Agrega el chocolate picado y bate hasta que se disuelva.\n3. Endulza al gusto.\n4. Sirve caliente; si quieres, agrega canela o un shot de espresso.",
    ].join("\n\n"),
  },
  {
    id: "cafe-con-leche-helado",
    category: "recetas",
    title: "Café con leche helado",
    summary: "Refrescante, con cold brew o espresso.",
    cover: "/img/bebida-iced-coffee.jpg",
    relatedProducts: ["premium"],
    status: "publicado",
    body: [
      "La bebida para el verano: café frío, leche y mucho hielo.",
      "## Ingredientes",
      "- 100 ml de cold brew o un espresso doble\n- 150 ml de leche fría\n- Hielo\n- Azúcar o jarabe al gusto",
      "## Preparación",
      "1. Llena un vaso con hielo.\n2. Agrega la leche fría.\n3. Vierte el café encima despacio para que se vean las capas.\n4. Endulza y mezcla antes de tomar.",
    ].join("\n\n"),
  },
  {
    id: "mocaccino",
    category: "recetas",
    title: "Mocaccino casero",
    summary: "Café y chocolate en la misma taza.",
    relatedProducts: ["gourmet", "tableta-70"],
    status: "publicado",
    body: [
      "No necesitas máquina de espresso: con moka o AeroPress también sale bien.",
      "## Ingredientes",
      "- 60 ml de café concentrado (espresso, moka o AeroPress)\n- 15 g de chocolate 70 % o 1 cucharada de cacao en polvo\n- 150 ml de leche",
      "## Preparación",
      "1. Derrite el chocolate en el café caliente.\n2. Calienta la leche y espúmala batiéndola enérgicamente.\n3. Vierte la leche sobre el café con chocolate.\n4. Termina con un poco de cacao en polvo por encima.",
    ].join("\n\n"),
  },
  {
    id: "trufas-cacao",
    category: "recetas",
    title: "Trufas de chocolate y café",
    summary: "Un postre fácil, sin horno.",
    relatedProducts: ["tableta-70", "polvo-cacao"],
    status: "publicado",
    body: [
      "Con tres ingredientes y un poco de paciencia en la refrigeradora.",
      "## Ingredientes",
      "- 100 g de chocolate 70 %\n- 70 ml de crema de leche\n- 1 cucharadita de café molido fino o 1 cucharada de café concentrado\n- Cacao en polvo para cubrir",
      "## Preparación",
      "1. Calienta la crema sin que hierva y agrega el café.\n2. Vierte sobre el chocolate picado y mezcla hasta que quede liso.\n3. Refrigera 2 horas, hasta que se pueda moldear.\n4. Forma bolitas y pásalas por cacao en polvo.",
    ].join("\n\n"),
  },

  // ── Café (2) ────────────────────────────────────────────────
  {
    id: "del-grano-a-la-taza",
    category: "cafe",
    title: "Del grano a la taza",
    summary: "Lo que pasa con el café desde la planta hasta tu cocina.",
    cover: "/img/real/cafe-clasico.jpg",
    relatedProducts: ["clasico", "gourmet", "premium"],
    status: "publicado",
    body: [
      "El café que tomas es la semilla de un fruto rojo, la cereza del cafeto. Antes de llegar a la taza pasa por varias manos y procesos.",
      "## Cosecha",
      "Las cerezas maduran en momentos distintos, por eso en el café de calidad se cosechan a mano, solo las maduras.",
      "## Beneficio",
      "Se retira la pulpa y el grano se fermenta, se lava y se seca. En este punto se le llama café pergamino.",
      "## Tostado",
      "El tostado transforma el grano verde y crea los aromas y sabores que reconocemos. Un tueste más claro conserva más acidez y notas del origen; uno más oscuro da más amargor y cuerpo.",
      "## Molienda y preparación",
      "El café molido pierde aroma rápido. Lo ideal es moler justo antes de preparar y ajustar la molienda al método.",
    ].join("\n\n"),
  },
  {
    id: "como-guardar-el-cafe",
    category: "cafe",
    title: "Cómo guardar el café en casa",
    summary: "Para que conserve su aroma hasta la última taza.",
    relatedProducts: ["clasico", "gourmet", "premium"],
    status: "publicado",
    body: [
      "El café tiene cuatro enemigos: el aire, la luz, la humedad y el calor.",
      "## Lo que sí",
      "- Guárdalo en su bolsa bien cerrada o en un frasco hermético.\n- En un lugar fresco y oscuro, lejos de la cocina.\n- Compra cantidades que vayas a usar en pocas semanas.",
      "## Lo que no",
      "- No lo guardes en la refrigeradora: absorbe olores y humedad.\n- No lo dejes en un frasco de vidrio transparente al sol.",
      "Si compras en grano y lo mueles al momento, el aroma dura mucho más.",
    ].join("\n\n"),
  },

  // ── Cacao (2) ───────────────────────────────────────────────
  {
    id: "del-fruto-al-chocolate",
    category: "cacao",
    title: "Del fruto al chocolate",
    summary: "Cómo la mazorca de cacao se convierte en una tableta.",
    cover: "/img/real/tableta-70.jpg",
    relatedProducts: ["tableta-70", "polvo-cacao"],
    status: "publicado",
    body: [
      "El chocolate nace de las semillas del cacao, que crecen dentro de una mazorca.",
      "## Fermentación y secado",
      "Las semillas se fermentan con su pulpa durante varios días. Ahí empiezan a formarse los sabores del chocolate. Luego se secan al sol.",
      "## Tostado y descascarillado",
      "Los granos se tuestan y se les retira la cáscara. Lo que queda son los nibs de cacao.",
      "## Molienda y conchado",
      "Los nibs se muelen hasta formar una pasta, la masa de cacao. Se refina y se mezcla, a veces con azúcar, hasta lograr una textura lisa.",
      "## Templado",
      "Antes de moldearlo, el chocolate se calienta y enfría con cuidado para que quede brillante y cruja al partirlo.",
    ].join("\n\n"),
  },
  {
    id: "porcentaje-de-cacao",
    category: "cacao",
    title: "¿Qué significa el porcentaje de cacao?",
    summary: "55 %, 70 % o 100 %: cómo elegir tu chocolate.",
    relatedProducts: ["tableta-70"],
    status: "publicado",
    body: [
      "El porcentaje indica cuánto del peso de la tableta viene del cacao (masa y manteca de cacao). El resto suele ser azúcar.",
      "## Cómo leerlo",
      "- 55 %: más dulce y suave, buena entrada para quien viene del chocolate con leche.\n- 70 %: equilibrio entre amargor, acidez y dulzor.\n- 100 %: solo cacao, sin azúcar. Intenso; ideal para cocinar o para quien busca el sabor puro.",
      "## Para cocinar",
      "Para bebidas y postres, un 70 % da sabor a chocolate sin exceso de azúcar, y puedes endulzar a tu gusto.",
    ].join("\n\n"),
  },

  // ── Mitos (2): borradores hasta que la empresa los valide ────
  {
    id: "mito-cafe-deshidrata",
    category: "mitos",
    title: "Mito: el café deshidrata",
    summary: "Qué dicen los estudios sobre el café y la hidratación.",
    status: "borrador",
    needsReview: true,
    sources: [
      'S. C. Killer, A. K. Blannin, and A. E. Jeukendrup, "No evidence of dehydration with moderate daily coffee intake: a counterbalanced cross-over study in a free-living population," PLoS ONE, vol. 9, no. 1, p. e84154, 2014.',
      'EFSA Panel on Dietetic Products, Nutrition and Allergies, "Scientific opinion on the safety of caffeine," EFSA Journal, vol. 13, no. 5, p. 4102, 2015.',
    ],
    body: [
      "Es común escuchar que el café «quita agua» al cuerpo. La evidencia no lo respalda en un consumo moderado.",
      "## Lo que encontraron los estudios",
      "En un estudio con bebedores habituales, tomar café en cantidades moderadas hidrató de forma similar al agua [1].",
      "## Cuánto es moderado",
      "Para adultos sanos, la autoridad europea de seguridad alimentaria considera seguro hasta unos 400 mg de cafeína al día, aproximadamente 3 a 4 tazas de café filtrado [2]. En el embarazo el límite recomendado es menor.",
      "Este texto es informativo y no reemplaza la consulta con un profesional de la salud.",
    ].join("\n\n"),
  },
  {
    id: "mito-tueste-oscuro",
    category: "mitos",
    title: "Mito: el café más oscuro es más fuerte",
    summary: "Sabor intenso no es lo mismo que más cafeína.",
    status: "borrador",
    needsReview: true,
    sources: [
      'I. Hečimović, A. Belščak-Cvitanović, D. Horžić, and D. Komes, "Comparative study of polyphenols and caffeine in different coffee varieties affected by the degree of roasting," Food Chemistry, vol. 129, no. 3, pp. 991–1000, 2011.',
    ],
    body: [
      "Un café de tueste oscuro sabe más amargo e intenso, por eso se piensa que «es más fuerte». Pero el sabor y la cafeína son cosas distintas.",
      "## Qué cambia con el tueste",
      "El tueste oscuro desarrolla amargor y notas tostadas, y reduce la acidez. La cafeína es bastante estable al calor, y las diferencias entre tuestes son pequeñas [1].",
      "## Qué influye más",
      "La cantidad de café que usas, la molienda y el método influyen más en la cafeína de tu taza que el color del tueste.",
    ].join("\n\n"),
  },
];
