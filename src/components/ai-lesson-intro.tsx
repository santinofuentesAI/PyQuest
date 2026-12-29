"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BookOpen, Check, Lightbulb } from "lucide-react";
import { AiInteractiveSvg } from "@/components/ai-interactive-svg";
import { AiLabScene, aiLabForLesson } from "@/components/ai-labs";
import { PybotWorkstation } from "@/components/pybot-workstation";
import type { AiLessonConcept } from "@/lib/ai-lesson-briefs";
import { cn } from "@/lib/utils";

export function AiLessonIntro({
  lessonId,
  kicker,
  body,
  realWorld,
  concepts,
  caution,
  total,
  xp,
}: {
  lessonId: string;
  kicker: string;
  body: string;
  realWorld?: string;
  concepts?: AiLessonConcept[];
  caution?: string;
  total: number;
  xp: number;
}) {
  const reduceMotion = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const [seen, setSeen] = useState<Set<number>>(() => new Set([0]));

  const list = concepts ?? [];
  const active = list[activeIdx];
  const labId = aiLabForLesson(lessonId);

  function selectConcept(idx: number) {
    setActiveIdx(idx);
    setSeen((prev) => {
      if (prev.has(idx)) return prev;
      const next = new Set(prev);
      next.add(idx);
      return next;
    });
  }

  return (
    <div className="space-y-4">
      <PybotWorkstation variant="ai" />
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="quest-kicker">{kicker}</p>
          <span className="text-[11px] font-bold text-muted-foreground">
            {total} retos · +{xp} XP
          </span>
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-foreground">{body}</p>
      </div>

      <AiInteractiveSvg lessonId={lessonId} />

      {realWorld ? (
        <p className="rounded-2xl border bg-muted/40 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
          <strong className="text-primary">En la vida real:</strong> {realWorld}
        </p>
      ) : null}

      {list.length > 0 && active ? (
        <div className="rounded-2xl border border-primary/20 bg-primary/[0.03] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-primary">
              <BookOpen className="size-3.5" />
              Conceptos clave · toca para ver
            </p>
            <span className="text-[11px] font-bold text-muted-foreground tabular-nums">
              {seen.size}/{list.length} vistos
            </span>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5" role="tablist" aria-label="Conceptos de la clase">
            {list.map((item, idx) => {
              const selected = idx === activeIdx;
              const visited = seen.has(idx);
              return (
                <button
                  key={item.term}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => selectConcept(idx)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition active:scale-95",
                    selected
                      ? "border-primary bg-primary text-primary-foreground shadow-xs"
                      : visited
                        ? "border-primary/30 bg-background text-foreground hover:border-primary/60"
                        : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  )}
                >
                  {visited && !selected ? <Check className="size-3 text-emerald-600" /> : null}
                  {item.term}
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={active.term}
              initial={reduceMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.14 }}
              className="mt-3 rounded-xl border bg-card p-3"
              role="tabpanel"
            >
              <p className="text-xs font-extrabold text-foreground">
                ¿Qué es <span className="text-primary">{active.term}</span>?
              </p>
              <p className="mt-1 text-xs leading-relaxed text-foreground/90">{active.meaning}</p>
              <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-muted/50 px-2.5 py-1.5 text-[11px] leading-relaxed text-muted-foreground">
                <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-amber-500" />
                <span>
                  <strong className="text-foreground">Ejemplo:</strong> {active.example}
                </span>
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      ) : null}

      {labId ? <AiLabScene id={labId} /> : null}

      {caution ? (
        <p className="rounded-xl border border-amber-500/30 bg-amber-500/8 px-3 py-2 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
          <strong>Ojo:</strong> {caution}
        </p>
      ) : null}
    </div>
  );
}
