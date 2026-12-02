import { entenderClima } from "@/lib/clima/entender";
import { pedidoClimaEsquema } from "@/lib/clima/tipos";
import { ipDe } from "@/lib/seguranca";

const NO_STORE = { "cache-control": "no-store" };

export async function POST(request: Request) {
  let corpo: unknown;
  try {
    corpo = await request.json();
  } catch {
    return Response.json({ erro: "Envie um JSON válido." }, { status: 400, headers: NO_STORE });
  }

  const parsed = pedidoClimaEsquema.safeParse(corpo);
  if (!parsed.success) {
    const mensagem = parsed.error.issues[0]?.message ?? "Descrição inválida.";
    return Response.json({ erro: mensagem }, { status: 400, headers: NO_STORE });
  }

  const resultado = await entenderClima(parsed.data.texto, { ip: ipDe(request) });

  if (resultado.limitado) {
    return Response.json(
      { erro: resultado.aviso, origem: resultado.origem, tema: resultado.tema },
      { status: 429, headers: NO_STORE },
    );
  }

  return Response.json(resultado, { status: 200, headers: NO_STORE });
}
