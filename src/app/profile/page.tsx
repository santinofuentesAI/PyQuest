"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Compass, RotateCcw, ShoppingBag, Trash2, Volume2 } from "lucide-react";
import { toast } from "sonner";
import { useProgress } from "@/lib/progress-store";
import { levelFromXp } from "@/lib/gamification";
import { BADGES, getUnit } from "@/lib/curriculum";
import { howToEarn } from "@/lib/badges";
import { UnitIcon } from "@/components/unit-icon";
import { PALETTES, DEFAULT_PALETTE } from "@/lib/palettes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { PortfolioSection } from "@/components/portfolio-section";
import { AiSettings } from "@/components/ai-settings";
import { spanishVoices, speakSpanish } from "@/lib/speech";
import { cn } from "@/lib/utils";

export default function ProfilePage() {
  const p = useProgress();
  const router = useRouter();
  const lvl = levelFromXp(p.xp);
  const [code, setCode] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const currentPalette = p.palette ?? DEFAULT_PALETTE;
  const activeCourseLabel =
    p.activeCourseId === "python-datos"
      ? "Análisis de datos"
      : p.activeCourseId === "agentes-ia"
        ? "IA desde 0"
        : p.activeCourseId === "universidad"
          ? `Modo Universidad · ${p.universityName || "Demo"} (${p.universityTrack === "ti" ? "TI" : "Programación"})`
          : "Python desde 0";

  useEffect(() => {
    const load = () => setVoices(spanishVoices());
    load();
    window.speechSynthesis?.addEventListener("voiceschanged", load);
    return () => window.speechSynthesis?.removeEventListener("voiceschanged", load);
  }, []);

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 pb-28 sm:px-6">
      <section className="rounded-3xl border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">{p.displayName}</h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Nivel {lvl.level} · {p.xp} XP · {activeCourseLabel}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" className="h-10 rounded-xl font-bold" render={<Link href="/courses" />}>
              <Compass className="size-4" />
              Cursos
            </Button>
            <Button size="sm" variant="outline" className="h-10 rounded-xl font-bold" render={<Link href="/shop" />}>
              <ShoppingBag className="size-4" />
              Tienda
            </Button>
          </div>
        </div>
        <dl className="mt-4 grid grid-cols-3 gap-2 border-t pt-4 text-center">
          <div className="rounded-xl bg-muted/40 p-2.5">
            <dt className="text-[11px] font-semibold text-muted-foreground">Gemas</dt>
            <dd className="mt-0.5 text-base font-extrabold tabular-nums">{p.gems}</dd>
          </div>
          <div className="rounded-xl bg-muted/40 p-2.5">
            <dt className="text-[11px] font-semibold text-muted-foreground">Oficina</dt>
            <dd className="mt-0.5 text-base font-extrabold tabular-nums">${p.jobUsd ?? 0}</dd>
          </div>
          <div className="rounded-xl bg-muted/40 p-2.5">
            <dt className="text-[11px] font-semibold text-muted-foreground">Insignias</dt>
            <dd className="mt-0.5 text-base font-extrabold tabular-nums">
              {p.badges.length}/{BADGES.length}
            </dd>
          </div>
        </dl>
      </section>

      <PortfolioSection />

      <section className="mt-6 rounded-2xl border bg-card p-4">
        <h2 className="font-bold">Tema y sonido</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">Elige el color de la app. Tu progreso vive en este dispositivo.</p>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {PALETTES.map((pal) => {
            const selected = currentPalette === pal.id;
            return (
              <button
                key={pal.id}
                type="button"
                onClick={() => p.setPalette(pal.id)}
                aria-pressed={selected}
                className={cn(
                  "rounded-2xl border-2 p-3 text-left transition",
                  selected ? "border-primary ring-2 ring-primary/20" : "border-border hover:border-primary/40"
                )}
              >
                <span className="flex gap-1" aria-hidden>
                  {pal.swatches.map((c) => (
                    <span
                      key={c}
                      className="size-4 rounded-full border border-black/10 dark:border-white/15"
                      style={{ background: c }}
                    />
                  ))}
                </span>
                <p className="mt-2 text-sm font-bold">{pal.name}</p>
                <p className="text-[11px] text-muted-foreground">{pal.hint}</p>
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex items-center justify-between border-t pt-3">
          <span className="text-sm font-medium">Sonidos de acierto</span>
          <Switch checked={p.soundEnabled !== false} onCheckedChange={(c) => p.setSound(c)} />
        </div>
      </section>

      <div className="mt-4 space-y-3">
        <details className="quest-disclosure">
          <summary>Insignias ({p.badges.length} de {BADGES.length})</summary>
          <ul className="grid grid-cols-2 gap-3 px-4 pb-4 sm:grid-cols-3">
            {BADGES.map((b) => {
              const earned = p.badges.includes(b.id);
              const how = howToEarn(b, typeof b.value === "string" ? getUnit(b.value)?.title : undefined);
              return (
                <li
                  key={b.id}
                  className={cn(
                    "flex flex-col rounded-2xl border p-3 text-sm",
                    earned ? "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40" : "bg-background"
                  )}
                >
                  <span
                    className={cn(
                      "mx-auto flex size-12 items-center justify-center rounded-full border-2",
                      earned
                        ? "border-amber-400 bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-200"
                        : "border-muted bg-muted text-muted-foreground"
                    )}
                  >
                    <UnitIcon name={b.icon} className="size-5" />
                  </span>
                  <p className="mt-2 text-center text-xs font-extrabold">{b.title}</p>
                  <p className="mt-1 flex-1 text-center text-[11px] leading-snug text-muted-foreground">{how}</p>
                </li>
              );
            })}
          </ul>
        </details>

        <details id="ia" className="quest-disclosure scroll-mt-20">
          <summary>Conectar una IA a Pybot (opcional)</summary>
          <div className="px-4 pb-4">
            <AiSettings />
          </div>
        </details>

        <details className="quest-disclosure">
          <summary>Voz de Pybot</summary>
          <div className="px-4 pb-4">
            <p className="text-xs leading-relaxed text-muted-foreground">
              Pybot puede leer pistas en español usando las voces instaladas en tu dispositivo.
            </p>
            {voices.length === 0 ? (
              <p className="mt-2 text-xs text-muted-foreground">Este navegador no mostró voces en español.</p>
            ) : null}
            <select
              className="mt-3 h-11 w-full rounded-xl border bg-background px-3 text-sm"
              value={p.voiceURI ?? ""}
              onChange={(e) => p.setVoice(e.target.value || null)}
              aria-label="Voz de Pybot"
            >
              <option value="">Primera voz en español disponible</option>
              {voices.map((voice) => (
                <option key={voice.voiceURI} value={voice.voiceURI}>
                  {voice.name} · {voice.lang}
                </option>
              ))}
            </select>
            <Button
              type="button"
              variant="outline"
              className="mt-3 h-10 w-full rounded-xl"
              onClick={() => speakSpanish("Hola. Soy Pybot y te acompaño en tus clases.", p.voiceURI)}
            >
              <Volume2 className="size-4" />
              Probar voz
            </Button>
          </div>
        </details>

        <details className="quest-disclosure">
          <summary>Canjear un código</summary>
          <div className="px-4 pb-4">
            <p className="text-xs text-muted-foreground">
              Si tienes un código de recompensa o de curso, escríbelo aquí.
            </p>
            <form
              className="mt-3 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const result = p.redeemCode(code);
                if (result.ok) {
                  toast.success(result.message);
                  setCode("");
                  if (result.openMap) router.push("/learn");
                } else {
                  toast.error(result.message);
                }
              }}
            >
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Escribe el código"
                className="h-11 rounded-xl font-mono uppercase"
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
              />
              <Button type="submit" className="h-11 shrink-0 rounded-xl font-bold">
                Canjear
              </Button>
            </form>
            {(p.redeemedCodes ?? []).length > 0 && (
              <p className="mt-2 text-xs text-muted-foreground">
                Canjeados: {(p.redeemedCodes ?? []).join(", ")}
              </p>
            )}
          </div>
        </details>
      </div>

      <section className="mt-6 rounded-2xl border border-destructive/25 bg-card p-4">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
            <RotateCcw className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-extrabold">Borrar todo y dejarlo desde cero</h2>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              Elimina tu progreso, XP, racha, portafolio, tema, clave de IA y vuelve a mostrar la bienvenida inicial como si entraras por primera vez.
            </p>
          </div>
        </div>

        <div className="mt-4">
          {confirmReset ? (
            <div className="rounded-2xl border border-destructive/35 bg-destructive/5 p-3.5">
              <p className="text-xs font-bold text-destructive">
                ¿Seguro? Esta acción borra todos los datos guardados en este navegador y no se puede deshacer.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  className="h-9 rounded-xl px-4 text-xs font-bold"
                  onClick={() => {
                    p.resetEverything();
                    setConfirmReset(false);
                    toast.message("Todo borrado. Volviendo al inicio…");
                    router.push("/");
                  }}
                >
                  <Trash2 className="size-3.5" />
                  Sí, borrar todo
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-9 rounded-xl px-4 text-xs font-semibold"
                  onClick={() => setConfirmReset(false)}
                >
                  Cancelar
                </Button>
              </div>
            </div>
          ) : (
            <Button
              type="button"
              variant="outline"
              className="h-10 w-full rounded-xl border-destructive/30 text-xs font-bold text-destructive hover:bg-destructive/10 hover:text-destructive sm:w-auto"
              onClick={() => setConfirmReset(true)}
            >
              <Trash2 className="size-4" />
              Borrar todo y empezar desde cero
            </Button>
          )}
        </div>
      </section>
    </div>
  );
}
