"use client";

import { useState, type ReactNode } from "react";
import { BADGES, CONTENT } from "@/core/content";
import { friendshipLevel } from "@/core/needs";
import { canEvolve } from "@/core/progression";
import { availableMoves, levelCap, maxHp, TYPE_LABEL, xpToNext } from "@/core/stats";
import type { CosmeticDef, PetSlot, TrainerSlot } from "@/core/types";
import { isAreaUnlocked, teamCap, useGameStore } from "@/game/store";
import type { Modal, ShopTab } from "@/game/types";
import { Bar, Coins, PetPortrait, Sheet, TrainerFace, TypeBadge } from "./ui";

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
    case "wardrobe":
      return <WardrobeModal />;
    case "team":
      return <TeamModal />;
    case "pet":
      return <PetModal uid={modal.uid} />;
    case "shop":
      return <ShopModal tab={modal.tab} />;
    case "dex":
      return <DexModal />;
    case "worldmap":
      return <WorldMapModal />;
    case "dialog":
      return <DialogModal trainerId={modal.trainerId} spotted={modal.spotted} />;
    case "loot":
      return <LootModal title={modal.title} coins={modal.coins} item={modal.item} cosmetic={modal.cosmetic} />;
    case "results":
      return <ResultsModal />;
    case "evolve":
      return <EvolveModal uid={modal.uid} />;
    case "info":
      return <InfoModal title={modal.title} text={modal.text} emoji={modal.emoji} />;
    default: {
      const _exhaustive: never = modal;
      return _exhaustive;
    }
  }
}

const TRAINER_SLOTS: { slot: TrainerSlot; label: string }[] = [
  { slot: "head", label: "Pää" },
  { slot: "body", label: "Paita" },
  { slot: "legs", label: "Housut" },
  { slot: "feet", label: "Kengät" },
  { slot: "acc", label: "Lisävaruste" },
];

const PET_SLOTS: { slot: PetSlot; label: string }[] = [
  { slot: "head", label: "Pää" },
  { slot: "neck", label: "Kaula" },
  { slot: "back", label: "Selkä" },
];

function cosmeticsFor(target: CosmeticDef["target"], slot: string) {
  return Object.values(CONTENT.cosmetics).filter((c) => c.target === target && c.slot === slot);
}

function WardrobeModal() {
  const trainer = useGameStore((s) => s.trainer);
  const owned = useGameStore((s) => s.cosmetics);
  if (!trainer) return null;
  const s = useGameStore.getState();
  return (
    <Sheet title="👕 Vaatekaappi" wide>
      <div className="mb-3 flex items-center gap-3 rounded-2xl bg-white p-3">
        <TrainerFace look={trainer.look} size={64} />
        <div>
          <p className="font-display text-xl font-black">{trainer.name}</p>
          <p className="text-sm text-soft">Vaatteet näkyvät hahmollasi kylässä ja seikkailuilla.</p>
        </div>
      </div>
      <div className="space-y-3">
        {TRAINER_SLOTS.map(({ slot, label }) => {
          const options = cosmeticsFor("trainer", slot).filter((c) => owned.includes(c.id));
          const current = trainer.outfit[slot];
          return (
            <section key={slot}>
              <p className="mb-1 text-sm font-black text-soft">{label}</p>
              <div className="flex flex-wrap gap-2">
                {(slot === "head" || slot === "acc") && (
                  <Chip active={!current} onClick={() => s.equipTrainer(slot, undefined)}>
                    🚫 Ei mitään
                  </Chip>
                )}
                {options.map((c) => (
                  <Chip key={c.id} active={current === c.id} onClick={() => s.equipTrainer(slot, c.id)}>
                    {c.emoji} {c.name}
                  </Chip>
                ))}
              </div>
            </section>
          );
        })}
      </div>
      <button type="button" className="toy-btn-soft mt-4 w-full" onClick={() => s.openModal({ kind: "shop", tab: "trainer" })}>
        🛍️ Lisää vaatteita kaupasta
      </button>
    </Sheet>
  );
}

function Chip({ active, onClick, children, disabled }: { active?: boolean; onClick: () => void; children: ReactNode; disabled?: boolean }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`rounded-2xl border-4 px-3 py-1.5 text-sm font-bold shadow-toy-sm disabled:opacity-40 ${
        active ? "border-coral bg-lemon" : "border-white bg-white"
      }`}
    >
      {children}
    </button>
  );
}

function TeamModal() {
  const pets = useGameStore((s) => s.pets);
  const team = useGameStore((s) => s.team);
  const entities = useGameStore((s) => s.entities);
  const scene = useGameStore((s) => s.scene);
  const cap = teamCap(entities);
  const s = useGameStore.getState();
  const sorted = [...pets].sort((a, b) => {
    const ia = team.indexOf(a.uid);
    const ib = team.indexOf(b.uid);
    if (ia >= 0 && ib >= 0) return ia - ib;
    if (ia >= 0) return -1;
    if (ib >= 0) return 1;
    return b.level - a.level;
  });
  return (
    <Sheet title="🐾 Kaverit" wide>
      <p className="mb-3 text-sm font-bold text-soft">
        Tiimissä {team.length}/{cap}. Ensimmäinen kulkee mukanasi ja aloittaa ottelut.
        {scene === "area" && " Tiimiä voi vaihtaa kylän Pettikodissa."}
      </p>
      <div className="space-y-2">
        {sorted.map((p) => {
          const inTeam = team.includes(p.uid);
          const max = maxHp(CONTENT, p);
          return (
            <div key={p.uid} className={`flex items-center gap-3 rounded-2xl border-4 p-2 ${inTeam ? "border-mint bg-white" : "border-white bg-white/60"}`}>
              <button type="button" onClick={() => s.openModal({ kind: "pet", uid: p.uid })} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                <PetPortrait species={p.species} cosmetics={p.cosmetics} tired={p.hp <= 0} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-lg font-black leading-tight">
                    {team[0] === p.uid && "⭐ "}
                    {p.nickname}
                  </span>
                  <span className="flex items-center gap-1.5 text-xs font-bold text-soft">
                    Taso {p.level} <TypeBadge type={CONTENT.species[p.species].type} small />
                  </span>
                  <Bar value={p.hp} max={max} height="h-2" />
                </span>
              </button>
              <div className="flex flex-col gap-1">
                {scene !== "area" && (
                  <button
                    type="button"
                    onClick={() => s.toggleTeam(p.uid)}
                    className={`rounded-xl px-2 py-1 text-xs font-black ${inTeam ? "bg-mint" : "bg-cream"}`}
                  >
                    {inTeam ? "✓ Tiimissä" : "+ Tiimiin"}
                  </button>
                )}
                {inTeam && team[0] !== p.uid && (
                  <button type="button" onClick={() => s.makeLeader(p.uid)} className="rounded-xl bg-lemon px-2 py-1 text-xs font-black">
                    ⭐ Johtaja
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Sheet>
  );
}

function PetModal({ uid }: { uid: string }) {
  const pet = useGameStore((s) => s.pets.find((p) => p.uid === uid));
  const moveCards = useGameStore((s) => s.moveCards);
  const inventory = useGameStore((s) => s.inventory);
  const owned = useGameStore((s) => s.cosmetics);
  const badges = useGameStore((s) => s.badges);
  const scene = useGameStore((s) => s.scene);
  const [pickSlot, setPickSlot] = useState<number | null>(null);
  const [name, setName] = useState(pet?.nickname ?? "");
  if (!pet) return null;
  const s = useGameStore.getState();
  const species = CONTENT.species[pet.species];
  const max = maxHp(CONTENT, pet);
  const cap = levelCap(badges.length);
  const moves = availableMoves(CONTENT, pet, moveCards);
  const heals = Object.values(CONTENT.items).filter((i) => i.kind === "heal" && (inventory[i.id] ?? 0) > 0);
  const gears = Object.values(CONTENT.items).filter((i) => i.kind === "gear" && ((inventory[i.id] ?? 0) > 0 || pet.gear === i.id));
  const evolvable = canEvolve(CONTENT, pet);
  const hearts = friendshipLevel(pet.friendship);

  return (
    <Sheet title={pet.nickname} wide>
      <div className="flex items-center gap-3 rounded-2xl bg-white p-3">
        <PetPortrait species={pet.species} cosmetics={pet.cosmetics} size="lg" tired={pet.hp <= 0} />
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-sm font-bold text-soft">
            {species.name} · <TypeBadge type={species.type} small />
          </p>
          <p className="text-sm font-black">
            Taso {pet.level}
            {pet.level >= cap && <span className="ml-1 text-xs text-soft">(katto {cap} — voita mestareita nostaaksesi)</span>}
          </p>
          <div className="text-[11px] font-bold text-soft">
            Kokemus {pet.xp}/{xpToNext(pet.level)}
            <Bar value={pet.xp} max={xpToNext(pet.level)} color="#A78BFA" height="h-2" />
          </div>
          <div className="text-[11px] font-bold text-soft">
            Puhti {pet.hp}/{max}
            <Bar value={pet.hp} max={max} height="h-2" />
          </div>
          <p className="text-xs">
            {"💖".repeat(Math.min(10, hearts))}
            <span className="opacity-30">{"🤍".repeat(Math.max(0, 10 - hearts))}</span>
          </p>
        </div>
      </div>
      <p className="mt-2 text-xs italic text-soft">{species.dex}</p>

      {evolvable && (
        <button type="button" className="toy-btn-primary mt-3 w-full animate-sparkle" onClick={() => s.openModal({ kind: "evolve", uid })}>
          ✨ {pet.nickname} on valmis kehittymään!
        </button>
      )}

      <section className="mt-4">
        <p className="mb-1 font-black">Iskut</p>
        <div className="grid grid-cols-2 gap-2">
          {[0, 1, 2, 3].map((slot) => {
            const id = pet.moves[slot];
            const def = id ? CONTENT.moves[id] : undefined;
            return (
              <button
                key={slot}
                type="button"
                onClick={() => setPickSlot(pickSlot === slot ? null : slot)}
                className={`rounded-2xl border-4 px-2 py-1.5 text-left text-sm font-black ${pickSlot === slot ? "border-coral" : "border-white"}`}
                style={{ background: def ? `${TYPE_LABEL[def.type].color}55` : "#ffffffaa" }}
              >
                {def ? (
                  <>
                    {def.category === "super" && "🌟 "}
                    {def.name}
                    <span className="block text-[10px] font-bold text-soft">
                      {def.power ? `Voima ${def.power}` : def.effect?.kind === "heal" ? "Parantaa" : "Tuki"}
                      {def.uses ? ` · ${def.uses}×/ottelu` : ""}
                    </span>
                  </>
                ) : (
                  <span className="text-soft">+ Tyhjä paikka</span>
                )}
              </button>
            );
          })}
        </div>
        {pickSlot !== null && (
          <div className="mt-2 rounded-2xl bg-white p-2">
            <p className="mb-1 text-xs font-bold text-soft">Valitse isku paikkaan {pickSlot + 1}:</p>
            <div className="flex flex-wrap gap-1.5">
              {moves.map((m) => {
                const def = CONTENT.moves[m];
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      s.setMove(uid, pickSlot, m);
                      setPickSlot(null);
                    }}
                    className={`rounded-xl px-2 py-1 text-xs font-black ${pet.moves.includes(m) ? "ring-2 ring-coral" : ""}`}
                    style={{ background: `${TYPE_LABEL[def.type].color}66` }}
                  >
                    {TYPE_LABEL[def.type].emoji} {def.name}
                  </button>
                );
              })}
              {pet.moves[pickSlot] && (
                <button
                  type="button"
                  onClick={() => {
                    s.setMove(uid, pickSlot, null);
                    setPickSlot(null);
                  }}
                  className="rounded-xl bg-cream px-2 py-1 text-xs font-black"
                >
                  🗑️ Tyhjennä
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      <section className="mt-4">
        <p className="mb-1 font-black">Varuste</p>
        <div className="flex flex-wrap gap-2">
          <Chip active={!pet.gear} onClick={() => s.setGear(uid, undefined)}>
            🚫 Ei
          </Chip>
          {gears.map((g) => (
            <Chip key={g.id} active={pet.gear === g.id} onClick={() => s.setGear(uid, g.id)}>
              {g.emoji} {g.name}
            </Chip>
          ))}
          {gears.length === 0 && <span className="text-xs font-bold text-soft">Osta varusteita kaupasta!</span>}
        </div>
      </section>

      <section className="mt-4">
        <p className="mb-1 font-black">Asusteet</p>
        {PET_SLOTS.map(({ slot, label }) => {
          const options = cosmeticsFor("pet", slot).filter((c) => owned.includes(c.id));
          return (
            <div key={slot} className="mb-1.5 flex flex-wrap items-center gap-1.5">
              <span className="w-12 text-xs font-bold text-soft">{label}</span>
              <Chip active={!pet.cosmetics[slot]} onClick={() => s.equipPet(uid, slot, undefined)}>
                🚫
              </Chip>
              {options.map((c) => (
                <Chip key={c.id} active={pet.cosmetics[slot] === c.id} onClick={() => s.equipPet(uid, slot, c.id)}>
                  {c.emoji} {c.name}
                </Chip>
              ))}
            </div>
          );
        })}
      </section>

      {heals.length > 0 && pet.hp < max && (
        <section className="mt-4">
          <p className="mb-1 font-black">Paranna</p>
          <div className="flex flex-wrap gap-2">
            {heals.map((h) => (
              <Chip key={h.id} onClick={() => s.useItemOn(uid, h.id)}>
                {h.emoji} {h.name} ×{inventory[h.id]}
              </Chip>
            ))}
          </div>
        </section>
      )}

      <section className="mt-4 flex gap-2">
        <input
          value={name}
          maxLength={14}
          onChange={(e) => setName(e.target.value)}
          className="min-w-0 flex-1 rounded-2xl border-4 border-white bg-white px-3 py-2 font-bold"
          aria-label="Lempinimi"
        />
        <button type="button" className="toy-btn-soft px-4" onClick={() => s.rename(uid, name)}>
          ✏️ Nimeä
        </button>
      </section>

      {scene === "village" && (
        <button type="button" className="toy-btn-primary mt-3 w-full" onClick={() => s.openCare(uid)}>
          🛁 Hoitohuoneeseen
        </button>
      )}
    </Sheet>
  );
}

const SHOP_TABS: { tab: ShopTab; label: string }[] = [
  { tab: "items", label: "🎒 Tavarat" },
  { tab: "moves", label: "🌟 Iskut" },
  { tab: "trainer", label: "👕 Sinulle" },
  { tab: "pet", label: "🎀 Kavereille" },
];

function ShopModal({ tab }: { tab: ShopTab }) {
  const coins = useGameStore((s) => s.coins);
  const inventory = useGameStore((s) => s.inventory);
  const moveCards = useGameStore((s) => s.moveCards);
  const owned = useGameStore((s) => s.cosmetics);
  const badges = useGameStore((s) => s.badges.length);
  const s = useGameStore.getState();

  const body = (() => {
    switch (tab) {
      case "items":
        return Object.values(CONTENT.items).map((i) => {
          const locked = (i.badges ?? 0) > badges;
          return (
            <ShopRow
              key={i.id}
              emoji={i.emoji}
              name={i.name}
              desc={i.description}
              price={i.price}
              note={`Sinulla: ${inventory[i.id] ?? 0}`}
              locked={locked ? `${i.badges} merkkiä` : undefined}
              poor={coins < i.price}
              onBuy={() => s.buyItem(i.id)}
            />
          );
        });
      case "moves":
        return Object.values(CONTENT.moves)
          .filter((m) => m.card)
          .map((m) => {
            const have = moveCards.includes(m.id);
            const locked = m.card!.badges > badges;
            return (
              <ShopRow
                key={m.id}
                emoji={TYPE_LABEL[m.type].emoji}
                name={m.name}
                desc={`${TYPE_LABEL[m.type].name}-isku · ${m.power ? `voima ${m.power}` : m.effect?.kind === "heal" ? "parantaa" : "tuki"}. ${m.type === "nappi" ? "Sopii kaikille kavereille." : `Sopii ${TYPE_LABEL[m.type].name}-kavereille.`}`}
                price={m.card!.price}
                owned={have}
                locked={locked ? `${m.card!.badges} merkkiä` : undefined}
                poor={coins < m.card!.price}
                onBuy={() => s.buyCard(m.id)}
              />
            );
          });
      case "trainer":
      case "pet":
        return Object.values(CONTENT.cosmetics)
          .filter((c) => c.target === tab && c.price > 0)
          .map((c) => {
            const locked = (c.badges ?? 0) > badges;
            return (
              <ShopRow
                key={c.id}
                emoji={c.emoji}
                name={c.name}
                desc={tab === "pet" ? "Asuste kavereille" : "Vaate sinulle"}
                price={c.price}
                owned={owned.includes(c.id)}
                locked={locked ? `${c.badges} merkkiä` : undefined}
                poor={coins < c.price}
                onBuy={() => s.buyCosmetic(c.id)}
              />
            );
          });
      default: {
        const _exhaustive: never = tab;
        return _exhaustive;
      }
    }
  })();

  return (
    <Sheet
      title={
        <span>
          🛍️ Kauppa <span className="ml-2 text-base text-soft"><Coins value={coins} /></span>
        </span>
      }
      wide
    >
      <div className="mb-3 flex gap-1.5 overflow-x-auto">
        {SHOP_TABS.map((t) => (
          <Chip key={t.tab} active={t.tab === tab} onClick={() => s.openModal({ kind: "shop", tab: t.tab })}>
            {t.label}
          </Chip>
        ))}
      </div>
      <div className="space-y-2">{body}</div>
    </Sheet>
  );
}

function ShopRow({
  emoji,
  name,
  desc,
  price,
  note,
  owned,
  locked,
  poor,
  onBuy,
}: {
  emoji: string;
  name: string;
  desc: string;
  price: number;
  note?: string;
  owned?: boolean;
  locked?: string;
  poor?: boolean;
  onBuy: () => void;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white p-2">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-cream text-3xl">{locked ? "🔒" : emoji}</span>
      <div className="min-w-0 flex-1">
        <p className="font-black leading-tight">{name}</p>
        <p className="text-xs text-soft">{desc}</p>
        {note && <p className="text-[11px] font-bold text-soft">{note}</p>}
      </div>
      {owned ? (
        <span className="rounded-xl bg-mint px-3 py-2 text-sm font-black">✓ Oma</span>
      ) : locked ? (
        <span className="rounded-xl bg-cream px-2 py-2 text-xs font-black text-soft">{locked}</span>
      ) : (
        <button type="button" onClick={onBuy} className={`rounded-xl bg-lemon px-3 py-2 text-sm font-black shadow-toy-sm ${poor ? "opacity-50" : ""}`}>
          <Coins value={price} />
        </button>
      )}
    </div>
  );
}

function DexModal() {
  const seen = useGameStore((s) => s.seen);
  const caught = useGameStore((s) => s.caught);
  const [open, setOpen] = useState<string | null>(null);
  const all = Object.values(CONTENT.species);
  const detail = open ? CONTENT.species[open] : undefined;
  return (
    <Sheet title="📖 Kaverikirja" wide>
      <p className="mb-3 text-sm font-bold text-soft">
        Nähty {seen.length} · Napattu {caught.length}/{all.length}
      </p>
      {detail && (
        <div className="mb-3 flex items-center gap-3 rounded-2xl bg-white p-3">
          <PetPortrait species={detail.id} size="lg" silhouette={!caught.includes(detail.id)} />
          <div>
            <p className="font-display text-xl font-black">{detail.name}</p>
            <TypeBadge type={detail.type} />
            <p className="mt-1 text-sm text-soft">{caught.includes(detail.id) ? detail.dex : "Nappaa se nähdäksesi lisää!"}</p>
          </div>
        </div>
      )}
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
        {all.map((sp) => {
          const isCaught = caught.includes(sp.id);
          const isSeen = seen.includes(sp.id);
          return (
            <button
              key={sp.id}
              type="button"
              disabled={!isSeen && !isCaught}
              onClick={() => setOpen(sp.id)}
              className="flex flex-col items-center rounded-2xl bg-white p-1.5"
            >
              {isSeen || isCaught ? (
                <PetPortrait species={sp.id} size="sm" silhouette={!isCaught} />
              ) : (
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cream text-xl">❓</span>
              )}
              <span className="mt-0.5 w-full truncate text-center text-[10px] font-bold">{isSeen || isCaught ? sp.name : "???"}</span>
            </button>
          );
        })}
      </div>
    </Sheet>
  );
}

function WorldMapModal() {
  const badges = useGameStore((s) => s.badges);
  const current = useGameStore((s) => s.currentArea);
  const s = useGameStore.getState();
  return (
    <Sheet title="🗺️ Elämän metsä" wide>
      <div className="space-y-2">
        {CONTENT.areas.map((a, i) => {
          const unlocked = isAreaUnlocked(badges, a.areaId);
          const master = CONTENT.trainers[a.master.id];
          const badge = master.badge;
          const done = badge ? badges.includes(badge) : false;
          return (
            <button
              key={a.areaId}
              type="button"
              disabled={!unlocked}
              onClick={() => s.travelTo(a.areaId)}
              className={`flex w-full items-center gap-3 rounded-2xl border-4 p-3 text-left disabled:opacity-50 ${
                a.areaId === current ? "border-coral bg-white" : "border-white bg-white/80"
              }`}
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-mint font-display text-2xl font-black">
                {unlocked ? i + 1 : "🔒"}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lg font-black leading-tight">{a.name}</span>
                <span className="block text-xs text-soft">{a.description}</span>
                <span className="block text-[11px] font-bold text-soft">
                  {master.title} {master.name}
                  {badge && ` · ${done ? "✓ " : ""}${BADGES[badge].emoji} ${BADGES[badge].name}`}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </Sheet>
  );
}

function DialogModal({ trainerId, spotted }: { trainerId: string; spotted: boolean }) {
  const defeated = useGameStore((s) => s.defeated.includes(trainerId));
  const t = CONTENT.trainers[trainerId];
  const s = useGameStore.getState();
  const decline = () => s.declineTrainer(trainerId);
  const canFight = !defeated || t.kind === "master";
  const line = defeated ? (t.kind === "master" ? "Haluatko harjoitusottelun? Palkinto on pienempi, mutta kokemusta saa!" : t.tip ?? t.winLine) : t.intro;
  return (
    <Sheet
      title={
        <span>
          {t.title} {t.name}
        </span>
      }
      onClose={canFight ? decline : () => s.openModal(null)}
    >
      <div className="flex items-start gap-3">
        <TrainerFace look={t.look} size={64} />
        <div className="relative flex-1 rounded-2xl bg-white p-3 text-lg font-bold">
          {spotted && !defeated && <span className="mr-1 text-coral">❗</span>}
          {line}
        </div>
      </div>
      {!defeated && (
        <div className="mt-3 flex flex-wrap gap-1">
          {t.team.map((m, i) => (
            <span key={i} className="flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-xs font-black">
              {CONTENT.species[m.species].emoji} T{m.level}
            </span>
          ))}
        </div>
      )}
      <div className="mt-4 flex gap-2">
        {canFight ? (
          <>
            <button type="button" className="toy-btn-primary flex-1" onClick={() => s.startTrainerBattle(trainerId)}>
              ⚔️ Otellaan!
            </button>
            <button type="button" className="toy-btn-soft flex-1" onClick={decline}>
              Ei nyt
            </button>
          </>
        ) : (
          <button type="button" className="toy-btn-soft flex-1" onClick={() => s.openModal(null)}>
            Kiitos!
          </button>
        )}
      </div>
    </Sheet>
  );
}

function LootModal({ title, coins, item, cosmetic }: { title: string; coins: number; item?: string; cosmetic?: string }) {
  const s = useGameStore.getState();
  return (
    <Sheet title={title}>
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="animate-sparkle text-6xl">🎁</div>
        <div className="flex flex-wrap justify-center gap-2">
          {coins > 0 && <Reward>+{coins} 🪙</Reward>}
          {item && (
            <Reward>
              {CONTENT.items[item].emoji} {CONTENT.items[item].name}
            </Reward>
          )}
          {cosmetic && (
            <Reward>
              {CONTENT.cosmetics[cosmetic].emoji} {CONTENT.cosmetics[cosmetic].name}
            </Reward>
          )}
        </div>
        {cosmetic && (
          <p className="text-sm font-bold text-soft">
            {CONTENT.cosmetics[cosmetic].target === "pet" ? "Pue se kaverille Kaverit-valikossa!" : "Pue se vaatekaapissa!"}
          </p>
        )}
        <button type="button" className="toy-btn-primary" onClick={() => s.openModal(null)}>
          Jee!
        </button>
      </div>
    </Sheet>
  );
}

function Reward({ children }: { children: ReactNode }) {
  return <span className="rounded-full bg-ink px-4 py-2 font-display text-lg font-black text-white">{children}</span>;
}

const OUTCOME_TITLE = { won: "Voitto! 🏆", caught: "Napattu! 🎉", fled: "Pakenit", tired: "Kaverit väsähtivät" } as const;

function ResultsModal() {
  const result = useGameStore((s) => s.lastResult);
  const s = useGameStore.getState();
  if (!result) return null;
  const trainer = result.trainerId ? CONTENT.trainers[result.trainerId] : undefined;
  const leave = () => s.leaveBattle();
  return (
    <Sheet title={OUTCOME_TITLE[result.outcome]} onClose={leave}>
      <div className="space-y-3">
        {trainer && (
          <div className="flex items-start gap-2">
            <TrainerFace look={trainer.look} size={44} />
            <p className="flex-1 rounded-2xl bg-white p-2 text-sm font-bold">
              {result.outcome === "won" ? trainer.winLine : trainer.loseLine}
            </p>
          </div>
        )}
        {result.caught && (
          <div className="flex items-center gap-3 rounded-2xl bg-white p-3">
            <PetPortrait species={result.caught.species} size="md" />
            <div>
              <p className="font-black">{CONTENT.species[result.caught.species].name} on nyt kaverisi!</p>
              <p className="text-xs font-bold text-soft">
                {result.caught.toTeam ? "Liittyi tiimiin." : "Tiimi on täynnä — se odottaa Pettikodissa."}
                {result.caught.isNew && " Uusi kaverikirjaan!"}
              </p>
            </div>
          </div>
        )}
        {result.badge && (
          <div className="animate-pop rounded-2xl bg-lemon p-3 text-center">
            <p className="text-5xl">{BADGES[result.badge].emoji}</p>
            <p className="font-display text-xl font-black">{BADGES[result.badge].name}!</p>
            <p className="text-xs font-bold text-soft">Tasokatto nousi ja uusi alue aukesi!</p>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {result.coins > 0 && <Reward>+{result.coins} 🪙</Reward>}
          {result.dexBonus > 0 && <Reward>📖 +{result.dexBonus} 🪙</Reward>}
        </div>
        {result.xp.length > 0 && (
          <div className="space-y-1.5">
            {result.xp.map((x) => (
              <div key={x.uid} className="flex items-center gap-2 rounded-2xl bg-white p-2">
                <PetPortrait species={x.species} size="sm" />
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-black">
                    {x.name} +{x.gained} kokemusta
                    {x.levelAfter > x.levelBefore && <span className="ml-1 text-coral">⬆️ Taso {x.levelAfter}!</span>}
                  </p>
                  {x.learned.length > 0 && (
                    <p className="text-xs font-bold text-mintDark">Oppi: {x.learned.map((m) => CONTENT.moves[m].name).join(", ")}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        {result.outcome === "tired" && <p className="text-sm font-bold text-soft">Kaverit lepäävät kotona ja ovat pian taas täynnä puhtia.</p>}
        <button type="button" className="toy-btn-primary w-full" onClick={leave}>
          Jatka
        </button>
      </div>
    </Sheet>
  );
}

function EvolveModal({ uid }: { uid: string }) {
  const pet = useGameStore((s) => s.pets.find((p) => p.uid === uid));
  const s = useGameStore.getState();
  if (!pet) return null;
  const from = CONTENT.species[pet.species];
  const to = from.evolvesTo ? CONTENT.species[from.evolvesTo.species] : undefined;
  if (!to) return null;
  return (
    <Sheet title="✨ Kehitys!" onClose={() => s.resolveEvolution(uid, false)}>
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="flex items-center gap-3">
          <PetPortrait species={from.id} size="lg" />
          <span className="text-3xl">➡️</span>
          <span className="animate-sparkle">
            <PetPortrait species={to.id} size="lg" silhouette />
          </span>
        </div>
        <p className="text-lg font-bold">
          {pet.nickname} haluaa kehittyä! Kehittynyt kaveri on vahvempi.
        </p>
        <div className="flex w-full gap-2">
          <button type="button" className="toy-btn-primary flex-1" onClick={() => s.resolveEvolution(uid, true)}>
            ✨ Kehity!
          </button>
          <button type="button" className="toy-btn-soft flex-1" onClick={() => s.resolveEvolution(uid, false)}>
            Ei vielä
          </button>
        </div>
        <p className="text-xs font-bold text-soft">Voit kehittää myöhemmin kaverin tiedoista.</p>
      </div>
    </Sheet>
  );
}

function InfoModal({ title, text, emoji }: { title: string; text: string; emoji: string }) {
  const s = useGameStore.getState();
  return (
    <Sheet title={title}>
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="text-6xl">{emoji}</p>
        <p className="text-lg font-bold text-soft">{text}</p>
        <button type="button" className="toy-btn-primary" onClick={() => s.openModal(null)}>
          Selvä!
        </button>
      </div>
    </Sheet>
  );
}
