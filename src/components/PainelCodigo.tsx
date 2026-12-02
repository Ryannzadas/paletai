"use client";

import { Check, Copy } from "lucide-react";
import { gerarCss, gerarTailwind } from "@/lib/clima/css";
import type { Tema } from "@/lib/clima/tipos";

export type AbaCodigo = "css" | "tailwind";

type Props = {
  tema: Tema;
  aba: AbaCodigo;
  copiado: string | null;
  onTrocarAba: (aba: AbaCodigo) => void;
  onCopiarCodigo: (codigo: string, chave: string) => void;
};

export function PainelCodigo({ tema, aba, copiado, onTrocarAba, onCopiarCodigo }: Props) {
  const codigo = aba === "css" ? gerarCss(tema) : gerarTailwind(tema);
  const chave = aba === "css" ? "codigo-css" : "codigo-tailwind";
  const foiCopiado = copiado === chave;

  return (
    <section
      aria-label="Código CSS e Tailwind"
      className="overflow-hidden rounded-[14px] border border-[var(--ui-border)] bg-[var(--ui-surface)]"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[var(--ui-border)] px-4 py-2.5">
        <div
          role="tablist"
          aria-label="Formato do código"
          className="inline-flex rounded-[7px] border border-[var(--ui-border)] bg-[var(--ui-well)] p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={aba === "css"}
            onClick={() => onTrocarAba("css")}
            className={`cursor-pointer rounded-[5px] px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
              aba === "css"
                ? "bg-[var(--ui-surface)] text-[var(--ui-ink)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                : "text-[var(--ui-muted)] hover:text-[var(--ui-ink)]"
            }`}
          >
            CSS
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={aba === "tailwind"}
            onClick={() => onTrocarAba("tailwind")}
            className={`cursor-pointer rounded-[5px] px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
              aba === "tailwind"
                ? "bg-[var(--ui-surface)] text-[var(--ui-ink)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                : "text-[var(--ui-muted)] hover:text-[var(--ui-ink)]"
            }`}
          >
            Tailwind v4
          </button>
        </div>

        <button
          type="button"
          onClick={() => onCopiarCodigo(codigo, chave)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--ui-border)] bg-[var(--ui-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ui-ink)] transition-colors hover:border-[var(--ui-border-strong)] hover:bg-[var(--ui-well)]"
        >
          {foiCopiado ? (
            <>
              <Check className="h-3.5 w-3.5 text-[var(--ui-ok)]" aria-hidden="true" />
              <span className="text-[var(--ui-ok)]">Copiado</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Copiar código
            </>
          )}
        </button>
      </div>

      <pre
        data-testid="bloco-codigo"
        className="overflow-x-auto bg-[var(--ui-code-bg)] px-4 py-3.5 font-mono text-[11.5px] leading-[1.65] text-[var(--ui-code-ink)]"
      >
        <code>{codigo}</code>
      </pre>
    </section>
  );
}
