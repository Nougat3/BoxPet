"use client";

import { useMemo, useState } from "react";
import type { HabitatSortTask as HabitatSortTaskType } from "@/lib/types";

type Props = {
  task: HabitatSortTaskType;
  onComplete: () => void;
};

export function HabitatSortTask({ task, onComplete }: Props) {
  const [placements, setPlacements] = useState<Record<string, string>>({});
  const [dragging, setDragging] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const unplaced = useMemo(
    () => task.items.filter((item) => !placements[item.id]),
    [placements, task.items],
  );

  const allPlaced = task.items.every((item) => placements[item.id]);

  function place(itemId: string, habitatId: string) {
    setPlacements((prev) => ({ ...prev, [itemId]: habitatId }));
    setDragging(null);
    setMessage(null);
  }

  function resetItem(itemId: string) {
    setPlacements((prev) => {
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
  }

  function check() {
    const wrong = task.items.filter((item) => placements[item.id] !== item.habitat);
    if (wrong.length === 0) {
      setMessage("Kaikki löysivät kodin! Hienoa.");
      window.setTimeout(onComplete, 700);
      return;
    }
    setMessage(`Vielä ${wrong.length} väärässä paikassa. ${task.hint}`);
  }

  return (
    <div className="space-y-5 animate-pop">
      <p className="text-center text-xl font-bold text-ink">{task.prompt}</p>

      <div className="flex min-h-20 flex-wrap justify-center gap-3">
        {unplaced.map((item) => (
          <button
            key={item.id}
            type="button"
            draggable
            onDragStart={() => setDragging(item.id)}
            onClick={() => setDragging(item.id)}
            className={`flex flex-col items-center rounded-2xl bg-white px-4 py-3 shadow-toy-sm ${
              dragging === item.id ? "ring-4 ring-coral" : ""
            }`}
          >
            <span className="text-4xl">{item.emoji}</span>
            <span className="text-sm font-bold">{item.label}</span>
          </button>
        ))}
        {unplaced.length === 0 && (
          <p className="text-soft">Kaikki sijoitettu — kokeile vastausta</p>
        )}
      </div>

      {dragging && (
        <p className="text-center text-sm font-semibold text-coral">
          Valittu — napauta nyt oikeaa kotia
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        {task.habitats.map((habitat) => {
          const residents = task.items.filter(
            (item) => placements[item.id] === habitat.id,
          );
          return (
            <button
              key={habitat.id}
              type="button"
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => dragging && place(dragging, habitat.id)}
              onClick={() => dragging && place(dragging, habitat.id)}
              className="toy-card flex min-h-36 flex-col items-center gap-2 p-4 text-left"
            >
              <span className="text-3xl">{habitat.emoji}</span>
              <span className="font-bold">{habitat.label}</span>
              <div className="flex flex-wrap justify-center gap-2">
                {residents.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      resetItem(item.id);
                    }}
                    className="rounded-xl bg-mint px-2 py-1 text-2xl"
                    title="Palauta"
                  >
                    {item.emoji}
                  </button>
                ))}
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          className="toy-btn-primary"
          onClick={check}
          disabled={!allPlaced}
        >
          Tarkista kodit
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
