/**
 * Core indoor-mapping data model.
 * Shapes here mirror what a relational DB would store, so the sample data can
 * later be swapped for API/database records without touching the UI.
 */

export type PlaceCategory =
  | "classroom"
  | "lab"
  | "office"
  | "library"
  | "canteen"
  | "restroom"
  | "elevator"
  | "stairs"
  | "shop"
  | "auditorium"
  | "entrance";

export type BuildingType =
  | "College"
  | "School"
  | "Shopping Mall"
  | "Hospital"
  | "Airport"
  | "Office"
  | "Exhibition Center";

export interface Building {
  id: string;
  name: string;
  type: BuildingType;
  description: string;
  address: string;
}

export interface Floor {
  id: string;
  buildingId: string;
  level: number;
  name: string;
  /** Map canvas size in map units (1 unit = 1 map pixel). */
  width: number;
  height: number;
}

/** A room, shop, facility or any addressable indoor location. */
export interface Place {
  id: string;
  buildingId: string;
  floorId: string;
  name: string;
  code: string;
  category: PlaceCategory;
  description?: string;
  /** Footprint rectangle on the floor canvas. */
  x: number;
  y: number;
  width: number;
  height: number;
  /** Navigation node this place opens onto. */
  nodeId: string;
}

/** A waypoint in the walkable graph. */
export interface NavNode {
  id: string;
  buildingId: string;
  floorId: string;
  x: number;
  y: number;
  kind: "corridor" | "door" | "vertical";
  label?: string;
}

/** A walkable connection between two nodes (bidirectional). */
export interface NavEdge {
  id: string;
  from: string;
  to: string;
  /** Vertical links (stairs/elevator) carry an explicit cost in meters. */
  verticalCostMeters?: number;
}

export interface IndoorDataset {
  buildings: Building[];
  floors: Floor[];
  places: Place[];
  nodes: NavNode[];
  edges: NavEdge[];
}

/** Map units per real-world meter. */
export const UNITS_PER_METER = 12;
/** Average indoor walking speed in meters per second. */
export const WALK_SPEED_MPS = 1.25;
