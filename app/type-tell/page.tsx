"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";

const TOTAL_ROUNDS = 10;
const ROUND_TIME_MS = 12_000; // faster guess = more points
const STORAGE_KEY = "wildanoel-arcade.type-tell.best";

type Font = { name: string; cssClass: string; vibe: string };

const FONTS: Font[] = [
  { name: "Inter",           cssClass: "font-inter",        vibe: "Modern UI sans" },
  { name: "Playfair Display",cssClass: "font-playfair",     vibe: "High-contrast serif" },
  { name: "Bebas Neue",      cssClass: "font-bebas",        vibe: "Bold poster sans" },
  { name: "Pacifico",        cssClass: "font-pacifico",     vibe: "Brushed script" },
  { name: "JetBrains Mono",  cssClass: "font-jetbrains",    vibe: "Code mono" },
  { name: "Lobster",         cssClass: "font-lobster",      vibe: "Retro script" },
  { name: "Comic Neue",      cssClass: "font-comic",        vibe: "Friendly handwriting" },
  { name: "Oswald",          cssClass: "font-oswald",       vibe: "Condensed sans" },
  { name: "Merriweather",    cssClass: "font-merriweather", vibe: "Editorial serif" },
  { name: "Dancing Script",  cssClass: "font-dancing",      vibe: "Casual cursive" },
];

const SAMPLES = [
  "Design is intelligence made visible",
  "The quick brown fox jumps over the lazy dog",
  "Typography is the voice of words",
  "Make it bold, make it beautiful",
  "Helvetica was here first",
  "Kerning matters more than you think",
  "Every pixel has a job to do",
  "Less is more, but more can be more",
  "Whitespace is not your enemy",
  "Read it twice, ship it once",
];

function shuffled<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

type Round = {
  font: Font;
  sample: string;
  options: Font[];
};

function buildRound(): Round {
  const pool = shuffled(FONTS);
  const font = pool[0];
  const others = pool.slice(1, 4);
  const options = shuffled([font, ...others]);
  const sample = SAMPLES[Math.floor(Math.random() * SAMPLES.length)];
  return { font, sample, options };
}

export default function TypeTellPage() {
  const [round, setRound] = useState(1);
  const [current, setCurrent] = useState<Round>(() => buildRound());
  const [picked, setPicked] = useState<Font | null>(null);
  const [roundStartedAt, setRoundStartedAt] = useState<number>(() => Date.now());
  const [now, setNow] = useState<number>(() => Date.now());
  const [lastScore, setLastScore] = useState<number | null>(null);
  const [totalScore, setTotalScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const finalSavedRef = useRef(false);

  useEffect(() => {
    const raw = typeof window !== "undefined" ? window.localStorage.getItem(STORAGE_KEY) : null;
    if (raw) setBestScore(parseInt(raw, 10) || 0);
  }, []);

  // Tick once per 100ms while a round is open
  useEffect(() => {
    if (picked || finished) return;
    const id = window.setInterval(() => setNow(Date.now()), 100);
    return () => window.clearInterval(id);
  }, [picked, finished]);

  // Auto-fail when timer runs out
  useEffect(() => {
    if (picked || finished) return;
    if (now - roundStartedAt >= ROUND_TIME_MS) {
      setPicked({ name: "__timeout__", cssClass: "", vibe: "" });
      setLastScore(0);
    }
  }, [now, roundStartedAt, picked, finished]);

  const remainingMs = Math.max(0, ROUND_TIME_MS - (now - roundStartedAt));
  const remainingPct = (remainingMs / ROUND_TIME_MS) * 100;

  function pick(option: Font) {
    if (picked) return;
    const elapsed = Date.now() - roundStartedAt;
    const correct = option.name === current.font.name;
    const speedBonus = Math.max(0, 1 - elapsed / ROUND_TIME_MS); // 1.0..0
    const score = correct ? Math.round(50 + speedBonus * 50) : 0;
    setPicked(option);
    setLastScore(score);
    setTotalScore((s) => s + score);
  }

  function nextRound() {
    if (round >= TOTAL_ROUNDS) {
      setFinished(true);
      return;
    }
    setRound((r) => r + 1);
    setCurrent(buildRound());
    setPicked(null);
    setLastScore(null);
    const t = Date.now();
    setRoundStartedAt(t);
    setNow(t);
  }

  useEffect(() => {
    if (finished && !finalSavedRef.current) {
      finalSavedRef.current = true;
      if (totalScore > bestScore && typeof window !== "undefined") {
        window.localStorage.setItem(STORAGE_KEY, String(totalScore));
        setBestScore(totalScore);
      }
    }
  }, [finished, totalScore, bestScore]);

  function restart() {
    setRound(1);
    setCurrent(buildRound());
    setPicked(null);
    setLastScore(null);
    const t = Date.now();
    setRoundStartedAt(t);
    setNow(t);
    setTotalScore(0);
    setFinished(false);
    finalSavedRef.current = false;
  }

  const maxPossible = TOTAL_ROUNDS * 100;
  const stars = totalScore >= maxPossible * 0.85 ? 3 : totalScore >= maxPossible * 0.7 ? 2 : totalScore >= maxPossible * 0.5 ? 1 : 0;
  const isCorrect = picked && picked.name === current.font.name;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-white/50">Game 2</p>
          <h1 className="mt-1 text-3xl font-black">Type Tell</h1>
        </div>
        <Link href="/" className="text-sm text-white/60 hover:text-white">← back</Link>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center text-sm">
        <Stat label="Round" value={`${Math.min(round, TOTAL_ROUNDS)} / ${TOTAL_ROUNDS}`} />
        <Stat label="Score" value={totalScore.toString()} />
        <Stat label="Best" value={bestScore.toString()} />
      </div>

      {!finished ? (
        <>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-8 sm:p-10">
            <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-widest text-white/50">
              <span>Mystery typeface</span>
              <span className="tabular-nums">{(remainingMs / 1000).toFixed(1)}s</span>
            </div>
            <div className="mb-3 h-1 w-full overflow-hidden rounded-full bg-white/10">
              <div className="h-full bg-amber-400 transition-[width] duration-100" style={{ width: `${remainingPct}%` }} />
            </div>
            <p className={`break-words text-3xl leading-tight sm:text-4xl ${current.font.cssClass}`}>
              {current.sample}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {current.options.map((opt) => {
              const isPick = picked?.name === opt.name;
              const isAnswer = opt.name === current.font.name;
              const showResult = picked !== null;
              const variant = !showResult
                ? "border-white/10 bg-white/5 hover:border-white/30 hover:bg-white/[0.07]"
                : isAnswer
                ? "border-emerald-400 bg-emerald-400/10"
                : isPick
                ? "border-rose-400 bg-rose-400/10"
                : "border-white/10 bg-white/[0.03] opacity-60";

              return (
                <button
                  key={opt.name}
                  onClick={() => pick(opt)}
                  disabled={picked !== null}
                  className={`flex items-center justify-between rounded-xl border px-4 py-4 text-left transition ${variant}`}
                >
                  <div>
                    <div className="text-base font-bold">{opt.name}</div>
                    <div className="text-xs text-white/50">{opt.vibe}</div>
                  </div>
                  <span className={`text-xl ${opt.cssClass}`}>Aa</span>
                </button>
              );
            })}
          </div>

          {picked && (
            <div className={`rounded-xl border p-4 text-center ${isCorrect ? "border-emerald-400/30 bg-emerald-400/10" : "border-rose-400/30 bg-rose-400/10"}`}>
              <div className="text-xs uppercase tracking-widest text-white/60">
                {picked.name === "__timeout__" ? "Out of time" : isCorrect ? "Correct" : "Wrong"}
              </div>
              <div className="mt-1 text-2xl font-black">
                {lastScore} <span className="text-base text-white/50">/ 100</span>
              </div>
              <div className="mt-1 text-xs text-white/60">
                It was <span className="font-bold text-white">{current.font.name}</span> — {current.font.vibe}
              </div>
              <button onClick={nextRound} className="mt-4 rounded-lg bg-white px-6 py-2 text-sm font-bold text-black transition hover:bg-white/90">
                {round >= TOTAL_ROUNDS ? "See results →" : "Next round →"}
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-3xl border border-white/10 bg-white/5 p-10 text-center">
          <div className="text-6xl">{"⭐".repeat(Math.max(stars, 1))}{stars === 0 && "💀"}</div>
          <h2 className="mt-4 text-3xl font-black">{totalScore >= maxPossible * 0.85 ? "Type savant" : totalScore >= maxPossible * 0.7 ? "Type fluent" : totalScore >= maxPossible * 0.5 ? "Type curious" : "Try again, friend"}</h2>
          <p className="mt-2 text-white/60">Final score: <span className="font-bold text-white">{totalScore}</span> / {maxPossible}</p>
          <div className="mt-6 flex justify-center gap-3">
            <button onClick={restart} className="rounded-lg bg-amber-400 px-6 py-2 text-sm font-bold text-black hover:bg-amber-300">
              Play again
            </button>
            <Link href="/" className="rounded-lg border border-white/20 px-6 py-2 text-sm font-bold hover:bg-white/10">
              Lobby
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-3">
      <div className="text-[10px] uppercase tracking-widest text-white/50">{label}</div>
      <div className="mt-1 text-lg font-bold tabular-nums">{value}</div>
    </div>
  );
}
