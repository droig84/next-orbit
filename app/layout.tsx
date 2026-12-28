import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/montserrat/index.css";
import type { Metadata, Viewport } from "next";
import { textos } from "@/lib/textos";
import "./globals.css";

export const metadata: Metadata = { title: textos.marca, robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#01332B" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
