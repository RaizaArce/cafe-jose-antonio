// Quick-prep reels for "Así se prepara en casa": photographic frames that the
// reel animates (slow push-in, crossfade, rising steam) and syncs to the
// written steps. Frames in /img/prep are AI-generated reference photography;
// the /img/metodo-* and /img/bebida-* ones are the shop's own photos.

export type Shot = {
  src: string;
  /** Index into the recipe's written steps that this shot illustrates. */
  step: number;
  caption: string;
  /** Point the camera pushes in toward, in % of the frame. */
  focus: [number, number];
  /** Where steam rises from, in % of the frame. */
  steam?: [number, number];
};

export type Reel = {
  shots: Shot[];
  served: Omit<Shot, "step" | "caption"> & { title: string };
};

export const prepReels: Record<string, Reel> = {
  pasado: {
    shots: [
      { src: "/img/prep/v60-1.jpg", step: 1, caption: "Café recién molido al filtro", focus: [56, 45] },
      { src: "/img/prep/v60-2.jpg", step: 2, caption: "Agua en círculos lentos: el café florece", focus: [48, 52], steam: [47, 38] },
    ],
    served: { src: "/img/prep/v60-3.jpg", title: "Café filtrado, limpio y dulce", focus: [45, 66], steam: [49, 62] },
  },
  prensa: {
    shots: [
      { src: "/img/prep/prensa-1.jpg", step: 1, caption: "Café grueso y toda el agua", focus: [50, 62], steam: [48, 44] },
      { src: "/img/prep/prensa-2.jpg", step: 3, caption: "A los 4 minutos, baja el émbolo despacio", focus: [52, 55] },
    ],
    served: { src: "/img/prep/prensa-3.jpg", title: "Taza con cuerpo y aceites", focus: [50, 62], steam: [51, 52] },
  },
  moka: {
    shots: [
      { src: "/img/prep/moka-1.jpg", step: 1, caption: "Café en el filtro, nivelado sin presionar", focus: [48, 66] },
      { src: "/img/prep/moka-2.jpg", step: 3, caption: "Fuego medio: sube el café con su crema", focus: [50, 45], steam: [50, 30] },
    ],
    served: { src: "/img/prep/moka-3.jpg", title: "Café intenso, al estilo de casa", focus: [50, 62], steam: [48, 57] },
  },
  espresso: {
    shots: [
      { src: "/img/prep/espresso-1.jpg", step: 0, caption: "Compacta el café con presión pareja", focus: [50, 68] },
    ],
    served: { src: "/img/metodo-espresso.jpg", title: "Espresso corto, con crema", focus: [50, 60], steam: [50, 44] },
  },
  frio: {
    shots: [
      { src: "/img/metodo-cold-brew.jpg", step: 1, caption: "Café y agua fría reposan toda la noche", focus: [50, 55] },
    ],
    served: { src: "/img/bebida-iced-coffee.jpg", title: "Café frío sobre hielo", focus: [50, 55] },
  },
  chocolate: {
    shots: [
      { src: "/img/metodo-chocolate.jpg", step: 1, caption: "Cacao de Quillabamba batido en leche caliente", focus: [60, 60] },
    ],
    served: { src: "/img/minitabletas-cacao.jpg", title: "Chocolate espeso, 70 % cacao", focus: [50, 55] },
  },
};
