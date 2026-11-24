"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Search } from "lucide-react";
import { librarySections } from "@/lib/library";
import { getUnit } from "@/lib/curriculum";
import { isAiCourse } from "@/lib/courses";
import { useProgress } from "@/lib/progress-store";
import { Input } from "@/components/ui/input";
import { UnitIcon } from "@/components/unit-icon";
import type { LibraryBlock } from "@/content/library";

function blurb(blocks: LibraryBlock[]): string {
  const paragraph = blocks.find((b) => b.type === "p");
  const text = paragraph && "text" in paragraph ? paragraph.text : "";
  return text.length > 105 ? `${text.slice(0, 102).trimEnd()}…` : text;
}

export default function LibraryPage() {
  const activeCourseId = useProgress((s) => s.activeCourseId);
  const aiMode = isAiCourse(activeCourseId);
  const allSections = librarySections();
  const visibleSections = useMemo(
    () => (aiMode ? allSections.filter((s) => s.id === "sag") : allSections.filter((s) => s.id !== "sag")),
    [allSections, aiMode]
  );

  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();

  const filtered = useMemo(() => {
    if (!query) return visibleSections;
    return visibleSections
      .map((s) => ({
        ...s,
        articles: s.articles.filter((a) => {
          const blob = [
            a.title,
            a.kicker,
            ...a.blocks.flatMap((b) => {
              if ("text" in b) return [b.text];
              if (b.type === "code") return [b.code, b.caption ?? ""];
              if (b.type === "list") return b.items;
              if (b.type === "glossary") return b.items.flatMap((x) => [x.term, x.def]);
              return [];
            }),
          ]
            .join(" ")
            .toLowerCase();
          return blob.includes(query);
        }),
      }))
      .filter((s) => s.articles.length > 0);
  }, [visibleSections, query]);

  const total = visibleSections.reduce((n, s) => n + s.articles.length, 0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 pb-28 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">Librería</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            {aiMode
              ? `${total} guías claras sobre cómo funciona una IA, prompts y agentes — sin código.`
              : `${total} apuntes claros con ejemplos de Python que puedes editar y correr aquí mismo, sin gastar corazones.`}
          </p>
        </div>
        <Link href="/playground" className="text-xs font-bold text-primary hover:underline">
          {aiMode ? "Abrir Taller IA →" : "Abrir laboratorio →"}
        </Link>
      </div>

      <label className="relative mt-5 block">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={aiMode ? "Buscar tema: tokens, temperatura, prompts, agentes…" : "Buscar tema: print, listas, pandas, bucles…"}
          aria-label="Buscar en la biblioteca"
          className="h-12 rounded-2xl bg-card pl-10"
        />
      </label>

      {filtered.length === 0 && (
        <p className="mt-6 rounded-2xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
          No encontramos nada con “{q.trim()}”. Prueba con {aiMode ? "“tokens” o “agentes”." : "“variables”, “listas” o “pandas”."}
        </p>
      )}

      <div className="mt-5 space-y-3">
        {filtered.map((section, idx) => (
          <details key={section.id} className="quest-disclosure" open={idx === 0 || Boolean(query)}>
            <summary>
              <span className="flex flex-1 items-center justify-between gap-2">
                <span className="min-w-0">
                  <span className="block font-extrabold">{section.title}</span>
                  <span className="block text-xs font-normal text-muted-foreground">{section.subtitle}</span>
                </span>
                <span
                  className="shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold text-white"
                  style={{ background: section.color }}
                >
                  {section.articles.length}
                </span>
              </span>
            </summary>
            <ul className="grid gap-3 px-4 pb-4 sm:grid-cols-2 lg:grid-cols-3">
              {section.articles.map((article) => {
                const icon = getUnit(article.unitId)?.icon;
                return (
                  <li key={article.id}>
                    <Link
                      href={`/library/${article.id}`}
                      className="quest-card group flex h-full flex-col rounded-2xl p-4"
                    >
                      <span className="flex items-start gap-3">
                        <span
                          className="flex size-10 shrink-0 items-center justify-center rounded-xl text-white"
                          style={{ background: section.color }}
                        >
                          <UnitIcon name={icon} className="size-5" />
                        </span>
                        <span className="min-w-0">
                          <span className="font-heading block text-sm font-extrabold leading-tight">{article.title}</span>
                          <span className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="size-3" />
                            {article.minutes} min
                          </span>
                        </span>
                      </span>
                      <span className="mt-2.5 block flex-1 text-xs leading-relaxed text-muted-foreground">
                        {blurb(article.blocks)}
                      </span>
                      <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary">
                        {aiMode ? "Leer guía" : "Leer y probar"}
                        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </details>
        ))}
      </div>
    </div>
  );
}
