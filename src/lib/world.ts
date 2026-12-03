import worldData from "../../content/worlds/elaman_metsa_proto.json";
import type { World } from "./types";

export const world = worldData as World;

export function getNode(nodeId: string) {
  for (const area of world.areas) {
    const node = area.nodes.find((n) => n.nodeId === nodeId);
    if (node) return node;
  }
  return undefined;
}

export function getRobot(robotId: string) {
  return world.robots.find((r) => r.id === robotId);
}
