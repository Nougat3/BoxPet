"use client";

import { useEffect, useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { expandPrefab, prefabCost, type PartDef } from "../core/build";
import { PART_LIST, PARTS, PREFAB_LIST } from "../core/content";
import { MATERIAL_COLOR, MATERIAL_NAME } from "../scene/parts";
import { areaOf, useMb, type BuildTab } from "../store";
import { CubeIcon } from "./ui";

const TABS: { id: BuildTab; label: string; icon: string }[] = [
  { id: "heita", label: "Heitä talo", icon: "🧊" },
  { id: "palat", label: "Palat", icon: "🧱" },
  { id: "sisusta", label: "Sisusta", icon: "🛋️" },
];

function prefabPrice(id: string) {
  const p = PREFAB_LIST.find((x) => x.id === id)!;
  return prefabCost(expandPrefab(p, PARTS, { x: 0, y: 0 }, 0, 0), PARTS);
}

export function BuildBar() {
  const { build, cubes, unlocked, shake, throwing, ftue, creative } = useMb(
    useShallow((s) => ({
      build: s.build,
      cubes: s.cubes,
      unlocked: s.unlocked,
      shake: s.shake,
      throwing: s.throwAnim !== null,
      ftue: s.ftue,
      creative: s.creative,
    })),
  );
  const [shaking, setShaking] = useState(false);
  useEffect(() => {
    if (!shake) return;
    setShaking(true);
    const id = window.setTimeout(() => setShaking(false), 450);
    return () => window.clearTimeout(id);
  }, [shake]);
  if (!build) return null;
  const s = useMb.getState();
  const area = areaOf(build.area, creative);
  const isSite = build.area !== "plot";
  const tabs = creative ? TABS.filter((t) => t.id === "palat") : isSite ? TABS.filter((t) => t.id === "palat") : TABS;
  const parts: PartDef[] = creative
    ? PART_LIST.filter((p) => p.id === "kuutio" || (p.tab === "palat" && !p.building && p.id !== "majakka"))
    : PART_LIST.filter((p) => (isSite ? area.allowed?.includes(p.id) : p.tab === build.tab));
  const tool = build.tool;
  const partDef = tool?.k === "part" ? PARTS[tool.part] : null;
  const ftueLock = !creative && (ftue === "throwHouse" || ftue === "addWindow");

  const hint = (() => {
    if (throwing) return "Wheee! 🧊";
    if (creative) {
      if (!tool) return "Valitse kuutio ja napauta maata!";
      if (tool.k === "remove") return "Napauta kuutiota, jonka haluat ottaa pois.";
      if (tool.k === "part" && partDef?.stack) return "Napauta tai vedä – kuutiot pinoutuvat!";
      return "Napauta tai vedä sormea – rakenna oma satusi!";
    }
    if (!tool) return build.tab === "heita" ? "Valitse talo ja heitä se tontille!" : "Valitse pala alhaalta.";
    switch (tool.k) {
      case "prefab":
        return "Napauta paikkaa – sitten paina isoa Heitä-nappia!";
      case "remove":
        return "Napauta palaa, jonka haluat poistaa. Saat kuutiot takaisin.";
      case "part":
        return partDef?.slot === "wall" ? "Napauta ruudun reunaa – seinä menee siihen." : "Napauta ruutua.";
      default: {
        const _exhaustive: never = tool;
        return _exhaustive;
      }
    }
  })();

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2 p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
      <div className="pointer-events-auto rounded-full border-4 border-white bg-white/90 px-4 py-1.5 text-center font-display text-base font-black text-ink shadow-toy-sm">{hint}</div>

      {tool?.k === "prefab" && build.prefabAt && !throwing && (
        <button
          type="button"
          onClick={() => s.throwPrefab()}
          className="pointer-events-auto animate-bob rounded-[2rem] border-4 border-white bg-gradient-to-b from-[#FFE680] to-[#FFC93C] px-10 py-4 font-display text-3xl font-black text-ink shadow-toy active:translate-y-1"
        >
          🧊 Heitä! <span className="text-lg">({prefabPrice(tool.prefab)} 🧊)</span>
        </button>
      )}

      {ftue === "addWindow" && tool?.k === "part" && build.hover && (
        <button
          type="button"
          onClick={() => s.tapBuild(build.hover!)}
          className="pointer-events-auto animate-bob rounded-[2rem] border-4 border-white bg-gradient-to-b from-[#B8E0FF] to-[#6BB8F5] px-10 py-4 font-display text-3xl font-black text-ink shadow-toy active:translate-y-1"
        >
          🪟 Lisää ikkuna!
        </button>
      )}

      <div className={`pointer-events-auto w-full max-w-3xl rounded-[2rem] border-4 border-white bg-cream/95 p-2 shadow-toy ${shaking ? "mb-shake" : ""}`}>
        <div className="mb-2 flex items-center gap-1.5">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              disabled={ftueLock}
              onClick={() => s.setTab(t.id)}
              className={`flex min-h-11 items-center gap-1 rounded-2xl border-4 px-3 font-display text-sm font-black ${
                build.tab === t.id || isSite ? "border-white bg-lemon text-ink" : "border-transparent bg-white/70 text-soft"
              }`}
            >
              <span className="text-lg">{t.icon}</span>
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          ))}
          <span className="ml-auto flex items-center gap-1 rounded-full bg-white px-3 py-1 font-display font-black">
            <CubeIcon size={16} /> {creative ? "∞" : cubes}
          </span>
          <button type="button" aria-label="Käännä" onClick={() => s.rotateTool()} disabled={!tool || tool.k === "remove"} className="hud-round disabled:opacity-40">
            ↻
          </button>
          <button
            type="button"
            aria-label="Poista"
            disabled={ftueLock}
            onClick={() => s.setTool(tool?.k === "remove" ? null : { k: "remove" })}
            className={`hud-round ${tool?.k === "remove" ? "!bg-coral" : ""} disabled:opacity-40`}
          >
            🗑️
          </button>
          <button
            type="button"
            disabled={ftueLock}
            onClick={() => s.exitBuild()}
            className="flex min-h-11 items-center rounded-2xl border-4 border-white bg-mintDark px-3 font-display text-base font-black text-white shadow-toy-sm disabled:opacity-40"
          >
            {creative ? "👀 Katso" : "✓ Valmis"}
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {build.tab === "heita" && !isSite
            ? PREFAB_LIST.map((p) => {
                const price = prefabPrice(p.id);
                const active = tool?.k === "prefab" && tool.prefab === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => s.setTool({ k: "prefab", prefab: p.id, rot: tool?.k === "prefab" ? tool.rot : 0 })}
                    className={`flex w-24 shrink-0 flex-col items-center rounded-2xl border-4 p-1.5 ${active ? "border-coral bg-white" : "border-white bg-white/70"} ${
                      price > cubes ? "opacity-60" : ""
                    }`}
                  >
                    <span className="text-3xl">{p.icon}</span>
                    <span className="text-center text-xs font-black leading-tight">{p.name}</span>
                    <span className="mt-0.5 flex items-center gap-1 text-xs font-black">
                      <CubeIcon size={11} /> {price}
                    </span>
                  </button>
                );
              })
            : parts.map((p) => {
                const locked = Boolean(p.unlock && !unlocked.includes(p.unlock));
                const active = tool?.k === "part" && tool.part === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      if (locked) {
                        s.toastMsg("Tämä avautuu tehtävästä. Katso tehtävälista!");
                        return;
                      }
                      s.setTool({ k: "part", part: p.id, rot: tool?.k === "part" ? tool.rot : 0, material: p.materials[0] });
                    }}
                    className={`relative flex w-20 shrink-0 flex-col items-center rounded-2xl border-4 p-1.5 ${active ? "border-coral bg-white" : "border-white bg-white/70"} ${
                      locked || p.cost > cubes ? "opacity-55" : ""
                    }`}
                  >
                    <span className="text-2xl">{locked ? "🔒" : p.icon}</span>
                    <span className="text-center text-[11px] font-black leading-tight">{p.name}</span>
                    <span className="mt-0.5 flex items-center gap-1 text-xs font-black">
                      <CubeIcon size={11} /> {p.cost}
                    </span>
                  </button>
                );
              })}
        </div>

        {partDef && partDef.materials.length > 1 && tool?.k === "part" && (
          <div className="mt-1 flex items-center gap-2 overflow-x-auto">
            {partDef.materials.map((m) => (
              <button
                key={m}
                type="button"
                aria-label={MATERIAL_NAME[m] ?? m}
                onClick={() => s.setMaterial(m)}
                className={`h-10 w-10 shrink-0 rounded-xl border-4 ${tool.material === m ? "border-coral" : "border-white"}`}
                style={{ background: MATERIAL_COLOR[m] ?? "#ccc" }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
