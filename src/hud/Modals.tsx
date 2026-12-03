"use client";

import type { ReactNode } from "react";
import { RobotAvatar } from "@/components/game/RobotAvatar";
import { BuildRecipeTask } from "@/components/tasks/BuildRecipeTask";
import { HabitatSortTask } from "@/components/tasks/HabitatSortTask";
import { OrderSequenceTask } from "@/components/tasks/OrderSequenceTask";
import { FOREST_DECOR, VILLAGE_DEFAULT_ENTITIES } from "@/game/content";
import { REPLAY_ENERGY, useGameStore } from "@/game/store";
import type { Modal } from "@/game/types";
import { getNode, getRobot, world } from "@/lib/world";
import type { OutfitId, WorldNode } from "@/lib/types";

const OUTFITS: { id: OutfitId; label: string; emoji: string; parts: number; shopLevel: number }[] = [
  { id: "default", label: "Perus", emoji: "✨", parts: 0, shopLevel: 1 },
  { id: "scarf", label: "Huivi", emoji: "🧣", parts: 1, shopLevel: 1 },
  { id: "hat", label: "Hattu", emoji: "🎩", parts: 2, shopLevel: 1 },
  { id: "cape", label: "Viitta", emoji: "🦸", parts: 3, shopLevel: 1 },
  { id: "crown", label: "Kruunu", emoji: "👑", parts: 0, shopLevel: 2 },
];

const PART_LABELS: Record<string, string> = {
  glow_core: "Hehkuva ydin",
  leaf_wings: "Lehtisiivet",
  season_badge: "Vuodenaika-merkki",
};

const TOTAL_SURPRISES =
  VILLAGE_DEFAULT_ENTITIES.filter((e) => e.surprise).length + FOREST_DECOR.filter((e) => e.surprise).length;

export function Modals() {
  const modal = useGameStore((s) => s.modal);
  if (!modal) return null;
  return (
    <div className="pointer-events-auto absolute inset-0 z-50 flex items-end justify-center bg-ink/40 p-3 backdrop-blur-[2px] sm:items-center">
      <ModalBody modal={modal} />
    </div>
  );
}

function ModalBody({ modal }: { modal: Modal }) {
  switch (modal.kind) {
    case "care":
      return <CareModal />;
    case "dress":
      return <DressModal />;
    case "collection":
      return <CollectionModal />;
    case "challenge":
      return <ChallengeModal nodeId={modal.nodeId} replay={modal.replay} />;
    case "reward":
      return <RewardModal label={modal.label} energy={modal.energy} buttons={modal.buttons} />;
    case "replayPrompt":
      return <ReplayModal nodeId={modal.nodeId} />;
    default: {
      const _exhaustive: never = modal;
      return _exhaustive;
    }
  }
}

function Sheet({ title, children, wide }: { title: string; children: ReactNode; wide?: boolean }) {
  const close = () => useGameStore.getState().openModal(null);
  return (
    <div
      className={`animate-pop max-h-[92dvh] w-full overflow-y-auto rounded-[2rem] border-4 border-white bg-cream p-5 shadow-toy ${
        wide ? "max-w-2xl" : "max-w-md"
      }`}
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-black text-ink">{title}</h2>
        <button
          type="button"
          aria-label="Sulje"
          onClick={close}
          className="flex h-10 w-10 items-center justify-center rounded-full border-4 border-white bg-white text-xl font-black text-soft shadow-toy-sm"
        >
          ×
        </button>
      </div>
      {children}
    </div>
  );
}

function useRobot() {
  const robotId = useGameStore((s) => s.robotId);
  return robotId ? getRobot(robotId) : undefined;
}

function CareModal() {
  const robot = useRobot();
  const outfit = useGameStore((s) => s.outfit);
  const careLevel = useGameStore((s) => s.careLevel);
  const stableLevel = useGameStore((s) => s.entities.find((e) => e.type === "robot_stable")?.level ?? 1);
  const cap = 5 * stableLevel;
  if (!robot) return null;
  const lines = ["Pehmeä harjaus!", "Nappi kiiltää.", "Ydin lämpenee.", "Antenni hehkuu!", "Valmis seikkailuun!"];
  return (
    <Sheet title={`Hoida ${robot.name}`}>
      <div className="flex flex-col items-center gap-4 text-center">
        <RobotAvatar robot={robot} outfit={outfit} size="xl" glow={careLevel > 0} />
        <p className="font-bold text-soft">{careLevel > 0 ? lines[(careLevel - 1) % lines.length] : "Napauta hoitaaksesi."}</p>
        <div className="h-4 w-full max-w-xs overflow-hidden rounded-full bg-white">
          <div className="h-full rounded-full bg-coral transition-all" style={{ width: `${(careLevel / 10) * 100}%` }} />
        </div>
        <p className="text-xs font-bold text-soft">
          Hehku {careLevel}/{cap}
          {cap < 10 && " · päivitä Robottitalli kasvattaaksesi"}
        </p>
        <button type="button" className="toy-btn-primary" onClick={() => useGameStore.getState().care()}>
          🪥 Harjaa & hehkuta
        </button>
      </div>
    </Sheet>
  );
}

function DressModal() {
  const robot = useRobot();
  const outfit = useGameStore((s) => s.outfit);
  const parts = useGameStore((s) => s.unlockedParts.length);
  const shopLevel = useGameStore((s) => s.entities.find((e) => e.type === "dress_shop")?.level ?? 1);
  if (!robot) return null;
  return (
    <Sheet title="Pukimo">
      <div className="flex flex-col items-center gap-4">
        <RobotAvatar robot={robot} outfit={outfit} size="xl" />
        <div className="grid w-full grid-cols-2 gap-2">
          {OUTFITS.map((o) => {
            const unlocked = parts >= o.parts && shopLevel >= o.shopLevel;
            const hint = shopLevel < o.shopLevel ? `Pukimo taso ${o.shopLevel}` : `${o.parts} osaa`;
            return (
              <button
                key={o.id}
                type="button"
                disabled={!unlocked}
                onClick={() => useGameStore.getState().setOutfit(o.id)}
                className={`rounded-2xl border-4 px-3 py-2 text-left font-bold shadow-toy-sm disabled:opacity-50 ${
                  outfit === o.id ? "border-coral bg-lemon" : "border-white bg-white"
                }`}
              >
                <span className="mr-2 text-2xl">{unlocked ? o.emoji : "🔒"}</span>
                {o.label}
                {!unlocked && <span className="block text-xs text-soft">{hint}</span>}
              </button>
            );
          })}
        </div>
      </div>
    </Sheet>
  );
}

function CollectionModal() {
  const parts = useGameStore((s) => s.unlockedParts);
  const stamps = useGameStore((s) => s.stamps);
  const collected = useGameStore((s) => s.collected);
  const museumLevel = useGameStore((s) => s.entities.find((e) => e.type === "museum")?.level ?? 1);
  return (
    <Sheet title="Kokoelmamuseo">
      <div className="space-y-4">
        <section>
          <p className="mb-2 font-black">Robotin osat</p>
          <div className="flex flex-wrap gap-2">
            {parts.length === 0 && <span className="text-soft">Auta metsässä avataksesi osia.</span>}
            {parts.map((p) => (
              <span key={p} className="rounded-full bg-lilac px-3 py-1 text-sm font-bold">
                🔧 {PART_LABELS[p] ?? p}
              </span>
            ))}
          </div>
        </section>
        <section>
          <p className="mb-2 font-black">Merkit</p>
          <div className="flex flex-wrap gap-2">
            {stamps.length === 0 && <span className="text-soft">Ei merkkejä vielä.</span>}
            {stamps.map((s) => (
              <span key={s} className="rounded-full bg-mint px-3 py-1 text-sm font-bold">
                🏅 {s}
              </span>
            ))}
          </div>
        </section>
        <section>
          <p className="mb-1 font-black">Löydetyt yllätykset</p>
          <p className="text-soft">
            {museumLevel >= 2
              ? `${collected.length}/${TOTAL_SURPRISES} — etsi kimaltavia kohtia kylästä ja metsästä!`
              : `${collected.length} löydetty. Päivitä museo nähdäksesi, montako on piilossa.`}
          </p>
        </section>
      </div>
    </Sheet>
  );
}

function ChallengeModal({ nodeId, replay }: { nodeId: string; replay: boolean }) {
  const robot = useRobot();
  const node = getNode(nodeId);
  if (!node || !robot) return null;
  const done = () => useGameStore.getState().completeChallenge(nodeId, replay);
  return (
    <Sheet title={node.title} wide>
      <div className="space-y-4">
        <div className="rounded-2xl bg-white p-4">
          <p className="text-sm font-black uppercase tracking-wide text-coral">
            {robot.name} lataa supervoimaa: {robot.superMove}
          </p>
          <p className="text-soft">{node.story}</p>
          {replay && <p className="mt-1 text-xs font-bold text-soft">Harjoituskierros · +{REPLAY_ENERGY} 💎</p>}
        </div>
        <TaskView node={node} onComplete={done} />
      </div>
    </Sheet>
  );
}

function TaskView({ node, onComplete }: { node: WorldNode; onComplete: () => void }) {
  const task = node.task;
  switch (task.type) {
    case "build_recipe":
      return <BuildRecipeTask task={task} onComplete={onComplete} />;
    case "habitat_sort":
      return <HabitatSortTask task={task} onComplete={onComplete} />;
    case "order_sequence":
      return <OrderSequenceTask task={task} onComplete={onComplete} />;
    default: {
      const _exhaustive: never = task;
      return _exhaustive;
    }
  }
}

function RewardModal({ label, energy, buttons }: { label: string | null; energy: number; buttons: number }) {
  const robot = useRobot();
  const outfit = useGameStore((s) => s.outfit);
  const completed = useGameStore((s) => s.completedNodes.length);
  const total = world.areas[0].nodes.length;
  const s = useGameStore.getState();
  if (!robot) return null;
  const allDone = completed >= total;
  return (
    <Sheet title="Superapu onnistui!">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="animate-sparkle text-6xl">🌟</div>
        <RobotAvatar robot={robot} outfit={outfit} size="xl" glow />
        {label && (
          <p className="text-lg">
            {robot.name} sai uuden osan: <strong>{label}</strong>
          </p>
        )}
        <div className="flex gap-3">
          <span className="rounded-full bg-ink px-4 py-2 font-display text-xl font-black text-white">+{energy} 💎</span>
          {buttons > 0 && (
            <span className="rounded-full bg-ink px-4 py-2 font-display text-xl font-black text-white">+{buttons} 🔘</span>
          )}
        </div>
        <p className="text-sm font-bold text-soft">Energia odottaa kylän Energiakaivolla — kerää se ja päivitä rakennuksia!</p>
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" className="toy-btn-primary" onClick={() => s.openModal(null)}>
            {allDone ? "Jatka tutkimista" : "Jatka metsässä"}
          </button>
          <button type="button" className="toy-btn-soft" onClick={() => s.setScene("village")}>
            🏠 Kotiin
          </button>
        </div>
      </div>
    </Sheet>
  );
}

function ReplayModal({ nodeId }: { nodeId: string }) {
  const node = getNode(nodeId);
  const s = useGameStore.getState();
  if (!node) return null;
  return (
    <Sheet title={node.title}>
      <div className="space-y-4 text-center">
        <p className="text-5xl">⭐</p>
        <p className="text-soft">Autoit täällä jo! Haluatko harjoitella uudelleen?</p>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            className="toy-btn-primary"
            onClick={() => s.openModal({ kind: "challenge", nodeId, replay: true })}
          >
            Harjoittele · +{REPLAY_ENERGY} 💎
          </button>
          <button type="button" className="toy-btn-soft" onClick={() => s.openModal(null)}>
            Ei nyt
          </button>
        </div>
      </div>
    </Sheet>
  );
}
