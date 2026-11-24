"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Lock, Play, Sparkles, Wallet } from "lucide-react";
import { toast } from "sonner";
import { SECTIONS } from "@/lib/curriculum";
import { isAiCourse } from "@/lib/courses";
import {
  isJobUnlocked,
  JOB_PROJECTS,
  projectPayout,
  projectsForSection,
} from "@/lib/job-projects";
import { AI_PROJECTS, type AiProject } from "@/content/ai-projects";
import { useProgress } from "@/lib/progress-store";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn, pageWrap } from "@/lib/utils";

type AuditProject = Extract<AiProject, { kind: "audit" }>;
type BuilderProject = Extract<AiProject, { kind: "builder" }>;

function AiBuilderCard({
  project,
  completed,
  onSave,
}: {
  project: BuilderProject;
  completed: boolean;
  onSave: (artifact: string) => void;
}) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(project.fields.map((f) => [f.id, f.options[0]]))
  );
  const preview = project.buildArtifact(values);

  return (
    <li className="rounded-3xl border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">{project.tag}</span>
          <h2 className="font-heading mt-2 text-lg font-extrabold">{project.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{project.summary}</p>
        </div>
        {completed ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
            <Check className="size-3.5" />
            En portafolio
          </span>
        ) : null}
      </div>

      <p className="mt-4 text-xs font-medium text-muted-foreground">{project.promptIntro}</p>

      <div className="mt-3 space-y-3">
        {project.fields.map((field) => (
          <div key={field.id} className="space-y-1.5">
            <p className="text-xs font-bold text-foreground">{field.label}</p>
            <div className="flex flex-wrap gap-1.5">
              {field.options.map((opt) => {
                const on = values[field.id] === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setValues((prev) => ({ ...prev, [field.id]: opt }))}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-semibold transition",
                      on ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:border-primary/40"
                    )}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {field.placeholder ? (
              <Input
                value={values[field.id] ?? ""}
                onChange={(e) => setValues((prev) => ({ ...prev, [field.id]: e.target.value }))}
                placeholder={field.placeholder}
                aria-label={field.label}
                className="h-9 rounded-xl text-xs"
              />
            ) : null}
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-2xl border bg-muted/35 p-3.5">
        <p className="text-[11px] font-bold tracking-wider text-primary uppercase">Tu creación en vivo</p>
        <pre className="mt-1.5 whitespace-pre-wrap font-sans text-xs leading-relaxed text-foreground">{preview}</pre>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button"
          size="sm"
          className="quest-button h-10 rounded-xl px-4 text-xs font-bold"
          onClick={() => {
            onSave(preview);
            toast.success("Creación guardada en tu portafolio (+30 XP)");
          }}
        >
          <Sparkles className="size-3.5" />
          {completed ? "Actualizar en portafolio" : "Guardar creación en portafolio"}
        </Button>
        <Link href="/profile#portfolio" className="text-xs font-semibold text-primary hover:underline">
          Ver portafolio →
        </Link>
      </div>
    </li>
  );
}

function AiAuditCard({
  project,
  completed,
  onSave,
}: {
  project: AuditProject;
  completed: boolean;
  onSave: (artifact: string) => void;
}) {
  const [picked, setPicked] = useState<string | null>(completed ? project.correctChoiceId : null);
  const [checked, setChecked] = useState(completed);
  const selected = project.choices.find((c) => c.id === picked);
  const isRight = picked === project.correctChoiceId;

  return (
    <li className="rounded-3xl border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">{project.tag}</span>
          <h2 className="font-heading mt-2 text-lg font-extrabold">{project.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{project.summary}</p>
        </div>
        {completed ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
            <Check className="size-3.5" />
            En portafolio
          </span>
        ) : null}
      </div>

      <div className="mt-4 whitespace-pre-line rounded-2xl border bg-muted/35 p-3.5 text-xs leading-relaxed text-foreground">
        {project.scenario}
      </div>

      <div className="mt-3 space-y-2" role="radiogroup" aria-label={`Decisión para ${project.title}`}>
        {project.choices.map((choice) => {
          const on = picked === choice.id;
          return (
            <button
              key={choice.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => {
                setPicked(choice.id);
                setChecked(false);
              }}
              className={cn(
                "flex w-full items-start gap-2.5 rounded-2xl border px-3.5 py-3 text-left text-xs leading-relaxed transition",
                on ? "border-primary bg-primary/8 font-semibold" : "bg-background hover:border-primary/40"
              )}
            >
              <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border border-primary/50">
                {on ? <span className="size-2 rounded-full bg-primary" /> : null}
              </span>
              <span>{choice.label}</span>
            </button>
          );
        })}
      </div>

      {checked && selected && (
        <div
          className={cn(
            "mt-3 rounded-2xl border px-3.5 py-2.5 text-xs leading-relaxed",
            isRight
              ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"
              : "border-rose-500/35 bg-rose-500/10 text-rose-800 dark:text-rose-200"
          )}
        >
          <p className="font-bold">{isRight ? "¡Decisión acertada!" : "Piénsalo otra vez"}</p>
          <p className="mt-0.5">{selected.why}</p>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button"
          size="sm"
          disabled={!picked}
          className="quest-button h-10 rounded-xl px-4 text-xs font-bold"
          onClick={() => {
            setChecked(true);
            if (isRight) {
              onSave(project.artifactTemplate);
              toast.success("Reto IA guardado en tu portafolio (+30 XP)");
            }
          }}
        >
          <Sparkles className="size-3.5" />
          {isRight && checked ? "Guardado en portafolio" : "Comprobar y guardar"}
        </Button>
        <Link href="/profile#portfolio" className="text-xs font-semibold text-primary hover:underline">
          Ver portafolio →
        </Link>
      </div>
    </li>
  );
}

export default function ProjectsPage() {
  const progress = useProgress();

  if (!progress.hydrated) {
    return <p className="px-6 py-16 text-sm text-muted-foreground">Cargando proyectos…</p>;
  }

  if (isAiCourse(progress.activeCourseId)) {
    const doneIds = new Set(progress.aiProjectsCompleted ?? []);
    return (
      <div className={pageWrap}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">Retos IA</h1>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              Crea tus propios prompts, agentes y flujos o audita casos reales — sin escribir código. Todo se guarda en tu portafolio.
            </p>
          </div>
          <span className="rounded-full border bg-card px-3 py-1.5 text-xs font-bold text-muted-foreground tabular-nums">
            {doneIds.size}/{AI_PROJECTS.length} listos
          </span>
        </div>

        <ul className="mt-6 space-y-4">
          {AI_PROJECTS.map((project) =>
            project.kind === "builder" ? (
              <AiBuilderCard
                key={project.id}
                project={project}
                completed={doneIds.has(project.id)}
                onSave={(artifact) => progress.completeAiProject(project.id, project.title, project.summary, artifact)}
              />
            ) : (
              <AiAuditCard
                key={project.id}
                project={project}
                completed={doneIds.has(project.id)}
                onSave={(artifact) => progress.completeAiProject(project.id, project.title, project.summary, artifact)}
              />
            )
          )}
        </ul>
      </div>
    );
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
