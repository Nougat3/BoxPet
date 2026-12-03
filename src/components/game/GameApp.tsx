"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { unlockAudio } from "@/game/audio";
import { useGameStore } from "@/game/store";
import { Hud } from "@/hud/Hud";
import { world } from "@/lib/world";

const GameCanvas = dynamic(() => import("@/game/GameCanvas"), {
  ssr: false,
  loading: () => <LoadingScreen />,
});

type Screen = "title" | "companion" | "play";

export function GameApp() {
  const [hydrated, setHydrated] = useState(false);
  const [screen, setScreen] = useState<Screen>("title");
  const robotId = useGameStore((s) => s.robotId);

  useEffect(() => {
    void Promise.resolve(useGameStore.persist.rehydrate()).then(() => {
      useGameStore.getState().migrateLegacy();
      setHydrated(true);
    });
  }, []);

  if (!hydrated) return <LoadingScreen />;

  if (screen === "play" && robotId) {
    return (
      <div className="game-root" onPointerDown={unlockAudio}>
        <GameCanvas />
        <Hud
          onExit={() => {
            useGameStore.setState({ modal: null, selectedId: null, placing: null, mode: "play" });
            setScreen("title");
          }}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col justify-center px-4 py-8">
      {screen === "companion" ? (
        <section className="animate-pop space-y-5">
          <h1 className="text-center font-display text-3xl font-black">Valitse robottikaverisi</h1>
          <div className="grid gap-4 sm:grid-cols-3">
            {world.robots.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  unlockAudio();
                  useGameStore.getState().startNew(r.id);
                  setScreen("play");
                }}
                className="toy-card flex flex-col items-center gap-3 p-5 text-center transition hover:-translate-y-1"
                style={{ borderColor: `${r.color}99` }}
              >
                <span className="text-5xl">{r.emoji}</span>
                <span className="text-lg font-black">{r.name}</span>
                <span className="text-sm text-soft">{r.mood}</span>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-bold">{r.superMove}</span>
              </button>
            ))}
          </div>
          <div className="flex justify-center">
            <button type="button" className="toy-btn-soft" onClick={() => setScreen("title")}>
              Takaisin
            </button>
          </div>
        </section>
      ) : (
        <section className="toy-card animate-pop relative overflow-hidden p-8 sm:p-10">
          <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-lemon/50 blur-2xl" />
          <div className="absolute -bottom-8 -left-4 h-36 w-36 rounded-full bg-mint/60 blur-2xl" />
          <div className="relative space-y-6 text-center">
            <div className="animate-bob mx-auto flex h-28 w-28 items-center justify-center rounded-[2rem] bg-coral text-6xl shadow-toy">
              📦
            </div>
            <div className="space-y-2">
              <p className="font-display text-sm font-bold uppercase tracking-[0.2em] text-coral">MiniBox World</p>
              <h1 className="font-display text-3xl font-black sm:text-4xl">Rakenna oma robottikylä</h1>
              <p className="mx-auto max-w-md text-lg text-soft">
                Liiku kylässä, auta metsän olentoja ja kerää oppimalla energiakiteitä. Ei ajastimia, ei
                hyökkäyksiä — omaan tahtiin.
              </p>
            </div>
            <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              {robotId && (
                <button
                  type="button"
                  className="toy-btn-primary"
                  onClick={() => {
                    unlockAudio();
                    setScreen("play");
                  }}
                >
                  Jatka kylään
                </button>
              )}
              <button
                type="button"
                className={robotId ? "toy-btn-soft" : "toy-btn-primary"}
                onClick={() => setScreen("companion")}
              >
                {robotId ? "Uusi peli" : "Aloita"}
              </button>
            </div>
          </div>
        </section>
      )}
      <p className="mt-8 text-center text-xs text-soft">v0.4 · 3D-kylä · Ei kilpailua · Oppiminen on pelin osa</p>
    </div>
  );
}

function LoadingScreen() {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center gap-3 text-lg font-bold text-soft">
      <div className="animate-bob text-5xl">📦</div>
      Avataan MiniBoxia…
    </div>
  );
}
