"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { AlertCircle, Braces, CheckCircle2, Sparkles } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

type Sample = {
  id: string;
  label: string;
  raw: string;
  freeText: string;
  fields: Record<string, string>;
};

const SAMPLES: Sample[] = [
  {
    id: "pedido",
    label: "Correo de pedido",
    raw: "Hola, soy Laura Méndez. Necesito 4 licencias para el 15 de mayo por un total de $120. Es bastante urgente porque arrancamos el lunes.",
    freeText:
      "¡Claro! Laura Méndez está interesada en adquirir cuatro licencias posiblemente para mediados de mayo y mencionó que le urge un poco por un lanzamiento cercano. El costo aproximado parece rondar ciento veinte dólares.",
    fields: {
      cliente: "Laura Méndez",
      fecha: "15 de mayo",
      total: "$120",
      urgencia: "Alta",
    },
  },
  {
    id: "ticket",
    label: "Reporte de soporte",
    raw: "Buenas, habla Carlos Ruiz. Mi cuenta no deja exportar el resumen del mes desde hoy 3 de junio. Pago $0 porque es plan gratis. Prioridad media.",
    freeText:
      "Carlos Ruiz reporta un problema con la exportación de un archivo a principios de junio. Parece que no tiene cobro asociado y pide ayuda cuando sea posible.",
    fields: {
      cliente: "Carlos Ruiz",
      fecha: "3 de junio",
      total: "$0",
      urgencia: "Media",
    },
  },
  {
    id: "incompleto",
    label: "Mensaje sin total",
    raw: "Soy Ana Torres, queremos agendar la entrega para el 22 de agosto. Luego les confirmo el monto. Urgencia baja.",
    freeText:
      "Ana Torres desea coordinar una entrega para el 22 de agosto con un presupuesto estimado que podría ser de $250 según pedidos similares.",
    fields: {
      cliente: "Ana Torres",
      fecha: "22 de agosto",
      total: "null (falta en la fuente)",
      urgencia: "Baja",
    },
  },
];

const ALL_KEYS = [
  { id: "cliente", label: "Cliente" },
  { id: "fecha", label: "Fecha" },
  { id: "total", label: "Total" },
  { id: "urgencia", label: "Urgencia" },
] as const;

export function StructuredOutputSim() {
  const reduceMotion = useReducedMotion();
  const [sampleId, setSampleId] = useState(SAMPLES[0].id);
  const [enforceSchema, setEnforceSchema] = useState(false);
  const [selectedKeys, setSelectedKeys] = useState<string[]>(["cliente", "fecha", "total", "urgencia"]);

  const sample = SAMPLES.find((s) => s.id === sampleId) ?? SAMPLES[0];
  const hasMissing = sample.id === "incompleto" && selectedKeys.includes("total");

  function toggleKey(id: string) {
    setSelectedKeys((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((k) => k !== id) : prev) : [...prev, id]
    );
  }

  const jsonObject = Object.fromEntries(
    selectedKeys.map((k) => [k, sample.fields[k] === "null (falta en la fuente)" ? null : sample.fields[k]])
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-primary">
          <Braces className="size-4" />
          Salidas estructuradas (texto libre vs ficha exacta)
        </p>
        <div className="flex flex-wrap gap-1.5">
          {SAMPLES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSampleId(s.id)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-xs font-bold transition",
                sampleId === s.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-background text-muted-foreground hover:border-primary/40"
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border bg-muted/35 p-3.5 text-xs leading-relaxed">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">Mensaje recibido</p>
        <p className="mt-1 text-foreground">«{sample.raw}»</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-3.5">
        <div>
          <p className="text-xs font-extrabold">Forzar esquema (Salida estructurada)</p>
          <p className="text-[11px] text-muted-foreground">
            Obliga a la IA a responder solo con campos exactos y marcar <code>null</code> si falta un dato.
          </p>
        </div>
        <Switch
          checked={enforceSchema}
          onCheckedChange={setEnforceSchema}
          aria-label="Forzar esquema estructurado"
        />
      </div>

      {enforceSchema && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-bold text-muted-foreground">Campos obligatorios:</span>
          {ALL_KEYS.map((k) => {
            const on = selectedKeys.includes(k.id);
            return (
              <button
                key={k.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggleKey(k.id)}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[11px] font-bold transition",
                  on ? "border-primary bg-primary/12 text-primary" : "bg-background text-muted-foreground"
                )}
              >
                {on ? "✓ " : ""}{k.label}
              </button>
            );
          })}
        </div>
      )}

      <motion.div
        key={`${sample.id}-${enforceSchema}-${selectedKeys.join(",")}`}
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className={cn(
          "rounded-2xl border p-4",
          enforceSchema
            ? "border-emerald-500/35 bg-[#121224] text-slate-100"
            : "border-amber-500/35 bg-amber-500/8 text-foreground"
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-extrabold uppercase tracking-wider">
          <span className={enforceSchema ? "text-emerald-300" : "text-amber-700 dark:text-amber-300"}>
            {enforceSchema ? "Salida validada (JSON listo para tu sistema)" : "Salida libre (difícil de automatizar)"}
          </span>
          {enforceSchema ? (
            <span className="inline-flex items-center gap-1 text-emerald-300">
              <CheckCircle2 className="size-3.5" />
              Formato garantizado
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
              <AlertCircle className="size-3.5" />
              Sin estructura fija
            </span>
          )}
        </div>

        {enforceSchema ? (
          <pre className="mt-2.5 overflow-x-auto font-mono text-xs leading-relaxed text-[#c7fff0]">
            {JSON.stringify(jsonObject, null, 2)}
          </pre>
        ) : (
          <p className="mt-2 text-xs leading-relaxed">{sample.freeText}</p>
        )}
      </motion.div>

      <p className="flex items-start gap-2 rounded-xl border bg-muted/35 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
        <Sparkles className="mt-0.5 size-3.5 shrink-0 text-primary" />
        <span>
          {enforceSchema
            ? hasMissing
              ? "Al exigir esquema, la IA devolvió null en vez de inventar $250. Tu equipo sabe al instante qué dato falta."
              : "Ahora una hoja de cálculo, CRM o flujo automático puede leer cada dato sin errores ni suposiciones."
            : "En texto libre, si falta el monto la IA puede suponer uno (como $250) y ningún sistema automático puede leerlo de forma segura."}
        </span>
      </p>
    </div>
  );
}
