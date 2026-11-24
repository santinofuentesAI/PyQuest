"use client";

import { useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Candidate = { word: string; pct: number };

const STAGES: { prefix: string; candidates: Candidate[]; note: string }[] = [
  {
    prefix: "El cielo es de color",
    candidates: [
      { word: "azul", pct: 78 },
      { word: "gris", pct: 14 },
      { word: "naranja", pct: 5 },
      { word: "verde", pct: 3 },
    ],
    note: "La IA no mira por la ventana: calcula qué palabra apareció más veces después de esa frase.",
  },
  {
    prefix: "y las nubes parecen",
    candidates: [
      { word: "algodón", pct: 64 },
      { word: "tormenta", pct: 21 },
      { word: "montañas", pct: 11 },
      { word: "zapatos", pct: 4 },
    ],
    note: "Cada palabra que se añade cambia por completo las probabilidades de la siguiente.",
  },
  {
    prefix: "mientras sale el",
    candidates: [
      { word: "sol.", pct: 83 },
      { word: "viento.", pct: 10 },
      { word: "arcoíris.", pct: 5 },
      { word: "autobús.", pct: 2 },
    ],
    note: "Así construye párrafos enteros: una pieza probable tras otra a gran velocidad.",
  },
];

export function NextTokenSim() {
  const [step, setStep] = useState(0);
  const [chosen, setChosen] = useState<string[]>([]);

  const done = step >= STAGES.length;
  const current = STAGES[Math.min(step, STAGES.length - 1)];

  const sentenceParts: string[] = [];
  for (let i = 0; i <= Math.min(step, STAGES.length - 1); i++) {
    sentenceParts.push(STAGES[i].prefix);
    if (chosen[i]) sentenceParts.push(chosen[i]);
  }
  const sentence = sentenceParts.join(" ");

  function pick(word: string) {
    if (done) return;
    setChosen((prev) => [...prev, word]);
    setStep((s) => s + 1);
  }

  function reset() {
    setStep(0);
    setChosen([]);
  }

  return (
    <div className="space-y-4 rounded-2xl border bg-muted/25 p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-bold text-primary">
          <Sparkles className="size-3.5" />
          Simulador · Predicción de palabra
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
        >
          <RotateCcw className="size-3" />
          Reiniciar
        </button>
      </div>

      <div className="rounded-xl border bg-card p-3.5 text-sm leading-relaxed font-medium">
        <span>{sentence}</span>
        {!done && (
          <span className="ml-1.5 inline-block rounded-md border border-dashed border-primary/50 bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">
            ___
          </span>
        )}
      </div>

      {!done ? (
        <div className="space-y-2" role="group" aria-label="Palabras candidatas">
          <p className="text-xs font-semibold text-muted-foreground">
            Toca una candidata para ver cómo continúa la frase:
          </p>
          {current.candidates.map((cand, index) => (
            <button
              key={cand.word}
              type="button"
              onClick={() => pick(cand.word)}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl border bg-card px-3 py-2 text-left transition hover:border-primary/60",
                index === 0 && "border-primary/40"
              )}
            >
              <span className="w-20 shrink-0 font-mono text-xs font-bold">{cand.word}</span>
              <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                <span
                  className={cn(
                    "block h-full rounded-full transition-[width] duration-300",
                    index === 0 ? "bg-primary" : "bg-muted-foreground/45"
                  )}
                  style={{ width: `${cand.pct}%` }}
                />
              </span>
              <span className="w-10 shrink-0 text-right font-mono text-xs font-bold tabular-nums text-muted-foreground">
                {cand.pct}%
              </span>
            </button>
          ))}
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="mt-1 h-9 w-full rounded-xl text-xs font-bold"
            onClick={() => pick(current.candidates[0].word)}
          >
            Elegir la más probable ({current.candidates[0].word})
          </Button>
        </div>
      ) : (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs leading-relaxed">
          <p className="font-bold text-emerald-700 dark:text-emerald-300">¡Frase completada pieza por pieza!</p>
          <p className="mt-1 text-muted-foreground">
            Observa que nunca hubo una base de respuestas fijas: solo probabilidades encadenadas.
          </p>
        </div>
      )}

      <p className="text-xs leading-relaxed text-muted-foreground">{current.note}</p>
    </div>
  );
}
