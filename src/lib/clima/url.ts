import type { Tema } from "./modelo";

const semHash = (hex: string) => hex.replace(/^#/, "").toLowerCase();

/** Codifica o tema inteiro na query string para compartilhar sem banco de dados. */
export function temaParaQuery(t: Tema): string {
  const { fundo, texto, principal, apoio, destaque } = t.cores;
  const params = new URLSearchParams();
  params.set("c", [fundo, texto, principal, apoio, destaque].map(semHash).join("."));
  params.set("f", `${t.fontes.titulo}.${t.fontes.texto}`);
  params.set("n", t.nome.slice(0, 40));
  return params.toString();
}
