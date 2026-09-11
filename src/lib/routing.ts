import type { IndoorDataset, NavNode, Place } from "@/data/types";
import { UNITS_PER_METER, WALK_SPEED_MPS } from "@/data/types";

export interface RouteStep {
  instruction: string;
  distanceMeters: number;
  floorId: string;
  icon: "start" | "straight" | "left" | "right" | "up" | "down" | "arrive";
}

export interface RouteResult {
  nodes: NavNode[];
  /** Path split per floor, in walking order. */
  segments: { floorId: string; points: NavNode[] }[];
  distanceMeters: number;
  durationMinutes: number;
  steps: RouteStep[];
}

function euclid(a: NavNode, b: NavNode) {
  return Math.hypot(a.x - b.x, a.y - b.y) / UNITS_PER_METER;
}

export function findRoute(
  dataset: IndoorDataset,
  fromPlace: Place,
  toPlace: Place,
): RouteResult | null {
  const nodeById = new Map(dataset.nodes.map((n) => [n.id, n]));
  const adjacency = new Map<string, { to: string; cost: number }[]>();

  const addEdge = (from: string, to: string, cost: number) => {
    if (!adjacency.has(from)) adjacency.set(from, []);
    adjacency.get(from)!.push({ to, cost });
  };

  dataset.edges.forEach((e) => {
    const a = nodeById.get(e.from);
    const b = nodeById.get(e.to);
    if (!a || !b) return;
    const cost = e.verticalCostMeters ?? euclid(a, b);
    addEdge(a.id, b.id, cost);
    addEdge(b.id, a.id, cost);
  });

  const start = fromPlace.nodeId;
  const goal = toPlace.nodeId;
  if (!nodeById.has(start) || !nodeById.has(goal)) return null;

  const dist = new Map<string, number>([[start, 0]]);
  const prev = new Map<string, string>();
  const visited = new Set<string>();

  while (visited.size < nodeById.size) {
    let current: string | null = null;
    let best = Infinity;
    dist.forEach((d, id) => {
      if (!visited.has(id) && d < best) {
        best = d;
        current = id;
      }
    });
    if (current === null) break;
    if (current === goal) break;
    visited.add(current);
    (adjacency.get(current) ?? []).forEach(({ to, cost }) => {
      const next = best + cost;
      if (next < (dist.get(to) ?? Infinity)) {
        dist.set(to, next);
        prev.set(to, current!);
      }
    });
  }

  if (!dist.has(goal)) return null;

  const path: NavNode[] = [];
  let cursor: string | undefined = goal;
  while (cursor) {
    const node = nodeById.get(cursor);
    if (node) path.unshift(node);
    cursor = prev.get(cursor);
  }
  if (path[0]?.id !== start) return null;

  // Distance = graph path + short walk from each place footprint to its node.
  let distanceMeters =
    Math.hypot(
      fromPlace.x + fromPlace.width / 2 - path[0]!.x,
      fromPlace.y + fromPlace.height / 2 - path[0]!.y,
    ) / UNITS_PER_METER;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1]!;
    const b = path[i]!;
    distanceMeters += a.floorId === b.floorId ? euclid(a, b) : 22;
  }
  const last = path[path.length - 1]!;
  distanceMeters +=
    Math.hypot(
      toPlace.x + toPlace.width / 2 - last.x,
      toPlace.y + toPlace.height / 2 - last.y,
    ) / UNITS_PER_METER;

  const segments: RouteResult["segments"] = [];
  path.forEach((node) => {
    const tail = segments[segments.length - 1];
    if (tail && tail.floorId === node.floorId) tail.points.push(node);
    else segments.push({ floorId: node.floorId, points: [node] });
  });

  const floorName = (floorId: string) =>
    dataset.floors.find((f) => f.id === floorId)?.name ?? "this floor";

  const steps: RouteStep[] = [
    {
      instruction: `Start at ${fromPlace.name} (${fromPlace.code}) on ${floorName(fromPlace.floorId)}`,
      distanceMeters: 0,
      floorId: fromPlace.floorId,
      icon: "start",
    },
  ];

  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1]!;
    const b = path[i]!;
    if (a.floorId !== b.floorId) {
      const goingUp =
        (dataset.floors.find((f) => f.id === b.floorId)?.level ?? 0) >
        (dataset.floors.find((f) => f.id === a.floorId)?.level ?? 0);
      steps.push({
        instruction: `Take the stairs or elevator ${goingUp ? "up" : "down"} to ${floorName(b.floorId)}`,
        distanceMeters: 22,
        floorId: b.floorId,
        icon: goingUp ? "up" : "down",
      });
      continue;
    }
    const meters = euclid(a, b);
    const dir = b.x >= a.x ? "east" : "west";
    const prevStep = steps[steps.length - 1]!;
    if (prevStep.icon === "straight" && prevStep.instruction.includes(dir)) {
      prevStep.distanceMeters += meters;
      prevStep.instruction = `Walk ${dir} along the corridor for ${Math.round(prevStep.distanceMeters)} m`;
    } else {
      steps.push({
        instruction: `Walk ${dir} along the corridor for ${Math.round(meters)} m`,
        distanceMeters: meters,
        floorId: b.floorId,
        icon: "straight",
      });
    }
  }

  const finalTurn =
    toPlace.y < last.y ? "left" : toPlace.y > last.y ? "right" : "straight";
  steps.push({
    instruction: `Turn ${finalTurn === "straight" ? "toward" : finalTurn === "left" ? "left toward" : "right toward"} ${toPlace.name}`,
    distanceMeters: 0,
    floorId: toPlace.floorId,
    icon: finalTurn === "straight" ? "straight" : finalTurn,
  });
  steps.push({
    instruction: `Arrive at ${toPlace.name} (${toPlace.code})`,
    distanceMeters: 0,
    floorId: toPlace.floorId,
    icon: "arrive",
  });

  return {
    nodes: path,
    segments,
    distanceMeters,
    durationMinutes: Math.max(1, Math.round(distanceMeters / WALK_SPEED_MPS / 60)),
    steps,
  };
}

export function formatDistance(meters: number) {
  return meters >= 1000 ? `${(meters / 1000).toFixed(2)} km` : `${Math.round(meters)} m`;
}
