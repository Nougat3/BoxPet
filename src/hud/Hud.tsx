"use client";

import { useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { BADGES, CONTENT, getArea } from "@/core/content";
import { moodOf, friendshipLevel, type Mood } from "@/core/needs";
import { maxHp } from "@/core/stats";
import { BUILDINGS, DECOR, isBuildingType } from "@/game/content";
import { houseLevel, teamPets, useGameStore } from "@/game/store";
import type { DecorType } from "@/game/types";
import { BattleHud } from "./BattleHud";
import { Modals } from "./Modals";
import { Bar, Coins, PetPortrait, TrainerFace } from "./ui";

export function Hud({ onExit }: { onExit: () => void }) {
  const scene = useGameStore((s) => s.scene);
  const mode = useGameStore((s) => s.mode);
  const placing = useGameStore((s) => s.placing);
  const selectedId = useGameStore((s) => s.selectedId);
  const toast = useGameStore((s) => s.toast);

  return (
    <div className="pointer-events-none absolute inset-0 select-none">
      {scene !== "battle" && <TopBar onExit={onExit} />}
      {scene === "area" && <AreaBanner />}

      {scene === "village" && mode === "play" && !placing && !selectedId && <VillageButtons />}
      {scene === "village" && mode === "play" && selectedId && <BuildingPanel id={selectedId} />}
      {scene === "village" && mode === "decorate" && !placing && <DecoratePanel selectedId={selectedId} />}
      {placing && <PlacingBar />}

      {scene === "area" && <AreaButtons />}
      {scene === "care" && <CareHud />}
      {scene === "battle" && <BattleHud />}

      {toast && (
        <div
          key={toast.id}
          className="animate-pop absolute inset-x-0 top-24 z-40 mx-auto w-fit max-w-[90vw] rounded-2xl border-4 border-white bg-ink/90 px-4 py-2 text-center font-bold text-white shadow-toy-sm"
        >
          {toast.text}
        </div>
      )}
      <Modals />
    </div>
  );
}

function TopBar({ onExit }: { onExit: () => void }) {
  const trainer = useGameStore((s) => s.trainer);
  const coins = useGameStore((s) => s.coins);
  const badges = useGameStore((s) => s.badges);
  const muted = useGameStore((s) => s.muted);
  if (!trainer) return null;
  return (
    <div className="pointer-events-auto absolute left-3 right-3 top-3 flex items-start justify-between gap-2 pt-[env(safe-area-inset-top)]">
      <button
        type="button"
        onClick={() => useGameStore.getState().openModal({ kind: "wardrobe" })}
        className="flex items-center gap-2 rounded-full border-4 border-white bg-white/85 py-1 pl-1 pr-3 shadow-toy-sm backdrop-blur"
      >
        <TrainerFace look={trainer.look} size={40} />
        <span className="text-left leading-tight">
          <span className="block font-display text-base font-black text-ink">{trainer.name}</span>
          <span className="block text-xs font-bold text-soft">
            {Object.keys(BADGES).map((b) => (
              <span key={b} className={badges.includes(b) ? "" : "opacity-25 grayscale"}>
                {BADGES[b].emoji}
              </span>
            ))}
          </span>
        </span>
      </button>
      <div className="flex flex-wrap items-center justify-end gap-2">
        <div
          aria-label={`Kolikot: ${coins}`}
          className="flex min-w-[5.5rem] items-center gap-1.5 rounded-full border-4 border-white bg-ink/80 py-1 pl-2 pr-4 font-display text-lg font-black text-white shadow-toy-sm"
        >
          <span className="text-2xl">🪙</span>
          {coins}
        </div>
        <button
          type="button"
          aria-label={muted ? "Äänet päälle" : "Äänet pois"}
          className="hud-round"
          onClick={() => useGameStore.getState().toggleMute()}
        >
          {muted ? "🔇" : "🔊"}
        </button>
        <button type="button" aria-label="Alkuvalikko" className="hud-round" onClick={onExit}>
          ☰
        </button>
      </div>
    </div>
  );
}

function TeamBar() {
  const pets = useGameStore(useShallow((s) => teamPets(s)));
  const open = (uid: string) => useGameStore.getState().openModal({ kind: "pet", uid });
  return (
    <div className="flex gap-1.5 rounded-3xl border-4 border-white bg-white/80 p-1.5 shadow-toy-sm backdrop-blur">
      {pets.map((p) => {
        const max = maxHp(CONTENT, p);
        return (
          <button key={p.uid} type="button" onClick={() => open(p.uid)} className="flex w-12 flex-col items-center gap-0.5">
            <PetPortrait species={p.species} cosmetics={p.cosmetics} size="sm" tired={p.hp <= 0} />
            <Bar value={p.hp} max={max} height="h-1.5" />
            <span className="text-[10px] font-black leading-none text-ink">T{p.level}</span>
          </button>
        );
      })}
    </div>
  );
}

function VillageButtons() {
  const s = useGameStore.getState();
  return (
    <div className="pointer-events-auto absolute bottom-4 left-3 right-3 flex flex-wrap items-end justify-between gap-2 pb-[env(safe-area-inset-bottom)]">
      <div className="flex gap-2">
        <button type="button" className="hud-btn bg-mint" onClick={() => s.openModal({ kind: "worldmap" })}>
          <span className="text-3xl">🗺️</span>
          <span>Seikkailu</span>
        </button>
        <button type="button" className="hud-btn bg-sky" onClick={() => s.openModal({ kind: "team" })}>
          <span className="text-3xl">🐾</span>
          <span>Kaverit</span>
        </button>
        <button type="button" className="hud-btn bg-lemon" onClick={() => s.setMode("decorate")}>
          <span className="text-3xl">🎨</span>
          <span>Koristele</span>
        </button>
      </div>
      <TeamBar />
    </div>
  );
}

function AreaBanner() {
  const areaId = useGameStore((s) => s.currentArea);
  const defeated = useGameStore((s) => s.defeated);
  const area = getArea(areaId);
  if (!area) return null;
  const ids = [...area.trainers.map((t) => t.id), area.master.id];
  const done = ids.filter((id) => defeated.includes(id)).length;
  return (
    <div className="absolute left-1/2 top-[5.2rem] -translate-x-1/2 rounded-2xl border-4 border-white bg-white/85 px-4 py-1 text-center shadow-toy-sm">
      <p className="font-display text-sm font-black text-ink">{area.name}</p>
      <p className="text-[11px] font-bold text-soft">
        Voitetut ottelijat {done}/{ids.length}
      </p>
    </div>
  );
}

function AreaButtons() {
  const s = useGameStore.getState();
  return (
    <div className="pointer-events-auto absolute bottom-4 left-3 right-3 flex flex-wrap items-end justify-between gap-2 pb-[env(safe-area-inset-bottom)]">
      <div className="flex gap-2">
        <button type="button" className="hud-btn bg-lilac" onClick={() => s.goVillage()}>
          <span className="text-3xl">🏠</span>
          <span>Kotiin</span>
        </button>
        <button type="button" className="hud-btn bg-sky" onClick={() => s.openModal({ kind: "team" })}>
          <span className="text-3xl">🎒</span>
          <span>Laukku</span>
        </button>
      </div>
      <TeamBar />
    </div>
  );
}

const MOOD_LABEL: Record<Mood, string> = {
  happy: "😄 Iloinen",
  ok: "🙂 Ihan ok",
  hungry: "🍽️ Nälkäinen",
  sleepy: "🥱 Väsynyt",
  dirty: "🫧 Likainen",
  bored: "😐 Tylsistynyt",
};

const NEED_ROWS = [
  { key: "hunger", label: "Ruoka", emoji: "🍎", color: "#FF8B6A" },
  { key: "joy", label: "Ilo", emoji: "⚽", color: "#FFC94A" },
  { key: "clean", label: "Puhtaus", emoji: "🛁", color: "#5BB8F5" },
  { key: "sleep", label: "Uni", emoji: "😴", color: "#A78BFA" },
] as const;

function CareHud() {
  const uid = useGameStore((s) => s.careUid);
  const pet = useGameStore((s) => s.pets.find((p) => p.uid === uid));
  const inventory = useGameStore((s) => s.inventory);
  const [food, setFood] = useState(false);
  if (!pet) return null;
  const s = useGameStore.getState();
  const foods = Object.values(CONTENT.items).filter((i) => i.kind === "food");
  const hearts = friendshipLevel(pet.friendship);
  return (
    <>
      <div className="pointer-events-auto absolute left-3 top-[4.8rem] w-[min(16rem,60vw)] rounded-3xl border-4 border-white bg-white/90 p-3 shadow-toy-sm">
        <p className="font-display text-lg font-black leading-tight text-ink">{pet.nickname}</p>
        <p className="text-xs font-bold text-soft">{MOOD_LABEL[moodOf(pet.needs)]}</p>
        <div className="mt-2 space-y-1.5">
          {NEED_ROWS.map((n) => (
            <div key={n.key} className="flex items-center gap-2 text-xs font-bold">
              <span className="w-5 text-center">{n.emoji}</span>
              <Bar value={pet.needs[n.key]} max={100} color={n.color} height="h-2.5" />
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs font-black text-coral" aria-label={`Ystävyys ${hearts}/10`}>
          {"💖".repeat(Math.min(10, hearts))}
          <span className="opacity-30">{"🤍".repeat(Math.max(0, 10 - hearts))}</span>
        </p>
        <p className="text-[10px] font-bold text-soft">Napauta kaveria silittääksesi!</p>
      </div>

      {food && (
        <div className="pointer-events-auto absolute inset-x-3 bottom-32 mx-auto flex max-w-md gap-2 overflow-x-auto rounded-3xl border-4 border-white bg-white/95 p-2 shadow-toy">
          {foods.map((f) => {
            const n = inventory[f.id] ?? 0;
            return (
              <button
                key={f.id}
                type="button"
                disabled={n <= 0}
                onClick={() => {
                  s.careAction(pet.uid, "feed", f.id);
                  setFood(false);
                }}
                className="flex w-20 shrink-0 flex-col items-center rounded-2xl bg-cream p-2 font-bold disabled:opacity-40"
              >
                <span className="text-3xl">{f.emoji}</span>
                <span className="text-[11px] leading-tight">{f.name}</span>
                <span className="text-xs font-black">×{n}</span>
              </button>
            );
          })}
          <button
            type="button"
            className="flex w-20 shrink-0 flex-col items-center justify-center rounded-2xl bg-lemon p-2 text-xs font-black"
            onClick={() => s.openModal({ kind: "shop", tab: "items" })}
          >
            <span className="text-2xl">🛍️</span>
            Osta
          </button>
        </div>
      )}

      <div className="pointer-events-auto absolute bottom-4 left-3 right-3 flex flex-wrap items-end justify-center gap-2 pb-[env(safe-area-inset-bottom)]">
        <button type="button" className="hud-btn bg-white" onClick={() => s.goVillage()}>
          <span className="text-3xl">⬅️</span>
          <span>Kylään</span>
        </button>
        <button type="button" className="hud-btn bg-coral" onClick={() => setFood((v) => !v)}>
          <span className="text-3xl">🍎</span>
          <span>Ruoki</span>
        </button>
        <button type="button" className="hud-btn bg-lemon" onClick={() => s.careAction(pet.uid, "play")}>
          <span className="text-3xl">⚽</span>
          <span>Leiki</span>
        </button>
        <button type="button" className="hud-btn bg-sky" onClick={() => s.careAction(pet.uid, "wash")}>
          <span className="text-3xl">🛁</span>
          <span>Pese</span>
        </button>
        <button type="button" className="hud-btn bg-lilac" onClick={() => s.careAction(pet.uid, "sleep")}>
          <span className="text-3xl">😴</span>
          <span>Nuku</span>
        </button>
        <button type="button" className="hud-btn bg-mint" onClick={() => s.openModal({ kind: "pet", uid: pet.uid })}>
          <span className="text-3xl">📋</span>
          <span>Tiedot</span>
        </button>
      </div>
    </>
  );
}

function BuildingPanel({ id }: { id: string }) {
  const entity = useGameStore((s) => s.entities.find((e) => e.id === id));
  const coins = useGameStore((s) => s.coins);
  const fountain = useGameStore((s) => s.fountain);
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
      case "wardrobe":
        return "👕 Vaatekaappi";
      case "pethome":
        return "🐾 Kaverit";
      case "shop":
        return "🛍️ Kauppaan";
      case "dex":
        return "📖 Avaa kirja";
      case "worldmap":
        return "🗺️ Seikkailemaan";
      case "collect":
        return fountain > 0 ? `Kerää ${fountain} 🪙` : "Tyhjä";
      default: {
        const _exhaustive: never = def.action;
        return _exhaustive;
      }
    }
  })();

  return (
    <div className="pointer-events-auto absolute inset-x-0 bottom-3 mx-auto mb-[env(safe-area-inset-bottom)] w-[min(26rem,94vw)] animate-pop rounded-3xl border-4 border-white bg-white/95 p-3 shadow-toy">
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
              {gated && ` — vaatii MiniBox-kodin tason ${level + 1}`}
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
        <button
          type="button"
          className="toy-btn-primary flex-1"
          onClick={() => s.arrive({ kind: "openBuilding", entityId: entity.id })}
        >
          {openLabel}
        </button>
        {next && (
          <button
            type="button"
            className={`toy-btn-soft flex-1 ${coins >= next.cost && !gated ? "" : "opacity-60"}`}
            onClick={() => s.upgrade(entity.id)}
          >
            ⬆️ Päivitä · <Coins value={next.cost} />
          </button>
        )}
      </div>
    </div>
  );
}

function DecoratePanel({ selectedId }: { selectedId: string | null }) {
  const entities = useGameStore((s) => s.entities);
  const coins = useGameStore((s) => s.coins);
  const s = useGameStore.getState();
  const hl = houseLevel(entities);
  const selected = selectedId ? entities.find((e) => e.id === selectedId) : undefined;

  return (
    <div className="pointer-events-auto absolute bottom-3 left-3 right-3 animate-pop rounded-3xl border-4 border-white bg-white/95 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-toy">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="font-display text-lg font-black text-ink">
          🎨 Koristelu <span className="text-sm font-bold text-soft">· napauta esinettä siirtääksesi</span>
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
          <button type="button" className="toy-btn-soft px-4 py-2" onClick={() => s.startPlacing(selected.type, selected.id)}>
            ✋ Siirrä
          </button>
          {!isBuildingType(selected.type) && (
            <button type="button" className="toy-btn-soft px-4 py-2" onClick={() => s.removeEntity(selected.id)}>
              🗑️ Poista (+{DECOR[selected.type as DecorType].cost} 🪙)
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
            const poor = coins < def.cost;
            return (
              <button
                key={type}
                type="button"
                disabled={locked}
                onClick={() => (poor ? s.showToast(`Tarvitset ${def.cost - coins} 🪙 lisää`) : s.startPlacing(type))}
                className={`flex w-20 shrink-0 flex-col items-center rounded-2xl border-4 border-white bg-cream px-1 py-2 shadow-toy-sm ${
                  locked || poor ? "opacity-50" : ""
                }`}
              >
                <span className="text-3xl">{locked ? "🔒" : def.emoji}</span>
                <span className="text-[11px] font-bold leading-tight">{def.name}</span>
                <span className="text-xs font-black">{locked ? `Koti ${def.minHouseLevel}` : `${def.cost} 🪙`}</span>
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
