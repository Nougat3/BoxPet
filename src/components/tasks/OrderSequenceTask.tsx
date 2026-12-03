"use client";

import { useState } from "react";
import type { OrderSequenceTask as OrderSequenceTaskType } from "@/lib/types";

type Props = {
  task: OrderSequenceTaskType;
  onComplete: () => void;
};

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function OrderSequenceTask({ task, onComplete }: Props) {
  const [pool, setPool] = useState(() => shuffle(task.items));
  const [ordered, setOrdered] = useState<typeof task.items>([]);
  const [message, setMessage] = useState<string | null>(null);

  function pick(id: string) {
    const item = pool.find((entry) => entry.id === id);
    if (!item) return;
    setPool((prev) => prev.filter((entry) => entry.id !== id));
    setOrdered((prev) => [...prev, item]);
    setMessage(null);
  }

  function undo() {
    if (ordered.length === 0) return;
    const last = ordered[ordered.length - 1];
    setOrdered((prev) => prev.slice(0, -1));
    setPool((prev) => [...prev, last]);
    setMessage(null);
  }

  function check() {
    const ids = ordered.map((item) => item.id);
    const ok = ids.every((id, index) => id === task.correctOrder[index]);
    if (ok && ids.length === task.correctOrder.length) {
      setMessage("Täydellinen polku! Tuuli osaa nyt tiensä.");
      window.setTimeout(onComplete, 700);
      return;
    }
    setMessage(`Ei ihan vielä. ${task.hint}`);
  }

  return (
    <div className="space-y-5 animate-pop">
      <p className="text-center text-xl font-bold text-ink">{task.prompt}</p>

      <div className="toy-card mx-auto flex min-h-24 max-w-lg flex-wrap items-center justify-center gap-2 p-4">
        {ordered.length === 0 ? (
          <span className="text-soft">Napauta vuodenajat alle järjestyksessä</span>
        ) : (
          ordered.map((item, index) => (
            <span
              key={`${item.id}-${index}`}
              className="flex flex-col items-center rounded-2xl bg-lemon px-3 py-2 shadow-toy-sm"
            >
              <span className="text-3xl">{item.emoji}</span>
              <span className="text-xs font-bold">{index + 1}. {item.label}</span>
            </span>
          ))
        )}
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        {pool.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => pick(item.id)}
            className="flex flex-col items-center rounded-2xl bg-sky px-4 py-3 shadow-toy-sm transition hover:scale-105 active:translate-y-1"
          >
            <span className="text-4xl">{item.emoji}</span>
            <span className="text-sm font-bold">{item.label}</span>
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
          disabled={ordered.length !== task.correctOrder.length}
        >
          Tarkista järjestys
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
