import type { Metadata } from "next";
import { LegalPage } from "@/components/v1/legal-page";
import { getShop, type Shop } from "@/lib/shop";

export const metadata: Metadata = { title: "Términos y Condiciones · Café & Cacao José Antonio", alternates: { canonical: "/terminos" } };

const text = (shop: Shop) => `## Quiénes somos
Este sitio pertenece a Agroindustrias José Antonio (Café y Cacao José Antonio), con tienda en ${shop.address}, Perú.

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
Para cualquier consulta, escríbenos por WhatsApp al ${shop.phoneDisplay}.`;

export default function TerminosPage() {
  return <LegalPage title="Términos y Condiciones" body={async () => text(await getShop())} />;
}
