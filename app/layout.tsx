import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";

// Vista preliminar: las fuentes son fallbacks del sistema para evitar
// dependencia de descarga Google Fonts en el build Vercel.
export const viewport: Viewport = { themeColor: "#0b1115" };

export const metadata: Metadata = {
  metadataBase: new URL("https://reisanchez-direccion-ejecutiva.netlify.app"),
  title: {
    default: "Rei Sánchez | Dirección Ejecutiva",
    template: "%s | Rei Sánchez",
  },
  description: "Dirección Ejecutiva · Transformación · Autonomía. Operaciones F&B, producción y desarrollo de destinos gastronómicos desde la identidad y la transformación operativa. Simplificar para transformar.",
  keywords: ["dirección ejecutiva F&B", "dirección de operaciones", "producción gastronómica", "panadería", "foodservice", "gestión multisede", "rentabilidad", "turismo gastronómico", "dirección de destinos gastronómicos", "Venezuela Auténtica"],
  authors: [{ name: "Rei Sánchez" }],
  creator: "Rei Sánchez",
  openGraph: {
    title: "Rei Sánchez | Dirección Ejecutiva",
    description: "Dirección ejecutiva para operaciones F&B y desarrollo de destinos gastronómicos de valor.",
    url: "https://reisanchez-direccion-ejecutiva.netlify.app/",
    siteName: "Rei Sánchez | Dirección Ejecutiva",
    locale: "es_CO",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className="scroll-smooth">
      <body className="antialiased font-sans">
        <Header />
        {children}
        <Footer />
        <WhatsAppButton />
      </body>
    </html>
  );
}
