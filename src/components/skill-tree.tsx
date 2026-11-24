"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Code2,
  Compass,
  GraduationCap,
  Lock,
  Play,
  RotateCcw,
  Server,
  Sparkles,
  Table2,
  Terminal,
} from "lucide-react";
import { getSectionForUnit, sectionsForCourse, unitsForCourse } from "@/lib/curriculum";
import { formatCoursePrice, getCourseEntry, isAiCourse, isUniversityCourse, unitAccess } from "@/lib/courses";
import { canSkipToUnit } from "@/lib/skip-exam";
import { continueLessonId, continueUnitId, isUnitUnlocked, useProgress } from "@/lib/progress-store";
import { decayStrength } from "@/lib/gamification";
import { cn } from "@/lib/utils";
import { Pybot } from "@/components/pybot";
import { DailySpark } from "@/components/daily-spark";
import { UnitIcon } from "@/components/unit-icon";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { CourseId, UniversityTrack } from "@/lib/types";

const COURSE_SWITCH_OPTIONS: {
  id: CourseId;
  title: string;
  subtitle: string;
  badge: string;
  accentBg: string;
  icon: typeof Sparkles;
}[] = [
  {
    id: "agentes-ia",
    title: "IA desde 0",
    subtitle: "Simuladores, prompts y encargos sin código",
    badge: "Sin código",
    accentBg: "bg-violet-600 text-white",
    icon: Sparkles,
  },
  {
    id: "python-ia",
    title: "Python desde 0",
    subtitle: "53 temas con código real en el navegador",
    badge: "Código real",
    accentBg: "bg-emerald-600 text-white",
    icon: Code2,
  },
  {
    id: "python-datos",
    title: "Análisis de datos",
    subtitle: "Tablas, limpieza, CSV y gráficos con criterio",
    badge: "Datos",
    accentBg: "bg-teal-600 text-white",
    icon: Table2,
  },
  {
    id: "universidad",
    title: "Modo Universidad",
    subtitle: "Rutas institucionales para TI o Programación",
    badge: "Demo",
    accentBg: "bg-indigo-600 text-white",
    icon: GraduationCap,
  },
];

const UNIVERSITY_DEMO_MODULES: Record<
  UniversityTrack,
  { id: string; num: number; title: string; subtitle: string; topics: string[] }[]
> = {
  ti: [
    {
      id: "uni-ti-1",
      num: 1,
      title: "Fundamentos de TI, redes y automatización",
      subtitle: "Arquitectura de sistemas, protocolos, diagnóstico de incidentes y flujos automatizados.",
      topics: ["Diagnóstico de redes y servicios", "Automatización de tareas de soporte", "Laboratorio guiado de tickets TI"],
    },
    {
      id: "uni-ti-2",
      num: 2,
      title: "Seguridad operativa e IA aplicada a TI",
      subtitle: "Protección de datos institucionales, detección de engaños y agentes seguros de mesa de ayuda.",
      topics: ["Políticas de privacidad y accesos", "Asistentes con pausa humana", "Proyecto integrador de cátedra"],
    },
  ],
  programacion: [
    {
      id: "uni-prog-1",
      num: 1,
      title: "Lógica, algoritmos y estructuras base",
      subtitle: "Resolución de problemas paso a paso, control de flujo, funciones y depuración en vivo.",
      topics: ["Pensamiento algorítmico", "Condicionales, ciclos y funciones", "Pruebas automatizadas de laboratorio"],
    },
    {
      id: "uni-prog-2",
      num: 2,
      title: "Estructuras de datos y proyectos evaluados",
      subtitle: "Listas, diccionarios, archivos y entregas con rúbrica automática estilo universitario.",
      topics: ["Estructuras y complejidad práctica", "Lectura y análisis de archivos", "Entrega final evaluada"],
    },
  ],
};

export function SkillTree({ highlight }: { highlight?: string }) {
  const progress = useProgress();
  const [routeOpen, setRouteOpen] = useState(false);
  const [coursePickerOpen, setCoursePickerOpen] = useState(false);
  const [uniEditorOpen, setUniEditorOpen] = useState(false);
  const [uniDraftName, setUniDraftName] = useState(progress.universityName ?? "");
  const [uniDraftTrack, setUniDraftTrack] = useState<UniversityTrack>(progress.universityTrack ?? "programacion");
  const routeToggle = useRef<HTMLButtonElement>(null);
  const [chosenSection, setChosenSection] = useState<string | null>(null);
  const courseId = progress.activeCourseId ?? "python-ia";
  const uniMode = isUniversityCourse(courseId);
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

  if (!section && !uniMode) return null;

  function closeRoute() {
    setRouteOpen(false);
    routeToggle.current?.focus();
  }

  const activeCourseOption = COURSE_SWITCH_OPTIONS.find((o) => o.id === courseId) ?? COURSE_SWITCH_OPTIONS[0];
  const ActiveCourseIcon = activeCourseOption.icon;
  const activeUniTrack: UniversityTrack = progress.universityTrack ?? "programacion";
  const activeUniName = progress.universityName || "Tu universidad";
  const demoModules = UNIVERSITY_DEMO_MODULES[activeUniTrack];

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pt-4 pb-28 sm:px-6 sm:pt-6">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            aria-expanded={coursePickerOpen}
            aria-controls="course-switcher-panel"
            onClick={() => setCoursePickerOpen((open) => !open)}
            className="inline-flex h-10 max-w-full items-center gap-2 rounded-2xl border-2 border-primary/25 bg-card px-2.5 text-left shadow-xs transition hover:border-primary/60 active:scale-[0.985] sm:h-11 sm:px-3.5"
          >
            <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-lg", activeCourseOption.accentBg)}>
              <ActiveCourseIcon className="size-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-[10px] font-extrabold uppercase tracking-wider text-primary leading-none">
                Cambiar curso
              </span>
              <span className="mt-0.5 block truncate text-xs font-extrabold text-foreground sm:text-sm">
                {activeCourseOption.title}
              </span>
            </span>
            <ChevronDown className={cn("size-4 shrink-0 text-primary transition-transform", coursePickerOpen && "rotate-180")} />
          </button>
          <h1 className="sr-only sm:not-sr-only sm:text-2xl sm:font-extrabold sm:tracking-tight">Aprender</h1>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Pybot size="xs" mood="wave" className="sm:!size-11" />
          {!uniMode ? (
            <Link
              href={nextLesson ? "/lesson/" + nextLesson : "/practice"}
              className={cn(buttonVariants({ size: "sm" }), "quest-button h-11 rounded-xl px-3.5 text-xs font-bold sm:px-4 sm:text-sm")}
            >
              <Play className="size-3.5 fill-current" />
              {nextLesson ? (completed ? "Retomar clase" : "Empezar clase") : "Repasar"}
            </Link>
          ) : null}
        </div>
      </div>

      {/* Visual 4-option Course Switcher panel */}
      {coursePickerOpen && (
        <div
          id="course-switcher-panel"
          className="quest-enter mb-4 rounded-3xl border-2 border-primary/20 bg-card p-4 shadow-md"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-primary">
              Elige tu curso o modo (4 opciones)
            </p>
            <button
              type="button"
              onClick={() => setCoursePickerOpen(false)}
              className="text-xs font-bold text-muted-foreground hover:text-foreground"
            >
              Cerrar
            </button>
          </div>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2" aria-label="Cambiar curso">
            {COURSE_SWITCH_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const selected = opt.id === courseId;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    if (opt.id === "universidad" && !progress.universityName) {
                      progress.setActiveCourse("universidad");
                      setUniEditorOpen(true);
                    } else {
                      progress.setActiveCourse(opt.id);
                    }
                    setChosenSection(null);
                    setCoursePickerOpen(false);
                  }}
                  className={cn(
                    "flex items-start gap-3 rounded-2xl border-2 p-3.5 text-left transition active:scale-[0.99]",
                    selected
                      ? "border-primary bg-primary/8 shadow-xs"
                      : "border-border bg-background hover:border-primary/45"
                  )}
                >
                  <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", opt.accentBg)}>
                    <Icon className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-extrabold">{opt.title}</p>
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-extrabold text-muted-foreground">
                        {selected ? "Activo" : opt.badge}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{opt.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {uniMode ? (
        <section className="quest-enter space-y-5" aria-labelledby="route-heading">
          <div className="rounded-3xl border-2 border-indigo-500/30 bg-card p-6 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/12 px-3 py-1 text-xs font-extrabold text-indigo-700 dark:text-indigo-300">
                  <GraduationCap className="size-4" />
                  Modo Universidad · Demo
                </span>
                <h2 id="route-heading" className="font-heading mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                  {activeUniName} · {activeUniTrack === "ti" ? "TI" : "Programación"}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Vista previa de los módulos universitarios. Estos 2 módulos están bloqueados como demostración mientras se activa el convenio con tu universidad.
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-10 rounded-xl px-3.5 text-xs font-bold"
                onClick={() => {
                  setUniDraftName(progress.universityName ?? "");
                  setUniDraftTrack(activeUniTrack);
                  setUniEditorOpen((v) => !v);
                }}
              >
                {uniEditorOpen ? "Cerrar editor" : "Cambiar universidad / curso"}
              </Button>
            </div>

            {uniEditorOpen && (
              <div className="mt-4 space-y-3 rounded-2xl border bg-muted/35 p-4">
                <div>
                  <label htmlFor="learn-uni-name" className="text-xs font-extrabold">
                    Nombre de tu universidad
                  </label>
                  <Input
                    id="learn-uni-name"
                    value={uniDraftName}
                    onChange={(e) => setUniDraftName(e.target.value)}
                    placeholder="Ej. UCR, TEC, UNA, UNAM…"
                    className="mt-1.5 h-10 rounded-xl text-sm"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setUniDraftTrack("ti")}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-extrabold",
                      uniDraftTrack === "ti" ? "border-indigo-600 bg-indigo-600 text-white" : "bg-background"
                    )}
                  >
                    <Server className="size-3.5" />
                    TI
                  </button>
                  <button
                    type="button"
                    onClick={() => setUniDraftTrack("programacion")}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-extrabold",
                      uniDraftTrack === "programacion" ? "border-indigo-600 bg-indigo-600 text-white" : "bg-background"
                    )}
                  >
                    <Terminal className="size-3.5" />
                    Programación
                  </button>
                  <Button
                    type="button"
                    size="sm"
                    className="ml-auto h-9 rounded-xl px-4 text-xs font-extrabold"
                    onClick={() => {
                      progress.setUniversity(uniDraftName || "Mi Universidad", uniDraftTrack);
                      setUniEditorOpen(false);
                    }}
                  >
                    Guardar cambios
                  </Button>
                </div>
              </div>
            )}
          </div>

          <ol className="grid gap-4 sm:grid-cols-2">
            {demoModules.map((mod) => (
              <li
                key={mod.id}
                className="flex flex-col rounded-3xl border-2 border-dashed border-indigo-500/30 bg-card/85 p-5 opacity-95"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-300">
                    <Lock className="size-5" />
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-800 dark:text-amber-300">
                    <Lock className="size-3" />
                    Bloqueado · Demo
                  </span>
                </div>
                <p className="mt-3.5 text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
                  Módulo {mod.num} · {activeUniTrack === "ti" ? "TI" : "Programación"}
                </p>
                <h3 className="font-heading mt-1 text-lg font-extrabold">{mod.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{mod.subtitle}</p>
                <ul className="mt-4 flex-1 space-y-1.5 border-t pt-3 text-xs text-muted-foreground">
                  {mod.topics.map((topic) => (
                    <li key={topic} className="flex items-center gap-2">
                      <Lock className="size-3 shrink-0 opacity-60" />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  disabled
                  className="mt-4 flex h-10 w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border bg-muted/60 text-xs font-bold text-muted-foreground"
                >
                  <Lock className="size-3.5" />
                  Disponible al activar convenio universitario
                </button>
              </li>
            ))}
          </ol>

          <div className="rounded-2xl border bg-muted/35 p-4 text-sm text-muted-foreground">
            <p className="font-bold text-foreground">¿Quieres practicar gratis mientras tanto?</p>
            <p className="mt-1 text-xs">
              Puedes usar el botón <strong>Cambiar curso</strong> arriba a la izquierda en cualquier momento para entrar a <strong>IA desde 0</strong> o <strong>Python desde 0</strong>.
            </p>
          </div>
        </section>
      ) : (
        <>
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
                Secciones de {course.title} ({courseSections.length} {courseSections.length === 1 ? "sección" : "secciones"})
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
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Secciones de {course.title}</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4" aria-label="Secciones del curso">
                {courseSections.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`${s.index + 1}. ${s.title}`}
                    aria-pressed={section!.id === s.id}
                    onClick={() => {
                      setChosenSection(s.id);
                      closeRoute();
                    }}
                    className={cn(
                      "flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-bold transition",
                      section!.id === s.id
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

          <section key={section!.id} className="quest-enter" aria-labelledby="route-heading">
            <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl border bg-card px-4 py-3">
              <div className="min-w-0">
                <h2 id="route-heading" className="text-base font-extrabold sm:text-lg">
                  {section!.title}
                </h2>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">{section!.subtitle}</p>
              </div>
              <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary tabular-nums">
                {sectionDone}/{section!.units.length}
              </span>
            </div>

            <ol className="grid gap-3 sm:grid-cols-2">
              {section!.units.map((u, index) => {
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

          <div className="mt-4">
            <DailySpark aiMode={isAiCourse(courseId)} />
          </div>

          <details className="quest-disclosure mt-4">
            <summary>¿Cómo funcionan los temas y niveles?</summary>
            <ul className="space-y-2 px-4 pb-4 text-xs leading-relaxed text-muted-foreground">
              <li><strong>5 niveles por tema:</strong> al terminar el primero ya se desbloquea el siguiente tema. Los otros 4 son para profundizar.</li>
              <li><strong>Saltar temas:</strong> si ya sabes un tema bloqueado, tócalo para hacer un examen rápido de 20 preguntas (necesitas 16 aciertos).</li>
              <li><strong>Cambiar de curso:</strong> usa el botón <em>Cambiar curso</em> arriba a la izquierda cuando quieras cambiar entre IA, Python, Datos o Universidad.</li>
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
        </>
      )}
    </div>
  );
}
