import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/nav";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "NicolasIA Diet",
  description: "Sistema de nutrição inteligente e hipertrofia",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="dark">
      <body className={`${inter.className} bg-zinc-950 text-zinc-50 antialiased min-h-screen`}>
        <div className="flex min-h-screen flex-col md:flex-row">
          <Nav />
          <main className="flex-1 pb-16 md:pb-0 md:ml-64 relative overflow-y-auto">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
