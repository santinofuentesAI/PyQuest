"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Check, ChevronDown, Compass, Lock, Play, RotateCcw } from "lucide-react";
import { getSectionForUnit, sectionsForCourse, unitsForCourse } from "@/lib/curriculum";
import { COURSE_CATALOG, formatCoursePrice, getCourseEntry, isAiCourse, unitAccess } from "@/lib/courses";
import { canSkipToUnit } from "@/lib/skip-exam";
import { continueLessonId, continueUnitId, isUnitUnlocked, useProgress } from "@/lib/progress-store";
import { decayStrength } from "@/lib/gamification";
import { cn } from "@/lib/utils";
import { Pybot } from "@/components/pybot";
import { DailySpark } from "@/components/daily-spark";
import { UnitIcon } from "@/components/unit-icon";
import { buttonVariants } from "@/components/ui/button";

export function SkillTree({ highlight }: { highlight?: string }) {
  const progress = useProgress();
  const [routeOpen, setRouteOpen] = useState(false);
  const routeToggle = useRef<HTMLButtonElement>(null);
  const [chosenSection, setChosenSection] = useState<string | null>(null);
  const courseId = progress.activeCourseId ?? "python-ia";
  const course = getCourseEntry(courseId);
  const courseSections = sectionsForCourse(courseId);
  const courseUnits = unitsForCourse(courseId);
  const nextLesson = continueLessonId(progress);
  const nextUnit = continueUnitId(progress);
  const fallbackUnit = courseUnits[0]?.id ?? "u1";
  const currentSection = getSectionForUnit(highlight ?? nextUnit ?? fallbackUnit) ?? courseSections[0];
  const section = courseSections.find((s) => s.id === chosenSection) ?? currentSection ?? courseSections[0];

  if (!progress.hydrated) {
    return (
      <div role="status" className="mx-auto max-w-3xl px-5 py-16">
        <Pybot size="lg" mood="thinking" className="mx-auto" />
        <p className="mt-3 text-center text-sm text-muted-foreground">Pybot está preparando tu ruta…</p>
      </div>
    );
  }

  const completed = Object.keys(progress.completedLessons).length;
  const sectionDone =
    section?.units.filter((u) => u.lessons.every((l) => progress.units[u.id]?.completedLessonIds.includes(l.id))).length ?? 0;

  if (!section) return null;

  function closeRoute() {
    setRouteOpen(false);
    routeToggle.current?.focus();
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pt-4 pb-28 sm:px-6 sm:pt-6">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Aprender</h1>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{course.title}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Pybot size="xs" mood="wave" className="sm:!size-11" />
          <Link
            href={nextLesson ? "/lesson/" + nextLesson : "/practice"}
            className={cn(buttonVariants({ size: "sm" }), "quest-button h-11 rounded-xl px-3.5 text-xs font-bold sm:px-4 sm:text-sm")}
          >
            <Play className="size-3.5 fill-current" />
            {nextLesson ? (completed ? "Retomar clase" : "Empezar clase") : "Repasar"}
          </Link>
        </div>
      </div>

      <DailySpark aiMode={isAiCourse(courseId)} />

      <button
        ref={routeToggle}
        type="button"
        aria-expanded={routeOpen}
        aria-controls="course-sections"
        onClick={() => setRouteOpen((open) => !open)}
        className="quest-card mb-3 flex min-h-11 w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-left"
      >
        <Compass className="size-4 shrink-0 text-primary" />
        <span className="flex-1 text-sm font-bold">
          Explora tu ruta
          <span className="ml-2 hidden text-xs font-normal text-muted-foreground sm:inline">
            Cambiar curso o sección ({courseSections.length} {courseSections.length === 1 ? "sección" : "secciones"})
          </span>
        </span>
        <ChevronDown className={cn("size-4 text-primary transition-transform motion-reduce:transition-none", routeOpen && "rotate-180")} />
      </button>

      <div
        id="course-sections"
        hidden={!routeOpen}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            closeRoute();
          }
        }}
      >
        <div className="quest-enter mb-4 rounded-2xl border bg-card p-3.5">
          <p className="mb-2 text-xs font-semibold text-muted-foreground">Curso activo</p>
          <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-3" aria-label="Cursos">
            {COURSE_CATALOG.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={c.id === courseId}
                onClick={() => {
                  progress.setActiveCourse(c.id);
                  setChosenSection(null);
                  closeRoute();
                }}
                className={cn(
                  "rounded-xl border px-3 py-2 text-left text-xs font-bold transition",
                  c.id === courseId
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-card text-muted-foreground hover:border-primary/40"
                )}
              >
                {c.title}
              </button>
            ))}
          </div>
          <p className="mb-2 text-xs font-semibold text-muted-foreground">Secciones de {course.title}</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4" aria-label="Secciones del curso">
            {courseSections.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-label={`${s.index + 1}. ${s.title}`}
                aria-pressed={section.id === s.id}
                onClick={() => {
                  setChosenSection(s.id);
                  closeRoute();
                }}
                className={cn(
                  "flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-bold transition",
                  section.id === s.id
                    ? "border-primary bg-primary text-primary-foreground shadow-xs"
                    : "bg-card text-muted-foreground hover:border-primary/40"
                )}
              >
                <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-current/10">{s.index + 1}.</span>
                {s.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section key={section.id} className="quest-enter" aria-labelledby="route-heading">
        <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl border bg-card px-4 py-3">
          <div className="min-w-0">
            <h2 id="route-heading" className="text-base font-extrabold sm:text-lg">
              {section.title}
            </h2>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">{section.subtitle}</p>
          </div>
          <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary tabular-nums">
            {sectionDone}/{section.units.length}
          </span>
        </div>

        <ol className="grid gap-3 sm:grid-cols-2">
          {section.units.map((u, index) => {
            const access = unitAccess(u.id, progress);
            const open = isUnitUnlocked(u.id, progress);
            const doneIds = progress.units[u.id]?.completedLessonIds ?? [];
            const done = u.lessons.every((l) => doneIds.includes(l.id));
            const weak = done && decayStrength(progress.units[u.id]?.strength ?? 0, progress.units[u.id]?.lastPracticedAt ?? null) < 0.45;
            const current = u.id === nextUnit || u.id === highlight;
            const skip = !open && canSkipToUnit(u.id, progress);

            const statusBadge = current
              ? completed === 0
                ? "Empieza aquí"
                : "Siguiente"
              : done
                ? weak
                  ? "Repasar"
                  : "Listo"
                : access === "paywall"
                  ? formatCoursePrice(course.priceUsd)
                  : skip
                    ? "Saltar"
                    : null;

            const progressText = open
              ? done
                ? weak
                  ? "Conviene repasar"
                  : "Completado"
                : `${doneIds.length} de ${u.lessons.length} niveles`
              : access === "paywall"
                ? `Curso completo (${formatCoursePrice(course.priceUsd)})`
                : skip
                  ? "Saltar con examen rápido"
                  : "Completa el tema anterior";

            const content = (
              <>
                <span
                  className={cn(
                    "relative flex size-11 shrink-0 items-center justify-center rounded-2xl border",
                    done
                      ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : open
                        ? "border-primary/20 bg-primary/10 text-primary"
                        : "border-border bg-muted text-muted-foreground"
                  )}
                >
                  {!open ? (
                    <Lock className="size-4" />
                  ) : done ? (
                    weak ? <RotateCcw className="size-4" /> : <Check className="size-5" />
                  ) : (
                    <UnitIcon name={u.icon} className="size-5" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-muted-foreground">Tema {index + 1}</span>
                    {statusBadge ? (
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[11px] font-bold",
                          current
                            ? "bg-primary/12 text-primary"
                            : done && !weak
                              ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                              : "bg-muted text-muted-foreground"
                        )}
                      >
                        {statusBadge}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-sm font-extrabold sm:text-base">{u.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{u.description}</p>
                  <div
                    className="mt-2.5 flex items-center gap-1"
                    aria-label={`${doneIds.length} de ${u.lessons.length} niveles completados`}
                  >
                    {u.lessons.map((l) => (
                      <span
                        key={l.id}
                        className={cn("h-1.5 w-5 rounded-full", doneIds.includes(l.id) ? "bg-emerald-500" : "bg-muted")}
                      />
                    ))}
                    <span className="ml-1.5 text-[11px] font-medium text-muted-foreground">{progressText}</span>
                  </div>
                </div>
                {open || skip ? <ArrowRight className="size-4 shrink-0 text-primary" /> : null}
              </>
            );

            return (
              <li key={u.id}>
                {open ? (
                  <Link
                    href={"/unit/" + u.id}
                    className={cn("quest-card flex h-full items-center gap-3 rounded-2xl p-4", current && "quest-current border-primary/50")}
                  >
                    {content}
                  </Link>
                ) : access === "paywall" ? (
                  <Link href={"/unit/" + u.id} className="flex h-full items-center gap-3 rounded-2xl border bg-muted/35 p-4 transition hover:border-primary/40">
                    {content}
                  </Link>
                ) : skip ? (
                  <Link href={"/skip/" + u.id} className="flex h-full items-center gap-3 rounded-2xl border bg-muted/35 p-4 transition hover:border-primary/40">
                    {content}
                  </Link>
                ) : (
                  <div className="flex h-full items-center gap-3 rounded-2xl border bg-muted/30 p-4 opacity-80">{content}</div>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <details className="quest-disclosure mt-6">
        <summary>¿Cómo funcionan los temas y niveles?</summary>
        <ul className="space-y-2 px-4 pb-4 text-xs leading-relaxed text-muted-foreground">
          <li><strong>5 niveles por tema:</strong> al terminar el primero ya se desbloquea el siguiente tema. Los otros 4 son para profundizar.</li>
          <li><strong>Saltar temas:</strong> si ya sabes un tema bloqueado, tócalo para hacer un examen rápido de 20 preguntas (necesitas 16 aciertos).</li>
          <li><strong>Cambiar de ruta:</strong> usa el selector <em>IA / Python</em> arriba o abre <em>Explora tu ruta</em> cuando quieras.</li>
        </ul>
      </details>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Link href={isAiCourse(courseId) ? "/playground" : "/courses"} className="quest-card flex items-center gap-3 rounded-2xl p-3.5">
          <Compass className="size-5 shrink-0 text-primary" />
          <div className="min-w-0">
            <p className="text-sm font-bold">{isAiCourse(courseId) ? "Taller IA" : "Otros cursos"}</p>
            <p className="truncate text-xs text-muted-foreground">
              {isAiCourse(courseId) ? "Simuladores visuales" : "IA, datos y Python"}
            </p>
          </div>
        </Link>
        <Link href="/library" className="quest-card flex items-center gap-3 rounded-2xl p-3.5">
          <BookOpen className="size-5 shrink-0 text-primary" />
          <div className="min-w-0">
            <p className="text-sm font-bold">Librería</p>
            <p className="truncate text-xs text-muted-foreground">Apuntes opcionales</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
