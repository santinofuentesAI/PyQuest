"use client";

import { CoursePicker, CourseUnlockCard, SchoolLicenseCard } from "@/components/course-picker";
import { formatCoursePrice } from "@/lib/courses";
import { useProgress } from "@/lib/progress-store";
import { useRouter } from "next/navigation";

export default function CoursesPage() {
  const router = useRouter();
  const active = useProgress((s) => s.activeCourseId) ?? "python-ia";

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 pb-28 sm:px-6">
      <h1 className="font-heading text-3xl font-extrabold tracking-tight">Cursos</h1>
      <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
        Elige la ruta que quieras estudiar. Tu progreso se guarda por separado en cada curso y puedes cambiar cuando quieras.
      </p>
      <div className="mt-6">
        <CoursePicker onChoose={() => router.push("/learn")} />
      </div>
      <details className="quest-disclosure mt-8">
        <summary>Desbloqueo completo ({formatCoursePrice()}) y licencias para escuelas</summary>
        <div className="grid gap-4 px-4 pb-4 lg:grid-cols-2">
          <CourseUnlockCard courseId={active} />
          <SchoolLicenseCard />
        </div>
      </details>
    </div>
  );
}
