import { corSobre, razaoContraste } from "./contraste";
import { PAPEIS_COR, type PapelCor, type Tema } from "./modelo";

const ROTULO_CURTO: Record<PapelCor, string> = {
  fundo: "01 · FUNDO",
  texto: "02 · TEXTO",
  principal: "03 · PRINCIPAL",
  apoio: "04 · APOIO",
  destaque: "05 · DESTAQUE",
};

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function slugArquivo(nome: string): string {
  const limpo = nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  return limpo || "paleta";
}

/** Gera e baixa uma cartela estilo ficha Pantone (1200×675 PNG) direto no navegador. */
export async function baixarCartaoPng(tema: Tema, escuroUi: boolean): Promise<void> {
  const W = 1200;
  const H = 675;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const bg = escuroUi ? "#09090b" : "#fafafa";
  const surface = escuroUi ? "#111113" : "#ffffff";
  const border = escuroUi ? "#27272a" : "#e4e4e7";
  const ink = escuroUi ? "#fafafa" : "#09090b";
  const muted = escuroUi ? "#a1a1aa" : "#71717a";
  const swatchRing = escuroUi ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.08)";

  // Fundo principal
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Moldura externa sutil
  roundRect(ctx, 24, 24, W - 48, H - 48, 20);
  ctx.fillStyle = surface;
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Cabeçalho da cartela
  const padX = 60;
  // Micro-logo 5 barras
  roundRect(ctx, padX, 58, 36, 26, 6);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 1;
  ctx.stroke();

  PAPEIS_COR.forEach((papel, i) => {
    roundRect(ctx, padX + 4 + i * 6, 62, 4, 18, 2);
    ctx.fillStyle = tema.cores[papel];
    ctx.fill();
  });

  ctx.fillStyle = ink;
  ctx.font = '600 18px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillText("Paletaí", padX + 46, 77);

  // Título do clima
  ctx.fillStyle = ink;
  ctx.font = '700 34px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillText(tema.nome, padX, 134);

  // Metadados (fontes + contraste) alinhados à direita
  const razaoTexto = razaoContraste(tema.cores.texto, tema.cores.fundo);
  const nivel = razaoTexto >= 7 ? "✓ AAA" : razaoTexto >= 4.5 ? "✓ AA" : "✗ Baixo";

  ctx.textAlign = "right";
  ctx.fillStyle = muted;
  ctx.font = '500 14px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(`FONTES  ${tema.fontes.titulo}  +  ${tema.fontes.texto}`, W - padX, 76);

  ctx.fillStyle = ink;
  ctx.font = '600 15px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(`TEXTO / FUNDO  ${razaoTexto.toFixed(1)}:1  ${nivel}`, W - padX, 132);
  ctx.textAlign = "left";

  // Linha divisória
  ctx.strokeStyle = border;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padX, 162);
  ctx.lineTo(W - padX, 162);
  ctx.stroke();

  // 5 fichas estilo Pantone lado a lado
  const gap = 18;
  const totalW = W - padX * 2;
  const cardW = (totalW - gap * 4) / 5;
  const cardY = 190;
  const cardH = 386;

  PAPEIS_COR.forEach((papel, idx) => {
    const x = padX + idx * (cardW + gap);
    const hex = tema.cores[papel];

    // Corpo do cartão da amostra
    roundRect(ctx, x, cardY, cardW, cardH, 14);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.25;
    ctx.stroke();

    // Bloco colorido
    const chipPad = 10;
    const chipH = 264;
    roundRect(ctx, x + chipPad, cardY + chipPad, cardW - chipPad * 2, chipH, 9);
    ctx.fillStyle = hex;
    ctx.fill();
    ctx.strokeStyle = swatchRing;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Contraste sobre a cor (etiqueta discreta no canto da amostra)
    const sobre = corSobre(hex);
    const rSobre = razaoContraste(sobre, hex);
    ctx.fillStyle = sobre;
    ctx.globalAlpha = 0.78;
    ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(`${rSobre.toFixed(1)}:1`, x + chipPad + 12, cardY + chipPad + chipH - 12);
    ctx.globalAlpha = 1;

    // Rótulo do papel
    ctx.fillStyle = muted;
    ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(ROTULO_CURTO[papel], x + 14, cardY + chipPad + chipH + 30);

    // Código hex
    ctx.fillStyle = ink;
    ctx.font = '700 20px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(hex.toUpperCase(), x + 14, cardY + chipPad + chipH + 60);
  });

  // Rodapé discreto
  ctx.fillStyle = muted;
  ctx.font = '500 13px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText("paletai.vercel.app", padX, H - 52);

  ctx.textAlign = "right";
  ctx.fillText("Desenvolvido por Hydra Labs", W - padX, H - 52);
  ctx.textAlign = "left";

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) return;

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `paletai-${slugArquivo(tema.nome)}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
