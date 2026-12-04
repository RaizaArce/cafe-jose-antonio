import Link from "next/link";
import { features } from "@/lib/features";
import { business } from "@/data/site";

export function SiteFooter() {
  return (
        <footer className="bg-night-deep text-paper">
          <div className="mx-auto grid max-w-[90rem] gap-10 px-4 py-12 sm:px-8 md:grid-cols-[1.2fr_1fr_1fr]">
            <div>
              <p className="font-display text-[0.75rem] font-bold tracking-[0.2em]">CAFÉ &amp; CACAO</p>
              <p className="flex items-baseline gap-2">
                <span className="font-display text-[2.4rem] font-bold text-orange">JOSÉ</span>
                <span className="font-script text-[2.2rem] font-bold">Antonio</span>
              </p>
              <p className="mt-2 font-script text-[1.5rem] text-yellow">{business.slogan}</p>
            </div>
            <div className="text-paper/85">
              <h2 className="font-display text-[0.95rem] uppercase tracking-[0.16em] text-paper">Contacto</h2>
              <p className="mt-3">{business.address}</p>
              <p>
                WhatsApp{" "}
                <a href={`https://wa.me/${business.whatsapp}`} className="text-paper underline">
                  {business.phoneDisplay}
                </a>
              </p>
              {features.shop && (
                <p className="mt-3">
                  <Link href="/pedido/consulta" className="text-paper underline">
                    Consulta tu pedido
                  </Link>
                </p>
              )}
            </div>
            <div className="text-paper/85">
              <h2 className="font-display text-[0.95rem] uppercase tracking-[0.16em] text-paper">Síguenos</h2>
              <ul className="mt-3 space-y-1">
                <li>
                  <a href={business.instagram} target="_blank" rel="noopener" className="text-paper underline">
                    Instagram
                  </a>
                </li>
                <li>
                  <a href={business.facebook} target="_blank" rel="noopener" className="text-paper underline">
                    Facebook
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <p className="border-t border-paper/15 px-4 py-4 text-center text-[0.85rem] text-paper/65">
            © {2026} Café &amp; Cacao José Antonio · Chiclayo, Perú
          </p>
        </footer>
  );
}
