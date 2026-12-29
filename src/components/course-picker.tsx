"use client";

import Link from "next/link";
import { ArrowRight, Check, GraduationCap, Layers, Lock, Signal } from "lucide-react";
import { formatCoursePrice, getCourseEntry, ownsCourse } from "@/lib/courses";
import { unitsForCourse } from "@/lib/curriculum";
import { UNIVERSITY_ENTRY } from "@/content/course-catalog";
import { useProgress } from "@/lib/progress-store";
import { UnitIcon } from "@/components/unit-icon";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { CourseId } from "@/lib/types";

const COURSE_GROUPS: {
  id: string;
  title: string;
  courseIds: CourseId[];
}[] = [
  { id: "ai", title: "IA y automatización", courseIds: ["agentes-ia"] },
  { id: "backend", title: "Python y datos", courseIds: ["python-ia", "python-datos"] },
  { id: "uni", title: "Universidad (Demo)", courseIds: ["universidad"] },
];

const COURSE_LEVEL: Record<CourseId, string> = {
  "agentes-ia": "Principiante",
  "python-ia": "Principiante → ML",
  "python-datos": "Principiante",
  universidad: "Institucional",
};

export function CoursePicker({
  onChoose,
  compact = false,
}: {
  onChoose?: (id: CourseId) => void;
  compact?: boolean;
}) {
  const progress = useProgress();
  const active = progress.activeCourseId ?? "python-ia";

  function courseStats(id: CourseId) {
    if (id === "universidad") {
      return { sections: 2, completed: 0, total: 2, pct: 0, sectionLabel: "2 módulos demo" };
    }
    const units = unitsForCourse(id);
    const totalLessons = units.reduce((sum, u) => sum + u.lessons.length, 0);
    const doneLessons = units.reduce(
      (sum, u) => sum + (progress.units[u.id]?.completedLessonIds?.length ?? 0),
      0
    );
    const pct = totalLessons > 0 ? Math.round((doneLessons / totalLessons) * 100) : 0;
    return {
      sections: units.length,
      completed: doneLessons,
      total: totalLessons,
      pct,
      sectionLabel: `${units.length} ${units.length === 1 ? "sección" : "secciones"}`,
    };
  }

  return (
    <div className="space-y-7">
      {COURSE_GROUPS.map((group) => (
        <section key={group.id} aria-label={group.title}>
          {!compact && (
            <h2 className="mb-3 text-base font-extrabold tracking-tight text-foreground sm:text-lg">
              {group.title}
            </h2>
          )}
          <ul className={cn("grid gap-3.5", group.courseIds.length > 1 ? "sm:grid-cols-2" : "sm:grid-cols-1")}>
            {group.courseIds.map((id) => {
              const course = id === "universidad" ? UNIVERSITY_ENTRY : getCourseEntry(id);
              const owned = id === "universidad" ? false : ownsCourse(progress, course.id);
              const current = active === course.id;
              const stats = courseStats(id);

              return (
                <li key={course.id}>
                  <button
                    type="button"
                    onClick={() => {
                      progress.setActiveCourse(course.id);
                      onChoose?.(course.id);
                    }}
                    aria-pressed={current}
                    className={cn(
                      "group relative flex h-full w-full flex-col rounded-3xl border-2 bg-card p-5 text-left shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-md active:scale-[0.99]",
                      current ? "border-primary ring-2 ring-primary/15" : "border-border"
                    )}
                  >
                    {current ? (
                      <span className="absolute -top-2.5 left-4 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-primary-foreground shadow-xs">
                        Actual
                      </span>
                    ) : null}

                    <span className="flex items-start justify-between gap-3">
                      <span className="min-w-0 flex-1">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-bold text-muted-foreground">
                          {course.id === "universidad" ? "Demo" : course.kicker}
                        </span>
                        <span className="font-heading mt-2 block text-xl font-extrabold tracking-tight">
                          {course.title}
                        </span>
                      </span>
                      <span
                        className="flex size-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-xs"
                        style={{ background: course.accent }}
                      >
                        {course.id === "universidad" ? (
                          <GraduationCap className="size-6" />
                        ) : (
                          <UnitIcon name={course.icon} className="size-6" />
                        )}
                      </span>
                    </span>

                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{course.tagline}</p>

                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-semibold text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Signal className="size-3.5 text-primary" />
                        {COURSE_LEVEL[id]}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Layers className="size-3.5 text-primary" />
                        {stats.sectionLabel}
                      </span>
                    </div>

                    {/* Solid single-color progress bar */}
                    <div className="mt-3">
                      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all duration-300"
                          style={{ width: `${stats.pct}%` }}
                        />
                      </div>
                      <p className="mt-1 flex items-center justify-between text-[11px] font-semibold text-muted-foreground tabular-nums">
                        <span>
                          {id === "universidad"
                            ? "Vista previa bloqueada"
                            : `${stats.completed}/${stats.total} clases`}
                        </span>
                        <span>{stats.pct}%</span>
                      </p>
                    </div>

                    {!compact && (
                      <ul className="mt-3 space-y-1.5 border-t pt-3 text-xs text-muted-foreground">
                        {course.includes.map((item) => (
                          <li key={item} className="flex gap-2">
                            <Check className="mt-0.5 size-3.5 shrink-0 text-primary" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <span className="mt-4 flex items-center justify-between border-t pt-3 text-xs font-extrabold">
                      <span className={owned ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"}>
                        {id === "universidad"
                          ? "Convenio universitario"
                          : owned
                            ? "Desbloqueado"
                            : `${course.freeUnitCount} ${course.freeUnitCount === 1 ? "tema gratis" : "temas gratis"}`}
                      </span>
                      <span className="inline-flex items-center gap-1 text-primary">
                        {current ? "Continuar" : "Abrir"}
                        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function CourseUnlockCard({ courseId }: { courseId: CourseId }) {
  const progress = useProgress();
  const course = getCourseEntry(courseId);
  const owned = courseId === "universidad" ? false : ownsCourse(progress, courseId);

  if (courseId === "universidad") {
    return (
      <div className="rounded-2xl border bg-card p-4">
        <p className="text-xs font-semibold text-primary">Licencias institucionales</p>
        <h2 className="mt-1 text-lg font-extrabold">{course.title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Este modo se activa mediante convenio con cada universidad o facultad para cursos de TI y Programación.
        </p>
      </div>
    );
  }

  if (owned) {
    return (
      <div className="rounded-2xl border bg-card p-4">
        <p className="text-sm font-bold">Este curso ya está desbloqueado en este dispositivo.</p>
        <Link href="/learn" className={cn(buttonVariants(), "mt-3 h-11 rounded-xl font-bold")}>
          Ir al mapa
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border bg-card p-4">
      <p className="text-xs font-semibold text-primary">Pago único · sin suscripción</p>
      <h2 className="mt-1 text-lg font-extrabold">
        {course.title} · {formatCoursePrice(course.priceUsd)}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {course.freeUnitCount === 1 ? "El primer tema es gratis" : `Los primeros ${course.freeUnitCount} temas son gratis`}.
        El pago con tarjeta llegará pronto; mientras tanto puedes desbloquearlo gratis en este dispositivo.
      </p>
      <button
        type="button"
        className={cn(buttonVariants(), "mt-4 h-11 w-full rounded-xl font-bold")}
        onClick={() => progress.unlockCourse(courseId)}
      >
        Desbloquear {formatCoursePrice(course.priceUsd)}
      </button>
      <p className="mt-2 text-xs text-muted-foreground">También puedes canjear un código en Perfil.</p>
    </div>
  );
}

export function SchoolLicenseCard() {
  const progress = useProgress();
  const sent = Boolean(progress.schoolInterestAt);

  return (
    <div className="rounded-2xl border bg-muted/30 p-4">
      <p className="text-xs font-semibold text-primary">Colegios y bootcamps</p>
      <h3 className="mt-1 text-base font-extrabold">Licencia por estudiante</h3>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Tarifa especial por grupo, sin publicidad en clase y sin pedir tarjeta.
      </p>
      {sent ? (
        <p className="mt-3 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
          Interés registrado en este dispositivo.
        </p>
      ) : (
        <button
          type="button"
          className={cn(buttonVariants({ variant: "outline" }), "mt-3 h-10 w-full rounded-xl font-bold sm:w-auto sm:px-5")}
          onClick={() => progress.registerSchoolInterest()}
        >
          Me interesa para un grupo
        </button>
      )}
    </div>
  );
}

export function PaywallNote({ courseId }: { courseId: CourseId }) {
  const course = getCourseEntry(courseId);
  return (
    <div className="mx-auto max-w-md px-6 py-16 text-center">
      <Lock className="mx-auto size-8 text-primary" />
      <h1 className="font-heading mt-4 text-2xl font-bold">Sigue con {course.title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Este tema forma parte del curso completo ({formatCoursePrice(course.priceUsd)}, pago único). Los primeros módulos siguen gratis.
      </p>
      <div className="mt-6 text-left">
        <CourseUnlockCard courseId={courseId} />
      </div>
      <Link href="/courses" className="mt-4 inline-block text-sm font-semibold text-muted-foreground">
        Ver todos los cursos
      </Link>
    </div>
  );
}
