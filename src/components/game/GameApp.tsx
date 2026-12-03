"use client";

import { useEffect, useMemo, useState } from "react";
import { BuildRecipeTask } from "@/components/tasks/BuildRecipeTask";
import { HabitatSortTask } from "@/components/tasks/HabitatSortTask";
import { OrderSequenceTask } from "@/components/tasks/OrderSequenceTask";
import { RobotAvatar } from "@/components/game/RobotAvatar";
import {
  clearProgress,
  initialProgress,
  loadProgress,
  saveProgress,
} from "@/lib/progress";
import { getNode, getRobot, world } from "@/lib/world";
import type { OutfitId, Progress, Screen, WorldNode } from "@/lib/types";

const OUTFITS: { id: OutfitId; label: string; emoji: string; unlockAt: number }[] = [
  { id: "default", label: "Perus", emoji: "✨", unlockAt: 0 },
  { id: "scarf", label: "Huivi", emoji: "🧣", unlockAt: 1 },
  { id: "hat", label: "Hattu", emoji: "🎩", unlockAt: 2 },
  { id: "cape", label: "Viitta", emoji: "🦸", unlockAt: 3 },
];

const PART_LABELS: Record<string, string> = {
  glow_core: "Hehkuva ydin",
  leaf_wings: "Lehtisiivet",
  season_badge: "Vuodenaika-merkki",
};

export function GameApp() {
  const [hydrated, setHydrated] = useState(false);
  const [screen, setScreen] = useState<Screen>("title");
  const [progress, setProgress] = useState<Progress>(initialProgress);
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
  const [lastReward, setLastReward] = useState<string | null>(null);
  const [careMessage, setCareMessage] = useState<string | null>(null);

  useEffect(() => {
    const saved = loadProgress();
    if (saved?.robotId) {
      setProgress(saved);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (progress.robotId) saveProgress(progress);
  }, [progress, hydrated]);

  const robot = progress.robotId ? getRobot(progress.robotId) : undefined;
  const activeNode = activeNodeId ? getNode(activeNodeId) : undefined;
  const area = world.areas[0];
  const completedCount = progress.completedNodes.length;
  const totalNodes = area.nodes.length;
  const hasSave = Boolean(progress.robotId);

  const nextOpenNode = useMemo(
    () => area.nodes.find((n) => !progress.completedNodes.includes(n.nodeId)),
    [area.nodes, progress.completedNodes],
  );

  function startFresh() {
    clearProgress();
    setProgress(initialProgress);
    setActiveNodeId(null);
    setLastReward(null);
    setCareMessage(null);
    setScreen("companion");
  }

  function continueGame() {
    setScreen("hub");
  }

  function selectRobot(id: string) {
    setProgress({ ...initialProgress, robotId: id });
    setScreen("hub");
  }

  function openChallenge(node: WorldNode) {
    if (progress.completedNodes.includes(node.nodeId)) return;
    setActiveNodeId(node.nodeId);
    setScreen("challenge");
  }

  function completeChallenge() {
    if (!activeNode) return;
    setProgress((p) => ({
      ...p,
      completedNodes: p.completedNodes.includes(activeNode.nodeId)
        ? p.completedNodes
        : [...p.completedNodes, activeNode.nodeId],
      unlockedParts: p.unlockedParts.includes(activeNode.reward.part)
        ? p.unlockedParts
        : [...p.unlockedParts, activeNode.reward.part],
      stamps: p.stamps.includes(activeNode.reward.stamp)
        ? p.stamps
        : [...p.stamps, activeNode.reward.stamp],
    }));
    setLastReward(activeNode.reward.label);
    setScreen("reward");
  }

  function careRobot() {
    setProgress((p) => ({
      ...p,
      careLevel: Math.min(10, p.careLevel + 1),
    }));
    const lines = [
      "Pehmeä harjaus! Robotti hehkuu.",
      "Nappi kiiltää taas.",
      "Ydin lämpenee iloisesti.",
      "Hoito valmis — valmis seikkailuun!",
    ];
    setCareMessage(lines[Math.min(progress.careLevel, lines.length - 1)]);
  }

  if (!hydrated) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-lg font-bold text-soft">
        Avataan MiniBoxia…
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-4 py-6 sm:py-10">
      <header className="mb-6 flex items-center justify-between gap-3">
        <div>
          <p className="font-display text-sm font-bold uppercase tracking-[0.2em] text-coral">
            MiniBox World
          </p>
          <h1 className="font-display text-2xl font-black text-ink sm:text-3xl">
            {screen === "title" ? "Tervetuloa kotiin" : world.title}
          </h1>
        </div>
        {robot && screen !== "title" && screen !== "companion" && (
          <button
            type="button"
            onClick={() => setScreen("hub")}
            className="flex items-center gap-2 rounded-full border-4 border-white bg-white/80 px-3 py-2 shadow-toy-sm"
          >
            <RobotAvatar robot={robot} outfit={progress.outfit} size="md" />
            <div className="hidden text-left sm:block">
              <p className="text-sm font-bold leading-tight">{robot.name}</p>
              <p className="text-xs text-soft">
                {completedCount}/{totalNodes} · hoito {progress.careLevel}
              </p>
            </div>
          </button>
        )}
      </header>

      <main className="flex-1">
        {screen === "title" && (
          <section className="toy-card relative overflow-hidden p-8 sm:p-10 animate-pop">
            <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-lemon/50 blur-2xl" />
            <div className="absolute -bottom-8 -left-4 h-36 w-36 rounded-full bg-mint/60 blur-2xl" />
            <div className="relative space-y-6 text-center">
              <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-[2rem] bg-coral text-6xl shadow-toy animate-bob">
                📦
              </div>
              <div className="space-y-2">
                <h2 className="font-display text-3xl font-black sm:text-4xl">
                  Avaa MiniBoxisi
                </h2>
                <p className="mx-auto max-w-md text-lg text-soft">
                  Kasvata robottieläinkaania pehmeässä askartelumetsässä. Ei kilpailua —
                  vain apua, tutkimista ja oppimista pelin sisällä.
                </p>
              </div>
              <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
                {hasSave && (
                  <button type="button" className="toy-btn-primary" onClick={continueGame}>
                    Jatka seikkailua
                  </button>
                )}
                <button
                  type="button"
                  className={hasSave ? "toy-btn-soft" : "toy-btn-primary"}
                  onClick={startFresh}
                >
                  {hasSave ? "Uusi peli" : "Aloita seikkailu"}
                </button>
              </div>
            </div>
          </section>
        )}

        {screen === "companion" && (
          <section className="space-y-5 animate-pop">
            <p className="text-center text-xl font-bold">Valitse robottikaverisi</p>
            <div className="grid gap-4 sm:grid-cols-3">
              {world.robots.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => selectRobot(r.id)}
                  className="toy-card flex flex-col items-center gap-3 p-5 text-center transition hover:-translate-y-1"
                  style={{ borderColor: `${r.color}99` }}
                >
                  <span className="text-5xl">{r.emoji}</span>
                  <span className="text-lg font-black">{r.name}</span>
                  <span className="text-sm text-soft">{r.mood}</span>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-bold">
                    {r.superMove}
                  </span>
                </button>
              ))}
            </div>
            <div className="flex justify-center">
              <button type="button" className="toy-btn-soft" onClick={() => setScreen("title")}>
                Takaisin
              </button>
            </div>
          </section>
        )}

        {screen === "hub" && robot && (
          <section className="space-y-5 animate-pop">
            <div className="toy-card overflow-hidden">
              <div
                className="flex items-center gap-4 p-6"
                style={{
                  background: `linear-gradient(135deg, ${robot.color}33, #fff6e8)`,
                }}
              >
                <RobotAvatar
                  robot={robot}
                  outfit={progress.outfit}
                  size="lg"
                  glow={progress.careLevel >= 3}
                />
                <div>
                  <p className="text-sm font-bold uppercase tracking-wide text-soft">
                    MiniBox-koti
                  </p>
                  <h2 className="text-2xl font-black">{robot.name} lepää täällä</h2>
                  <p className="text-soft">Rauhallinen paikka — ei tehtäväpainetta.</p>
                </div>
              </div>
              <div className="grid gap-3 p-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    setCareMessage(null);
                    setScreen("care");
                  }}
                  className="rounded-[1.5rem] border-4 border-white bg-sky/70 p-4 text-left shadow-toy-sm transition hover:-translate-y-0.5"
                >
                  <div className="text-3xl">🛁</div>
                  <div className="mt-2 text-lg font-black">Hoito</div>
                  <div className="text-sm text-soft">Taso {progress.careLevel}/10</div>
                </button>
                <button
                  type="button"
                  onClick={() => setScreen("dress")}
                  className="rounded-[1.5rem] border-4 border-white bg-blush/80 p-4 text-left shadow-toy-sm transition hover:-translate-y-0.5"
                >
                  <div className="text-3xl">👗</div>
                  <div className="mt-2 text-lg font-black">Puku</div>
                  <div className="text-sm text-soft">Asusteet auki avaamalla osia</div>
                </button>
                <button
                  type="button"
                  onClick={() => setScreen("collection")}
                  className="rounded-[1.5rem] border-4 border-white bg-lilac/70 p-4 text-left shadow-toy-sm transition hover:-translate-y-0.5"
                >
                  <div className="text-3xl">⭐</div>
                  <div className="mt-2 text-lg font-black">Kokoelma</div>
                  <div className="text-sm text-soft">
                    {progress.unlockedParts.length} osaa · {progress.stamps.length} merkkiä
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setScreen("forest")}
                  className="rounded-[1.5rem] border-4 border-white bg-mint/80 p-4 text-left shadow-toy-sm transition hover:-translate-y-0.5"
                >
                  <div className="text-3xl">🌲</div>
                  <div className="mt-2 text-lg font-black">Elämän metsä</div>
                  <div className="text-sm text-soft">
                    {completedCount}/{totalNodes} apua annettu
                  </div>
                </button>
              </div>
            </div>
            <div className="flex justify-center">
              <button type="button" className="toy-btn-soft text-sm" onClick={() => setScreen("title")}>
                Alkuun
              </button>
            </div>
          </section>
        )}

        {screen === "care" && robot && (
          <section className="space-y-5 animate-pop">
            <div className="toy-card space-y-5 p-6 text-center">
              <RobotAvatar robot={robot} outfit={progress.outfit} size="xl" glow />
              <h2 className="text-2xl font-black">Hoida {robot.name}</h2>
              <p className="text-soft">Napauta hoitaaksesi — ei kiirettä, ei pisteitä.</p>
              <div className="mx-auto h-4 max-w-xs overflow-hidden rounded-full bg-white">
                <div
                  className="h-full rounded-full bg-coral transition-all"
                  style={{ width: `${progress.careLevel * 10}%` }}
                />
              </div>
              <button type="button" className="toy-btn-primary" onClick={careRobot}>
                Harjaa & hehkuta
              </button>
              {careMessage && <p className="font-bold text-ink">{careMessage}</p>}
            </div>
            <div className="flex justify-center">
              <button type="button" className="toy-btn-soft" onClick={() => setScreen("hub")}>
                Takaisin kotiin
              </button>
            </div>
          </section>
        )}

        {screen === "dress" && robot && (
          <section className="space-y-5 animate-pop">
            <div className="toy-card space-y-5 p-6 text-center">
              <RobotAvatar robot={robot} outfit={progress.outfit} size="xl" />
              <h2 className="text-2xl font-black">Pukuhuone</h2>
              <p className="text-soft">Uusia asusteita aukeaa, kun autat metsässä.</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {OUTFITS.map((outfit) => {
                  const unlocked = progress.unlockedParts.length >= outfit.unlockAt;
                  const active = progress.outfit === outfit.id;
                  return (
                    <button
                      key={outfit.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => setProgress((p) => ({ ...p, outfit: outfit.id }))}
                      className={`rounded-2xl border-4 px-4 py-3 font-bold shadow-toy-sm disabled:opacity-45 ${
                        active ? "border-coral bg-lemon" : "border-white bg-white/80"
                      }`}
                    >
                      <span className="mr-2 text-2xl">{unlocked ? outfit.emoji : "🔒"}</span>
                      {outfit.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex justify-center">
              <button type="button" className="toy-btn-soft" onClick={() => setScreen("hub")}>
                Takaisin kotiin
              </button>
            </div>
          </section>
        )}

        {screen === "collection" && robot && (
          <section className="space-y-5 animate-pop">
            <div className="toy-card space-y-4 p-6">
              <h2 className="text-2xl font-black">Kokoelma</h2>
              <div>
                <p className="mb-2 font-bold">Robotin osat</p>
                <div className="flex flex-wrap gap-2">
                  {progress.unlockedParts.length === 0 && (
                    <span className="text-soft">Auta metsässä avataksesi osia.</span>
                  )}
                  {progress.unlockedParts.map((part) => (
                    <span
                      key={part}
                      className="rounded-full bg-lilac/70 px-3 py-1 text-sm font-bold"
                    >
                      {PART_LABELS[part] ?? part}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 font-bold">Merkit</p>
                <div className="flex flex-wrap gap-2">
                  {progress.stamps.length === 0 && (
                    <span className="text-soft">Ei merkkejä vielä.</span>
                  )}
                  {progress.stamps.map((stamp) => (
                    <span
                      key={stamp}
                      className="rounded-full bg-mint px-3 py-1 text-sm font-bold"
                    >
                      🏅 {stamp}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-center">
              <button type="button" className="toy-btn-soft" onClick={() => setScreen("hub")}>
                Takaisin kotiin
              </button>
            </div>
          </section>
        )}

        {screen === "forest" && (
          <section className="space-y-5 animate-pop">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-black">{area.title}</h2>
                <p className="text-soft">Auta ystäviä — oppiminen lataa superavun.</p>
              </div>
              <button type="button" className="toy-btn-soft" onClick={() => setScreen("hub")}>
                Kotiin
              </button>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-white/80">
              <div
                className="h-full rounded-full bg-coral transition-all"
                style={{ width: `${(completedCount / totalNodes) * 100}%` }}
              />
            </div>
            <div className="space-y-3">
              {area.nodes.map((node, index) => {
                const done = progress.completedNodes.includes(node.nodeId);
                const locked =
                  !done &&
                  index > 0 &&
                  !progress.completedNodes.includes(area.nodes[index - 1].nodeId);
                return (
                  <button
                    key={node.nodeId}
                    type="button"
                    disabled={done || locked}
                    onClick={() => openChallenge(node)}
                    className="toy-card flex w-full items-center gap-4 p-5 text-left disabled:opacity-60"
                  >
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky text-2xl">
                      {done ? "✅" : locked ? "🌫️" : "✨"}
                    </span>
                    <span className="flex-1">
                      <span className="block text-lg font-black">{node.title}</span>
                      <span className="block text-sm text-soft">
                        {done ? "Valmis!" : locked ? "Aukeaa pian" : node.story}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            {completedCount === totalNodes && (
              <p className="rounded-2xl bg-lemon/70 px-4 py-3 text-center font-bold">
                Metsäpolku selvitetty! Palaa kotiin ihailemaan robottiasi.
              </p>
            )}
            {nextOpenNode && completedCount < totalNodes && (
              <p className="text-center text-sm text-soft">
                Seuraavaksi: {nextOpenNode.title}
              </p>
            )}
          </section>
        )}

        {screen === "challenge" && activeNode && robot && (
          <section className="space-y-5">
            <div className="toy-card space-y-2 p-5 animate-pop">
              <p className="text-sm font-bold uppercase tracking-wide text-coral">
                {robot.name} lataa: {activeNode.superMove}
              </p>
              <h2 className="text-2xl font-black">{activeNode.title}</h2>
              <p className="text-soft">{activeNode.story}</p>
            </div>
            {(() => {
              const task = activeNode.task;
              switch (task.type) {
                case "build_recipe":
                  return <BuildRecipeTask task={task} onComplete={completeChallenge} />;
                case "habitat_sort":
                  return <HabitatSortTask task={task} onComplete={completeChallenge} />;
                case "order_sequence":
                  return <OrderSequenceTask task={task} onComplete={completeChallenge} />;
                default: {
                  const _exhaustive: never = task;
                  return _exhaustive;
                }
              }
            })()}
            <div className="flex justify-center">
              <button type="button" className="toy-btn-soft" onClick={() => setScreen("forest")}>
                Takaisin metsään
              </button>
            </div>
          </section>
        )}

        {screen === "reward" && robot && (
          <section className="toy-card space-y-6 p-8 text-center animate-pop">
            <div className="text-6xl animate-sparkle">🌟</div>
            <h2 className="text-3xl font-black">Superapu onnistui!</h2>
            <p className="text-lg text-soft">
              {robot.name} sai uuden osan:{" "}
              <strong className="text-ink">{lastReward}</strong>
            </p>
            <RobotAvatar robot={robot} outfit={progress.outfit} size="xl" glow />
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                className="toy-btn-primary"
                onClick={() => setScreen(completedCount >= totalNodes ? "hub" : "forest")}
              >
                {completedCount >= totalNodes ? "Kotiin juhlimaan" : "Jatka metsässä"}
              </button>
              <button type="button" className="toy-btn-soft" onClick={() => setScreen("hub")}>
                Näytä kotona
              </button>
            </div>
          </section>
        )}
      </main>

      <footer className="mt-8 text-center text-xs text-soft">
        Proto v0.2 · Ei mainoksia · Ei kilpailua · Oppiminen on pelin osa
      </footer>
    </div>
  );
}
