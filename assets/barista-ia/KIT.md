# Kit: barista virtual José Antonio con IA (gratis)

Objetivo: 12 clips cortos (2 por método) donde **José Antonio animado** (el abuelo del logo, con cuerpo) prepara cada bebida con **productos reales** del local. Luego los integro en la web, sincronizados con los pasos.

> Prototipo: las versiones gratis pueden poner marca de agua y no aclaran el uso comercial. Para la web definitiva: pagar un mes o grabar videos reales.

## Herramientas (en orden)

1. **Google Flow** — https://labs.google/flow (cuenta Google; ~50 créditos/día; Veo 3.1 *Lite* o *Fast*). Mejor calidad.
2. **Kling AI** — https://klingai.com (~66 créditos/día). Respaldo.
3. **Hailuo** — https://hailuoai.video · **Dreamina** — https://dreamina.capcut.com. Respaldo.

Formato de todos los clips: **horizontal 16:9**, 8 s, 720p o más (no vertical).

## Paso 1 — Crear al personaje (una sola vez)

En Flow (o Dreamina → imagen), sube `referencias/01-personaje-jose-antonio.png` y pega:

```
Full-body character design of the elderly Peruvian man from the reference logo: exactly the same face, hat and features as the logo, kind expression, warm smile. 3D animated film style (Pixar-like), friendly grandfather barista, brown apron with a small "José Antonio" logo, white shirt, standing behind a wooden coffee bar in a cozy Peruvian coffee shop with warm Edison bulbs. Neutral pose, hands visible, plain background behind the counter. 16:9, high detail.
```

Guarda el mejor resultado como `personaje-final.png`. **Usa siempre esa misma imagen** en los clips para que el abuelo sea idéntico.

## Paso 2 — Clips por método

En cada clip: modo **imagen a video / "Ingredients" / "Frames to video"**, subiendo `personaje-final.png` + la foto del producto indicada. Pega el prompt tal cual.

Regla para todos (agrégala al final de cada prompt):
```
The animated grandfather character keeps the exact look from the first reference. The coffee equipment, coffee, cups and packaging must look photorealistic and identical to the product reference photo. Warm café lighting, steady camera, medium shot, no text on screen.
```

### Pasado / V60 — referencia `05-utensilio-v60.jpg` + `04-bolsa-premium.jpg`
1. `v60-1`: `The grandfather barista places a paper filter in a blue ceramic V60 dripper over a glass mug, rinses it with hot water from a gooseneck kettle, then spoons ground coffee from the gold "Premium" bag into the filter.`
2. `v60-2`: `Close shot: he pours hot water in slow circles from a gooseneck kettle over the coffee in the blue V60; the coffee bed blooms and bubbles, dark coffee drips into the glass mug below. He smiles at the camera and lifts the mug.`

### Prensa francesa — `06-utensilio-prensa.jpg` + `02-bolsa-clasico.jpg`
1. `prensa-1`: `The grandfather adds coarse ground coffee from the black "Clásico" bag into a copper French press, pours hot water, and gives it a gentle stir with a wooden spoon.`
2. `prensa-2`: `He places the lid and slowly pushes the plunger down, then pours rich dark coffee into a ceramic cup. Steam rises.`

### Cafetera moka — `07-utensilio-moka.jpg` + `03-bolsa-gourmet.jpg`
1. `moka-1`: `The grandfather fills the base of a steel moka pot with water, adds ground coffee from the red "Gourmet" bag into the filter, screws it shut and places it on a gas stove flame.`
2. `moka-2`: `Close shot: coffee bubbles up into the upper chamber of the moka pot; he pours it into a small cup, steam rising, and smiles.`

### Espresso — `10-taza-espresso.jpg` + `04-bolsa-premium.jpg`
1. `espresso-1`: `The grandfather grinds coffee into a portafilter, tamps it firmly and locks it into a professional espresso machine.`
2. `espresso-2`: `Macro shot: two streams of espresso with golden crema pour into a small ceramic cup; he serves it on a saucer.`

### Cold brew — `08-utensilio-cold-brew.jpg` + `02-bolsa-clasico.jpg`
1. `frio-1`: `The grandfather adds coarse coffee into a cold brew pitcher filter, pours cold water, puts the lid on and places it in the fridge; a clock spins to show hours passing.`
2. `frio-2`: `He takes the pitcher out, pours the dark cold brew over ice in a tall glass; condensation on the glass, ice cracking.`

### Chocolate caliente — `09-polvo-cacao.jpg`
1. `chocolate-1`: `The grandfather heats milk in a small pot, then adds chopped 70% cacao from the "José Antonio" cacao packaging and whisks it.`
2. `chocolate-2`: `He pours thick hot chocolate into a ceramic mug, sprinkles cinnamon, steam rising, and offers it to the camera.`

## Paso 3 — Entrégamelos

Descarga cada clip y guárdalo con su nombre en:

```
C:\CAFE JOSE ANTONIO\assets\barista-ia\clips\
  v60-1.mp4  v60-2.mp4  prensa-1.mp4  prensa-2.mp4  moka-1.mp4  moka-2.mp4
  espresso-1.mp4  espresso-2.mp4  frio-1.mp4  frio-2.mp4  chocolate-1.mp4  chocolate-2.mp4
```

Avísame y yo: los optimizo (WebM + MP4 livianos), recorto marcas de agua si es posible por encuadre, y los conecto al barista de la web con la narración y el cronómetro de cada paso. Si falta algún método, ese sigue con la animación actual.

Consejo: genera 2–3 versiones por clip y quédate con la mejor; con la cuota diaria se completa en 2–3 días.
