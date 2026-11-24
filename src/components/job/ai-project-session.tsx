"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, BriefcaseBusiness, Check, FastForward, Play, Sparkles } from "lucide-react";
import { OfficeCinematic } from "@/components/job/office-cinematic";
import { LaptopCinematic } from "@/components/job/laptop-cinematic";
import { Typewriter } from "@/components/job/typewriter";
import { AiMissionRunner } from "@/components/ai-challenge-studio";
import { Button } from "@/components/ui/button";
import { AI_PROJECTS, type AiMissionMeta } from "@/content/ai-projects";
import { useProgress } from "@/lib/progress-store";
import "./cinematics.css";

type Phase = "office" | "laptop" | "brief" | "work";

const OFFICE_MS = 3800;
const LAPTOP_MS = 2800;

export function AiProjectSession({ mission }: { mission: AiMissionMeta }) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const progress = useProgress();
  const doneIds = new Set(progress.aiProjectsCompleted ?? []);
  const completed = doneIds.has(mission.id);

  const [phase, setPhase] = useState<Phase>(reduceMotion ? "brief" : "office");

  useEffect(() => {
    if (reduceMotion) return;
    if (phase === "office") {
      const t = window.setTimeout(() => setPhase("laptop"), OFFICE_MS);
      return () => window.clearTimeout(t);
    }
    if (phase === "laptop") {
      const t = window.setTimeout(() => setPhase("brief"), LAPTOP_MS);
      return () => window.clearTimeout(t);
    }
  }, [phase, reduceMotion]);

  const idx = AI_PROJECTS.findIndex((m) => m.id === mission.id);
  const nextMission = AI_PROJECTS[(idx + 1) % AI_PROJECTS.length];

  if (phase === "office" || phase === "laptop") {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0c0c1a] text-white">
        <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
          {phase === "office" ? <OfficeCinematic /> : <LaptopCinematic />}
        </div>

        <motion.div
          key={phase}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 mt-auto mb-10 mx-4 w-full max-w-xl rounded-3xl border border-white/15 bg-[#121224]/90 p-5 text-center shadow-2xl backdrop-blur-md sm:p-6"
        >
          <p className="text-xs font-extrabold uppercase tracking-widest text-violet-300">
            {phase === "office" ? `Llegando a ${mission.client}` : "Abriendo consola del incidente"}
          </p>
          <h1 className="font-heading mt-1.5 text-2xl font-extrabold text-white sm:text-3xl">{mission.title}</h1>
          <p className="mt-2 text-sm text-slate-300 sm:text-base">{mission.summary}</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              className="h-10 rounded-xl px-4 text-sm font-bold"
              onClick={() => setPhase("brief")}
            >
              <FastForward className="size-4" />
              Saltar animación
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="h-10 rounded-xl px-4 text-sm font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
              onClick={() => setPhase("work")}
            >
              Ir directo al reto →
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (phase === "brief") {
    return (
      <div className="fixed inset-0 z-50 flex flex-col justify-center overflow-y-auto bg-[#0f0f20] px-4 py-8 text-slate-100 sm:px-6">
        <div className="mx-auto w-full max-w-2xl">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-sm font-bold text-slate-200 transition hover:bg-white/10"
          >
            <ArrowLeft className="size-4" />
            Volver a Retos IA
          </Link>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="mt-5 rounded-3xl border border-violet-500/30 bg-[#16162c] p-6 shadow-2xl sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/20 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-violet-200">
                <BriefcaseBusiness className="size-3.5" />
                Encargo de {mission.client}
              </span>
              <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-300">
                +30 XP · Portafolio
              </span>
            </div>

            <h1 className="font-heading mt-4 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              {mission.title}
            </h1>

            <div className="mt-5 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 sm:p-5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                Mensaje del cliente
              </p>
              <p className="mt-2 text-base leading-relaxed text-slate-100 sm:text-lg">
                <Typewriter text={mission.incident} msPerChar={reduceMotion ? 0 : 18} />
              </p>
            </div>

            <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-violet-300">Tu misión</p>
              <p className="mt-1.5 text-base leading-relaxed text-slate-200">{mission.goal}</p>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button
                type="button"
                size="lg"
                className="quest-button h-13 flex-1 rounded-2xl text-base font-extrabold"
                onClick={() => setPhase("work")}
              >
                <Play className="size-4 fill-current" />
                Aceptar encargo y resolverlo
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-background pb-24">
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/projects"
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border bg-card px-3 text-sm font-bold text-foreground transition hover:border-primary/50"
            >
              <ArrowLeft className="size-4" />
              Retos IA
            </Link>
            <div className="min-w-0">
              <p className="truncate text-xs font-extrabold uppercase tracking-wider text-primary">
                {mission.client} · {mission.difficulty}
              </p>
              <h1 className="font-heading truncate text-base font-extrabold sm:text-xl">{mission.title}</h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {completed ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                <Check className="size-3.5" />
                Entregado
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/12 px-3 py-1 text-xs font-extrabold text-primary">
                <Sparkles className="size-3.5" />
                +30 XP
              </span>
            )}
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="hidden h-9 rounded-xl px-3 text-xs font-bold sm:inline-flex"
              onClick={() => setPhase("office")}
            >
              Ver intro
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-5 sm:px-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={mission.id}
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <AiMissionRunner
              mission={mission}
              completed={completed}
              onNext={() => router.push(`/projects/${nextMission.id}`)}
              onComplete={(artifact) =>
                progress.completeAiProject(mission.id, mission.title, mission.summary, artifact)
              }
            />
          </motion.div>
        </AnimatePresence>

        <div className="mt-6 flex justify-end">
          <Link
            href={`/projects/${nextMission.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
          >
            Siguiente encargo: {nextMission.title}
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </main>
    </div>
  );
}
