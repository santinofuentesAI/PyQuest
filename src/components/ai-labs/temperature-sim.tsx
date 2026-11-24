"use client";

import { useState } from "react";
import { Flame } from "lucide-react";

const BASE_LOGITS = [
  { word: "azul", logit: 2.5 },
  { word: "despejado", logit: 1.9 },
  { word: "eléctrico", logit: 1.1 },
  { word: "mandarina", logit: 0.6 },
];

function softmaxWithTemperature(temp: number) {
  if (temp <= 0.05) {
    return BASE_LOGITS.map((item, i) => ({ word: item.word, pct: i === 0 ? 98 : i === 1 ? 2 : 0 }));
  }
  const scaled = BASE_LOGITS.map((item) => Math.exp(item.logit / temp));
  const sum = scaled.reduce((a, b) => a + b, 0);
  return BASE_LOGITS.map((item, i) => ({
    word: item.word,
    pct: Math.round((scaled[i] / sum) * 100),
  }));
}

export function TemperatureSim() {
  const [temp, setTemp] = useState(0.2);
  const bars = softmaxWithTemperature(temp);

  const mood =
    temp <= 0.3
      ? {
          tag: "Precisa y repetible",
          sample: "El cielo hoy está azul.",
          hint: "Ideal para resúmenes, extraer datos o responder preguntas exactas.",
        }
      : temp <= 0.9
        ? {
            tag: "Equilibrada y creativa",
            sample: "El cielo hoy está despejado y luminoso.",
            hint: "Buen balance para redactar ideas, correos o lluvia de nombres.",
          }
        : {
            tag: "Muy arriesgada",
            sample: "El cielo hoy está mandarina con ecos de piano.",
            hint: "Las palabras improbables suben mucho: divertido para ficción, peligroso para hechos.",
        };

  return (
    <div className="space-y-4 rounded-2xl border bg-muted/25 p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-bold text-primary">
          <Flame className="size-3.5" />
          Simulador · Temperatura
        </p>
        <span className="rounded-full bg-card px-2.5 py-0.5 font-mono text-xs font-extrabold tabular-nums">
          {temp.toFixed(1)} · {mood.tag}
        </span>
      </div>

      <div>
        <div className="mb-2 flex gap-1.5">
          {[
            { label: "0.0 Exacta", value: 0.0 },
            { label: "0.7 Creativa", value: 0.7 },
            { label: "1.4 Caótica", value: 1.4 },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setTemp(preset.value)}
              className="rounded-full border bg-card px-2.5 py-1 text-xs font-semibold text-muted-foreground transition hover:border-primary/50 hover:text-foreground"
            >
              {preset.label}
            </button>
          ))}
        </div>
        <label className="block">
          <span className="sr-only">Ajustar temperatura de la IA</span>
          <input
            type="range"
            min={0}
            max={1.5}
            step={0.1}
            value={temp}
            onChange={(e) => setTemp(Number(e.target.value))}
            aria-label="Temperatura"
            className="h-2 w-full cursor-pointer accent-primary"
          />
        </label>
        <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
          <span>0.0 Segura</span>
          <span>0.7 Equilibrada</span>
          <span>1.5 Muy libre</span>
        </div>
      </div>

      <div className="space-y-2 rounded-xl border bg-card p-3">
        <p className="text-xs font-semibold text-muted-foreground">«El cielo hoy está ___»</p>
        {bars.map((bar, index) => (
          <div key={bar.word} className="flex items-center gap-3">
            <span className="w-20 shrink-0 font-mono text-xs font-bold">{bar.word}</span>
            <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
              <span
                className={`block h-full rounded-full transition-[width] duration-200 ${index === 0 ? "bg-primary" : "bg-amber-500/75"}`}
                style={{ width: `${bar.pct}%` }}
              />
            </span>
            <span className="w-9 shrink-0 text-right font-mono text-xs font-bold tabular-nums text-muted-foreground">
              {bar.pct}%
            </span>
          </div>
        ))}
      </div>

      <div className="rounded-xl border bg-card px-3 py-2.5 text-xs">
        <p className="font-semibold text-foreground">Ejemplo generado: «{mood.sample}»</p>
        <p className="mt-1 text-muted-foreground">{mood.hint}</p>
      </div>
    </div>
  );
}
