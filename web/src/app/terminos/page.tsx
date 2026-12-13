import type { Metadata } from "next";
import { LegalPage } from "@/components/v1/legal-page";

export const metadata: Metadata = { title: "Términos y Condiciones · Café & Cacao José Antonio", alternates: { canonical: "/terminos" } };

export default function TerminosPage() {
  return <LegalPage id="terminos" />;
}
