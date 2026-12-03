"use client";

import { useMemo, useState } from "react";
import { BuildRecipeTask } from "@/components/tasks/BuildRecipeTask";
import { HabitatSortTask } from "@/components/tasks/HabitatSortTask";
import { getNode, getRobot, world } from "@/lib/world";
import type { Progress, Screen, WorldNode } from "@/lib/types";

const initialProgress: Progress = {
  robotId: null,
  completedNodes: [],
  unlockedParts: [],
  playerName: "Seikkailija",
};

export function GameApp() {
  const [screen, setScreen] = useState<Screen>("title");
  const [progress, setProgress] = useState<Progress>(initialProgress);
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
  const [lastReward, setLastReward] = useState<string | null>(null);

  const robot = progress.robotId ? getRobot(progress.robotId) : undefined;
  const activeNode = activeNodeId ? getNode(activeNodeId) : undefined;
  const area = world.areas[0];

  const completedCount = progress.completedNodes.length;
  const totalNodes = area.nodes.length;

  const nextOpenNode = useMemo(() => {
    return area.nodes.find((n) => !progress.completedNodes.includes(n.nodeId));
  }, [area.nodes, progress.completedNodes]);

  function selectRobot(id: string) {
    setProgress((p) => ({ ...p, robotId: id }));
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
    }));
    setLastReward(activeNode.reward.label);
    setScreen("reward");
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
        {robot && (
          <div
            className="flex items-center gap-2 rounded-full border-4 border-white bg-white/80 px-3 py-2 shadow-toy-sm"
            style={{ boxShadow: `0 4px 0 ${robot.color}55` }}
          >
            <span className="animate-bob text-3xl">{robot.emoji}</span>
            <div className="hidden sm:block">
              <p className="text-sm font-bold leading-tight">{robot.name}</p>
              <p className="text-xs text-soft">{progress.unlockedParts.length} osaa</p>
            </div>
          </div>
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
              <button type="button" className="toy-btn-primary" onClick={() => setScreen("companion")}>
                Aloita seikkailu
              </button>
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
                <div className="flex h-24 w-24 items-center justify-center rounded-[1.75rem] bg-white text-5xl shadow-toy-sm animate-bob">
                  {robot.emoji}
                </div>
                <div>
                  <p className="text-sm font-bold uppercase tracking-wide text-soft">MiniBox-koti</p>
                  <h2 className="text-2xl font-black">{robot.name} lepää täällä</h2>
                  <p className="text-soft">Rauhallinen paikka — ei tehtäviä, ei painetta.</p>
                </div>
              </div>
              <div className="grid gap-3 p-4 sm:grid-cols-2">
                <HubTile emoji="🛁" title="Hoito" subtitle="Harjaa ja hehkuta" />
                <HubTile emoji="👗" title="Puku" subtitle="Värit ja hatut pian" />
                <HubTile
                  emoji="⭐"
                  title="Kokoelma"
                  subtitle={`${progress.unlockedParts.length} osaa avattu`}
                />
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
            {progress.unlockedParts.length > 0 && (
              <div className="toy-card p-5">
                <p className="mb-3 font-bold">Robotin uudet osat</p>
                <div className="flex flex-wrap gap-2">
                  {progress.unlockedParts.map((part) => (
                    <span
                      key={part}
                      className="rounded-full bg-lilac/70 px-3 py-1 text-sm font-bold"
                    >
                      {part}
                    </span>
                  ))}
                </div>
              </div>
            )}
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
              {robot.name} sai uuden osan: <strong className="text-ink">{lastReward}</strong>
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button type="button" className="toy-btn-primary" onClick={() => setScreen("forest")}>
                Jatka metsässä
              </button>
              <button type="button" className="toy-btn-soft" onClick={() => setScreen("hub")}>
                Näytä kotona
              </button>
            </div>
          </section>
        )}
      </main>

      <footer className="mt-8 text-center text-xs text-soft">
        Proto v0.1 · Ei mainoksia · Ei kilpailua · Oppiminen on pelin osa
      </footer>
    </div>
  );
}

function HubTile({
  emoji,
  title,
  subtitle,
}: {
  emoji: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="rounded-[1.5rem] border-4 border-white/80 bg-white/60 p-4">
      <div className="text-3xl">{emoji}</div>
      <div className="mt-2 text-lg font-black">{title}</div>
      <div className="text-sm text-soft">{subtitle}</div>
    </div>
  );
}
