"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, BriefcaseBusiness, Dumbbell, FlaskConical, Map, Play } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { CoursePicker, SchoolLicenseCard } from "@/components/course-picker";
import { Pybot } from "@/components/pybot";
import { formatCoursePrice } from "@/lib/courses";
import { continueLessonId, useProgress } from "@/lib/progress-store";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

const STEPS = [
  {
    n: "1",
    title: "Lee una idea corta",
    text: "Cada clase te explica un concepto nuevo con un ejemplo simple antes de preguntar.",
  },
  {
    n: "2",
    title: "Ejecuta Python aquí mismo",
    text: "No instalas nada. Escribes y pruebas tu código directamente en esta pestaña.",
  },
  {
    n: "3",
    title: "Construye tu portafolio",
    text: "Guarda proyectos prácticos y descárgalos como archivos .py cuando quieras.",
  },
];

const SECTIONS_GUIDE = [
  {
    href: "/learn",
    icon: Map,
    name: "Aprender",
    text: "Tus clases paso a paso. Empieza aquí.",
  },
  {
    href: "/practice",
    icon: Dumbbell,
    name: "Práctica",
    text: "Repasa lo aprendido sin perder corazones.",
  },
  {
    href: "/projects",
    icon: BriefcaseBusiness,
    name: "Proyectos",
    text: "Retos tipo trabajo real para tu portafolio.",
  },
  {
    href: "/library",
    icon: BookOpen,
    name: "Librería",
    text: "Apuntes claros con ejemplos ejecutables.",
  },
  {
    href: "/playground",
    icon: FlaskConical,
    name: "Laboratorio",
    text: "Editor libre de Python para tus ideas.",
  },
];

export default function HomePage() {
  const router = useRouter();
  const progress = useProgress();
  const hydrated = progress.hydrated;
  const completedCount = Object.keys(progress.completedLessons).length;
  const nextLesson = hydrated ? continueLessonId(progress) : null;
  const primaryHref = nextLesson ? `/lesson/${nextLesson}` : "/learn";
  const primaryLabel = completedCount > 0 ? "Continuar donde quedaste" : "Empezar primera clase gratis";

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 pb-28 sm:px-6 sm:py-12">
      <section className="quest-hero rounded-3xl border p-6 sm:p-9">
        <div className="grid items-center gap-8 lg:grid-cols-[1.25fr_0.95fr]">
          <div>
            <h1 className="font-heading text-3xl font-extrabold tracking-tight text-balance sm:text-5xl sm:leading-[1.08]">
              Aprende Python e IA practicando desde tu navegador.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Lecciones interactivas de 5 minutos, sin instalar nada y sin experiencia previa. Empieza gratis ahora mismo.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href={primaryHref}
                className={cn(buttonVariants({ size: "lg" }), "quest-button h-13 rounded-2xl px-7 text-base font-bold")}
              >
                <Play className="size-4 fill-current" />
                {primaryLabel}
              </Link>
              <Link
                href="/learn"
                className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-13 rounded-2xl px-6 text-base font-semibold")}
              >
                Ver mapa de clases
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border bg-card/90 p-5 shadow-xs">
            <div className="flex items-center gap-3">
              <Pybot size="sm" mood="wave" className="shrink-0" />
              <div>
                <p className="text-sm font-extrabold">¿Primera vez aquí?</p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Soy Pybot. Te guío paso a paso: así funciona cada sesión.
                </p>
              </div>
            </div>
            <ol className="mt-4 space-y-3">
              {STEPS.map((step) => (
                <li key={step.n} className="flex items-start gap-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/12 text-xs font-extrabold text-primary">
                    {step.n}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold leading-snug">{step.title}</p>
                    <p className="text-xs leading-relaxed text-muted-foreground">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="mt-10" aria-labelledby="courses-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="courses-heading" className="font-heading text-2xl font-extrabold tracking-tight">
              Elige tu curso
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Si empiezas desde cero, elige <strong>Python para IA</strong>. Puedes cambiar de curso cuando quieras.
            </p>
          </div>
        </div>
        {hydrated ? (
          <CoursePicker compact onChoose={() => router.push("/learn")} />
        ) : (
          <div className="grid gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div key={item} className="h-44 rounded-2xl border bg-card/60" />
            ))}
          </div>
        )}
      </section>

      <section className="mt-10" aria-labelledby="map-guide-heading">
        <h2 id="map-guide-heading" className="font-heading text-xl font-extrabold tracking-tight">
          Qué hay en cada sección
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          La barra inferior te permite moverte entre estas 5 áreas en cualquier momento.
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {SECTIONS_GUIDE.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link href={item.href} className="quest-card flex h-full flex-col rounded-2xl p-4">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-4" />
                  </span>
                  <p className="mt-3 text-sm font-extrabold">{item.name}</p>
                  <p className="mt-1 flex-1 text-xs leading-relaxed text-muted-foreground">{item.text}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary">
                    Abrir
                    <ArrowRight className="size-3.5" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-8 space-y-3" aria-label="Preguntas frecuentes">
        <details className="quest-disclosure">
          <summary>¿Es gratis? · Precios, escuelas y bootcamps</summary>
          <div className="space-y-4 px-4 pb-4 text-sm text-muted-foreground">
            <p className="leading-relaxed">
              Los primeros temas de cada curso son gratis y no requieren cuenta ni tarjeta. Si quieres continuar con el curso
              completo, es un pago único de <strong>{formatCoursePrice()}</strong> por curso (sin suscripciones mensuales).
            </p>
            <SchoolLicenseCard />
          </div>
        </details>
      </section>
    </div>
  );
}
