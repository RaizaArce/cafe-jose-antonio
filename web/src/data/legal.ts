// Starting text of the legal pages. Once saved in the panel (Web → Textos
// legales) the saved text applies. {direccion} and {whatsapp} are filled in
// with the data of Ajustes → Configuración.

export const legalPages = {
  terminos: { title: "Términos y Condiciones", path: "/terminos" },
  privacidad: { title: "Política de Privacidad", path: "/privacidad" },
} as const;

export type LegalId = keyof typeof legalPages;

export const legalDefaults: Record<LegalId, string> = {
  terminos: `## Quiénes somos
Este sitio pertenece a Agroindustrias José Antonio (Café y Cacao José Antonio), con tienda en {direccion}, Perú.

## Precios y productos
- Los precios publicados son referenciales y pueden cambiar sin aviso. El precio final se confirma por WhatsApp antes de cada compra.
- Las fotos son ilustrativas; el empaque puede variar.
- La disponibilidad se confirma al momento del pedido.

## Cómo se compra
1. Eliges el producto en la tienda y nos escribes por WhatsApp.
2. Te confirmamos precio, disponibilidad y costo de envío.
3. Pagas por Yape o transferencia; verificamos el pago y preparamos tu pedido.

## Envíos
Hacemos envíos a todo el Perú. El costo y el plazo se coordinan contigo según el destino. Revisa tu pedido al recibirlo y avísanos de cualquier problema dentro de las 48 horas.

## Cambios y devoluciones
Si el producto llega dañado o no corresponde a tu pedido, lo cambiamos. Por tratarse de alimentos, no aceptamos devoluciones de productos abiertos. Tus derechos como consumidor se rigen por el Código de Protección y Defensa del Consumidor (Ley 29571).

## Contenido
Los textos, fotos y marcas del sitio son de Agroindustrias José Antonio. Los artículos de Cultura son informativos y no reemplazan el consejo de un profesional de la salud.

## Consultas
Para cualquier consulta, escríbenos por WhatsApp al {whatsapp}.`,
  privacidad: `## Responsable
Agroindustrias José Antonio, {direccion}, Perú, es responsable de los datos que nos das en este sitio, conforme a la Ley 29733 de Protección de Datos Personales y su reglamento.

## Qué datos recogemos
- Cuando nos escribes por WhatsApp: tu nombre, tu celular y los datos de tu consulta o pedido.
- En el chat del asistente: los mensajes que escribes, que procesa un servicio de inteligencia artificial para responderte. No te pedimos datos personales; evita escribirlos ahí.
- No usamos cookies de publicidad ni de seguimiento.

## Para qué los usamos
Solo para responder tu consulta o coordinar tu pedido. No los vendemos ni los compartimos con terceros con fines comerciales.

## Cuánto tiempo los guardamos
Hasta atender tu consulta y, como máximo, un año. Luego los eliminamos.

## Tus derechos
Puedes pedir acceder, corregir o eliminar tus datos, u oponerte a su uso, escribiéndonos por WhatsApp al {whatsapp}. Si no te respondemos, puedes acudir a la Autoridad Nacional de Protección de Datos Personales.

## WhatsApp, redes sociales y mapa
Cuando nos escribes por WhatsApp o nos sigues en redes, se aplican además las políticas de privacidad de esas plataformas. El mapa del pie de página lo muestra Google Maps, que puede recoger datos técnicos de tu visita según su propia política.`,
};
