import { expect, test } from "vitest";
import config from "../next.config";
import { montarCsp } from "@/lib/csp";

test("o Tailwind continua ligado ao Turbopack (sem isso nenhuma classe do site é gerada)", () => {
  expect(config.turbopack?.rules?.["*.css"]).toMatchObject({ loaders: ["@tailwindcss/turbopack"], as: "*.css" });
});

test("cabeçalhos de segurança continuam configurados", async () => {
  const regras = await config.headers!();
  const chaves = regras.flatMap((r) => r.headers.map((h) => h.key));
  expect(chaves).toEqual(expect.arrayContaining(["X-Content-Type-Options", "X-Frame-Options", "Referrer-Policy", "Permissions-Policy"]));
});

test("CSP libera apenas o próprio site e Google Fonts", () => {
  const csp = montarCsp({ nonce: "abc123", dev: false });
  expect(csp).toContain("default-src 'self'");
  expect(csp).toContain("script-src 'self' 'nonce-abc123' 'strict-dynamic'");
  expect(csp).toContain("style-src 'self' 'unsafe-inline' https://fonts.googleapis.com");
  expect(csp).toContain("font-src 'self' https://fonts.gstatic.com");
  expect(csp).toContain("frame-ancestors 'none'");
  expect(csp).not.toContain("unsafe-eval");
});
