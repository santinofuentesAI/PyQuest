"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Bot, Code2, ListChecks, RotateCcw, Sparkles, Zap } from "lucide-react";
import { LessonPlayer } from "@/components/lesson-player";
import { Button } from "@/components/ui/button";
import { UnitIcon } from "@/components/unit-icon";
import { Pybot } from "@/components/pybot";
import { useProgress } from "@/lib/progress-store";
import { isAiCourse, isUniversityCourse } from "@/lib/courses";
import {
  buildPracticeLesson,
  poolForUnits,
  practiceCountChoices,
  practiceUnitOptions,
  type PracticeKind,
} from "@/lib/practice";
import { cn } from "@/lib/utils";
import type { Lesson } from "@/lib/types";

const KINDS: {
  id: PracticeKind;
  label: string;
  hint: string;
  icon: typeof Sparkles;
  color: string;
}[] = [
  { id: "all", label: "De todo", hint: "Quiz y código", icon: Sparkles, color: "#7c3aed" },
  { id: "quiz", label: "Quiz", hint: "Opciones y huecos", icon: ListChecks, color: "#0891b2" },
  { id: "code", label: "Código", hint: "Escribir Python", icon: Code2, color: "#059669" },
  { id: "interpret", label: "Leer IA", hint: "Analizar código IA", icon: Bot, color: "#c2410c" },
];

export default function PracticePage() {
  const progress = useProgress();
  const [selected, setSelected] = useState<string[] | null>(null);
  const [pickedKind, setPickedKind] = useState<PracticeKind | null>(null);
  const [count, setCount] = useState(12);
  const [session, setSession] = useState<Lesson | null>(null);
  const [run, setRun] = useState(0);
  const allUnits = useMemo(() => practiceUnitOptions(progress, "all"), [progress]);
  const interpretUnits = useMemo(() => practiceUnitOptions(progress, "interpret"), [progress]);
  const kind: PracticeKind = pickedKind ?? (allUnits.length === 0 && interpretUnits.length > 0 ? "interpret" : "all");
  const units = useMemo(() => practiceUnitOptions(progress, kind), [progress, kind]);
  const canPractice = allUnits.length > 0 || interpretUnits.length > 0;

  const chosen = selected ?? units.map((u) => u.id);
  const pool = useMemo(() => poolForUnits(chosen, progress, kind), [chosen, progress, kind]);
  const countChoices = practiceCountChoices(pool.length);
  const selectedCount = countChoices.includes(count) ? count : (countChoices[countChoices.length - 1] ?? 0);
  const weakIds = units.filter((u) => u.weak).map((u) => u.id);
  const sections = useMemo(() => {
    const map = new Map<string, { id: string; title: string; color: string; unitIds: string[] }>();
    for (const u of units) {
      const row = map.get(u.sectionId) ?? { id: u.sectionId, title: u.sectionTitle, color: u.sectionColor, unitIds: [] };
      row.unitIds.push(u.id);
      map.set(u.sectionId, row);
    }
    return [...map.values()];
  }, [units]);

  function toggleUnit(id: string) {
    setSelected((prev) => {
      const base = prev ?? units.map((u) => u.id);
      return base.includes(id) ? base.filter((x) => x !== id) : [...base, id];
    });
  }

  function toggleSection(unitIds: string[]) {
    setSelected((prev) => {
      const base = prev ?? units.map((u) => u.id);
      const allOn = unitIds.every((id) => base.includes(id));
      if (allOn) return base.filter((id) => !unitIds.includes(id));
      return [...new Set([...base, ...unitIds])];
    });
  }

  function start(nextSelected = chosen, nextKind = kind, nextCount = count) {
    const exercises = poolForUnits(nextSelected, progress, nextKind);
    const title =
      nextSelected.length === units.length
        ? "Mix de lo que ya viste"
        : nextSelected.length === 1
          ? units.find((u) => u.id === nextSelected[0])?.title ?? "Práctica"
          : `${nextSelected.length} temas`;
    const lesson = buildPracticeLesson(exercises, nextCount, title, run + 1);
    if (!lesson) return;
    setRun((n) => n + 1);
    setSession(lesson);
  }

  if (!progress.hydrated) {
    return <p className="px-6 py-16 text-sm text-muted-foreground">Cargando tu práctica…</p>;
  }

  if (isUniversityCourse(progress.activeCourseId)) {
    return (
      <div className="mx-auto max-w-md px-6 py-16 pb-24 text-center">
        <Pybot size="lg" mood="thinking" className="mx-auto" />
        <h1 className="font-heading mt-4 text-2xl font-extrabold">Práctica universitaria (Demo)</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          La práctica evaluada para <strong>{progress.universityName || "tu universidad"}</strong> ({progress.universityTrack === "ti" ? "TI" : "Programación"}) se desbloquea al activar los módulos de tu cátedra.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button
            type="button"
            className="quest-button h-11 rounded-xl px-5 font-bold"
            onClick={() => progress.setActiveCourse("agentes-ia")}
          >
            Practicar IA desde 0
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-11 rounded-xl px-5 font-bold"
            onClick={() => progress.setActiveCourse("python-ia")}
          >
            Practicar Python
          </Button>
        </div>
      </div>
    );
  }

  if (session) {
    return (
      <div className="fixed inset-0 z-50 overflow-auto bg-background">
        <LessonPlayer key={session.id} lesson={session} practice legendary onClose={() => setSession(null)} />
      </div>
    );
  }

  if (units.length === 0 && !canPractice) {
    return (
      <div className="mx-auto max-w-md px-6 py-16 pb-24 text-center">
        <Pybot size="lg" mood="encourage" className="mx-auto" />
        <h1 className="font-heading mt-4 text-2xl font-extrabold">Práctica libre</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Aquí podrás repasar lo que aprendes sin perder corazones. Completa tu primera clase en Aprender para desbloquear este espacio.
        </p>
        <Button className="quest-button mt-6 h-12 rounded-2xl px-6 font-bold" render={<Link href="/learn" />}>
          Ir a mi primera clase
        </Button>
      </div>
    );
  }

  const aiMode = isAiCourse(progress.activeCourseId);
  const visibleKinds = aiMode ? KINDS.filter((k) => k.id !== "code") : KINDS;
  const activeKind = visibleKinds.find((k) => k.id === kind) ?? visibleKinds[0];

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 pb-28 sm:px-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">Práctica</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Repasa los temas que ya viste, sin perder corazones.
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-emerald-500/12 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
          Sin vidas
        </span>
      </div>

      {allUnits.length === 0 && (
        <div className="mt-4 rounded-2xl border bg-muted/40 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
          Mientras haces tu primera clase en{" "}
          <Link href="/learn" className="font-bold text-primary underline">
            Aprender
          </Link>
          , ya puedes entrenar aquí con <strong>Leer IA</strong> (sin gastar corazones).
        </div>
      )}

      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        <Button
          className="quest-button h-12 rounded-2xl font-bold"
          disabled={pool.length === 0}
          onClick={() => {
            const quickKind: PracticeKind = allUnits.length > 0 ? "all" : "interpret";
            const quickUnits = quickKind === "all" ? allUnits : interpretUnits;
            const ids = quickUnits.map((u) => u.id);
            const available = poolForUnits(ids, progress, quickKind).length;
            const preferred = Math.min(12, available);
            const mixChoices = practiceCountChoices(available);
            const mixCount = mixChoices.includes(preferred) ? preferred : (mixChoices[mixChoices.length - 1] ?? 0);
            setSelected(ids);
            setPickedKind(quickKind);
            if (mixCount > 0) setCount(mixCount);
            start(ids, quickKind, mixCount);
          }}
        >
          <Sparkles className="size-4" />
          {allUnits.length > 0 ? "Mix rápido" : "Empezar Leer IA"}
        </Button>
        <Button
          variant="outline"
          className="h-12 rounded-2xl font-bold"
          disabled={weakIds.length === 0}
          onClick={() => {
            setSelected(weakIds);
            start(weakIds, kind, selectedCount);
          }}
        >
          <RotateCcw className="size-4" />
          {weakIds.length > 0 ? `Reforzar débiles (${weakIds.length})` : "Sin temas débiles aún"}
        </Button>
      </div>

      <section className="mt-6">
        <h2 className="text-sm font-bold text-muted-foreground">Tipo de ejercicio</h2>
        <div className={cn("mt-2 grid grid-cols-2 gap-2", visibleKinds.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-4")}>
          {visibleKinds.map((k) => {
            const Icon = k.icon;
            const on = kind === k.id;
            const label = aiMode && k.id === "all" ? "Todo IA" : k.label;
            const hint = aiMode && k.id === "all" ? "Conceptos y revisión" : aiMode && k.id === "interpret" ? "Detectar alucinaciones" : k.hint;
            return (
              <button
                key={k.id}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setPickedKind(k.id);
                  setSelected(null);
                }}
                className={cn(
                  "rounded-2xl border px-3 py-3 text-left transition",
                  on ? "shadow-xs" : "bg-card hover:border-primary/40"
                )}
                style={
                  on
                    ? {
                        background: `color-mix(in oklab, ${k.color} 14%, var(--card))`,
                        borderColor: k.color,
                      }
                    : undefined
                }
              >
                <span className="flex items-center gap-2">
                  <span
                    className="flex size-8 shrink-0 items-center justify-center rounded-xl text-white"
                    style={{ background: k.color }}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold">{label}</span>
                    <span className="block truncate text-[11px] text-muted-foreground">{hint}</span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {countChoices.length > 0 ? (
        <section className="mt-5">
          <h2 className="text-sm font-bold text-muted-foreground">Duración de la ronda</h2>
          <div className="mt-2 flex gap-2">
            {countChoices.map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={selectedCount === n}
                onClick={() => setCount(n)}
                className={cn(
                  "h-11 flex-1 rounded-xl border text-sm font-extrabold transition",
                  selectedCount === n ? "text-white" : "border-border bg-card hover:border-primary/40"
                )}
                style={selectedCount === n ? { background: activeKind.color, borderColor: activeKind.color } : undefined}
              >
                {n}
              </button>
            ))}
          </div>
        </section>
      ) : (
        <p className="mt-5 text-sm text-muted-foreground">No hay ejercicios disponibles con este filtro.</p>
      )}

      <details className="quest-disclosure mt-6">
        <summary>
          Elegir temas ({chosen.length} de {units.length} seleccionados)
        </summary>
        <div className="px-4 pb-4">
          <div className="mb-3 flex justify-end">
            <button
              type="button"
              className="text-xs font-semibold text-primary"
              onClick={() =>
                setSelected((prev) => {
                  const base = prev ?? units.map((u) => u.id);
                  return base.length === units.length ? [] : units.map((u) => u.id);
                })
              }
            >
              {chosen.length === units.length ? "Quitar todos" : "Seleccionar todos"}
            </button>
          </div>
          <ul className="space-y-4">
            {sections.map((section) => {
              const on = section.unitIds.every((id) => chosen.includes(id));
              const some = section.unitIds.some((id) => chosen.includes(id));
              return (
                <li key={section.id}>
                  <button
                    type="button"
                    onClick={() => toggleSection(section.unitIds)}
                    className="mb-2 flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-bold"
                    style={{ background: `color-mix(in oklab, ${section.color} 12%, var(--card))` }}
                  >
                    <span style={{ color: section.color }}>{section.title}</span>
                    <span className="text-muted-foreground">{on ? "Todos" : some ? "Parcial" : "Ninguno"}</span>
                  </button>
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {units
                      .filter((u) => u.sectionId === section.id)
                      .map((u) => {
                        const checked = chosen.includes(u.id);
                        return (
                          <li key={u.id}>
                            <button
                              type="button"
                              aria-pressed={checked}
                              onClick={() => toggleUnit(u.id)}
                              className="flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition"
                              style={
                                checked
                                  ? {
                                      background: `color-mix(in oklab, ${u.sectionColor} 10%, var(--card))`,
                                      borderColor: `color-mix(in oklab, ${u.sectionColor} 45%, var(--border))`,
                                    }
                                  : undefined
                              }
                            >
                              <span
                                className="flex size-8 shrink-0 items-center justify-center rounded-lg"
                                style={{
                                  background: checked ? u.sectionColor : "var(--muted)",
                                  color: checked ? "#fff" : "var(--muted-foreground)",
                                }}
                              >
                                <UnitIcon name={u.icon} className="size-4" />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-semibold">{u.title}</span>
                                <span className="text-xs text-muted-foreground">{u.exerciseCount} ejercicios</span>
                              </span>
                              <span
                                className={cn(
                                  "flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-black",
                                  checked ? "text-white" : "border border-input text-transparent"
                                )}
                                style={checked ? { background: u.sectionColor } : undefined}
                                aria-hidden
                              >
                                ✓
                              </span>
                            </button>
                          </li>
                        );
                      })}
                  </ul>
                </li>
              );
            })}
          </ul>
        </div>
      </details>

      <div className="mt-6">
        <Button
          className="quest-button h-12 w-full rounded-2xl text-base font-bold text-white"
          style={{ background: pool.length === 0 ? undefined : activeKind.color }}
          disabled={pool.length === 0}
          onClick={() => start(chosen, kind, selectedCount)}
        >
          <Zap className="size-4" />
          Empezar · {selectedCount} ejercicios
        </Button>
        {pool.length === 0 && (
          <p className="mt-2 text-center text-xs text-muted-foreground">
            Completa una clase en Aprender o cambia a <strong>Leer IA</strong> para empezar ahora.
          </p>
        )}
      </div>
    </div>
  );
}
