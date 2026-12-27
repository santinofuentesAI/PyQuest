"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Compass, Sparkles } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export function ArchitectureSim() {
  const reduceMotion = useReducedMotion();
  const [freshData, setFreshData] = useState(false);
  const [customStyle, setCustomStyle] = useState(false);
  const [highVolume, setHighVolume] = useState(false);

  const rec = freshData
    ? {
        id: "rag",
        title: "RAG (búsqueda en tus documentos)",
        badge: "Datos actualizados",
        cost: "Medio",
        speed: "Rápido",
        why: "Como tu información cambia seguido (precios, políticas, PDFs), no conviene reentrenar un modelo: mejor buscar el fragmento exacto en tus documentos y pasarlo al prompt.",
      }
    : customStyle && highVolume
      ? {
          id: "finetune",
          title: "Fine-Tuning (ajuste fino)",
          badge: "Estilo + gran volumen",
          cost: "Alto inicial",
          speed: "Muy rápido en uso",
          why: "Cuando ya tienes miles de ejemplos propios y necesitas un estilo o formato ultra específico a gran escala, ajustar un modelo pequeño reduce costo por consulta.",
        }
      : {
          id: "prompt",
          title: "Buen Prompt + ejemplos (Few-Shot)",
          badge: "La opción más inteligente para empezar",
          cost: "Muy bajo",
          speed: "Inmediato",
          why: "El 80 % de los problemas se resuelven con un prompt claro, 2–3 ejemplos reales y un formato definido — sin construir infraestructura extra.",
        };

  return (
    <div className="space-y-4">
      <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-primary">
        <Compass className="size-4" />
        ¿Prompt, RAG o Fine-Tuning? Decídelo en 15 segundos
      </p>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-3 rounded-2xl border bg-card p-3.5">
          <div>
            <p className="text-xs font-extrabold">¿Tus datos cambian cada semana (precios, PDFs, políticas)?</p>
            <p className="text-[11px] text-muted-foreground">La IA necesita consultar tu información al día sin inventar.</p>
          </div>
          <Switch checked={freshData} onCheckedChange={setFreshData} aria-label="Datos que cambian seguido" />
        </div>

        <div className="flex items-center justify-between gap-3 rounded-2xl border bg-card p-3.5">
          <div>
            <p className="text-xs font-extrabold">¿Necesitas un estilo/tono muy específico de tu marca?</p>
            <p className="text-[11px] text-muted-foreground">No basta con reglas simples; tienes cientos de ejemplos propios.</p>
          </div>
          <Switch checked={customStyle} onCheckedChange={setCustomStyle} aria-label="Estilo muy específico" />
        </div>

        <div className="flex items-center justify-between gap-3 rounded-2xl border bg-card p-3.5">
          <div>
            <p className="text-xs font-extrabold">¿Vas a procesar decenas de miles de consultas al mes?</p>
            <p className="text-[11px] text-muted-foreground">Donde justifica invertir en entrenar un modelo más pequeño.</p>
          </div>
          <Switch checked={highVolume} onCheckedChange={setHighVolume} aria-label="Alto volumen de consultas" />
        </div>
      </div>

      <motion.div
        key={rec.id}
        initial={reduceMotion ? false : { opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="rounded-3xl border-2 border-primary/35 bg-primary/6 p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-[11px] font-extrabold text-primary-foreground">
            <Sparkles className="size-3.5" />
            Recomendación
          </span>
          <span className="rounded-full bg-background px-2.5 py-1 text-[11px] font-bold text-muted-foreground">
            {rec.badge}
          </span>
        </div>

        <h3 className="font-heading mt-3 text-xl font-extrabold">{rec.title}</h3>
        <p className="mt-1.5 text-xs leading-relaxed text-foreground/90 sm:text-sm">{rec.why}</p>

        <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
          <div className={cn("rounded-xl border bg-background p-2.5")}>
            <p className="text-[10px] font-bold uppercase text-muted-foreground">Costo</p>
            <p className="mt-0.5 font-extrabold">{rec.cost}</p>
          </div>
          <div className={cn("rounded-xl border bg-background p-2.5")}>
            <p className="text-[10px] font-bold uppercase text-muted-foreground">Implementación</p>
            <p className="mt-0.5 font-extrabold">{rec.speed}</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
