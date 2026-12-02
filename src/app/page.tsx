import { EstudioPaletai } from "@/components/EstudioPaletai";
import { queryParaTema } from "@/lib/clima/compartilhar";
import { CLIMAS } from "@/lib/clima/lista";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function HomePage({ searchParams }: Props) {
  const params = await searchParams;
  const compartilhado = queryParaTema(params);

  if (compartilhado) {
    return (
      <EstudioPaletai
        temaInicial={compartilhado}
        origemInicial="compartilhado"
        textoInicial={compartilhado.nome}
      />
    );
  }

  const inicial = CLIMAS.find((c) => c.chave === "cafe-aconchegante") ?? CLIMAS[0];
  return (
    <EstudioPaletai
      temaInicial={inicial.tema}
      origemInicial="lista"
      porqueInicial={inicial.porque}
      textoInicial={inicial.tema.nome}
    />
  );
}
