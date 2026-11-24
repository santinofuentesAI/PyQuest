"use client";

import { useState } from "react";
import { AlertTriangle, Check, Play, Workflow } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function WorkflowSim() {
  const [useAiForFilter, setUseAiForFilter] = useState(false);
  const [humanReview, setHumanReview] = useState(true);
  const [simulateError, setSimulateError] = useState(false);
  const [ran, setRan] = useState(false);

  const nodes = [
    {
      title: "1. Disparador",
      desc: "Llega un formulario nuevo de contacto",
      ok: true,
    },
    {
      title: "2. Clasificar",
      desc: useAiForFilter
        ? "IA lee el mensaje y decide si es soporte o ventas"
        : "Regla simple: si trae «factura» va a Contabilidad",
      ok: !simulateError,
    },
    {
      title: "3. Borrador",
      desc: simulateError ? "Fallo temporal: se detiene y guarda en pendientes" : "Redacta respuesta sugerida con tu política",
      ok: !simulateError,
    },
    {
      title: "4. Salida",
      desc: humanReview ? "Espera tu clic antes de enviar correo" : "Envía correo automático sin revisión",
      ok: humanReview && !simulateError,
    },
  ];

  return (
    <div className="space-y-3.5 rounded-2xl border bg-muted/25 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-bold text-primary">
          <Workflow className="size-3.5" />
          Simulador · Flujo automatizado
        </p>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => {
              setUseAiForFilter((v) => !v);
              setRan(false);
            }}
            className="rounded-full border bg-card px-2.5 py-1 text-[11px] font-bold text-muted-foreground hover:border-primary/50"
          >
            {useAiForFilter ? "Usar regla fija" : "Usar IA al clasificar"}
          </button>
          <button
            type="button"
            onClick={() => {
              setHumanReview((v) => !v);
              setRan(false);
            }}
            className="rounded-full border bg-card px-2.5 py-1 text-[11px] font-bold text-muted-foreground hover:border-primary/50"
          >
            {humanReview ? "Con revisión" : "Sin revisión"}
          </button>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {nodes.map((node) => (
          <div
            key={node.title}
            className={cn(
              "rounded-xl border bg-card p-3 text-xs",
              ran && !node.ok && "border-amber-500/60 bg-amber-500/8"
            )}
          >
            <p className="font-extrabold">{node.title}</p>
            <p className="mt-0.5 text-muted-foreground">{node.desc}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" className="h-9 flex-1 rounded-xl text-xs font-bold" onClick={() => setRan(true)}>
          <Play className="size-3.5 fill-current" />
          Probar flujo
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-9 rounded-xl text-xs font-bold"
          onClick={() => {
            setSimulateError((v) => !v);
            setRan(true);
          }}
        >
          {simulateError ? "Quitar fallo" : "Simular fallo"}
        </Button>
      </div>

      {ran && (
        <div className="flex items-start gap-2 rounded-xl border bg-card p-3 text-xs leading-relaxed">
          {simulateError || !humanReview ? (
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
          ) : (
            <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />
          )}
          <p className="text-muted-foreground">
            {simulateError
              ? "El paso 2 falló y el flujo se detuvo limpio sin enviar nada roto: el manejo de errores salvó la entrega."
              : !humanReview
                ? "Cuidado: enviar automático sin revisión puede mandar un error directo a un cliente."
                : useAiForFilter
                  ? "Flujo equilibrado: IA para entender texto libre + pausa humana antes de enviar."
                  : "Flujo económico y predecible: regla fija para lo obvio + IA solo donde aporta."}
          </p>
        </div>
      )}
    </div>
  );
}
