"use client";

import { corSobre, razaoContraste } from "@/lib/clima/contraste";
import type { Tema } from "@/lib/clima/tipos";

type Props = {
  tema: Tema;
};

type ItemContraste = {
  rotulo: string;
  razao: number;
};

function statusContraste(razao: number): { texto: string; ok: boolean } {
  if (razao >= 7) return { texto: "✓ AAA", ok: true };
  if (razao >= 4.5) return { texto: "✓ AA", ok: true };
  return { texto: "✗ Baixo", ok: false };
}

export function PainelLeitura({ tema }: Props) {
  const { fundo, texto, principal, destaque } = tema.cores;
  const itens: ItemContraste[] = [
    { rotulo: "Texto / fundo", razao: razaoContraste(texto, fundo) },
    { rotulo: "Botão principal", razao: razaoContraste(corSobre(principal), principal) },
    { rotulo: "Botão destaque", razao: razaoContraste(corSobre(destaque), destaque) },
  ];

  return (
    <section
      aria-label="Leitura e contraste WCAG"
      className="overflow-hidden rounded-[14px] border border-[var(--ui-border)] bg-[var(--ui-surface)]"
    >
      <div className="flex items-center justify-between border-b border-[var(--ui-border)] px-4 py-3">
        <h2 className="text-[13px] font-semibold tracking-[-0.01em] text-[var(--ui-ink)]">
          Leitura e contraste
        </h2>
        <span className="text-xs text-[var(--ui-muted)]">WCAG AA ≥ 4.5:1</span>
      </div>

      <div className="grid grid-cols-3 divide-x divide-[var(--ui-border)]">
        {itens.map((item) => {
          const st = statusContraste(item.razao);
          return (
            <div key={item.rotulo} className="px-3 py-3 sm:px-3.5">
              <div className="mb-1 truncate text-[11px] text-[var(--ui-muted)]">{item.rotulo}</div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-1.5 gap-y-0.5">
                <span className="font-mono text-[13.5px] font-semibold text-[var(--ui-ink)] tabular-nums">
                  {item.razao.toFixed(1)}:1
                </span>
                <span
                  className={`whitespace-nowrap text-[11px] font-semibold ${
                    st.ok ? "text-[var(--ui-ok)]" : "text-[var(--ui-bad)]"
                  }`}
                >
                  {st.texto}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
