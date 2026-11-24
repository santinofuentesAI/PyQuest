"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  CheckCircle2,
  Clock,
  Code2,
  Compass,
  Dumbbell,
  Flame,
  FlaskConical,
  Laptop,
  Map,
  Play,
  SlidersHorizontal,
  Sparkles,
  Sprout,
  Star,
  Table2,
  Zap,
} from "lucide-react";
import { Pybot } from "@/components/pybot";
import { Button, buttonVariants } from "@/components/ui/button";
import { continueLessonId, useProgress } from "@/lib/progress-store";
import { isAiCourse } from "@/lib/courses";
import { levelFromXp } from "@/lib/gamification";
import { cn } from "@/lib/utils";
import type { CourseId } from "@/lib/types";

const AI_TOUR = [
  { icon: Map, title: "Aprender", text: "Clases cortas con simuladores animados de cómo funciona una IA." },
  { icon: Dumbbell, title: "Práctica", text: "Repasa prompts, tokens y detección de alucinaciones sin vidas." },
  { icon: BriefcaseBusiness, title: "Retos IA", text: "Casos prácticos y constructores creativos para tu portafolio." },
  { icon: FlaskConical, title: "Taller IA", text: "Juega libremente con temperatura, tokens, memoria y agentes." },
];

const PYTHON_TOUR = [
  { icon: Map, title: "Aprender", text: "Clases de 5 minutos ejecutando Python real aquí mismo." },
  { icon: Dumbbell, title: "Práctica", text: "Quiz, retos de código y lectura de código sin perder corazones." },
  { icon: BriefcaseBusiness, title: "Proyectos", text: "Encargos tipo trabajo real que se guardan en tu portafolio." },
  { icon: FlaskConical, title: "Laboratorio", text: "Editor libre de Python con NumPy, Pandas y gráficos." },
];

export function WelcomeFlow() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const progress = useProgress();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [courseId, setCourseId] = useState<CourseId>("agentes-ia");
  const [level, setLevel] = useState<"zero" | "some">("zero");

  const aiMode = isAiCourse(courseId);
  const tour = aiMode ? AI_TOUR : PYTHON_TOUR;
  const firstLessonHref =
    courseId === "agentes-ia"
      ? "/lesson/ag1-llm"
      : courseId === "python-datos"
        ? "/lesson/da1-l1"
        : "/lesson/u1-l1";

  function chooseCourse(next: CourseId) {
    setCourseId(next);
    progress.setActiveCourse(next);
    setStep(2);
  }

  function chooseLevel(next: "zero" | "some") {
    setLevel(next);
    setStep(3);
  }

  function finish(targetHref: string) {
    progress.completeWelcome(courseId, level);
    router.push(targetHref);
  }

  const motionProps = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, transform: "translateY(10px)" },
        animate: { opacity: 1, transform: "translateY(0px)" },
        exit: { opacity: 0, transform: "translateY(-8px)" },
        transition: { duration: 0.22, ease: [0.23, 1, 0.32, 1] as const },
      };

  return (
    <div className="relative mx-auto flex min-h-[calc(100dvh-8.5rem)] max-w-3xl flex-col justify-center overflow-x-clip px-4 py-6 pb-24 sm:px-6">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-12 left-1/2 -z-10 h-56 w-[min(36rem,92vw)] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl"
      />

      <div className="mb-6 flex items-center gap-3">
        {step > 1 ? (
          <button
            type="button"
            onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
            className="flex size-9 shrink-0 items-center justify-center rounded-xl border bg-card text-muted-foreground transition hover:border-primary/40 hover:text-foreground active:scale-95"
            aria-label="Paso anterior"
          >
            <ArrowLeft className="size-4" />
          </button>
        ) : (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-primary/20 bg-primary/8 px-3 py-1 text-[11px] font-extrabold text-primary">
            <Zap className="size-3.5" />
            Gratis · Sin registro
          </span>
        )}
        <div className="flex flex-1 gap-2" role="group" aria-label="Progreso de bienvenida">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={cn(
                "h-2 flex-1 rounded-full transition-colors duration-200",
                n <= step ? "bg-primary" : "bg-primary/15"
              )}
            />
          ))}
        </div>
        <span className="shrink-0 text-xs font-extrabold tabular-nums text-muted-foreground">{step}/3</span>
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.section key="step-1" {...motionProps} className="space-y-5">
            <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-center sm:text-left">
              <motion.div
                animate={reduceMotion ? undefined : { y: [0, -4, 0] }}
                transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
                className="relative shrink-0"
              >
                <div aria-hidden className="absolute inset-0 -z-10 scale-125 rounded-full bg-primary/15 blur-xl" />
                <Pybot size="md" mood="wave" />
              </motion.div>
              <div className="relative flex-1 rounded-3xl border bg-card/95 px-5 py-4 shadow-sm backdrop-blur-xs">
                <div
                  aria-hidden
                  className="hidden sm:block absolute -left-2 top-1/2 size-4 -translate-y-1/2 rotate-45 border-b border-l bg-card"
                />
                <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
                  ¡Hola! Soy Pybot. ¿Qué quieres aprender primero?
                </h1>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Elige tu camino y haz tu primera clase interactiva ahora mismo. Puedes cambiar cuando quieras.
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <span className="inline-flex items-center gap-1 rounded-full bg-muted/70 px-2.5 py-1 text-[11px] font-bold text-foreground/80">
                    <Clock className="size-3 text-primary" />
                    5 min por clase
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-muted/70 px-2.5 py-1 text-[11px] font-bold text-foreground/80">
                    <Sparkles className="size-3 text-primary" />
                    100% interactivo
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-muted/70 px-2.5 py-1 text-[11px] font-bold text-foreground/80">
                    <Laptop className="size-3 text-primary" />
                    Sin instalar nada
                  </span>
                </div>
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => chooseCourse("agentes-ia")}
                className="group relative flex flex-col overflow-hidden rounded-3xl border-2 border-border bg-card text-left shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-violet-500/60 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-[0.985]"
              >
                <div className="h-1.5 w-full bg-violet-600" aria-hidden />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-violet-600 text-white shadow-xs">
                      <Sparkles className="size-6" />
                    </span>
                    <span className="rounded-full bg-violet-500/12 px-3 py-1 text-xs font-extrabold text-violet-700 dark:text-violet-300">
                      Sin código
                    </span>
                  </div>
                  <p className="font-heading mt-4 text-xl font-extrabold tracking-tight">
                    Inteligencia Artificial desde 0
                  </p>
                  <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted-foreground">
                    Entiende cómo predice una IA con simuladores en vivo, domina prompts, multimodalidad y agentes seguros.
                  </p>

                  <div className="mt-4 rounded-2xl border bg-muted/40 px-3 py-2.5 text-xs">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
                      Vista previa en vivo
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 font-medium">
                      <span className="text-muted-foreground">“El cielo es...”</span>
                      <span className="rounded-md bg-violet-600 px-2 py-0.5 text-[11px] font-bold text-white">
                        azul 78%
                      </span>
                      <span className="rounded-md bg-background px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                        gris 14%
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t pt-3.5 text-sm font-extrabold text-violet-700 dark:text-violet-300">
                    <span>Elegir IA desde 0</span>
                    <span className="flex size-7 items-center justify-center rounded-full bg-violet-500/12 transition-transform group-hover:translate-x-0.5">
                      <ArrowRight className="size-4" />
                    </span>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => chooseCourse("python-ia")}
                className="group relative flex flex-col overflow-hidden rounded-3xl border-2 border-border bg-card text-left shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-emerald-500/60 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-[0.985]"
              >
                <div className="h-1.5 w-full bg-emerald-600" aria-hidden />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-xs">
                      <Code2 className="size-6" />
                    </span>
                    <span className="rounded-full bg-emerald-500/12 px-3 py-1 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                      Código real
                    </span>
                  </div>
                  <p className="font-heading mt-4 text-xl font-extrabold tracking-tight">Python desde 0</p>
                  <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted-foreground">
                    Programa paso a paso desde cero ejecutando Python real, gráficas y proyectos directo en tu navegador.
                  </p>

                  <div className="mt-4 rounded-2xl border bg-[#171628] px-3 py-2.5 font-mono text-[11px] text-[#c7fff0]">
                    <p className="text-[10px] font-sans font-extrabold uppercase tracking-wider text-emerald-300/70">
                      Consola integrada
                    </p>
                    <p className="mt-1 truncate">
                      <span className="text-violet-300">print</span>(&quot;Hola mundo&quot;) <span className="text-emerald-400">→ Hola mundo</span>
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t pt-3.5 text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
                    <span>Elegir Python desde 0</span>
                    <span className="flex size-7 items-center justify-center rounded-full bg-emerald-500/12 transition-transform group-hover:translate-x-0.5">
                      <ArrowRight className="size-4" />
                    </span>
                  </div>
                </div>
              </button>
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => chooseCourse("python-datos")}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border bg-card/80 px-4 py-3 text-left text-xs transition hover:border-primary/40 hover:bg-card active:scale-[0.99]"
              >
                <span className="flex items-center gap-2.5 font-semibold text-foreground/85">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Table2 className="size-4" />
                  </span>
                  <span>
                    ¿Prefieres datos? También tengo ruta de <strong>Análisis de datos con Python</strong>
                  </span>
                </span>
                <ArrowRight className="size-4 shrink-0 text-primary" />
              </button>
            </div>
          </motion.section>
        )}

        {step === 2 && (
          <motion.section key="step-2" {...motionProps} className="space-y-6">
            <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
              <Pybot size="sm" mood="thinking" className="shrink-0" />
              <div className="rounded-3xl border bg-card px-5 py-4 shadow-xs">
                <h1 className="font-heading text-2xl font-extrabold tracking-tight">
                  ¿Cuánto sabes de {aiMode ? "Inteligencia Artificial" : "Python"} hoy?
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  No es un examen: solo ajustamos tu bienvenida para que no te aburras ni te pierdas.
                </p>
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => chooseLevel("zero")}
                className="group flex flex-col rounded-3xl border-2 border-border bg-card p-5 text-left transition duration-200 hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-md active:scale-[0.985]"
              >
                <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                  <Sprout className="size-5" />
                </span>
                <p className="mt-4 text-lg font-extrabold">Empiezo desde cero</p>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {aiMode
                    ? "Nunca estudié cómo funciona una IA por dentro. Quiero verlo fácil y visual."
                    : "Nunca programé (o casi nada). Quiero avanzar desde mi primer print()."}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-primary">
                  Continuar <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => chooseLevel("some")}
                className="group flex flex-col rounded-3xl border-2 border-border bg-card p-5 text-left transition duration-200 hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-md active:scale-[0.985]"
              >
                <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                  <Compass className="size-5" />
                </span>
                <p className="mt-4 text-lg font-extrabold">Ya probé un poco</p>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {aiMode
                    ? "Uso chats de IA, pero quiero entender bien tokens, prompts y agentes. Luego puedo saltar temas."
                    : "Conozco lo básico y quiero practicar en serio o hacer el examen rápido para saltar temas."}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-primary">
                  Continuar <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            </div>
          </motion.section>
        )}

        {step === 3 && (
          <motion.section key="step-3" {...motionProps} className="space-y-6">
            <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
              <Pybot size="sm" mood="celebrate" className="shrink-0" />
              <div className="rounded-3xl border bg-card px-5 py-4 shadow-xs">
                <h1 className="font-heading text-2xl font-extrabold tracking-tight">
                  ¡Tu espacio de {aiMode ? "IA desde 0" : "Python"} está listo!
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Para que no te pierdas, esto es lo que hace cada botón de tu barra inferior:
                </p>
              </div>
            </div>

            <ul className="grid gap-3 sm:grid-cols-2">
              {tour.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <li key={item.title} className="flex items-start gap-3 rounded-2xl border bg-card p-4 shadow-xs">
                    <span className="relative flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="size-5" />
                      <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-extrabold text-primary-foreground">
                        {idx + 1}
                      </span>
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold">{item.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{item.text}</p>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                type="button"
                size="lg"
                className="quest-button h-13 flex-1 rounded-2xl text-base font-extrabold"
                onClick={() => finish(firstLessonHref)}
              >
                <Play className="size-4 fill-current" />
                ¡Empezar mi primera clase gratis!
              </Button>
              <Button
                type="button"
                size="lg"
                variant="outline"
                className="h-13 rounded-2xl px-6 text-base font-semibold"
                onClick={() => finish("/learn")}
              >
                Ver primero el mapa
              </Button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ReturningHome() {
  const router = useRouter();
  const progress = useProgress();
  const aiMode = isAiCourse(progress.activeCourseId);
  const nextLesson = continueLessonId(progress);
  const primaryHref = nextLesson ? `/lesson/${nextLesson}` : "/learn";
  const lvl = levelFromXp(progress.xp);
  const completedCount = Object.keys(progress.completedLessons).length;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 pb-28 sm:px-6">
      <section className="quest-hero relative overflow-hidden rounded-3xl border p-6 shadow-xs sm:p-8">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <Pybot size="sm" mood="wave" className="shrink-0" />
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-primary">
                Ruta activa · {aiMode ? "IA desde 0" : progress.activeCourseId === "python-datos" ? "Análisis de datos" : "Python desde 0"}
              </p>
              <h1 className="font-heading mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
                ¡Hola de nuevo, {progress.displayName}!
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Tu progreso está guardado en este dispositivo. Retoma tu siguiente clase o cambia de ruta en un toque.
              </p>
            </div>
          </div>
          <Link
            href={primaryHref}
            className={cn(buttonVariants({ size: "lg" }), "quest-button h-12 shrink-0 rounded-2xl px-6 text-sm font-extrabold")}
          >
            <Play className="size-4 fill-current" />
            Continuar clase
          </Link>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 border-t pt-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-background/80 px-3 py-1 text-xs font-bold">
            <Star className="size-3.5 text-amber-500" />
            Nivel {lvl.level} · {progress.xp} XP
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-background/80 px-3 py-1 text-xs font-bold">
            <CheckCircle2 className="size-3.5 text-emerald-600" />
            {completedCount} {completedCount === 1 ? "clase completada" : "clases completadas"}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-background/80 px-3 py-1 text-xs font-bold">
            <Flame className="size-3.5 text-orange-500" />
            Racha {progress.streak} {progress.streak === 1 ? "día" : "días"}
          </span>
        </div>
      </section>

      <section className="mt-8" aria-labelledby="switch-heading">
        <h2 id="switch-heading" className="font-heading text-lg font-extrabold">
          Cambia entre IA y Python cuando quieras
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              progress.setActiveCourse("agentes-ia");
              router.push("/learn");
            }}
            className={cn(
              "quest-card flex items-center gap-4 rounded-2xl p-4 text-left transition active:scale-[0.99]",
              aiMode && "border-primary/60 ring-2 ring-primary/15"
            )}
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-violet-600 text-white">
              <Sparkles className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="text-base font-extrabold">IA desde 0</p>
                {aiMode ? (
                  <span className="rounded-full bg-primary/12 px-2 py-0.5 text-[10px] font-extrabold text-primary">
                    Activa
                  </span>
                ) : null}
              </div>
              <p className="text-xs text-muted-foreground">Simuladores de LLM, prompts y agentes (sin código).</p>
            </div>
            <ArrowRight className="size-4 shrink-0 text-primary" />
          </button>

          <button
            type="button"
            onClick={() => {
              progress.setActiveCourse("python-ia");
              router.push("/learn");
            }}
            className={cn(
              "quest-card flex items-center gap-4 rounded-2xl p-4 text-left transition active:scale-[0.99]",
              !aiMode && "border-primary/60 ring-2 ring-primary/15"
            )}
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white">
              <Code2 className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="text-base font-extrabold">Python desde 0</p>
                {!aiMode ? (
                  <span className="rounded-full bg-primary/12 px-2 py-0.5 text-[10px] font-extrabold text-primary">
                    Activa
                  </span>
                ) : null}
              </div>
              <p className="text-xs text-muted-foreground">Código real en el navegador, datos y proyectos.</p>
            </div>
            <ArrowRight className="size-4 shrink-0 text-primary" />
          </button>
        </div>
      </section>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/library" className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline">
            <BookOpen className="size-3.5" />
            Ver apuntes de {aiMode ? "IA" : "Python"}
          </Link>
          <Link href="/profile" className="inline-flex items-center gap-1.5 font-semibold hover:text-foreground">
            <SlidersHorizontal className="size-3.5" />
            Ajustes y reinicio
          </Link>
        </div>
        <button
          type="button"
          onClick={() => progress.resetWelcome()}
          className="font-semibold underline hover:text-foreground"
        >
          Volver a ver la bienvenida paso a paso
        </button>
      </div>
    </div>
  );
}
