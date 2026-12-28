import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/montserrat/index.css";
import type { Metadata, Viewport } from "next";
import { idiomaActual } from "@/lib/sesion";
import "./globals.css";

export const metadata: Metadata = { title: "NEXT ORBIT", robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#01332B" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={await idiomaActual()}>
      <body>{children}</body>
    </html>
  );
}
