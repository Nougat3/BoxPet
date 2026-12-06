"use client";

type ToyProps = {
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  opacity?: number;
};

/** Soft toy plastic — smooth, slightly warm, never grainy. */
export function Toy({ color, emissive, emissiveIntensity = 0, opacity }: ToyProps) {
  return (
    <meshStandardMaterial
      color={color}
      roughness={0.48}
      metalness={0.04}
      emissive={emissive ?? "#000000"}
      emissiveIntensity={emissiveIntensity}
      transparent={opacity !== undefined}
      opacity={opacity ?? 1}
    />
  );
}

/** Brand + world palette from pelisuunnitelma v2.2 §10. Yellow only for MiniBox. */
export const PALETTE = {
  minibox: "#FFC933",
  miniboxGlow: "#FFE680",
  miniboxDeep: "#E69A00",
  sky: "#4FB3FF",
  skyWarm: "#FFE3A3",
  shadowTint: "#5A5FA8",
  grass: "#7BD35B",
  grassDark: "#5BA844",
  wood: "#B9753F",
  woodDark: "#8C5530",
  path: "#8CF5E6",
  ink: "#2B2540",
  paper: "#FFF8EC",
  copper: "#D9822B",
  kraft: "#E9B97E",
  kraftDark: "#C98F55",
  coral: "#FF7F66",
  coralDark: "#E0604A",
  mint: "#8FE3C0",
  mintDark: "#4FBF95",
  lilac: "#C9B6FF",
  lilacDark: "#9D84F0",
  lemon: "#FFE680",
  skyDark: "#3A9AE0",
  cream: "#FFF8EC",
  leaf: "#7BD35B",
  leafDark: "#4FA34A",
  stone: "#BFC3CF",
  stoneDark: "#9298A8",
  white: "#FFFFFF",
  /** @deprecated use minibox — kept so old call sites compile while migrating */
  gold: "#FFC933",
  teal: "#8CF5E6",
  pink: "#FF9EC7",
  water: "#4FB3FF",
  portal: "#9B6BFF",
};
