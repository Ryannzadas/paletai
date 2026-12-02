import { describe, expect, test } from "vitest";
import { ehEscuro, razaoContraste } from "@/lib/clima/contraste";
import { FONTES, PARES, proximoPar } from "@/lib/clima/fontes";
import { buscarNaLista, buscarPronto, CLIMAS, normalizar, SUGESTOES, variar, variarDestravadas } from "@/lib/clima/lista";
import { temaEsquema } from "@/lib/clima/tipos";

describe("normalizar e buscar", () => {
  test("acentos e maiúsculas não importam", () => {
    expect(normalizar("  BARBEARIA   Clássica ")).toBe("barbearia classica");
    expect(buscarNaLista("BARBEARIA Clássica")).toEqual(buscarNaLista("barbearia classica"));
    expect(buscarNaLista("barbearia classica")?.nome).toBe("Barbearia clássica");
  });

  test("acha o salão e traz frase escrita à mão", () => {
    const p = buscarPronto("salão");
    expect(p?.tema.nome).toBe("Salão de beleza");
    expect(p?.porque.length).toBeGreaterThan(20);
  });

  test("texto sem nenhuma palavra conhecida devolve null", () => {
    expect(buscarNaLista("xyzzy")).toBeNull();
  });

  test("todas as sugestões acham um clima", () => {
    for (const s of SUGESTOES) expect(buscarNaLista(s)).not.toBeNull();
    expect(SUGESTOES).toHaveLength(6);
  });
});

describe("climas prontos", () => {
  test("são pelo menos 40", () => {
    expect(CLIMAS.length).toBeGreaterThanOrEqual(40);
  });

  test.each(CLIMAS.map((c) => [c.tema.nome, c] as const))("%s é válido, legível, tem explicação e usa fontes da lista", (_, c) => {
    expect(temaEsquema.safeParse(c.tema).success).toBe(true);
    expect(FONTES).toContain(c.tema.fontes.titulo);
    expect(FONTES).toContain(c.tema.fontes.texto);
    expect(razaoContraste(c.tema.cores.texto, c.tema.cores.fundo)).toBeGreaterThanOrEqual(4.5);
    expect(c.porque.trim().length).toBeGreaterThan(15);
  });

  test("os pares de fontes só usam fontes da lista e proximoPar gira por todos", () => {
    for (const [t, x] of PARES) {
      expect(FONTES).toContain(t);
      expect(FONTES).toContain(x);
    }
    const p1 = proximoPar({ titulo: PARES[0][0], texto: PARES[0][1] });
    expect(p1).toEqual({ titulo: PARES[1][0], texto: PARES[1][1] });
    const volta = proximoPar({ titulo: PARES[PARES.length - 1][0], texto: PARES[PARES.length - 1][1] });
    expect(volta).toEqual({ titulo: PARES[0][0], texto: PARES[0][1] });
  });
});

describe("variar e variarDestravadas", () => {
  const t = CLIMAS[0].tema;
  test("muda o tema e é repetível pela semente", () => {
    expect(variar(t, 1)).not.toEqual(t);
    expect(variar(t, 1)).toEqual(variar(t, 1));
    expect(variar(t, 2)).not.toEqual(variar(t, 1));
  });

  test("a variação continua legível e com fontes da lista", () => {
    for (let s = 1; s <= 20; s++) {
      const v = variar(t, s);
      expect(razaoContraste(v.cores.texto, v.cores.fundo)).toBeGreaterThanOrEqual(4.5);
      expect(FONTES).toContain(v.fontes.titulo);
    }
  });

  test("variarDestravadas mantém intactas as cores travadas e preserva polaridade e contraste", () => {
    const travadas = { fundo: true, principal: true };
    const v = variarDestravadas(t, travadas, 3);
    expect(v.cores.fundo).toBe(t.cores.fundo);
    expect(v.cores.principal).toBe(t.cores.principal);
    expect(v.cores.destaque).not.toBe(t.cores.destaque);
    expect(ehEscuro(v)).toBe(ehEscuro(t));
    expect(razaoContraste(v.cores.texto, v.cores.fundo)).toBeGreaterThanOrEqual(4.5);
    expect(v.fontes).toEqual(t.fontes);
  });

  test("variarDestravadas com texto travado ainda mantém contraste >= 4.5:1", () => {
    const escuro = buscarNaLista("startup futurista")!;
    for (let s = 1; s <= 15; s++) {
      const v = variarDestravadas(escuro, { texto: true }, s);
      expect(v.cores.texto).toBe(escuro.cores.texto);
      expect(ehEscuro(v)).toBe(true);
      expect(razaoContraste(v.cores.texto, v.cores.fundo)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
