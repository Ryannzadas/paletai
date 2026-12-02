import "server-only";
import { Redis } from "@upstash/redis";

/**
 * Armazenamento de cache e contadores com Upstash Redis.
 * Em produção (Vercel Marketplace) usa UPSTASH_REDIS_REST_* ou KV_REST_API_*.
 * Em desenvolvimento sem Redis configurado, usa um Map em memória para não quebrar o fluxo local.
 */

export interface Armazenamento {
  ler<T>(chave: string): Promise<T | null>;
  gravar<T>(chave: string, valor: T, ttlSegundos: number): Promise<void>;
  contar(chave: string, janelaSegundos: number): Promise<number>;
}

export function criarArmazenamentoMemoria(): Armazenamento {
  const dados = new Map<string, { valor: unknown; expiraEm: number }>();
  const limparSeExpirado = (chave: string) => {
    const item = dados.get(chave);
    if (item && Date.now() >= item.expiraEm) {
      dados.delete(chave);
      return null;
    }
    return item ?? null;
  };
  return {
    async ler<T>(chave: string): Promise<T | null> {
      const item = limparSeExpirado(chave);
      return item ? (item.valor as T) : null;
    },
    async gravar<T>(chave: string, valor: T, ttlSegundos: number): Promise<void> {
      dados.set(chave, { valor, expiraEm: Date.now() + ttlSegundos * 1000 });
    },
    async contar(chave: string, janelaSegundos: number): Promise<number> {
      const atual = limparSeExpirado(chave);
      const prox = (typeof atual?.valor === "number" ? atual.valor : 0) + 1;
      const expiraEm = atual ? atual.expiraEm : Date.now() + janelaSegundos * 1000;
      dados.set(chave, { valor: prox, expiraEm });
      return prox;
    },
  };
}

let instanciaGlobal: Armazenamento | null = null;

function criarClienteUpstash(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

export function obterArmazenamento(): Armazenamento {
  if (instanciaGlobal) return instanciaGlobal;
  const redis = criarClienteUpstash();
  if (!redis) {
    instanciaGlobal = criarArmazenamentoMemoria();
    return instanciaGlobal;
  }
  instanciaGlobal = {
    async ler<T>(chave: string): Promise<T | null> {
      try {
        const valor = await redis.get<T>(chave);
        return valor ?? null;
      } catch {
        return null;
      }
    },
    async gravar<T>(chave: string, valor: T, ttlSegundos: number): Promise<void> {
      try {
        await redis.set(chave, valor, { ex: ttlSegundos });
      } catch {
        // Falha no cache não deve derrubar a resposta ao usuário.
      }
    },
    async contar(chave: string, janelaSegundos: number): Promise<number> {
      const total = await redis.incr(chave);
      if (total === 1) await redis.expire(chave, janelaSegundos);
      return total;
    },
  };
  return instanciaGlobal;
}
