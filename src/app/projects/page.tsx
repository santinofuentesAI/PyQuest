"use client";

import Link from "next/link";
import { Check, Lock, Play, Wallet } from "lucide-react";
import { SECTIONS } from "@/lib/curriculum";
import { isAiCourse } from "@/lib/courses";
import {
  isJobUnlocked,
  JOB_PROJECTS,
  projectPayout,
  projectsForSection,
} from "@/lib/job-projects";
import { AiChallengeStudio } from "@/components/ai-challenge-studio";
import { useProgress } from "@/lib/progress-store";
import { buttonVariants } from "@/components/ui/button";
import { cn, pageWrap } from "@/lib/utils";

export default function ProjectsPage() {
  const progress = useProgress();

  if (!progress.hydrated) {
    return <p className="px-6 py-16 text-sm text-muted-foreground">Cargando proyectos…</p>;
  }

  if (isAiCourse(progress.activeCourseId)) {
    return <AiChallengeStudio />;
  }

  const career = progress.jobUsd ?? 0;
  const doneCount = JOB_PROJECTS.filter((p) => progress.jobProjects?.[p.id]?.completed).length;

  const unlockedJobs = JOB_PROJECTS.filter((job) => isJobUnlocked(job, progress));
  const lockedSections = SECTIONS.map((section) => ({
    section,
    jobs: projectsForSection(section.id).filter((job) => !isJobUnlocked(job, progress)),
  })).filter((group) => group.jobs.length > 0);

  return (
    <div className={pageWrap}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">Proyectos</h1>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            Retos tipo trabajo real. Al entregarlos se guardan en tu portafolio y ganas salario ficticio para la tienda.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="inline-flex items-center gap-1 rounded-full border bg-card px-3 py-1.5 tabular-nums">
            <Wallet className="size-3.5 text-emerald-600" />
            ${career}
          </span>
          <span className="rounded-full border bg-card px-3 py-1.5 text-muted-foreground tabular-nums">
            {doneCount}/{JOB_PROJECTS.length} listos
          </span>
        </div>
      </div>

      <section className="mt-6" aria-labelledby="open-projects-heading">
        <h2 id="open-projects-heading" className="text-sm font-bold text-muted-foreground">
          Disponibles ahora ({unlockedJobs.length})
        </h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {unlockedJobs.map((job) => {
            const state = progress.jobProjects?.[job.id];
            const paid = state?.completed
              ? state.paidUsd
              : projectPayout(job, state?.hintsUsed ?? 0, state?.walletHints ?? 0);
            return (
              <li key={job.id}>
                <Link href={`/projects/${job.id}`} className="quest-card flex h-full flex-col rounded-2xl p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-muted-foreground">{job.company}</p>
                      <h3 className="font-heading mt-0.5 text-base font-extrabold">{job.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{job.summary}</p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-1 text-xs font-extrabold tabular-nums text-emerald-700 dark:text-emerald-300">
                      ${job.salaryUsd}
                    </span>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t pt-3">
                    {state?.completed ? (
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                        <Check className="size-4" />
                        Entregado · ${paid}
                      </span>
                    ) : (
                      <span className={cn(buttonVariants({ size: "sm" }), "h-9 rounded-xl font-bold")}>
                        <Play className="size-3.5 fill-current" />
                        Abrir proyecto
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground">Pista: ${job.hintCostUsd}</span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {lockedSections.length > 0 && (
        <details className="quest-disclosure mt-6">
          <summary>
            Próximos proyectos por desbloquear ({JOB_PROJECTS.length - unlockedJobs.length})
          </summary>
          <div className="space-y-5 px-4 pb-4">
            <p className="text-xs text-muted-foreground">
              Se abren automáticamente al terminar las clases esenciales de cada sección en <strong>Python para IA</strong>.
            </p>
            {lockedSections.map(({ section, jobs }) => (
              <div key={section.id}>
                <p className="mb-2 text-xs font-bold" style={{ color: section.color }}>
                  Sección {section.index + 1} · {section.title}
                </p>
                <ul className="grid gap-2.5 sm:grid-cols-2">
                  {jobs.map((job) => (
                    <li key={job.id} className="rounded-xl border border-dashed bg-muted/35 p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                            <Lock className="size-3" />
                            {job.company}
                          </p>
                          <p className="mt-0.5 text-sm font-bold">{job.title}</p>
                        </div>
                        <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs font-bold tabular-nums text-muted-foreground">
                          ${job.salaryUsd}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
