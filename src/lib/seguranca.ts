import "server-only";
import { type Armazenamento, obterArmazenamento } from "./redis";

/** Proteções comuns das rotas: modo trava (SOMENTE_LEITURA=1), limites por janela e extração de IP. */

export function estaTravado(): boolean {
  const valor = (process.env.SOMENTE_LEITURA ?? "").trim().toLowerCase();
  return ["1", "true", "sim", "on"].includes(valor);
}

/** Confere e incrementa o contador de uma chave na janela (segundos). Devolve true se passou do limite. */
export async function excedeuLimite(
  chave: string,
  max: number,
  janelaSeg: number,
  store: Armazenamento = obterArmazenamento(),
): Promise<boolean> {
  try {
    const contagem = await store.contar(chave, janelaSeg);
    return contagem > max;
  } catch {
    // Em erro transitório do Redis, falha fechada para proteger a cota da IA.
    return true;
  }
}

/** IP de quem chamou (a Vercel coloca o IP real no começo do x-forwarded-for). */
export const ipDe = (request: Request): string => {
  const raw = request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip") ?? "anon";
  return raw.split(",")[0].trim().slice(0, 64) || "anon";
};
