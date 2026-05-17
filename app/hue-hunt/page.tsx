"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";

const TOTAL_ROUNDS = 10;
const STORAGE_KEY = "wildanoel-arcade.hue-hunt.best";

type Hsl = { h: number; s: number; l: number };

function randomTarget(): Hsl {
  return {
    h: Math.floor(Math.random() * 360),
    s: 30 + Math.floor(Math.random() * 60), // 30..90
    l: 30 + Math.floor(Math.random() * 50), // 30..80
  };
}

function hslString({ h, s, l }: Hsl) {
  return `hsl(${h} ${s}% ${l}%)`;
}

/** Score per round: 0..100 — weighted hue heavier than s/l. */
function scoreRound(target: Hsl, guess: Hsl): number {
  const hueDiff = Math.min(Math.abs(target.h - guess.h), 360 - Math.abs(target.h - guess.h)); // 0..180
  const sDiff = Math.abs(target.s - guess.s); // 0..100
  const lDiff = Math.abs(target.l - guess.l); // 0..100
  const huePenalty = (hueDiff / 180) * 60; // hue worth 60%
  const sPenalty = (sDiff / 100) * 20;
  const lPenalty = (lDiff / 100) * 20;
  return Math.max(0, Math.round(100 - (huePenalty + sPenalty + lPenalty)));
}

export default function HueHuntPage() {
  const [round, setRound] = useState(1);
  const [target, setTarget] = useState<Hsl>(() => randomTarget());
  const [guess, setGuess] = useState<Hsl>({ h: 180, s: 50, l: 50 });
  const [locked, setLocked] = useState(false);
  const [lastScore, setLastScore] = useState<number | null>(null);
  const [totalScore, setTotalScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const finalSavedRef = useRef(false);

  useEffect(() => {
    const raw = typeof window !== "undefined" ? window.localStorage.getItem(STORAGE_KEY) : null;
    if (raw) setBestScore(parseInt(raw, 10) || 0);
  }, []);

  const targetCss = useMemo(() => hslString(target), [target]);
  const guessCss = useMemo(() => hslString(guess), [guess]);
  const liveScore = useMemo(() => scoreRound(target, guess), [target, guess]);

  function lockGuess() {
    if (locked || finished) return;
    setLocked(true);
    setLastScore(liveScore);
    setTotalScore((s) => s + liveScore);
  }

  function nextRound() {
    if (round >= TOTAL_ROUNDS) {
      setFinished(true);
      return;
    }
    setRound((r) => r + 1);
    setTarget(randomTarget());
    setGuess({ h: Math.floor(Math.random() * 360), s: 50, l: 50 });
    setLocked(false);
    setLastScore(null);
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
    setTarget(randomTarget());
    setGuess({ h: 180, s: 50, l: 50 });
    setLocked(false);
    setLastScore(null);
    setTotalScore(0);
    setFinished(false);
    finalSavedRef.current = false;
  }

  const maxPossible = TOTAL_ROUNDS * 100;
  const stars = totalScore >= maxPossible * 0.85 ? 3 : totalScore >= maxPossible * 0.7 ? 2 : totalScore >= maxPossible * 0.5 ? 1 : 0;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-white/50">Game 1</p>
          <h1 className="mt-1 text-3xl font-black">Hue Hunt</h1>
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
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="mb-2 text-xs uppercase tracking-widest text-white/50">Target</div>
              <div
                className="aspect-square w-full rounded-xl shadow-2xl"
                style={{ backgroundColor: targetCss }}
                aria-label="target color"
              />
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-widest text-white/50">
                <span>Your guess</span>
                <span className="text-white/70">{liveScore}%</span>
              </div>
              <div
                className="aspect-square w-full rounded-xl shadow-2xl transition-colors"
                style={{ backgroundColor: guessCss }}
                aria-label="guess color"
              />
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-5">
            <Slider label="Hue" min={0} max={360} value={guess.h} onChange={(v) => !locked && setGuess({ ...guess, h: v })} unit="°" />
            <Slider label="Saturation" min={0} max={100} value={guess.s} onChange={(v) => !locked && setGuess({ ...guess, s: v })} unit="%" />
            <Slider label="Lightness" min={0} max={100} value={guess.l} onChange={(v) => !locked && setGuess({ ...guess, l: v })} unit="%" />

            {locked && lastScore !== null && (
              <div className="rounded-xl border border-fuchsia-500/30 bg-fuchsia-500/10 p-4 text-center">
                <div className="text-xs uppercase tracking-widest text-fuchsia-300/80">Round score</div>
                <div className="mt-1 text-3xl font-black">{lastScore}<span className="text-base text-white/50">/100</span></div>
                <div className="mt-1 text-xs text-white/60">
                  Target: {Math.round(target.h)}° · {Math.round(target.s)}% · {Math.round(target.l)}%
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3">
              {!locked ? (
                <button onClick={lockGuess} className="rounded-lg bg-fuchsia-500 px-6 py-2 text-sm font-bold transition hover:bg-fuchsia-400">
                  Lock in guess
                </button>
              ) : (
                <button onClick={nextRound} className="rounded-lg bg-white px-6 py-2 text-sm font-bold text-black transition hover:bg-white/90">
                  {round >= TOTAL_ROUNDS ? "See results →" : "Next round →"}
                </button>
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="rounded-3xl border border-white/10 bg-white/5 p-10 text-center">
          <div className="text-6xl">{"⭐".repeat(Math.max(stars, 1))}{stars === 0 && "💀"}</div>
          <h2 className="mt-4 text-3xl font-black">Eyes of {totalScore >= maxPossible * 0.85 ? "a wizard" : totalScore >= maxPossible * 0.7 ? "a designer" : totalScore >= maxPossible * 0.5 ? "an apprentice" : "an intern"}</h2>
          <p className="mt-2 text-white/60">Final score: <span className="font-bold text-white">{totalScore}</span> / {maxPossible}</p>
          {totalScore > bestScore - 1 && totalScore === bestScore && bestScore > 0 && (
            <p className="mt-1 text-xs text-fuchsia-300">🏆 New personal best</p>
          )}
          <div className="mt-6 flex justify-center gap-3">
            <button onClick={restart} className="rounded-lg bg-fuchsia-500 px-6 py-2 text-sm font-bold hover:bg-fuchsia-400">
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

function Slider({
  label, min, max, value, onChange, unit,
}: {
  label: string; min: number; max: number; value: number; onChange: (v: number) => void; unit: string;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="font-bold uppercase tracking-widest text-white/70">{label}</span>
        <span className="tabular-nums text-white/60">{value}{unit}</span>
      </div>
      <input
        type="range"
        className="slider"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value, 10))}
      />
    </div>
  );
}
