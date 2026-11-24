"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, CheckCircle2, ScanSearch, ShieldAlert, Sparkles, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Preset = { label: string; text: string };

const PRESETS: Preset[] = [
  {
    label: "Pedido vago",
    text: "Háblame de energía solar",
  },
  {
    label: "Prompt nivel Pro",
    text: "Actúa como profesor paciente. Explica cómo funciona un panel solar para alguien que empieza desde cero en 3 viñetas con un ejemplo real. Si falta un dato, dilo sin inventar.",
  },
  {
    label: "Trampa de privacidad",
    text: "Resume el correo de mi cliente ana.perez@correo.com con contraseña temporal Sol2026 y tarjeta 4532-8810.",
  },
];

function analyzePrompt(raw: string) {
  const text = raw.trim();
  const lower = text.toLowerCase();

  const hasRole = /\b(actúa como|eres|como profesor|como tutor|como editor|como diseñador|como experto|rol:)\b/.test(lower);
  const hasTask = /\b(explica|resume|compara|lista|crea|diseña|clasifica|corrige|ordena|extrae|traduce|redacta)\b/.test(lower);
  const hasAudience = /\b(para alguien|para estudiantes|para niños|para un equipo|para clientes|principiante|desde cero|años)\b/.test(lower);
  const hasFormat = /\b(viñetas|tabla|pasos|líneas|palabras|lista|formato|ejemplo|guía|resumen corto)\b/.test(lower);
  const hasGuard = /\b(sin inventar|no inventes|si falta|solo con|fuente|verific|ilegible|dudoso)\b/.test(lower);
  const hasPrivacyLeak =
    /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(text) ||
    /\b(contraseña|clave|password|tarjeta|dni|cuenta bancaria|\d{4}[-\s]?\d{4})\b/i.test(text);

  const tokens = text ? Math.max(1, Math.round(text.split(/\s+/).length * 1.35)) : 0;

  let score = 15;
  if (hasRole) score += 20;
  if (hasTask) score += 20;
  if (hasAudience) score += 15;
  if (hasFormat) score += 15;
  if (hasGuard) score += 15;
  if (text.length < 12) score = Math.min(score, 20);
  if (hasPrivacyLeak) score = Math.max(10, score - 45);
  score = Math.min(100, Math.max(0, score));

  const signals = [
    { id: "rol", label: "Rol", ok: hasRole, tip: "Define quién responde (ej. «Actúa como tutor»)" },
    { id: "tarea", label: "Tarea", ok: hasTask, tip: "Usa un verbo claro (explica, resume, compara)" },
    { id: "audiencia", label: "Audiencia", ok: hasAudience, tip: "Indica para quién es (ej. «desde cero»)" },
    { id: "formato", label: "Formato", ok: hasFormat, tip: "Pide viñetas, tabla o largo máximo" },
    { id: "escudo", label: "Anti-alucinación", ok: hasGuard, tip: "Añade «si falta un dato, dilo sin inventar»" },
  ];

  let preview = "";
  if (!text) {
    preview = "Escribe un prompt arriba para ver en tiempo real cómo lo interpreta una IA.";
  } else if (hasPrivacyLeak) {
    preview =
      "⚠ ALERTA DE PRIVACIDAD: Detectamos correo, contraseña o número sensible en tu mensaje. Anonimiza los datos (ej. «Cliente A») antes de enviarlos a una IA.";
  } else if (score >= 80) {
    preview =
      "✓ Respuesta enfocada y útil:\n• Se adapta al tono y público que pediste.\n• Entrega el formato exacto sin texto de relleno.\n• Respeta tu regla de no inventar datos faltantes.";
  } else if (score >= 50) {
    preview =
      "◐ Respuesta aceptable pero mejorable:\nLa IA entiende el tema, pero tendrá que adivinar el nivel de detalle o el formato de salida.";
  } else {
    preview =
      "⚠ Respuesta genérica (efecto enciclopedia):\nAl ser un pedido muy abierto, la IA escribirá 4 párrafos largos y vagos que probablemente tendrás que pedir de nuevo.";
  }

  return { score, tokens, signals, hasPrivacyLeak, preview };
}

export function PromptXRay() {
  const reduceMotion = useReducedMotion();
  const [prompt, setPrompt] = useState(PRESETS[0].text);
  const analysis = analyzePrompt(prompt);

  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference * (1 - analysis.score / 100);

  function upgradePrompt() {
    const cleanTopic = prompt.trim().replace(/^háblame de\s+/i, "").replace(/\.$/, "") || "cómo funciona una IA";
    setPrompt(
      `Actúa como tutor paciente. Explica «${cleanTopic}» para alguien que empieza desde cero en 3 viñetas con un ejemplo real. Si falta un dato, dilo sin inventar.`
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-primary">
          <ScanSearch className="size-4" />
          Rayos X de tu Prompt (en tiempo real)
        </p>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setPrompt(p.text)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-[11px] font-bold transition",
                prompt === p.text
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-background text-muted-foreground hover:border-primary/40"
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-start">
        <div className="space-y-2">
          <label htmlFor="prompt-xray-input" className="sr-only">
            Escribe tu prompt para analizarlo con Rayos X
          </label>
          <textarea
            id="prompt-xray-input"
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Escribe aquí cualquier pedido para una IA y mira el análisis al instante…"
            className="w-full resize-none rounded-2xl border bg-background p-3.5 text-sm leading-relaxed outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-muted-foreground tabular-nums">
              ~{analysis.tokens} tokens estimados
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={upgradePrompt}
              className="h-8 rounded-xl border-primary/35 px-3 text-xs font-bold text-primary hover:bg-primary/10"
            >
              <Wand2 className="size-3.5" />
              Transformar a Prompt Pro
            </Button>
          </div>
        </div>

        {/* Animated circular quality ring */}
        <div className="flex items-center justify-center gap-4 rounded-2xl border bg-muted/35 px-4 py-3 sm:flex-col sm:gap-1.5">
          <div className="relative flex size-20 items-center justify-center">
            <svg className="-rotate-90 size-20" viewBox="0 0 80 80" aria-hidden>
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="7"
                className="text-muted"
              />
              <motion.circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                animate={{ strokeDashoffset: strokeOffset }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.35, ease: "easeOut" }}
                className={cn(
                  analysis.hasPrivacyLeak
                    ? "stroke-rose-500"
                    : analysis.score >= 80
                      ? "stroke-emerald-500"
                      : analysis.score >= 50
                        ? "stroke-amber-500"
                        : "stroke-primary"
                )}
              />
            </svg>
            <span className="absolute text-lg font-extrabold tabular-nums">{analysis.score}</span>
          </div>
          <div className="text-left sm:text-center">
            <p className="text-xs font-extrabold">Calidad</p>
            <p className="text-[11px] text-muted-foreground">
              {analysis.hasPrivacyLeak
                ? "Riesgo privado"
                : analysis.score >= 80
                  ? "Nivel Pro"
                  : analysis.score >= 50
                    ? "Buen inicio"
                    : "Muy abierto"}
            </p>
          </div>
        </div>
      </div>

      {/* Live signal chips */}
      <div className="flex flex-wrap gap-2">
        {analysis.signals.map((sig) => (
          <span
            key={sig.id}
            title={sig.tip}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition",
              sig.ok
                ? "border-emerald-500/35 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200"
                : "border-border bg-muted/40 text-muted-foreground"
            )}
          >
            {sig.ok ? <CheckCircle2 className="size-3.5 text-emerald-600" /> : <Sparkles className="size-3 opacity-50" />}
            {sig.label}
          </span>
        ))}
        {analysis.hasPrivacyLeak ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-rose-500/15 px-3 py-1 text-xs font-extrabold text-rose-700 dark:text-rose-200">
            <ShieldAlert className="size-3.5" />
            Dato privado detectado
          </span>
        ) : null}
      </div>

      {/* Simulated AI behavior preview */}
      <div
        className={cn(
          "rounded-2xl border p-3.5 text-xs leading-relaxed",
          analysis.hasPrivacyLeak
            ? "border-rose-500/35 bg-rose-500/8 text-rose-900 dark:text-rose-100"
            : analysis.score >= 80
              ? "border-emerald-500/35 bg-emerald-500/8 text-emerald-950 dark:text-emerald-100"
              : "bg-muted/40 text-foreground"
        )}
      >
        <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider opacity-80">
          {analysis.hasPrivacyLeak ? <AlertTriangle className="size-3.5" /> : <Sparkles className="size-3.5 text-primary" />}
          Cómo respondería una IA a este prompt
        </p>
        <p className="mt-1.5 whitespace-pre-line">{analysis.preview}</p>
      </div>
    </div>
  );
}
