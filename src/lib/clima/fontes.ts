/** Fontes permitidas: todas do Google Fonts e com acentos do português. A IA só pode escolher daqui. */
export const FONTES = [
  "Fraunces",
  "Nunito",
  "Playfair Display",
  "Lato",
  "Cormorant Garamond",
  "Karla",
  "Space Grotesk",
  "Inter",
  "Alfa Slab One",
  "Work Sans",
  "Baloo 2",
  "Bebas Neue",
  "Archivo",
  "Poppins",
  "DM Serif Display",
  "DM Sans",
  "Montserrat",
  "Lora",
  "Josefin Sans",
  "Raleway",
  "Abril Fatface",
  "Oswald",
  "Quicksand",
  "Plus Jakarta Sans",
  "Rubik",
  "Righteous",
  "Libre Baskerville",
  "Manrope",
] as const;

export type Fonte = (typeof FONTES)[number];

/** Pares testados (título, texto). */
export const PARES: [Fonte, Fonte][] = [
  ["Fraunces", "Nunito"],
  ["Playfair Display", "Lato"],
  ["Cormorant Garamond", "Karla"],
  ["Space Grotesk", "Inter"],
  ["Alfa Slab One", "Work Sans"],
  ["Baloo 2", "Nunito"],
  ["Bebas Neue", "Archivo"],
  ["DM Serif Display", "DM Sans"],
  ["Montserrat", "Lora"],
  ["Josefin Sans", "Raleway"],
  ["Abril Fatface", "Lato"],
  ["Oswald", "Work Sans"],
  ["Poppins", "Quicksand"],
  ["Plus Jakarta Sans", "Inter"],
  ["Righteous", "Rubik"],
  ["Libre Baskerville", "Manrope"],
];

export const ehFonte = (nome: unknown): nome is Fonte => typeof nome === "string" && (FONTES as readonly string[]).includes(nome);

/** Devolve o próximo par de fontes testado dentro de PARES. */
export function proximoPar(atual: { titulo: string; texto: string }): { titulo: Fonte; texto: Fonte } {
  const idx = PARES.findIndex(([t, x]) => t === atual.titulo && x === atual.texto);
  const [titulo, texto] = PARES[(idx + 1) % PARES.length];
  return { titulo, texto };
}
