"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { CONTENT, STARTERS } from "@/core/content";
import { TRAINER_PRESETS } from "@/core/save";
import { unlockAudio } from "@/game/audio";
import { useGameStore } from "@/game/store";
import { Hud } from "@/hud/Hud";
import { PetPortrait, TrainerFace, TypeBadge } from "@/hud/ui";

const GameCanvas = dynamic(() => import("@/game/GameCanvas"), {
  ssr: false,
  loading: () => <LoadingScreen />,
});

const Showcase = dynamic(() => import("@/game/Showcase"), { ssr: false });

const PARADE = ["pahvipupu", "lehtipollo", "kipinakettu", "nappihiiri", "purosammakko"] as const;

type Screen = "title" | "create" | "starter" | "play";

export function GameApp() {
  const [hydrated, setHydrated] = useState(false);
  const [screen, setScreen] = useState<Screen>("title");
  const [name, setName] = useState("");
  const [look, setLook] = useState(0);
  const [starter, setStarter] = useState<string | null>(null);
  const hasSave = useGameStore((s) => Boolean(s.trainer));

  useEffect(() => {
    void Promise.resolve(useGameStore.persist.rehydrate()).then(() => {
      useGameStore.getState().afterLoad();
      setHydrated(true);
    });
  }, []);

  if (!hydrated) return <LoadingScreen />;

  if (screen === "play" && hasSave) {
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
      {screen === "create" && (
        <section className="toy-card animate-pop space-y-5 p-6">
          <h1 className="text-center font-display text-3xl font-black">Kuka sinä olet?</h1>
          <div className="flex justify-center">
            <TrainerFace look={TRAINER_PRESETS[look]} size={96} />
          </div>
          <input
            value={name}
            maxLength={12}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nimesi"
            aria-label="Nimesi"
            className="w-full rounded-2xl border-4 border-white bg-white px-4 py-3 text-center font-display text-2xl font-black"
          />
          <div className="flex flex-wrap justify-center gap-3">
            {TRAINER_PRESETS.map((p, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Ulkonäkö ${i + 1}`}
                onClick={() => setLook(i)}
                className={`rounded-full ${look === i ? "ring-4 ring-coral" : ""}`}
              >
                <TrainerFace look={p} size={56} />
              </button>
            ))}
          </div>
          <div className="flex justify-center gap-2">
            <button type="button" className="toy-btn-soft" onClick={() => setScreen("title")}>
              Takaisin
            </button>
            <button
              type="button"
              className="toy-btn-primary"
              disabled={!name.trim()}
              onClick={() => setScreen("starter")}
            >
              Seuraava
            </button>
          </div>
        </section>
      )}

      {screen === "starter" && (
        <section className="animate-pop space-y-4">
          <h1 className="text-center font-display text-3xl font-black">Valitse ensimmäinen BoxPet-kaverisi</h1>
          <p className="text-center font-bold text-soft">Napauta kaveria, niin se herää!</p>
          <div className="h-64 w-full sm:h-80">
            <Showcase species={STARTERS} selected={starter} onSelect={setStarter} />
          </div>
          {starter ? (
            <div key={starter} className="toy-card animate-pop flex items-center gap-4 p-4">
              <PetPortrait species={starter} size="lg" />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-2xl font-black">{CONTENT.species[starter].name}</span>
                  <TypeBadge type={CONTENT.species[starter].type} />
                </div>
                <p className="text-sm text-soft">{CONTENT.species[starter].dex}</p>
              </div>
            </div>
          ) : (
            <p className="text-center text-sm font-bold text-soft">
              Kipinä 🔥 voittaa Lehden 🍃, Lehti voittaa Kiteen 💧 ja Kide voittaa Kipinän.
            </p>
          )}
          <div className="flex justify-center gap-2">
            <button type="button" className="toy-btn-soft" onClick={() => setScreen("create")}>
              Takaisin
            </button>
            <button
              type="button"
              className="toy-btn-primary"
              disabled={!starter}
              onClick={() => {
                if (!starter) return;
                unlockAudio();
                useGameStore.getState().newGame({ name: name.trim(), look: TRAINER_PRESETS[look] }, starter);
                setScreen("play");
              }}
            >
              {starter ? `Valitse ${CONTENT.species[starter].name}!` : "Valitse kaveri"}
            </button>
          </div>
        </section>
      )}

      {screen === "title" && (
        <section className="toy-card animate-pop relative overflow-hidden p-8 sm:p-10">
          <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-lemon/50 blur-2xl" />
          <div className="absolute -bottom-8 -left-4 h-36 w-36 rounded-full bg-mint/60 blur-2xl" />
          <div className="relative space-y-6 text-center">
            <div className="-mx-6 -mt-6 h-56 sm:-mx-8 sm:h-72">
              <Showcase species={PARADE} lively />
            </div>
            <div className="space-y-2">
              <p className="font-display text-sm font-bold uppercase tracking-[0.2em] text-coral">MiniBox World</p>
              <h1 className="font-display text-3xl font-black sm:text-4xl">BoxPets-seikkailu</h1>
              <p className="mx-auto max-w-md text-lg text-soft">
                Seikkaile metsissä, kohtaa villejä BoxPetejä, ottele ja nappaa kavereita. Voita mestarit, hoida
                kavereitasi ja osta kolikoilla vaatteita ja uusia iskuja!
              </p>
            </div>
            <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              {hasSave && (
                <button
                  type="button"
                  className="toy-btn-primary"
                  onClick={() => {
                    unlockAudio();
                    setScreen("play");
                  }}
                >
                  Jatka seikkailua
                </button>
              )}
              <button
                type="button"
                className={hasSave ? "toy-btn-soft" : "toy-btn-primary"}
                onClick={() => {
                  if (hasSave && !window.confirm("Aloitetaanko uusi peli? Nykyinen tallennus korvataan.")) return;
                  setScreen("create");
                }}
              >
                {hasSave ? "Uusi peli" : "Aloita"}
              </button>
            </div>
          </div>
        </section>
      )}
      <p className="mt-8 text-center text-xs text-soft">v0.5 · BoxPets · Tallentuu tälle laitteelle</p>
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
