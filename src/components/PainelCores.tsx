"use client";

import { Check, Lock, Moon, RefreshCw, Sun, Undo2, Unlock } from "lucide-react";
import { ehEscuro } from "@/lib/clima/contraste";
import { PAPEIS_COR, type PapelCor, type Tema } from "@/lib/clima/modelo";

const ROTULOS: Record<PapelCor, { nome: string; dica: string }> = {
  fundo: { nome: "Fundo", dica: "Base da página" },
  texto: { nome: "Texto", dica: "Leitura principal" },
  principal: { nome: "Principal", dica: "Marca e botões" },
  apoio: { nome: "Apoio", dica: "Cards e detalhes" },
  destaque: { nome: "Destaque", dica: "Chamadas e avisos" },
};

type Props = {
  tema: Tema;
  travadas: Partial<Record<PapelCor, boolean>>;
  copiado: string | null;
  podeDesfazer: boolean;
  onCopiarHex: (papel: PapelCor, hex: string) => void;
  onEditarCor: (papel: PapelCor, hex: string) => void;
  onIniciarEdicaoCor: () => void;
  onAlternarTrava: (papel: PapelCor) => void;
  onTrocarDestravadas: () => void;
  onDesfazer: () => void;
  onAlternarClaridade: () => void;
};

export function PainelCores({
  tema,
  travadas,
  copiado,
  podeDesfazer,
  onCopiarHex,
  onEditarCor,
  onIniciarEdicaoCor,
  onAlternarTrava,
  onTrocarDestravadas,
  onDesfazer,
  onAlternarClaridade,
}: Props) {
  const totalTravadas = PAPEIS_COR.filter((p) => travadas[p]).length;
  const todasTravadas = totalTravadas === PAPEIS_COR.length;
  const escuro = ehEscuro(tema);

  return (
    <section
      aria-label="Paleta de 5 cores"
      className="overflow-hidden rounded-[14px] border border-[var(--ui-border)] bg-[var(--ui-surface)]"
    >
      <div className="flex items-center justify-between border-b border-[var(--ui-border)] px-4 py-3">
        <h2 className="text-[13px] font-semibold tracking-[-0.01em] text-[var(--ui-ink)]">
          Paleta de 5 cores
        </h2>
        <span className="text-xs text-[var(--ui-muted)] tabular-nums">
          {totalTravadas === 0
            ? "Nenhuma travada"
            : totalTravadas === 1
              ? "1 travada"
              : `${totalTravadas} travadas`}
        </span>
      </div>

      <div className="divide-y divide-[var(--ui-border-subtle)]">
        {PAPEIS_COR.map((papel) => {
          const hex = tema.cores[papel];
          const travada = Boolean(travadas[papel]);
          const foiCopiada = copiado === `hex-${papel}`;
          const info = ROTULOS[papel];

          return (
            <div
              key={papel}
              data-testid={`swatch-${papel}`}
              className="grid grid-cols-[40px_1fr_auto_auto] items-center gap-3 px-4 py-2.5 transition-colors hover:bg-[var(--ui-surface-subtle)]"
            >
              <label
                title={`Ajustar cor ${info.nome}`}
                className="relative block h-9 w-10 cursor-pointer rounded-lg shadow-[inset_0_0_0_1px_var(--ui-swatch-ring)] transition-transform duration-150 hover:scale-105 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--ui-ink)]"
                style={{ backgroundColor: hex }}
              >
                <span className="sr-only">Ajustar cor {info.nome}</span>
                <input
                  type="color"
                  value={hex}
                  data-testid={`picker-${papel}`}
                  onPointerDown={onIniciarEdicaoCor}
                  onFocus={onIniciarEdicaoCor}
                  onChange={(e) => onEditarCor(papel, e.target.value.toLowerCase())}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
              </label>

              <div className="min-w-0">
                <div className="text-[13px] font-medium leading-tight text-[var(--ui-ink)]">
                  {info.nome}
                </div>
                <div className="truncate text-[11.5px] text-[var(--ui-muted)]">{info.dica}</div>
              </div>

              <button
                type="button"
                onClick={() => onCopiarHex(papel, hex)}
                data-testid={`hex-${papel}`}
                title={`Copiar ${hex}`}
                className="inline-flex min-w-[78px] cursor-pointer items-center justify-center gap-1 rounded-md border border-transparent bg-[var(--ui-well)] px-2 py-1 font-mono text-xs text-[var(--ui-ink)] transition-colors hover:border-[var(--ui-border-strong)]"
              >
                {foiCopiada ? (
                  <>
                    <Check className="h-3 w-3 text-[var(--ui-ok)]" aria-hidden="true" />
                    <span className="font-sans text-[11px] font-medium text-[var(--ui-ok)]">Copiado</span>
                  </>
                ) : (
                  hex
                )}
              </button>

              <button
                type="button"
                onClick={() => onAlternarTrava(papel)}
                data-testid={`lock-${papel}`}
                aria-pressed={travada}
                aria-label={travada ? `Destravar cor ${info.nome}` : `Travar cor ${info.nome}`}
                title={travada ? "Cor travada — clique para destravar" : "Travar esta cor"}
                className={`grid h-[30px] w-[30px] cursor-pointer place-items-center rounded-[7px] border transition-colors ${
                  travada
                    ? "border-[var(--ui-ink)] bg-[var(--ui-ink)] text-[var(--ui-on-ink)] hover:bg-[var(--ui-ink-hover)]"
                    : "border-[var(--ui-border)] bg-[var(--ui-surface)] text-[var(--ui-muted)] hover:border-[var(--ui-border-strong)] hover:text-[var(--ui-ink)]"
                }`}
              >
                {travada ? (
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--ui-border)] bg-[var(--ui-surface-subtle)] px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onTrocarDestravadas}
            disabled={todasTravadas}
            title="Trocar cores destravadas (atalho: Espaço)"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--ui-border)] bg-[var(--ui-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--ui-ink)] transition-colors hover:border-[var(--ui-border-strong)] hover:bg-[var(--ui-well)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Trocar as destravadas
          </button>

          <button
            type="button"
            onClick={onDesfazer}
            disabled={!podeDesfazer}
            data-testid="btn-desfazer"
            aria-label="Desfazer última alteração"
            title="Desfazer (Ctrl+Z)"
            className="grid h-[30px] w-[30px] cursor-pointer place-items-center rounded-lg border border-[var(--ui-border)] bg-[var(--ui-surface)] text-[var(--ui-ink)] transition-colors hover:border-[var(--ui-border-strong)] hover:bg-[var(--ui-well)] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={onAlternarClaridade}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--ui-border)] bg-[var(--ui-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--ui-ink)] transition-colors hover:border-[var(--ui-border-strong)] hover:bg-[var(--ui-well)]"
        >
          {escuro ? (
            <>
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              Clarear paleta
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              Escurecer paleta
            </>
          )}
        </button>
      </div>

      <div className="hidden items-center justify-between border-t border-[var(--ui-border-subtle)] bg-[var(--ui-surface)] px-4 py-1.5 text-[11px] text-[var(--ui-subtle)] sm:flex">
        <span>Clique na cor para ajustar o tom</span>
        <span className="font-mono">Espaço varia · Ctrl+Z desfaz</span>
      </div>
    </section>
  );
}
