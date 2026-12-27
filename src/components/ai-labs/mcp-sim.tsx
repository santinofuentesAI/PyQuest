"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CheckCircle2, Database, FileText, Plug, Wrench, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type Primitive = "resources" | "tools" | "prompts";

const PRIMITIVES: { id: Primitive; label: string; desc: string; icon: typeof Database }[] = [
  { id: "resources", label: "Resources (Datos)", desc: "Leer archivos o políticas sin modificar nada", icon: Database },
  { id: "tools", label: "Tools (Acciones)", desc: "Crear ticket o ejecutar una acción real", icon: Wrench },
  { id: "prompts", label: "Prompts (Plantillas)", desc: "Guiar el tono y formato estándar del equipo", icon: FileText },
];

export function McpSim() {
  const reduceMotion = useReducedMotion();
  const [plugged, setPlugged] = useState<Primitive[]>(["prompts"]);

  const hasResources = plugged.includes("resources");
  const hasTools = plugged.includes("tools");
  const hasPrompts = plugged.includes("prompts");
  const allOn = hasResources && hasTools && hasPrompts;

  function toggle(id: Primitive) {
    setPlugged((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]));
  }

  return (
    <div className="space-y-4">
      <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-primary">
        <Plug className="size-4" />
        MCP visual: el «USB-C» que conecta una IA a tus herramientas
      </p>

      <div className="rounded-2xl border bg-muted/35 p-3.5 text-xs leading-relaxed">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
          Pedido real del usuario
        </p>
        <p className="mt-1 font-semibold text-foreground">
          «Revisa la política de devoluciones y crea el ticket de reembolso #408 con el formato del equipo.»
        </p>
      </div>

      {/* Live topology diagram */}
      <div className="grid grid-cols-3 items-center gap-2 rounded-2xl border bg-[#121224] p-4 text-center text-white">
        <div className="rounded-xl border border-white/15 bg-white/5 p-2.5">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-violet-300">Host</p>
          <p className="mt-0.5 text-xs font-bold">Tu app de IA</p>
        </div>
        <div className="flex flex-col items-center gap-1">
          <ArrowRight className={cn("size-5 transition", allOn ? "text-emerald-400" : "text-slate-400")} />
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-extrabold">
            {plugged.length}/3 enchufes
          </span>
        </div>
        <div className="rounded-xl border border-white/15 bg-white/5 p-2.5">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">Servidor MCP</p>
          <p className="mt-0.5 text-xs font-bold">Tienda Sol</p>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-bold">Enchufa o desenchufa las 3 piezas de MCP:</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {PRIMITIVES.map((item) => {
            const Icon = item.icon;
            const on = plugged.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(item.id)}
                className={cn(
                  "flex flex-col items-start rounded-2xl border-2 p-3 text-left transition active:scale-[0.98]",
                  on ? "border-primary bg-primary/8 shadow-xs" : "border-border bg-card hover:border-primary/40"
                )}
              >
                <div className="flex w-full items-center justify-between">
                  <span className={cn("flex size-8 items-center justify-center rounded-xl", on ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                    <Icon className="size-4" />
                  </span>
                  <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-extrabold", on ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-muted text-muted-foreground")}>
                    {on ? "Conectado" : "Off"}
                  </span>
                </div>
                <p className="mt-2.5 text-xs font-extrabold">{item.label}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">{item.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      <motion.div
        key={plugged.sort().join(",")}
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16 }}
        className={cn(
          "rounded-2xl border p-3.5 text-xs leading-relaxed",
          allOn
            ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-950 dark:text-emerald-100"
            : "border-amber-500/35 bg-amber-500/8 text-amber-950 dark:text-amber-100"
        )}
      >
        <p className="flex items-center gap-1.5 font-extrabold">
          {allOn ? <CheckCircle2 className="size-4 text-emerald-600" /> : <XCircle className="size-4 text-amber-600" />}
          {allOn ? "Flujo MCP completo (3/3 piezas activas)" : "Resultado incompleto — revisa qué enchufe falta"}
        </p>
        <ul className="mt-2 space-y-1">
          <li>{hasResources ? "✓ Leyó la política real desde Resources." : "✗ Sin Resources: no pudo leer la política y tuvo que adivinar."}</li>
          <li>{hasTools ? "✓ Creó el ticket #408 usando Tools." : "✗ Sin Tools: solo escribió texto, nunca creó el ticket real."}</li>
          <li>{hasPrompts ? "✓ Aplicó la plantilla oficial desde Prompts." : "✗ Sin Prompts: el formato del ticket salió improvisado."}</li>
        </ul>
      </motion.div>
    </div>
  );
}
