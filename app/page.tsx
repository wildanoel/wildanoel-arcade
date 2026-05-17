import Link from "next/link";

const games = [
  {
    href: "/hue-hunt",
    title: "Hue Hunt",
    tagline: "Match the color. Pixel-perfect.",
    desc: "A target swatch flashes. Drag the H, S, L sliders until your guess matches. 10 rounds, accuracy scored to the percent.",
    accent: "from-fuchsia-500 to-cyan-400",
    emoji: "🎨",
  },
  {
    href: "/type-tell",
    title: "Type Tell",
    tagline: "Name that typeface.",
    desc: "Sample text rendered in a mystery font. Pick the right name from four options. 10 rounds, faster guess scores higher.",
    accent: "from-amber-400 to-rose-500",
    emoji: "✏️",
  },
];

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="gradient-aurora rounded-3xl border border-white/10 px-8 py-16 text-center sm:py-20">
        <p className="mb-3 text-xs uppercase tracking-[0.3em] text-white/50">Mini games for designers</p>
        <h1 className="mx-auto max-w-2xl text-4xl font-black leading-[1.05] tracking-tight sm:text-6xl">
          Sharpen your eye in <span className="text-fuchsia-400">two-minute</span> bursts.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base text-white/70">
          Two tiny browser games for color sense and typography recall. No accounts, no ads. Just open and play.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {games.map((g) => (
          <Link
            key={g.href}
            href={g.href}
            className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:-translate-y-1 hover:border-white/30 hover:bg-white/[0.07]"
          >
            <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${g.accent}`} />
            <div className="mb-4 text-4xl">{g.emoji}</div>
            <h2 className="text-xl font-bold">{g.title}</h2>
            <p className="mt-1 text-sm text-white/50">{g.tagline}</p>
            <p className="mt-4 text-sm leading-relaxed text-white/70">{g.desc}</p>
            <div className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/60 group-hover:text-white">
              Play <span className="transition-transform group-hover:translate-x-1">→</span>
            </div>
          </Link>
        ))}
      </section>
    </div>
  );
}
