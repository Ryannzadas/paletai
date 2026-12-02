import { expect, test } from "@playwright/test";

test.describe("Paletaí — fluxo completo", () => {
  test("carrega sem erros de console nem violações de CSP e permite gerar, travar, variar, trocar fontes, vistas e compartilhar link", async ({
    page,
    context,
  }) => {
    const errosConsole: string[] = [];
    const errosPagina: string[] = [];
    const violacoesCsp: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") errosConsole.push(msg.text());
    });
    page.on("pageerror", (err) => errosPagina.push(err.message));

    await page.addInitScript(() => {
      window.addEventListener("securitypolicyviolation", (e) => {
        (window as unknown as { __csp?: string[] }).__csp = [
          ...((window as unknown as { __csp?: string[] }).__csp ?? []),
          `${e.violatedDirective}: ${e.blockedURI}`,
        ];
      });
    });

    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");

    // 1. Estado inicial: Café aconchegante da lista curada
    await expect(page.getByTestId("titulo-tema")).toHaveText("Café aconchegante");
    await expect(page.getByTestId("nota-porque")).toBeVisible();
    await expect(page.getByTestId("previa-site")).toBeVisible();
    await expect(page.getByRole("link", { name: /Hydra Labs/i })).toBeVisible();

    // 1b. Alternar tema escuro do site e verificar persistência após recarregar
    await page.getByTestId("toggle-tema-site").click();
    await expect(page.locator("html")).toHaveAttribute("data-ui-theme", "dark");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-ui-theme", "dark");
    await page.getByTestId("toggle-tema-site").click();
    await expect(page.locator("html")).toHaveAttribute("data-ui-theme", "light");

    // 2. Gerar clima digitando no campo
    const campo = page.getByLabel("Descreva o clima do site");
    await campo.fill("pizzaria");
    await page.getByRole("button", { name: "Gerar clima" }).click();
    await expect(page.getByTestId("titulo-tema")).toHaveText("Pizzaria");
    await expect(page.getByTestId("nota-porque")).toBeVisible();

    // 3. Clicar em sugestão
    await page.getByRole("button", { name: "Startup futurista" }).click();
    await expect(page.getByTestId("titulo-tema")).toHaveText("Startup futurista");

    // 4. Travar cor principal e trocar as destravadas
    const hexPrincipalAntes = await page.getByTestId("hex-principal").innerText();
    const hexFundoAntes = await page.getByTestId("hex-fundo").innerText();
    await page.getByTestId("lock-principal").click();
    await expect(page.getByTestId("lock-principal")).toHaveAttribute("aria-pressed", "true");

    await page.getByRole("button", { name: "Trocar as destravadas" }).click();
    await expect(page.getByTestId("hex-principal")).toHaveText(hexPrincipalAntes);
    // Nota editorial some ao personalizar
    await expect(page.getByTestId("nota-porque")).toHaveCount(0);

    // 4b. Ajuste fino de cor pelo seletor + desfazer (Ctrl+Z) + atalho Espaço
    const hexDestaqueAntes = await page.getByTestId("hex-destaque").innerText();
    await page.getByTestId("picker-destaque").fill("#ff5500");
    await expect(page.getByTestId("hex-destaque")).toHaveText("#ff5500");

    // Desfazer via Ctrl+Z volta a cor anterior
    await page.locator("header").click({ position: { x: 10, y: 10 } });
    await page.keyboard.press("Control+z");
    await expect(page.getByTestId("hex-destaque")).toHaveText(hexDestaqueAntes);

    // Atalho Espaço varia as destravadas mantendo a principal travada
    await page.keyboard.press("Space");
    await expect(page.getByTestId("hex-principal")).toHaveText(hexPrincipalAntes);

    // 4c. Baixar cartela em PNG
    const downloadPromise = page.waitForEvent("download");
    await page.getByTestId("btn-baixar-png").click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/^paletai-.*\.png$/);

    // 5. Alternar Claro / Escuro
    const botaoClaridade = page.getByRole("button", { name: /(Clarear|Escurecer) paleta/ });
    const textoAntes = await botaoClaridade.innerText();
    await botaoClaridade.click();
    await expect(page.getByTestId("hex-fundo")).not.toHaveText(hexFundoAntes);
    await expect(page.getByRole("button", { name: /(Clarear|Escurecer) paleta/ })).not.toHaveText(textoAntes);

    // 6. Trocar par de fontes
    const fonteTituloAntes = await page.getByTestId("fonte-titulo-nome").innerText();
    await page.getByRole("button", { name: "Outro par de fontes" }).click();
    await expect(page.getByTestId("fonte-titulo-nome")).not.toHaveText(fonteTituloAntes);

    // 7. Alternar abas de código CSS / Tailwind v4
    await expect(page.getByTestId("bloco-codigo")).toContainText(":root {");
    await page.getByRole("tab", { name: "Tailwind v4" }).click();
    await expect(page.getByTestId("bloco-codigo")).toContainText("@theme {");
    await page.getByRole("button", { name: "Copiar código" }).click();
    await expect(page.getByRole("button", { name: "Copiado" })).toBeVisible();

    // 8. Alternar vistas Site / App
    await page.getByRole("tab", { name: "App" }).click();
    await expect(page.getByTestId("previa-app")).toBeVisible();
    await page.getByRole("tab", { name: "Site" }).click();
    await expect(page.getByTestId("previa-site")).toBeVisible();

    // 9. Compartilhar link sem banco e reabrir em nova aba
    const hexFundoCompartilhado = await page.getByTestId("hex-fundo").innerText();
    const hexPrincipalCompartilhado = await page.getByTestId("hex-principal").innerText();
    const fonteTituloCompartilhada = await page.getByTestId("fonte-titulo-nome").innerText();

    await page.getByRole("button", { name: "Copiar link" }).click();
    await expect(page).toHaveURL(/\?c=[0-9a-f.]+&f=/);
    const urlCompartilhada = page.url();

    const pagina2 = await context.newPage();
    await pagina2.goto(urlCompartilhada);
    await expect(pagina2.getByTestId("hex-fundo")).toHaveText(hexFundoCompartilhado);
    await expect(pagina2.getByTestId("hex-principal")).toHaveText(hexPrincipalCompartilhado);
    await expect(pagina2.getByTestId("fonte-titulo-nome")).toHaveText(fonteTituloCompartilhada);
    await expect(pagina2.getByTestId("origem-tema")).toHaveText("Link compartilhado");
    await pagina2.close();

    // 10. Zero violações de CSP ou erros de console
    const cspCapturadas = await page.evaluate(
      () => (window as unknown as { __csp?: string[] }).__csp ?? [],
    );
    violacoesCsp.push(...cspCapturadas);

    expect(violacoesCsp, `Violações de CSP: ${violacoesCsp.join("; ")}`).toEqual([]);
    expect(errosPagina, `Erros de página: ${errosPagina.join("; ")}`).toEqual([]);
    expect(errosConsole, `Erros de console: ${errosConsole.join("; ")}`).toEqual([]);
  });

  test("API /api/clima rejeita entradas inválidas com 400 e inclui cabeçalhos de segurança", async ({
    request,
  }) => {
    const resVazio = await request.post("/api/clima", { data: { texto: "   " } });
    expect(resVazio.status()).toBe(400);

    const resLongo = await request.post("/api/clima", { data: { texto: "a".repeat(121) } });
    expect(resLongo.status()).toBe(400);

    const resOk = await request.post("/api/clima", { data: { texto: "café aconchegante" } });
    expect(resOk.status()).toBe(200);
    expect(resOk.headers()["cache-control"]).toContain("no-store");
    const json = await resOk.json();
    expect(json.origem).toBe("lista");
    expect(json.porque).toBeTruthy();

    // Cabeçalhos de segurança na página principal
    const home = await request.get("/");
    expect(home.headers()["content-security-policy"]).toContain("fonts.googleapis.com");
    expect(home.headers()["x-frame-options"]).toBe("DENY");
    expect(home.headers()["x-content-type-options"]).toBe("nosniff");
  });
});
