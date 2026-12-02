import { expect, test } from "vitest";
import { corSobre, razaoContraste } from "@/lib/clima/contraste";
import { gerarCss, gerarTailwind, linkFontes, temaParaVariaveis } from "@/lib/clima/css";
import { CLIMAS } from "@/lib/clima/lista";

const t = CLIMAS[0].tema;

test("temaParaVariaveis devolve os 13 tokens", () => {
  const v = temaParaVariaveis(t);
  expect(Object.keys(v).sort()).toEqual(
    ["--apoio", "--cartao", "--cor-principal", "--destaque", "--fonte-texto", "--fonte-titulo", "--fundo", "--linha", "--pagina", "--sobre-destaque", "--sobre-principal", "--suave", "--tinta"].sort(),
  );
  expect(v["--fundo"]).toBe(t.cores.fundo);
  expect(v["--tinta"]).toBe(t.cores.texto);
  expect(v["--sobre-principal"]).toBe(corSobre(t.cores.principal));
  expect(v["--fonte-titulo"]).toContain(t.fontes.titulo);
});

test("o texto suave continua legível no fundo e no cartão", () => {
  for (const c of CLIMAS) {
    const v = temaParaVariaveis(c.tema);
    expect(razaoContraste(v["--suave"], v["--fundo"])).toBeGreaterThanOrEqual(3);
    expect(razaoContraste(v["--tinta"], v["--cartao"])).toBeGreaterThanOrEqual(4.5);
  }
});

test("linkFontes pede as duas fontes no Google Fonts", () => {
  const u = linkFontes({ ...t, fontes: { titulo: "Playfair Display", texto: "Lato" } });
  expect(u).toMatch(/^https:\/\/fonts\.googleapis\.com\/css2\?/);
  expect(u).toContain("family=Playfair+Display:wght@400;700;800");
  expect(u).toContain("family=Lato:wght@400;700;800");
  expect(u).toContain("display=swap");
});

test("gerarCss produz variáveis --cor-* e --fonte-* prontas para colar", () => {
  const css = gerarCss(t);
  expect(css).toContain(":root {");
  expect(css).toContain(`--cor-fundo: ${t.cores.fundo};`);
  expect(css).toContain(`--cor-texto: ${t.cores.texto};`);
  expect(css).toContain(`--cor-principal: ${t.cores.principal};`);
  expect(css).toContain(`--cor-apoio: ${t.cores.apoio};`);
  expect(css).toContain(`--cor-destaque: ${t.cores.destaque};`);
  expect(css).toContain(`--fonte-titulo: "${t.fontes.titulo}"`);
  expect(css).toContain(`--fonte-texto: "${t.fontes.texto}"`);
});

test("gerarTailwind produz bloco @theme com --color-* e --font-*", () => {
  const tw = gerarTailwind(t);
  expect(tw).toContain("@theme {");
  expect(tw).toContain(`--color-fundo: ${t.cores.fundo};`);
  expect(tw).toContain(`--color-texto: ${t.cores.texto};`);
  expect(tw).toContain(`--color-principal: ${t.cores.principal};`);
  expect(tw).toContain(`--color-apoio: ${t.cores.apoio};`);
  expect(tw).toContain(`--color-destaque: ${t.cores.destaque};`);
  expect(tw).toContain(`--font-titulo: "${t.fontes.titulo}"`);
  expect(tw).toContain(`--font-texto: "${t.fontes.texto}"`);
});
