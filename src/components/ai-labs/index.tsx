"use client";

import { useState } from "react";
import {
  Bot,
  Braces,
  Brain,
  ClipboardCheck,
  Compass,
  FileSearch,
  Flame,
  Image as ImageIcon,
  Layers,
  MessageSquare,
  PenTool,
  Plug,
  ScanSearch,
  Shield,
  Sparkles,
  Workflow,
} from "lucide-react";
import { MlInteractiveLab } from "./ml-interactive-lab";
import { PromptXRay } from "./prompt-xray";
import { StructuredOutputSim } from "./structured-output-sim";
import { RagChunkingSim } from "./rag-chunking-sim";
import { McpSim } from "./mcp-sim";
import { PromptInjectionSim } from "./prompt-injection-sim";
import { EvalsSim } from "./evals-sim";
import { ArchitectureSim } from "./architecture-sim";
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
  | "ml-live"
  | "prompt-xray"
  | "structured-output"
  | "rag-chunking"
  | "mcp"
  | "prompt-injection"
  | "evals"
  | "architecture"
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
    case "ml-live":
      return <MlInteractiveLab />;
    case "prompt-xray":
      return <PromptXRay />;
    case "structured-output":
      return <StructuredOutputSim />;
    case "rag-chunking":
      return <RagChunkingSim />;
    case "mcp":
      return <McpSim />;
    case "prompt-injection":
      return <PromptInjectionSim />;
    case "evals":
      return <EvalsSim />;
    case "architecture":
      return <ArchitectureSim />;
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
  { id: "ml-live", label: "ML en vivo", icon: PenTool, summary: "Dibuja números, entrena un modelo en vivo y clasifica tarjetas de IA vs reglas exactas." },
  { id: "prompt-xray", label: "Rayos X", icon: ScanSearch, summary: "Escribe cualquier prompt y analízalo en vivo con puntaje, privacidad y mejora en 1 clic." },
  { id: "structured-output", label: "JSON Limpio", icon: Braces, summary: "Compara texto libre vs salidas estructuradas listas para automatizaciones reales." },
  { id: "rag-chunking", label: "RAG y PDFs", icon: FileSearch, summary: "Corta un documento en fragmentos y mira cómo afecta lo que encuentra la IA." },
  { id: "mcp", label: "MCP", icon: Plug, summary: "Enchufa Tools, Resources y Prompts para entender el «USB-C de la IA»." },
  { id: "prompt-injection", label: "Inyección", icon: Shield, summary: "Defiende tu asistente de un correo trampa activando escudos reales." },
  { id: "evals", label: "Evals", icon: ClipboardCheck, summary: "Corre una batería de 5 casos reales (normal, vacío, trampa, privacidad, ambiguo)." },
  { id: "architecture", label: "¿Prompt o RAG?", icon: Compass, summary: "Decide en 15 segundos cuándo usar Prompt, RAG o Fine-Tuning." },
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
