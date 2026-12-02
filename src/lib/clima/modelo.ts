/** Tipos e constantes puros (sem zod) para uso seguro no cliente sem pesar o bundle. */

export const PAPEIS_COR = ["fundo", "texto", "principal", "apoio", "destaque"] as const;
export type PapelCor = (typeof PAPEIS_COR)[number];

export type Cores = Record<PapelCor, string>;

export type Fontes = {
  titulo: string;
  texto: string;
};

export type Tema = {
  nome: string;
  cores: Cores;
  fontes: Fontes;
};
