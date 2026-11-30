import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/toast";
import { A11Y_INLINE_SCRIPT } from "@/lib/a11y";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});
// Fonte feita para baixa visão: usada no modo "leitura mais fácil".
const atkinson = Atkinson_Hyperlegible({
  variable: "--font-atkinson",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: { default: "Caderno de Estudos", template: "%s · Caderno de Estudos" },
  description: "Estudo para concursos de professor na Baixada Santista: edital, plano, questões no estilo da banca e revisão.",
  applicationName: "Caderno de Estudos",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0B1626" },
    { media: "(prefers-color-scheme: dark)", color: "#060C16" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${jakarta.variable} ${atkinson.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        {/* Aplica as preferências de acessibilidade antes da primeira pintura (sem "piscar"). */}
        <script dangerouslySetInnerHTML={{ __html: A11Y_INLINE_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        <a href="#conteudo" className="skip-link">
          Pular para o conteúdo
        </a>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
