import type { Metadata } from "next";
import { LegalPage } from "@/components/v1/legal-page";

export const metadata: Metadata = { title: "Política de Privacidad · Café & Cacao José Antonio", alternates: { canonical: "/privacidad" } };

export default function PrivacidadPage() {
  return <LegalPage id="privacidad" />;
}
