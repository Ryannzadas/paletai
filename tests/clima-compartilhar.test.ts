import { describe, expect, test } from "vitest";
import { queryParaTema, temaParaQuery } from "@/lib/clima/compartilhar";
import { razaoContraste } from "@/lib/clima/contraste";
import { FONTES } from "@/lib/clima/fontes";
import { buscarNaLista } from "@/lib/clima/lista";

describe("link de compartilhar (ida e volta)", () => {
  test("codifica e decodifica exatamente o mesmo tema", () => {
    const original = buscarNaLista("café aconchegante")!;
    const qs = temaParaQuery(original);
    expect(qs).toContain("c=f6efe6.2b1d14.8b4a2b.d9b99b.c8553d");
    expect(qs).toContain("f=Fraunces.Nunito");
    const lido = queryParaTema(new URLSearchParams(qs));
    expect(lido).toEqual(original);
  });

  test("aceita objeto simples (searchParams do Next.js)", () => {
    const lido = queryParaTema({
      c: "0b0f1a.e8ecff.6c5cff.1c2340.22e1c5",
      f: "Space Grotesk.Inter",
      n: "Startup futurista",
    });
    expect(lido?.nome).toBe("Startup futurista");
    expect(lido?.cores.fundo).toBe("#0b0f1a");
    expect(lido?.fontes).toEqual({ titulo: "Space Grotesk", texto: "Inter" });
  });

  test("rejeita cores ausentes ou malformadas", () => {
    expect(queryParaTema(new URLSearchParams(""))).toBeNull();
    expect(queryParaTema(new URLSearchParams("c=fff.000.111.222.333"))).toBeNull();
    expect(queryParaTema(new URLSearchParams("c=f6efe6.2b1d14.8b4a2b"))).toBeNull();
  });

  test("fonte desconhecida cai no par padrão e HTML no nome é removido", () => {
    const lido = queryParaTema(new URLSearchParams("c=ffffff.cccccc.2f6bff.eef1f6.ff7a59&f=Comic+Sans.Arial&n=<b>Meu+site</b>"));
    expect(lido).not.toBeNull();
    expect(FONTES).toContain(lido!.fontes.titulo);
    expect(FONTES).toContain(lido!.fontes.texto);
    expect(lido!.nome).not.toContain("<");
    expect(lido!.nome).not.toContain(">");
    // Contraste também é corrigido mesmo que alguém manipule a URL.
    expect(razaoContraste(lido!.cores.texto, lido!.cores.fundo)).toBeGreaterThanOrEqual(4.5);
  });
});
