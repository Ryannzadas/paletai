import { corrigirTema } from "./contraste";
import { ehFonte, PARES } from "./fontes";
import { type Tema, temaEsquema } from "./tipos";
import { temaParaQuery } from "./url";

export { temaParaQuery };

/**
 * Link de compartilhar sem banco de dados: toda a combinação vai na query string.
 * Formato: ?c=f6efe6.2b1d14.8b4a2b.d9b99b.c8553d&f=Fraunces.Nunito&n=Cafe+aconchegante
 */

type EntradaQuery = URLSearchParams | Record<string, string | string[] | undefined>;

function lerCampo(entrada: EntradaQuery, chave: string): string | null {
  if (entrada instanceof URLSearchParams) return entrada.get(chave);
  const v = entrada[chave];
  if (Array.isArray(v)) return v[0] ?? null;
  return typeof v === "string" ? v : null;
}

export function queryParaTema(entrada: EntradaQuery): Tema | null {
  const c = lerCampo(entrada, "c");
  if (!c) return null;

  const partes = c.split(".").map((p) => p.trim());
  if (partes.length !== 5 || partes.some((p) => !/^[0-9a-f]{6}$/i.test(p))) return null;
  const [fundo, texto, principal, apoio, destaque] = partes.map((p) => `#${p.toLowerCase()}`);

  const f = lerCampo(entrada, "f") ?? "";
  const [rawTitulo, rawTexto] = f.split(".").map((p) => p.trim());
  const fontes =
    ehFonte(rawTitulo) && ehFonte(rawTexto)
      ? { titulo: rawTitulo, texto: rawTexto }
      : { titulo: PARES[0][0], texto: PARES[0][1] };

  const rawNome = (lerCampo(entrada, "n") ?? "Clima compartilhado").replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 40) || "Clima compartilhado";

  const parsed = temaEsquema.safeParse({
    nome: rawNome,
    cores: { fundo, texto, principal, apoio, destaque },
    fontes,
  });
  if (!parsed.success) return null;
  return corrigirTema(parsed.data);
}
