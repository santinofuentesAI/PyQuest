"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2, Eraser, Play, RotateCcw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const GRID = 14;

// Normalized 14x14 prototype strokes for digits 0-9 so drawing genuinely scores high on matching shapes.
const DIGIT_PROTOS: number[][] = (() => {
  const drawSegments = (segs: [number, number, number, number][]): number[] => {
    const out = new Array<number>(GRID * GRID).fill(0);
    for (let y = 0; y < GRID; y++) {
      for (let x = 0; x < GRID; x++) {
        let best = 999;
        for (const [x1, y1, x2, y2] of segs) {
          const dx = x2 - x1;
          const dy = y2 - y1;
          const len2 = dx * dx + dy * dy || 1;
          const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / len2));
          const px = x1 + t * dx;
          const py = y1 + t * dy;
          const d = Math.hypot(x - px, y - py);
          if (d < best) best = d;
        }
        out[y * GRID + x] = Math.max(0, 1 - best / 2.2);
      }
    }
    return out;
  };
  return [
    drawSegments([[4, 2, 9, 2], [9, 2, 10, 11], [10, 11, 4, 11], [4, 11, 4, 2]]), // 0
    drawSegments([[5, 3, 7, 2], [7, 2, 7, 11], [5, 11, 9, 11]]), // 1
    drawSegments([[4, 3, 9, 2], [9, 2, 9, 6], [9, 6, 4, 11], [4, 11, 10, 11]]), // 2
    drawSegments([[4, 2, 9, 2], [9, 2, 9, 6], [5, 6, 9, 6], [9, 6, 9, 11], [9, 11, 4, 11]]), // 3
    drawSegments([[4, 2, 4, 7], [4, 7, 10, 7], [9, 2, 9, 11]]), // 4
    drawSegments([[10, 2, 4, 2], [4, 2, 4, 6], [4, 6, 9, 6], [9, 6, 9, 11], [9, 11, 4, 11]]), // 5
    drawSegments([[9, 2, 4, 2], [4, 2, 4, 11], [4, 11, 9, 11], [9, 11, 9, 7], [9, 7, 4, 7]]), // 6
    drawSegments([[4, 2, 10, 2], [10, 2, 6, 11]]), // 7
    drawSegments([[4, 2, 9, 2], [4, 2, 4, 11], [9, 2, 9, 11], [4, 6, 9, 6], [4, 11, 9, 11]]), // 8
    drawSegments([[4, 2, 9, 2], [4, 2, 4, 6], [4, 6, 9, 6], [9, 2, 9, 11], [4, 11, 9, 11]]), // 9
  ];
})();

function normalizeToGrid(raw: number[]): number[] {
  let minX = GRID, maxX = -1, minY = GRID, maxY = -1;
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      if (raw[y * GRID + x] > 0.1) {
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
    }
  }
  if (maxX < minX) return raw;
  const w = Math.max(1, maxX - minX + 1);
  const h = Math.max(1, maxY - minY + 1);
  const scale = Math.max(w, h) / 9.5;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const out = new Array<number>(GRID * GRID).fill(0);
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const sx = Math.round(cx + (x - 6.5) * scale);
      const sy = Math.round(cy + (y - 6.5) * scale);
      if (sx >= 0 && sx < GRID && sy >= 0 && sy < GRID) {
        out[y * GRID + x] = raw[sy * GRID + sx];
      }
    }
  }
  return out;
}

function scoreDrawing(raw: number[], trained: boolean): number[] {
  const sum = raw.reduce((a, b) => a + b, 0);
  if (sum < 0.5) return new Array(10).fill(0);
  if (!trained) {
    // Untrained model outputs near-uniform random-looking guesses.
    return [12, 9, 9, 12, 10, 7, 11, 13, 8, 9];
  }
  const grid = normalizeToGrid(raw);
  const sims = DIGIT_PROTOS.map((proto) => {
    let dot = 0, a2 = 0, b2 = 0;
    for (let i = 0; i < grid.length; i++) {
      dot += grid[i] * proto[i];
      a2 += grid[i] * grid[i];
      b2 += proto[i] * proto[i];
    }
    return dot / (Math.sqrt(a2 * b2) || 1);
  });
  const maxS = Math.max(...sims);
  const exps = sims.map((s) => Math.exp((s - maxS) * 14));
  const total = exps.reduce((a, b) => a + b, 0) || 1;
  return exps.map((e) => Math.round((e / total) * 100));
}

const SWIPE_CARDS = [
  { id: "c1", text: "Desbloquear tu teléfono con tu cara", answer: "ml" as const, why: "Cada rostro, ángulo y luz es distinto: hace falta IA/ML." },
  { id: "c2", text: "Sumar el total de una factura", answer: "rules" as const, why: "La suma es exacta siempre: basta una regla simple." },
  { id: "c3", text: "Detectar correos de spam disfrazados", answer: "ml" as const, why: "El spam cambia de palabras cada día; ML aprende patrones." },
  { id: "c4", text: "Verificar si una contraseña tiene 8 letras", answer: "rules" as const, why: "Contar caracteres es una regla exacta sin dudas." },
  { id: "c5", text: "Reconocer tu voz aunque haya ruido", answer: "ml" as const, why: "Las ondas de voz nunca son idénticas." },
  { id: "c6", text: "Calcular 13 % de impuesto sobre $100", answer: "rules" as const, why: "Una fórmula fija acierta el 100 % de las veces." },
];

type Mode = "draw" | "train" | "swipe";

export function MlInteractiveLab() {
  const reduce = useReducedMotion();
  const [mode, setMode] = useState<Mode>("draw");
  const [trained, setTrained] = useState(true);
  const [cells, setCells] = useState<number[]>(() => new Array(GRID * GRID).fill(0));
  const drawingRef = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Training animation state
  const [training, setTraining] = useState(false);
  const [examples, setExamples] = useState(0);
  const [accuracy, setAccuracy] = useState(11);
  const [curve, setCurve] = useState<{ x: number; y: number }[]>([{ x: 0, y: 11 }]);

  // Swipe classifier state
  const [cardIdx, setCardIdx] = useState(0);
  const [swipeScore, setSwipeScore] = useState(0);
  const [lastFeedback, setLastFeedback] = useState<{ ok: boolean; why: string } | null>(null);

  const scores = scoreDrawing(cells, trained);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const size = canvas.width;
    const cellPx = size / GRID;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);

    // Subtle grid lines
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellPx, 0);
      ctx.lineTo(i * cellPx, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cellPx);
      ctx.lineTo(size, i * cellPx);
      ctx.stroke();
    }

    for (let y = 0; y < GRID; y++) {
      for (let x = 0; x < GRID; x++) {
        const v = cells[y * GRID + x];
        if (v > 0) {
          ctx.fillStyle = `rgba(30, 41, 59, ${Math.min(1, v)})`;
          ctx.fillRect(x * cellPx + 0.5, y * cellPx + 0.5, cellPx - 1, cellPx - 1);
        }
      }
    }
  }, [cells]);

  function paintAt(clientX: number, clientY: number) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const fx = ((clientX - rect.left) / rect.width) * GRID;
    const fy = ((clientY - rect.top) / rect.height) * GRID;
    setCells((prev) => {
      const next = prev.slice();
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const x = Math.floor(fx) + dx;
          const y = Math.floor(fy) + dy;
          if (x >= 0 && x < GRID && y >= 0 && y < GRID) {
            const add = dx === 0 && dy === 0 ? 0.95 : 0.38;
            next[y * GRID + x] = Math.min(1, next[y * GRID + x] + add);
          }
        }
      }
      return next;
    });
  }

  useEffect(() => {
    if (!training) return;
    const timer = window.setInterval(() => {
      setExamples((prev) => {
        const next = Math.min(1600, prev + 80);
        const progress = next / 1600;
        const acc = Math.round(11 + 81 * (1 - Math.exp(-3.2 * progress)));
        setAccuracy(acc);
        setCurve((c) => [...c, { x: next, y: acc }]);
        if (next >= 1600) {
          setTraining(false);
          setTrained(true);
        }
        return next;
      });
    }, reduce ? 10 : 75);
    return () => window.clearInterval(timer);
  }, [training, reduce]);

  function startTraining() {
    setExamples(0);
    setAccuracy(11);
    setCurve([{ x: 0, y: 11 }]);
    setTraining(true);
  }

  function answerSwipe(choice: "ml" | "rules") {
    const card = SWIPE_CARDS[cardIdx];
    if (!card) return;
    const ok = choice === card.answer;
    if (ok) setSwipeScore((s) => s + 1);
    setLastFeedback({ ok, why: card.why });
    setCardIdx((i) => i + 1);
  }

  const card = SWIPE_CARDS[cardIdx];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Experimentos de Machine Learning">
        {[
          { id: "draw" as const, label: "1. Dibuja y prueba" },
          { id: "train" as const, label: "2. Entrenar en vivo" },
          { id: "swipe" as const, label: "3. ¿IA o reglas?" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={mode === tab.id}
            onClick={() => setMode(tab.id)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-extrabold transition",
              mode === tab.id
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-background text-muted-foreground hover:border-primary/40"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {mode === "draw" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs leading-relaxed text-muted-foreground">
              {trained
                ? "Dibuja un número del 0 al 9 y mira cómo cambian sus barras en tiempo real."
                : "Antes de ver ejemplos, la IA no sabe nada: mira sus puntajes casi aleatorios."}
            </p>
            <div className="inline-flex rounded-full border bg-muted/60 p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setTrained(false)}
                className={cn("rounded-full px-2.5 py-1 transition", !trained ? "bg-primary text-primary-foreground" : "text-muted-foreground")}
              >
                Sin entrenar
              </button>
              <button
                type="button"
                onClick={() => setTrained(true)}
                className={cn("rounded-full px-2.5 py-1 transition", trained ? "bg-primary text-primary-foreground" : "text-muted-foreground")}
              >
                Entrenado
              </button>
            </div>
          </div>

          {/* 10 live probability bars 0..9 */}
          <div className="grid grid-cols-10 gap-1.5">
            {scores.map((pct, digit) => {
              const best = pct > 0 && pct === Math.max(...scores);
              return (
                <div key={digit} className="flex flex-col items-center gap-1">
                  <span className={cn("text-[10px] font-extrabold tabular-nums", best ? "text-primary" : "text-muted-foreground")}>
                    {pct}%
                  </span>
                  <div className="flex h-16 w-full items-end overflow-hidden rounded-lg bg-muted p-0.5">
                    <motion.div
                      className={cn("w-full rounded-md", best ? "bg-primary" : "bg-primary/35")}
                      animate={{ height: `${Math.max(pct > 0 ? 8 : 0, pct)}%` }}
                      transition={reduce ? { duration: 0 } : { duration: 0.16 }}
                    />
                  </div>
                  <span className="text-xs font-extrabold">{digit}</span>
                </div>
              );
            })}
          </div>

          <div className="relative mx-auto w-full max-w-[18rem]">
            <canvas
              ref={canvasRef}
              width={280}
              height={280}
              className="aspect-square w-full touch-none rounded-2xl border-2 border-border bg-white shadow-inner cursor-crosshair"
              onPointerDown={(e) => {
                drawingRef.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
                paintAt(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (drawingRef.current) paintAt(e.clientX, e.clientY);
              }}
              onPointerUp={() => { drawingRef.current = false; }}
              onPointerLeave={() => { drawingRef.current = false; }}
            />
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => setCells(new Array(GRID * GRID).fill(0))}
              className="absolute bottom-3 right-3 h-8 rounded-xl px-3 text-xs font-bold shadow-sm"
            >
              <Eraser className="size-3.5" />
              Limpiar
            </Button>
          </div>
        </div>
      )}

      {mode === "train" && (
        <div className="space-y-4">
          <p className="text-xs leading-relaxed text-muted-foreground">
            Entrenar repite un ciclo: la IA adivina un ejemplo, revisa la respuesta real y se ajusta un poquito.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border bg-muted/35 p-3.5">
              <p className="text-[11px] font-bold uppercase text-muted-foreground">Ejemplos vistos</p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums">{examples.toLocaleString("es-ES")}</p>
            </div>
            <div className="rounded-2xl border bg-muted/35 p-3.5">
              <p className="text-[11px] font-bold uppercase text-muted-foreground">Precisión en nuevos</p>
              <p className="mt-1 text-2xl font-extrabold text-primary tabular-nums">{accuracy}%</p>
            </div>
          </div>

          <div className="rounded-2xl border bg-[#121224] p-4">
            <svg viewBox="0 0 320 110" className="h-auto w-full" role="img" aria-label="Curva de aprendizaje en vivo">
              <line x1="28" y1="15" x2="310" y2="15" stroke="rgba(255,255,255,0.12)" strokeDasharray="3 3" />
              <line x1="28" y1="55" x2="310" y2="55" stroke="rgba(255,255,255,0.12)" strokeDasharray="3 3" />
              <line x1="28" y1="95" x2="310" y2="95" stroke="rgba(255,255,255,0.22)" />
              <text x="4" y="19" fill="#94a3b8" fontSize="8">100%</text>
              <text x="8" y="59" fill="#94a3b8" fontSize="8">50%</text>
              <text x="12" y="98" fill="#94a3b8" fontSize="8">0%</text>
              <polyline
                fill="none"
                stroke="#8b5cf6"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={curve
                  .map((pt) => {
                    const px = 28 + (pt.x / 1600) * 282;
                    const py = 95 - (pt.y / 100) * 80;
                    return `${px},${py}`;
                  })
                  .join(" ")}
              />
              {curve.length > 0 && (() => {
                const last = curve[curve.length - 1];
                const px = 28 + (last.x / 1600) * 282;
                const py = 95 - (last.y / 100) * 80;
                return <circle cx={px} cy={py} r="5" fill="#c4b5fd" />;
              })()}
            </svg>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={startTraining} disabled={training} className="quest-button h-11 rounded-xl px-5 text-xs font-extrabold">
              <Play className="size-3.5 fill-current" />
              {training ? "Entrenando…" : examples >= 1600 ? "Volver a entrenar" : "Iniciar entrenamiento"}
            </Button>
            {examples >= 1600 && (
              <Button type="button" variant="outline" className="h-11 rounded-xl px-4 text-xs font-bold" onClick={() => setMode("draw")}>
                <Sparkles className="size-3.5" />
                Probar dibujando →
              </Button>
            )}
          </div>
        </div>
      )}

      {mode === "swipe" && (
        <div className="space-y-4">
          <p className="text-xs leading-relaxed text-muted-foreground">
            La IA / ML sirve para cosas variables (caras, voz, spam). Las reglas exactas sirven para cuentas fijas. Clasifica las 6 tarjetas:
          </p>

          <AnimatePresence mode="wait">
            {card ? (
              <motion.div
                key={card.id}
                initial={reduce ? false : { opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0, y: -12, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="rounded-3xl border-2 border-primary/25 bg-card p-6 text-center shadow-sm"
              >
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-primary">
                  Tarjeta {cardIdx + 1} de {SWIPE_CARDS.length}
                </p>
                <p className="font-heading mt-3 text-xl font-extrabold">{card.text}</p>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <Button type="button" variant="outline" className="h-12 rounded-2xl text-xs font-extrabold" onClick={() => answerSwipe("ml")}>
                    <ArrowLeft className="size-4 text-primary" />
                    IA / ML
                  </Button>
                  <Button type="button" variant="outline" className="h-12 rounded-2xl text-xs font-extrabold" onClick={() => answerSwipe("rules")}>
                    Reglas exactas
                    <ArrowRight className="size-4 text-emerald-600" />
                  </Button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="done"
                initial={reduce ? false : { opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-3xl border border-emerald-500/35 bg-emerald-500/10 p-6 text-center"
              >
                <CheckCircle2 className="mx-auto size-8 text-emerald-600" />
                <p className="font-heading mt-2 text-xl font-extrabold">
                  {swipeScore}/{SWIPE_CARDS.length} aciertos
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Ya distingues cuándo usar IA / Machine Learning y cuándo basta una regla fija.
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="mt-4 h-9 rounded-xl text-xs font-bold"
                  onClick={() => { setCardIdx(0); setSwipeScore(0); setLastFeedback(null); }}
                >
                  <RotateCcw className="size-3.5" />
                  Jugar de nuevo
                </Button>
              </motion.div>
            )}
          </AnimatePresence>

          {lastFeedback && (
            <p className={cn(
              "rounded-xl border px-3 py-2 text-xs leading-relaxed",
              lastFeedback.ok
                ? "border-emerald-500/30 bg-emerald-500/8 text-emerald-900 dark:text-emerald-100"
                : "border-amber-500/30 bg-amber-500/8 text-amber-900 dark:text-amber-100"
            )}>
              <strong>{lastFeedback.ok ? "¡Exacto! " : "Casi: "}</strong>
              {lastFeedback.why}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
