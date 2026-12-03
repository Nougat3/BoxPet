"use client";

import { RobotAvatar } from "@/components/game/RobotAvatar";
import { getRobot, world } from "@/lib/world";
import { BUILDINGS, DECOR, isBuildingType } from "@/game/content";
import { houseLevel, useGameStore } from "@/game/store";
import type { DecorType } from "@/game/types";
import { Modals } from "./Modals";

export function Hud({ onExit }: { onExit: () => void }) {
  const scene = useGameStore((s) => s.scene);
  const mode = useGameStore((s) => s.mode);
  const placing = useGameStore((s) => s.placing);
  const selectedId = useGameStore((s) => s.selectedId);
  const toast = useGameStore((s) => s.toast);

  return (
    <div className="pointer-events-none absolute inset-0 select-none">
      <TopBar onExit={onExit} />
      {scene === "forest" && <ForestProgress />}

      {mode === "play" && !placing && !(scene === "village" && selectedId) && (
        <div className="pointer-events-auto absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 pb-[env(safe-area-inset-bottom)]">
          <SceneButton />
          {scene === "village" && (
            <button
              type="button"
              className="hud-btn bg-lemon"
              onClick={() => useGameStore.getState().setMode("decorate")}
            >
              <span className="text-3xl">🎨</span>
              <span>Koristele</span>
            </button>
          )}
        </div>
      )}

      {scene === "village" && mode === "play" && selectedId && <BuildingPanel id={selectedId} />}
      {scene === "village" && mode === "decorate" && !placing && (
        <DecoratePanel selectedId={selectedId} />
      )}
      {placing && <PlacingBar />}

      {toast && (
        <div
          key={toast.id}
          className="animate-pop absolute inset-x-0 top-24 mx-auto w-fit max-w-[90vw] rounded-2xl border-4 border-white bg-ink/90 px-4 py-2 text-center font-bold text-white shadow-toy-sm"
        >
          {toast.text}
        </div>
      )}
      <Modals />
    </div>
  );
}

function TopBar({ onExit }: { onExit: () => void }) {
  const robotId = useGameStore((s) => s.robotId);
  const outfit = useGameStore((s) => s.outfit);
  const energy = useGameStore((s) => s.energy);
  const buttons = useGameStore((s) => s.buttons);
  const muted = useGameStore((s) => s.muted);
  const entities = useGameStore((s) => s.entities);
  const robot = robotId ? getRobot(robotId) : undefined;

  return (
    <div className="pointer-events-auto absolute left-3 right-3 top-3 flex items-start justify-between gap-2 pt-[env(safe-area-inset-top)]">
      <div className="flex items-center gap-2 rounded-full border-4 border-white bg-white/85 py-1 pl-1 pr-4 shadow-toy-sm backdrop-blur">
        {robot && <RobotAvatar robot={robot} outfit={outfit} size="md" />}
        <div className="leading-tight">
          <p className="font-display text-base font-black text-ink">{robot?.name}</p>
          <p className="text-xs font-bold text-soft">Kylä · taso {houseLevel(entities)}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Pill icon="💎" value={energy} label="Energiakiteet" />
        <Pill icon="🔘" value={buttons} label="Napit" />
        <button
          type="button"
          aria-label={muted ? "Äänet päälle" : "Äänet pois"}
          className="hud-round"
          onClick={() => useGameStore.getState().toggleMute()}
        >
          {muted ? "🔇" : "🔊"}
        </button>
        <button type="button" aria-label="Alkuvalikko" className="hud-round" onClick={onExit}>
          🏠
        </button>
      </div>
    </div>
  );
}

function Pill({ icon, value, label }: { icon: string; value: number; label: string }) {
  return (
    <div
      aria-label={`${label}: ${value}`}
      className="flex min-w-[5.5rem] items-center gap-1.5 rounded-full border-4 border-white bg-ink/80 py-1 pl-1.5 pr-4 font-display text-lg font-black text-white shadow-toy-sm"
    >
      <span className="text-2xl">{icon}</span>
      {value}
    </div>
  );
}

function ForestProgress() {
  const completed = useGameStore((s) => s.completedNodes);
  const area = world.areas[0];
  const done = area.nodes.filter((n) => completed.includes(n.nodeId)).length;
  return (
    <div className="absolute left-1/2 top-24 w-64 -translate-x-1/2 rounded-2xl border-4 border-white bg-white/85 p-2 text-center shadow-toy-sm">
      <p className="text-sm font-black text-ink">
        {area.title} · {done}/{area.nodes.length} autettu
      </p>
      <div className="mt-1 h-3 overflow-hidden rounded-full bg-cream">
        <div
          className="h-full rounded-full bg-coral transition-all"
          style={{ width: `${(done / area.nodes.length) * 100}%` }}
        />
      </div>
    </div>
  );
}

function SceneButton() {
  const scene = useGameStore((s) => s.scene);
  if (scene === "village") {
    return (
      <button
        type="button"
        className="hud-btn bg-mint"
        onClick={() => useGameStore.getState().setScene("forest")}
      >
        <span className="text-3xl">🌲</span>
        <span>Seikkailu</span>
      </button>
    );
  }
  return (
    <button
      type="button"
      className="hud-btn bg-lilac"
      onClick={() => useGameStore.getState().setScene("village")}
    >
      <span className="text-3xl">🏠</span>
      <span>Kylään</span>
    </button>
  );
}

function BuildingPanel({ id }: { id: string }) {
  const entity = useGameStore((s) => s.entities.find((e) => e.id === id));
  const energy = useGameStore((s) => s.energy);
  const pending = useGameStore((s) => s.pendingEnergy);
  const entities = useGameStore((s) => s.entities);
  if (!entity || !isBuildingType(entity.type)) return null;
  const def = BUILDINGS[entity.type];
  const level = entity.level ?? 1;
  const next = def.levels[level];
  const hl = houseLevel(entities);
  const gated = Boolean(next) && entity.type !== "minibox_house" && level + 1 > hl;
  const s = useGameStore.getState();

  const openLabel = (() => {
    switch (def.action) {
      case "care":
        return "Hoida";
      case "dress":
        return "Pukeudu";
      case "collection":
        return "Katso";
      case "travel":
        return "Matkaa";
      case "collect":
        return pending > 0 ? `Kerää ${pending} 💎` : "Kerää";
      case "none":
        return null;
      default: {
        const _exhaustive: never = def.action;
        return _exhaustive;
      }
    }
  })();

  return (
    <div className="pointer-events-auto absolute inset-x-0 bottom-3 mx-auto w-[min(26rem,94vw)] animate-pop rounded-3xl border-4 border-white bg-white/95 p-3 shadow-toy mb-[env(safe-area-inset-bottom)]">
      <div className="flex items-start gap-3">
        <span className="text-4xl">{def.emoji}</span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-xl font-black text-ink">
            {def.name}
            {def.levels.length > 1 && <span className="ml-2 text-sm text-soft">taso {level}</span>}
          </p>
          <p className="text-sm text-soft">{def.description}</p>
          <p className="mt-1 text-xs font-bold text-mintDark">✓ {def.levels[level - 1]?.unlocks}</p>
          {next && (
            <p className="text-xs font-bold text-soft">
              Seuraava taso: {next.unlocks}
              {gated && ` — vaatii MiniBox-talon tason ${level + 1}`}
            </p>
          )}
        </div>
        <button
          type="button"
          aria-label="Sulje"
          className="rounded-full bg-cream px-2 text-xl font-black text-soft"
          onClick={() => s.select(null)}
        >
          ×
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {openLabel && (
          <button type="button" className="toy-btn-primary flex-1" onClick={() => s.openBuilding(entity.id)}>
            {openLabel}
          </button>
        )}
        {next && (
          <button
            type="button"
            className={`toy-btn-soft flex-1 ${energy >= next.cost && !gated ? "" : "opacity-60"}`}
            onClick={() => s.upgrade(entity.id)}
          >
            ⬆️ Päivitä · {next.cost} 💎
          </button>
        )}
      </div>
    </div>
  );
}

function DecoratePanel({ selectedId }: { selectedId: string | null }) {
  const entities = useGameStore((s) => s.entities);
  const buttons = useGameStore((s) => s.buttons);
  const s = useGameStore.getState();
  const hl = houseLevel(entities);
  const selected = selectedId ? entities.find((e) => e.id === selectedId) : undefined;

  return (
    <div className="pointer-events-auto absolute bottom-3 left-3 right-3 animate-pop rounded-3xl border-4 border-white bg-white/95 p-3 shadow-toy pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="font-display text-lg font-black text-ink">
          🎨 Koristelu{" "}
          <span className="text-sm font-bold text-soft">· napauta esinettä siirtääksesi</span>
        </p>
        <button type="button" className="toy-btn-primary px-4 py-2" onClick={() => s.setMode("play")}>
          Valmis
        </button>
      </div>
      {selected ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-lg font-black">
            {isBuildingType(selected.type)
              ? `${BUILDINGS[selected.type].emoji} ${BUILDINGS[selected.type].name}`
              : `${DECOR[selected.type as DecorType].emoji} ${DECOR[selected.type as DecorType].name}`}
          </span>
          <button
            type="button"
            className="toy-btn-soft px-4 py-2"
            onClick={() => s.startPlacing(selected.type, selected.id)}
          >
            ✋ Siirrä
          </button>
          {!isBuildingType(selected.type) && (
            <button type="button" className="toy-btn-soft px-4 py-2" onClick={() => s.removeEntity(selected.id)}>
              🗑️ Poista (+{DECOR[selected.type as DecorType].cost} 🔘)
            </button>
          )}
          <button type="button" className="px-3 py-2 font-bold text-soft" onClick={() => s.select(null)}>
            Peru
          </button>
        </div>
      ) : (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {(Object.keys(DECOR) as DecorType[]).map((type) => {
            const def = DECOR[type];
            const locked = def.minHouseLevel > hl;
            const poor = buttons < def.cost;
            return (
              <button
                key={type}
                type="button"
                disabled={locked}
                onClick={() => (poor ? s.showToast(`Tarvitset ${def.cost - buttons} 🔘 lisää`) : s.startPlacing(type))}
                className={`flex w-20 shrink-0 flex-col items-center rounded-2xl border-4 border-white bg-cream px-1 py-2 shadow-toy-sm ${
                  locked || poor ? "opacity-50" : ""
                }`}
              >
                <span className="text-3xl">{locked ? "🔒" : def.emoji}</span>
                <span className="text-[11px] font-bold leading-tight">{def.name}</span>
                <span className="text-xs font-black">
                  {locked ? `Talo ${def.minHouseLevel}` : `${def.cost} 🔘`}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function PlacingBar() {
  const s = useGameStore.getState();
  return (
    <div className="pointer-events-auto absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-4 pb-[env(safe-area-inset-bottom)]">
      <button
        type="button"
        aria-label="Peru"
        className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-white bg-coral text-3xl font-black text-white shadow-toy"
        onClick={() => s.cancelPlacing()}
      >
        ✕
      </button>
      <button
        type="button"
        aria-label="Vahvista"
        className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-white bg-mintDark text-3xl font-black text-white shadow-toy"
        onClick={() => s.confirmPlacing()}
      >
        ✓
      </button>
    </div>
  );
}
