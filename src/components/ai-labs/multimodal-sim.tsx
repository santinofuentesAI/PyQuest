"use client";

import { useState } from "react";
import { FileText, Image as ImageIcon, Mic, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

type Mode = "image" | "pdf" | "audio";

const MODES: Record<
  Mode,
  {
    label: string;
    icon: typeof ImageIcon;
    inputTitle: string;
    inputDetail: string;
    strengths: string[];
    pitfalls: string[];
    tip: string;
  }
> = {
  image: {
    label: "Foto / Captura",
    icon: ImageIcon,
    inputTitle: "Ticket o foto de pizarra",
    inputDetail: "Foto tomada con el teléfono: letras grandes arriba, total borroso en la esquina.",
    strengths: [
      "Detecta objetos principales, colores y texto grande con alta precisión.",
      "Resume gráficas simples o capturas de pantalla si son nítidas.",
    ],
    pitfalls: [
      "Puede leer mal un número borroso (ej. confundir 38 con 88).",
      "Si falta contexto, suele adivinar el precio o la fecha faltante.",
    ],
    tip: "Pide que transcriba primero y marque con [ilegible] lo que no se vea claro.",
  },
  pdf: {
    label: "PDF largo",
    icon: FileText,
    inputTitle: "Contrato de 24 páginas",
    inputDetail: "Documento con texto en dos columnas y una tabla pequeña al final.",
    strengths: [
      "Resume secciones largas y encuentra cláusulas concretas en segundos.",
      "Compara requisitos si le pides citar número de página o párrafo.",
    ],
    pitfalls: [
      "En tablas escaneadas o muy densas puede saltar filas o mezclar columnas.",
      "Si el PDF es muy largo, pierde detalles del medio si no acotas la página.",
    ],
    tip: "Exige siempre que cite la sección o página exacta de cada dato extraído.",
  },
  audio: {
    label: "Audio / Voz",
    icon: Mic,
    inputTitle: "Nota de voz de 4 minutos",
    inputDetail: "Grabación en cafetería con ruido de fondo y dos personas hablando a la vez.",
    strengths: [
      "Transcribe ideas habladas y extrae una lista limpia de acuerdos.",
      "Identifica el tema general incluso con pausas o muletillas.",
    ],
    pitfalls: [
      "Nombres propios, marcas o cifras dichas rápido pueden transcribirse mal.",
      "Con dos voces superpuestas, puede atribuir una frase a la persona equivocada.",
    ],
    tip: "Revisa nombres, fechas y montos en la transcripción antes de enviar la minuta.",
  },
};

export function MultimodalSim() {
  const [mode, setMode] = useState<Mode>("image");
  const [showPitfalls, setShowPitfalls] = useState(false);
  const current = MODES[mode];

  return (
    <div className="space-y-3.5 rounded-2xl border bg-muted/25 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold text-primary">Simulador · IA Multimodal</p>
        <button
          type="button"
          onClick={() => setShowPitfalls((v) => !v)}
          className="rounded-full border bg-card px-2.5 py-1 text-[11px] font-bold text-muted-foreground transition hover:border-primary/50 hover:text-foreground"
        >
          {showPitfalls ? "Ver lo que hace bien" : "Ver dónde suele fallar"}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2" role="tablist" aria-label="Tipo de entrada multimodal">
        {(Object.keys(MODES) as Mode[]).map((key) => {
          const item = MODES[key];
          const Icon = item.icon;
          const on = mode === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setMode(key)}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-xs font-bold transition",
                on ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:border-primary/40"
              )}
            >
              <Icon className="size-3.5 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border bg-card p-3.5">
        <p className="text-xs font-extrabold">{current.inputTitle}</p>
        <p className="mt-1 text-xs text-muted-foreground">{current.inputDetail}</p>
        <ul className="mt-3 space-y-1.5">
          {(showPitfalls ? current.pitfalls : current.strengths).map((line) => (
            <li
              key={line}
              className={cn(
                "flex items-start gap-2 rounded-lg px-2.5 py-2 text-xs leading-relaxed",
                showPitfalls
                  ? "bg-amber-500/10 text-amber-900 dark:text-amber-200"
                  : "bg-emerald-500/10 text-emerald-900 dark:text-emerald-200"
              )}
            >
              {showPitfalls ? <ShieldAlert className="mt-0.5 size-3.5 shrink-0" /> : null}
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">
        <strong>Regla práctica:</strong> {current.tip}
      </p>
    </div>
  );
}
