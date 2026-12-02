<div align="center">

<img src=".github/readme/banner.webp" alt="Paletaí — Catálogo de climas: 5 cores, Google Fonts, contraste WCAG AA e código CSS/Tailwind v4" width="100%" />

<br />

**Descreva em português o clima de um site e saia com 5 cores calibradas, par de fontes do Google Fonts, prévia ao vivo em Site e App, código CSS/Tailwind v4 e link pronto para compartilhar.**

[![Next.js 16](https://img.shields.io/badge/Next.js-16-09090b?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/) [![React 19](https://img.shields.io/badge/React-19-09090b?style=flat-square&logo=react&logoColor=white)](https://react.dev/) [![Tailwind CSS 4](https://img.shields.io/badge/Tailwind-v4-09090b?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/) [![TypeScript](https://img.shields.io/badge/TypeScript-5-09090b?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/) [![Vitest + Playwright](https://img.shields.io/badge/Testes-92%20unit%20%2B%20E2E-15803d?style=flat-square)](tests/)

[Abrir no ar (paletai.vercel.app)](https://paletai.vercel.app) · [Como usar](#02--como-usar-passo-a-passo) · [Funções da cartela](#03--catálogo-de-funções) · [Rodar localmente](#05--como-rodar-no-seu-computador)

</div>

---

## 01 · A cartela ao vivo

A interface do **Paletaí** é mantida intencionalmente neutra (branco, zinco e linhas finas) para que a paleta gerada seja a única cor na tela — funcionando como uma bancada de inspeção para devs e designers.

### Computador — Vista Site (tema claro)

<img src=".github/readme/desktop-site.webp" alt="Paletaí no computador mostrando o clima Café aconchegante na vista Site" width="100%" />

### Computador — Vista App (tema escuro + cor travada + Tailwind v4)

<img src=".github/readme/desktop-app.webp" alt="Paletaí no computador mostrando Startup futurista na vista App com cor principal travada e aba Tailwind v4" width="100%" />

### Celular

<div align="center">
  <img src=".github/readme/mobile.webp" alt="Paletaí no celular (390px) exibindo a bancada responsiva completa" width="320" />
</div>

---

## 02 · Como usar (passo a passo)

<img src=".github/readme/passo-uso.webp" alt="Passo a passo no Paletaí: campo de clima, travas de cor e prévia ao vivo para Pizzaria" width="100%" />

1. **Descreva o clima em português** — digite algo como `café aconchegante`, `startup futurista`, `pizzaria italiana chique` ou escolha uma das sugestões diretas abaixo do campo.
2. **Trave as cores certas** — clique no cadeado ao lado de qualquer um dos 5 papéis (`Fundo`, `Texto`, `Principal`, `Apoio`, `Destaque`) e use **Trocar as destravadas** para explorar variações sem perder o que você aprovou.
3. **Ajuste luz e tipografia** — inverta entre **Claro / Escuro** em um clique e navegue pelos **16 pares testados do Google Fonts** com suporte completo a acentos em português.
4. **Confira a leitura (WCAG)** — acompanhe em tempo real a razão de contraste entre `Texto / fundo`, `Botão principal` e `Botão destaque` (`✓ AAA`, `✓ AA` ou `✗ Baixo`).
5. **Leve embora** — copie cada código `#hex`, o bloco completo de **CSS** (`:root`) ou **Tailwind v4** (`@theme`), ou clique em **Copiar link** para mandar a combinação inteira na URL — sem precisar de conta nem banco de dados.

---

## 03 · Catálogo de funções

| Ref. | Recurso | Como funciona |
|---|---|---|
| `01` | **Cérebro misto (Lista → Cache → IA)** | 44 climas curados respondem instantaneamente; pedidos inéditos consultam o cache no Upstash Redis (30 dias) e só chamam a Groq (`openai/gpt-oss-120b`) quando necessário. |
| `02` | **IA sem texto livre na tela** | O modelo devolve apenas 5 códigos hexadecimais e 2 fontes de uma lista fechada de 28 famílias. A nota *"Por que funciona"* só existe para os 44 climas escritos à mão. |
| `03` | **Contraste garantido em código** | `corrigirTema()` ajusta automaticamente a luminosidade do texto sobre o fundo para manter leitura **≥ 4.5:1 (WCAG AA)**, mesmo quando cores são travadas ou geradas por IA. |
| `04` | **Travar cores & variar destravadas** | Cada um dos 5 papéis pode ser travado individualmente; variações respeitam o papel de cada cor (fundo continua fundo, destaque continua destaque). |
| `05` | **Claro / escuro + 16 pares de fontes** | Inversão rápida de claridade preservando matiz e contraste, mais troca cíclica entre 16 pares curados de Google Fonts. |
| `06` | **Prévia dupla (Site e App)** | Página de exemplo completa (topo, destaque, 3 cards, faixa final) e tela de celular (cartão principal, lista e botão de ação) pintadas via variáveis CSS. |
| `07` | **Exportação CSS & Tailwind v4** | Blocos prontos para copiar com `--cor-*` / `--fonte-*` e `@theme { --color-*; --font-* }`, já incluindo o link exato do Google Fonts. |
| `08` | **Link compartilhável sem banco** | Toda a paleta vai na query string (`?c=f6efe6.2b1d14.8b4a2b.d9b99b.c8553d&f=Fraunces.Nunito&n=Cafe`), renderizada já no servidor ao abrir o endereço. |

---

## 04 · Arquitetura do projeto

```text
paletai/
├── public/
│   ├── hydra-labs-selo-claro.svg     # Selo Hydra Labs (fundos claros)
│   └── hydra-labs-selo-escuro.svg    # Selo Hydra Labs (fundos escuros)
├── src/
│   ├── proxy.ts                      # CSP por requisição com nonce estrito
│   ├── app/
│   │   ├── layout.tsx                # Fontes neutras da UI (Geist + JetBrains Mono) e SEO
│   │   ├── globals.css               # Tokens neutros e respeito a prefers-reduced-motion
│   │   ├── page.tsx                  # SSR que decodifica links compartilhados (?c=&f=&n=)
│   │   └── api/clima/route.ts        # POST /api/clima (validação Zod, no-store, 400/429)
│   ├── components/
│   │   ├── EstudioPaletai.tsx        # Bancada principal, campo de clima, fontes e ações
│   │   ├── PainelCores.tsx           # 5 amostras, cópia de hex, travas, variar e claro/escuro
│   │   ├── PainelLeitura.tsx         # Medidor de contraste WCAG (texto e botões)
│   │   ├── PainelCodigo.tsx          # Abas CSS (:root) e Tailwind v4 (@theme)
│   │   └── PreviaPalco.tsx           # Palco fixo com alternância animada Site / App
│   └── lib/
│       ├── csp.ts                    # Política CSP restrita a 'self' e Google Fonts
│       ├── redis.ts                  # Cliente Upstash Redis com fallback local em memória
│       ├── seguranca.ts              # Limite por IP (20/h), teto global (800/dia) e trava
│       └── clima/
│           ├── modelo.ts             # Tipos puros e papéis de cor (sem Zod no cliente)
│           ├── tipos.ts              # Esquemas Zod estritos para entrada e saída
│           ├── contraste.ts          # Matemática WCAG, corSobre, corrigirTema, claro/escuro
│           ├── fontes.ts             # 28 fontes PT-BR seguras e 16 pares testados
│           ├── lista.ts              # 44 climas curados, normalização e variações com trava
│           ├── ia.ts                 # Integração Groq filtrada e validada
│           ├── entender.ts           # Orquestração lista → cache → limites → IA → padrão
│           ├── css.ts                # Geradores de variáveis CSS, link Google Fonts e Tailwind v4
│           ├── url.ts                # Codificador de link de compartilhar (cliente)
│           └── compartilhar.ts       # Decodificador validado de links compartilhados
└── tests/
    ├── clima-*.test.ts               # 92 testes unitários (contraste, lista, IA, URL, cache)
    ├── config.test.ts                # Guarda da regra Turbopack do Tailwind 4
    └── e2e/paletai.spec.ts           # Fluxo completo no Playwright + auditoria de CSP
```

---

## 05 · Como rodar no seu computador

### Pré-requisitos

- **Node.js 20+** e **npm**

### Instalação e desenvolvimento

```bash
git clone https://github.com/Ryannzadas/paletai.git
cd paletai
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). **Funciona localmente mesmo sem nenhuma chave configurada:** os 44 climas curados, variações, travas, claro/escuro, fontes, contraste, CSS/Tailwind e links compartilháveis operam 100% offline; o cache e os limites caem automaticamente para memória local.

### Variáveis de ambiente (opcionais em dev, recomendadas em produção)

Copie `.env.example` para `.env.local`:

| Variável | Para que serve |
|---|---|
| `GROQ_API_KEY` | Chave exclusiva da Groq para gerar climas que não estão nos 44 prontos. |
| `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN` | Cache de 30 dias das respostas da IA, limite por IP (20/h) e teto global diário (800/dia). |
| `SOMENTE_LEITURA` | Quando `1`, desliga chamadas à IA mantendo a lista curada e o cache funcionando. |

### Testes e verificação

```bash
npm test          # 92 testes unitários (Vitest)
npm run lint      # ESLint
npm run build     # Build de produção (Next.js 16 + Turbopack)
npm run test:e2e  # Fluxo completo + checagem de CSP (Playwright)
```

---

## 06 · Segurança e boas práticas

- **CSP com nonce por requisição** (`src/proxy.ts` + `src/lib/csp.ts`), permitindo apenas o próprio domínio e Google Fonts (`fonts.googleapis.com` / `fonts.gstatic.com`), bloqueando `eval`, `object-src` e `frame-ancestors`.
- **Validação estrita com Zod** na entrada (`1` a `120` caracteres) e na saída da IA (somente hex `#rrggbb` e fontes da lista fechada; nenhum texto livre da IA chega à tela).
- **Proteção contra abuso de API:** limite de 20 chamadas de IA por IP/hora, teto global de 800 chamadas/dia, chave de emergência `SOMENTE_LEITURA=1` e `cache-control: no-store`.
- **Cabeçalhos de proteção:** `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy` e `Permissions-Policy`.

---

<div align="center">
  <a href="https://hydra-labs-studio.vercel.app">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="public/hydra-labs-selo-escuro.svg" />
      <source media="(prefers-color-scheme: light)" srcset="public/hydra-labs-selo-claro.svg" />
      <img src="public/hydra-labs-selo-claro.svg" alt="Desenvolvido por Hydra Labs" height="28" />
    </picture>
  </a>
</div>
