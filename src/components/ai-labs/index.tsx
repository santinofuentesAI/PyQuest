"use client";

import { useState } from "react";
import { Bot, Brain, Flame, Image as ImageIcon, Layers, MessageSquare, ScanSearch, Sparkles, Workflow } from "lucide-react";
import { PromptXRay } from "./prompt-xray";
import { NextTokenSim } from "./next-token-sim";
import { TokenizerSim } from "./tokenizer-sim";
import { TemperatureSim } from "./temperature-sim";
import { ContextWindowSim } from "./context-window-sim";
import { AgentLoopSim } from "./agent-loop-sim";
import { MultimodalSim } from "./multimodal-sim";
import { WorkflowSim } from "./workflow-sim";
import { AgentTerminal } from "@/components/agent-terminal";
import { Pybot } from "@/components/pybot";
import { cn } from "@/lib/utils";

export type AiLabId =
  | "prompt-xray"
  | "next-token"
  | "tokenizer"
  | "temperature"
  | "context-window"
  | "prompt-builder"
  | "agent-loop"
  | "multimodal"
  | "workflow";

export function aiLabForLesson(lessonId: string): AiLabId | null {
  if (lessonId === "ag1-llm") return "next-token";
  if (lessonId === "ag1-tokens") return "tokenizer";
  if (lessonId === "ag1-temperatura") return "temperature";
  if (lessonId === "ag1-contexto" || lessonId === "ag1-criterio") return "context-window";
  if (lessonId.startsWith("ag2-")) return "prompt-builder";
  if (lessonId.startsWith("ag3-")) return "agent-loop";
  if (lessonId.startsWith("ag4-")) return "multimodal";
  if (lessonId.startsWith("ag5-")) return "workflow";
  if (lessonId.startsWith("ag6-")) return "context-window";
  return null;
}

export function AiLabScene({ id }: { id: AiLabId }) {
  switch (id) {
    case "prompt-xray":
      return <PromptXRay />;
    case "next-token":
      return <NextTokenSim />;
    case "tokenizer":
      return <TokenizerSim />;
    case "temperature":
      return <TemperatureSim />;
    case "context-window":
      return <ContextWindowSim />;
    case "prompt-builder":
      return <AgentTerminal lessonId="ag1-engineering" />;
    case "agent-loop":
      return <AgentLoopSim />;
    case "multimodal":
      return <MultimodalSim />;
    case "workflow":
      return <WorkflowSim />;
  }
}

const LAB_TABS: { id: AiLabId; label: string; icon: typeof Sparkles; summary: string }[] = [
  { id: "prompt-xray", label: "Rayos X", icon: ScanSearch, summary: "Escribe cualquier prompt y analízalo en vivo con puntaje, privacidad y mejora en 1 clic." },
  { id: "next-token", label: "Probabilidad", icon: Sparkles, summary: "Mira cómo un LLM predice la siguiente palabra paso a paso." },
  { id: "tokenizer", label: "Tokens", icon: Layers, summary: "Escribe una frase y ve cómo se parte en piezas." },
  { id: "temperature", label: "Temperatura", icon: Flame, summary: "Mueve el control para pasar de respuestas exactas a creativas." },
  { id: "context-window", label: "Memoria", icon: Brain, summary: "Llena la ventana de contexto para ver por qué una IA olvida reglas." },
  { id: "prompt-builder", label: "Prompts", icon: MessageSquare, summary: "Activa piezas (rol, tarea, evidencia, formato) y compara la respuesta." },
  { id: "agent-loop", label: "Agente", icon: Bot, summary: "Recorre el ciclo Pensar → Herramienta → Resultado → Permiso humano." },
  { id: "multimodal", label: "Visión y PDF", icon: ImageIcon, summary: "Compara qué ve bien una IA en fotos, PDFs y audio, y dónde suele fallar." },
  { id: "workflow", label: "Flujos", icon: Workflow, summary: "Combina reglas simples, IA, errores y revisión humana en un flujo." },
];

export function AiPlayground() {
  const [active, setActive] = useState<AiLabId>("prompt-xray");
  const tab = LAB_TABS.find((t) => t.id === active) ?? LAB_TABS[0];

  return (
    <div className="mx-auto max-w-3xl px-4 pt-6 pb-28 sm:px-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">Taller IA</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Experimenta visualmente cómo funciona una IA, sin escribir código.
          </p>
        </div>
        <Pybot size="xs" mood="wave" />
      </div>

      <div className="mt-5 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Simuladores de IA">
        {LAB_TABS.map((item) => {
          const Icon = item.icon;
          const on = item.id === active;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setActive(item.id)}
              className={cn(
                "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition",
                on ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
              )}
            >
              <Icon className="size-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 rounded-3xl border bg-card p-4 sm:p-5" role="tabpanel">
        <p className="mb-3 text-sm text-muted-foreground">{tab.summary}</p>
        <AiLabScene id={active} />
      </div>
    </div>
  );
}
