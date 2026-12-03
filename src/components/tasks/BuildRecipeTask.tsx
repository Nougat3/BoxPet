"use client";

import { useState } from "react";
import type { BuildRecipeTask as BuildRecipeTaskType } from "@/lib/types";

type Props = {
  task: BuildRecipeTaskType;
  onComplete: () => void;
};

export function BuildRecipeTask({ task, onComplete }: Props) {
  const [selected, setSelected] = useState<number[]>([]);
  const [available, setAvailable] = useState(task.blocks);
  const [message, setMessage] = useState<string | null>(null);
  const sum = selected.reduce((a, b) => a + b, 0);

  function pick(value: number, index: number) {
    setMessage(null);
    setSelected((prev) => [...prev, value]);
    setAvailable((prev) => prev.filter((_, i) => i !== index));
  }

  function undo() {
    if (selected.length === 0) return;
    const last = selected[selected.length - 1];
    setSelected((prev) => prev.slice(0, -1));
    setAvailable((prev) => [...prev, last]);
    setMessage(null);
  }

  function check() {
    if (sum === task.target) {
      setMessage("Juuri sopivasti! Silta saa energiaa.");
      window.setTimeout(onComplete, 700);
      return;
    }
    if (sum > task.target) {
      setMessage(`Nyt on ${sum} — vähän liikaa. ${task.hint}`);
      return;
    }
    setMessage(`Nyt on ${sum}. Tarvitaan vielä ${task.target - sum}. ${task.hint}`);
  }

  return (
    <div className="space-y-5 animate-pop">
      <p className="text-center text-xl font-bold text-ink">{task.prompt}</p>
      <div className="toy-card mx-auto flex min-h-24 max-w-md items-center justify-center gap-2 p-4">
        {selected.length === 0 ? (
          <span className="text-soft">Napauta palikoita alle</span>
        ) : (
          selected.map((n, i) => (
            <span
              key={`${n}-${i}`}
              className="flex h-14 w-14 items-center justify-center rounded-2xl bg-lemon text-2xl font-black shadow-toy-sm"
            >
              {n}
            </span>
          ))
        )}
      </div>
      <p className="text-center text-3xl font-black text-coral">
        {sum} <span className="text-lg font-bold text-soft">/ {task.target}</span>
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        {available.map((n, i) => (
          <button
            key={`${n}-${i}`}
            type="button"
            onClick={() => pick(n, i)}
            className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky text-2xl font-black shadow-toy-sm transition hover:scale-105 active:translate-y-1"
          >
            {n}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" className="toy-btn-soft" onClick={undo}>
          Peru
        </button>
        <button
          type="button"
          className="toy-btn-primary"
          onClick={check}
          disabled={selected.length === 0}
        >
          Kokeile
        </button>
      </div>
      {message && (
        <p className="rounded-2xl bg-white/80 px-4 py-3 text-center text-base font-semibold text-ink">
          {message}
        </p>
      )}
    </div>
  );
}
