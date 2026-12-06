import type { Tile } from "./core/types";

/** Per-frame shared state kept outside React/zustand so it never triggers renders. */
export const joy = { x: 0, y: 0, active: false, ox: 0, oy: 0 };

/** Camera forward on the ground plane, so the joystick moves relative to the view. */
export const camBasis = { fx: 0, fz: -1 };

export const buildFocus = { x: 0, z: 0, set: false };

export const player = { x: 0, y: 0, h: 0, heading: 0, moving: false };

export const wildPos = new Map<string, { x: number; y: number }>();

export const cameraYaw = { value: Math.PI * 0.12 };

export function tileOf(p: { x: number; y: number }): Tile {
  return { x: Math.floor(p.x), y: Math.floor(p.y) };
}

export function setPlayer(t: Tile) {
  player.x = t.x + 0.5;
  player.y = t.y + 0.5;
}
