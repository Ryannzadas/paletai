import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Geist, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-ui",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-ui-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Paletaí — Descreva o clima do site, leve paleta, fontes e código",
  description:
    "Descreva em palavras o clima do seu projeto e receba 5 cores com contraste verificado, par de fontes do Google Fonts, prévia ao vivo em Site e App, código CSS/Tailwind v4 e link para compartilhar.",
  openGraph: {
    title: "Paletaí — Clima de site para paleta, fontes e código",
    description:
      "Gere paletas de 5 cores com papéis definidos, fontes do Google Fonts e código pronto em CSS ou Tailwind v4.",
    locale: "pt_BR",
    type: "website",
  },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies();
  const salvo = cookieStore.get("paletai-tema")?.value;
  const temaUi = salvo === "dark" || salvo === "light" ? salvo : undefined;

  return (
    <html
      lang="pt-BR"
      data-ui-theme={temaUi}
      className={`${geist.variable} ${jetbrainsMono.variable}`}
    >
      <body className="antialiased">{children}</body>
    </html>
  );
}
