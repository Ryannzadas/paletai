import { corSobre, razaoContraste } from "./contraste";
import type { Tema } from "./tipos";

/** Transforma um tema em variáveis CSS (prévia + código copiável) e Tailwind v4 (@theme). */

const hexRgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgbHex = (r: number[]) => "#" + r.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

/** Mistura `a` em `b` na proporção `p` (0 a 1). */
const misturar = (a: string, b: string, p: number) => {
  const x = hexRgb(a);
  const y = hexRgb(b);
  return rgbHex(x.map((v, i) => v * p + y[i] * (1 - p)));
};

/** Mistura o máximo possível de `cor` no fundo sem o texto deixar de ser legível em cima. */
function superficie(cor: string, fundo: string, texto: string, p: number, minimo: number) {
  for (let q = p; q > 0; q -= 0.05) {
    const s = misturar(cor, fundo, q);
    if (razaoContraste(texto, s) >= minimo) return s;
  }
  return fundo;
}

export function temaParaVariaveis(t: Tema): Record<string, string> {
  const { fundo, texto, principal, apoio, destaque } = t.cores;
  let suave = misturar(texto, fundo, 0.65);
  for (let p = 0.7; razaoContraste(suave, fundo) < 3 && p <= 1; p += 0.05) suave = misturar(texto, fundo, p);
  return {
    "--fundo": fundo,
    "--tinta": texto,
    "--suave": suave,
    "--linha": misturar(texto, fundo, 0.14),
    "--cartao": superficie(texto, fundo, texto, 0.04, 4.5),
    "--pagina": superficie(apoio, fundo, texto, 0.12, 4.5),
    "--apoio": superficie(apoio, fundo, texto, 0.35, 4.5),
    "--cor-principal": principal,
    "--sobre-principal": corSobre(principal),
    "--destaque": destaque,
    "--sobre-destaque": corSobre(destaque),
    "--fonte-titulo": `"${t.fontes.titulo}", system-ui, sans-serif`,
    "--fonte-texto": `"${t.fontes.texto}", system-ui, sans-serif`,
  };
}

export function linkFontes(t: Tema): string {
  const familia = (f: string) => `family=${f.replace(/ /g, "+")}:wght@400;700;800`;
  const unicas = [...new Set([t.fontes.titulo, t.fontes.texto])];
  return `https://fonts.googleapis.com/css2?${unicas.map(familia).join("&")}&display=swap`;
}

/** Código CSS pronto para copiar e colar em qualquer projeto. */
export function gerarCss(t: Tema): string {
  const { fundo, texto, principal, apoio, destaque } = t.cores;
  const sobrePrincipal = corSobre(principal);
  const sobreDestaque = corSobre(destaque);
  return [
    `/* ${t.nome} — gerado no Paletaí */`,
    `/* Google Fonts: ${linkFontes(t)} */`,
    ":root {",
    `  --cor-fundo: ${fundo};`,
    `  --cor-texto: ${texto};`,
    `  --cor-principal: ${principal};`,
    `  --cor-sobre-principal: ${sobrePrincipal};`,
    `  --cor-apoio: ${apoio};`,
    `  --cor-destaque: ${destaque};`,
    `  --cor-sobre-destaque: ${sobreDestaque};`,
    `  --fonte-titulo: "${t.fontes.titulo}", system-ui, sans-serif;`,
    `  --fonte-texto: "${t.fontes.texto}", system-ui, sans-serif;`,
    "}",
  ].join("\n");
}

/** Bloco @theme pronto para Tailwind CSS v4. */
export function gerarTailwind(t: Tema): string {
  const { fundo, texto, principal, apoio, destaque } = t.cores;
  const sobrePrincipal = corSobre(principal);
  const sobreDestaque = corSobre(destaque);
  return [
    `/* ${t.nome} — Tailwind CSS v4 (@theme) */`,
    `/* Google Fonts: ${linkFontes(t)} */`,
    "@theme {",
    `  --color-fundo: ${fundo};`,
    `  --color-texto: ${texto};`,
    `  --color-principal: ${principal};`,
    `  --color-sobre-principal: ${sobrePrincipal};`,
    `  --color-apoio: ${apoio};`,
    `  --color-destaque: ${destaque};`,
    `  --color-sobre-destaque: ${sobreDestaque};`,
    `  --font-titulo: "${t.fontes.titulo}", system-ui, sans-serif;`,
    `  --font-texto: "${t.fontes.texto}", system-ui, sans-serif;`,
    "}",
  ].join("\n");
}
