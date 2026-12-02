import { afterEach, describe, expect, test } from "vitest";
import { razaoContraste } from "@/lib/clima/contraste";
import { entenderClima, LIMITE_GLOBAL_DIA, LIMITE_IP_HORA } from "@/lib/clima/entender";
import type { Tema } from "@/lib/clima/tipos";
import { criarArmazenamentoMemoria } from "@/lib/redis";
import { POST } from "@/app/api/clima/route";

const temaIA = (nome: string): Tema => ({
  nome,
  cores: { fundo: "#ffffff", texto: "#111111", principal: "#aa3300", apoio: "#eeeeee", destaque: "#ffcc00" },
  fontes: { titulo: "Fraunces", texto: "Nunito" },
});

function iaFalsa(devolve: "tema" | "nada" = "tema") {
  const chamadas: string[] = [];
  const ia = async (texto: string) => {
    chamadas.push(texto);
    return devolve === "tema" ? temaIA(texto) : null;
  };
  return { ia, chamadas };
}

afterEach(() => {
  delete process.env.SOMENTE_LEITURA;
});

describe("entenderClima (Upstash / cache e limites)", () => {
  test("palavra da lista não chama a IA e devolve explicação escrita à mão", async () => {
    const store = criarArmazenamentoMemoria();
    const f = iaFalsa();
    const r = await entenderClima("barbearia clássica", { store, ia: f.ia, ip: "1.1.1.1" });
    expect(r.origem).toBe("lista");
    expect(r.porque).toBeTruthy();
    expect(f.chamadas).toHaveLength(0);
  });

  test("fora da lista chama a IA uma vez (sem texto gerado pela IA); a segunda vem do cache", async () => {
    const store = criarArmazenamentoMemoria();
    const f = iaFalsa();
    const a = await entenderClima("castelo medieval encantado", { store, ia: f.ia, ip: "1.1.1.1" });
    const b = await entenderClima("Castelo Medieval Encantado", { store, ia: f.ia, ip: "2.2.2.2" });
    expect([a.origem, b.origem]).toEqual(["ia", "cache"]);
    expect(a.porque).toBeUndefined();
    expect(b.porque).toBeUndefined();
    expect(f.chamadas).toHaveLength(1);
  });

  test("IA fora do ar cai no padrão com aviso", async () => {
    const store = criarArmazenamentoMemoria();
    const r = await entenderClima("xyzzy planeta perdido", { store, ia: iaFalsa("nada").ia, ip: "1.1.1.1" });
    expect(r.origem).toBe("padrao");
    expect(r.aviso).toBeTruthy();
    expect(razaoContraste(r.tema.cores.texto, r.tema.cores.fundo)).toBeGreaterThanOrEqual(4.5);
  });

  test("modo trava SOMENTE_LEITURA=1 não chama a IA, mas lista e cache continuam", async () => {
    const store = criarArmazenamentoMemoria();
    const f = iaFalsa();
    await entenderClima("galaxia roxa", { store, ia: f.ia, ip: "1.1.1.1" });
    expect(f.chamadas).toHaveLength(1);

    process.env.SOMENTE_LEITURA = "1";
    const daLista = await entenderClima("café aconchegante", { store, ia: f.ia, ip: "1.1.1.1" });
    const doCache = await entenderClima("galaxia roxa", { store, ia: f.ia, ip: "1.1.1.1" });
    const inedito = await entenderClima("algo inédito travado", { store, ia: f.ia, ip: "1.1.1.1" });

    expect(daLista.origem).toBe("lista");
    expect(doCache.origem).toBe("cache");
    expect(inedito.origem).toBe("padrao");
    expect(f.chamadas).toHaveLength(1);
  });

  test("limite por IP (20/h) bloqueia novas chamadas de IA mas não bloqueia a lista", async () => {
    const store = criarArmazenamentoMemoria();
    const f = iaFalsa();
    for (let i = 0; i < LIMITE_IP_HORA; i++) {
      const r = await entenderClima(`tema unico ${i}`, { store, ia: f.ia, ip: "9.9.9.9" });
      expect(r.origem).toBe("ia");
    }
    const barrado = await entenderClima("tema vinte e um", { store, ia: f.ia, ip: "9.9.9.9" });
    expect(barrado.limitado).toBe(true);
    expect(barrado.origem).toBe("padrao");
    expect(f.chamadas).toHaveLength(LIMITE_IP_HORA);

    const listaOk = await entenderClima("startup futurista", { store, ia: f.ia, ip: "9.9.9.9" });
    expect(listaOk.origem).toBe("lista");
  });

  test("teto global diário (800/dia) impede novas chamadas de IA", async () => {
    const store = criarArmazenamentoMemoria();
    const dia = new Date().toISOString().slice(0, 10);
    await store.gravar(`clima:global:${dia}`, LIMITE_GLOBAL_DIA, 3600);
    const f = iaFalsa();
    const r = await entenderClima("tema alem do teto", { store, ia: f.ia, ip: "3.3.3.3" });
    expect(r.origem).toBe("padrao");
    expect(f.chamadas).toHaveLength(0);
  });
});

describe("POST /api/clima", () => {
  test("recusa JSON inválido, texto vazio e texto acima de 120 caracteres", async () => {
    const r1 = await POST(new Request("http://localhost/api/clima", { method: "POST", body: "nao-json" }));
    expect(r1.status).toBe(400);

    const r2 = await POST(new Request("http://localhost/api/clima", { method: "POST", body: JSON.stringify({ texto: "   " }) }));
    expect(r2.status).toBe(400);

    const r3 = await POST(new Request("http://localhost/api/clima", { method: "POST", body: JSON.stringify({ texto: "a".repeat(121) }) }));
    expect(r3.status).toBe(400);
  });

  test("devolve 200 e clima da lista para descrição válida", async () => {
    const r = await POST(
      new Request("http://localhost/api/clima", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.0.0.1" },
        body: JSON.stringify({ texto: "café aconchegante" }),
      }),
    );
    expect(r.status).toBe(200);
    const json = await r.json();
    expect(json.origem).toBe("lista");
    expect(json.tema.nome).toBe("Café aconchegante");
    expect(json.porque).toBeTruthy();
  });
});
