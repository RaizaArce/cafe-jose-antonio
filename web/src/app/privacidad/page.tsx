import type { Metadata } from "next";
import { LegalPage } from "@/components/v1/legal-page";
import { getShop, type Shop } from "@/lib/shop";

export const metadata: Metadata = { title: "Política de Privacidad · Café & Cacao José Antonio", alternates: { canonical: "/privacidad" } };

const text = (shop: Shop) => `## Responsable
Agroindustrias José Antonio, ${shop.address}, Perú, es responsable de los datos que nos das en este sitio, conforme a la Ley 29733 de Protección de Datos Personales y su reglamento.

## Qué datos recogemos
- Cuando nos escribes por WhatsApp: tu nombre, tu celular y los datos de tu consulta o pedido.
- En el chat del asistente: los mensajes que escribes, que procesa un servicio de inteligencia artificial para responderte. No te pedimos datos personales; evita escribirlos ahí.
- No usamos cookies de publicidad ni de seguimiento.

## Para qué los usamos
Solo para responder tu consulta o coordinar tu pedido. No los vendemos ni los compartimos con terceros con fines comerciales.

## Cuánto tiempo los guardamos
Hasta atender tu consulta y, como máximo, un año. Luego los eliminamos.

## Tus derechos
Puedes pedir acceder, corregir o eliminar tus datos, u oponerte a su uso, escribiéndonos por WhatsApp al ${shop.phoneDisplay}. Si no te respondemos, puedes acudir a la Autoridad Nacional de Protección de Datos Personales.

## WhatsApp, redes sociales y mapa
Cuando nos escribes por WhatsApp o nos sigues en redes, se aplican además las políticas de privacidad de esas plataformas. El mapa del pie de página lo muestra Google Maps, que puede recoger datos técnicos de tu visita según su propia política.`;

export default function PrivacidadPage() {
  return <LegalPage title="Política de Privacidad" body={async () => text(await getShop())} />;
}
