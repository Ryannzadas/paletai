"use client";

import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, Copy, Download, Link2, Loader2, Moon, Shuffle, Sun } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { baixarCartaoPng } from "@/lib/clima/cartaoPng";
import { temaParaQuery } from "@/lib/clima/url";
import { clarear, ehEscuro, escurecer } from "@/lib/clima/contraste";
import { gerarCss, gerarTailwind, linkFontes } from "@/lib/clima/css";
import { proximoPar } from "@/lib/clima/fontes";
import { SUGESTOES, variarDestravadas } from "@/lib/clima/lista";
import { PAPEIS_COR, type PapelCor, type Tema } from "@/lib/clima/modelo";
import { type AbaCodigo, PainelCodigo } from "./PainelCodigo";
import { PainelCores } from "./PainelCores";
import { PainelLeitura } from "./PainelLeitura";
import { type OrigemVisual, PreviaPalco, type VistaPrevia } from "./PreviaPalco";

type Props = {
  temaInicial: Tema;
  origemInicial: OrigemVisual;
  porqueInicial?: string;
  textoInicial: string;
};

type RespostaApi = {
  origem?: "lista" | "cache" | "ia" | "padrao";
  tema?: Tema;
  porque?: string;
  aviso?: string;
  erro?: string;
};

type EstadoHistorico = {
  tema: Tema;
  origem: OrigemVisual;
  porque?: string;
};

const MAX_HISTORICO = 25;

function uiEstaEscura(): boolean {
  const atual = document.documentElement.dataset.uiTheme;
  return (
    atual === "dark" ||
    (atual !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches)
  );
}

export function EstudioPaletai({ temaInicial, origemInicial, porqueInicial, textoInicial }: Props) {
  const [entrada, setEntrada] = useState(textoInicial);
  const [tema, setTema] = useState<Tema>(temaInicial);
  const [origem, setOrigem] = useState<OrigemVisual>(origemInicial);
  const [porque, setPorque] = useState<string | undefined>(
    origemInicial === "lista" ? porqueInicial : undefined,
  );
  const [historico, setHistorico] = useState<EstadoHistorico[]>([]);
  const [travadas, setTravadas] = useState<Partial<Record<PapelCor, boolean>>>({});
  const [semente, setSemente] = useState(0);
  const [vista, setVista] = useState<VistaPrevia>("site");
  const [abaCodigo, setAbaCodigo] = useState<AbaCodigo>("css");
  const [carregando, setCarregando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [copiado, setCopiado] = useState<string | null>(null);

  const timerCopia = useRef<ReturnType<typeof setTimeout> | null>(null);
  const editandoCorRef = useRef(false);

  const salvarNoHistorico = useCallback((snapshot: EstadoHistorico) => {
    setHistorico((atual) => [...atual.slice(-(MAX_HISTORICO - 1)), snapshot]);
  }, []);

  const copiar = useCallback(async (texto: string, chave: string) => {
    try {
      await navigator.clipboard.writeText(texto);
    } catch {
      const area = document.createElement("textarea");
      area.value = texto;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
    }
    setCopiado(chave);
    if (timerCopia.current) clearTimeout(timerCopia.current);
    timerCopia.current = setTimeout(() => setCopiado(null), 2000);
  }, []);

  const gerarClima = useCallback(async (textoBruto: string) => {
    const limpo = textoBruto.trim();
    if (!limpo) {
      setAviso("Descreva um clima para gerar a paleta.");
      return;
    }

    setCarregando(true);
    setAviso(null);
    try {
      const res = await fetch("/api/clima", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texto: limpo }),
      });
      const dados = (await res.json()) as RespostaApi;

      if (!res.ok) {
        setAviso(dados.erro ?? "Não foi possível gerar agora. Tente novamente.");
        if (dados.tema) {
          setTema(dados.tema);
          setOrigem(dados.origem ?? "padrao");
          setPorque(undefined);
        }
        return;
      }

      if (dados.tema) {
        salvarNoHistorico({ tema, origem, porque });
        setTema(dados.tema);
        const novaOrigem = dados.origem ?? "padrao";
        setOrigem(novaOrigem);
        // Frase explicativa só aparece para os climas escritos à mão da lista.
        setPorque(novaOrigem === "lista" ? dados.porque : undefined);
        setTravadas({});
        setSemente(0);
        if (dados.aviso) setAviso(dados.aviso);
      }
    } catch {
      setAviso("Sem conexão com o servidor. Tente novamente em instantes.");
    } finally {
      setCarregando(false);
    }
  }, [origem, porque, salvarNoHistorico, tema]);

  const aoEnviar = (e: FormEvent) => {
    e.preventDefault();
    void gerarClima(entrada);
  };

  const aoClicarSugestao = (sugestao: string) => {
    setEntrada(sugestao);
    void gerarClima(sugestao);
  };

  const alternarTrava = (papel: PapelCor) => {
    setTravadas((atual) => ({ ...atual, [papel]: !atual[papel] }));
  };

  const trocarDestravadas = useCallback(() => {
    if (PAPEIS_COR.every((p) => travadas[p])) return;
    salvarNoHistorico({ tema, origem, porque });
    const proxima = semente + 1;
    setSemente(proxima);
    setTema((atual) => variarDestravadas(atual, travadas, proxima));
    setOrigem("personalizado");
    setPorque(undefined);
    setAviso(null);
  }, [origem, porque, salvarNoHistorico, semente, tema, travadas]);

  const iniciarEdicaoCor = useCallback(() => {
    editandoCorRef.current = false;
  }, []);

  const editarCor = useCallback(
    (papel: PapelCor, novaCor: string) => {
      if (!/^#[0-9a-f]{6}$/i.test(novaCor)) return;
      if (!editandoCorRef.current) {
        salvarNoHistorico({ tema, origem, porque });
        editandoCorRef.current = true;
      }
      setTema((atual) => ({
        ...atual,
        cores: { ...atual.cores, [papel]: novaCor.toLowerCase() },
      }));
      setOrigem("personalizado");
      setPorque(undefined);
      setAviso(null);
    },
    [origem, porque, salvarNoHistorico, tema],
  );

  const desfazer = useCallback(() => {
    setHistorico((atual) => {
      if (atual.length === 0) return atual;
      const anterior = atual[atual.length - 1];
      setTema(anterior.tema);
      setOrigem(anterior.origem);
      setPorque(anterior.porque);
      setAviso(null);
      editandoCorRef.current = false;
      return atual.slice(0, -1);
    });
  }, []);

  const alternarClaridade = () => {
    salvarNoHistorico({ tema, origem, porque });
    setTema((atual) => (ehEscuro(atual) ? clarear(atual) : escurecer(atual)));
    setOrigem("personalizado");
    setPorque(undefined);
    setAviso(null);
  };

  const trocarParFontes = () => {
    salvarNoHistorico({ tema, origem, porque });
    setTema((atual) => ({ ...atual, fontes: proximoPar(atual.fontes) }));
    setOrigem("personalizado");
    setPorque(undefined);
    setAviso(null);
  };

  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement | null;
      const tag = alvo?.tagName;
      const ehCampoTexto =
        tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || alvo?.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !e.shiftKey) {
        if (ehCampoTexto) return;
        if (historico.length > 0) {
          e.preventDefault();
          desfazer();
        }
        return;
      }

      if (e.code === "Space" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (ehCampoTexto || tag === "BUTTON" || tag === "A") return;
        e.preventDefault();
        trocarDestravadas();
      }
    };

    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [desfazer, historico.length, trocarDestravadas]);

  const compartilharLink = () => {
    const query = temaParaQuery(tema);
    const url = `${window.location.origin}/?${query}`;
    window.history.replaceState(null, "", `?${query}`);
    void copiar(url, "link");
  };

  const baixarPng = () => {
    void baixarCartaoPng(tema, uiEstaEscura());
  };

  const alternarTemaSite = () => {
    const proximo = uiEstaEscura() ? "light" : "dark";
    document.documentElement.dataset.uiTheme = proximo;
    document.cookie = `paletai-tema=${proximo}; path=/; max-age=31536000; samesite=lax`;
  };

  const urlFontesAtuais = linkFontes(tema);

  return (
    <MotionConfig reducedMotion="user">
      {/* Carrega as fontes do Google Fonts do tema ativo (React 19 eleva o <link> para o <head>) */}
      <link rel="stylesheet" href={urlFontesAtuais} precedence="paletai-fonts" />

      <div className="flex min-h-dvh flex-col">
        {/* Barra superior neutra */}
        <header className="sticky top-0 z-20 border-b border-[var(--ui-border)] bg-[var(--ui-bg-glass)] backdrop-blur-md">
          <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-[var(--ui-ink)] no-underline"
              aria-label="Paletaí — Início"
            >
              <span
                aria-hidden="true"
                className="flex h-5 items-stretch gap-0.5 rounded-md border border-[var(--ui-border)] bg-[var(--ui-surface)] p-0.5"
              >
                <span
                  className="w-1 rounded-[2px] border border-[var(--ui-swatch-ring)] transition-colors duration-300"
                  style={{ backgroundColor: tema.cores.fundo }}
                />
                <span
                  className="w-1 rounded-[2px] transition-colors duration-300"
                  style={{ backgroundColor: tema.cores.texto }}
                />
                <span
                  className="w-1 rounded-[2px] transition-colors duration-300"
                  style={{ backgroundColor: tema.cores.principal }}
                />
                <span
                  className="w-1 rounded-[2px] transition-colors duration-300"
                  style={{ backgroundColor: tema.cores.apoio }}
                />
                <span
                  className="w-1 rounded-[2px] transition-colors duration-300"
                  style={{ backgroundColor: tema.cores.destaque }}
                />
              </span>
              <span className="text-[15px] font-semibold tracking-[-0.02em]">Paletaí</span>
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={alternarTemaSite}
                data-testid="toggle-tema-site"
                aria-label="Alternar tema claro ou escuro do site"
                title="Alternar tema do site (claro / escuro)"
                className="grid h-[34px] w-[34px] cursor-pointer place-items-center rounded-lg border border-[var(--ui-border)] bg-[var(--ui-surface)] text-[var(--ui-ink)] transition-colors hover:border-[var(--ui-border-strong)] hover:bg-[var(--ui-well)]"
              >
                <Moon className="selo-claro h-4 w-4" aria-hidden="true" />
                <Sun className="selo-escuro h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => void copiar(gerarCss(tema), "top-css")}
                className="hidden cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--ui-border)] bg-[var(--ui-surface)] px-3 py-1.5 text-[13px] font-medium text-[var(--ui-ink)] transition-colors hover:border-[var(--ui-border-strong)] hover:bg-[var(--ui-well)] md:inline-flex"
              >
                {copiado === "top-css" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--ui-ok)]" aria-hidden="true" />
                    <span className="text-[var(--ui-ok)]">CSS copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copiar CSS
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => void copiar(gerarTailwind(tema), "top-tailwind")}
                className="hidden cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--ui-border)] bg-[var(--ui-surface)] px-3 py-1.5 text-[13px] font-medium text-[var(--ui-ink)] transition-colors hover:border-[var(--ui-border-strong)] hover:bg-[var(--ui-well)] md:inline-flex"
              >
                {copiado === "top-tailwind" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--ui-ok)]" aria-hidden="true" />
                    <span className="text-[var(--ui-ok)]">Tailwind copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copiar Tailwind
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={baixarPng}
                data-testid="btn-baixar-png"
                title="Baixar cartela da paleta em PNG"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--ui-border)] bg-[var(--ui-surface)] px-2.5 py-1.5 text-[13px] font-medium text-[var(--ui-ink)] transition-colors hover:border-[var(--ui-border-strong)] hover:bg-[var(--ui-well)] sm:px-3"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Baixar PNG</span>
              </button>

              <button
                type="button"
                onClick={compartilharLink}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--ui-ink)] bg-[var(--ui-ink)] px-3 py-1.5 text-[13px] font-medium text-[var(--ui-on-ink)] transition-colors hover:bg-[var(--ui-ink-hover)]"
              >
                {copiado === "link" ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Link copiado
                  </>
                ) : (
                  <>
                    <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Copiar link
                  </>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Conteúdo principal */}
        <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 pt-7 pb-12 sm:px-6">
          {/* Hero + Composer (Transitions.dev) */}
          <section className="mx-auto mb-7 max-w-[780px] text-center">
            <h1 className="mb-4 text-balance text-[24px] leading-[1.16] font-semibold tracking-[-0.03em] text-[var(--ui-ink)] sm:text-[34px]">
              Descreva o clima do site.{" "}
              <span className="font-medium text-[var(--ui-muted)]">
                Leve paleta, fontes e código.
              </span>
            </h1>

            <form
              onSubmit={aoEnviar}
              className="rounded-2xl border border-[var(--ui-border)] bg-[var(--ui-surface)] px-3.5 pt-3 pb-2.5 text-left shadow-[var(--ui-shadow-composer)]"
            >
              <div className="flex items-center gap-2.5">
                <label htmlFor="campo-clima" className="sr-only">
                  Descreva o clima do site
                </label>
                <input
                  id="campo-clima"
                  name="clima"
                  type="text"
                  maxLength={120}
                  value={entrada}
                  onChange={(e) => setEntrada(e.target.value)}
                  placeholder="Ex.: café aconchegante, startup futurista, pizzaria italiana chique..."
                  className="min-w-0 flex-1 bg-transparent px-0.5 py-1 text-[15px] text-[var(--ui-ink)] outline-none placeholder:text-[var(--ui-subtle)]"
                />
                <button
                  type="submit"
                  disabled={carregando}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--ui-ink)] bg-[var(--ui-ink)] px-3.5 py-2 text-[13px] font-medium text-[var(--ui-on-ink)] transition-colors hover:bg-[var(--ui-ink-hover)] disabled:cursor-wait disabled:opacity-65"
                >
                  {carregando && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                  {carregando ? "Gerando..." : "Gerar clima"}
                </button>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-[var(--ui-border-subtle)] pt-2.5">
                <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
                  <span className="text-[11px] font-medium tracking-[0.02em] text-[var(--ui-subtle)]">
                    Sugestões:
                  </span>
                  {SUGESTOES.map((sugestao) => {
                    const ativa =
                      tema.nome.toLowerCase() === sugestao.toLowerCase() && origem === "lista";
                    return (
                      <button
                        key={sugestao}
                        type="button"
                        onClick={() => aoClicarSugestao(sugestao)}
                        className={`cursor-pointer border-b py-0.5 text-[12.5px] transition-colors ${
                          ativa
                            ? "border-[var(--ui-ink)] font-medium text-[var(--ui-ink)]"
                            : "border-transparent text-[var(--ui-muted)] hover:border-[var(--ui-ink)] hover:text-[var(--ui-ink)]"
                        }`}
                      >
                        {sugestao}
                      </button>
                    );
                  })}
                </div>
                <span className="font-mono text-[11px] text-[var(--ui-subtle)] tabular-nums">
                  {entrada.length}/120
                </span>
              </div>
            </form>

            <AnimatePresence>
              {aviso && (
                <motion.p
                  role="status"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="mt-2.5 text-left text-xs font-medium text-[var(--ui-warn)]"
                >
                  {aviso}
                </motion.p>
              )}
            </AnimatePresence>
          </section>

          {/* Bancada em 2 colunas (21st.dev inspetor + palco) */}
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[430px_minmax(0,1fr)]">
            {/* Coluna esquerda: Inspetor */}
            <div className="flex flex-col gap-3.5">
              <PainelCores
                tema={tema}
                travadas={travadas}
                copiado={copiado}
                podeDesfazer={historico.length > 0}
                onCopiarHex={(papel, hex) => void copiar(hex, `hex-${papel}`)}
                onEditarCor={editarCor}
                onIniciarEdicaoCor={iniciarEdicaoCor}
                onAlternarTrava={alternarTrava}
                onTrocarDestravadas={trocarDestravadas}
                onDesfazer={desfazer}
                onAlternarClaridade={alternarClaridade}
              />

              {/* Painel de Fontes */}
              <section
                aria-label="Par de fontes"
                className="overflow-hidden rounded-[14px] border border-[var(--ui-border)] bg-[var(--ui-surface)]"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[var(--ui-border)] px-4 py-3">
                  <h2 className="text-[13px] font-semibold tracking-[-0.01em] text-[var(--ui-ink)]">
                    Par de fontes
                  </h2>
                  <button
                    type="button"
                    onClick={trocarParFontes}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--ui-border)] bg-[var(--ui-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ui-ink)] transition-colors hover:border-[var(--ui-border-strong)] hover:bg-[var(--ui-well)]"
                  >
                    <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                    Outro par de fontes
                  </button>
                </div>

                <div className="grid grid-cols-2 divide-x divide-[var(--ui-border)]">
                  <div className="px-4 py-3.5">
                    <div className="mb-1 flex items-center justify-between gap-2 text-[11px] text-[var(--ui-muted)]">
                      <span>Título</span>
                      <span
                        data-testid="fonte-titulo-nome"
                        className="truncate font-mono text-[10.5px] text-[var(--ui-ink)]"
                      >
                        {tema.fontes.titulo}
                      </span>
                    </div>
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={tema.fontes.titulo}
                        initial={{ opacity: 0, filter: "blur(3px)" }}
                        animate={{ opacity: 1, filter: "blur(0px)" }}
                        exit={{ opacity: 0, filter: "blur(3px)" }}
                        transition={{ duration: 0.18 }}
                        className="text-[21px] leading-[1.2] font-bold text-[var(--ui-ink)]"
                        style={{ fontFamily: `"${tema.fontes.titulo}", system-ui, sans-serif` }}
                      >
                        Aa Bb Cc
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  <div className="px-4 py-3.5">
                    <div className="mb-1 flex items-center justify-between gap-2 text-[11px] text-[var(--ui-muted)]">
                      <span>Texto</span>
                      <span
                        data-testid="fonte-texto-nome"
                        className="truncate font-mono text-[10.5px] text-[var(--ui-ink)]"
                      >
                        {tema.fontes.texto}
                      </span>
                    </div>
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={tema.fontes.texto}
                        initial={{ opacity: 0, filter: "blur(3px)" }}
                        animate={{ opacity: 1, filter: "blur(0px)" }}
                        exit={{ opacity: 0, filter: "blur(3px)" }}
                        transition={{ duration: 0.18 }}
                        className="mt-1 text-[14px] leading-[1.4] text-[var(--ui-ink)]"
                        style={{ fontFamily: `"${tema.fontes.texto}", system-ui, sans-serif` }}
                      >
                        Leitura clara em português com acentos.
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </section>

              <PainelLeitura tema={tema} />

              {/* Explicação editorial: exibida SOMENTE para climas escritos à mão da lista */}
              {origem === "lista" && porque && (
                <aside
                  data-testid="nota-porque"
                  className="rounded-xl border border-[var(--ui-border)] bg-[var(--ui-surface)] px-4 py-3 text-[12.5px] leading-[1.5] text-[var(--ui-muted)]"
                >
                  <strong className="font-semibold text-[var(--ui-ink)]">Por que funciona:</strong>{" "}
                  {porque}
                </aside>
              )}

              <PainelCodigo
                tema={tema}
                aba={abaCodigo}
                copiado={copiado}
                onTrocarAba={setAbaCodigo}
                onCopiarCodigo={(codigo, chave) => void copiar(codigo, chave)}
              />
            </div>

            {/* Coluna direita: Palco ao vivo */}
            <PreviaPalco tema={tema} origem={origem} vista={vista} onTrocarVista={setVista} />
          </div>
        </main>

        {/* Rodapé discreto + Selo Hydra Labs */}
        <footer className="mt-auto border-t border-[var(--ui-border)]">
          <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-4 px-4 py-5 text-xs text-[var(--ui-muted)] sm:flex-row sm:px-6">
            <span>Contraste ajustado automaticamente em código · Fontes via Google Fonts</span>
            <a
              href="https://hydra-labs-studio.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center opacity-75 transition-opacity hover:opacity-100"
              aria-label="Desenvolvido por Hydra Labs"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/hydra-labs-selo-claro.svg"
                alt="Desenvolvido por Hydra Labs"
                height={26}
                className="selo-claro h-[26px] w-auto"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/hydra-labs-selo-escuro.svg"
                alt="Desenvolvido por Hydra Labs"
                height={26}
                className="selo-escuro h-[26px] w-auto"
              />
            </a>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
