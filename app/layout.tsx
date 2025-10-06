import "./globals.css";
import { ReactNode } from "react";
import Providers from "./providers";

export const metadata = {
  title: "Sondagens Autárquicas",
  description: "MVP de sondagens — Câmara e Freguesia",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-PT">
      <body className="min-h-dvh bg-white text-neutral-900 antialiased">
        <Providers>
          <main className="max-w-md mx-auto p-4 pb-24">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
