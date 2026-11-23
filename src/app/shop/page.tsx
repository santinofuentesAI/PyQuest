"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { Gem, Heart, Snowflake, Wallet } from "lucide-react";
import { useProgress } from "@/lib/progress-store";
import {
  HEART_REFILL_COST,
  HEART_SALARY_COST,
  FREEZE_SALARY_COST,
  STREAK_FREEZE_COST,
  MAX_HEARTS,
} from "@/lib/gamification";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { COURSE_CATALOG, formatCoursePrice, ownsCourse } from "@/lib/courses";
import { SchoolLicenseCard } from "@/components/course-picker";
import { Pybot } from "@/components/pybot";
import { UnitIcon } from "@/components/unit-icon";
import { cn } from "@/lib/utils";

type Good = {
  id: string;
  aisle: "mostrador" | "cursos";
  name: string;
  tag: string;
  blurb: string;
  owned?: boolean;
  buyLabel: string;
  onBuy: () => void;
};

export default function ShopPage() {
  const p = useProgress();
  const goods: Good[] = [
    {
      id: "hearts",
      aisle: "mostrador",
      name: "Recarga de corazones",
      tag: `${HEART_REFILL_COST} gemas`,
      blurb: `Vuelves a ${MAX_HEARTS}/${MAX_HEARTS} vidas ahora mismo.`,
      buyLabel: "Recargar corazones",
      onBuy: () => {
        if (p.hearts >= MAX_HEARTS) toast.message("Ya tienes los corazones al máximo");
        else if (p.refillHearts()) toast.success("Corazones recargados");
        else toast.error(`Necesitas ${HEART_REFILL_COST} gemas`);
      },
    },
    {
      id: "freeze",
      aisle: "mostrador",
      name: "Protector de racha",
      tag: `${STREAK_FREEZE_COST} gemas`,
      blurb: `Si un día no practicas, tu racha no se pierde. Tienes ${p.streakFreezes} guardados.`,
      buyLabel: "Comprar protector",
      onBuy: () => {
        if (p.buyFreeze()) toast.success("Protector de racha listo");
        else toast.error(`Necesitas ${STREAK_FREEZE_COST} gemas`);
      },
    },
    {
      id: "heart-salary",
      aisle: "mostrador",
      name: "+1 corazón (oficina)",
      tag: `$${HEART_SALARY_COST}`,
      blurb: `Compra 1 vida usando tu salario de Proyectos. Ahora tienes ${p.hearts}/${MAX_HEARTS}.`,
      buyLabel: "Comprar 1 corazón",
      onBuy: () => {
        if (p.hearts >= MAX_HEARTS) toast.message("Ya tienes los corazones al máximo");
        else if (p.buyHeartWithSalary()) toast.success(`+1 corazón · -$${HEART_SALARY_COST}`);
        else toast.error(`Necesitas $${HEART_SALARY_COST} de oficina`);
      },
    },
    {
      id: "freeze-salary",
      aisle: "mostrador",
      name: "Protector (oficina)",
      tag: `$${FREEZE_SALARY_COST}`,
      blurb: "Protege tu racha un día usando tu salario de Proyectos.",
      buyLabel: "Comprar protector",
      onBuy: () => {
        if (p.buyFreezeWithSalary()) toast.success(`Protector listo · -$${FREEZE_SALARY_COST}`);
        else toast.error(`Necesitas $${FREEZE_SALARY_COST} de oficina`);
      },
    },
    ...COURSE_CATALOG.map((course) => {
      const owned = ownsCourse(p, course.id);
      return {
        id: course.id,
        aisle: "cursos" as const,
        name: course.title,
        tag: owned ? "Tuyo" : formatCoursePrice(course.priceUsd),
        blurb: owned
          ? "Este curso ya está desbloqueado en este dispositivo."
          : `${course.tagline} Pago único, sin suscripción.`,
        owned,
        buyLabel: owned ? "Ir al mapa" : `Desbloquear ${formatCoursePrice(course.priceUsd)}`,
        onBuy: () => {
          if (owned) return;
          if (p.unlockCourse(course.id)) toast.success(`${course.title} desbloqueado en este dispositivo`);
          else toast.message("Ese curso ya estaba desbloqueado");
        },
      };
    }),
  ];

  const [picked, setPicked] = useState(goods[0].id);
  const good = goods.find((item) => item.id === picked) ?? goods[0];

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 pb-28 sm:px-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">Tienda</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Usa tus gemas y salario ficticio para vidas o protectores de racha.
          </p>
        </div>
        <Pybot mood="wave" size="xs" />
      </div>

      <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
        <span className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5 tabular-nums">
          <Gem className="size-3.5 text-cyan-600" />
          {p.gems} gemas
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5 tabular-nums">
          <Wallet className="size-3.5 text-emerald-600" />
          ${p.jobUsd ?? 0} oficina
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5 tabular-nums">
          <Heart className="size-3.5 text-rose-500" />
          {p.hearts}/{MAX_HEARTS} vidas
        </span>
      </div>

      <Aisle title="Vidas y racha" hint="Con gemas o salario de Proyectos">
        {goods
          .filter((item) => item.aisle === "mostrador")
          .map((item) => (
            <ShelfItem
              key={item.id}
              item={item}
              picked={picked === item.id}
              onPick={() => setPicked(item.id)}
              icon={item.id.includes("freeze") ? "freeze" : "heart"}
            />
          ))}
      </Aisle>

      <Aisle title="Cursos completos" hint="Pago único · sin suscripción">
        {goods
          .filter((item) => item.aisle === "cursos")
          .map((item) => {
            const course = COURSE_CATALOG.find((entry) => entry.id === item.id);
            return (
              <ShelfItem
                key={item.id}
                item={item}
                picked={picked === item.id}
                onPick={() => setPicked(item.id)}
                icon={course?.icon}
                accent={course?.accent}
              />
            );
          })}
      </Aisle>

      <div className="mt-5 rounded-3xl border bg-card p-5 shadow-xs">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-extrabold">{good.name}</h2>
          <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-extrabold text-primary">
            {good.tag}
          </span>
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{good.blurb}</p>
        {good.owned && good.aisle === "cursos" ? (
          <Button className="quest-button mt-4 h-11 w-full rounded-xl font-bold" render={<Link href="/learn" />}>
            Ir al mapa
          </Button>
        ) : (
          <Button className="quest-button mt-4 h-11 w-full rounded-xl font-bold" disabled={good.owned} onClick={good.onBuy}>
            {good.buyLabel}
          </Button>
        )}
        <p className="mt-3 text-xs text-muted-foreground">
          También recuperas 1 corazón gratis al{" "}
          <Link href="/learn" className="font-semibold text-primary">
            repasar un tema
          </Link>
          .
        </p>
      </div>

      <details className="quest-disclosure mt-6">
        <summary>Colegios y bootcamps</summary>
        <div className="px-4 pb-4">
          <SchoolLicenseCard />
        </div>
      </details>
    </div>
  );
}

function Aisle({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <section className="mt-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-extrabold">{title}</h2>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </div>
      <div className="mt-2.5 flex gap-2.5 overflow-x-auto pb-1">{children}</div>
    </section>
  );
}

function ShelfItem({
  item,
  picked,
  onPick,
  icon,
  accent,
}: {
  item: Good;
  picked: boolean;
  onPick: () => void;
  icon?: string;
  accent?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={picked}
      onClick={onPick}
      className={cn(
        "flex w-36 shrink-0 flex-col rounded-2xl border-2 bg-card p-3 text-left transition",
        picked ? "border-primary ring-2 ring-primary/15" : "border-border hover:border-primary/40"
      )}
    >
      <span
        className="flex size-10 items-center justify-center rounded-xl text-white"
        style={{ background: accent ?? "#7c3aed" }}
      >
        {icon === "heart" ? (
          <Heart className="size-4" />
        ) : icon === "freeze" ? (
          <Snowflake className="size-4" />
        ) : (
          <UnitIcon name={icon} className="size-4" />
        )}
      </span>
      <p className="mt-2.5 text-xs font-extrabold leading-snug">{item.name}</p>
      <p className="mt-1.5 text-xs font-bold text-primary">{item.tag}</p>
    </button>
  );
}
