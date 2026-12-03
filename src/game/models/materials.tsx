"use client";

type ToyProps = {
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  opacity?: number;
};

export function Toy({ color, emissive, emissiveIntensity = 0, opacity }: ToyProps) {
  return (
    <meshStandardMaterial
      color={color}
      roughness={0.55}
      metalness={0.05}
      emissive={emissive ?? "#000000"}
      emissiveIntensity={emissiveIntensity}
      transparent={opacity !== undefined}
      opacity={opacity ?? 1}
    />
  );
}

export const PALETTE = {
  kraft: "#E9B97E",
  kraftDark: "#C98F55",
  coral: "#FF7F66",
  coralDark: "#E0604A",
  mint: "#8FE3C0",
  mintDark: "#4FBF95",
  lilac: "#C9B6FF",
  lilacDark: "#9D84F0",
  lemon: "#FFE07A",
  sky: "#8FD3FF",
  skyDark: "#4BA9E8",
  cream: "#FFF6E6",
  ink: "#3B2F4A",
  wood: "#B9814E",
  woodDark: "#8C5A33",
  leaf: "#6CCB5F",
  leafDark: "#3FA34D",
  stone: "#BFC3CF",
  stoneDark: "#9298A8",
  white: "#FFFFFF",
  gold: "#FFC93C",
  teal: "#3EE6D2",
  pink: "#FF9EC7",
};
