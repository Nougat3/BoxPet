"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { recommendedSlot } from "@/core/autoplay";
import { SUPER_CHARGE, canUseMove, type BattlePet, type Side, type Timing } from "@/core/battle";
import { CONTENT } from "@/core/content";
import { TYPE_LABEL } from "@/core/stats";
import { useGameStore } from "@/game/store";
import { Bar, PetPortrait, TypeBadge } from "./ui";

type Panel = "main" | "capsule" | "bag" | "switch";

export function BattleHud() {
  const battle = useGameStore((s) => s.battle);
  const modal = useGameStore((s) => s.modal);
  const [panel, setPanel] = useState<Panel>("main");
  const [throwing, setThrowing] = useState<string | null>(null);
  usePlayback();

  const turnNonce = battle?.turnNonce;
  useEffect(() => {
    setPanel("main");
    setThrowing(null);
  }, [turnNonce]);

  if (!battle) return null;
  const { state, view, busy, message } = battle;
  const forcedSwitch = state.phase === "switch" && !busy;
  const canAct = !busy && state.phase === "choose" && !modal;

  return (
    <>
      <PetCard side="foe" />
      <PetCard side="player" />
      {state.kind !== "wild" && <FoeTeamPips />}

      <div className="pointer-events-auto absolute inset-x-2 bottom-2 mx-auto max-w-xl pb-[env(safe-area-inset-bottom)]">
        <div className="mb-2 min-h-[3.2rem] rounded-2xl border-4 border-white bg-ink/85 px-4 py-2 font-display text-lg font-bold leading-snug text-white shadow-toy-sm">
          {canAct ? `Mitä ${state.player.team[state.player.active].name} tekee?` : message || "…"}
        </div>
        {canAct && panel === "main" && <MainPanel onPanel={setPanel} />}
        {canAct && panel === "capsule" && !throwing && (
          <CapsulePicker onBack={() => setPanel("main")} onPick={(item) => setThrowing(item)} />
        )}
        {canAct && panel === "bag" && <BagPanel onBack={() => setPanel("main")} />}
        {canAct && panel === "switch" && <SwitchPanel onBack={() => setPanel("main")} />}
        {forcedSwitch && !modal && <SwitchPanel forced />}
      </div>

      {canAct && throwing && (
        <CapsuleTiming
          onDone={(timing) => {
            useGameStore.getState().battleAct({ kind: "capsule", item: throwing, timing });
            setThrowing(null);
          }}
          onCancel={() => setThrowing(null)}
        />
      )}
      <span className="sr-only" aria-live="polite">
        {view.active.player >= 0 ? message : ""}
      </span>
    </>
  );
}

function usePlayback() {
  const turnNonce = useGameStore((s) => s.battle?.turnNonce);
  const timer = useRef<number | null>(null);
  useEffect(() => {
    if (turnNonce === undefined) return;
    const tick = () => {
      const s = useGameStore.getState();
      if (!s.battle?.busy) return;
      const ms = s.advanceBattle();
      if (ms === null) return;
      timer.current = window.setTimeout(tick, ms);
    };
    timer.current = window.setTimeout(tick, 250);
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, [turnNonce]);
}

function PetCard({ side }: { side: Side }) {
  const battle = useGameStore((s) => s.battle);
  if (!battle) return null;
  const index = battle.view.active[side];
  if (index < 0) return null;
  const team = side === "player" ? battle.state.player.team : battle.state.foe.team;
  const pet: BattlePet = team[index];
  const hp = battle.view.hp[side][index] ?? pet.hp;
  const charge = battle.view.charge[side];
  const caught = useGameStore.getState().caught.includes(pet.species);
  const pos =
    side === "foe"
      ? "left-3 top-3 pt-[env(safe-area-inset-top)]"
      : "right-3 bottom-[clamp(13rem,34vh,17rem)]";
  return (
    <div
      className={`pointer-events-none absolute ${pos} w-[min(17rem,62vw)] animate-pop rounded-3xl border-4 border-white bg-white/90 p-2.5 shadow-toy-sm`}
    >
      <div className="flex items-center gap-2">
        <PetPortrait species={pet.species} size="sm" tired={hp <= 0} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-base font-black leading-tight text-ink">
            {pet.name}
            {side === "foe" && battle.state.kind === "wild" && caught && <span title="Napattu ennen"> 📦</span>}
          </p>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-black text-soft">Taso {pet.level}</span>
            <TypeBadge type={pet.type} small />
          </div>
        </div>
      </div>
      <div className="mt-1.5">
        <Bar value={hp} max={pet.maxHp} />
        {side === "player" && (
          <div className="mt-1 flex items-center justify-between text-[11px] font-black text-soft">
            <span>
              Puhti {hp}/{pet.maxHp}
            </span>
            <span className="flex items-center gap-0.5" aria-label={`Superlataus ${charge}/${SUPER_CHARGE}`}>
              {Array.from({ length: SUPER_CHARGE }, (_, i) => (
                <span
                  key={i}
                  className={`h-3 w-3 rounded-full border-2 border-white ${i < charge ? "bg-lemon shadow-[0_0_6px_#FFD84A]" : "bg-ink/20"}`}
                />
              ))}
              <span className="ml-1">🌟</span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function FoeTeamPips() {
  const battle = useGameStore((s) => s.battle);
  if (!battle) return null;
  const hp = battle.view.hp.foe;
  return (
    <div className="pointer-events-none absolute left-3 top-[calc(env(safe-area-inset-top)+6.6rem)] flex gap-1">
      {hp.map((v, i) => (
        <span key={i} className={`h-4 w-4 rounded-full border-2 border-white ${v > 0 ? "bg-coral" : "bg-ink/30"}`} />
      ))}
    </div>
  );
}

function MainPanel({ onPanel }: { onPanel: (p: Panel) => void }) {
  const battle = useGameStore((s) => s.battle)!;
  const s = useGameStore.getState();
  const { state } = battle;
  const me = state.player.team[state.player.active];
  const best = recommendedSlot(state, CONTENT);
  const wild = state.kind === "wild";
  const benchReady = state.player.team.some((p, i) => i !== state.player.active && p.hp > 0);
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        {me.moves.map((m, slot) => {
          const def = CONTENT.moves[m.id];
          const usable = canUseMove(state, "player", slot, CONTENT);
          const color = TYPE_LABEL[def.type].color;
          const isSuper = def.category === "super";
          return (
            <button
              key={`${m.id}${slot}`}
              type="button"
              disabled={!usable}
              onClick={() => s.battleAct({ kind: "move", slot })}
              className={`relative flex min-h-[3.6rem] flex-col items-start justify-center rounded-2xl border-4 px-3 py-1.5 text-left shadow-toy-sm transition active:translate-y-0.5 disabled:opacity-45 ${
                isSuper && usable ? "animate-sparkle border-lemon" : "border-white"
              }`}
              style={{ background: `${color}${usable ? "" : "88"}` }}
            >
              <span className="font-display text-base font-black leading-tight text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.35)]">
                {isSuper && "🌟 "}
                {def.name}
              </span>
              <span className="text-[11px] font-bold text-white/90">
                {TYPE_LABEL[def.type].emoji}{" "}
                {def.category === "support"
                  ? def.effect?.kind === "heal"
                    ? "Parantaa"
                    : "Tuki"
                  : `Voima ${def.power ?? 0}`}
                {m.uses !== null && ` · ${m.uses}×`}
                {isSuper && !usable && " · lataa 3"}
              </span>
              {slot === best && usable && (
                <span className="absolute -right-1.5 -top-2 rounded-full border-2 border-white bg-lemon px-1.5 text-[10px] font-black text-ink">
                  ⭐ Vinkki
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div className="grid grid-cols-4 gap-2">
        <SmallBtn emoji="📦" label="Kapseli" disabled={!wild} onClick={() => onPanel("capsule")} />
        <SmallBtn emoji="🎒" label="Laukku" onClick={() => onPanel("bag")} />
        <SmallBtn emoji="🔄" label="Vaihda" disabled={!benchReady} onClick={() => onPanel("switch")} />
        <SmallBtn emoji="🏃" label="Pakene" disabled={!wild} onClick={() => s.battleAct({ kind: "flee" })} />
      </div>
    </div>
  );
}

function SmallBtn({
  emoji,
  label,
  onClick,
  disabled,
}: {
  emoji: string;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex flex-col items-center rounded-2xl border-4 border-white bg-white/95 py-1.5 font-display text-xs font-black text-ink shadow-toy-sm transition active:translate-y-0.5 disabled:opacity-40"
    >
      <span className="text-2xl">{emoji}</span>
      {label}
    </button>
  );
}

function PanelBox({ title, onBack, children }: { title: string; onBack?: () => void; children: ReactNode }) {
  return (
    <div className="rounded-3xl border-4 border-white bg-white/95 p-2.5 shadow-toy">
      <div className="mb-2 flex items-center justify-between">
        <p className="font-display text-base font-black text-ink">{title}</p>
        {onBack && (
          <button type="button" className="rounded-full bg-cream px-3 py-1 text-sm font-black text-soft" onClick={onBack}>
            ← Takaisin
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

function CapsulePicker({ onBack, onPick }: { onBack: () => void; onPick: (item: string) => void }) {
  const inventory = useGameStore((s) => s.inventory);
  const capsules = Object.values(CONTENT.items).filter((i) => i.kind === "capsule");
  return (
    <PanelBox title="Valitse kapseli" onBack={onBack}>
      <div className="flex gap-2">
        {capsules.map((c) => {
          const n = inventory[c.id] ?? 0;
          return (
            <button
              key={c.id}
              type="button"
              disabled={n <= 0}
              onClick={() => onPick(c.id)}
              className="flex flex-1 flex-col items-center rounded-2xl bg-cream p-2 font-bold disabled:opacity-40"
            >
              <span className="text-3xl">{c.emoji}</span>
              <span className="text-xs">{c.name}</span>
              <span className="text-sm font-black">×{n}</span>
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-center text-[11px] font-bold text-soft">Vinkki: väsytä villi kaveri ensin, niin nappaus onnistuu helpommin!</p>
    </PanelBox>
  );
}

function BagPanel({ onBack }: { onBack: () => void }) {
  const battle = useGameStore((s) => s.battle)!;
  const inventory = useGameStore((s) => s.inventory);
  const [item, setItem] = useState<string | null>(null);
  const heals = Object.values(CONTENT.items).filter((i) => i.kind === "heal");
  const team = battle.state.player.team;
  if (item) {
    return (
      <PanelBox title={`Kenelle: ${CONTENT.items[item].name}?`} onBack={() => setItem(null)}>
        <div className="grid grid-cols-2 gap-2">
          {team.map((p, i) => (
            <button
              key={p.uid}
              type="button"
              disabled={p.hp <= 0 || p.hp >= p.maxHp}
              onClick={() => useGameStore.getState().battleAct({ kind: "item", item, target: i })}
              className="flex items-center gap-2 rounded-2xl bg-cream p-2 text-left disabled:opacity-40"
            >
              <PetPortrait species={p.species} size="sm" tired={p.hp <= 0} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-black">{p.name}</span>
                <Bar value={p.hp} max={p.maxHp} height="h-2" />
              </span>
            </button>
          ))}
        </div>
      </PanelBox>
    );
  }
  return (
    <PanelBox title="Laukku" onBack={onBack}>
      <div className="flex gap-2">
        {heals.map((h) => {
          const n = inventory[h.id] ?? 0;
          return (
            <button
              key={h.id}
              type="button"
              disabled={n <= 0}
              onClick={() => setItem(h.id)}
              className="flex flex-1 flex-col items-center rounded-2xl bg-cream p-2 font-bold disabled:opacity-40"
            >
              <span className="text-3xl">{h.emoji}</span>
              <span className="text-xs">{h.name}</span>
              <span className="text-sm font-black">×{n}</span>
            </button>
          );
        })}
      </div>
    </PanelBox>
  );
}

function SwitchPanel({ onBack, forced }: { onBack?: () => void; forced?: boolean }) {
  const battle = useGameStore((s) => s.battle)!;
  const team = battle.state.player.team;
  const active = battle.state.player.active;
  return (
    <PanelBox title={forced ? "Kuka jatkaa?" : "Vaihda kaveri"} onBack={forced ? undefined : onBack}>
      <div className="grid grid-cols-2 gap-2">
        {team.map((p, i) => (
          <button
            key={p.uid}
            type="button"
            disabled={p.hp <= 0 || i === active}
            onClick={() => useGameStore.getState().battleAct({ kind: "switch", index: i })}
            className="flex items-center gap-2 rounded-2xl bg-cream p-2 text-left disabled:opacity-40"
          >
            <PetPortrait species={p.species} size="sm" tired={p.hp <= 0} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-black">
                {p.name} <span className="text-soft">T{p.level}</span>
              </span>
              <Bar value={p.hp} max={p.maxHp} height="h-2" />
            </span>
          </button>
        ))}
      </div>
    </PanelBox>
  );
}

const RING_PERIOD = 1400;

function timingFor(scale: number): Timing {
  const d = Math.abs(scale - 1);
  if (d < 0.1) return "perfect";
  if (d < 0.28) return "great";
  return "good";
}

const TIMING_TEXT: Record<Timing, string> = { perfect: "Täydellinen! ✨", great: "Hieno!", good: "Ok!" };

function CapsuleTiming({ onDone, onCancel }: { onDone: (t: Timing) => void; onCancel: () => void }) {
  const ring = useRef<HTMLDivElement>(null);
  const scaleRef = useRef(2);
  const [result, setResult] = useState<Timing | null>(null);

  useEffect(() => {
    if (result) return;
    let raf = 0;
    const start = performance.now();
    const loop = (now: number) => {
      const k = ((now - start) % RING_PERIOD) / RING_PERIOD;
      const scale = 2.1 - k * 1.6;
      scaleRef.current = scale;
      if (ring.current) ring.current.style.transform = `scale(${scale})`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [result]);

  useEffect(() => {
    if (!result) return;
    const t = window.setTimeout(() => onDone(result), 650);
    return () => window.clearTimeout(t);
  }, [result, onDone]);

  return (
    <div
      className="pointer-events-auto absolute inset-0 z-40 flex flex-col items-center justify-center bg-ink/30"
      onPointerDown={() => {
        if (!result) setResult(timingFor(scaleRef.current));
      }}
    >
      <p className="mb-6 rounded-2xl border-4 border-white bg-white/95 px-4 py-2 text-center font-display text-lg font-black text-ink shadow-toy-sm">
        {result ? TIMING_TEXT[result] : "Napauta kun rengas osuu ympyrään!"}
      </p>
      <div className="relative flex h-40 w-40 items-center justify-center">
        <div className="absolute h-24 w-24 rounded-full border-[6px] border-mintDark bg-white/60" />
        <div className="absolute flex h-24 w-24 items-center justify-center text-5xl">📦</div>
        {!result && (
          <div ref={ring} className="absolute h-24 w-24 rounded-full border-[5px] border-coral" style={{ transform: "scale(2)" }} />
        )}
      </div>
      {!result && (
        <button
          type="button"
          className="mt-8 rounded-full bg-white/90 px-4 py-2 text-sm font-black text-soft"
          onPointerDown={(e) => {
            e.stopPropagation();
            onCancel();
          }}
        >
          Peru
        </button>
      )}
    </div>
  );
}
