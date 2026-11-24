"use client";

import { useState } from "react";
import { Bot, Check, ShieldAlert, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    id: "think",
    label: "1. Pensar",
    detail: "El agente lee tu pedido: «Revisa mis tareas de hoy y dime cuál es urgente».",
  },
  {
    id: "tool",
    label: "2. Herramienta",
    detail: "Llama a leer_tareas(fecha='hoy'). Esta herramienta es solo de lectura: segura en automático.",
  },
  {
    id: "observe",
    label: "3. Observar",
    detail: "Recibe 2 tareas reales: «Entregar informe (17:00)» y «Comprar cuaderno».",
  },
  {
    id: "reply",
    label: "4. Responder",
    detail: "Te responde con datos reales: «Tu prioridad es Entregar informe antes de las 17:00».",
  },
];

export function AgentLoopSim() {
  const [activeStep, setActiveStep] = useState(0);
  const [riskMode, setRiskMode] = useState(false);
  const [decision, setDecision] = useState<"pending" | "approved" | "blocked">("pending");

  return (
    <div className="space-y-3.5 rounded-2xl border bg-muted/25 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-bold text-primary">
          <Bot className="size-3.5" />
          Simulador · Bucle de un agente
        </p>
        <button
          type="button"
          onClick={() => {
            setRiskMode((v) => !v);
            setDecision("pending");
          }}
          className="rounded-full border bg-card px-2.5 py-1 text-[11px] font-bold text-muted-foreground transition hover:border-primary/50 hover:text-foreground"
        >
          {riskMode ? "Volver al flujo normal" : "Probar acción sensible"}
        </button>
      </div>

      {!riskMode ? (
        <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="tablist" aria-label="Pasos del agente">
            {STEPS.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={activeStep === idx}
                onClick={() => setActiveStep(idx)}
                className={cn(
                  "rounded-xl border px-2.5 py-2 text-left text-xs font-bold transition",
                  activeStep === idx
                    ? "border-primary bg-primary text-primary-foreground"
                    : idx < activeStep
                      ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : "bg-card text-muted-foreground hover:border-primary/40"
                )}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="rounded-xl border bg-card p-3.5 text-sm leading-relaxed">
            <p className="flex items-center gap-1.5 text-xs font-bold text-primary">
              <Wrench className="size-3.5" />
              {STEPS[activeStep].label}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-foreground">{STEPS[activeStep].detail}</p>
          </div>

          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-9 w-full rounded-xl text-xs font-bold"
            onClick={() => setActiveStep((s) => (s + 1) % STEPS.length)}
          >
            {activeStep < STEPS.length - 1 ? "Siguiente paso del bucle →" : "Volver al paso 1"}
          </Button>
        </>
      ) : (
        <div className="space-y-3 rounded-xl border border-amber-500/40 bg-card p-3.5">
          <p className="flex items-center gap-1.5 text-xs font-extrabold text-amber-700 dark:text-amber-300">
            <ShieldAlert className="size-4" />
            Pausa de seguridad · Confirmación humana
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            El agente quiere ejecutar <code className="rounded bg-muted px-1 py-0.5 font-mono">borrar_tareas_antiguas()</code>. Como es irreversible, el sistema frena y te pregunta primero.
          </p>
          {decision === "pending" ? (
            <div className="flex gap-2">
              <Button type="button" size="sm" variant="outline" className="h-9 flex-1 rounded-xl text-xs font-bold" onClick={() => setDecision("blocked")}>
                Rechazar
              </Button>
              <Button type="button" size="sm" className="h-9 flex-1 rounded-xl text-xs font-bold" onClick={() => setDecision("approved")}>
                Confirmar
              </Button>
            </div>
          ) : (
            <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              <Check className="size-4" />
              {decision === "blocked"
                ? "Acción bloqueada. Ningún dato fue borrado sin tu permiso."
                : "Confirmado por ti: el agente ejecuta solo esa acción y registra el resultado."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
