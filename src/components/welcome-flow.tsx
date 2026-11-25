"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";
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
  GraduationCap,
  Laptop,
  Map,
  Play,
  Server,
  SlidersHorizontal,
  Sparkles,
  Sprout,
  Star,
  Table2,
  Terminal,
  Zap,
} from "lucide-react";
import { Pybot } from "@/components/pybot";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { continueLessonId, useProgress } from "@/lib/progress-store";
import { isAiCourse } from "@/lib/courses";
import { levelFromXp } from "@/lib/gamification";
import { cn } from "@/lib/utils";
import type { CourseId, UniversityTrack } from "@/lib/types";

const UNIVERSITY_PRESETS = ["UCR", "TEC", "UNA", "ULACIT", "UNAM", "Tec de Monterrey"];

const AI_TOUR = [
  { icon: Map, title: "Aprender", text: "Clases cortas con conceptos interactivos y simuladores de IA." },
  { icon: Dumbbell, title: "Práctica", text: "Repasa prompts, tokens y detección de alucinaciones sin vidas." },
  { icon: BriefcaseBusiness, title: "Retos IA", text: "Encargos tipo oficina con intro animada y pruebas 3/3." },
  { icon: FlaskConical, title: "Taller IA", text: "Rayos X de tu Prompt, temperatura, tokens, memoria y agentes." },
];

const PYTHON_TOUR = [
  { icon: Map, title: "Aprender", text: "Clases de 5 minutos ejecutando Python real aquí mismo." },
  { icon: Dumbbell, title: "Práctica", text: "Quiz, retos de código y lectura de código sin perder corazones." },
  { icon: BriefcaseBusiness, title: "Proyectos", text: "Encargos tipo trabajo real que se guardan en tu portafolio." },
  { icon: FlaskConical, title: "Laboratorio", text: "Editor libre de Python con NumPy, Pandas y gráficos." },
];

const AI_LIVE_SAMPLES = [
  { prompt: "“El cielo es...”", top: "azul", pct: 78, alt: "gris 14%" },
  { prompt: "“Un buen prompt define...”", top: "rol", pct: 84, alt: "formato 11%" },
  { prompt: "“Si falta un dato real...”", top: "avisar", pct: 91, alt: "verificar 6%" },
];

const PY_LIVE_SAMPLES = [
  { fn: "print", arg: '"Hola mundo"', out: "Hola mundo" },
  { fn: "print", arg: "2 + 3 * 2", out: "8" },
  { fn: "len", arg: '"PyQuest"', out: "7" },
];

export function WelcomeFlow() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const progress = useProgress();
  const [step, setStep] = useState<1 | 2 | 3 | "university">(1);
  const [courseId, setCourseId] = useState<CourseId>("agentes-ia");
  const [level, setLevel] = useState<"zero" | "some">("zero");
  const [uniName, setUniName] = useState("");
  const [uniTrack, setUniTrack] = useState<UniversityTrack>("programacion");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (reduceMotion || step !== 1) return;
    const id = window.setInterval(() => setTick((t) => (t + 1) % 3), 2400);
    return () => window.clearInterval(id);
  }, [reduceMotion, step]);

  useEffect(() => {
    if (step === 3 && !reduceMotion) {
      confetti({ particleCount: 45, spread: 60, origin: { y: 0.65 }, disableForReducedMotion: true });
    }
  }, [step, reduceMotion]);

  const aiMode = isAiCourse(courseId);
  const tour = aiMode ? AI_TOUR : PYTHON_TOUR;
  const aiSample = AI_LIVE_SAMPLES[tick];
  const pySample = PY_LIVE_SAMPLES[tick];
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
        initial: { opacity: 0, y: 14, scale: 0.985 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: -10, scale: 0.985 },
        transition: { duration: 0.24, ease: [0.23, 1, 0.32, 1] as const },
      };

  const numericStep = step === "university" ? 2 : step;

  return (
    <div className="relative mx-auto flex min-h-[calc(100dvh-8.5rem)] max-w-3xl flex-col justify-center overflow-x-clip px-4 py-6 pb-24 sm:px-6">
      {/* Ambient motion-graphics backdrop */}
      <motion.div
        aria-hidden
        animate={reduceMotion ? undefined : { scale: [1, 1.08, 1], opacity: [0.55, 0.8, 0.55] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -top-16 left-1/4 -z-10 h-64 w-64 -translate-x-1/2 rounded-full bg-violet-500/12 blur-3xl"
      />
      <motion.div
        aria-hidden
        animate={reduceMotion ? undefined : { scale: [1.06, 0.96, 1.06], opacity: [0.45, 0.7, 0.45] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute bottom-8 right-1/4 -z-10 h-60 w-60 translate-x-1/2 rounded-full bg-emerald-500/12 blur-3xl"
      />

      <div className="mb-6 flex items-center gap-3">
        {step !== 1 ? (
          <button
            type="button"
            onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
            className="flex size-10 shrink-0 items-center justify-center rounded-xl border bg-card text-muted-foreground transition hover:border-primary/40 hover:text-foreground active:scale-95"
            aria-label="Paso anterior"
          >
            <ArrowLeft className="size-4" />
          </button>
        ) : (
          <motion.span
            initial={reduceMotion ? false : { opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-primary/25 bg-primary/8 px-3 py-1 text-xs font-extrabold text-primary"
          >
            <Zap className="size-3.5" />
            Gratis · Sin registro
          </motion.span>
        )}
        <div className="flex flex-1 gap-2" role="group" aria-label="Progreso de bienvenida">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-2 flex-1 overflow-hidden rounded-full bg-primary/15">
              <motion.div
                className="h-full rounded-full bg-primary"
                initial={false}
                animate={{ width: n <= numericStep ? "100%" : "0%" }}
                transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
              />
            </div>
          ))}
        </div>
        <span className="shrink-0 text-xs font-extrabold tabular-nums text-muted-foreground">
          {step === "university" ? "2/2" : `${numericStep}/3`}
        </span>
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.section key="step-1" {...motionProps} className="space-y-5">
            <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-center sm:text-left">
              <motion.div
                initial={reduceMotion ? false : { scale: 0.85, opacity: 0 }}
                animate={reduceMotion ? { scale: 1, opacity: 1 } : { scale: 1, opacity: 1, y: [0, -5, 0] }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : {
                        scale: { type: "spring", stiffness: 280, damping: 18 },
                        opacity: { duration: 0.25 },
                        y: { duration: 3.2, repeat: Infinity, ease: "easeInOut" },
                      }
                }
                className="relative shrink-0"
              >
                <div aria-hidden className="absolute inset-0 -z-10 scale-125 rounded-full bg-primary/20 blur-xl" />
                <Pybot size="md" mood="wave" />
              </motion.div>
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.28, delay: 0.06 }}
                className="relative flex-1 rounded-3xl border bg-card/95 px-5 py-4 shadow-sm backdrop-blur-xs"
              >
                <div
                  aria-hidden
                  className="hidden sm:block absolute -left-2 top-1/2 size-4 -translate-y-1/2 rotate-45 border-b border-l bg-card"
                />
                <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
                  ¡Hola! Soy Pybot. ¿Qué quieres aprender primero?
                </h1>
                <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">
                  Elige tu camino y haz tu primera clase interactiva ahora mismo. Puedes cambiar cuando quieras.
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  {[
                    { icon: Clock, label: "5 min por clase" },
                    { icon: Sparkles, label: "100% interactivo" },
                    { icon: Laptop, label: "Sin instalar nada" },
                  ].map((chip, idx) => {
                    const ChipIcon = chip.icon;
                    return (
                      <motion.span
                        key={chip.label}
                        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.12 + idx * 0.06, duration: 0.2 }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-muted/70 px-3 py-1 text-xs font-bold text-foreground/85"
                      >
                        <ChipIcon className="size-3.5 text-primary" />
                        {chip.label}
                      </motion.span>
                    );
                  })}
                </div>
              </motion.div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <motion.button
                type="button"
                initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.14, duration: 0.25 }}
                whileHover={reduceMotion ? undefined : { y: -3 }}
                whileTap={reduceMotion ? undefined : { scale: 0.985 }}
                onClick={() => chooseCourse("agentes-ia")}
                className="group relative flex flex-col overflow-hidden rounded-3xl border-2 border-border bg-card text-left shadow-xs transition-colors hover:border-violet-500/65 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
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

                  {/* Live animated LLM token prediction motion graphic */}
                  <div className="mt-4 rounded-2xl border bg-muted/40 px-3.5 py-3 text-xs">
                    <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                      <span>Simulación en vivo</span>
                      <span className="text-violet-600 dark:text-violet-300 tabular-nums">{aiSample.pct}%</span>
                    </div>
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={aiSample.prompt}
                        initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.2 }}
                        className="mt-2 flex flex-wrap items-center gap-1.5 font-semibold"
                      >
                        <span className="text-muted-foreground">{aiSample.prompt}</span>
                        <span className="rounded-md bg-violet-600 px-2 py-0.5 text-xs font-bold text-white">
                          {aiSample.top} {aiSample.pct}%
                        </span>
                        <span className="rounded-md bg-background px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                          {aiSample.alt}
                        </span>
                      </motion.div>
                    </AnimatePresence>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-violet-500/15">
                      <motion.div
                        className="h-full rounded-full bg-violet-600"
                        animate={{ width: `${aiSample.pct}%` }}
                        transition={{ duration: 0.35 }}
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t pt-3.5 text-sm font-extrabold text-violet-700 dark:text-violet-300">
                    <span>Elegir IA desde 0</span>
                    <span className="flex size-8 items-center justify-center rounded-full bg-violet-500/12 transition-transform group-hover:translate-x-0.5">
                      <ArrowRight className="size-4" />
                    </span>
                  </div>
                </div>
              </motion.button>

              <motion.button
                type="button"
                initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.25 }}
                whileHover={reduceMotion ? undefined : { y: -3 }}
                whileTap={reduceMotion ? undefined : { scale: 0.985 }}
                onClick={() => chooseCourse("python-ia")}
                className="group relative flex flex-col overflow-hidden rounded-3xl border-2 border-border bg-card text-left shadow-xs transition-colors hover:border-emerald-500/65 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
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

                  {/* Live animated Python terminal motion graphic */}
                  <div className="mt-4 rounded-2xl border bg-[#171628] px-3.5 py-3 font-mono text-xs text-[#c7fff0]">
                    <div className="flex items-center justify-between font-sans text-[11px] font-extrabold uppercase tracking-wider text-emerald-300/75">
                      <span>Consola integrada</span>
                      <span className="size-2 rounded-full bg-emerald-400" />
                    </div>
                    <AnimatePresence mode="wait">
                      <motion.p
                        key={pySample.arg}
                        initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.2 }}
                        className="mt-2 truncate"
                      >
                        <span className="text-violet-300">{pySample.fn}</span>({pySample.arg}){" "}
                        <span className="text-emerald-400">→ {pySample.out}</span>
                        <span className="ml-1 inline-block h-3.5 w-1.5 animate-pulse bg-emerald-300 align-middle" />
                      </motion.p>
                    </AnimatePresence>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t pt-3.5 text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
                    <span>Elegir Python desde 0</span>
                    <span className="flex size-8 items-center justify-center rounded-full bg-emerald-500/12 transition-transform group-hover:translate-x-0.5">
                      <ArrowRight className="size-4" />
                    </span>
                  </div>
                </div>
              </motion.button>
            </div>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.26, duration: 0.2 }}
              className="space-y-2.5 pt-1"
            >
              <button
                type="button"
                onClick={() => chooseCourse("python-datos")}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border bg-card/90 px-4 py-3.5 text-left text-sm transition hover:border-teal-500/50 hover:bg-card active:scale-[0.99]"
              >
                <span className="flex items-center gap-3 font-semibold text-foreground/90">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-600/12 text-teal-700 dark:text-teal-300">
                    <Table2 className="size-5" />
                  </span>
                  <span>
                    <strong className="block text-sm font-extrabold">Análisis de datos con Python</strong>
                    <span className="text-xs text-muted-foreground">Tablas, limpieza de datos, CSV y gráficos</span>
                  </span>
                </span>
                <ArrowRight className="size-4 shrink-0 text-teal-600" />
              </button>

              <button
                type="button"
                onClick={() => setStep("university")}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border-2 border-indigo-500/30 bg-indigo-500/[0.04] px-4 py-3.5 text-left text-sm transition hover:border-indigo-500/65 hover:bg-indigo-500/[0.08] active:scale-[0.99]"
              >
                <span className="flex items-center gap-3 font-semibold text-foreground/90">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
                    <GraduationCap className="size-5" />
                  </span>
                  <span>
                    <strong className="block text-sm font-extrabold">¿Vienes de una universidad? · Modo Universidad</strong>
                    <span className="text-xs text-muted-foreground">Elige tu universidad y tu curso (TI o Programación)</span>
                  </span>
                </span>
                <ArrowRight className="size-4 shrink-0 text-indigo-600" />
              </button>
            </motion.div>
          </motion.section>
        )}

        {step === "university" && (
          <motion.section key="step-university" {...motionProps} className="space-y-5">
            <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
              <Pybot size="sm" mood="thinking" className="shrink-0" />
              <div className="rounded-3xl border bg-card px-5 py-4 shadow-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/12 px-2.5 py-0.5 text-xs font-extrabold text-indigo-700 dark:text-indigo-300">
                  <GraduationCap className="size-3.5" />
                  Modo Universidad · Demo
                </span>
                <h1 className="font-heading mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
                  ¿De qué universidad vienes y qué curso llevas?
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Preparamos tu vista universitaria. Si entraste por accidente, toca la flecha atrás o cambia de curso arriba cuando quieras.
                </p>
              </div>
            </div>

            <div className="rounded-3xl border bg-card p-5 space-y-4">
              <div>
                <label htmlFor="welcome-uni-input" className="text-sm font-extrabold">
                  1. ¿Cuál es tu universidad?
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {UNIVERSITY_PRESETS.map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setUniName(u)}
                      className={cn(
                        "rounded-full border px-3.5 py-1.5 text-xs font-bold transition",
                        uniName === u
                          ? "border-indigo-600 bg-indigo-600 text-white"
                          : "bg-background text-muted-foreground hover:border-indigo-500/40"
                      )}
                    >
                      {u}
                    </button>
                  ))}
                </div>
                <Input
                  id="welcome-uni-input"
                  value={uniName}
                  onChange={(e) => setUniName(e.target.value)}
                  placeholder="O escribe el nombre de tu universidad…"
                  className="mt-3 h-11 rounded-xl text-sm"
                />
              </div>

              <div>
                <p className="text-sm font-extrabold">2. ¿Qué curso estás cursando?</p>
                <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    aria-pressed={uniTrack === "ti"}
                    onClick={() => setUniTrack("ti")}
                    className={cn(
                      "flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition",
                      uniTrack === "ti"
                        ? "border-indigo-600 bg-indigo-500/8 shadow-xs"
                        : "border-border bg-background hover:border-indigo-500/40"
                    )}
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600/15 text-indigo-600 dark:text-indigo-300">
                      <Server className="size-5" />
                    </span>
                    <div>
                      <p className="text-base font-extrabold">TI</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                        Tecnologías de la Información, redes, automatización y soporte con IA.
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    aria-pressed={uniTrack === "programacion"}
                    onClick={() => setUniTrack("programacion")}
                    className={cn(
                      "flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition",
                      uniTrack === "programacion"
                        ? "border-indigo-600 bg-indigo-500/8 shadow-xs"
                        : "border-border bg-background hover:border-indigo-500/40"
                    )}
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600/15 text-indigo-600 dark:text-indigo-300">
                      <Terminal className="size-5" />
                    </span>
                    <div>
                      <p className="text-base font-extrabold">Programación</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                        Lógica, algoritmos, estructuras de datos y laboratorios evaluados.
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="button"
                  size="lg"
                  className="quest-button h-12 w-full rounded-2xl text-base font-extrabold"
                  onClick={() => {
                    progress.setUniversity(uniName || "Mi Universidad", uniTrack);
                    router.push("/learn");
                  }}
                >
                  <GraduationCap className="size-5" />
                  Entrar al Modo Universidad
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            </div>
          </motion.section>
        )}

        {step === 2 && (
          <motion.section key="step-2" {...motionProps} className="space-y-6">
            <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
              <Pybot size="sm" mood="thinking" className="shrink-0" />
              <div className="rounded-3xl border bg-card px-5 py-4 shadow-xs">
                <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
                  ¿Cuánto sabes de {aiMode ? "Inteligencia Artificial" : "Python"} hoy?
                </h1>
                <p className="mt-1 text-sm text-muted-foreground sm:text-base">
                  No es un examen: solo ajustamos tu bienvenida para que no te aburras ni te pierdas.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                {
                  id: "zero" as const,
                  icon: Sprout,
                  title: "Empiezo desde cero",
                  desc: aiMode
                    ? "Nunca estudié cómo funciona una IA por dentro. Quiero verlo fácil y visual."
                    : "Nunca programé (o casi nada). Quiero avanzar desde mi primer print().",
                },
                {
                  id: "some" as const,
                  icon: Compass,
                  title: "Ya probé un poco",
                  desc: aiMode
                    ? "Uso chats de IA, pero quiero entender bien tokens, prompts y agentes. Luego puedo saltar temas."
                    : "Conozco lo básico y quiero practicar en serio o hacer el examen rápido para saltar temas.",
                },
              ].map((opt, idx) => {
                const OptIcon = opt.icon;
                return (
                  <motion.button
                    key={opt.id}
                    type="button"
                    initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.06 + idx * 0.07, duration: 0.22 }}
                    whileHover={reduceMotion ? undefined : { y: -2 }}
                    whileTap={reduceMotion ? undefined : { scale: 0.985 }}
                    onClick={() => chooseLevel(opt.id)}
                    className="group flex flex-col rounded-3xl border-2 border-border bg-card p-5 text-left transition-colors hover:border-primary/60 hover:shadow-md"
                  >
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                      <OptIcon className="size-6" />
                    </span>
                    <p className="mt-4 text-xl font-extrabold">{opt.title}</p>
                    <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted-foreground">{opt.desc}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-primary">
                      Continuar <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </motion.section>
        )}

        {step === 3 && (
          <motion.section key="step-3" {...motionProps} className="space-y-6">
            <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
              <Pybot size="sm" mood="celebrate" className="shrink-0" />
              <div className="rounded-3xl border bg-card px-5 py-4 shadow-xs">
                <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
                  ¡Tu espacio de {aiMode ? "IA desde 0" : "Python"} está listo!
                </h1>
                <p className="mt-1 text-sm text-muted-foreground sm:text-base">
                  Para que no te pierdas, esto es lo que hace cada botón de tu barra inferior:
                </p>
              </div>
            </div>

            <ul className="grid gap-3.5 sm:grid-cols-2">
              {tour.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.li
                    key={item.title}
                    initial={reduceMotion ? false : { opacity: 0, y: 10, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: 0.05 + idx * 0.06, duration: 0.22 }}
                    className="flex items-start gap-3.5 rounded-2xl border bg-card p-4 shadow-xs"
                  >
                    <span className="relative flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="size-5" />
                      <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-extrabold text-primary-foreground">
                        {idx + 1}
                      </span>
                    </span>
                    <div className="min-w-0">
                      <p className="text-base font-extrabold">{item.title}</p>
                      <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                    </div>
                  </motion.li>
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
                Ruta activa ·{" "}
                {aiMode
                  ? "IA desde 0"
                  : progress.activeCourseId === "python-datos"
                    ? "Análisis de datos"
                    : progress.activeCourseId === "universidad"
                      ? `Modo Universidad (${progress.universityName || "Demo"})`
                      : "Python desde 0"}
              </p>
              <h1 className="font-heading mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
                ¡Hola de nuevo, {progress.displayName}!
              </h1>
              <p className="mt-1 text-sm text-muted-foreground sm:text-base">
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
        <h2 id="switch-heading" className="font-heading text-xl font-extrabold">
          Cambia entre IA y Python cuando quieras
        </h2>
        <div className="mt-3 grid gap-3.5 sm:grid-cols-2">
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
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-violet-600 text-white">
              <Sparkles className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="text-base font-extrabold">IA desde 0</p>
                {aiMode ? (
                  <span className="rounded-full bg-primary/12 px-2 py-0.5 text-[11px] font-extrabold text-primary">
                    Activa
                  </span>
                ) : null}
              </div>
              <p className="text-sm text-muted-foreground">Simuladores de LLM, prompts y encargos (sin código).</p>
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
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white">
              <Code2 className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="text-base font-extrabold">Python desde 0</p>
                {!aiMode ? (
                  <span className="rounded-full bg-primary/12 px-2 py-0.5 text-[11px] font-extrabold text-primary">
                    Activa
                  </span>
                ) : null}
              </div>
              <p className="text-sm text-muted-foreground">Código real en el navegador, datos y proyectos.</p>
            </div>
            <ArrowRight className="size-4 shrink-0 text-primary" />
          </button>
        </div>
      </section>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/library" className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline">
            <BookOpen className="size-4" />
            Ver apuntes de {aiMode ? "IA" : "Python"}
          </Link>
          <Link href="/profile" className="inline-flex items-center gap-1.5 font-semibold hover:text-foreground">
            <SlidersHorizontal className="size-4" />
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
