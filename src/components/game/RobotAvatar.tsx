import type { OutfitId, Robot } from "@/lib/types";

const OUTFIT_EMOJI: Record<OutfitId, string> = {
  default: "",
  scarf: "🧣",
  hat: "🎩",
  cape: "🦸",
  crown: "👑",
};

type Props = {
  robot: Robot;
  outfit?: OutfitId;
  size?: "md" | "lg" | "xl";
  glow?: boolean;
};

const sizeClass = {
  md: "h-16 w-16 text-3xl rounded-2xl",
  lg: "h-24 w-24 text-5xl rounded-[1.75rem]",
  xl: "h-28 w-28 text-6xl rounded-[2rem]",
};

export function RobotAvatar({ robot, outfit = "default", size = "lg", glow = false }: Props) {
  const accessory = OUTFIT_EMOJI[outfit];
  return (
    <div
      className={`relative flex items-center justify-center bg-white shadow-toy-sm ${sizeClass[size]} ${
        glow ? "animate-bob ring-4 ring-lemon/80" : "animate-bob"
      }`}
      style={{ boxShadow: `0 6px 0 ${robot.color}55` }}
    >
      <span>{robot.emoji}</span>
      {accessory && (
        <span className="absolute -right-1 -top-1 text-xl drop-shadow">{accessory}</span>
      )}
    </div>
  );
}
