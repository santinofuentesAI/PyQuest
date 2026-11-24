"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Check, ChevronDown, Code2, Gem, GraduationCap, Heart, Sparkles, Star, Table2 } from "lucide-react";
import { Pybot } from "@/components/pybot";
import { useProgress } from "@/lib/progress-store";
import { HEART_REGEN_MS, MAX_HEARTS, heartSlotLabel, levelFromXp, msUntilNextHeart } from "@/lib/gamification";
import { isImmersivePath } from "@/lib/chrome";
import { useEffect, useRef, useState } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { CourseId } from "@/lib/types";

const TOPBAR_COURSES: {
  id: CourseId;
  title: string;
  subtitle: string;
  badge: string;
  accentBg: string;
  icon: typeof Sparkles;
}[] = [
  {
    id: "agentes-ia",
    title: "IA desde 0",
    subtitle: "Simuladores, prompts y encargos sin código",
    badge: "Sin código",
    accentBg: "bg-violet-600 text-white",
    icon: Sparkles,
  },
  {
    id: "python-ia",
    title: "Python desde 0",
    subtitle: "53 temas con código real en el navegador",
    badge: "Código real",
    accentBg: "bg-emerald-600 text-white",
    icon: Code2,
  },
  {
    id: "python-datos",
    title: "Análisis de datos",
    subtitle: "Tablas, limpieza, CSV y gráficos",
    badge: "Datos",
    accentBg: "bg-teal-600 text-white",
    icon: Table2,
  },
  {
    id: "universidad",
    title: "Modo Universidad",
    subtitle: "TI o Programación · Demo institucional",
    badge: "Demo",
    accentBg: "bg-indigo-600 text-white",
    icon: GraduationCap,
  },
];

export function TopBar() {
  const progress = useProgress();
  const pathname = usePathname();
  const router = useRouter();
  const hide = isImmersivePath(pathname);
  const [now, setNow] = useState(0);
  const [courseMenuOpen, setCourseMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!courseMenuOpen) return;
    function onPointerDown(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setCourseMenuOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setCourseMenuOpen(false);
    }
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [courseMenuOpen]);

  useEffect(() => {
    if (hide) return;
    const t = setInterval(() => {
      setNow(Date.now());
      progress.refresh();
    }, 15000);
    return () => clearInterval(t);
  }, [hide, progress]);

  if (hide) return null;

  const lvl = levelFromXp(progress.xp);
  const until = msUntilNextHeart({ ...progress, heartsUpdatedAt: progress.heartsUpdatedAt }, now);
  const pct = Math.min(100, Math.round((lvl.into / Math.max(1, lvl.needed)) * 100));
  const isLanding = pathname === "/";
  const activeCourse = TOPBAR_COURSES.find((c) => c.id === progress.activeCourseId) ?? TOPBAR_COURSES[1];
  const ActiveIcon = activeCourse.icon;

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 px-3 sm:px-4">
        <div className="flex items-center gap-2 sm:gap-3">
          <Link href="/" className="flex items-center gap-2 font-heading text-base font-bold tracking-tight" aria-label="PyQuest inicio">
            <Pybot size="xs" />
            <span className={cn(!isLanding && "hidden sm:inline")}>
              PyQuest<span className="text-primary">.</span>
            </span>
          </Link>
          {!isLanding && (
            <div ref={menuRef} className="relative">
              <button
                type="button"
                aria-expanded={courseMenuOpen}
                aria-haspopup="menu"
                onClick={() => setCourseMenuOpen((v) => !v)}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-primary/25 bg-card px-2.5 text-xs font-extrabold text-foreground shadow-xs transition hover:border-primary/60 active:scale-[0.98]"
              >
                <span className={cn("flex size-5 shrink-0 items-center justify-center rounded-md", activeCourse.accentBg)}>
                  <ActiveIcon className="size-3" />
                </span>
                <span className="max-w-[7.5rem] truncate sm:max-w-none">Cambiar curso</span>
                <ChevronDown className={cn("size-3.5 shrink-0 text-primary transition-transform", courseMenuOpen && "rotate-180")} />
              </button>

              {courseMenuOpen && (
                <div
                  role="menu"
                  aria-label="Cambiar curso"
                  className="quest-enter absolute left-0 top-full z-50 mt-2 w-[min(20rem,calc(100vw-1.5rem))] rounded-2xl border bg-card p-2 shadow-xl"
                >
                  <p className="px-2.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-primary">
                    Elige tu curso
                  </p>
                  <div className="space-y-1">
                    {TOPBAR_COURSES.map((opt) => {
                      const Icon = opt.icon;
                      const selected = opt.id === progress.activeCourseId;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="menuitemradio"
                          aria-checked={selected}
                          onClick={() => {
                            progress.setActiveCourse(opt.id);
                            setCourseMenuOpen(false);
                            if (opt.id === "universidad" && pathname !== "/learn") {
                              router.push("/learn");
                            }
                          }}
                          className={cn(
                            "flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition",
                            selected ? "bg-primary/10 text-foreground" : "hover:bg-muted/60"
                          )}
                        >
                          <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl", opt.accentBg)}>
                            <Icon className="size-4" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <p className="truncate text-xs font-extrabold">{opt.title}</p>
                              <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground">
                                {opt.badge}
                              </span>
                            </div>
                            <p className="truncate text-[11px] text-muted-foreground">{opt.subtitle}</p>
                          </div>
                          {selected ? <Check className="size-4 shrink-0 text-primary" /> : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {isLanding ? (
          <div className="flex items-center gap-2">
            <Link
              href="/learn"
              className="inline-flex h-9 items-center rounded-xl bg-primary px-3.5 text-xs font-bold text-primary-foreground transition hover:opacity-95 sm:text-sm"
            >
              Ir a clases
            </Link>
          </div>
        ) : (
          <div className="flex items-center gap-1 sm:gap-2">
            <Meter
              href="/shop"
              icon={<Heart className="size-4 fill-rose-500 text-rose-500" />}
              value={heartSlotLabel(progress.hearts)}
              label={
                progress.hearts < MAX_HEARTS
                  ? `Corazones: vidas en clase. Siguiente en ${Math.max(1, Math.ceil(until / 60000))} min · recarga en tienda`
                  : "Corazones: tus vidas para cometer errores en clase (5/5)"
              }
              className="text-rose-600 dark:text-rose-400"
            />
            <Meter
              href="/shop"
              icon={<Gem className="size-4 text-cyan-600 dark:text-cyan-400" />}
              value={String(progress.gems)}
              label="Gemas: se ganan al completar lecciones · úsalas en la tienda"
              className="text-cyan-700 dark:text-cyan-300"
            />
            <Meter
              icon={<StreakFlame />}
              value={String(progress.streak)}
              label={`Racha: ${progress.streak} día${progress.streak === 1 ? "" : "s"} practicando seguidos.`}
              className={cn("streak-meter text-orange-600 dark:text-orange-400", progress.streak > 0 && "streak-live")}
            />
            <Meter
              icon={<Star className="size-4 fill-amber-400 text-amber-500" />}
              value={`${progress.xp} XP`}
              label={`Nivel ${lvl.level} · ${pct}% hacia el siguiente`}
              className="hidden text-amber-700 sm:inline-flex dark:text-amber-300"
            />
          </div>
        )}
      </div>
      {!isLanding && (
        <div className="h-1 bg-muted">
          <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
        </div>
      )}
    </header>
  );
}

function StreakFlame() {
  return (
    <svg viewBox="0 0 16 16" className="streak-flame size-4 overflow-visible" aria-hidden>
      <path className="streak-flame-outer" d="M8 1.1C8 1.1 3.8 5.4 3.8 9.2C3.8 11.8 5.6 14 8 14C10.4 14 12.2 11.8 12.2 9.2C12.2 5.4 8 1.1 8 1.1Z" fill="#f97316" />
      <path className="streak-flame-mid" d="M8 4.8C8 4.8 5.8 7.3 5.8 9.4C5.8 10.9 6.8 12 8 12C9.2 12 10.2 10.9 10.2 9.4C10.2 7.3 8 4.8 8 4.8Z" fill="#fb923c" />
      <path className="streak-flame-core" d="M8 8.4c-.9.8-1.3 1.5-1.3 2.2 0 .9.6 1.5 1.3 1.5s1.3-.6 1.3-1.5c0-.7-.4-1.4-1.3-2.2Z" fill="#fde68a" />
      <circle className="streak-ember" cx="6.2" cy="5.5" r=".7" fill="#fde68a" />
    </svg>
  );
}

function Meter({
  icon,
  value,
  label,
  className,
  href,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
  className?: string;
  href?: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={href ? <Link href={href} /> : <button type="button" />}
        className={cn(
          "inline-flex h-9 items-center gap-1 rounded-full bg-muted/80 px-2.5 text-sm font-bold tabular-nums",
          className
        )}
      >
        {icon}
        <span>{value}</span>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export { HEART_REGEN_MS };
