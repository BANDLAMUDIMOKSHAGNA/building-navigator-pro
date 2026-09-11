import { useSyncExternalStore } from "react";
import { sampleDataset } from "./sample";
import type { Building, Floor, IndoorDataset, Place } from "./types";

/**
 * Client-side dataset store. Everything goes through these functions, so the
 * implementation can later be replaced by database-backed queries/mutations
 * without changing any component.
 */

const STORAGE_KEY = "indoornav.dataset.v1";

function clone(data: IndoorDataset): IndoorDataset {
  return JSON.parse(JSON.stringify(data)) as IndoorDataset;
}

let dataset: IndoorDataset = clone(sampleDataset);
let loaded = false;
const listeners = new Set<() => void>();

function persist() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(dataset));
  } catch {
    /* storage unavailable */
  }
}

function hydrate() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as IndoorDataset;
      if (parsed?.buildings?.length) dataset = parsed;
    }
  } catch {
    /* ignore corrupt cache */
  }
}

function emit() {
  persist();
  dataset = { ...dataset };
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  hydrate();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useDataset(): IndoorDataset {
  return useSyncExternalStore(
    subscribe,
    () => {
      hydrate();
      return dataset;
    },
    () => dataset,
  );
}

export function getDataset() {
  hydrate();
  return dataset;
}

export function resetDataset() {
  dataset = clone(sampleDataset);
  emit();
}

const id = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;

export function saveBuilding(building: Omit<Building, "id"> & { id?: string }) {
  if (building.id) {
    dataset.buildings = dataset.buildings.map((b) =>
      b.id === building.id ? ({ ...b, ...building } as Building) : b,
    );
  } else {
    dataset.buildings = [...dataset.buildings, { ...building, id: id("bld") } as Building];
  }
  emit();
}

export function deleteBuilding(buildingId: string) {
  const floorIds = dataset.floors.filter((f) => f.buildingId === buildingId).map((f) => f.id);
  dataset.buildings = dataset.buildings.filter((b) => b.id !== buildingId);
  dataset.floors = dataset.floors.filter((f) => f.buildingId !== buildingId);
  dataset.places = dataset.places.filter((p) => p.buildingId !== buildingId);
  const removedNodes = new Set(
    dataset.nodes.filter((n) => floorIds.includes(n.floorId)).map((n) => n.id),
  );
  dataset.nodes = dataset.nodes.filter((n) => !removedNodes.has(n.id));
  dataset.edges = dataset.edges.filter(
    (e) => !removedNodes.has(e.from) && !removedNodes.has(e.to),
  );
  emit();
}

export function saveFloor(floor: Omit<Floor, "id"> & { id?: string }) {
  if (floor.id) {
    dataset.floors = dataset.floors.map((f) =>
      f.id === floor.id ? ({ ...f, ...floor } as Floor) : f,
    );
  } else {
    const newId = id("flr");
    dataset.floors = [...dataset.floors, { ...floor, id: newId } as Floor];
    dataset.nodes = [
      ...dataset.nodes,
      {
        id: `${newId}-c0`,
        buildingId: floor.buildingId,
        floorId: newId,
        x: 120,
        y: 320,
        kind: "vertical",
      },
    ];
  }
  emit();
}

export function deleteFloor(floorId: string) {
  dataset.floors = dataset.floors.filter((f) => f.id !== floorId);
  dataset.places = dataset.places.filter((p) => p.floorId !== floorId);
  const removed = new Set(dataset.nodes.filter((n) => n.floorId === floorId).map((n) => n.id));
  dataset.nodes = dataset.nodes.filter((n) => !removed.has(n.id));
  dataset.edges = dataset.edges.filter((e) => !removed.has(e.from) && !removed.has(e.to));
  emit();
}

export function savePlace(place: Omit<Place, "id"> & { id?: string }) {
  if (place.id) {
    dataset.places = dataset.places.map((p) =>
      p.id === place.id ? ({ ...p, ...place } as Place) : p,
    );
  } else {
    dataset.places = [...dataset.places, { ...place, id: id("plc") } as Place];
  }
  emit();
}

export function deletePlace(placeId: string) {
  dataset.places = dataset.places.filter((p) => p.id !== placeId);
  emit();
}

export function saveEdge(from: string, to: string, verticalCostMeters?: number) {
  if (!from || !to || from === to) return;
  const exists = dataset.edges.some(
    (e) => (e.from === from && e.to === to) || (e.from === to && e.to === from),
  );
  if (exists) return;
  dataset.edges = [
    ...dataset.edges,
    {
      id: id("edg"),
      from,
      to,
      ...(verticalCostMeters === undefined ? {} : { verticalCostMeters }),
    },
  ];
  emit();
}

export function deleteEdge(edgeId: string) {
  dataset.edges = dataset.edges.filter((e) => e.id !== edgeId);
  emit();
}
