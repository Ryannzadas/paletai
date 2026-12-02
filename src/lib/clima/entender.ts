import "server-only";
import { type Armazenamento, obterArmazenamento } from "../redis";
import { estaTravado, excedeuLimite } from "../seguranca";
import { perguntarIA } from "./ia";
import { buscarPronto, CLIMAS, normalizar } from "./lista";
import { type Tema, temaEsquema } from "./tipos";

/**
 * O cérebro misto do Paletaí:
 * lista pronta (instantâneo) → cache Upstash Redis (30 dias) → limites/trava → IA (Groq) → padrão.
 * Nunca lança erro; a IA nunca escreve texto exibido na tela.
 */

export type Entendido = {
  origem: "lista" | "cache" | "ia" | "padrao";
  tema: Tema;
  /** Frase curta explicando a escolha: preenchida APENAS para os climas escritos à mão da lista. */
  porque?: string;
  aviso?: string;
  limitado?: boolean;
};

export const TTL_CACHE_SEGUNDOS = 30 * 86_400; // 30 dias
export const LIMITE_IP_HORA = 20;
export const LIMITE_GLOBAL_DIA = 800;

const CAFE_PADRAO = CLIMAS.find((c) => c.chave === "cafe-aconchegante") ?? CLIMAS[0];

const PADRAO: Entendido = {
  origem: "padrao",
  tema: CAFE_PADRAO.tema,
  aviso: "Não entendi esse clima agora. Tente uma das sugestões ou refine a descrição.",
};

const diaAtual = () => new Date().toISOString().slice(0, 10);

export async function entenderClima(
  texto: string,
  deps?: {
    store?: Armazenamento;
    ia?: typeof perguntarIA;
    ip?: string;
  },
): Promise<Entendido> {
  const limpo = texto.trim().slice(0, 120);
  const pronto = buscarPronto(limpo);
  if (pronto) return { origem: "lista", tema: pronto.tema, porque: pronto.porque };

  const chave = normalizar(limpo);
  if (!chave) return PADRAO;

  const store = deps?.store ?? obterArmazenamento();
  const chaveCache = `clima:cache:${chave}`;

  const guardado = await store.ler<unknown>(chaveCache);
  if (guardado) {
    const p = temaEsquema.safeParse(guardado);
    if (p.success) return { origem: "cache", tema: p.data };
  }

  if (estaTravado()) {
    return {
      ...PADRAO,
      aviso: "A geração por IA está temporariamente pausada. Os climas prontos e o cache continuam funcionando.",
    };
  }

  if (deps?.ip) {
    const estourouIp = await excedeuLimite(`clima:ip:${deps.ip}`, LIMITE_IP_HORA, 3600, store);
    if (estourouIp) {
      return {
        ...PADRAO,
        limitado: true,
        aviso: "Você atingiu o limite de 20 climas inéditos por hora. Tente uma das sugestões prontas ou volte em breve.",
      };
    }
  }

  const estourouGlobal = await excedeuLimite(`clima:global:${diaAtual()}`, LIMITE_GLOBAL_DIA, 86_400, store);
  if (estourouGlobal) {
    return {
      ...PADRAO,
      aviso: "O limite diário da IA foi atingido hoje. Os 44 climas prontos e o cache continuam disponíveis.",
    };
  }

  const tema = await (deps?.ia ?? perguntarIA)(limpo);
  if (!tema) return PADRAO;

  await store.gravar(chaveCache, tema, TTL_CACHE_SEGUNDOS);
  return { origem: "ia", tema };
}
