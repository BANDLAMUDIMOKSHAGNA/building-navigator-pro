import type {
  Building,
  Floor,
  IndoorDataset,
  NavEdge,
  NavNode,
  Place,
  PlaceCategory,
} from "./types";

const FLOOR_WIDTH = 1120;
const FLOOR_HEIGHT = 640;
const ROOM_W = 160;
const ROOM_H = 200;
const GAP = 20;
const START_X = 40;
const TOP_Y = 70;
const BOTTOM_Y = 370;
const CORRIDOR_Y = 320;
const COLUMNS = 6;

type Slot = { name: string; code: string; category: PlaceCategory; description?: string };

interface FloorSpec {
  level: number;
  name: string;
  top: Slot[];
  bottom: Slot[];
}

const buildings: Building[] = [
  {
    id: "bld-aurora-college",
    name: "Aurora Institute of Technology — Main Block",
    type: "College",
    description:
      "Three-floor academic block with classrooms, engineering laboratories, a central library, canteen and administrative offices.",
    address: "Aurora Campus, Sector 12, Hyderabad",
  },
  {
    id: "bld-orchid-mall",
    name: "Orchid Square Mall",
    type: "Shopping Mall",
    description:
      "Retail complex with fashion showrooms, electronics stores, a food court and family entertainment zone.",
    address: "Ring Road Junction, Pune",
  },
  {
    id: "bld-civic-hospital",
    name: "Civic Care Hospital",
    type: "Hospital",
    description:
      "Multi-speciality hospital with outpatient departments, diagnostics, wards and emergency services.",
    address: "Lake View Road, Bengaluru",
  },
];

const auroraFloors: FloorSpec[] = [
  {
    level: 0,
    name: "Ground Floor",
    top: [
      { name: "Staircase A", code: "ST-G1", category: "stairs" },
      { name: "Reception & Help Desk", code: "G-101", category: "office" },
      { name: "Admissions Office", code: "G-102", category: "office" },
      { name: "Classroom G-103", code: "G-103", category: "classroom" },
      { name: "Classroom G-104", code: "G-104", category: "classroom" },
      { name: "Seminar Hall", code: "G-105", category: "auditorium" },
    ],
    bottom: [
      { name: "Elevator Lobby", code: "EL-G", category: "elevator" },
      { name: "Restrooms (Ground)", code: "WC-G", category: "restroom" },
      { name: "Canteen", code: "G-106", category: "canteen" },
      { name: "Stationery Store", code: "G-107", category: "shop" },
      { name: "Physics Laboratory", code: "G-108", category: "lab" },
      { name: "Main Entrance", code: "ENT-1", category: "entrance" },
    ],
  },
  {
    level: 1,
    name: "First Floor",
    top: [
      { name: "Staircase A", code: "ST-11", category: "stairs" },
      { name: "Computer Lab 1", code: "F-201", category: "lab" },
      { name: "Computer Lab 2", code: "F-202", category: "lab" },
      { name: "Classroom F-203", code: "F-203", category: "classroom" },
      { name: "Classroom F-204", code: "F-204", category: "classroom" },
      { name: "Faculty Room (CSE)", code: "F-205", category: "office" },
    ],
    bottom: [
      { name: "Elevator Lobby", code: "EL-1", category: "elevator" },
      { name: "Restrooms (First)", code: "WC-1", category: "restroom" },
      { name: "Central Library", code: "F-206", category: "library" },
      { name: "Reading Hall", code: "F-207", category: "library" },
      { name: "Electronics Laboratory", code: "F-208", category: "lab" },
      { name: "Print & Copy Centre", code: "F-209", category: "shop" },
    ],
  },
  {
    level: 2,
    name: "Second Floor",
    top: [
      { name: "Staircase A", code: "ST-21", category: "stairs" },
      { name: "Robotics Laboratory", code: "S-301", category: "lab" },
      { name: "AI & Data Science Lab", code: "S-302", category: "lab" },
      { name: "Classroom S-303", code: "S-303", category: "classroom" },
      { name: "Classroom S-304", code: "S-304", category: "classroom" },
      { name: "Principal's Office", code: "S-305", category: "office" },
    ],
    bottom: [
      { name: "Elevator Lobby", code: "EL-2", category: "elevator" },
      { name: "Restrooms (Second)", code: "WC-2", category: "restroom" },
      { name: "Seminar Hall 2", code: "S-306", category: "auditorium" },
      { name: "Project Lab", code: "S-307", category: "lab" },
      { name: "Examination Cell", code: "S-308", category: "office" },
      { name: "Coffee Corner", code: "S-309", category: "canteen" },
    ],
  },
];

const orchidFloors: FloorSpec[] = [
  {
    level: 0,
    name: "Level 0 — Fashion",
    top: [
      { name: "Staircase North", code: "ST-01", category: "stairs" },
      { name: "Urban Threads", code: "S-01", category: "shop" },
      { name: "Denim Depot", code: "S-02", category: "shop" },
      { name: "Footprint Shoes", code: "S-03", category: "shop" },
      { name: "Aura Cosmetics", code: "S-04", category: "shop" },
      { name: "Guest Services", code: "S-05", category: "office" },
    ],
    bottom: [
      { name: "Elevator Bank", code: "EL-0", category: "elevator" },
      { name: "Restrooms (Level 0)", code: "WC-0", category: "restroom" },
      { name: "Kids World", code: "S-06", category: "shop" },
      { name: "Sportline", code: "S-07", category: "shop" },
      { name: "Coffee Bar", code: "S-08", category: "canteen" },
      { name: "Mall Entrance", code: "ENT-M", category: "entrance" },
    ],
  },
  {
    level: 1,
    name: "Level 1 — Electronics & Food",
    top: [
      { name: "Staircase North", code: "ST-11", category: "stairs" },
      { name: "TechPoint Electronics", code: "S-11", category: "shop" },
      { name: "Mobile Hub", code: "S-12", category: "shop" },
      { name: "Home Living", code: "S-13", category: "shop" },
      { name: "Book Nest", code: "S-14", category: "shop" },
      { name: "Cinema Lobby", code: "S-15", category: "auditorium" },
    ],
    bottom: [
      { name: "Elevator Bank", code: "EL-1", category: "elevator" },
      { name: "Restrooms (Level 1)", code: "WC-1", category: "restroom" },
      { name: "Food Court", code: "S-16", category: "canteen" },
      { name: "Spice Kitchen", code: "S-17", category: "canteen" },
      { name: "Dessert Lane", code: "S-18", category: "canteen" },
      { name: "Play Zone", code: "S-19", category: "shop" },
    ],
  },
];

const civicFloors: FloorSpec[] = [
  {
    level: 0,
    name: "Ground Floor — OPD",
    top: [
      { name: "Staircase A", code: "ST-G", category: "stairs" },
      { name: "Registration Desk", code: "H-101", category: "office" },
      { name: "General OPD", code: "H-102", category: "office" },
      { name: "Pharmacy", code: "H-103", category: "shop" },
      { name: "Pathology Lab", code: "H-104", category: "lab" },
      { name: "Emergency Entrance", code: "ENT-E", category: "entrance" },
    ],
    bottom: [
      { name: "Elevator Lobby", code: "EL-G", category: "elevator" },
      { name: "Restrooms (Ground)", code: "WC-G", category: "restroom" },
      { name: "Radiology & X-Ray", code: "H-105", category: "lab" },
      { name: "Cafeteria", code: "H-106", category: "canteen" },
      { name: "Billing Counter", code: "H-107", category: "office" },
      { name: "Waiting Lounge", code: "H-108", category: "office" },
    ],
  },
  {
    level: 1,
    name: "First Floor — Wards",
    top: [
      { name: "Staircase A", code: "ST-1", category: "stairs" },
      { name: "General Ward A", code: "H-201", category: "office" },
      { name: "General Ward B", code: "H-202", category: "office" },
      { name: "Private Rooms", code: "H-203", category: "office" },
      { name: "Nursing Station", code: "H-204", category: "office" },
      { name: "Doctors' Lounge", code: "H-205", category: "office" },
    ],
    bottom: [
      { name: "Elevator Lobby", code: "EL-1", category: "elevator" },
      { name: "Restrooms (First)", code: "WC-1", category: "restroom" },
      { name: "Operation Theatre", code: "H-206", category: "lab" },
      { name: "ICU", code: "H-207", category: "lab" },
      { name: "Physiotherapy", code: "H-208", category: "lab" },
      { name: "Visitor Lounge", code: "H-209", category: "office" },
    ],
  },
];

function buildFloors(buildingId: string, specs: FloorSpec[]) {
  const floors: Floor[] = [];
  const places: Place[] = [];
  const nodes: NavNode[] = [];
  const edges: NavEdge[] = [];

  specs.forEach((spec) => {
    const floorId = `${buildingId}-f${spec.level}`;
    floors.push({
      id: floorId,
      buildingId,
      level: spec.level,
      name: spec.name,
      width: FLOOR_WIDTH,
      height: FLOOR_HEIGHT,
    });

    for (let col = 0; col < COLUMNS; col++) {
      const x = START_X + col * (ROOM_W + GAP);
      const centerX = x + ROOM_W / 2;
      const nodeId = `${floorId}-c${col}`;
      nodes.push({
        id: nodeId,
        buildingId,
        floorId,
        x: centerX,
        y: CORRIDOR_Y,
        kind: col === 0 ? "vertical" : "corridor",
      });
      if (col > 0) {
        edges.push({
          id: `${floorId}-e${col}`,
          from: `${floorId}-c${col - 1}`,
          to: nodeId,
        });
      }

      const top = spec.top[col];
      const bottom = spec.bottom[col];
      if (top) {
        places.push({
          id: `${floorId}-t${col}`,
          buildingId,
          floorId,
          name: top.name,
          code: top.code,
          category: top.category,
          ...(top.description ? { description: top.description } : {}),
          x,
          y: TOP_Y,
          width: ROOM_W,
          height: ROOM_H,
          nodeId,
        });
      }
      if (bottom) {
        places.push({
          id: `${floorId}-b${col}`,
          buildingId,
          floorId,
          name: bottom.name,
          code: bottom.code,
          category: bottom.category,
          ...(bottom.description ? { description: bottom.description } : {}),
          x,
          y: BOTTOM_Y,
          width: ROOM_W,
          height: ROOM_H,
          nodeId,
        });
      }
    }
  });

  // Vertical links: column 0 carries stairs (top) and elevator (bottom).
  for (let i = 0; i < specs.length - 1; i++) {
    const a = `${buildingId}-f${specs[i]!.level}-c0`;
    const b = `${buildingId}-f${specs[i + 1]!.level}-c0`;
    edges.push({ id: `${buildingId}-v${i}`, from: a, to: b, verticalCostMeters: 22 });
  }

  return { floors, places, nodes, edges };
}

function assemble(): IndoorDataset {
  const specsByBuilding: Record<string, FloorSpec[]> = {
    "bld-aurora-college": auroraFloors,
    "bld-orchid-mall": orchidFloors,
    "bld-civic-hospital": civicFloors,
  };

  const dataset: IndoorDataset = { buildings, floors: [], places: [], nodes: [], edges: [] };
  buildings.forEach((b) => {
    const part = buildFloors(b.id, specsByBuilding[b.id]!);
    dataset.floors.push(...part.floors);
    dataset.places.push(...part.places);
    dataset.nodes.push(...part.nodes);
    dataset.edges.push(...part.edges);
  });
  return dataset;
}

export const sampleDataset: IndoorDataset = assemble();
