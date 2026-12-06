"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useShallow } from "zustand/react/shallow";
import { CONTENT as LEGACY } from "@/core/content";
import type { PetSlot } from "@/core/types";
import { LINES, SPECIES, SPECIES_LIST, STAGE_NAMES, WORLD } from "../core/content";
import { TYPE_INFO, beatenBy } from "../core/elements";
import { wish } from "../core/needs";
import { TEAM_MAX, xpToNext } from "../core/progression";
import { CUBE_PACK, ITEMS, PET_COSMETICS_FOR_SALE } from "../core/save";
import type { Pet } from "../core/types";
import { RECIPES, useMb, type Modal } from "../store";
import { Bar, CubeIcon, Hearts, Portrait, Sheet, TypeChip } from "./ui";

export function Modals() {
  const modal = useMb((s) => s.modal);
  if (!modal) return null;
  return <ModalView modal={modal} />;
}

function ModalView({ modal }: { modal: Modal }) {
  switch (modal.k) {
    case "care":
      return <CareSheet uid={modal.uid} />;
    case "team":
      return <TeamSheet />;
    case "dex":
      return <DexSheet />;
    case "shop":
      return <ShopSheet />;
    case "workshop":
      return <WorkshopSheet />;
    case "parent":
      return <ParentSheet />;
    case "menu":
      return <MenuSheet />;
    case "nest":
      return <NestSheet partUid={modal.partUid} />;
    case "loot":
      return (
        <Sheet title={modal.title}>
          <div className="flex flex-col items-center gap-3 py-2">
            <div className="text-6xl">🎁</div>
            <div className="flex items-center gap-4 font-display text-3xl font-black">
              <span className="flex items-center gap-2">
                <CubeIcon size={28} /> +{modal.cubes}
              </span>
              {modal.coins > 0 && <span>+{modal.coins} 🪙</span>}
            </div>
            <CloseButton label="Jee!" />
          </div>
        </Sheet>
      );
    case "evolve":
      return <EvolveSheet uid={modal.uid} from={modal.from} />;
    case "caught":
      return <CaughtSheet uid={modal.uid} />;
    case "master":
      return <MasterSheet />;
    case "result":
      return <ResultSheet outcome={modal.outcome} master={modal.master} xp={modal.xp} coins={modal.coins} cubes={modal.cubes} />;
    case "limit":
      return <LimitSheet />;
    default: {
      const _exhaustive: never = modal;
      return _exhaustive;
    }
  }
}

function CloseButton({ label = "Selvä!", onClick }: { label?: string; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick ?? (() => useMb.getState().openModal(null))} className="toy-btn-primary w-full">
      {label}
    </button>
  );
}

function usePetById(uid: string) {
  return useMb((s) => s.pets.find((p) => p.uid === uid));
}

const NEED_INFO = [
  { k: "food", label: "Nälkä", icon: "🍎", color: "#FF8B6A" },
  { k: "play", label: "Leikki", icon: "⚽", color: "#3FA9F5" },
  { k: "rest", label: "Lepo", icon: "😴", color: "#9B6BFF" },
] as const;

function CareSheet({ uid }: { uid: string }) {
  const pet = usePetById(uid);
  const { team, apples, owned, nests } = useMb(useShallow((s) => ({ team: s.team, apples: s.items.omena ?? 0, owned: s.ownedCosmetics, nests: s.nests })));
  const [name, setName] = useState(pet?.nickname ?? "");
  if (!pet) return null;
  const s = useMb.getState();
  const def = SPECIES[pet.species];
  const inTeam = team.includes(pet.uid);
  const resting = Object.values(nests).includes(pet.uid);
  const want = wish(pet.needs);
  const next = def.evolvesTo;
  return (
    <Sheet title={pet.nickname}>
      <div className="flex items-center gap-3">
        <Portrait species={pet.species} cosmetics={pet.cosmetics} size="lg" />
        <div className="flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-display text-lg font-black">{def.name}</span>
            <TypeChip type={def.type} small />
            <span className="rounded-full bg-white px-2 text-[11px] font-black text-soft">{STAGE_NAMES[def.stage - 1]}</span>
          </div>
          <div className="text-sm font-black text-soft">Taso {pet.level}</div>
          <Bar value={pet.xp} max={xpToNext(pet.level)} color="#FFC93C" height="h-2.5" />
          <Hearts value={pet.friendship} />
          {next && <div className="text-xs font-bold text-soft">Kasvaa tasolla {next.level}: {SPECIES[next.species].name}</div>}
        </div>
      </div>
      <p className="mt-2 rounded-2xl bg-white/80 p-2 text-sm font-bold text-soft">
        {want ? `${pet.nickname} toivoo: ${NEED_INFO.find((n) => n.k === want)!.label.toLowerCase()} ${NEED_INFO.find((n) => n.k === want)!.icon}` : `${pet.nickname} on tyytyväinen! ✨`} · {def.special}
      </p>
      <div className="mt-3 space-y-2">
        {NEED_INFO.map((n) => (
          <div key={n.k} className="flex items-center gap-2">
            <span className="w-6 text-xl">{n.icon}</span>
            <span className="w-14 text-sm font-black">{n.label}</span>
            <Bar value={pet.needs[n.k]} max={100} color={n.color} />
          </div>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-4 gap-2">
        <button type="button" onClick={() => s.careFor(pet.uid, "food")} className="toy-btn-soft flex-col !px-1 text-sm">
          <span className="text-2xl">🍎</span>×{apples}
        </button>
        <button type="button" onClick={() => s.careFor(pet.uid, "play")} className="toy-btn-soft flex-col !px-1 text-sm">
          <span className="text-2xl">⚽</span>Leiki
        </button>
        <button type="button" onClick={() => s.careFor(pet.uid, "rest")} className="toy-btn-soft flex-col !px-1 text-sm" disabled={resting}>
          <span className="text-2xl">😴</span>Pesään
        </button>
        <button type="button" onClick={() => s.petPet(pet.uid)} className="toy-btn-soft flex-col !px-1 text-sm">
          <span className="text-2xl">🤚</span>Silitä
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => s.toggleTeam(pet.uid)} className={`toy-btn flex-1 ${inTeam ? "bg-white/90" : "bg-mint"}`}>
          {inTeam ? "🏠 Jää kotiin" : "🎒 Ota mukaan"}
        </button>
        {inTeam && team[0] !== pet.uid && (
          <button type="button" onClick={() => s.makeLeader(pet.uid)} className="toy-btn flex-1 bg-lemon">
            ⭐ Johtajaksi
          </button>
        )}
      </div>
      <div className="mt-3 flex items-center gap-2">
        <input
          value={name}
          maxLength={14}
          onChange={(e) => setName(e.target.value)}
          aria-label="Nimi"
          className="min-h-12 flex-1 rounded-2xl border-4 border-white bg-white px-3 font-display text-lg font-black"
        />
        <button type="button" onClick={() => s.rename(pet.uid, name)} className="toy-btn-soft !min-h-12 !px-3 text-sm">
          ✏️ Nimeä
        </button>
      </div>
      {owned.length > 0 && (
        <div className="mt-3">
          <div className="mb-1 text-sm font-black text-soft">Asusteet</div>
          <div className="flex flex-wrap gap-2">
            {owned.map((id) => {
              const c = LEGACY.cosmetics[id];
              if (!c) return null;
              const slot = c.slot as PetSlot;
              const on = pet.cosmetics[slot] === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => s.equip(pet.uid, slot, on ? undefined : id)}
                  className={`rounded-2xl border-4 px-2 py-1 text-sm font-black ${on ? "border-coral bg-white" : "border-white bg-white/70"}`}
                >
                  {c.emoji} {c.name}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </Sheet>
  );
}

function PetRow({ pet, children, onClick }: { pet: Pet; children?: ReactNode; onClick?: () => void }) {
  const def = SPECIES[pet.species];
  return (
    <div className="flex items-center gap-2 rounded-2xl border-4 border-white bg-white/80 p-2">
      <button type="button" onClick={onClick} className="flex flex-1 items-center gap-2 text-left">
        <Portrait species={pet.species} cosmetics={pet.cosmetics} size="sm" />
        <span className="flex-1">
          <span className="block font-display font-black leading-tight">{pet.nickname}</span>
          <span className="text-xs font-bold text-soft">
            {TYPE_INFO[def.type].icon} {def.name} · tas. {pet.level}
          </span>
        </span>
      </button>
      {children}
    </div>
  );
}

function TeamSheet() {
  const { pets, team, nests } = useMb(useShallow((s) => ({ pets: s.pets, team: s.team, nests: s.nests })));
  const s = useMb.getState();
  const resting = new Set(Object.values(nests));
  const sorted = [...pets].sort((a, b) => Number(team.includes(b.uid)) - Number(team.includes(a.uid)));
  return (
    <Sheet title={`Kaverit (${pets.length})`}>
      <p className="mb-2 text-sm font-bold text-soft">Mukana voi olla {TEAM_MAX} kaveria. Muut leikkivät tontilla.</p>
      <div className="space-y-2">
        {sorted.map((p) => (
          <PetRow key={p.uid} pet={p} onClick={() => s.openModal({ k: "care", uid: p.uid })}>
            {resting.has(p.uid) && <span className="text-xl">😴</span>}
            <button
              type="button"
              aria-label={team.includes(p.uid) ? "Jätä kotiin" : "Ota mukaan"}
              onClick={() => s.toggleTeam(p.uid)}
              className={`h-11 w-11 rounded-full border-4 border-white text-xl ${team.includes(p.uid) ? "bg-lemon" : "bg-white"}`}
            >
              {team.includes(p.uid) ? "🎒" : "🏠"}
            </button>
          </PetRow>
        ))}
      </div>
    </Sheet>
  );
}

function DexSheet() {
  const { seen, caught } = useMb(useShallow((s) => ({ seen: s.seen, caught: s.caughtSpecies })));
  const [pick, setPick] = useState<string | null>(null);
  const def = pick ? SPECIES[pick] : null;
  return (
    <Sheet title={`Kaverikirja ${caught.length}/${SPECIES_LIST.length}`} wide>
      {def && (
        <div className="mb-3 flex items-center gap-3 rounded-2xl bg-white/80 p-3">
          <Portrait species={def.id} size="lg" silhouette={!seen.includes(def.id)} />
          <div>
            <div className="font-display text-xl font-black">{seen.includes(def.id) ? def.name : "???"}</div>
            {seen.includes(def.id) && (
              <>
                <TypeChip type={def.type} small />
                <p className="mt-1 text-sm font-bold text-soft">{def.dex}</p>
              </>
            )}
          </div>
        </div>
      )}
      {LINES.map((line) => (
        <div key={line} className="mb-2 flex items-center gap-2">
          {SPECIES_LIST.filter((x) => x.line === line)
            .sort((a, b) => a.stage - b.stage)
            .map((x, i) => (
              <span key={x.id} className="flex items-center gap-2">
                {i > 0 && <span className="text-soft">→</span>}
                <button type="button" onClick={() => setPick(x.id)} className="relative">
                  <Portrait species={x.id} size="md" silhouette={!seen.includes(x.id)} />
                  {caught.includes(x.id) && <span className="absolute -bottom-1 -right-1 text-sm">🧊</span>}
                </button>
              </span>
            ))}
        </div>
      ))}
    </Sheet>
  );
}

function ShopSheet() {
  const { coins, items, owned } = useMb(useShallow((s) => ({ coins: s.coins, items: s.items, owned: s.ownedCosmetics })));
  const s = useMb.getState();
  return (
    <Sheet title="Kalle-kauppias">
      <div className="mb-2 text-right font-display text-lg font-black">{coins} 🪙</div>
      <div className="space-y-2">
        {Object.entries(ITEMS).map(([id, it]) => (
          <div key={id} className="flex items-center gap-2 rounded-2xl border-4 border-white bg-white/80 p-2">
            <span className="text-3xl">{it.emoji}</span>
            <span className="flex-1">
              <span className="block font-black">
                {it.name} <span className="text-soft">×{items[id] ?? 0}</span>
              </span>
              <span className="text-xs font-bold text-soft">{it.text}</span>
            </span>
            <button type="button" onClick={() => s.buy(id)} className="toy-btn-soft !min-h-11 !px-3 text-sm">
              {it.price} 🪙
            </button>
          </div>
        ))}
        <div className="flex items-center gap-2 rounded-2xl border-4 border-white bg-white/80 p-2">
          <CubeIcon size={30} />
          <span className="flex-1 font-black">{CUBE_PACK.cubes} MiniBox-kuutiota</span>
          <button type="button" onClick={() => s.buyCubes()} className="toy-btn-soft !min-h-11 !px-3 text-sm">
            {CUBE_PACK.price} 🪙
          </button>
        </div>
      </div>
      <div className="mb-1 mt-3 text-sm font-black text-soft">Asusteet kavereille</div>
      <div className="grid grid-cols-3 gap-2">
        {PET_COSMETICS_FOR_SALE.map((c) => {
          const def = LEGACY.cosmetics[c.id];
          const have = owned.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              disabled={have}
              onClick={() => s.buyCosmetic(c.id)}
              className="flex flex-col items-center rounded-2xl border-4 border-white bg-white/80 p-2 text-xs font-black disabled:opacity-60"
            >
              <span className="text-2xl">{def?.emoji}</span>
              {def?.name}
              <span className="text-soft">{have ? "✓ Oma" : `${c.price} 🪙`}</span>
            </button>
          );
        })}
      </div>
    </Sheet>
  );
}

function WorkshopSheet() {
  const items = useMb((s) => s.items);
  const s = useMb.getState();
  return (
    <Sheet title="🔨 Verstas">
      <p className="mb-2 text-sm font-bold text-soft">Tee pellon omenoista hyödyllisiä juttuja!</p>
      <div className="space-y-2">
        {RECIPES.map((r) => (
          <div key={r.id} className="flex items-center gap-2 rounded-2xl border-4 border-white bg-white/80 p-2">
            <span className="text-3xl">{r.icon}</span>
            <span className="flex-1">
              <span className="block font-black">{r.name}</span>
              <span className="text-xs font-bold text-soft">
                {Object.entries(r.cost)
                  .map(([k, n]) => `${n}× ${ITEMS[k].emoji}`)
                  .join(" + ")}{" "}
                → {r.gives.cubes ? `${r.gives.cubes} 🧊` : `${r.gives.amount}× ${r.icon}`}
              </span>
            </span>
            <button type="button" onClick={() => s.craft(r.id)} className="toy-btn-soft !min-h-11 !px-3 text-sm">
              Tee!
            </button>
          </div>
        ))}
      </div>
      <div className="mt-2 text-right text-sm font-black text-soft">Omenoita: {items.omena ?? 0} 🍎</div>
    </Sheet>
  );
}

function NestSheet({ partUid }: { partUid: string }) {
  const { pets, nests } = useMb(useShallow((s) => ({ pets: s.pets, nests: s.nests })));
  const s = useMb.getState();
  const here = pets.find((p) => p.uid === nests[partUid]);
  return (
    <Sheet title="🪺 Pesä">
      {here ? (
        <div className="space-y-2">
          <PetRow pet={here}>
            <span className="text-xl">😴</span>
          </PetRow>
          <p className="text-sm font-bold text-soft">{here.nickname} lepää ja ystävyys kasvaa. Huoneessa, jossa on sänky ja ruokakuppi, se kasvaa tuplasti!</p>
          <button type="button" onClick={() => s.toggleTeam(here.uid)} className="toy-btn w-full bg-mint">
            🎒 Herätä ja ota mukaan
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-sm font-bold text-soft">Kuka saa levätä pesässä?</p>
          {pets
            .filter((p) => !Object.values(nests).includes(p.uid))
            .map((p) => (
              <PetRow key={p.uid} pet={p} onClick={() => s.restInNest(partUid, p.uid)}>
                <span className="text-xl">😴</span>
              </PetRow>
            ))}
        </div>
      )}
    </Sheet>
  );
}

function EvolveSheet({ uid, from }: { uid: string; from: string }) {
  const pet = usePetById(uid);
  if (!pet) return null;
  return (
    <Sheet title="Kasvoi isommaksi! ✨">
      <div className="flex items-center justify-center gap-3 py-2">
        <Portrait species={from} size="lg" />
        <span className="text-3xl">→</span>
        <span className="animate-bob">
          <Portrait species={pet.species} cosmetics={pet.cosmetics} size="xl" />
        </span>
      </div>
      <p className="mb-3 text-center font-display text-xl font-black">
        {pet.nickname} on nyt {SPECIES[pet.species].name}!
      </p>
      <CloseButton label="Ihana!" />
    </Sheet>
  );
}

function CaughtSheet({ uid }: { uid: string }) {
  const pet = usePetById(uid);
  const [name, setName] = useState(pet?.nickname ?? "");
  const s = useMb.getState();
  if (!pet) return null;
  const def = SPECIES[pet.species];
  const done = () => {
    s.rename(pet.uid, name);
    s.leaveBattle();
  };
  return (
    <Sheet title="Uusi kaveri! 🎉" onClose={done}>
      <div className="flex flex-col items-center gap-2">
        <span className="animate-bob">
          <Portrait species={pet.species} size="xl" />
        </span>
        <div className="flex items-center gap-2">
          <span className="font-display text-2xl font-black">{def.name}</span>
          <TypeChip type={def.type} />
        </div>
        <p className="text-center text-sm font-bold text-soft">{def.dex}</p>
        <input
          value={name}
          maxLength={14}
          onChange={(e) => setName(e.target.value)}
          aria-label="Anna nimi"
          className="min-h-12 w-full rounded-2xl border-4 border-white bg-white px-3 text-center font-display text-xl font-black"
        />
        <CloseButton label="Tervetuloa!" onClick={done} />
      </div>
    </Sheet>
  );
}

function MasterSheet() {
  const badge = useMb((s) => s.badges.includes(WORLD.def.master.badge));
  const s = useMb.getState();
  const m = WORLD.def.master;
  return (
    <Sheet title={m.name}>
      <p className="mb-3 rounded-2xl bg-white/80 p-3 font-bold text-soft">
        {badge
          ? "Olet jo Lehtilaakson mestari! Haluatko silti treenata kanssani?"
          : "Tervetuloa portaalille! Voita kolme kaveriani, niin saat Lehtimerkin ja portaali seuraavaan maailmaan aukeaa."}
      </p>
      <div className="mb-3 grid grid-cols-3 gap-2">
        {m.team.map((t, i) => {
          const def = SPECIES[t.species];
          const counter = beatenBy(def.type);
          return (
            <div key={i} className="flex flex-col items-center rounded-2xl border-4 border-white bg-white/80 p-2 text-center">
              <Portrait species={t.species} size="md" />
              <span className="text-xs font-black">{def.name}</span>
              <TypeChip type={def.type} small />
              {counter && <span className="mt-1 text-[10px] font-bold text-soft">Vinkki: {TYPE_INFO[counter].icon} voittaa</span>}
            </div>
          );
        })}
      </div>
      <button type="button" onClick={() => s.startMaster()} className="toy-btn-primary w-full">
        ⚔️ Haasta Lehvä!
      </button>
    </Sheet>
  );
}

function ResultSheet({ outcome, master, xp, coins, cubes }: { outcome: string; master: boolean; xp: number; coins: number; cubes: number }) {
  const s = useMb.getState();
  const won = outcome === "won";
  const title = won ? "Voitto! 🏆" : outcome === "fled" ? "Hei hei! 👋" : "Hyvä yritys! 💪";
  return (
    <Sheet title={title} onClose={() => s.leaveBattle()}>
      <div className="flex flex-col items-center gap-2 py-2">
        {won ? (
          <div className="flex gap-4 font-display text-2xl font-black">
            <span>+{xp} ⭐</span>
            <span>+{coins} 🪙</span>
            <span className="flex items-center gap-1">
              +{cubes} <CubeIcon size={22} />
            </span>
          </div>
        ) : (
          <p className="text-center font-bold text-soft">
            {outcome === "fled" ? (master ? "Mestari Lehvä odottaa portaalilla, kun olet valmis." : "Villi kaveri jäi leikkimään heinikkoon.") : "Kaverit tarvitsevat lepoa. Ruoki ja leiki niiden kanssa, niin jaksavat taas!"}
          </p>
        )}
        <CloseButton label="Jatketaan!" onClick={() => s.leaveBattle()} />
      </div>
    </Sheet>
  );
}

function useMathGate() {
  return useMemo(() => {
    const a = 3 + Math.floor(Math.random() * 6);
    const b = 4 + Math.floor(Math.random() * 6);
    const answer = a + b;
    const options = [answer, answer + 2, answer - 3].sort(() => Math.random() - 0.5);
    return { q: `${a} + ${b}`, answer, options };
  }, []);
}

function Gate({ onPass }: { onPass: () => void }) {
  const g = useMathGate();
  const [wrong, setWrong] = useState(false);
  return (
    <div className="space-y-3 text-center">
      <p className="font-bold text-soft">Aikuisille: paljonko on</p>
      <p className="font-display text-4xl font-black">{g.q} ?</p>
      <div className="flex justify-center gap-2">
        {g.options.map((o) => (
          <button key={o} type="button" onClick={() => (o === g.answer ? onPass() : setWrong(true))} className="toy-btn-soft w-20 text-2xl">
            {o}
          </button>
        ))}
      </div>
      {wrong && <p className="text-sm font-bold text-coral">Ei aivan. Pyydä aikuista apuun!</p>}
    </div>
  );
}

function ParentSheet() {
  const [open, setOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const { settings, telemetry, ftue } = useMb(useShallow((s) => ({ settings: s.settings, telemetry: s.telemetry, ftue: s.ftue })));
  const s = useMb.getState();
  const report = JSON.stringify(
    {
      istunnot: telemetry.sessions,
      peliaikaMin: Math.round(telemetry.playMs / 60000),
      ftueAjat: telemetry.ftueTimes,
      rakennuksia: telemetry.builds,
      poistoja: telemetry.removes,
      epaonnistuneetSijoitukset: telemetry.failedPlacements,
      taisteluja: telemetry.battles,
      heittoja: telemetry.throws,
    },
    null,
    1,
  );
  return (
    <Sheet title="👪 Aikuisille">
      {!open ? (
        <Gate onPass={() => setOpen(true)} />
      ) : (
        <div className="space-y-3">
          <label className="flex items-center justify-between rounded-2xl bg-white/80 p-3 font-black">
            🔇 Äänet pois
            <input type="checkbox" checked={settings.muted} onChange={(e) => s.setSetting("muted", e.target.checked)} className="h-6 w-6" />
          </label>
          <label className="flex items-center justify-between rounded-2xl bg-white/80 p-3 font-black">
            🗣️ Opas puhuu ääneen
            <input type="checkbox" checked={settings.voice} onChange={(e) => s.setSetting("voice", e.target.checked)} className="h-6 w-6" />
          </label>
          <div className="rounded-2xl bg-white/80 p-3">
            <div className="mb-2 font-black">⏰ Päivän peliaika</div>
            <div className="flex gap-2">
              {[0, 20, 40, 60].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => s.setSetting("limit", m)}
                  className={`flex-1 rounded-2xl border-4 py-2 font-black ${settings.limit === m ? "border-coral bg-white" : "border-white bg-white/60"}`}
                >
                  {m === 0 ? "Ei rajaa" : `${m} min`}
                </button>
              ))}
            </div>
          </div>
          <details className="rounded-2xl bg-white/80 p-3">
            <summary className="cursor-pointer font-black">📋 Testiraportti (lapsitesti)</summary>
            <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap text-xs">{report}</pre>
            <button type="button" onClick={() => void navigator.clipboard?.writeText(report)} className="toy-btn-soft mt-2 w-full text-sm">
              Kopioi raportti
            </button>
          </details>
          {ftue !== "done" && (
            <button type="button" onClick={() => s.skipFtue()} className="toy-btn-soft w-full text-sm">
              ⏭️ Ohita aloitusopastus
            </button>
          )}
          {!confirmReset ? (
            <button type="button" onClick={() => setConfirmReset(true)} className="toy-btn-soft w-full text-sm text-coral">
              🗑️ Aloita alusta
            </button>
          ) : (
            <button type="button" onClick={() => s.resetAll()} className="toy-btn w-full bg-coral text-sm text-white">
              Varmasti? Kaikki rakennukset ja kaverit poistuvat.
            </button>
          )}
          <a href="/v05" className="block text-center text-xs font-bold text-soft underline">
            Vanha versio (v0.5)
          </a>
        </div>
      )}
    </Sheet>
  );
}

function MenuSheet() {
  const muted = useMb((s) => s.settings.muted);
  const s = useMb.getState();
  return (
    <Sheet title="Valikko">
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => s.openModal({ k: "team" })} className="toy-btn-soft flex-col !py-4">
          <span className="text-3xl">🐾</span>Kaverit
        </button>
        <button type="button" onClick={() => s.openModal({ k: "dex" })} className="toy-btn-soft flex-col !py-4">
          <span className="text-3xl">📖</span>Kaverikirja
        </button>
        <button type="button" onClick={() => s.setSetting("muted", !muted)} className="toy-btn-soft flex-col !py-4">
          <span className="text-3xl">{muted ? "🔇" : "🔊"}</span>
          {muted ? "Äänet pois" : "Äänet päällä"}
        </button>
        <button type="button" onClick={() => s.openModal({ k: "parent" })} className="toy-btn-soft flex-col !py-4">
          <span className="text-3xl">👪</span>Aikuisille
        </button>
      </div>
    </Sheet>
  );
}

function LimitSheet() {
  const [gate, setGate] = useState(false);
  const s = useMb.getState();
  return (
    <Sheet title="Lepohetki 🌙" onClose={() => setGate(true)}>
      {!gate ? (
        <div className="space-y-3 text-center">
          <div className="text-6xl">😴</div>
          <p className="font-bold text-soft">Päivän peliaika on täynnä. Kaverit menevät nukkumaan – nähdään huomenna!</p>
          <button type="button" onClick={() => setGate(true)} className="toy-btn-soft w-full text-sm">
            Aikuinen: lisää aikaa
          </button>
        </div>
      ) : (
        <Gate onPass={() => s.unlockLimit()} />
      )}
    </Sheet>
  );
}
