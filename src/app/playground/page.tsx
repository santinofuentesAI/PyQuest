"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Code2, FileCode2, FolderOpen } from "lucide-react";
import { Pybot } from "@/components/pybot";
import { AiPlayground } from "@/components/ai-labs";
import { buttonVariants } from "@/components/ui/button";
import { useProgress } from "@/lib/progress-store";
import { isAiCourse } from "@/lib/courses";
import { LAB_BUILDS } from "@/lib/lab-builds";
import { cn } from "@/lib/utils";

export default function PlaygroundPage() {
  const router = useRouter();
  const progress = useProgress();
  const draft = progress.labDraft;
  const hydrated = progress.hydrated;

  if (hydrated && isAiCourse(progress.activeCourseId)) {
    return <AiPlayground />;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 pt-6 pb-28 sm:px-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">Laboratorio</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Tu editor libre de Python en el navegador. Sin vidas ni límites.
          </p>
        </div>
        <Pybot size="xs" mood="wave" />
      </div>

      <section className="quest-card mt-5 overflow-hidden rounded-3xl p-5 sm:p-6" aria-labelledby="build-heading">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Code2 className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="build-heading" className="text-lg font-extrabold sm:text-xl">
              Escribe y ejecuta Python al instante
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Incluye NumPy, Pandas y Matplotlib. Tu código se guarda automáticamente en este dispositivo.
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-3 rounded-2xl border bg-muted/30 p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-sm font-bold">
              <FileCode2 className="size-4 text-primary" />
              script.py
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {hydrated && draft?.trim() ? "Tienes un borrador guardado listo para continuar." : "Abre el editor con un ejemplo listo para modificar."}
            </p>
          </div>
          <Link href="/playground/editor" className={cn(buttonVariants(), "quest-button h-11 shrink-0 rounded-xl px-6 font-bold")}>
            Construir
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <section className="mt-6" aria-labelledby="builds-heading">
        <h2 id="builds-heading" className="text-base font-extrabold">
          Plantillas rápidas para empezar
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Elige una idea y se abrirá lista para ejecutar en el editor.
        </p>
        <ul className="mt-3 grid gap-2.5 sm:grid-cols-3">
          {LAB_BUILDS.map((build) => (
            <li key={build.id}>
              <button
                type="button"
                className="quest-card h-full w-full rounded-2xl p-4 text-left"
                onClick={() => {
                  progress.saveLabDraft(build.code);
                  router.push("/playground/editor");
                }}
              >
                <p className="text-sm font-extrabold">{build.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{build.line}</p>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <Link href="/profile#portfolio" className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-primary">
        <FolderOpen className="size-4" />
        Ver mi portafolio
        <ArrowRight className="size-4" />
      </Link>
    </div>
  );
}
