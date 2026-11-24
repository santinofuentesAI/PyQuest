"use client";

import { useState } from "react";
import { Layers } from "lucide-react";

const PRESETS = [
  { label: "Frase corta", text: "El sol sale hoy." },
  { label: "Palabras largas", text: "La inteligencia artificial predice probabilidades." },
  { label: "Prompt real", text: "Resume esta nota en 2 viñetas claras." },
];

const CHIP_STYLES = [
  "bg-violet-500/14 text-violet-800 border-violet-500/30 dark:text-violet-200",
  "bg-emerald-500/14 text-emerald-800 border-emerald-500/30 dark:text-emerald-200",
  "bg-sky-500/14 text-sky-800 border-sky-500/30 dark:text-sky-200",
  "bg-amber-500/14 text-amber-800 border-amber-500/30 dark:text-amber-200",
];

/** Pedagogical subword splitter that mirrors how BPE splits long words into pieces. */
function splitIntoTokens(raw: string): string[] {
  const tokens: string[] = [];
  const parts = raw.trim().match(/[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+|\d+|[^\sA-Za-zÁÉÍÓÚáéíóúÑñÜü\d]/g) ?? [];
  for (const part of parts) {
    if (part.length <= 6 || /^\d+$/.test(part)) {
      tokens.push(part);
    } else if (part.length <= 10) {
      const cut = Math.ceil(part.length * 0.55);
      tokens.push(part.slice(0, cut), part.slice(cut));
    } else {
      const c1 = Math.ceil(part.length / 3);
      const c2 = Math.ceil((part.length * 2) / 3);
      tokens.push(part.slice(0, c1), part.slice(c1, c2), part.slice(c2));
    }
  }
  return tokens;
}

export function TokenizerSim() {
  const [text, setText] = useState(PRESETS[1].text);
  const tokens = splitIntoTokens(text);
  const budget = 16;
  const pct = Math.min(100, Math.round((tokens.length / budget) * 100));

  return (
    <div className="space-y-3.5 rounded-2xl border bg-muted/25 p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-bold text-primary">
          <Layers className="size-3.5" />
          Simulador · Tokenizador en vivo
        </p>
        <span className="rounded-full bg-card px-2.5 py-0.5 font-mono text-xs font-bold tabular-nums">
          {tokens.length} {tokens.length === 1 ? "token" : "tokens"}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => setText(preset.text)}
            className="rounded-full border bg-card px-2.5 py-1 text-xs font-semibold text-muted-foreground transition hover:border-primary/50 hover:text-foreground"
          >
            {preset.label}
          </button>
        ))}
      </div>

      <label className="block">
        <span className="sr-only">Texto para dividir en tokens</span>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={120}
          placeholder="Escribe una frase para ver sus tokens…"
          className="h-11 w-full rounded-xl border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>

      <div className="flex min-h-12 flex-wrap gap-1.5 rounded-xl border bg-card p-3" aria-label="Piezas de tokens">
        {tokens.length === 0 ? (
          <span className="text-xs text-muted-foreground">Escribe algo arriba para ver cómo se parte.</span>
        ) : (
          tokens.map((tok, i) => (
            <span
              key={`${tok}-${i}`}
              className={`rounded-lg border px-2 py-1 font-mono text-xs font-bold ${CHIP_STYLES[i % CHIP_STYLES.length]}`}
            >
              {tok}
            </span>
          ))
        )}
      </div>

      <div>
        <div className="mb-1 flex justify-between text-[11px] font-semibold text-muted-foreground">
          <span>Presupuesto de ejemplo</span>
          <span className="tabular-nums">
            {tokens.length}/{budget} tokens
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <div
            className={`h-full rounded-full transition-[width] duration-200 ${tokens.length > budget ? "bg-rose-500" : "bg-primary"}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">
        Palabras cortas suelen ser 1 token; palabras largas como <strong>probabilidades</strong> se parten en varias piezas.
      </p>
    </div>
  );
}
