"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, FileSearch, Scissors, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const QUESTIONS = [
  {
    id: "devolucion",
    label: "¿Cuántos días tengo para devolver un pedido?",
    keyword: "14 días",
    needed: "14 días naturales desde la entrega",
  },
  {
    id: "horario",
    label: "¿Cuál es el horario de soporte?",
    keyword: "8:00 a 18:00",
    needed: "lunes a viernes de 8:00 a 18:00",
  },
  {
    id: "envio",
    label: "¿Cuándo es gratis el envío?",
    keyword: "$50",
    needed: "pedidos mayores a $50",
  },
];

const CHUNKS_BY_SIZE: Record<"tiny" | "balanced" | "huge", string[]> = {
  tiny: [
    "Política de Tienda Sol. Todos los clientes pueden",
    "devolver un producto sin uso en un plazo de",
    "14 días naturales desde la entrega presentando recibo.",
    "El envío estándar cuesta $5 o es gratis en",
    "pedidos mayores a $50 dentro del país.",
    "Soporte atiende de lunes a viernes de",
    "8:00 a 18:00 por correo y chat oficial.",
  ],
  balanced: [
    "Política de devoluciones: Puedes devolver un producto sin uso dentro de los 14 días naturales desde la entrega presentando tu recibo.",
    "Envíos: El envío estándar cuesta $5 y es totalmente gratis en pedidos mayores a $50 dentro del país.",
    "Soporte al cliente: Nuestro equipo atiende de lunes a viernes de 8:00 a 18:00 por correo y chat oficial.",
  ],
  huge: [
    "Política de devoluciones: Puedes devolver un producto sin uso dentro de los 14 días naturales desde la entrega presentando tu recibo. Envíos: El envío estándar cuesta $5 y es totalmente gratis en pedidos mayores a $50 dentro del país. Soporte al cliente: Nuestro equipo atiende de lunes a viernes de 8:00 a 18:00 por correo y chat oficial.",
  ],
};

export function RagChunkingSim() {
  const reduceMotion = useReducedMotion();
  const [size, setSize] = useState<"tiny" | "balanced" | "huge">("tiny");
  const [questionId, setQuestionId] = useState(QUESTIONS[0].id);

  const q = QUESTIONS.find((item) => item.id === questionId) ?? QUESTIONS[0];
  const chunks = CHUNKS_BY_SIZE[size];
  const foundIdx = chunks.findIndex((c) => c.toLowerCase().includes(q.keyword.toLowerCase()));
  const foundChunk = foundIdx >= 0 ? chunks[foundIdx] : "";
  const brokenContext = size === "tiny";
  const bloatedContext = size === "huge";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-primary">
          <FileSearch className="size-4" />
          RAG y recorte de documentos (Context Engineering)
        </p>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-bold">1. Elige la pregunta del usuario:</p>
        <div className="flex flex-wrap gap-1.5">
          {QUESTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setQuestionId(item.id)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                questionId === item.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-background text-muted-foreground hover:border-primary/40"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <p className="flex items-center gap-1.5 text-xs font-bold">
          <Scissors className="size-3.5 text-primary" />
          2. Ajusta el tamaño de cada recorte (chunk):
        </p>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: "tiny" as const, label: "Muy corto", hint: "Corta frases a la mitad" },
            { id: "balanced" as const, label: "Ideal (por idea)", hint: "1 tema por recorte" },
            { id: "huge" as const, label: "Todo junto", hint: "Gasta más tokens" },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSize(opt.id)}
              className={cn(
                "rounded-2xl border p-2.5 text-left transition",
                size === opt.id
                  ? "border-primary bg-primary/10 shadow-xs"
                  : "bg-background hover:border-primary/40"
              )}
            >
              <p className="text-xs font-extrabold">{opt.label}</p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">{opt.hint}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
          Documento partido en {chunks.length} recorte{chunks.length === 1 ? "" : "s"}
        </p>
        <div className="space-y-2">
          {chunks.map((chunk, idx) => {
            const hit = idx === foundIdx;
            return (
              <motion.div
                key={`${size}-${idx}`}
                initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16, delay: idx * 0.03 }}
                className={cn(
                  "rounded-2xl border p-3 text-xs leading-relaxed transition",
                  hit
                    ? brokenContext
                      ? "border-amber-500/50 bg-amber-500/12"
                      : bloatedContext
                        ? "border-amber-500/40 bg-amber-500/8"
                        : "border-emerald-500/50 bg-emerald-500/10"
                    : "bg-muted/25 text-muted-foreground"
                )}
              >
                <div className="mb-1 flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider">
                  <span>Recorte #{idx + 1}</span>
                  {hit ? (
                    <span className={brokenContext || bloatedContext ? "text-amber-700 dark:text-amber-300" : "text-emerald-700 dark:text-emerald-300"}>
                      Seleccionado por el buscador
                    </span>
                  ) : null}
                </div>
                <p className={hit ? "font-semibold text-foreground" : ""}>{chunk}</p>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div
        className={cn(
          "flex items-start gap-2.5 rounded-2xl border p-3.5 text-xs leading-relaxed",
          brokenContext || bloatedContext
            ? "border-amber-500/35 bg-amber-500/8 text-amber-950 dark:text-amber-100"
            : "border-emerald-500/35 bg-emerald-500/8 text-emerald-950 dark:text-emerald-100"
        )}
      >
        {brokenContext || bloatedContext ? (
          <XCircle className="mt-0.5 size-4 shrink-0 text-amber-600" />
        ) : (
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
        )}
        <div>
          <p className="font-extrabold">
            {brokenContext
              ? "Recorte demasiado corto: idea cortada a la mitad"
              : bloatedContext
                ? "Todo junto: acierta, pero desperdicia tokens y ruido"
                : "RAG óptimo: encuentra la idea completa y ahorra tokens"}
          </p>
          <p className="mt-0.5 opacity-90">
            {brokenContext
              ? `El buscador trajo solo «${foundChunk}» y perdió la mitad de la condición (${q.needed}).`
              : bloatedContext
                ? "Al enviar el documento entero, la IA lee texto que no necesita y paga más por cada consulta."
                : `Entrega la evidencia exacta («${q.needed}») sin relleno ni cortes raros.`}
          </p>
        </div>
      </div>
    </div>
  );
}
