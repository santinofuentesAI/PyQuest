"use client";

import { useState } from "react";
import { Brain, Plus, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

const STREAM = [
  { id: 1, who: "Regla inicial", text: "Responde siempre en máximo 1 frase corta." },
  { id: 2, who: "Tú", text: "Explícame qué es un satélite." },
  { id: 3, who: "Tú", text: "Ahora dame 5 datos sobre Marte." },
  { id: 4, who: "Tú", text: "Compara Júpiter y Saturno en detalle." },
  { id: 5, who: "Tú", text: "¿Cuántas lunas tiene Neptuno?" },
  { id: 6, who: "Tú", text: "Resume lo anterior (¿recuerdas mi regla inicial?)." },
];

const WINDOW_SIZE = 4;

export function ContextWindowSim() {
  const [count, setCount] = useState(2);
  const shown = STREAM.slice(0, count);
  const forgotten = shown.length > WINDOW_SIZE ? shown.slice(0, shown.length - WINDOW_SIZE) : [];
  const active = shown.slice(-WINDOW_SIZE);
  const ruleLost = forgotten.some((m) => m.id === 1);

  return (
    <div className="space-y-3.5 rounded-2xl border bg-muted/25 p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-bold text-primary">
          <Brain className="size-3.5" />
          Simulador · Ventana de contexto ({Math.min(count, WINDOW_SIZE)}/{WINDOW_SIZE})
        </p>
        <button
          type="button"
          onClick={() => setCount(2)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
        >
          <RotateCcw className="size-3" />
          Reiniciar
        </button>
      </div>

      {forgotten.length > 0 && (
        <div className="space-y-1.5 rounded-xl border border-dashed border-rose-400/50 bg-rose-500/8 p-3">
          <p className="text-[11px] font-bold text-rose-700 dark:text-rose-300">
            Fuera de la ventana (la IA ya no lo ve)
          </p>
          {forgotten.map((msg) => (
            <p key={msg.id} className="text-xs line-through opacity-65">
              <strong>{msg.who}:</strong> {msg.text}
            </p>
          ))}
        </div>
      )}

      <div className="space-y-1.5 rounded-xl border bg-card p-3">
        <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
          Visible ahora en la memoria activa
        </p>
        {active.map((msg) => (
          <div key={msg.id} className="rounded-lg bg-muted/50 px-2.5 py-1.5 text-xs">
            <span className="font-bold text-foreground">{msg.who}: </span>
            <span className="text-muted-foreground">{msg.text}</span>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          size="sm"
          className="h-9 flex-1 rounded-xl text-xs font-bold"
          disabled={count >= STREAM.length}
          onClick={() => setCount((c) => Math.min(STREAM.length, c + 1))}
        >
          <Plus className="size-3.5" />
          {count >= STREAM.length ? "Ventana saturada" : "Añadir mensaje al chat"}
        </Button>
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">
        {ruleLost
          ? "La regla inicial salió de la ventana: ahora la IA responderá largo y puede inventar detalles que ya no ve."
          : "Añade mensajes hasta llenar los 4 espacios para ver qué ocurre con tu regla inicial."}
      </p>
    </div>
  );
}
