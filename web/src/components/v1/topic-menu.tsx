"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ArticleCategory } from "@/db/schema";
import { IconBook, IconCacao, IconCup, IconDripper, IconQuestion, IconShop } from "./icons";

export type Topic = {
  id: ArticleCategory;
  label: string;
  blurb: string;
  items: { id: string; title: string; summary: string }[];
};

const ALL = "todo";
const icons: Record<ArticleCategory, typeof IconCup> = { cafe: IconCup, cacao: IconCacao, metodos: IconDripper, recetas: IconBook, mitos: IconQuestion };
const EMPTY = "Muy pronto publicaremos artículos sobre este tema.";

// Topic bar of /cultura: pressing a topic shows the list of its articles right
// below; pressing it again goes back to "Todo", which is open by default. The
// open topic lives in ?categoria=, so links to a topic and the browser's back
// button keep working. Every list is in the HTML (hidden), which lets search
// engines reach all the articles.
export function TopicMenu({ topics }: { topics: Topic[] }) {
  const param = useSearchParams().get("categoria");
  const open = topics.find((t) => t.id === param)?.id ?? ALL;
  const toggle = (id: string) => window.history.replaceState(null, "", id === ALL || open === id ? "/cultura" : `/cultura?categoria=${id}`);

  const tile = (id: string, label: string, Icon: typeof IconCup) => (
    <li key={id}>
      <button
        type="button"
        onClick={() => toggle(id)}
        aria-expanded={open === id}
        aria-controls={`tema-${id}`}
        className={`flex w-full cursor-pointer flex-col items-center gap-1.5 rounded-xl px-1 py-3 text-[0.875rem] transition-colors ${open === id ? "bg-dorado font-bold text-cafe" : "font-semibold text-cafe-2 hover:bg-crema-2 hover:text-cafe"}`}
      >
        <Icon className="h-7 w-7" />
        <span className="flex items-center gap-1">
          {label}
          <svg viewBox="0 0 12 12" aria-hidden className={`h-3 w-3 shrink-0 transition-transform motion-reduce:transition-none ${open === id ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
            <path d="m3 4.5 3 3 3-3" />
          </svg>
        </span>
      </button>
    </li>
  );
  const panel = "border-t border-kraft px-4 py-5 transition duration-200 motion-reduce:transition-none starting:-translate-y-1 starting:opacity-0 sm:px-6 sm:py-6";

  return (
    <nav aria-label="Temas" className="v1-card relative z-10 -mt-8 overflow-hidden rounded-2xl">
      <ul className="grid grid-cols-3 gap-1 p-2 sm:grid-cols-6 sm:gap-2">
        {tile(ALL, "Todo", IconShop)}
        {topics.map((t) => tile(t.id, t.label, icons[t.id]))}
      </ul>

      {/* Everything, grouped: titles only. */}
      <div id={`tema-${ALL}`} hidden={open !== ALL} className={panel}>
        <div className="gap-x-10 sm:columns-2 lg:columns-3">
          {topics.filter((t) => t.items.length).map((t) => (
            <section key={t.id} aria-labelledby={`grupo-${t.id}`} className="mb-6 break-inside-avoid">
              <h2 id={`grupo-${t.id}`} className="v1-eyebrow">{t.label}</h2>
              <ul className="mt-1.5">
                {t.items.map((a) => (
                  <li key={a.id}>
                    <Link href={`/cultura/${a.id}`} className="block py-2 text-[0.9375rem] leading-snug text-cafe-2 no-underline hover:text-cafe hover:underline">{a.title}</Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>

      {topics.map((t) => (
        <div key={t.id} id={`tema-${t.id}`} hidden={open !== t.id} className={panel}>
          <p className="text-[0.9375rem] text-cafe-3">{t.items.length ? t.blurb : EMPTY}</p>
          {t.items.length > 0 && (
            <ul className="mt-3 grid gap-x-10 sm:grid-cols-2">
              {t.items.map((a) => (
                <li key={a.id} className="border-t border-kraft/70">
                  <Link href={`/cultura/${a.id}`} className="group flex h-full items-center justify-between gap-4 py-3.5 text-cafe no-underline">
                    <span className="min-w-0">
                      <span className="block text-balance font-semibold leading-snug group-hover:underline group-hover:underline-offset-4">{a.title}</span>
                      <span className="mt-0.5 block text-[0.875rem] leading-snug text-cafe-3">{a.summary}</span>
                    </span>
                    <span aria-hidden className="shrink-0 text-dorado-2 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </nav>
  );
}
