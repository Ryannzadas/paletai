import { corrigirTema, ehEscuro, hexHsl, hslHex, razaoContraste } from "./contraste";
import { type Fonte, PARES } from "./fontes";
import type { PapelCor, Tema } from "./tipos";

/** Climas prontos, escritos à mão. Respondem na hora, sem IA. */

export type Pronto = { chave: string; palavras: string[]; porque: string; tema: Tema };

// [nome, palavras-chave, porque, fundo, texto, principal, apoio, destaque, fonte do título, fonte do texto]
type Linha = [string, string, string, string, string, string, string, string, Fonte, Fonte];

const LINHAS: Linha[] = [
  [
    "Barbearia clássica",
    "barbearia classica tradicional barbeiro navalha classico",
    "Papel envelhecido com vermelho-bordô e azul-petróleo; slab serifada robusta lembra letreiro tradicional.",
    "#f3ebdd", "#1e1b18", "#9e2a2b", "#2d4b57", "#d4a24c", "Alfa Slab One", "Work Sans",
  ],
  [
    "Barbearia moderna",
    "barbearia moderna barber shop degrade urbana",
    "Grafite fosco com ouro quente e acento terroso; condensada alta traz energia de estúdio urbano.",
    "#121212", "#f2efe9", "#d4a24c", "#2a2a2a", "#e85d3f", "Bebas Neue", "Archivo",
  ],
  [
    "Barbearia vintage",
    "vintage retro anos 50 antigo bigode",
    "Creme aquecido com mogno e verde-azulado desbotado; display de alto contraste remete a cartazes antigos.",
    "#efe3cc", "#2a1f17", "#7a2e1f", "#3e5c58", "#c99a3e", "Abril Fatface", "Lato",
  ],
  [
    "Salão de beleza",
    "salao beleza cabelo cabeleireiro escova",
    "Fundo rosado bem leve com framboesa elegante e toque dourado; serifa editorial suavizada por sans limpa.",
    "#fff6f7", "#3b1f2b", "#c2477a", "#f4d4de", "#d9a441", "Playfair Display", "Lato",
  ],
  [
    "Manicure",
    "manicure unha unhas nail esmalteria pedicure",
    "Pêssego suave com coral-rosa vibrante e detalhe lavanda; tipografia polida com leitura delicada.",
    "#fff8f6", "#3a2228", "#e0607e", "#fbdde3", "#a88bdb", "DM Serif Display", "DM Sans",
  ],
  [
    "Estética",
    "estetica clinica estetica pele skincare limpeza facial",
    "Areia mineral com argila e sálvia; serifa fina transmite cuidado calmo e natural.",
    "#f7f5f2", "#2f2b28", "#b08968", "#e6dccf", "#7d9d8c", "Cormorant Garamond", "Karla",
  ],
  [
    "Sobrancelha",
    "sobrancelha design sobrancelhas cilios lash micropigmentacao",
    "Bege quente com castanho-canela e rosé; equilíbrio entre precisão técnica e sofisticação.",
    "#fbf7f4", "#33241f", "#8c5a46", "#ecd9cc", "#c98b6b", "DM Serif Display", "DM Sans",
  ],
  [
    "Maquiagem",
    "maquiagem make maquiadora makeup noiva",
    "Porcelana quente com carmim editorial e brilho âmbar; contraste clássico de revista de moda.",
    "#fff5f2", "#2e1f24", "#d0576b", "#f6d6cf", "#e2a14b", "Playfair Display", "Lato",
  ],
  [
    "Tatuagem",
    "tatuagem tattoo tatuador estudio tattoo",
    "Preto de tinta com vermelho-sangue e latão; condensada firme dá peso de estúdio autoral.",
    "#141414", "#ececec", "#c8102e", "#262626", "#e3b23c", "Oswald", "Work Sans",
  ],
  [
    "Piercing",
    "piercing body piercing furo",
    "Chumbo profundo com violeta elétrico e menta ácida; geometria expressiva com leitura direta.",
    "#0f1115", "#e9edf2", "#7c5cff", "#1d212a", "#2de0b1", "Righteous", "Rubik",
  ],
  [
    "Personal trainer",
    "personal trainer treino musculacao funcional",
    "Escuro atlético com laranja de alta energia e verde-pulso; títulos altos e dinâmicos.",
    "#0e1116", "#f1f4f8", "#ff6b1a", "#1c222c", "#2ee59d", "Bebas Neue", "Archivo",
  ],
  [
    "Academia",
    "academia gym fitness crossfit",
    "Cinza-claro de concreto com vermelho de impacto e amarelo sinalizador; ritmo forte e direto.",
    "#f4f5f7", "#14171c", "#e63946", "#d7dbe2", "#ffb703", "Oswald", "Work Sans",
  ],
  [
    "Pilates",
    "pilates alongamento postura",
    "Off-white botânico com eucalipto e terracota suave; geométrica arejada passa leveza e equilíbrio.",
    "#f6f7f3", "#28332c", "#5f8a6b", "#dce6dd", "#d4a373", "Josefin Sans", "Raleway",
  ],
  [
    "Yoga",
    "yoga meditacao zen mindfulness",
    "Linho natural com oliva e argila queimada; serifa orgânica cria ritmo respirado e sereno.",
    "#f7f4ee", "#2f332c", "#7a8b5c", "#e4e2d3", "#c97b63", "Cormorant Garamond", "Karla",
  ],
  [
    "Spa",
    "spa relaxamento calma bem estar",
    "Verde-névoa bem claro com musgo calmo e malva; paleta silenciosa de descanso.",
    "#f4f6f1", "#2f3a32", "#6b8f71", "#d8e2dc", "#b5838d", "Cormorant Garamond", "Karla",
  ],
  [
    "Massagem",
    "massagem massoterapia quiropraxia drenagem",
    "Creme de linho com madeira quente e verde-erva; serifa acolhedora com apoio geométrico.",
    "#f5f1ea", "#30261f", "#8a6a4f", "#e5d9c7", "#6f8f72", "Lora", "Montserrat",
  ],
  [
    "Pet shop",
    "pet shop petshop banho tosa cachorro gato veterinario",
    "Creme solar com laranja alegre, água-marinha e azul vivo; fontes arredondadas deixam tudo simpático.",
    "#fffaf0", "#1f2d3d", "#ff8a3d", "#bfe3e0", "#3d7dd8", "Baloo 2", "Nunito",
  ],
  [
    "Clínica",
    "clinica medica medico consultorio saude",
    "Branco-gelo limpo com azul clínico confiável e verde-saúde; sans moderna garante leitura imediata.",
    "#f6f9fb", "#16263a", "#2b7bb9", "#d9e8f3", "#2fa58a", "Plus Jakarta Sans", "Inter",
  ],
  [
    "Odontologia",
    "dentista odontologia odonto sorriso",
    "Azul-água clarinho com turquesa higiênico e toque solar; fontes leves passam acolhimento.",
    "#f5fbfc", "#13303a", "#1ba3b8", "#d6eef2", "#f2b134", "Poppins", "Quicksand",
  ],
  [
    "Psicologia",
    "psicologia psicologo terapia terapeuta",
    "Papel morno com azul-ardósia calmo e ocre suave; serifa clássica traz escuta e estabilidade.",
    "#f8f6f2", "#2d2f36", "#6c7aa8", "#e3e4ee", "#c99a6b", "Libre Baskerville", "Manrope",
  ],
  [
    "Nutrição",
    "nutricao nutricionista dieta alimentacao saudavel",
    "Verde-folha bem suave com verde-fresco e tangerina; combina vitalidade com clareza.",
    "#f7faf2", "#1f2e1f", "#4f9a4b", "#dcebd2", "#f29e4c", "Poppins", "Quicksand",
  ],
  [
    "Fotografia",
    "fotografia fotografo ensaio estudio fotografico",
    "Câmara escura neutra com luz fria e acento dourado; serifa de galeria valoriza qualquer foto.",
    "#111111", "#f0ede8", "#e0e0e0", "#262626", "#d9a441", "Playfair Display", "Lato",
  ],
  [
    "Estúdio de música",
    "musica estudio musical banda aula de musica gravacao",
    "Roxo-noite com púrpura de palco e magenta neon; tipografia marcante com ritmo de capa de disco.",
    "#120f1a", "#efeaf7", "#9b5de5", "#231d33", "#f15bb5", "Righteous", "Rubik",
  ],
  [
    "Aulas particulares",
    "aulas particulares reforco professor escola curso",
    "Caderno marfim com azul-tinta e laranja-marca-texto; letras claras e abertas ajudam no estudo.",
    "#fbfaf5", "#1e2a3b", "#3a6ea5", "#e3ecf5", "#f4a259", "Josefin Sans", "Raleway",
  ],
  [
    "Café aconchegante",
    "cafe cafeteria aconchegante coffee padaria",
    "Creme de leite com marrom-torrado e telha quente; serifa macia dá cara de cafeteria artesanal.",
    "#f6efe6", "#2b1d14", "#8b4a2b", "#d9b99b", "#c8553d", "Fraunces", "Nunito",
  ],
  [
    "Confeitaria",
    "confeitaria doces bolo docinhos doceria",
    "Glacê clarinho com rosa-morango e menta pastel; títulos fofos com corpo super legível.",
    "#fff7f8", "#3a2428", "#e56b8a", "#fde2e7", "#8fc9b9", "Baloo 2", "Nunito",
  ],
  [
    "Restaurante",
    "restaurante comida cozinha bistro",
    "Toalha creme com vinho-tomate e verde-manjericão; serifa de cardápio com corpo contemporâneo.",
    "#faf6f0", "#2a211c", "#b23a2e", "#e9dfd1", "#4f7c5a", "DM Serif Display", "DM Sans",
  ],
  [
    "Pizzaria",
    "pizzaria pizza italiana cantina",
    "Massa clara com vermelho-molho e verde-orégano; display generosa traz calor de cantina italiana.",
    "#fdf8f1", "#2a1d16", "#c8302f", "#f1e2c8", "#3f8f4f", "Abril Fatface", "Lato",
  ],
  [
    "Hamburgueria",
    "hamburgueria hamburguer burger lanche",
    "Chapa escura com cheddar dourado e ketchup vibrante; caixa alta condensada chama apetite na hora.",
    "#191512", "#f7efe4", "#f2a93b", "#2b241f", "#e2543f", "Bebas Neue", "Archivo",
  ],
  [
    "Moderno",
    "moderno clean contemporaneo atual",
    "Branco puro com azul elétrico e coral de acento; par geométrico limpo para produtos atuais.",
    "#ffffff", "#111418", "#2f6bff", "#eef1f6", "#ff7a59", "Plus Jakarta Sans", "Inter",
  ],
  [
    "Minimalista",
    "minimalista minimal simples neutro",
    "Cinza-papel calmo com grafite e único detalhe areia; menos cor para deixar o conteúdo respirar.",
    "#fafafa", "#1a1a1a", "#3a3a3a", "#ececec", "#c2a878", "Manrope", "Inter",
  ],
  [
    "Luxo",
    "luxo luxuoso sofisticado premium elegante",
    "Obsidiana quente com marfim e ouro fosco; serifa fina de alta joalheria pede espaço e silêncio.",
    "#0f0e0c", "#f3ede2", "#c9a24b", "#1f1d19", "#8c6d3a", "Cormorant Garamond", "Karla",
  ],
  [
    "Preto e dourado",
    "preto e dourado dourado black gold",
    "Preto absoluto contrastado por ouro metálico e marfim; serifa clássica reforça autoridade.",
    "#111111", "#f5efe2", "#d4af37", "#222222", "#b8860b", "Playfair Display", "Lato",
  ],
  [
    "Rústico",
    "rustico madeira campo fazenda roca",
    "Papel kraft claro com couro, madeira e verde-mata; serifa terrosa combinada com sans estruturada.",
    "#f2ebe0", "#2e241c", "#8b5a2b", "#dccbb2", "#5f7f4f", "Lora", "Montserrat",
  ],
  [
    "Praia",
    "praia verao tropical mar surf litoral",
    "Areia clara com coral solar, mar turquesa e amarelo-sol; fontes leves com clima de férias.",
    "#fffaf0", "#0f3d3e", "#ff7a59", "#bfeae6", "#ffd166", "Baloo 2", "Nunito",
  ],
  [
    "Natureza",
    "natureza verde plantas sustentavel organico",
    "Branco-folha com verde-floresta e detalhe mel; serifa orgânica reforça identidade sustentável.",
    "#f5f8f2", "#1e2b20", "#3f7d4e", "#d9e7d3", "#d9a441", "Lora", "Montserrat",
  ],
  [
    "Neon",
    "neon noturno balada festa cyber",
    "Noite azulada com rosa-laser e ciano fluorescente; display futurista brilha sobre superfícies escuras.",
    "#0b0b14", "#f2f2ff", "#ff2e97", "#1b1b2e", "#21f3d6", "Righteous", "Rubik",
  ],
  [
    "Infantil",
    "infantil criancas kids crianca brinquedo",
    "Creme divertido com vermelho-brinquedo, céu e amarelo; formas redondas deixam a leitura amigável.",
    "#fffbf0", "#26304a", "#ff6f61", "#cfe8ff", "#ffc93c", "Baloo 2", "Nunito",
  ],
  [
    "Rosa",
    "rosa feminino delicado romantico",
    "Pétala suave com pink marcante e lavanda; serifa romântica equilibrada por corpo moderno.",
    "#fff5f8", "#3b2230", "#e0559b", "#fcdce9", "#9a7fd1", "DM Serif Display", "DM Sans",
  ],
  [
    "Startup futurista",
    "startup futurista tecnologia tech digital app software",
    "Azul-espaço profundo com índigo vibrante e ciano-laser; grotesca técnica tem cara de produto de software.",
    "#0b0f1a", "#e8ecff", "#6c5cff", "#1c2340", "#22e1c5", "Space Grotesk", "Inter",
  ],
  [
    "Loja de roupas",
    "loja roupas moda boutique brecho",
    "Off-white de vitrine com preto editorial e terracota pontual; sans fina traz ar de catálogo de moda.",
    "#faf8f5", "#1d1b19", "#1d1b19", "#eae4dc", "#c75c3a", "Josefin Sans", "Raleway",
  ],
  [
    "Skate urbano",
    "skate urbano rua grafite streetwear hip hop",
    "Concreto claro com pink de spray e amarelo-marca; condensada pesada entrega atitude de rua.",
    "#f2f2f2", "#111111", "#ff2e63", "#d9f7f6", "#faff00", "Bebas Neue", "Archivo",
  ],
  [
    "Advocacia",
    "advocacia advogado escritorio juridico contabilidade",
    "Marfim sóbrio com azul-marinho institucional e bronze; serifa tradicional transmite solidez e rigor.",
    "#f8f7f4", "#1b2233", "#24365c", "#e4e6ec", "#b08d4a", "Libre Baskerville", "Manrope",
  ],
  [
    "Imobiliária",
    "imobiliaria imoveis corretor casa apartamento",
    "Branco arquitetônico com azul-petróleo e âmbar acolhedor; títulos firmes com texto sereno.",
    "#f7f9fb", "#172433", "#1f6f8b", "#dfeaf0", "#f0a04b", "Montserrat", "Lora",
  ],
];

export const normalizar = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export const CLIMAS: Pronto[] = LINHAS.map(([nome, palavras, porque, fundo, texto, principal, apoio, destaque, titulo, corpo]) => ({
  chave: normalizar(nome).replace(/ /g, "-"),
  palavras: normalizar(palavras).split(" "),
  porque,
  tema: corrigirTema({ nome, cores: { fundo, texto, principal, apoio, destaque }, fontes: { titulo, texto: corpo } }),
}));

export const SUGESTOES = ["Café aconchegante", "Startup futurista", "Pizzaria", "Barbearia clássica", "Luxo", "Skate urbano"];

/** Encontra o registro completo da lista (tema + explicação escrita à mão). */
export function buscarPronto(texto: string): Pronto | null {
  const palavras = new Set(normalizar(texto).split(" ").filter((p) => p.length > 1));
  if (!palavras.size) return null;
  let melhor: Pronto | null = null;
  let pontos = 0;
  for (const c of CLIMAS) {
    const n = c.palavras.filter((p) => palavras.has(p)).length + (palavras.has(c.chave.replace(/-/g, " ")) ? 1 : 0);
    if (n > pontos) {
      melhor = c;
      pontos = n;
    }
  }
  return melhor;
}

/** Clima da lista com mais palavras em comum com o texto (empate: o primeiro da lista). */
export function buscarNaLista(texto: string): Tema | null {
  return buscarPronto(texto)?.tema ?? null;
}

/** Variação determinística pela semente: gira o matiz das cores de destaque e troca o par de fontes. */
export function variar(t: Tema, semente: number): Tema {
  let s = (Math.abs(Math.floor(semente)) * 2654435761 + 1) % 2147483647;
  const aleatorio = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const girar = (hex: string) => {
    const [h, sat, l] = hexHsl(hex);
    return hslHex([(h + (aleatorio() * 70 - 35) + 360) % 360, sat, l]);
  };
  const [titulo, texto] = PARES[Math.floor(aleatorio() * PARES.length)];
  return corrigirTema({
    ...t,
    cores: { ...t.cores, principal: girar(t.cores.principal), apoio: girar(t.cores.apoio), destaque: girar(t.cores.destaque) },
    fontes: { titulo, texto },
  });
}

/**
 * Varia apenas as cores destravadas respeitando o papel de cada uma:
 * - fundo continua claro ou escuro como estava;
 * - texto respeita contraste >= 4.5:1 contra o fundo (e se texto estiver travado, o fundo se adapta a ele);
 * - principal, apoio e destaque giram em matiz mantendo saturação/luminosidade compatíveis com o papel.
 */
export function variarDestravadas(t: Tema, travadas: Partial<Record<PapelCor, boolean>>, semente: number): Tema {
  let s = (Math.abs(Math.floor(semente)) * 2654435761 + 7) % 2147483647;
  const aleatorio = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const escuro = ehEscuro(t);
  const giroBase = (aleatorio() * 140 - 70 + 360) % 360;

  const girar = (hex: string, delta: number, clampL?: [number, number], clampS?: [number, number]) => {
    const [h, sat, l] = hexHsl(hex);
    const nh = (h + delta + 360) % 360;
    const ns = clampS ? Math.max(clampS[0], Math.min(clampS[1], sat + (aleatorio() * 0.14 - 0.07))) : sat;
    const nl = clampL ? Math.max(clampL[0], Math.min(clampL[1], l + (aleatorio() * 0.08 - 0.04))) : l;
    return hslHex([nh, ns, nl]);
  };

  let fundo = travadas.fundo
    ? t.cores.fundo
    : girar(t.cores.fundo, giroBase * 0.6, escuro ? [0.05, 0.13] : [0.92, 0.98], escuro ? [0.06, 0.35] : [0.05, 0.32]);

  // Se o texto está travado e o fundo mudou, garante que o novo fundo ainda dê leitura >= 4.5:1 com o texto travado.
  if (travadas.texto && !travadas.fundo && razaoContraste(t.cores.texto, fundo) < 4.5) {
    const [hf, sf] = hexHsl(fundo);
    for (let passo = 1; passo <= 40; passo++) {
      const nl = escuro ? Math.max(0.02, 0.12 - passo * 0.004) : Math.min(0.99, 0.92 + passo * 0.002);
      const candidato = hslHex([hf, sf, nl]);
      if (razaoContraste(t.cores.texto, candidato) >= 4.5) {
        fundo = candidato;
        break;
      }
    }
    if (razaoContraste(t.cores.texto, fundo) < 4.5) fundo = t.cores.fundo;
  }

  const texto = travadas.texto
    ? t.cores.texto
    : girar(t.cores.texto, giroBase * 0.4, escuro ? [0.88, 0.96] : [0.09, 0.22], [0.05, 0.3]);

  const principal = travadas.principal
    ? t.cores.principal
    : girar(t.cores.principal, giroBase + (aleatorio() * 40 - 20), [0.34, 0.62], [0.42, 0.88]);

  const apoio = travadas.apoio
    ? t.cores.apoio
    : girar(t.cores.apoio, giroBase * 0.8 + (aleatorio() * 30 - 15), escuro ? [0.14, 0.26] : [0.78, 0.92], [0.12, 0.48]);

  const destaque = travadas.destaque
    ? t.cores.destaque
    : girar(t.cores.destaque, giroBase + 95 + (aleatorio() * 50 - 25), [0.44, 0.68], [0.48, 0.9]);

  const proximo: Tema = {
    ...t,
    cores: { fundo, texto, principal, apoio, destaque },
  };
  return travadas.texto ? proximo : corrigirTema(proximo);
}
