import type { Metadata } from "next";
import { Inter, Playfair_Display, Bebas_Neue, Pacifico, JetBrains_Mono, Lobster, Comic_Neue, Oswald, Merriweather, Dancing_Script } from "next/font/google";
import Link from "next/link";
import "./globals.css";

// Loaded with CSS variables so Type Tell can render any of them by class.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", weight: ["400", "700"] });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", weight: ["400", "700"] });
const bebas = Bebas_Neue({ subsets: ["latin"], variable: "--font-bebas", weight: ["400"] });
const pacifico = Pacifico({ subsets: ["latin"], variable: "--font-pacifico", weight: ["400"] });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", weight: ["400", "700"] });
const lobster = Lobster({ subsets: ["latin"], variable: "--font-lobster", weight: ["400"] });
const comic = Comic_Neue({ subsets: ["latin"], variable: "--font-comic", weight: ["400", "700"] });
const oswald = Oswald({ subsets: ["latin"], variable: "--font-oswald", weight: ["400", "700"] });
const merriweather = Merriweather({ subsets: ["latin"], variable: "--font-merriweather", weight: ["400", "700"] });
const dancing = Dancing_Script({ subsets: ["latin"], variable: "--font-dancing", weight: ["400", "700"] });

export const metadata: Metadata = {
  title: "Wildanoel Arcade — Mini Games for Designers",
  description: "Hue Hunt and Type Tell — sharpen your design eye in two-minute bursts.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const fontVars = [
    inter.variable, playfair.variable, bebas.variable, pacifico.variable,
    jetbrains.variable, lobster.variable, comic.variable, oswald.variable,
    merriweather.variable, dancing.variable,
  ].join(" ");

  return (
    <html lang="en" className={fontVars}>
      <body className="min-h-dvh bg-[#0b0b10] text-white antialiased font-sans selection:bg-fuchsia-500/40">
        <header className="border-b border-white/10">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
            <Link href="/" className="text-sm font-bold tracking-wide">
              <span className="text-fuchsia-400">●</span> Wildanoel Arcade
            </Link>
            <nav className="flex gap-4 text-sm text-white/70">
              <Link href="/hue-hunt" className="hover:text-white">Hue Hunt</Link>
              <Link href="/type-tell" className="hover:text-white">Type Tell</Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-5 py-10">{children}</main>
        <footer className="mt-16 border-t border-white/10 py-6 text-center text-xs text-white/40">
          Built by <a href="https://github.com/wildanoel" target="_blank" rel="noopener" className="underline hover:text-white">@wildanoel</a> · Open source on GitHub
        </footer>
      </body>
    </html>
  );
}
