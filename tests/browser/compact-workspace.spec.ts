import { test, expect } from "@playwright/test";

for (const width of [320, 390, 768, 1440]) {
  test(`lab puts writing first and preserves its draft across tabs at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/playground/editor");
    const editor = page.getByRole("textbox", { name: "Código Python" });
    await expect(editor).toBeVisible();
    await expect(page.locator("details")).not.toHaveAttribute("open");
    const box = await editor.boundingBox();
    expect(box!.y).toBeLessThan(160);
    await expect(page.getByRole("navigation", { name: "Navegación principal" })).toHaveCount(0);
    await expect(page.locator("header")).toHaveCount(0);
    expect(box!.y + box!.height).toBeLessThan(790);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await editor.fill("pri");
    await editor.press("Tab");
    await expect(editor).toHaveValue("print");
    await page.getByRole("button", { name: "Insertar (", exact: true }).click();
    await expect(editor).toHaveValue("print()");
    await page.getByRole("button", { name: 'Insertar "', exact: true }).click();
    await editor.pressSequentially("Hola");
    await expect(editor).toHaveValue('print("Hola")');
    await page.getByRole("tab", { name: "Consola", exact: true }).click();
    await expect(editor).toBeHidden();
    await expect(page.getByRole("tabpanel", { name: "Consola" })).toBeVisible();
    await page.getByRole("tab", { name: "Consola", exact: true }).press("ArrowLeft");
    await expect(page.getByRole("tab", { name: "script.py" })).toBeFocused();
    await expect(editor).toHaveValue('print("Hola")');
    await page.reload();
    await expect(editor).toHaveValue('print("Hola")');
    await page.getByRole("button", { name: "Hablar con Pybot" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Hablar con Pybot" })).toBeFocused();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(600);
    await page.screenshot({ path: `test-results/compact-lab-${width}.png`, animations: "disabled" });
  });
}

test("resume opens the next unfinished class without expanding the course map", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("pyquest-progress-v1", JSON.stringify({ version: 6, state: {
    completedLessons: { "u1-l1": { completedAt: Date.now(), perfect: true, correct: 9, total: 9 } },
    units: { u1: { completedLessonIds: ["u1-l1"], strength: 1, lastPracticedAt: Date.now() } },
  } })));
  await page.goto("/learn");
  await expect(page.getByRole("button", { name: /Explora tu ruta/ })).toHaveAttribute("aria-expanded", "false");
  const resume = page.getByRole("link", { name: "Retomar clase" });
  await expect(resume).toHaveAttribute("href", "/lesson/u1-l2");
  await resume.click();
  await expect(page.getByRole("button", { name: "Empezar clase", exact: true })).toBeVisible();
});

test("a shorter mobile viewport keeps the symbol row on screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 500 });
  await page.goto("/playground/editor");
  await expect(page.getByRole("textbox", { name: "Código Python" })).toBeVisible();
  const symbol = await page.getByRole("button", { name: "Insertar (", exact: true }).boundingBox();
  expect(symbol!.y + symbol!.height).toBeLessThan(500);
  await page.waitForTimeout(600);
  await page.screenshot({ path: "test-results/compact-lab-short.png", animations: "disabled" });
});

test("each main section remains readable and reachable on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const sections = ["Aprender", "Práctica", "Proyectos", "Librería", "Laboratorio", "Perfil"];
  await page.goto("/learn");
  for (const name of sections) {
    await page.getByRole("navigation", { name: "Navegación principal" }).getByRole("link", { name, exact: true }).click();
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Navegación principal" }).getByRole("link", { name, exact: true })).toHaveAttribute("aria-current", "page");
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(600);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `test-results/section-${name}.png`, animations: "disabled" });
  }
});

test("Construct opens a focused editor with one-tap copy and portfolio save", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/playground");
  await expect(page.getByRole("textbox", { name: "Código Python" })).toHaveCount(0);
  await page.getByRole("link", { name: "Construir", exact: true }).click();
  await expect(page).toHaveURL(/\/playground\/editor$/);
  await expect(page.getByRole("navigation", { name: "Navegación principal" })).toHaveCount(0);
  const code = 'print("Mi proyecto")';
  await page.getByRole("textbox", { name: "Código Python" }).fill(code);
  await page.getByRole("button", { name: "Copiar código", exact: true }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(code);
  await page.getByRole("button", { name: "Guardar en portafolio", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const items = () => page.evaluate(() => JSON.parse(localStorage.getItem("pyquest-progress-v1")!).state.portfolio);
  expect((await items())[0].code).toBe(code);
  expect((await items())[0].title).toBe("Experimento Python 1");
  await page.getByRole("button", { name: "Guardar en portafolio", exact: true }).click();
  expect(await items()).toHaveLength(1);
  await page.getByRole("link", { name: "Salir del editor", exact: true }).click();
  await expect(page.getByRole("navigation", { name: "Navegación principal" })).toBeVisible();
  await page.getByRole("link", { name: "Ver mi portafolio", exact: true }).click();
  await expect(page.getByText("Experimento Python 1", { exact: true })).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Descargar Experimento Python 1 como Python" }).click();
  expect((await download).suggestedFilename()).toBe("Experimento_Python_1.py");
});

test("AI settings stay collapsed until opened and keep the key in session storage", async ({ page }) => {
  await page.goto("/profile");
  const details = page.locator("details#ia");
  await expect(details).not.toHaveAttribute("open");
  await details.locator("summary").click();
  await expect(details).toHaveAttribute("open", "");
  await expect(page.getByRole("combobox", { name: "Proveedor" })).toBeVisible();
  const keyInput = page.getByRole("textbox", { name: "Clave de API" });
  await keyInput.fill("sk-demo-session-only");
  const localRaw = await page.evaluate(() => localStorage.getItem("pyquest-progress-v1") ?? "");
  expect(localRaw).not.toContain("sk-demo-session-only");
  const sessionVal = await page.evaluate(() => sessionStorage.getItem("pyquest-ai-session-key"));
  expect(sessionVal).toBe("sk-demo-session-only");
});

for (const width of [390, 1440]) {
  test(`Duolingo-style welcome guides newcomers cleanly without overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /Soy Pybot/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /Inteligencia Artificial desde 0/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /Python desde 0/ })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.waitForTimeout(300);
    await page.screenshot({ path: `test-results/welcome-step1-${width}.png`, fullPage: true, animations: "disabled" });
    await page.getByRole("button", { name: /Inteligencia Artificial desde 0/ }).click();
    await expect(page.getByRole("button", { name: /Empiezo desde cero/ })).toBeVisible();
    await page.getByRole("button", { name: /Empiezo desde cero/ }).click();
    await expect(page.getByRole("button", { name: /Empezar mi primera clase gratis/ })).toBeVisible();
    await expect(page.locator("main")).not.toContainText(/script\.py|NumPy|Pandas/);
    await page.waitForTimeout(300);
    await page.screenshot({ path: `test-results/welcome-step3-ai-${width}.png`, fullPage: true, animations: "disabled" });
    await page.getByRole("button", { name: /Empezar mi primera clase gratis/ }).click();
    await expect(page).toHaveURL(/\/lesson\/ag1-llm$/);
    await expect(page.getByText(/En la vida real:/)).toBeVisible();
    await expect(page.getByText(/¿Qué es Prompt\?/)).toBeVisible();
    await page.getByRole("tab", { name: "Alucinación" }).click();
    await expect(page.getByText(/¿Qué es Alucinación\?/)).toBeVisible();
    await expect(page.getByText(/Simulador · Predicción de palabra/)).toBeVisible();
    await page.getByRole("button", { name: /Elegir la más probable/ }).click();
    await expect(page.locator("main")).toContainText("azul");
    await expect(page.getByRole("button", { name: "Empezar clase", exact: true })).toBeVisible();
  });
}

test("AI track isolates every main section from Python and runs LLM simulators", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() =>
    localStorage.setItem(
      "pyquest-progress-v1",
      JSON.stringify({ version: 8, state: { activeCourseId: "agentes-ia", welcomeCompleted: true } })
    )
  );
  await page.goto("/learn");
  await expect(page.locator("#route-heading")).toHaveText("IA desde 0");
  await expect(page.getByRole("button", { name: /Reto relámpago del día/ })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Navegación principal" }).getByRole("link", { name: "Taller IA" })).toBeVisible();
  await page.getByRole("navigation", { name: "Navegación principal" }).getByRole("link", { name: "Taller IA" }).click();
  await expect(page.getByRole("heading", { name: "Taller IA" })).toBeVisible();
  await expect(page.getByText(/Rayos X de tu Prompt/)).toBeVisible();
  await page.getByRole("button", { name: "Transformar a Prompt Pro" }).click();
  await expect(page.getByText("Nivel Pro", { exact: true })).toBeVisible();
  await expect(page.locator("main")).not.toContainText(/script\.py|NumPy|Pandas|Python/);
  await page.getByRole("tab", { name: "MCP" }).click();
  await expect(page.getByText(/el «USB-C» que conecta una IA/)).toBeVisible();
  await page.getByRole("button", { name: /Resources \(Datos\)/ }).click();
  await page.getByRole("button", { name: /Tools \(Acciones\)/ }).click();
  await expect(page.getByText(/Flujo MCP completo/)).toBeVisible();
  await page.getByRole("tab", { name: "Inyección" }).click();
  await page.getByRole("switch", { name: "Separar instrucciones del sistema" }).click();
  await page.getByRole("switch", { name: "Bloquear fuga de claves" }).click();
  await page.getByRole("switch", { name: "Exigir pausa humana" }).click();
  await page.getByRole("button", { name: /Probar ataque/ }).click();
  await expect(page.getByText(/Ataque bloqueado/)).toBeVisible();
  await page.getByRole("tab", { name: "Temperatura" }).click();
  await expect(page.getByRole("slider", { name: "Temperatura" })).toBeVisible();
  await page.screenshot({ path: "test-results/ai-taller-390.png", fullPage: true, animations: "disabled" });
  await page.getByRole("navigation", { name: "Navegación principal" }).getByRole("link", { name: "Retos IA" }).click();
  await expect(page.getByRole("heading", { name: "Retos IA" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Estudio de Prompt Creativo" })).toBeVisible();
  await expect(page.locator("main")).not.toContainText(/script\.py|NumPy|Pandas|Python/);
  await page.getByRole("link", { name: /Estudio de Prompt Creativo/ }).click();
  await expect(page).toHaveURL(/\/projects\/ai-creative-prompt$/);
  await page.getByRole("button", { name: /Ir directo al reto/ }).click();
  await page.getByRole("button", { name: "Ejecutar prueba en vivo" }).click();
  await expect(page.getByText("Hay fallos por corregir")).toBeVisible({ timeout: 5000 });
  await page.getByLabel("5. Temperatura del modelo").fill("0.4");
  await page.getByRole("switch", { name: "Activar regla anti-alucinación" }).click();
  await page.getByRole("button", { name: "Volver a ejecutar prueba" }).click();
  await expect(page.getByText("3/3 pruebas aprobadas")).toBeVisible({ timeout: 5000 });
  await page.getByRole("link", { name: "Retos IA" }).first().click();
  await expect(page).toHaveURL(/\/projects$/);
  await page.getByRole("navigation", { name: "Navegación principal" }).getByRole("link", { name: "Librería" }).click();
  await expect(page.locator("main")).toContainText("¿Cómo funciona una IA por dentro?");
  await expect(page.locator("main")).not.toContainText("Fundamentos absolutos");
});

test("Profile reset wipes all local data and returns to the first-time welcome screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() =>
    localStorage.setItem(
      "pyquest-progress-v1",
      JSON.stringify({
        version: 8,
        state: {
          displayName: "Santino",
          xp: 450,
          activeCourseId: "agentes-ia",
          welcomeCompleted: true,
        },
      })
    )
  );
  await page.goto("/profile");
  await expect(page.getByRole("heading", { name: "Santino" })).toBeVisible();
  await page.getByRole("button", { name: "Borrar todo y empezar desde cero" }).click();
  await page.getByRole("button", { name: "Sí, borrar todo" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: /Soy Pybot/ })).toBeVisible();
  const state = await page.evaluate(() => JSON.parse(localStorage.getItem("pyquest-progress-v1") ?? "{}").state);
  expect(state.xp).toBe(0);
  expect(state.welcomeCompleted).toBe(false);
});

test("University mode onboarding shows 2 locked demo modules and top-left course switcher changes routes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: /¿Vienes de una universidad\?/ }).click();
  await page.getByRole("button", { name: "TEC", exact: true }).click();
  await page.getByRole("button", { name: /^TI/ }).click();
  await page.getByRole("button", { name: /Entrar al Modo Universidad/ }).click();
  await expect(page).toHaveURL(/\/learn$/);
  await expect(page.locator("#route-heading")).toHaveText("TEC · TI");
  await expect(page.getByText("Bloqueado · Demo")).toHaveCount(2);
  await page.getByRole("button", { name: /Cambiar curso/ }).click();
  await page.getByRole("menuitemradio", { name: /IA desde 0/ }).click();
  await expect(page.locator("#route-heading")).toHaveText("IA desde 0");
});
