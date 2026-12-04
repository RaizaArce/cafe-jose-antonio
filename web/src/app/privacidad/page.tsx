import type { Metadata } from "next";
import { LegalPage } from "@/components/v1/legal-page";
import { business } from "@/data/site";

export const metadata: Metadata = { title: "Política de Privacidad · Café & Cacao José Antonio", alternates: { canonical: "/privacidad" } };

const body = `## Responsable
Agroindustrias José Antonio, ${business.address}, Perú, es responsable de los datos que nos das en este sitio, conforme a la Ley 29733 de Protección de Datos Personales y su reglamento.

## Qué datos recogemos
- Del formulario de contacto: nombre, correo o teléfono, asunto y mensaje.
- Una huella cifrada de tu conexión, solo para evitar mensajes masivos. No guardamos tu dirección IP.
- No usamos cookies de publicidad ni de seguimiento.

## Para qué los usamos
Solo para responder tu consulta o coordinar tu pedido. No los vendemos ni los compartimos con terceros con fines comerciales.

## Cuánto tiempo los guardamos
Hasta atender tu consulta y, como máximo, un año. Luego los eliminamos.

## Tus derechos
Puedes pedir acceder, corregir o eliminar tus datos, u oponerte a su uso, escribiéndonos por WhatsApp al ${business.phoneDisplay}. Si no te respondemos, puedes acudir a la Autoridad Nacional de Protección de Datos Personales.

## WhatsApp y redes sociales
Cuando nos escribes por WhatsApp o nos sigues en redes, se aplican además las políticas de privacidad de esas plataformas.`;

export default function PrivacidadPage() {
  return <LegalPage title="Política de Privacidad" body={body} />;
}
