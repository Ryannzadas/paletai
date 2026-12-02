"use client";

import type { CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { temaParaVariaveis } from "@/lib/clima/css";
import type { Tema } from "@/lib/clima/tipos";

export type VistaPrevia = "site" | "app";
export type OrigemVisual = "lista" | "cache" | "ia" | "padrao" | "compartilhado" | "personalizado";

const ROTULO_ORIGEM: Record<OrigemVisual, string> = {
  lista: "Lista curada",
  cache: "Em cache",
  ia: "Gerado por IA",
  padrao: "Padrão",
  compartilhado: "Link compartilhado",
  personalizado: "Personalizado",
};

type Props = {
  tema: Tema;
  origem: OrigemVisual;
  vista: VistaPrevia;
  onTrocarVista: (vista: VistaPrevia) => void;
};

export function PreviaPalco({ tema, origem, vista, onTrocarVista }: Props) {
  const variaveis = temaParaVariaveis(tema) as CSSProperties;

  return (
    <section
      aria-label="Página de exemplo ao vivo"
      className="overflow-hidden rounded-2xl border border-[var(--ui-border)] bg-[var(--ui-surface)] lg:sticky lg:top-[72px]"
    >
      {/* Barra superior neutra do palco */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--ui-border)] px-4 py-3 sm:px-[18px]">
        <div className="flex min-w-0 items-center gap-2.5">
          <AnimatePresence mode="wait" initial={false}>
            <motion.h2
              key={tema.nome}
              initial={{ opacity: 0, filter: "blur(4px)", y: 3 }}
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              exit={{ opacity: 0, filter: "blur(4px)", y: -3 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              data-testid="titulo-tema"
              className="truncate text-sm font-semibold tracking-[-0.015em] text-[var(--ui-ink)]"
            >
              {tema.nome}
            </motion.h2>
          </AnimatePresence>
          <span
            data-testid="origem-tema"
            className="shrink-0 border-l border-[var(--ui-border)] pl-2.5 text-xs text-[var(--ui-muted)]"
          >
            {ROTULO_ORIGEM[origem]}
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Tipo de prévia"
          className="relative inline-flex rounded-lg border border-[var(--ui-border)] bg-[var(--ui-well)] p-[3px]"
        >
          {(["site", "app"] as const).map((item) => {
            const ativo = vista === item;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={ativo}
                onClick={() => onTrocarVista(item)}
                className={`relative z-10 cursor-pointer rounded-md px-3.5 py-1 text-[12.5px] font-medium transition-colors ${
                  ativo ? "text-[var(--ui-ink)]" : "text-[var(--ui-muted)] hover:text-[var(--ui-ink)]"
                }`}
              >
                {ativo && (
                  <motion.span
                    layoutId="paletai-vista-thumb"
                    transition={{ type: "spring", stiffness: 460, damping: 36 }}
                    className="absolute inset-0 -z-10 rounded-md bg-[var(--ui-surface)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
                  />
                )}
                {item === "site" ? "Site" : "App"}
              </button>
            );
          })}
        </div>
      </div>

      {/* Palco recuado */}
      <div className="bg-[var(--ui-well)] p-3 sm:p-5">
        <AnimatePresence mode="wait" initial={false}>
          {vista === "site" ? (
            <motion.div
              key="vista-site"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              style={variaveis}
              data-testid="previa-site"
              className="overflow-hidden rounded-xl border border-[var(--ui-preview-ring)] shadow-[0_1px_3px_rgba(0,0,0,0.06),0_12px_32px_-12px_rgba(0,0,0,0.16)] transition-colors duration-300"
            >
              <div
                style={{
                  backgroundColor: "var(--fundo)",
                  color: "var(--tinta)",
                  fontFamily: "var(--fonte-texto)",
                  borderColor: "var(--linha)",
                }}
              >
                {/* Topo da página de exemplo */}
                <div
                  className="flex items-center justify-between gap-4 border-b px-5 py-4 sm:px-7"
                  style={{ borderColor: "var(--linha)" }}
                >
                  <div
                    className="text-lg font-bold tracking-[-0.02em] sm:text-[19px]"
                    style={{ fontFamily: "var(--fonte-titulo)" }}
                  >
                    Estúdio Aurora
                  </div>
                  <div
                    className="hidden items-center gap-5 text-[13px] sm:flex"
                    style={{ color: "var(--suave)" }}
                  >
                    <span>Catálogo</span>
                    <span>Sobre</span>
                    <span>Contato</span>
                  </div>
                  <span
                    className="rounded-lg px-3.5 py-2 text-xs font-bold"
                    style={{
                      backgroundColor: "var(--cor-principal)",
                      color: "var(--sobre-principal)",
                    }}
                  >
                    Começar agora
                  </span>
                </div>

                {/* Destaque principal */}
                <div className="max-w-[600px] px-5 pt-9 pb-8 sm:px-7 sm:pt-10 sm:pb-9">
                  <span
                    className="mb-2.5 inline-block text-[11.5px] font-bold tracking-[0.08em] uppercase"
                    style={{ color: "var(--destaque)" }}
                  >
                    Identidade pronta para testar
                  </span>
                  <h3
                    className="mb-3.5 text-[28px] leading-[1.1] font-bold tracking-[-0.025em] sm:text-[36px]"
                    style={{ fontFamily: "var(--fonte-titulo)" }}
                  >
                    O clima certo muda a primeira impressão do produto.
                  </h3>
                  <p
                    className="mb-5 text-[14.5px] leading-[1.6] sm:text-[15px]"
                    style={{ color: "var(--suave)" }}
                  >
                    Veja como título, corpo de texto, cartões de apoio e botões se comportam juntos antes de colar o tema no seu projeto.
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    <span
                      className="rounded-[9px] px-5 py-2.5 text-[13.5px] font-bold"
                      style={{
                        backgroundColor: "var(--cor-principal)",
                        color: "var(--sobre-principal)",
                      }}
                    >
                      Ação principal
                    </span>
                    <span
                      className="rounded-[9px] border px-4 py-2.5 text-[13.5px] font-semibold"
                      style={{
                        backgroundColor: "var(--apoio)",
                        color: "var(--tinta)",
                        borderColor: "var(--linha)",
                      }}
                    >
                      Explorar detalhes
                    </span>
                  </div>
                </div>

                {/* 3 Cards */}
                <div className="grid grid-cols-1 gap-3.5 px-5 pb-7 sm:grid-cols-3 sm:px-7">
                  {[
                    {
                      titulo: "Contraste real",
                      texto: "Texto e superfícies calibrados automaticamente para leitura confortável.",
                    },
                    {
                      titulo: "Fontes pareadas",
                      texto: "Título expressivo equilibrado com corpo legível em português.",
                    },
                    {
                      titulo: "Pronto pro código",
                      texto: "Leve variáveis CSS ou tema do Tailwind v4 com um clique.",
                    },
                  ].map((card) => (
                    <div
                      key={card.titulo}
                      className="rounded-[10px] border p-4"
                      style={{
                        backgroundColor: "var(--apoio)",
                        borderColor: "var(--linha)",
                      }}
                    >
                      <div
                        className="mb-3 h-1.5 w-6 rounded-full"
                        style={{ backgroundColor: "var(--destaque)" }}
                        aria-hidden="true"
                      />
                      <h4
                        className="mb-1.5 text-base font-bold"
                        style={{ fontFamily: "var(--fonte-titulo)" }}
                      >
                        {card.titulo}
                      </h4>
                      <p className="text-[12.5px] leading-[1.5]" style={{ color: "var(--suave)" }}>
                        {card.texto}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Faixa final */}
                <div className="px-5 pb-7 sm:px-7">
                  <div
                    className="flex flex-col items-start justify-between gap-4 rounded-[11px] px-5 py-5 sm:flex-row sm:items-center sm:px-6"
                    style={{
                      backgroundColor: "var(--cor-principal)",
                      color: "var(--sobre-principal)",
                    }}
                  >
                    <div>
                      <h4
                        className="mb-1 text-lg font-bold sm:text-xl"
                        style={{ fontFamily: "var(--fonte-titulo)" }}
                      >
                        Gostou dessa combinação?
                      </h4>
                      <p className="text-[13px] opacity-90">
                        Trave as cores certas, troque as restantes ou compartilhe o link com o time.
                      </p>
                    </div>
                    <span
                      className="shrink-0 rounded-lg px-4 py-2.5 text-[13px] font-bold"
                      style={{
                        backgroundColor: "var(--destaque)",
                        color: "var(--sobre-destaque)",
                      }}
                    >
                      Usar paleta
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="vista-app"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              data-testid="previa-app"
              className="flex justify-center py-3 sm:py-5"
            >
              <div
                style={{
                  ...variaveis,
                  backgroundColor: "var(--fundo)",
                  color: "var(--tinta)",
                  fontFamily: "var(--fonte-texto)",
                }}
                className="w-full max-w-[340px] overflow-hidden rounded-[28px] border-[6px] border-[var(--ui-phone-bezel)] ring-1 ring-[var(--ui-border-strong)] shadow-[0_20px_44px_-16px_rgba(0,0,0,0.4)] transition-colors duration-300"
              >
                <div className="mx-auto mb-2 h-[18px] w-24 rounded-b-xl bg-[var(--ui-phone-bezel)]" aria-hidden="true" />
                <div className="px-[18px] pt-2 pb-5">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <div className="text-[11px]" style={{ color: "var(--suave)" }}>
                        Olá, visitante
                      </div>
                      <div
                        className="text-xl font-bold tracking-[-0.02em]"
                        style={{ fontFamily: "var(--fonte-titulo)" }}
                      >
                        Estúdio Aurora
                      </div>
                    </div>
                    <div
                      className="grid h-8 w-8 place-items-center rounded-full text-xs font-bold"
                      style={{
                        backgroundColor: "var(--destaque)",
                        color: "var(--sobre-destaque)",
                      }}
                    >
                      EA
                    </div>
                  </div>

                  {/* Card em destaque no App */}
                  <div
                    className="mb-4 rounded-[14px] p-4"
                    style={{
                      backgroundColor: "var(--cor-principal)",
                      color: "var(--sobre-principal)",
                    }}
                  >
                    <div className="mb-1 text-[11px] opacity-85">Destaque da semana</div>
                    <div
                      className="mb-2.5 text-xl font-bold"
                      style={{ fontFamily: "var(--fonte-titulo)" }}
                    >
                      Nova coleção pronta
                    </div>
                    <span
                      className="inline-block rounded-lg px-3.5 py-1.5 text-xs font-bold"
                      style={{
                        backgroundColor: "var(--destaque)",
                        color: "var(--sobre-destaque)",
                      }}
                    >
                      Abrir agora
                    </span>
                  </div>

                  {/* Lista no App */}
                  <div className="mb-4 flex flex-col gap-2.5">
                    {[
                      { titulo: "Plano Essencial", sub: "Entrega rápida · 12 itens", valor: "Ativo" },
                      { titulo: "Seleção da Casa", sub: "Curadoria atualizada hoje", valor: "Novo" },
                      { titulo: "Atendimento Direto", sub: "Resposta em minutos", valor: "24h" },
                    ].map((item) => (
                      <div
                        key={item.titulo}
                        className="flex items-center justify-between rounded-xl border px-3.5 py-3"
                        style={{
                          backgroundColor: "var(--apoio)",
                          borderColor: "var(--linha)",
                        }}
                      >
                        <div>
                          <div className="text-[13.5px] font-bold">{item.titulo}</div>
                          <div className="text-[11.5px]" style={{ color: "var(--suave)" }}>
                            {item.sub}
                          </div>
                        </div>
                        <span
                          className="text-xs font-bold"
                          style={{ color: "var(--destaque)" }}
                        >
                          {item.valor}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Botão principal no App */}
                  <div
                    className="w-full rounded-[11px] py-3 text-center text-[13.5px] font-bold"
                    style={{
                      backgroundColor: "var(--cor-principal)",
                      color: "var(--sobre-principal)",
                    }}
                  >
                    Confirmar escolha
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
