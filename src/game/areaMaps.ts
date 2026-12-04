import { getArea } from "@/core/content";
import { blockedSet, buildAreaMap, type AreaMap } from "@/core/world";

const cache = new Map<string, AreaMap>();

export function areaMap(areaId: string): AreaMap {
  let map = cache.get(areaId);
  if (!map) {
    const area = getArea(areaId);
    if (!area) throw new Error(`Unknown area ${areaId}`);
    map = buildAreaMap(area);
    cache.set(areaId, map);
  }
  return map;
}

export function areaBlocked(areaId: string, cleared: string[]) {
  const area = getArea(areaId)!;
  return blockedSet(areaMap(areaId), cleared.includes(area.secret.id));
}
