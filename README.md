<div align="center">

<img src="docs/assets/pyquest-hero.jpg" alt="PyQuest — Aprende Python e IA practicando" width="100%" />

<br />

# PyQuest

**Plataforma interactiva 50 % Python · 50 % Inteligencia Artificial en tu navegador.**
Clases de 5 minutos al estilo Duolingo, sin instalar nada y pensadas para que cualquier persona entienda desde el primer segundo.

[![Demo en vivo](https://img.shields.io/badge/Demo_en_vivo-py--quest--psi.vercel.app-6746d8?style=for-the-badge&logo=vercel&logoColor=white)](https://py-quest-psi.vercel.app)
[![CI](https://github.com/santinofuentesAI/PyQuest/actions/workflows/quality.yml/badge.svg?branch=main)](https://github.com/santinofuentesAI/PyQuest/actions/workflows/quality.yml)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs)](https://nextjs.org/)
[![Pyodide](https://img.shields.io/badge/Python-Pyodide_WASM-3776ab?style=flat-square&logo=python&logoColor=white)](https://pyodide.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

</div>

---

## ¿Cómo funciona PyQuest?

<div align="center">
  <img src="docs/assets/pyquest-how-it-works.jpg" alt="¿Cómo funciona PyQuest? 1. Elige tu camino (Python o IA) 2. Aprende jugando 3. Crea proyectos" width="100%" />
</div>

<br />

| Ruta | Enfoque | Qué practicas en el navegador |
| --- | --- | --- |
| **50 % Inteligencia Artificial (sin código)** | Entender cómo piensa un LLM, prompts que funcionan y agentes | Simuladores visuales de probabilidad de palabras, tokens, prompts, contratos, herramientas (MCP) y evaluaciones — **sin tocar Python** |
| **50 % Python (desde cero a datos/IA)** | Aprender a programar ejecutando código real en la pestaña | 53 temas interactivos, NumPy, Pandas, Matplotlib, scikit-learn (vía Pyodide WASM), laboratorio libre y 16 proyectos de portafolio |
| **Análisis de datos con Python** | Oficio de analista con evidencia (`n`, recorte y unidad) | Limpieza de tablas, KPIs auditables y visualizaciones honestas |

---

## Lo que incluye

- **Inicio guiado y claro:** elección rápida de camino, guía de cada sección y revelación progresiva (`<details>`) para evitar pantallas saturadas.
- **Pybot**, mascota vectorial animada (CSS puro, respeta `prefers-reduced-motion`) con consejos contextuales, lectura en voz alta en español y conexión opcional a modelos de IA (OpenAI, DeepSeek, Gemini, OpenRouter o LM Studio local; clave guardada únicamente en `sessionStorage`).
- **Motor de ejercicios variados:** opción múltiple, huecos con banco de palabras, código real en Python, reordenar bloques, detectar errores, predecir salida, datos CSV, emparejar, constructor por piezas, trazas paso a paso y lectura de código/respuestas de IA (**Leer IA**).
- **Examen de salto (20 preguntas):** si ya dominas un tema, demuéstralo y avanza directo sin repetir lo básico.
- **Python 100 % en el navegador:** Web Worker con Pyodide `0.27.5` + Service Worker de caché, timeout por corrida y renderizado de gráficos Matplotlib en PNG.
- **Portafolio descargable:** guarda entregas de proyectos o scripts del laboratorio y descárgalos como `.py`.
- **6 paletas de color:** Lila, Océano, Atardecer, Noche, Bosque y Negro OLED.

---

## Arquitectura

```text
PyQuest/
├── src/app/                 # Next.js 16 App Router (UI + /api/ai con rate-limit)
├── src/components/          # Motor de lecciones, mapa, editor táctil, Pybot, terminal IA
├── src/lib/                 # Pyodide runtime, gamificación, validadores, cursos y estado
├── src/content/             # Currículos JSON (Python IA, Datos, Agentes IA) + librería
├── public/                  # pyodide-worker.js y pyodide-sw.js (caché WASM)
├── scripts/                 # Generadores y auditoría estructural/runtime del currículo
├── tests/                   # 12 suites unitarias/integración (tsx) + E2E Playwright
├── backend/                 # FastAPI + SQLAlchemy opcional (cuentas y progreso)
├── sandbox/                 # Contenedor aislado (EXECUTION_MODE=docker)
└── docs/assets/             # Recursos visuales del repositorio
```

> **Por qué Next.js + Pyodide (con FastAPI opcional):** toda la experiencia de aprendizaje corre 100 % en el cliente y se despliega en Vercel sin infraestructura pesada. El backend en `backend/` + `sandbox/` entra solo cuando quieras cuentas persistentes en PostgreSQL o ejecución Docker aislada.

---

## Arranque local rápido

Requisitos: **Node 20+** (Node 22 recomendado).

```bash
npm install
npm run dev
```

Abre [http://127.0.0.1:43180](http://127.0.0.1:43180). La primera vez que ejecutes código Python se descarga Pyodide (~20–40 s) y queda cacheado en tu navegador.

### Comandos útiles

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor local en `:43180` |
| `npm run curriculum` | Regenera los JSON de currículo desde `scripts/` |
| `npm run check` | Auditoría + 12 suites de test + ESLint + `next typegen` + `tsc` + `next build` |
| `npm run test:jobs` | Verifica los 16 proyectos tipo oficina |
| `npm run test:browser` | Ejecuta las pruebas E2E en Playwright |
| `python3 scripts/audit_curriculum.py --runtime` | Valida programas de referencia con Python local |

---

## Despliegue en Vercel y Docker

- **Vercel:** el repo despliega automáticamente desde `main` usando [vercel.json](vercel.json) (Root Directory vacío; `next.config.ts` omite `output: "standalone"` cuando `VERCEL=1`).
- **Docker completo (Web + FastAPI + PostgreSQL + Redis + Sandbox):**

```bash
docker compose up --build
# Con sandbox Docker para /execute:
EXECUTION_MODE=docker docker compose up --build
```

- Web: `http://localhost:43180` · API: `http://localhost:43181/health`

---

## Roadmap en progreso

Consulta el plan de pivote **50 % Python / 50 % IA + Onboarding estilo Duolingo + Simuladores interactivos de LLM** en [`docs/superpowers/plans/2026-11-23-pyquest-50-50-duolingo-ai-pivot.md`](docs/superpowers/plans/2026-11-23-pyquest-50-50-duolingo-ai-pivot.md).
